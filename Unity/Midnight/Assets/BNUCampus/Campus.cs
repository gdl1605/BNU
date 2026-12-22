using UnityEngine;
using System;
using System.Collections.Generic;
#if !MIDNIGHT_SERVER
using System.Collections;
using System.IO;
using System.IO.Compression;
using UnityEngine.Networking;
using UnityEngine.Rendering;
#endif

namespace Bnu
{
    // Ground coordinates are metres east and north of the square.
    public sealed class Campus
    {
        public static Vector3 P(float x,float z) => new Vector3(x,0,z);
        public static readonly Vector3[] Doors = {
            P(115,65),P(112,172),P(-112,172),P(-115,58),P(0,123),P(163,355),P(0,232),P(135,128),P(-728,206),P(-416,56),P(-55,42),P(-396,552)
        };
        public static readonly string[] Labels={"教二楼","教四楼","教八楼","教十楼","前主楼 · 教务","东门","图书馆","教三楼","杏坛路","学八楼","总务处 · 临时","生物实验室"};
        public Bike[] bikes=Bike.Park();
        public static readonly Vector3 Spawn=P(-554,79);
        public static readonly Vector3[] Starts={Spawn,P(111,42),P(-667,287),P(42,357)};
        public static readonly Vector3 Studio=new Vector3(0,600,0);
        public readonly List<Rect> Walls=new List<Rect>();
#if MIDNIGHT_SERVER
        public Campus(){Boundaries();}
#else
        const uint ChunkMagic=0x32554E42; // "BNU2"
        readonly GameObject root;
        readonly List<UnityEngine.Object> assets=new List<UnityEngine.Object>();
        readonly Dictionary<Color,Material> paints=new Dictionary<Color,Material>();
        Material exteriorPaint,skyMat;
        Shader solidShader;
        public Camera View;
        public Light Sun;
        public int MeshCount; // Decoded source records, including decorative walkers.
        public int SceneryWalkers {get;private set;}
        public int TotalChunks {get;private set;}
        public int LoadedChunks {get;private set;}
        public bool AllChunksLoaded=>TotalChunks==0||LoadedChunks>=TotalChunks;
        static readonly VertexAttributeDescriptor[] Layout={
            new VertexAttributeDescriptor(VertexAttribute.Position),
            new VertexAttributeDescriptor(VertexAttribute.Normal),
            new VertexAttributeDescriptor(VertexAttribute.Color,VertexAttributeFormat.UNorm8,4)
        };
        [Serializable] struct WebChunkInfo { public string file; public int meshes; public long bytes; public int verts; public bool core; }
        [Serializable] struct WebManifest { public int version; public int totalMeshes; public long totalBytes; public int coreChunks; public long coreBytes; public WebChunkInfo[] chunks; }

