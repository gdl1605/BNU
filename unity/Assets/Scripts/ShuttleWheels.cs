using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly Transform[] shuttleRollingWheels=new Transform[4];
        float shuttleWheelTravel;

        void ShuttleWheels(Transform parent)
        {
            int index=0;
            foreach(float axle in new[]{1.70f,-2.45f})foreach(int side in new[]{-1,1})
            {
                var wheel=Group(parent,(side<0?"左":"右")+(axle>0?"前轮":"后轮"));
                wheel.localPosition=new Vector3(side*1.025f,.48f,axle);
                shuttleRollingWheels[index++]=wheel;
                var parts=Group(wheel,"轮胎与通风钢毂");
                var sources=new List<Mesh>();
                // Profile is (axle offset, radius). Recessed bands are actual circumferential grooves.
                Vector2[] tyre={
                    new Vector2(-.14f,.296f),new Vector2(-.148f,.35f),new Vector2(-.148f,.404f),
                    new Vector2(-.129f,.447f),new Vector2(-.092f,.469f),new Vector2(-.057f,.474f),
                    new Vector2(-.05f,.458f),new Vector2(-.038f,.458f),new Vector2(-.031f,.474f),
                    new Vector2(.031f,.474f),new Vector2(.038f,.458f),new Vector2(.05f,.458f),
                    new Vector2(.057f,.474f),new Vector2(.092f,.469f),new Vector2(.129f,.447f),
                    new Vector2(.148f,.404f),new Vector2(.148f,.35f),new Vector2(.14f,.296f)
                };
                ShuttleWheelLathe(parts,tyre,"#26312f",sources);
                ShuttleWheelLathe(parts,new[]{new Vector2(-.135f,.294f),new Vector2(-.142f,.306f),
                    new Vector2(-.135f,.319f),new Vector2(.135f,.319f),new Vector2(.142f,.306f),new Vector2(.135f,.294f)},"#7d8c8b",sources);
                // Tiny segmented tread lugs follow the rolling tangent, with two staggered shoulders.
                for(int j=0;j<56;j++)foreach(int lane in new[]{-1,1})
                {
                    float a=(j+(lane>0?.42f:0))*Mathf.PI*2/56;
                    var p=new Vector3(lane*.095f,Mathf.Cos(a)*.474f,Mathf.Sin(a)*.474f);
                    var lug=Part(parts,p,new Vector3(.061f,.012f,.029f),"#1b2422").transform;
                    lug.localRotation=Quaternion.AngleAxis(a*Mathf.Rad2Deg,Vector3.right)*Quaternion.Euler(0,lane*17,0);
                }
                // Raised sidewall ribs, bead relief and moulded witness dashes.
                foreach(int face in new[]{-1,1})
                {
                    ShuttleWheelLathe(parts,new[]{new Vector2(face*.15f,.323f),new Vector2(face*.154f,.33f),
                        new Vector2(face*.152f,.337f),new Vector2(face*.148f,.333f)},"#141e1c",sources);
                    for(int j=0;j<28;j++)
                    {
                        float a=j*Mathf.PI*2/28;
                        var p=new Vector3(face*.15f,Mathf.Cos(a)*.383f,Mathf.Sin(a)*.383f);
                        var dash=Part(parts,p,new Vector3(.004f,j%7==0?.022f:.013f,.006f),"#3c4640").transform;
                        dash.localRotation=Quaternion.Euler(a*Mathf.Rad2Deg,0,0);
                    }
                }
                // Brake drum is recessed behind ten real circular ventilation openings.
                var brake=Part(parts,new Vector3(side*.065f,0,0),new Vector3(.443f,.025f,.443f),"#26383d",false,PrimitiveType.Cylinder).transform;
                brake.localRotation=Quaternion.Euler(0,0,90);
                ShuttleWheelVent(parts,side,sources);
                ShuttleWheelLathe(parts,new[]{new Vector2(side*.111f,.267f),new Vector2(side*.13f,.278f),
                    new Vector2(side*.142f,.295f),new Vector2(side*.132f,.31f),new Vector2(side*.119f,.304f)},"#9eacab",sources);
                var hub=Part(parts,new Vector3(side*.153f,0,0),new Vector3(.218f,.021f,.218f),"#718485",false,PrimitiveType.Cylinder).transform;
                hub.localRotation=Quaternion.Euler(0,0,90);
                var cap=Part(parts,new Vector3(side*.179f,0,0),new Vector3(.147f,.016f,.147f),"#3e555d",false,PrimitiveType.Cylinder).transform;
                cap.localRotation=Quaternion.Euler(0,0,90);
                for(int nut=0;nut<8;nut++)
                {
                    float a=nut*Mathf.PI/4;
                    var p=new Vector3(side*.179f,Mathf.Cos(a)*.115f,Mathf.Sin(a)*.115f);
                    var washer=Part(parts,p,new Vector3(.035f,.006f,.035f),"#425b61",false,PrimitiveType.Cylinder).transform;
                    washer.localRotation=Quaternion.Euler(0,0,90);
                    var bolt=Group(parts,"六角轮毂螺母");
                    bolt.localPosition=p+Vector3.right*(side*.009f);
                    ShuttleWheelLathe(bolt,new[]{new Vector2(-side*.009f,.004f),new Vector2(-side*.009f,.011f),
                        new Vector2(side*.010f,.014f),new Vector2(side*.014f,.012f),new Vector2(side*.014f,.004f)},"#b7c2bb",sources,6);
                    var inset=Part(parts,p+Vector3.right*(side*.025f),new Vector3(.009f,.002f,.009f),"#5d7274",false,PrimitiveType.Cylinder).transform;
                    inset.localRotation=Quaternion.Euler(0,0,90);
                }
                var valve=Part(parts,new Vector3(side*.153f,.22f,.137f),new Vector3(.011f,.03f,.011f),"#1b2625",false,PrimitiveType.Cylinder).transform;
                valve.localRotation=Quaternion.Euler(0,0,side*55);
                Bake(parts);
                foreach(var mesh in sources)Object.Destroy(mesh);
            }
        }

        // meters is the signed distance travelled since the previous frame.
        void SpinShuttle(float meters)
        {
            shuttleWheelTravel=Mathf.Repeat(shuttleWheelTravel+meters,Mathf.PI*.96f);
            float angle=shuttleWheelTravel/.48f*Mathf.Rad2Deg;
            foreach(var wheel in shuttleRollingWheels)if(wheel)wheel.localRotation=Quaternion.Euler(angle,0,0);
        }

        void ShuttleWheelLathe(Transform parent,Vector2[] profile,string tint,List<Mesh> sources,int segments=64)
        {
            var vertices=new List<Vector3>();var triangles=new List<int>();
            for(int j=0;j<profile.Length;j++)for(int i=0;i<=segments;i++)
            {
                float a=i*Mathf.PI*2/segments;
                vertices.Add(new Vector3(profile[j].x,Mathf.Cos(a)*profile[j].y,Mathf.Sin(a)*profile[j].y));
            }
            float winding=0;
            for(int j=0;j<profile.Length;j++) {
                var a=profile[j];var b=profile[(j+1)%profile.Length];winding+=a.x*b.y-b.x*a.y;
            }
            for(int j=0;j<profile.Length;j++)for(int i=0;i<segments;i++)
            {
                int next=(j+1)%profile.Length;
                int a=j*(segments+1)+i,b=a+1,c=next*(segments+1)+i,d=c+1;
                if(winding<0) {
                    triangles.Add(a);triangles.Add(b);triangles.Add(c);triangles.Add(b);triangles.Add(d);triangles.Add(c);
                } else {
                    triangles.Add(a);triangles.Add(c);triangles.Add(b);triangles.Add(b);triangles.Add(c);triangles.Add(d);
                }
            }
            ShuttleWheelMesh(parent,vertices,triangles,tint,sources);
        }

        void ShuttleWheelVent(Transform parent,int side,List<Mesh> sources)
        {
            var vertices=new List<Vector3>();var triangles=new List<int>();
            void Quad(Vector3 a,Vector3 b,Vector3 c,Vector3 d)
            {
                int n=vertices.Count;vertices.Add(a);vertices.Add(b);vertices.Add(c);vertices.Add(d);
                if(side>0){triangles.Add(n);triangles.Add(n+1);triangles.Add(n+2);triangles.Add(n);triangles.Add(n+2);triangles.Add(n+3);}
                else {triangles.Add(n);triangles.Add(n+2);triangles.Add(n+1);triangles.Add(n);triangles.Add(n+3);triangles.Add(n+2);}
            }
            const int vents=10,ring=20;
            float half=Mathf.PI/vents,tan=Mathf.Tan(half),rmin=.106f*Mathf.Cos(half),rmax=.283f*Mathf.Cos(half);
            Vector3 At(float theta,Vector2 p,float recess=0)
            {
                float y=Mathf.Cos(theta)*p.x-Mathf.Sin(theta)*p.y;
                float z=Mathf.Sin(theta)*p.x+Mathf.Cos(theta)*p.y;
                float x=side*(.12f+.04f*(1-p.magnitude/.30f)-recess);
                return new Vector3(x,y,z);
            }
            Vector2 Boundary(float angle)
            {
                float dr=Mathf.Cos(angle),dv=Mathf.Sin(angle),dist=100;
                if(dr>.0001f)dist=(rmax-.193f)/dr;
                else if(dr<-.0001f)dist=(rmin-.193f)/dr;
                foreach(int sign in new[]{-1,1})
                {
                    float denominator=dv-sign*dr*tan;
                    if(Mathf.Abs(denominator)<.0001f)continue;
                    float t=sign*.193f*tan/denominator;
                    if(t>0)dist=Mathf.Min(dist,t);
                }
                return new Vector2(.193f+dr*dist,dv*dist);
            }
            for(int vent=0;vent<vents;vent++)for(int step=0;step<ring;step++)
            {
                float theta=vent*Mathf.PI*2/vents,a=step*Mathf.PI*2/ring,b=(step+1)*Mathf.PI*2/ring;
                var ha=new Vector2(.193f+Mathf.Cos(a)*.041f,Mathf.Sin(a)*.041f);
                var hb=new Vector2(.193f+Mathf.Cos(b)*.041f,Mathf.Sin(b)*.041f);
                Quad(At(theta,Boundary(a)),At(theta,Boundary(b)),At(theta,hb),At(theta,ha));
                Quad(At(theta,ha),At(theta,hb),At(theta,hb,.018f),At(theta,ha,.018f));
            }
            ShuttleWheelMesh(parent,vertices,triangles,"#899d9c",sources);
        }

        void ShuttleWheelMesh(Transform parent,List<Vector3> vertices,List<int> triangles,string tint,List<Mesh> sources)
        {
            var mesh=new Mesh {name="校车轮胎与通风钢毂",indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
            mesh.SetVertices(vertices);mesh.SetTriangles(triangles,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            sources.Add(mesh);
            var obj=Group(parent,"车轮曲面").gameObject;
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            obj.AddComponent<MeshRenderer>().sharedMaterial=Surface(tint,true);
        }
    }
}
