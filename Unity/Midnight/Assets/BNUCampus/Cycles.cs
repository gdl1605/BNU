using UnityEngine;
using System.Collections.Generic;

namespace Bnu {
 public sealed partial class CampusGame {
    GameObject[] bikeViews;
    Mesh[] frames=new Mesh[2];
    Mesh wheelMesh,crankMesh;
    float[] crankAngles;
    Material bikeMat;
    sealed class Tubes {
        readonly List<Vector3> vertices=new List<Vector3>();
        readonly List<Color32> colors=new List<Color32>();
        readonly List<int> triangles=new List<int>();
        public void Tube(Vector3 a,Vector3 b,float radius,Color paint,float flat=1,int n=8){
            var axis=(b-a).normalized;
            var u=Vector3.Cross(axis,Mathf.Abs(axis.x)<.91f?Vector3.right:Vector3.up).normalized;
            var v=Vector3.Cross(axis,u);
            int start=vertices.Count;
            for(int i=0;i<n;i++){
                float t=i*2*Mathf.PI/n;
                Vector3 d=radius*(Mathf.Cos(t)*u+flat*Mathf.Sin(t)*v);
                vertices.Add(a+d);vertices.Add(b+d);colors.Add(paint);colors.Add(paint);
                int k=start+i*2,l=start+(i+1)%n*2;
                triangles.AddRange(new[]{k,l,k+1,k+1,l,l+1});
                if(i>0&&i<n-1)triangles.AddRange(new[]{start,l,k,start+1,k+1,l+1});
            }
        }
        public Mesh Bake(){
            var m=new Mesh();m.SetVertices(vertices);m.SetColors(colors);m.SetTriangles(triangles,0);m.RecalculateNormals();return m;
        }
    }
    static readonly Color Tyre=new Color(.065f,.075f,.098f),Alloy=new Color(.56f,.59f,.61f);
    public static Mesh Wheels(){
        var m=new Tubes();
        Vector3 Rim(float j,float r){float t=j*Mathf.PI/16;return new Vector3(0,Mathf.Sin(t)*r,Mathf.Cos(t)*r);}
        for(int i=0;i<32;i++){
            m.Tube(Rim(i,.302f),Rim(i+1,.302f),.025f,Tyre);
            m.Tube(Rim(i,.278f),Rim(i+1,.278f),.009f,Alloy);
            if(i%2==0)m.Tube(Vector3.zero,Rim(i,.277f),.0038f,Alloy);
        }
        m.Tube(Vector3.left*.066f,Vector3.right*.066f,.043f,Tyre);
        return m.Bake();
    }
    public static Mesh FrameMesh(bool motor){
        var m=new Tubes();
        var accent=motor?Coral:PubgTeal;
        Vector3 A=new Vector3(0,.33f,-.56f),B=new Vector3(0,.33f,.56f),
        C=new Vector3(0,.33f,-.04f),D=new Vector3(0,.81f,-.17f),E=new Vector3(0,.84f,.399f);
        m.Tube(A,C,.022f,Tyre);m.Tube(C,D,.039f,accent);m.Tube(A,D,.022f,accent);
        m.Tube(C,E,motor?.064f:.035f,accent);m.Tube(B,E,.032f,Tyre);
        if(motor){
            m.Tube(new Vector3(0,.409f,-.19f),new Vector3(0,.409f,.15f),.118f,Ocean,1.05f);
            m.Tube(A+Vector3.up*.36f,D,.027f,Tyre);
            m.Tube(A+Vector3.up*.4f,D,.085f,Tyre,1.32f);
            m.Tube(E,E+Vector3.forward*.128f,.064f,Paper);
        }else m.Tube(D,E,.025f,accent);
        var bar=new Vector3(0,1.103f,.366f);
        m.Tube(E,bar,.022f,Alloy);
        m.Tube(bar-Vector3.right*.28f,bar+Vector3.right*.28f,.017f,Tyre);
        m.Tube(D-Vector3.forward*.107f,D+Vector3.forward*.125f,.068f,Tyre,1.3f);
        for(int s=-1;s<=1;s+=2){
            var end=bar+Vector3.right*.28f*s;
            m.Tube(end,end-Vector3.right*.108f*s,.026f,accent);
            if(motor)m.Tube(C+Vector3.forward*.135f,C+Vector3.right*.205f*s+Vector3.forward*.135f,.026f,Tyre);
            m.Tube(B+Vector3.right*.05f*s,E,.018f,accent);
        }
        return m.Bake();
    }
    public static readonly Vector3 CrankCentre=new Vector3(0,.33f,-.04f);
    public static Mesh CrankMesh(){
        var m=new Tubes();
        for(int s=-1;s<=1;s+=2){
            var inner=new Vector3(.056f*s,0,0);
            var pin=inner+Vector3.forward*.135f*s;
            m.Tube(Vector3.zero,inner,.025f,Tyre);
            m.Tube(inner,pin,.017f,Alloy);
            m.Tube(pin,pin+Vector3.right*.121f*s,.026f,Tyre);
        }
        return m.Bake();
    }
    // Two-link solve in the frame's YZ plane. Angles are local to the parent.
    static void Reach(Transform upper,Transform hinge,Transform shoe,float down,float forward,float parentPitch){
        bool leg=shoe!=null;
        float a=-hinge.localPosition.y,b=leg?-shoe.localPosition.y:.301f;
        float bend=Mathf.Acos(Mathf.Clamp((down*down+forward*forward-a*a-b*b)/(2*a*b),-1,1))*(leg?1:-1);
        float pitch=-Mathf.Atan2(forward,down)-Mathf.Atan2(b*Mathf.Sin(bend),a+b*Mathf.Cos(bend));
        upper.localRotation=Quaternion.Euler(pitch*Mathf.Rad2Deg-parentPitch,0,0);
        hinge.localRotation=Quaternion.Euler(bend*Mathf.Rad2Deg,0,0);
        if(shoe)shoe.localRotation=Quaternion.Euler(-(pitch+bend)*Mathf.Rad2Deg,0,0);
    }
    public static void RiderPose(RigJoints rig,bool motor,float crank){
        const float lean=16;
        rig.torso.localPosition=Vector3.up*.89f;
        rig.torso.localRotation=Quaternion.Euler(lean,0,0);
        rig.head.localRotation=Quaternion.Euler(-lean,0,0);
        Vector3 shoulder=RiderSeat+rig.torso.localPosition+rig.torso.localRotation*rig.leftArm.localPosition;
        for(int s=-1;s<=1;s+=2){
            Vector3 pedal=CrankCentre+Quaternion.Euler(motor?0:crank,0,0)*Vector3.forward*(motor?1:s)*.135f;
            Vector3 ankle=pedal+new Vector3(0,.158f,-.069f);
            var hip=s<0?rig.leftLeg:rig.rightLeg;
            var origin=RiderSeat+hip.localPosition;
            Reach(hip,s<0?rig.kneeL:rig.kneeR,s<0?rig.ankleL:rig.ankleR,origin.y-ankle.y,ankle.z-origin.z,0);
            Reach(s<0?rig.leftArm:rig.rightArm,s<0?rig.elbowL:rig.elbowR,null,shoulder.y-1.103f,.366f-shoulder.z,lean);
        }
    }
    public static readonly Vector3 RiderSeat=new Vector3(0,.108f,-.17f);
    GameObject BikeModel(Mesh mesh,Transform parent){
        var go=new GameObject("Cycle");go.transform.SetParent(parent,false);
        go.AddComponent<MeshFilter>().sharedMesh=mesh;go.AddComponent<MeshRenderer>().sharedMaterial=bikeMat;return go;
    }
    void ShowBikes(float dt){
        if(bikeViews==null){
            bikeViews=new GameObject[Map.bikes.Length];wheelMesh=Wheels();crankMesh=CrankMesh();crankAngles=new float[bikeViews.Length];
            frames[0]=FrameMesh(false);frames[1]=FrameMesh(true);
            bikeMat=new Material(Resources.Load<Shader>("CampusCloth"));
        }
        for(int i=0;i<bikeViews.Length;i++){
            Bike bike=Map.bikes[i];var go=bikeViews[i];
            if((bike.pos-me.pos).sqrMagnitude>105*105||(me.ride==i&&!menu)){
                if(go)go.SetActive(false);continue;
            }
            if(!go){
                bikeViews[i]=go=BikeModel(frames[bike.electric?1:0],transform);
                for(int j=-1;j<=1;j+=2)BikeModel(wheelMesh,go.transform).transform.localPosition=new Vector3(0,.33f,j*.56f);
                if(!bike.electric)BikeModel(crankMesh,go.transform).transform.localPosition=CrankCentre;
                go.transform.position=bike.pos;
            }
            go.SetActive(true);
            var t=go.transform;
            float travel=Vector3.Distance(t.position,bike.pos);
            t.SetPositionAndRotation(bike.pos, Quaternion.Euler(0,bike.yaw,bike.rider<0?6:0));
            if(!bike.electric&&bike.rider>=0&&travel<4){
                crankAngles[i]=Mathf.Repeat(crankAngles[i]+travel*72,360);
                t.GetChild(2).localRotation=Quaternion.Euler(crankAngles[i],0,0);
            }
            if(travel>0)for(int j=0;j<2;j++)t.GetChild(j).Rotate(Vector3.right,travel*175);
        }
    }
    void BikeHud(){
        if(me.ride>=0){
            var bike=Map.bikes[me.ride];
            int kmh=Mathf.RoundToInt(Mathf.Abs(me.velocity)*3.6f);
            Center(612,(bike.electric?"电动车":"自行车")+"  "+kmh+" km/h    W S 加减速    A D 转向    鼠标环顾    F 下车",15,White);
            return;
        }
        int id=me.Nearest(Map);
        if(id>=0){Center(580,Map.bikes[id].electric?"F   骑电动车":"F   骑自行车",15,White);}
        for(int i=0;i<Map.bikes.Length;i+=6){
            for(int j=i;j<i+6;j++){
                var k=Map.bikes[j];
                if(k.rider<0&&Vector3.Distance(Position,k.pos)<48){Pin(k.pos+Vector3.up*1.8f,"停车点",Gold,80);break;}
            }
        }
    }
    void ReleaseCycles(){
        if(crankMesh)Destroy(crankMesh);if(wheelMesh)Destroy(wheelMesh);foreach(var m in frames)if(m)Destroy(m);if(bikeMat)Destroy(bikeMat);
    }
 }
}
