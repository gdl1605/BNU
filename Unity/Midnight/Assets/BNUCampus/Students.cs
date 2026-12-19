// Original stylised campus cast. One cached skinned mesh per uniform.
#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
namespace Bnu {
static class Students {
 static readonly Dictionary<ActorRole,Mesh> cache=new Dictionary<ActorRole,Mesh>();
 static Material cloth;
 static Mesh[] naiwaMeshes;
 static Material[] naiwaMats;
 static Mesh[] humanMeshes;
 static Material[] humanMats;
 static Vector3[,] humanJoints;
 static Material armbandMat;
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
 static int HumanIndex(ActorRole role)=>role==ActorRole.PlayerAlly?0:role==ActorRole.PlayerEnemy?1:role==ActorRole.Student?2:role==ActorRole.Monitor?3:role==ActorRole.Assistant?4:5;
 static void EnsureHumans(){
    if(humanMeshes!=null)return;
    humanMeshes=new Mesh[6];
    humanMats=new Material[6];
    humanJoints=new Vector3[6,10];
    var asset=Resources.Load<TextAsset>("BNUHumans");
    var sh=Resources.Load<Shader>("CampusHuman")??Shader.Find("Standard");
    if(!asset||asset.bytes==null||asset.bytes.Length<8)return;
    using(var ms=new MemoryStream(asset.bytes,false))
    using(var gz=new GZipStream(ms,CompressionMode.Decompress))
    using(var br=new BinaryReader(gz)){
        if(br.ReadUInt32()!=0x314D5548u)return; // "HUM1"
        int count=br.ReadInt32();
        for(int k=0;k<count&&k<6;k++){
            int vc=br.ReadInt32(),ic=br.ReadInt32(),jpgLen=br.ReadInt32();
            for(int j=0;j<10;j++)humanJoints[k,j]=new Vector3(br.ReadSingle(),br.ReadSingle(),br.ReadSingle());
            var verts=new Vector3[vc];
            var norms=new Vector3[vc];
            var uvs=new Vector2[vc];
            var bw=new BoneWeight[vc];
            const float invP=1f/4000f,invN=1f/32767f,invU=1f/65535f,invW=1f/255f;
            for(int i=0;i<vc;i++){
                verts[i]=new Vector3(br.ReadInt16()*invP,br.ReadInt16()*invP,br.ReadInt16()*invP);
                norms[i]=new Vector3(br.ReadInt16()*invN,br.ReadInt16()*invN,br.ReadInt16()*invN);
                uvs[i]=new Vector2(br.ReadUInt16()*invU,br.ReadUInt16()*invU);
                byte b0=br.ReadByte(),b1=br.ReadByte(),w0b=br.ReadByte();br.ReadByte();
                float w0=w0b*invW;
                bw[i]=new BoneWeight{boneIndex0=b0,weight0=w0,boneIndex1=b1,weight1=1f-w0};
            }
            var inds=new int[ic];
            for(int i=0;i<ic;i++)inds[i]=br.ReadUInt16();
            byte[] jpg=br.ReadBytes(jpgLen);
            var tex=new Texture2D(2,2,TextureFormat.RGB24,true);
            tex.LoadImage(jpg,true);
            tex.wrapMode=TextureWrapMode.Clamp;
            var mat=new Material(sh){mainTexture=tex};
            var m=new Mesh{name="ValidHuman "+k};
            m.vertices=verts;m.normals=norms;m.uv=uvs;m.boneWeights=bw;
            m.SetTriangles(inds,0,true);
            // Compute exact bindposes matching our 10-bone RigJoints hierarchy (Spine fixed at y=0.89 rest)
            var bp=new Matrix4x4[10];
            Vector3 spineP=new Vector3(0,.89f,0);
            for(int j=0;j<10;j++){
                Vector3 wp=j==0?spineP:humanJoints[k,j];
                bp[j]=Matrix4x4.Translate(-wp);
            }
            m.bindposes=bp;
            m.RecalculateBounds();
            m.UploadMeshData(true);
            humanMeshes[k]=m;
            humanMats[k]=mat;
        }
    }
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
 public static RigJoints Make(Transform root,ActorRole role){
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
            var nr=meshGo.AddComponent<MeshRenderer>();nr.sharedMaterial=naiwaMats[ni];
            if(root.gameObject.layer!=30&&root.gameObject.layer!=29)nr.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
            var head=Joint(body,"Head",0,.55f);
            var legL=Joint(body,"Hip L",-.22f,-.45f);var legR=Joint(body,"Hip R",.22f,-.45f);
            var armL=Joint(body,"Shoulder L",-.42f,.05f);var armR=Joint(body,"Shoulder R",.42f,.05f);
            return new RigJoints{torso=body,head=head,leftLeg=legL,rightLeg=legR,kneeL=Joint(legL,"Knee",0,-.2f),kneeR=Joint(legR,"Knee",0,-.2f),leftArm=armL,rightArm=armR,elbowL=Joint(armL,"Elbow",0,-.2f),elbowR=Joint(armR,"Elbow",0,-.2f),meshRenderer=nr};
        }
    }
    int hi=HumanIndex(role);
    EnsureHumans();
    if(humanMeshes!=null&&humanMeshes[hi]){
        Vector3 sp=new Vector3(0,.89f,0);
        var spine=Joint(root,"Spine",sp.x,sp.y,sp.z);
        Vector3 jHead=humanJoints[hi,1]-sp;
        Vector3 jHipL=humanJoints[hi,2],jHipR=humanJoints[hi,3];
        Vector3 jKneeL=humanJoints[hi,4]-jHipL,jKneeR=humanJoints[hi,5]-jHipR;
        Vector3 jArmL=humanJoints[hi,6]-sp,jArmR=humanJoints[hi,7]-sp;
        Vector3 jElbL=humanJoints[hi,8]-humanJoints[hi,6],jElbR=humanJoints[hi,9]-humanJoints[hi,7];
        var head=Joint(spine,"Head",jHead.x,jHead.y,jHead.z);
        var hipL=Joint(root,"Hip L",jHipL.x,jHipL.y,jHipL.z);
        var hipR=Joint(root,"Hip R",jHipR.x,jHipR.y,jHipR.z);
        var kneeL=Joint(hipL,"Knee",jKneeL.x,jKneeL.y,jKneeL.z);
        var kneeR=Joint(hipR,"Knee",jKneeR.x,jKneeR.y,jKneeR.z);
        var armL=Joint(spine,"Shoulder L",jArmL.x,jArmL.y,jArmL.z);
        var armR=Joint(spine,"Shoulder R",jArmR.x,jArmR.y,jArmR.z);
        var elbL=Joint(armL,"Elbow",jElbL.x,jElbL.y,jElbL.z);
        var elbR=Joint(armR,"Elbow",jElbR.x,jElbR.y,jElbR.z);
        Transform[] hbones={spine,head,hipL,hipR,kneeL,kneeR,armL,armR,elbL,elbR};
        var hskin=root.gameObject.AddComponent<SkinnedMeshRenderer>();
        hskin.sharedMesh=humanMeshes[hi];hskin.bones=hbones;hskin.rootBone=root;hskin.sharedMaterial=humanMats[hi];
        hskin.localBounds=new Bounds(Vector3.up*.9f,new Vector3(1.6f,2.2f,1.6f));
        if(role==ActorRole.Monitor){
            if(!armbandMat){armbandMat=new Material(Resources.Load<Shader>("BNUSolid")??Shader.Find("Standard"));armbandMat.color=new Color(.88f,.16f,.12f);}
            var band=GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            Object.Destroy(band.GetComponent<Collider>());
            band.layer=root.gameObject.layer;
            band.transform.SetParent(armL,false);
            band.transform.localPosition=jElbL*.45f;
            band.transform.localScale=new Vector3(.115f,.055f,.115f);
            band.GetComponent<Renderer>().sharedMaterial=armbandMat;
        }
        return new RigJoints{torso=spine,head=head,leftLeg=hipL,rightLeg=hipR,kneeL=kneeL,kneeR=kneeR,leftArm=armL,rightArm=armR,elbowL=elbL,elbowR=elbR};
    }
    var t=Joint(root,"Spine",0,.89f);
    Transform[] bones={t,Joint(t,"Head",0,.60f),Joint(root,"Hip L",-.103f,.857f),Joint(root,"Hip R",.103f,.857f),null,null,
        Joint(t,"Shoulder L",-.227f,.405f),Joint(t,"Shoulder R",.227f,.405f),null,null};
    for(int i=0;i<2;i++){
        bones[i+4]=Joint(bones[i+2],"Knee",0,-.39f);
        bones[i+8]=Joint(bones[i+6],"Elbow",0,-.285f);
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
    if(!cache.TryGetValue(role,out var mesh)||!mesh){
        mesh=new Tailor().Sew(root,bones,role);cache[role]=mesh;
    }
    if(!cloth)cloth=new Material(Resources.Load<Shader>("CampusCloth"));
    var skin=root.gameObject.AddComponent<SkinnedMeshRenderer>();
    skin.sharedMesh=mesh;skin.bones=bones;skin.rootBone=root;skin.sharedMaterial=cloth;
    skin.localBounds=new Bounds(Vector3.up, new Vector3(2,2.45f,2));
    return new RigJoints{torso=t,head=bones[1],leftLeg=bones[2],rightLeg=bones[3],kneeL=bones[4],kneeR=bones[5],leftArm=bones[6],rightArm=bones[7],elbowL=bones[8],elbowR=bones[9]};
 }
 sealed class Tailor{
    readonly List<Vector3> v=new List<Vector3>();
    readonly List<int> f=new List<int>();
    readonly List<Color32> col=new List<Color32>();
    readonly List<BoneWeight> weights=new List<BoneWeight>();
    Vector3[] origins;
    int b;
    bool beast;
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
                if(!beast&&b==1)pos=Vector3.Scale(pos,new Vector3(1.07f,1.08f,1.06f))+Vector3.up*.007f;
                if(b==0)pos.y*=1.03f;
                v.Add(origins[b]+pos);col.Add(tint);
                float blend=beast?0:b>=2&&b<=3?Mathf.Clamp01((-pos.y-.337f)/.105f):b==6||b==7?Mathf.Clamp01((-pos.y-.235f)/.10f):0;
                weights.Add(new BoneWeight{boneIndex0=b,weight0=1-blend,boneIndex1=blend>0?b+2:b,weight1=blend});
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
        for(int i=0;i<bones.Length;i++){bind[i]=bones[i].worldToLocalMatrix*root.localToWorldMatrix;origins[i]=root.InverseTransformPoint(bones[i].position);}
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
        const int cream=0xfff6df,ink=0x241d30,skin=0xffc498,shoe=0x293459;
        bool senior=role==ActorRole.Teacher||role==ActorRole.Assistant;
        bool student=role==ActorRole.Student,guard=role==ActorRole.Monitor;
        bool ally=role==ActorRole.PlayerAlly,opponent=role==ActorRole.PlayerEnemy;
        bool hero=ally||opponent;
        int shell=ally?0x2656aa:opponent?0xc44039:student?0xffaa40:guard?0x188977:senior?0x8a5949:0x82529e;
        int trim=guard?0xff5243:student?0x214170:cream;
        int hair=student?0x783b27:opponent?0x502835:senior?0x433036:0x292037;
        int sleeves=hero?cream:shell;
        b=0;
        // Loose college jacket with a ribbed hem, striped cuffs and sewn patch.
        Form(shell,Vector3.zero,Vector3.zero,20,(-.088f,.187f,.13f,0,0),(-.049f,.218f,.152f,0,0),
            (.05f,.213f,.154f,0,0),(.18f,.194f,.145f,0,0),(.34f,.218f,.151f,0,0),
            (.41f,.222f,.124f,0,0),(.473f,.101f,.09f,0,0));
        Band(shell,0,-.078f,0,.199f,.033f,.138f);
        Band(cream,0,-.082f,0,.20f,.006f,.141f);
        Band(skin,0,.485f,0,.079f,.071f,.077f);
        Oval(shell,0,.418f,-.082f,.187f,.098f,.147f);
        Band(cream,0,.445f,0,.153f,.034f,.142f,3);
        Band(shell,0,.459f,0,.151f,.02f,.141f,3);
        Band(cream,0,.185f,.15f,.006f,.219f,.006f);
        for(int j=0;j<5;j++)Oval(cream,0,.01f+j*.076f,.155f,.01f,.01f,.006f);
        // Varsity B and a pair of welt pockets.
        Band(cream,-.123f,.308f,.14f,.009f,.043f,.008f);
        for(int j=0;j<2;j++){
            Oval(cream,-.102f,.287f+j*.04f,.14f,.026f,.023f,.009f);
            Oval(shell,-.102f,.287f+j*.04f,.148f,.013f,.01f,.005f);
        }
        int canvas=hero?0xe29737:0x583746;
        Band(canvas,0,.214f,-.187f,.202f,.232f,.102f);
        Band(0xe6ba72,0,.253f,-.233f,.181f,.16f,.06f);
        Band(canvas,0,.082f,-.268f,.161f,.082f,.062f);
        Band(cream,0,.31f,-.297f,.042f,.024f,.009f);
        for(int s=-1;s<=1;s+=2){
            Oval(canvas,s*.162f,.319f,.089f,.026f,.176f,.031f,s*7,-12);
            Band(cream,s*.119f,.04f,.126f,.012f,.069f,.007f,s*39);
        }
        if(senior||guard){
            // Student committee and teachers wear their passes on a lanyard.
            for(int s=-1;s<=1;s+=2)Band(0xffb94d,s*.049f,.318f,.164f,.007f,.145f,.006f,-s*20);
            Band(cream,0,.133f,.169f,.042f,.061f,.006f);
            Band(0x224381,0,.162f,.177f,.036f,.013f,.003f);
        }
        b=1;
        Form(skin,Vector3.zero,Vector3.zero,24,(-.082f,.041f,.05f,0,.072f),(-.059f,.101f,.106f,0,.039f),(-.013f,.149f,.142f,0,.022f),(.045f,.168f,.153f,0,.013f),(.123f,.167f,.158f,0,.007f),(.205f,.138f,.129f,0,0),(.24f,.05f,.052f,0,0));
        Oval(hair,0,.133f,-.054f,.185f,.174f,.161f,0,0,0,20);
        Oval(hair,0,.21f,.003f,.192f,.108f,.178f,-9,0,0,20);
        for(int s=-1;s<=1;s+=2){
            Oval(skin,.164f*s,.022f,0,.033f,.044f,.028f);
            Oval(0xe27c67,.178f*s,.021f,.02f,.012f,.021f,.009f);
            Oval(hair,s*.155f,.117f,.056f,.035f,.106f,.068f,-s*6);
            Oval(ink,s*.069f,.029f,.16f,.019f,.032f,.012f,0,0,s*25,12);
            Oval(0x9a4933,s*.069f,.014f,.17f,.011f,.009f,.004f);
            Oval(0xfff8e2,s*.069f-.004f,.042f,.17f,.006f,.008f,.004f);
            Oval(hair,s*.071f,.082f,.163f,.034f,.007f,.006f,s*(guard?16:-6),0,s*24);
            Oval(0xff8a7a,s*.101f,-.002f,.131f,.024f,.008f,.006f,0,0,s*32);
            if(senior||student){
                for(int j=0;j<14;j++){float a=j*6.283185f/14;
                    Oval(ink,s*.07f+.049f*Mathf.Cos(a),.034f+.049f*Mathf.Sin(a),.172f,.0045f,.014f,.004f,j*360f/14);}
                Band(ink,0,.041f,.171f,.004f,.024f,.005f,90);
            }
        }
        Oval(0xed956b,0,.009f,.167f,.012f,.01f,.009f);
        for(int s=-1;s<=1;s+=2)Oval(0x872c34,.012f*s,-.027f,.163f,.015f,.004f,.006f,s*18);
        // Swept fringe with tapered tips.
        for(int i=-3;i<=3;i++){
            float x=i*.043f,z=.157f-i*i*.0068f;
            Form(i%3==0?hair:hair+0x090608,new Vector3(x,.17f,z),new Vector3(0,0,i<2? -32:27),9,
                (-.082f+.018f*(i%2),.002f,.003f,0,0),(-.041f,.035f,.03f,0,0),(.016f,.048f,.044f,0,-.017f),(.084f,.038f,.04f,0,-.068f),(.11f,.003f,.012f,0,-.112f));
        }
        // The silhouettes read differently even without coloured team markers.
        if(ally||guard){
            Oval(hair,-.07f,.295f,-.035f,.025f,.078f,.026f,44,19);
            Oval(hair,-.012f,.297f,-.025f,.021f,.065f,.022f,-31);
            Oval(hair,.125f,.229f,-.029f,.072f,.129f,.091f,-47);
        }else if(student||opponent){
            Oval(hair,.085f,.316f,-.11f,.084f,.084f,.075f);
            Oval(hair,.109f,.097f,-.217f,.067f,.223f,.076f,12,-18);
            Band(trim,.145f,-.048f,-.257f,.055f,.014f,.066f,12,-16);
            Band(trim,.08f,.277f,-.11f,.077f,.018f,.072f);
        }
        for(int i=0;i<2;i++){
            float s=i*2-1;
            b=2+i;
            Form(shoe,Vector3.zero,Vector3.zero,12,(-.745f,.059f,.063f,0,0),(-.653f,.077f,.08f,0,-.011f),(-.526f,.075f,.089f,0,0),(-.396f,.084f,.09f,0,0),(-.337f,.09f,.102f,0,.011f),(-.144f,.101f,.11f,0,0),(.046f,.101f,.106f,0,0));
            Band(ink,0,-.709f,0,.072f,.04f,.074f);
            Band(cream,0,-.7f,0,.071f,.032f,.077f);
            Band(shell,0,-.69f,0,.072f,.006f,.078f);
            Oval(shell,0,-.764f,.044f,.084f,.076f,.155f);
            Band(cream,0,-.813f,.053f,.089f,.035f,.156f);
            Oval(cream,0,-.77f,.15f,.078f,.042f,.068f);
            for(int j=0;j<3;j++)Band(cream,0,-.689f-j*.012f,.083f+j*.021f,.046f,.005f,.01f);
            b=6+i;
            Form(sleeves,Vector3.zero,Vector3.zero,12,(-.517f,.062f,.066f,0,0),(-.45f,.084f,.082f,0,0),(-.327f,.078f,.079f,0,0),(-.27f,.086f,.09f,0,0),(-.176f,.084f,.094f,0,0),(-.042f,.092f,.101f,0,0),(.025f,.071f,.079f,-s*.024f,0),(.053f,.027f,.041f,-s*.053f,0));
            Band(shell,0,-.506f,0,.068f,.035f,.069f);
            Band(cream,0,-.5f,0,.07f,.009f,.071f);
            if(guard)Band(trim,0,-.158f,0,.089f,.049f,.099f);
            if(guard)Band(cream,0,-.176f,0,.09f,.008f,.1f);
            Oval(skin,0,-.585f,0,.052f,.078f,.064f);
            Oval(skin,-s*.037f,-.574f,.049f,.022f,.042f,.027f,0,-27);
        }
        }
        var m=new Mesh{name="Campus / "+role};m.SetVertices(v);m.SetTriangles(f,0);m.SetColors(col);m.boneWeights=weights.ToArray();m.bindposes=bind;m.RecalculateNormals();m.RecalculateBounds();return m;
    }
 }
}
}
#endif