        public Campus(GameObject owner,bool loadSync=true) {
            root=owner;
            View=Camera.main;
            if(!View) {
                View=new GameObject("First person").AddComponent<Camera>();
                View.gameObject.AddComponent<AudioListener>();
            }
            View.nearClipPlane=.08f; View.farClipPlane=470;View.fieldOfView=72;
            View.clearFlags=RenderSettings.skybox?CameraClearFlags.Skybox:CameraClearFlags.SolidColor;
            Sun=UnityEngine.Object.FindObjectOfType<Light>();
            if(!Sun)Sun=new GameObject("Sun").AddComponent<Light>();
            Sun.type=LightType.Directional;
            Sun.shadows=LightShadows.Soft;
            Sun.shadowStrength=0.88f;
            Sun.shadowBias=0.035f;
            Sun.shadowNormalBias=0.22f;
            QualitySettings.shadows=ShadowQuality.All;
            QualitySettings.shadowResolution=ShadowResolution.VeryHigh;
            // Browser shadow passes redraw dense campus meshes. Reserve the first split for close play.
#if UNITY_WEBGL && !UNITY_EDITOR
            QualitySettings.shadowCascades=2;
            QualitySettings.shadowCascade2Split=.22f;
            QualitySettings.shadowDistance=100f;
#else
            QualitySettings.shadowCascades=4;
            QualitySettings.shadowDistance=170f;
#endif
            RenderSettings.sun=Sun;
            RenderSettings.ambientMode=AmbientMode.Flat;
            RenderSettings.fog=true;RenderSettings.fogMode=FogMode.ExponentialSquared;
            exteriorPaint=new Material(Resources.Load<Shader>("BNUExterior"));
            BindSurfaceMaps();
            CampusLamps.Bind();
            assets.Add(exteriorPaint);
            var skySh=Resources.Load<Shader>("BNUSky");
            if(skySh){
                skyMat=new Material(skySh);
                assets.Add(skyMat);
                RenderSettings.skybox=skyMat;
                View.clearFlags=CameraClearFlags.Skybox;
            }
            solidShader=Resources.Load<Shader>("BNUSolid")??Shader.Find("Standard");
            Boundaries();Decorate();Classroom();
            CampusFoliage.Build(root.transform,exteriorPaint,assets,bikes);
            if(loadSync) LoadLegacySync();
        }
        Material footShadow;
        internal void GroundContact(Transform owner,bool dog=false){
            if(!footShadow){
                footShadow=new Material(Resources.Load<Shader>("FootShadow"));
                assets.Add(footShadow);
            }
            var quad=new GameObject("Contact");
            quad.transform.SetParent(owner,false);
            quad.transform.localRotation=Quaternion.Euler(90,0,0);
            quad.transform.localScale=new Vector3(1.04f,dog?2.15f:1.18f,1);
            quad.AddComponent<MeshFilter>().sharedMesh=GetPrimitiveMesh(PrimitiveType.Quad);
            var renderer=quad.AddComponent<MeshRenderer>();
            renderer.sharedMaterial=footShadow;
            renderer.shadowCastingMode=ShadowCastingMode.Off;
            renderer.receiveShadows=false;
        }
        void BindSurfaceMaps(){
            BindTex("_StoneTex","BNUStone");
            BindTex("_TurfTex","BNUTurf");
            BindTex("_GravelTex","BNUGravel");
        }
        void BindTex(string prop,string resName){
            var tex=Resources.Load<Texture2D>(resName);
            if(!tex)return;
            tex.wrapMode=TextureWrapMode.Repeat;
            tex.anisoLevel=8;
            exteriorPaint.SetTexture(prop,tex);
        }
        static readonly int MistId=Shader.PropertyToID("_CampusMist");
        public static void SetMist(double seconds,float late){
            RenderSettings.fogDensity=.0022f+late*.001f;
            Shader.SetGlobalVector(MistId,new Vector4((float)seconds,late,
                Mathf.Lerp(.009f,.015f,late),0));
        }
        public void SetSkyPalette(Color zenith,Color horizon,Color ground,Vector3 sunDir,Color sunCol,float night){
            Shader.SetGlobalColor("_GlobalSkyZenith",new Color(zenith.r,zenith.g,zenith.b,1));
            Shader.SetGlobalColor("_GlobalSkyHorizon",new Color(horizon.r,horizon.g,horizon.b,1));
            Shader.SetGlobalColor("_GlobalGroundBounce",new Color(ground.r,ground.g,ground.b,1));
            if(exteriorPaint){
                exteriorPaint.SetFloat("_Late",Mathf.InverseLerp(.86f,1f,night));
                exteriorPaint.SetColor("_SkyZenith",zenith);
                exteriorPaint.SetColor("_SkyHorizon",horizon);
                exteriorPaint.SetColor("_GroundBounce",ground);
            }
            if(skyMat){
                skyMat.SetColor("_Zenith",zenith);
                skyMat.SetColor("_Horizon",horizon);
                skyMat.SetColor("_Ground",ground);
                skyMat.SetVector("_SunDir",new Vector4(sunDir.x,sunDir.y,sunDir.z,0));
                skyMat.SetColor("_SunCol",sunCol);
                skyMat.SetFloat("_Night",night);
            }
        }
        public void Dispose(){
            foreach(var a in assets)if(a)UnityEngine.Object.Destroy(a);
            assets.Clear();paints.Clear();
        }
        public static bool HasLegacyFile{
            get{
#if UNITY_WEBGL && !UNITY_EDITOR
                return false;
#else
                return File.Exists(Path.Combine(Application.streamingAssetsPath,"BNUCampus","campus.bnu"));
#endif
            }
        }
        // Convert isolated rectangular glass faces to local pane UV + a constant room seed.
        // Reuse the existing color stream before GPU upload, on both .bnu and WebGL paths.
        static void PrepareFacade(byte[] data){
            const int stride=28;
            for(int o=0;o<data.Length;o+=stride){
                byte tag=data[o+27];
                if(tag==14 && data[o+24]==205 && data[o+25]==200 && data[o+26]==183){
                    float y=BitConverter.ToSingle(data,o+4);
                    if(y>8.02f && y<8.09f)data[o+27]=252;
                    continue;
                }
                if((tag!=96 && tag!=112) || o+4*stride>data.Length)continue;
                if(data[o+stride+27]!=tag || data[o+2*stride+27]!=tag || data[o+3*stride+27]!=tag)continue;
                int u=Mathf.Abs(BitConverter.ToSingle(data,o+12))>.65f ? 8 : 0;
                int depth=8-u;
                float coord=BitConverter.ToSingle(data,o+depth);
                float left=float.MaxValue,right=float.MinValue,bottom=float.MaxValue,top=float.MinValue;
                bool planar=true;
                for(int j=o;j<o+4*stride;j+=stride){
                    float x=BitConverter.ToSingle(data,j+u),y=BitConverter.ToSingle(data,j+4);
                    left=Mathf.Min(left,x);right=Mathf.Max(right,x);
                    bottom=Mathf.Min(bottom,y);top=Mathf.Max(top,y);
                    if(Mathf.Abs(BitConverter.ToSingle(data,j+depth)-coord)>.16f)planar=false;
                }
                if(!planar || top-bottom<.3f || top-bottom>5 || right-left<.21f || right-left>6 || top<1.2f)continue;
                int corners=0;
                for(int j=o;j<o+4*stride;j+=stride){
                    float x=BitConverter.ToSingle(data,j+u),y=BitConverter.ToSingle(data,j+4);
                    if(Mathf.Min(x-left,right-x)>.04f || Mathf.Min(y-bottom,top-y)>.04f)break;
                    corners |= 1 << ((x-left<.05f?0:1)+(y-bottom<.05f?0:2));
                }
                if(corners!=15)continue;
                // Group neighbouring lights on the same floor. Opposite wings get distinct seeds.
                int bay=Mathf.FloorToInt((left+right)*.5f/(tag==112?3.5f:5.4f));
                int floor=Mathf.FloorToInt((bottom+top)*.5f/(tag==112?3:3.6f));
                uint h=unchecked((uint)(bay*73856093 ^ floor*19349663 ^ Mathf.RoundToInt(coord*.5f)*83492791));
                h=unchecked((h^(h>>16))*0x7feb352du);
                byte seed=(byte)((h^(h>>15))&255);
                for(int j=o;j<o+4*stride;j+=stride){
                    data[j+24]=(byte)(BitConverter.ToSingle(data,j+u)-left<.05f?0:255);
                    data[j+25]=(byte)(BitConverter.ToSingle(data,j+4)-bottom<.05f?0:255);
                    data[j+26]=seed;
                    data[j+27]=(byte)(tag+4);
                }
                o+=3*stride;
            }
        }
        static bool IsSceneryWalker(int v,int k,byte[] verts){
            bool RGB(int offset,int r,int g,int b)=>verts[offset]==r&&verts[offset+1]==g&&verts[offset+2]==b;
            int end=v*28-4;
            return (v==3708 && k==21480 && RGB(24,50,49,53) && RGB(end,220,219,208)) ||
                   (v==3942 && k==22776 && RGB(24,138,134,122) && RGB(end,198,197,192)) ||
                   (v==4159 && k==23994 && RGB(24,67,86,105) && RGB(end,198,197,192));
        }
        void AddMesh(int v,int k,byte[] verts,byte[] inds,bool use16){
            // life.glb contains three static Walker prototypes. Both map formats
            // retain the topology and colours, but lose the source object names.
            // Only simulated students should appear as pedestrians in a match.
            int number=MeshCount++;
            if(IsSceneryWalker(v,k,verts)){SceneryWalkers++;return;}
            PrepareFacade(verts);
            var flags=MeshUpdateFlags.DontRecalculateBounds|MeshUpdateFlags.DontValidateIndices;
            var m=new Mesh {name="Campus "+number}; assets.Add(m);
            m.SetVertexBufferParams(v,Layout);
            m.SetVertexBufferData(verts,0,0,v*28,0,flags);
            m.SetIndexBufferParams(k,use16?IndexFormat.UInt16:IndexFormat.UInt32);
            m.SetIndexBufferData(inds,0,0,k*(use16?2:4),flags);
            m.subMeshCount=1;
            m.SetSubMesh(0,new SubMeshDescriptor(0,k){vertexCount=v},flags);
            m.RecalculateBounds();
            m.UploadMeshData(true);
            var o=new GameObject(m.name);
            o.transform.SetParent(root.transform);
            o.AddComponent<MeshFilter>().sharedMesh=m;
            var r=o.AddComponent<MeshRenderer>();r.sharedMaterial=exteriorPaint;
            if(m.bounds.size.y<1 || m.bounds.size.x>400)r.shadowCastingMode=ShadowCastingMode.Off;
        }
        public void LoadLegacySync(){
            using(var data=new BinaryReader(File.OpenRead(Path.Combine(Application.streamingAssetsPath,"BNUCampus","campus.bnu")))){
                while(true){
                    int v=data.ReadInt32();
                    if(v==0)break;
                    int k=data.ReadInt32();
                    if(v<0 || v>8000000 || k<3 || k>24000000)throw new InvalidDataException();
                    AddMesh(v,k,data.ReadBytes(v*28),data.ReadBytes(k*4),false);
                }
            }
        }
        public int LoadWebChunkBytes(byte[] gzBytes){
            using(var ms=new MemoryStream(gzBytes,false))
            using(var gz=new GZipStream(ms,CompressionMode.Decompress))
            using(var br=new BinaryReader(gz)){
                if(br.ReadUInt32()!=ChunkMagic)throw new InvalidDataException("Bad chunk magic");
                int count=br.ReadInt32();
                if(count<0||count>2000)throw new InvalidDataException("Bad chunk mesh count");
                for(int m=0;m<count;m++) DecodeMesh(br);
                return count;
            }
        }
        static void WriteFloatLE(byte[] dst,int offset,float val){
            var b=BitConverter.GetBytes(val);
            dst[offset]=b[0];dst[offset+1]=b[1];dst[offset+2]=b[2];dst[offset+3]=b[3];
        }
        void DecodeMesh(BinaryReader br){
            int v=br.ReadInt32();
            int k=br.ReadInt32();
            byte flags=br.ReadByte();
            bool use16=(flags&1)!=0;
            if(v<=0||v>8000000||k<3||k>24000000)throw new InvalidDataException("Invalid mesh counts");
            float minX=br.ReadSingle(),minY=br.ReadSingle(),minZ=br.ReadSingle();
            float maxX=br.ReadSingle(),maxY=br.ReadSingle(),maxZ=br.ReadSingle();
            float sx=(maxX-minX)/65535f,sy=(maxY-minY)/65535f,sz=(maxZ-minZ)/65535f;

            byte[] qx=br.ReadBytes(v*2),qy=br.ReadBytes(v*2),qz=br.ReadBytes(v*2);
            byte[] nx=br.ReadBytes(v),ny=br.ReadBytes(v),nz=br.ReadBytes(v);
            byte[] col=br.ReadBytes(v*4);
            byte[] verts=new byte[v*28];
            const float invN=1f/127f;
            for(int i=0;i<v;i++){
                int o=i*28,q=i*2,c=i*4;
                ushort ux=(ushort)(qx[q]|(qx[q+1]<<8));
                ushort uy=(ushort)(qy[q]|(qy[q+1]<<8));
                ushort uz=(ushort)(qz[q]|(qz[q+1]<<8));
                WriteFloatLE(verts,o,minX+ux*sx);
                WriteFloatLE(verts,o+4,minY+uy*sy);
                WriteFloatLE(verts,o+8,minZ+uz*sz);
                WriteFloatLE(verts,o+12,((sbyte)nx[i])*invN);
                WriteFloatLE(verts,o+16,((sbyte)ny[i])*invN);
                WriteFloatLE(verts,o+20,((sbyte)nz[i])*invN);
                verts[o+24]=col[c];verts[o+25]=col[c+1];verts[o+26]=col[c+2];verts[o+27]=col[c+3];
            }
            byte[] inds;
            if(use16){
                byte[] raw=br.ReadBytes(k*2);
                inds=new byte[k*2];
                ushort acc=0;
                for(int i=0;i<k;i++){
                    int p=i*2;
                    ushort d=(ushort)(raw[p]|(raw[p+1]<<8));
                    acc=unchecked((ushort)(acc+d));
                    inds[p]=(byte)(acc&0xFF);inds[p+1]=(byte)(acc>>8);
                }
            }else{
                byte[] raw=br.ReadBytes(k*4);
                inds=new byte[k*4];
                uint acc=0;
                for(int i=0;i<k;i++){
                    int p=i*4;
                    uint d=(uint)(raw[p]|(raw[p+1]<<8)|(raw[p+2]<<16)|(raw[p+3]<<24));
                    acc=unchecked(acc+d);
                    inds[p]=(byte)(acc&0xFF);inds[p+1]=(byte)((acc>>8)&0xFF);
                    inds[p+2]=(byte)((acc>>16)&0xFF);inds[p+3]=(byte)((acc>>24)&0xFF);
                }
            }
            AddMesh(v,k,verts,inds,use16);
        }
        public IEnumerator LoadWebChunks(Action<float,string> onProgress,Action onCoreReady,Action<string> onError){
            string baseUrl=Application.streamingAssetsPath.TrimEnd('/')+"/BNUCampus/web";
#if !UNITY_WEBGL || UNITY_EDITOR
            if(!baseUrl.Contains("://"))baseUrl="file:///"+baseUrl.Replace('\\','/');
#endif
            onProgress?.Invoke(0.02f,"正在读取校园资源清单…");
            string manifestJson=OnlineSocket.GetExternalManifestJson();
            bool externalManifest=!string.IsNullOrEmpty(manifestJson);
            if(!externalManifest){
                using(var req=UnityWebRequest.Get(baseUrl+"/manifest.json")){
                    yield return req.SendWebRequest();
                    if(req.result!=UnityWebRequest.Result.Success){
                        onError?.Invoke("资源清单加载失败："+req.error);
                        yield break;
                    }
                    manifestJson=req.downloadHandler.text;
                }
            }
            WebManifest manifest;
            try{manifest=JsonUtility.FromJson<WebManifest>(manifestJson);}
            catch(Exception e){onError?.Invoke("资源清单解析失败："+e.Message);yield break;}
            if(manifest.chunks==null||manifest.chunks.Length==0){
                onError?.Invoke("校园资源清单为空");
                yield break;
            }
            TotalChunks=manifest.chunks.Length;
            LoadedChunks=0;
            int coreTarget=manifest.coreChunks>0?Mathf.Min(manifest.coreChunks,TotalChunks):TotalChunks;
            bool coreSignaled=false;
            for(int i=0;i<TotalChunks;i++){
                var chunk=manifest.chunks[i];
                if(!coreSignaled){
                    float p=(float)i/coreTarget;
                    onProgress?.Invoke(Mathf.Lerp(0.05f,0.98f,p),$"正在加载校园核心建筑 {i+1}/{coreTarget}…");
                }
                string chunkUrl=externalManifest?chunk.file:(baseUrl+"/"+chunk.file);
                byte[] gzBytes;
                using(var req=UnityWebRequest.Get(chunkUrl)){
                    var op=req.SendWebRequest();
                    while(!op.isDone){
                        if(!coreSignaled){
                            float p=(i+req.downloadProgress)/coreTarget;
                            onProgress?.Invoke(Mathf.Lerp(0.05f,0.98f,p),$"正在下载校园区块 {i+1}/{coreTarget}…");
                        }
                        yield return null;
                    }
                    if(req.result!=UnityWebRequest.Result.Success){
                        if(!coreSignaled){onError?.Invoke($"区块 {chunk.file} 下载失败：{req.error}");yield break;}
                        Debug.LogWarning("Background chunk failed: "+chunk.file+" "+req.error);
                        continue;
                    }
                    gzBytes=req.downloadHandler.data;
                }
                // Decode chunk meshes with frame-time budget so browser UI stays responsive
                MemoryStream ms=null;GZipStream gz=null;BinaryReader br=null;
                int meshCount=0;
                string decodeErr=null;
                try{
                    ms=new MemoryStream(gzBytes,false);
                    gz=new GZipStream(ms,CompressionMode.Decompress);
                    br=new BinaryReader(gz);
                    if(br.ReadUInt32()!=ChunkMagic)throw new InvalidDataException("区块格式无效");
                    meshCount=br.ReadInt32();
                }catch(Exception e){decodeErr=e.Message;}
                if(decodeErr!=null){
                    br?.Dispose();gz?.Dispose();ms?.Dispose();
                    if(!coreSignaled){onError?.Invoke("模型解压失败："+decodeErr);yield break;}
                    continue;
                }
                float slice=Time.realtimeSinceStartup;
                for(int m=0;m<meshCount;m++){
                    try{DecodeMesh(br);}
                    catch(Exception e){decodeErr=e.Message;break;}
                    if(Time.realtimeSinceStartup-slice>0.014f){
                        yield return null;
                        slice=Time.realtimeSinceStartup;
                    }
                }
                br.Dispose();gz.Dispose();ms.Dispose();
                if(decodeErr!=null){
                    if(!coreSignaled){onError?.Invoke("模型解码失败："+decodeErr);yield break;}
                    continue;
                }
                LoadedChunks=i+1;
                if(!coreSignaled && LoadedChunks>=coreTarget){
                    coreSignaled=true;
                    onProgress?.Invoke(1f,"核心校园加载完成");
                    onCoreReady?.Invoke();
                }
                yield return null;
            }
            if(!coreSignaled){
                onProgress?.Invoke(1f,"校园加载完成");
                onCoreReady?.Invoke();
            }
        }
#endif
        void Boundaries(){
            // Building footprints are baked directly from campus/v2 GLBs into CampusWalls (1m grid).
        }
        public bool Free(Vector3 p) => GroundFree(p) && !HedgeCover.Shared.Contains(p,.35f);
        public bool ProjectileClear(Vector3 a,Vector3 b) => GroundFree(b) && HedgeCover.Shared.Hit(a,b)>1;
        static bool GroundFree(Vector3 p){
            if(p.x < -738 || p.x > 174 || p.z < -54 || p.z > 816) return false;
            if(CampusWalls.Solid(p.x, p.z)) return false;
            var tr=CampusTrunks.Data;
            for(int i=0;i<tr.Length;i+=3){
                float dx=p.x-tr[i],dz=p.z-tr[i+1];
                if(dx*dx+dz*dz<tr[i+2])return false;
            }
            return true;
        }
        // Extra safety clearance around walls & tree trunks for AI pathfinding nodes and shortcuts.
        public bool FreeAI(Vector3 p){
            const float pad=0.52f;
            if(!GroundFree(p)||HedgeCover.Shared.Contains(p,.35f+pad))return false;
            if(CampusWalls.Solid(p.x,p.z,0.35f+pad))return false;
            var tr=CampusTrunks.Data;
            for(int i=0;i<tr.Length;i+=3){
                float dx=p.x-tr[i],dz=p.z-tr[i+1];
                float r=Mathf.Sqrt(tr[i+2])+pad;
                if(dx*dx+dz*dz<r*r)return false;
            }
            return true;
        }
        // Patrol and wave starts may be random points on a path, including a new hedge.
        public Vector3 WalkerStart(Vector3 p){
            if(!HedgeCover.Shared.Contains(p,.35f))return p;
            for(int step=1;step<=8;step++){
                float d=step*.5f;
                foreach(var offset in new[]{P(d,0),P(-d,0),P(0,d),P(0,-d)})
                    if(Free(p+offset))return p+offset;
            }
            return p;
        }
        public Vector3 Slide(Vector3 p,Vector3 delta){
            var q=p+P(delta.x,0);if(GroundFree(q)&&HedgeCover.Shared.Hit(p,q,.35f)>1)p=q;
            q=p+P(0,delta.z);return GroundFree(q)&&HedgeCover.Shared.Hit(p,q,.35f)>1?q:p;
        }
        // Universal obstacle-avoiding step for all AI (students, patrols, wild critters, night monsters):
        // smoothly glides tangentially around circular tree trunks and steers around building corners.
        public Vector3 SteerMove(Vector3 p,Vector3 delta,ref int detourSign){
            float len=delta.magnitude;
            if(len<1e-5f)return p;
            Vector3 dir=delta*(1f/len);
            if(detourSign==0)detourSign=1;

            // 1. Proactive tangential steering around nearby tree trunks before touching them
            var tr=CampusTrunks.Data;
            Vector3 push=Vector3.zero;
            for(int i=0;i<tr.Length;i+=3){
                float tx=tr[i],tz=tr[i+1];
                float dx=p.x-tx,dz=p.z-tz;
                float r=Mathf.Sqrt(tr[i+2]);
                float avoidR=r+0.95f;
                float sq=dx*dx+dz*dz;
                if(sq>=avoidR*avoidR)continue;
                float d=Mathf.Sqrt(Mathf.Max(sq,1e-5f));
                float nx=dx/d,nz=dz/d;
                // Only steer if heading toward or skimming this trunk
                float into=-(dir.x*nx+dir.z*nz);
                if(into<-0.15f)continue;
                // Pick tangent side aligned with current heading (or persistent detourSign when head-on)
                float cross=nx*dir.z-nz*dir.x;
                float side=Mathf.Abs(cross)>0.12f?(cross>0?1f:-1f):(float)detourSign;
                float w=Mathf.Clamp01((avoidR-d)/0.95f);
                push+=P((-nz*side+nx*0.65f)*w*1.35f,(nx*side+nz*0.65f)*w*1.35f);
            }
            Vector3 tryDir=push.sqrMagnitude>1e-5f?(dir+push).normalized:dir;
            Vector3 next=Slide(p,tryDir*len);
            if((next-p).sqrMagnitude>=len*len*0.30f)return next;

            // 2. Multi-angle feeler fallback if blocked by a building corner or tight tree pair
            int[] angles={30,-30,60,-60,90,-90,125,-125};
            for(int i=0;i<angles.Length;i++){
                float ang=angles[i]*detourSign;
                float rad=ang*Mathf.Deg2Rad;
                float c=Mathf.Cos(rad),s=Mathf.Sin(rad);
                Vector3 rotDir=P(dir.x*c-dir.z*s,dir.x*s+dir.z*c);
                Vector3 cand=Slide(p,rotDir*len);
                if((cand-p).sqrMagnitude>=len*len*0.25f)return cand;
            }
            detourSign=-detourSign;
            return next;
        }
        public bool Clear(Vector3 a,Vector3 b){
            if(HedgeCover.Shared.Hit(a,b)<=1)return false;
            return ClearGround(a,b);
        }
        public float ShotRange(Vector3 origin,Vector3 direction,float range){
            float hit=HedgeCover.Shared.Hit(origin,origin+direction*range);
            return hit>1?range:hit*range;
        }
        public bool ClearGround(Vector3 a,Vector3 b){
            int n=Math.Max(1,Mathf.CeilToInt(Vector3.Distance(a,b)/0.45f));
            for(int i=1;i<n;i++)if(!GroundFree(Vector3.Lerp(a,b,i/(float)n)))return false;
            return true;
        }
        public bool ClearAI(Vector3 a,Vector3 b){
            int n=Math.Max(1,Mathf.CeilToInt(Vector3.Distance(a,b)/0.45f));
            for(int i=1;i<n;i++)if(!FreeAI(Vector3.Lerp(a,b,i/(float)n)))return false;
            return true;
        }
        // Reuse a 2 m grid across full BNU Haidian campus for short-lived routes.
        const int W=456,H=436;
        readonly int[] prev=new int[W*H],queue=new int[W*H];
        bool[] open;
        static Vector3 Point(int i)=>P(i%W*2-738,i/W*2-54);
        static int Id(Vector3 p)=>Mathf.Clamp(Mathf.RoundToInt((p.z+54)/2),0,H-1)*W+Mathf.Clamp(Mathf.RoundToInt((p.x+738)/2),0,W-1);
        static readonly int[] step={1,W,-1,-W};
        int SnapOpen(int cell){
            if(open[cell])return cell;
            int cx=cell%W,cz=cell/W;
            for(int r=1;r<=4;r++){
                for(int dz=-r;dz<=r;dz++)for(int dx=-r;dx<=r;dx++){
                    if(Math.Abs(dx)!=r&&Math.Abs(dz)!=r)continue;
                    int nx=cx+dx,nz=cz+dz;
                    if(nx>=0&&nx<W&&nz>=0&&nz<H&&open[nz*W+nx])return nz*W+nx;
                }
            }
            return cell;
        }
        public List<Vector3> Route(Vector3 a,Vector3 b){
            if(open==null){open=new bool[W*H];for(int i=0;i<open.Length;i++)open[i]=FreeAI(Point(i));}
            var path=new List<Vector3>();
            int head=0,end=1,from=SnapOpen(Id(a)),to=SnapOpen(Id(b));
            Array.Clear(prev,0,prev.Length);prev[from]=-1;queue[0]=from;
            while(head<end&&prev[to]==0){
                int i=queue[head++];
                foreach(int offset in step){
                    int j=i+offset;
                    if(j<0||j>=open.Length||prev[j]!=0||!open[j]||Math.Abs(i%W-j%W)>1)continue;
                    prev[j]=i+1;queue[end++]=j;
                }
            }
            if(prev[to]==0)return path;
            path.Add(b);
            for(int i=to;i!=from;i=prev[i]-1)path.Add(Point(i));
            path.Reverse();
            for(int i=0;i<path.Count-1;){
                int j=i+1;
                while(j+1<path.Count && ClearAI(path[i],path[j+1])) j++;
                if(j>i+1)path.RemoveRange(i+1,j-i-1);
                i++;
            }
            return path;
        }
#if !MIDNIGHT_SERVER
        readonly Dictionary<PrimitiveType,Mesh> primMeshes=new Dictionary<PrimitiveType,Mesh>();
        Mesh GetPrimitiveMesh(PrimitiveType type){
            if(primMeshes.TryGetValue(type,out var mesh))return mesh;
            string builtin=type==PrimitiveType.Cube?"Cube.fbx":type==PrimitiveType.Sphere?"Sphere.fbx":type==PrimitiveType.Cylinder?"Cylinder.fbx":type==PrimitiveType.Capsule?"Capsule.fbx":"Quad.fbx";
            mesh=Resources.GetBuiltinResource<Mesh>(builtin);
            if(!mesh){
                var tmp=GameObject.CreatePrimitive(type);
                mesh=tmp.GetComponent<MeshFilter>().sharedMesh;
                UnityEngine.Object.Destroy(tmp);
            }
            primMeshes[type]=mesh;
            return mesh;
        }
        public Material Paint(Color color){
            if(!paints.TryGetValue(color,out var m)){
                m=new Material(solidShader);m.color=color;
                if(m.HasProperty("_Glossiness"))m.SetFloat("_Glossiness",.09f);
                assets.Add(m);paints.Add(color,m);
            }
            return m;
        }
        public GameObject Part(PrimitiveType type,Vector3 pos,Vector3 size,Color color,Transform parent=null){
            var g=new GameObject(type.ToString());
            g.transform.SetParent(parent?parent:root.transform,false);
            g.transform.localPosition=pos;g.transform.localScale=size;
            g.AddComponent<MeshFilter>().sharedMesh=GetPrimitiveMesh(type);
            g.AddComponent<MeshRenderer>().sharedMaterial=Paint(color);
            return g;
        }
        public GameObject MeshPart(Mesh mesh,Vector3 pos,Vector3 size,Color color,Transform parent=null){
            var g=new GameObject(mesh.name);
            g.transform.SetParent(parent?parent:root.transform,false);
            g.transform.localPosition=pos;g.transform.localScale=size;
            g.AddComponent<MeshFilter>().sharedMesh=mesh;
            g.AddComponent<MeshRenderer>().sharedMaterial=Paint(color);
            return g;
        }
        void Decorate(){
            for(int i=0;i<Doors.Length;i++){
                Color c=i==5?new Color(.98f,.51f,.12f):new Color(.08f,.7f,.61f);
                Part(PrimitiveType.Cylinder,Doors[i]+Vector3.up*.14f,new Vector3(3,.06f,3),c);
                Part(PrimitiveType.Cylinder,Doors[i]+Vector3.up*.21f,new Vector3(2.65f,.024f,2.65f),new Color(.08f,.2f,.25f));
            }
        }
        void Classroom(){
            var wood=new Color(.64f,.39f,.2f);
            var cream=new Color(.88f,.84f,.71f);
            var green=new Color(.055f,.24f,.18f);
            Action<float,float,float,float,float,float,Color> box=(x,y,z,w,h,l,c)=>Part(PrimitiveType.Cube,Studio+new Vector3(x,y,z),new Vector3(w,h,l),c);
            box(0,4.65f,0,14,.24f,15,cream);
            box(0,0,0,14,.12f,14,cream);box(0,2,5,14,5,.2f,cream);
            box(0,2.25f,4.8f,9,2.8f,.15f,wood);box(0,2.25f,4.68f,8.8f,2.6f,.1f,green);
            var frame=new Color(.23f,.3f,.34f);
            var glass=new Color(.55f,.79f,.88f);
            for(int side=-1;side<=1;side+=2){
                box(6.75f*side,2,0,.24f,5,15,cream);
                for(int i=-2;i<=1;i++){
                    box(6.57f*side,2.45f,i*2.5f,.2f,2.5f,2.3f,frame);
                    box(6.44f*side,2.45f,i*2.5f,.08f,2.36f,2.16f,glass);
                    box(6.38f*side,2.45f,i*2.5f,.08f,2.36f,.07f,frame);
                    box(6.38f*side,3.07f,i*2.5f,.08f,.07f,2.16f,frame);
                    box(2.8f*side,4.38f,i*2.5f,2,.15f,.4f,frame);
                    box(2.8f*side,4.28f,i*2.5f,1.95f,.09f,.35f,Color.white);
                }
            }
            box(0,2.25f,4.61f,.045f,2.6f,.05f,wood);
            box(0,.91f,4.54f,9,.07f,.3f,wood);
            for(int i=0;i<7;i++)box(-3+i*.28f,.98f,4.5f,.18f,.04f,.04f,Color.white);
            Part(PrimitiveType.Cylinder,Studio+new Vector3(0,4.08f,4.8f),new Vector3(.66f,.075f,.66f),Color.white).transform.localRotation=Quaternion.Euler(90,0,0);
            box(0,4.18f,4.68f,.035f,.22f,.035f,frame);
            box(.07f,4.08f,4.68f,.17f,.035f,.035f,frame);
            box(0,.65f,3.4f,2.2f,1.3f,.85f,wood);
            for(int i=-3;i<=3;i++)for(int j=-3;j<=1;j++){
                box(i*1.75f,.8f,j*1.6f,1.55f,.12f,.7f,wood);
                box(i*1.75f,.4f,j*1.6f,1.3f,.8f,.35f,cream);
                box(i*1.75f,.48f,j*1.6f-.55f,.8f,.1f,.4f,wood);
                box(i*1.75f,.78f,j*1.6f-.77f,.8f,.54f,.09f,wood);
                box(i*1.75f,.88f,j*1.6f,.56f,.025f,.35f,Color.white);
            }
        }
#endif
    }
}
