// Original stylised campus cast. One cached skinned mesh per role.
#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
namespace Bnu {
static partial class Students {
 static readonly Dictionary<ActorRole,Mesh> cache=new Dictionary<ActorRole,Mesh>();
 static Material cloth;
 static Mesh[] naiwaMeshes;
 static Material[] naiwaMats;
 static readonly Material[] roaming=new Material[4];
 static int NaiwaIndex(ActorRole role)=>role==ActorRole.Beast?0:role==ActorRole.BeastPink?1:role==ActorRole.BeastDog?2:role==ActorRole.BeastMouse?3:-1;
 public static readonly string[] CritterNames={"奶蛙·黄","奶蛙·粉","奶狗","奶鼠"};
 static MaterialPropertyBlock naiwaMpb;
 static readonly int AtkPropId=Shader.PropertyToID("_Atk");
 public static void SetNaiwaPose(Renderer r,float mode,float phase,float strength,float extra=0f){
    if(!r)return;
    if(naiwaMpb==null)naiwaMpb=new MaterialPropertyBlock();
    naiwaMpb.SetVector(AtkPropId,new Vector4(mode,phase,strength,extra));
    r.SetPropertyBlock(naiwaMpb);
 }
 public static bool GetNaiwaVisual(int kind,out Mesh mesh,out Material mat){
    EnsureNaiwa();
    if(naiwaMeshes!=null&&kind>=0&&kind<4&&naiwaMeshes[kind]){
        mesh=naiwaMeshes[kind];mat=naiwaMats[kind];return true;
    }
    mesh=null;mat=null;return false;
 }
 static void EnsureNaiwa(){
    if(naiwaMeshes!=null)return;
    naiwaMeshes=new Mesh[4];
    naiwaMats=new Material[4];
    var asset=Resources.Load<TextAsset>("BNUNaiwa");
    var sh=Resources.Load<Shader>("NaiwaSkin")??Resources.Load<Shader>("CampusCloth");
    if(!asset||asset.bytes==null||asset.bytes.Length<8)return;
    using(var ms=new MemoryStream(asset.bytes,false))
    using(var gz=new GZipStream(ms,CompressionMode.Decompress))
    using(var br=new BinaryReader(gz)){
        uint magic=br.ReadUInt32();
        bool hasHug=magic==0x3349414Eu; // "NAI3"
        if(magic!=0x3249414Eu&&!hasHug)return; // "NAI2" or "NAI3"
        int count=br.ReadInt32();
        for(int k=0;k<count;k++){
            int mode=br.ReadInt32();
            int vc=br.ReadInt32();
            int ic=br.ReadInt32();
            var verts=new Vector3[vc];
            var norms=new Vector3[vc];
            var cols=new Color32[vc];
            var uv0=new Vector2[vc];
            var uv1=new Vector2[vc];
            var tans=new Vector4[vc];
            const float invP=1f/2000f,invN=1f/32767f;
            for(int i=0;i<vc;i++){
                verts[i]=new Vector3(br.ReadInt16()*invP,br.ReadInt16()*invP,br.ReadInt16()*invP);
                norms[i]=new Vector3(br.ReadInt16()*invN,br.ReadInt16()*invN,br.ReadInt16()*invN);
                byte cr=br.ReadByte(),cg=br.ReadByte(),cb=br.ReadByte(),slot=br.ReadByte();
                cols[i]=new Color32(cr,cg,cb,hasHug?slot:(byte)(slot*32));
                short rx=br.ReadInt16(),ry=br.ReadInt16(),rz=br.ReadInt16(),rw=br.ReadInt16();
                if(rw==-32768){uv0[i]=Vector2.zero;uv1[i]=new Vector2(0,-99f);}
                else{uv0[i]=new Vector2(rx*invP,ry*invP);uv1[i]=new Vector2(rz*invP,rw*invP);}
                if(hasHug){
                    tans[i]=new Vector4(br.ReadInt16()*invP,br.ReadInt16()*invP,br.ReadInt16()*invP,slot*(1f/255f));
                }
            }
            var inds=new int[ic];
            for(int i=0;i<ic;i++)inds[i]=br.ReadUInt16();
            if(mode>=0&&mode<4){
                var m=new Mesh{name="Naiwa "+mode};
                m.vertices=verts;m.normals=norms;m.colors32=cols;m.uv=uv0;m.uv2=uv1;
                if(hasHug)m.tangents=tans;
                m.SetTriangles(inds,0,true);
                m.RecalculateBounds();
                var bounds=m.bounds;bounds.Expand(new Vector3(.24f,.32f,1.6f));m.bounds=bounds;
                m.UploadMeshData(true);
                naiwaMeshes[mode]=m;
                var mat=new Material(sh);
                if(mat.HasProperty("_Kind"))mat.SetFloat("_Kind",mode);
                naiwaMats[mode]=mat;
            }
        }
    }
 }
 static Transform Joint(Transform parent,string name,float x,float y,float z=0){
    var t=new GameObject(name).transform;t.SetParent(parent,false);t.localPosition=new Vector3(x,y,z);return t;
 }
 public static RigJoints Make(Transform root,ActorRole role,bool inWorld=false){
    int ni=NaiwaIndex(role);
    if(ni>=0){
        EnsureNaiwa();
        if(naiwaMeshes[ni]){
            var body=Joint(root,"Spine",0,.82f);
            var meshGo=new GameObject("NaiwaMesh");
            meshGo.layer=root.gameObject.layer;
            meshGo.transform.SetParent(body,false);
            meshGo.transform.localPosition=new Vector3(0,-.82f,0);
            meshGo.AddComponent<MeshFilter>().sharedMesh=naiwaMeshes[ni];
            var nr=meshGo.AddComponent<MeshRenderer>();
            if(inWorld&&!roaming[ni]){
                roaming[ni]=new Material(naiwaMats[ni]);
                roaming[ni].SetFloat("_CampusActor",1);
            }
            nr.sharedMaterial=inWorld?roaming[ni]:naiwaMats[ni];
            if(root.gameObject.layer!=30&&root.gameObject.layer!=29)nr.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
            var head=Joint(body,"Head",0,.55f);
            var legL=Joint(body,"Hip L",-.22f,-.45f);var legR=Joint(body,"Hip R",.22f,-.45f);
            var armL=Joint(body,"Shoulder L",-.42f,.05f);var armR=Joint(body,"Shoulder R",.42f,.05f);
            return new RigJoints{torso=body,head=head,leftLeg=legL,rightLeg=legR,kneeL=Joint(legL,"Knee",0,-.2f),kneeR=Joint(legR,"Knee",0,-.2f),leftArm=armL,rightArm=armR,elbowL=Joint(armL,"Elbow",0,-.2f),elbowR=Joint(armR,"Elbow",0,-.2f),meshRenderer=nr};
        }
    }
    if(role==ActorRole.Student||role==ActorRole.Teacher)root.localScale=Vector3.one*(role==ActorRole.Student?.95f:1.045f);
    var t=Joint(root,"Spine",0,.89f);
    Transform[] bones={t,Joint(t,"Head",0,role==ActorRole.Teacher?.62f:.606f),Joint(root,"Hip L",-.103f,.857f),Joint(root,"Hip R",.103f,.857f),null,null,
        Joint(t,"Shoulder L",-.227f,.405f),Joint(t,"Shoulder R",.227f,.405f),null,null,null,null};
    for(int i=0;i<2;i++){
        bones[i+4]=Joint(bones[i+2],"Knee",0,-.39f);
        bones[i+8]=Joint(bones[i+6],"Elbow",0,-.285f);
        bones[i+10]=Joint(bones[i+4],"Ankle",0,-.33f);
    }
    if(role==ActorRole.Beast){
        bones[1].localPosition=new Vector3(0,.45f,.115f);
        for(int i=0;i<2;i++){
            int sign=i*2-1;
            bones[i+2].SetParent(t,false);
            bones[i+2].localPosition=new Vector3(sign*.26f,-.47f,0);
            bones[i+6].localPosition=new Vector3(sign*.49f,.04f,.04f);
        }
    }
    bool ink=DrawInInk(role);
    if(ink)bones[1].localPosition=Vector3.up*.287f;
    if(!cache.TryGetValue(role,out var mesh)||!mesh){
        mesh=ink ? new InkDrawing().Build(root,bones,role) : new Tailor().Sew(root,bones,role);cache[role]=mesh;
    }
    if(ink&&!inkMaterial)inkMaterial=new Material(Resources.Load<Shader>("CampusInk"));
    if(!ink&&!cloth)cloth=new Material(Resources.Load<Shader>("CampusCloth"));
    var skin=root.gameObject.AddComponent<SkinnedMeshRenderer>();
    skin.sharedMesh=mesh;skin.bones=bones;skin.rootBone=root;skin.sharedMaterial=ink?inkMaterial:cloth;
    skin.localBounds=new Bounds(Vector3.up, new Vector3(2.2f,2.5f,2.5f));
    return new RigJoints{ink=ink,torso=t,head=bones[1],leftLeg=bones[2],rightLeg=bones[3],kneeL=bones[4],kneeR=bones[5],leftArm=bones[6],rightArm=bones[7],elbowL=bones[8],elbowR=bones[9],ankleL=bones[10],ankleR=bones[11]};
 }
 sealed partial class Tailor{
    readonly List<Vector3> v=new List<Vector3>();
    readonly List<int> f=new List<int>();
    readonly List<Color32> col=new List<Color32>();
    readonly List<BoneWeight> weights=new List<BoneWeight>();
    Vector3[] origins;
    int b;
    bool beast,hem;
    // Sections are drawn bottom to top. X/Y radii are independent to tailor the silhouette.
    void Form(int rgb,Vector3 o,Vector3 rot,int n,params (float y,float w,float d,float x,float z)[] rows){
        int start=v.Count;
        var q=Quaternion.Euler(rot);
        var tint=new Color32((byte)(rgb>>16),(byte)(rgb>>8),(byte)rgb,255);
        for(int j=0;j<rows.Length;j++){
            var r=rows[j];
            for(int i=0;i<n;i++){
                float a=i*6.2831853f/n;
                var pos=o+q*new Vector3(r.x+r.w*Mathf.Cos(a),r.y,r.z+r.d*Mathf.Sin(a));
                if(!beast&&b==1)pos=Vector3.Scale(pos,Vector3.one*(teacher?.94f:reader?1.065f:1.02f))+Vector3.up*.007f;
                if(!beast&&b==0)pos.y*=1.03f;
                if(!beast&&teacher&&(b==0||b>=6))pos.x*=1.075f;
                v.Add(origins[b]+pos);col.Add(tint);
                float blend=beast?0:b>=2&&b<=3?Mathf.Clamp01((-pos.y-.337f)/.105f):b==6||b==7?Mathf.Clamp01((-pos.y-.235f)/.10f):0;
                int first=b,second=blend>0?b+2:b;
                if(!beast&&(b==2||b==3)&&pos.y<-.67f){
                    first=b+2;second=b+8;
                    blend=Mathf.SmoothStep(0,1,(-pos.y-.67f)/.047f);
                }
                // Let the hem lift with the nearer thigh. Keep the placket centred.
                if(hem&&pos.y<.025f){
                    second=pos.x<0?2:3;
                    blend=.67f*Mathf.SmoothStep(0,1,(.025f-pos.y)/.135f)*Mathf.Clamp01(Mathf.Abs(pos.x)/.085f);
                }
                weights.Add(new BoneWeight{boneIndex0=first,weight0=1-blend,boneIndex1=second,weight1=blend});
                int x=start+j*n+i,z=start+j*n+(i+1)%n;
                if(j>0){f.Add(x-n);f.Add(x);f.Add(z);f.Add(x-n);f.Add(z);f.Add(z-n);}
                if(i>0&&i<n-1&&(j==0||j==rows.Length-1)){
                    f.Add(start+j*n);f.Add(j==0?x:z);f.Add(j==0?z:x);
                }
            }
        }
    }
    void Oval(int c,float x,float y,float z,float w,float h,float d,float tilt=0,float rx=0,float ry=0,int n=9){
        Form(c,new Vector3(x,y,z),new Vector3(rx,ry,tilt),n,(-h,.09f*w,.09f*d,0,0),(-h*.7f,w*.72f,d*.72f,0,0),(0,w,d,0,0),(h*.7f,w*.72f,d*.72f,0,0),(h,w*.09f,d*.09f,0,0));
    }
    void Band(int c,float x,float y,float z,float w,float h,float d,float angle=0,float rx=0){
        Form(c,new Vector3(x,y,z),new Vector3(rx,0,angle),12,(-h,w*.92f,d*.92f,0,0),(-h*.65f,w,d,0,0),(h*.65f,w,d,0,0),(h,w*.92f,d*.92f,0,0));
    }
    public Mesh Sew(Transform root,Transform[] bones,ActorRole role){
        var bind=new Matrix4x4[bones.Length];origins=new Vector3[bones.Length];
        for(int i=0;i<bones.Length;i++){origins[i]=bones[i].localPosition+(bones[i].parent==root?Vector3.zero:origins[System.Array.IndexOf(bones,bones[i].parent)]);bind[i]=Matrix4x4.Translate(-origins[i]);}
        beast=role==ActorRole.Beast;
        if(beast){
            const int gold=0xffac20,navy=0x211837,ivory=0xffea9c;
            b=0;
            Oval(gold,0,-.04f,0,.59f,.68f,.52f,n:16);
            Oval(ivory,0,-.13f,.262f,.459f,.49f,.324f,n:16);
            Band(navy,0,.32f,0,.535f,.071f,.469f);
            b=1;
            Oval(gold,0,0,0,.61f,.428f,.445f,n:16);
            Oval(navy,0,.04f,.305f,.555f,.209f,.17f,n:16);
            Oval(0x772336,0,-.174f,.398f,.152f,.069f,.045f);
            Band(ivory,0,.313f,.288f,.048f,.058f,.044f,45);
            for(int s=-1;s<=1;s+=2){
                b=1;
                Oval(navy,s*.407f,.304f,-.12f,.126f,.415f,.108f,-s*32,-22);
                Oval(0xff6240,s*.451f,.38f,-.049f,.068f,.259f,.055f,-s*32,-22);
                Oval(0xfffb95,s*.212f,.044f,.457f,.056f,.111f,.045f);
                Oval(0xffffff,s*.222f,.084f,.488f,.024f,.03f,.019f);
                Band(ivory,s*.071f,-.153f,.44f,.022f,.037f,.018f);
                Oval(0xff6923,s*.364f,-.145f,.328f,.074f,.041f,.044f);
                b=s<0?2:3;
                Oval(navy,0,-.196f,.08f,.189f,.162f,.30f);
                b=s<0?6:7;
                Oval(gold,s*.033f,-.15f,.09f,.125f,.239f,.119f,0,-24);
                Oval(navy,s*.036f,-.332f,.20f,.135f,.14f,.15f);
            }
        }else{
            Dress(role);
        }
        var m=new Mesh{name="Campus / "+role};
        m.SetVertices(v);m.SetTriangles(f,0);m.SetColors(col);
        m.boneWeights=weights.ToArray();m.bindposes=bind;
        m.RecalculateNormals();m.RecalculateBounds();
        return m;
    }
 }
}
}
#endif
