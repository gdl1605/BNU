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
            P(115,65),P(112,172),P(-112,172),P(-115,58),P(0,123),P(163,355),P(0,232),P(135,128),P(-728,206),P(-416,56),P(-55,42)
        };
        public static readonly string[] Labels={"教二楼","教四楼","教八楼","教十楼","前主楼 · 教务","东门","图书馆","教三楼","杏坛路","学八楼","总务处 · 临时"};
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
        public int MeshCount;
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
            QualitySettings.shadowCascades=4;
            QualitySettings.shadowDistance=170f;
            RenderSettings.sun=Sun;
            RenderSettings.ambientMode=AmbientMode.Flat;
            RenderSettings.fog=true;RenderSettings.fogMode=FogMode.ExponentialSquared;
            exteriorPaint=new Material(Resources.Load<Shader>("BNUExterior"));
            BindSurfaceMaps();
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
            CampusFoliage.Build(root.transform,exteriorPaint,assets);
            if(loadSync) LoadLegacySync();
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
        public void SetSkyPalette(Color zenith,Color horizon,Color ground,Vector3 sunDir,Color sunCol,float night){
            Shader.SetGlobalColor("_GlobalSkyZenith",new Color(zenith.r,zenith.g,zenith.b,1));
            Shader.SetGlobalColor("_GlobalSkyHorizon",new Color(horizon.r,horizon.g,horizon.b,1));
            Shader.SetGlobalColor("_GlobalGroundBounce",new Color(ground.r,ground.g,ground.b,1));
            if(exteriorPaint){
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
        void AddMesh(int v,int k,byte[] verts,byte[] inds,bool use16){
            var flags=MeshUpdateFlags.DontRecalculateBounds|MeshUpdateFlags.DontValidateIndices;
            var m=new Mesh {name="Campus "+MeshCount++}; assets.Add(m);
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
            // Simplified collision footprints, shared by first person and NPC navigation.
            Wall(-161,-37,-68,24);Wall(67,-43,141,36);
            Wall(-159,62,-70,84);Wall(-159,58,-145,62);Wall(-83,58,-70,62);Wall(70,69,159,91);Wall(70,65,83,69);Wall(144,65,159,69);
            Wall(-155,175,-69,195);Wall(69,175,155,195);
            Wall(-162,96,-138,160);Wall(138,96,162,160);Wall(67,134,85,158);
            Wall(-46,127,46,152);Wall(-46,92,-31,127);Wall(31,92,46,127);
            Wall(-50,153,50,203);Wall(-51,234,51,300);Wall(-51,302,51,351);
            Wall(-177,242,-74,273);Wall(-178,285,-73,340);
            Wall(70,206,136,224);Wall(76,233,148,257);
            Wall(72,272,94,326);Wall(94,260,130,290);
            Wall(131,252,155,336);Wall(77,326,151,343);
            Wall(151,235,168,346);
            Wall(-679,-44,-204,-24);Wall(-345,-2,-204,57);Wall(-464,38,-368,54);Wall(-464,29,-446,63);Wall(-386,29,-368,63);
            Wall(-464,-8,-368,9);Wall(-464,-16,-446,18);Wall(-386,-16,-368,18);Wall(-599,87,-499,190);Wall(-687,89,-628,190);
            Wall(-689,-15,-660,60);Wall(-580,-14,-489,64);Wall(-653,-10,-589,60);
            Wall(-259,225,-221,305);Wall(-339,304,-259,365);
            Wall(-475,99,-357,170);Wall(-696,234,-630,253);Wall(-696,301,-630,319);Wall(-696,219,-681,234);Wall(-696,283,-681,301);
            Wall(-4,26,4,33);Wall(-49,5,-39,19);Wall(-7,58,7,71);
        }
        void Wall(float x,float z,float x2,float z2)=>Walls.Add(Rect.MinMaxRect(x-.5f,z-.5f,x2+.5f,z2+.5f));
        public bool Free(Vector3 p){
            if(p.x < -738 || p.x>169 || p.z < -39 || p.z>365) return false;
            var v=new Vector2(p.x,p.z);
            foreach(var r in Walls)if(r.Contains(v))return false;
            return true;
        }
        public Vector3 Slide(Vector3 p,Vector3 delta){
            var q=p+P(delta.x,0);if(Free(q))p=q;
            q=p+P(0,delta.z);return Free(q)?q:p;
        }
        public bool Clear(Vector3 a,Vector3 b){
            int n=Mathf.CeilToInt(Vector3.Distance(a,b));
            for(int i=1;i<n;i++)if(!Free(Vector3.Lerp(a,b,i/(float)n)))return false;
            return true;
        }
        // Reuse a 2 m grid for short-lived routes. Avoids a dependency on baked NavMesh assets.
        const int W=454,H=202;
        readonly int[] prev=new int[W*H],queue=new int[W*H];
        bool[] open;
        static Vector3 Point(int i)=>P(i%W*2-738,i/W*2-38);
        static int Id(Vector3 p)=>Mathf.Clamp(Mathf.RoundToInt((p.z+38)/2),0,H-1)*W+Mathf.Clamp(Mathf.RoundToInt((p.x+738)/2),0,W-1);
        static readonly int[] step={1,W,-1,-W};
        public List<Vector3> Route(Vector3 a,Vector3 b){
            if(open==null){open=new bool[W*H];for(int i=0;i<open.Length;i++)open[i]=Free(Point(i));}
            var path=new List<Vector3>();
            int head=0,end=1,from=Id(a),to=Id(b);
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
                while(j+1<path.Count && Clear(path[i],path[j+1])) j++;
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
        void PathLamp(float x,float z){
            var dark=new Color(.13f,.14f,.17f);
            Part(PrimitiveType.Cylinder,P(x,z)+Vector3.up*1.88f,new Vector3(.115f,1.88f,.115f),dark);
            Part(PrimitiveType.Cylinder,P(x,z)+Vector3.up*4.09f,new Vector3(.66f,.061f,.66f),dark);
            var lamp=Part(PrimitiveType.Cylinder,P(x,z)+Vector3.up*3.86f,new Vector3(.43f,.19f,.43f),Color.white);
            if(!lantern){lantern=new Material(solidShader);lantern.SetColor("_EmissionColor",new Color(2.5f,1.37f,.47f));assets.Add(lantern);}
            lamp.GetComponent<Renderer>().sharedMaterial=lantern;
        }
        Material lantern;
        void Decorate(){
            for(int z=6;z<122;z+=28){PathLamp(-23,z);PathLamp(23,z);}
            for(int x=-717;x<-190;x+=30){PathLamp(x,79);PathLamp(x,206);}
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
