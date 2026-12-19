// Original stylised campus cast. One cached skinned mesh per uniform.
#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;
namespace Bnu {
static class Students {
 static readonly Dictionary<ActorRole,Mesh> cache=new Dictionary<ActorRole,Mesh>();
 static Material cloth;
 static Transform Joint(Transform parent,string name,float x,float y,float z=0){
    var t=new GameObject(name).transform;t.SetParent(parent,false);t.localPosition=new Vector3(x,y,z);return t;
 }
 public static RigJoints Make(Transform root,ActorRole role){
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
                if(!beast&&b==1)pos=Vector3.Scale(pos,new Vector3(.63f,.68f,.64f))+Vector3.up*.04f;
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
        const int cream=0xffedd0,ink=0x17162a,skin=0xffbe91,shoe=0x222828,brass=0xffbd55;
        bool senior=role==ActorRole.Teacher||role==ActorRole.Assistant, student=role==ActorRole.Student, guard=role==ActorRole.Monitor, hero=role==ActorRole.PlayerAlly||role==ActorRole.PlayerEnemy;
        int shell=hero?(role==ActorRole.PlayerEnemy?0x552628:0x42483e):student?0xe5a33d:guard?0xb52f37:senior?0x4c3851:0x644080;
        int trim=role==ActorRole.PlayerEnemy?0xf84b36:hero?0x34aeae:student?0x2e526b:guard?0xffc74c:0xeb8660;
        int hair=student?0x70383a:senior?0x493742:0x22213a;
        int sleeves=guard?cream:hero?0x565944:shell;
        b=0;
        Form(shell,Vector3.zero,Vector3.zero,18,(-.087f,.183f,.119f,0,0),(-.015f,.21f,.145f,0,0),(.052f,.209f,.14f,0,0),(.14f,.182f,.132f,0,0),(.34f,.214f,.142f,0,0),(.41f,.233f,.118f,0,0),(.482f,.102f,.089f,0,0));
        Band(ink,0,-.061f,0,.197f,.031f,.134f);
        Band(trim,0,-.056f,0,.198f,.006f,.136f);
        Band(skin,0,.496f,0,.079f,.082f,.077f);
        // Padded hood, knit collar, varsity piping, press studs and a canvas satchel.
        Oval(shell,0,.421f,-.093f,.194f,.084f,.148f);
        Band(hero?ink:trim,0,.456f,0,.154f,.047f,.146f,6);
        Band(hero?ink:trim,0,.5f,.014f,.138f,.035f,.122f,-7);
        Band(ink,0,.174f,.14f,.012f,.213f,.009f);
        for(int j=0;j<5;j++)Oval(brass,0,.017f+j*.079f,.149f,.008f,.008f,.004f);
        Oval(trim,-.11f,.319f,.123f,.041f,.046f,.012f,0,0,-23);
        Band(cream,-.11f,.32f,.136f,.007f,.025f,.005f,-28);
        Band(cream,-.11f,.32f,.137f,.007f,.025f,.005f,28);
        Band(0x673939,0,.205f,-.178f,.187f,.229f,.095f);
        Band(0xb26139,0,.218f,-.197f,.178f,.184f,.096f);
        Band(0x824137,0,.075f,-.263f,.141f,.081f,.061f);
        Band(brass,0,.275f,-.298f,.032f,.024f,.008f);
        for(int s=-1;s<=1;s+=2){
            Oval(0x7b4540,s*.158f,.301f,.092f,.024f,.189f,.023f,s*5,-14);
            Band(brass,s*.159f,.288f,.123f,.024f,.01f,.012f);
            Oval(ink,s*.117f,.059f,.12f,.012f,.069f,.009f,s*39);
        }
        if(senior||role==ActorRole.Warden){
            Form(shell,Vector3.zero,Vector3.zero,16,(-.255f,.26f,.168f,0,-.012f),(-.1f,.229f,.157f,0,0),(.09f,.207f,.149f,0,0));
            for(int s=-1;s<=1;s+=2){
                Band(cream,s*.05f,.346f,.148f,.028f,.12f,.01f,-s*23);
                Band(0x312640,s*.124f,-.069f,.137f,.055f,.017f,.013f,-s*12);
            }
            Band(0xb33938,0,.291f,.161f,.024f,.13f,.009f);
        }
        if(hero){
            Band(0x252927,0,.247f,.064f,.205f,.165f,.106f);
            for(int i=0;i<4;i++)Band(0x464a41,0,.391f-i*.043f,.17f,.168f,.011f,.009f);
            for(int i=-1;i<=1;i+=2){
                Band(0x282e2a,i*.131f,.333f,.139f,.031f,.143f,.037f,i*11);
                Band(0x71664b,i*.132f,.323f,.17f,.032f,.029f,.027f);
                Band(0x1b211e,i*.13f,.323f,.197f,.019f,.016f,.003f);
                Band(0x383f3a,i*.151f,.072f,.137f,.06f,.075f,.046f);
            }
            Band(trim,-.053f,.335f,.186f,.046f,.018f,.007f);
            Band(0xe3d9b8,.048f,.321f,.188f,.035f,.035f,.004f);
            Band(0x34505b,.048f,.331f,.192f,.025f,.012f,.003f);
            for(int i=-1;i<=1;i++) {
                Band(0x151c1a,i*.069f,.158f,.179f,.036f,.082f,.025f);
                Band(0x4a4d40,i*.069f,.15f,.189f,.03f,.067f,.022f);
                Band(0x676952,i*.069f,.19f,.207f,.031f,.015f,.007f);
            }
        }
        b=1;
        Form(skin,Vector3.zero,Vector3.zero,24,(-.082f,.041f,.05f,0,.072f),(-.059f,.101f,.106f,0,.039f),(-.013f,.149f,.142f,0,.022f),(.045f,.168f,.153f,0,.013f),(.123f,.167f,.158f,0,.007f),(.205f,.138f,.129f,0,0),(.24f,.05f,.052f,0,0));
        Oval(hair,0,.133f,-.054f,.185f,.174f,.161f,0,0,0,20);
        Oval(hair,0,.21f,.003f,.192f,.108f,.178f,-9,0,0,20);
        for(int s=-1;s<=1;s+=2){
            Oval(skin,.164f*s,.022f,0,.033f,.044f,.028f);
            Oval(0xe27c67,.178f*s,.021f,.02f,.012f,.021f,.009f);
            Oval(hair,s*.155f,.117f,.056f,.035f,.106f,.068f,-s*6);
            Oval(ink,s*.069f,.032f,.151f,.017f,.031f,.009f,0,0,s*25,12);
            Oval(0x9a4933,s*.069f,.016f,.158f,.011f,.009f,.004f);
            Oval(0xfff8e2,s*.069f-.004f,.045f,.16f,.005f,.007f,.004f);
            Oval(hair,s*.071f,.082f,.155f,.034f,.007f,.006f,s*(guard?16:-6),0,s*24);
            Oval(0xed886c,s*.1f,-.003f,.128f,.024f,.008f,.006f,0,0,s*32);
            if(senior||student){
                for(int j=0;j<14;j++){float a=j*6.283185f/14;
                    Oval(ink,s*.07f+.049f*Mathf.Cos(a),.034f+.049f*Mathf.Sin(a),.172f,.0045f,.014f,.004f,j*360f/14);}
                Band(ink,0,.041f,.171f,.004f,.024f,.005f,90);
            }
        }
        Oval(0xed956b,0,.009f,.167f,.012f,.01f,.009f);
        Oval(0x862e32,0,-.028f,.158f,.021f,.0045f,.005f,hero?8:0);
        // Swept fringe with tapered tips.
        for(int i=-3;i<=3;i++){
            float x=i*.043f,z=.157f-i*i*.0068f;
            Form(i%3==0?hair:hair+0x090608,new Vector3(x,.17f,z),new Vector3(0,0,i<2? -32:27),9,
                (-.106f+.014f*(i%2),.002f,.003f,0,0),(-.041f,.035f,.03f,0,0),(.016f,.048f,.044f,0,-.017f),(.084f,.038f,.04f,0,-.068f),(.11f,.003f,.012f,0,-.112f));
        }
        if(guard||role==ActorRole.Assistant){
            Oval(shell,0,.241f,-.017f,.213f,.117f,.211f,-6,0,0,20);
            Oval(ink,0,.211f,.171f,.18f,.019f,.124f,-5,7,0,18);
            Oval(brass,0,.273f,.189f,.025f,.026f,.007f);
        }else if(hero){
            // Independent shell, rubber surround, polarized lens, rail mounts and respirator.
            const int steel=0x354049,edge=0x171e25,glass=0x253a49;
            Form(steel,Vector3.zero,Vector3.zero,20,(.083f,.207f,.209f,0,-.025f),(.174f,.224f,.226f,0,-.019f),(.243f,.206f,.211f,0,-.019f),(.313f,.145f,.15f,0,-.019f),(.343f,.052f,.05f,0,-.019f));
            Band(edge,0,.166f,-.012f,.23f,.033f,.232f);
            Band(0x505964,0,.21f,-.018f,.224f,.017f,.226f);
            Band(edge,0,.05f,.004f,.224f,.112f,.245f);
            Band(glass,0,.067f,.025f,.211f,.073f,.233f);
            Band(0x936032,0,.11f,.029f,.207f,.022f,.237f);
            Band(0xddac62,0,.112f,.03f,.204f,.005f,.239f);
            Band(0x2a3236,0,-.044f,.087f,.143f,.079f,.136f);
            for(int i=-1;i<=1;i+=2){
                Band(edge,.205f*i,.012f,-.026f,.055f,.122f,.099f);
                Band(steel,.239f*i,.012f,-.026f,.026f,.082f,.077f);
                Band(0x0e161e,.104f*i,-.047f,.195f,.049f,.052f,.04f);
                Band(steel,.105f*i,-.046f,.214f,.037f,.039f,.033f);
                Band(0x192026,.093f*i,.25f,.168f,.025f,.044f,.02f,i*-25);
            }
            for(int i=0;i<3;i++)Band(edge,0,-.025f-i*.023f,.224f,.054f,.006f,.007f);
            Band(0x15191b,0,.232f,.218f,.043f,.052f,.029f);
            Band(0x667076,0,.235f,.249f,.022f,.021f,.006f);
        }else if(student){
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
            if(hero){
                Band(0x353932,s*.076f,-.206f,0,.054f,.097f,.089f);
                Band(0x191e1b,s*.086f,-.153f,0,.054f,.017f,.091f);
                Band(0x1a211f,0,-.387f,.063f,.078f,.08f,.048f);
                Band(0x424743,0,-.381f,.088f,.066f,.061f,.034f);
                Band(0x171916,0,-.656f,0,.078f,.082f,.08f);
            }
            Band(hero?ink:cream,0,-.797f,.047f,.083f,.033f,.149f);
            Oval(shell,0,-.751f,.046f,.082f,.068f,.143f);
            Band(hero?shoe:trim,0,-.758f,.095f,.074f,.009f,.056f);
            for(int j=0;j<3;j++)Band(hero?0x57564e:cream,0,-.69f-j*.009f,.085f+j*.022f,.043f,.005f,.009f);
            b=6+i;
            Form(sleeves,Vector3.zero,Vector3.zero,12,(-.517f,.062f,.066f,0,0),(-.45f,.084f,.082f,0,0),(-.327f,.078f,.079f,0,0),(-.27f,.086f,.09f,0,0),(-.176f,.084f,.094f,0,0),(-.042f,.092f,.101f,0,0),(.025f,.071f,.079f,-s*.024f,0),(.053f,.027f,.041f,-s*.053f,0));
            Band(shell,0,-.506f,0,.068f,.035f,.069f);
            Band(trim,0,-.5f,0,.07f,.009f,.071f);
            Band(guard?0xe13226:trim,0,-.158f,0,.088f,.039f,.098f);
            Band(cream,0,-.176f,0,.089f,.008f,.1f);
            Oval(hero?ink:skin,0,-.585f,0,.052f,.078f,.064f);
            Oval(hero?ink:skin,-s*.037f,-.574f,.049f,.022f,.042f,.027f,0,-27);
        }
        }
        var m=new Mesh{name="Campus / "+role};m.SetVertices(v);m.SetTriangles(f,0);m.SetColors(col);m.boneWeights=weights.ToArray();m.bindposes=bind;m.RecalculateNormals();m.RecalculateBounds();return m;
    }
 }
}
}
#endif
