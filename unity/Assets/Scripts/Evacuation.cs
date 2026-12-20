using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Transform evacRoot,evacCraft,evacRamp,evacCable,evacHook;
        readonly Transform[] evacEngines=new Transform[2],evacFans=new Transform[2],evacDiscs=new Transform[2];
        readonly List<Transform> evacWash=new List<Transform>();
        readonly List<Mesh> evacMeshes=new List<Mesh>();
        Material evacAir;
        readonly MaterialPropertyBlock evacPaint=new MaterialPropertyBlock();
        Vector3 evacPad,evacHover,evacStart;
        float evacTime,evacArrival,evacWinch;
        bool evacCalled;
        public Vector3 EvacuationTarget=>evacCraft?evacCraft.TransformPoint(new Vector3(.90f,-.54f,-1.48f)):camera.transform.position+camera.transform.forward*8;

        void EvacBeam(Transform root,Vector3 a,Vector3 b,float width,float thickness,string color,bool light=false)
        {
            var p=Part(root,(a+b)*.5f,new Vector3(width,thickness,(b-a).magnitude),color,light).transform;
            p.localRotation=Quaternion.LookRotation(b-a);
        }

        void EvacQuad(Transform root,Vector3 a,Vector3 b,Vector3 c,Vector3 d,string color)
        {
            var mesh=new Mesh {name="航空曲面"};
            mesh.vertices=new[]{a,b,c,d,a,b,c,d};
            mesh.triangles=new[]{0,1,2,0,2,3,4,6,5,4,7,6};
            mesh.RecalculateNormals();mesh.RecalculateBounds();
            var obj=Group(root,"舷窗").gameObject;
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            obj.AddComponent<MeshRenderer>().sharedMaterial=Surface(color,true);
            evacMeshes.Add(mesh);
        }

        void EvacFuselage(Transform root)
        {
            // A smooth variable-section loft gives the rescue craft a continuous pressure cabin.
            float[] z={-3.65f,-3.13f,-2.6f,-1.5f,.4f,1.7f,2.55f,3.13f,3.6f};
            float[] x={.32f,.68f,1.03f,1.19f,1.16f,1.09f,.93f,.66f,.16f};
            float[] y={.43f,.78f,.94f,1.01f,1.02f,.99f,.80f,.51f,.19f};
            var vertices=new List<Vector3>();var triangles=new List<int>();
            int sides=20;
            for(int section=0;section<z.Length;section++)
                for(int j=0;j<sides;j++)
                {
                    float a=j*2*Mathf.PI/sides;
                    vertices.Add(new Vector3(x[section]*Mathf.Cos(a),y[section]*Mathf.Sin(a),z[section]));
                }
            for(int k=0;k<z.Length-1;k++)
                for(int j=0;j<sides;j++)
                {
                    int a=k*sides+j,b=k*sides+(j+1)%sides,c=a+sides,d=b+sides;
                    triangles.Add(a);triangles.Add(b);triangles.Add(c);triangles.Add(b);triangles.Add(d);triangles.Add(c);
                }
            var mesh=new Mesh {name="双倾转救援机承压机身"};
            mesh.SetVertices(vertices);mesh.SetTriangles(triangles,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            var go=Group(root,"机舱").gameObject;
            go.AddComponent<MeshFilter>().sharedMesh=mesh;
            go.AddComponent<MeshRenderer>().sharedMaterial=Surface("#546566",true,4);
            evacMeshes.Add(mesh);
        }

        void BuildEvacuation(Transform root)
        {
            evacRoot=Group(root,"友军救援运输机");
            evacCraft=Group(evacRoot,"双倾转运输机");
            var shell=Group(evacCraft,"固定航空结构");
            EvacFuselage(shell);
            // Glazed angular cockpit with divided panes and structural edge frames.
            foreach(int s in new[]{-1,1})
            {
                var a=new Vector3(s*.105f,.99f,1.99f);
                var b=new Vector3(s*.94f,.74f,2.21f);
                var c=new Vector3(s*.60f,.37f,3.13f);
                var d=new Vector3(s*.085f,.50f,3.32f);
                EvacQuad(shell,a,b,c,d,"#17333e");
                EvacBeam(shell,a,b,.047f,.047f,"#a9b9b1");EvacBeam(shell,b,c,.049f,.049f,"#778d8a");
                EvacBeam(shell,c,d,.051f,.044f,"#778d8a");EvacBeam(shell,d,a,.049f,.049f,"#a9b9b1");
                EvacQuad(shell,new Vector3(s*1.115f,.18f,1.42f),new Vector3(s*1.03f,.65f,1.57f),new Vector3(s*.97f,.64f,2.11f),new Vector3(s*1.02f,.14f,2.23f),"#1d3f49");
                EvacBeam(shell,new Vector3(s*1.11f,.68f,.96f),new Vector3(s*1.13f,.68f,-1.42f),.10f,.06f,"#8ba89b");
                // Cargo windows, safety handles, green rescue stripe and lower protective sponsons.
                for(int j=0;j<3;j++)
                {
                    float zz=.60f-j*.75f;
                    Part(shell,new Vector3(s*1.171f,.34f,zz),new Vector3(.036f,.36f,.48f),"#142b32");
                    Part(shell,new Vector3(s*1.193f,.34f,zz),new Vector3(.017f,.027f,.40f),"#326477");
                }
                Part(shell,new Vector3(s*1.14f,-.08f,-.09f),new Vector3(.045f,.145f,3.34f),"#4bab86");
                Part(shell,new Vector3(s*1.08f,-.73f,-.34f),new Vector3(.42f,.36f,3.6f),"#2c3e43");
                Part(shell,new Vector3(s*1.301f,-.67f,-.38f),new Vector3(.025f,.038f,2.94f),"#9ab2a5");
                Part(shell,new Vector3(s*1.186f,-.10f,-1.31f),new Vector3(.027f,.36f,.12f),"#d9eee2");
                Part(shell,new Vector3(s*1.187f,-.10f,-1.31f),new Vector3(.028f,.12f,.36f),"#d9eee2");
                // Swept high wing and engine pylons leave the ground exit visible.
                EvacQuad(shell,new Vector3(s*.78f,.72f,-.50f),new Vector3(s*3.45f,.42f,-.09f),new Vector3(s*3.45f,.42f,.43f),new Vector3(s*.78f,.72f,.72f),"#718983");
                EvacQuad(shell,new Vector3(s*.78f,.60f,-.50f),new Vector3(s*3.45f,.30f,-.09f),new Vector3(s*3.45f,.30f,.43f),new Vector3(s*.78f,.60f,.72f),"#32464a");
                EvacBeam(shell,new Vector3(s*.80f,.72f,.72f),new Vector3(s*3.45f,.42f,.43f),.073f,.10f,"#a1aaa0");
                EvacBeam(shell,new Vector3(s*1.15f,-.08f,-1.65f),new Vector3(s*1.57f,-1.24f,-1.76f),.13f,.13f,"#758987");
                Part(shell,new Vector3(s*1.58f,-1.34f,-1.76f),new Vector3(.34f,.12f,.34f),"#132228",false,PrimitiveType.Cylinder).transform.localRotation=Quaternion.Euler(0,0,90);
                Part(shell,new Vector3(s*1.69f,-1.34f,-1.76f),new Vector3(.012f,.13f,.13f),"#95aaa5",false,PrimitiveType.Sphere);
                // Twin vertical fins and swept horizontal stabilisers.
                EvacQuad(shell,new Vector3(s*.55f,.41f,-2.73f),new Vector3(s*.67f,1.96f,-3.59f),new Vector3(s*.73f,1.98f,-4.22f),new Vector3(s*.70f,.22f,-3.80f),"#536f6a");
                EvacQuad(shell,new Vector3(s*.73f,1.50f,-3.77f),new Vector3(s*.74f,1.74f,-3.82f),new Vector3(s*.75f,1.75f,-4.08f),new Vector3(s*.74f,1.50f,-4.02f),"#61b58d");
                EvacQuad(shell,new Vector3(s*.42f,.35f,-2.9f),new Vector3(s*1.80f,.47f,-3.39f),new Vector3(s*1.82f,.48f,-4.01f),new Vector3(s*.40f,.34f,-3.62f),"#6b8079");
                Part(shell,new Vector3(s*1.76f,.50f,-3.81f),new Vector3(.1f,.05f,.16f),"#a3dfc3",true);
            }
            EvacBeam(shell,new Vector3(0,-.54f,2.2f),new Vector3(0,-1.27f,2.5f),.12f,.12f,"#7d9693");
            Part(shell,new Vector3(0,-1.38f,2.53f),new Vector3(.27f,.09f,.27f),"#19272b",false,PrimitiveType.Cylinder).transform.localRotation=Quaternion.Euler(0,0,90);
            Part(shell,new Vector3(0,-.38f,3.29f),new Vector3(.42f,.16f,.14f),"#d1fff1",true);
            Part(shell,new Vector3(0,.96f,-1.44f),new Vector3(.24f,.09f,.28f),"#74ffc1",true);
            // Recessed open cargo bay stays dark behind the boarding ramp.
            Part(shell,new Vector3(0,-.26f,-3.19f),new Vector3(1.12f,1.13f,.08f),"#112027");
            Part(shell,new Vector3(0,.26f,-3.246f),new Vector3(1.13f,.06f,.05f),"#79e8b0",true);
            Bake(shell);
            for(int i=0;i<2;i++)
            {
                int s=i==0?-1:1;
                var engine=Group(evacCraft,"倾转引擎");engine.localPosition=new Vector3(s*3.44f,.42f,.16f);
                evacEngines[i]=engine;
                var nacelle=Group(engine,"机匣");
                Part(nacelle,Vector3.up*.30f,new Vector3(.73f,1.23f,.80f),"#475e5c",false,PrimitiveType.Capsule);
                Part(nacelle,new Vector3(0,-.16f,0),new Vector3(.49f,.30f,.56f),"#1b3035",false,PrimitiveType.Cylinder);
                Part(nacelle,Vector3.up*.92f,new Vector3(.43f,.11f,.43f),"#91aaa2",false,PrimitiveType.Cylinder);
                Part(nacelle,new Vector3(0,.72f,.38f),new Vector3(.31f,.22f,.034f),"#182b30");
                for(int k=0;k<5;k++) Part(nacelle,new Vector3(-.13f+k*.065f,.72f,.402f),new Vector3(.022f,.19f,.020f),"#8b9a95");
                Part(nacelle,new Vector3(s*.36f,.45f,0),new Vector3(.035f,.08f,.20f),"#8ef6c3",true);
                Bake(nacelle);
                var fan=Group(engine,"三叶旋翼");fan.localPosition=Vector3.up*1.01f;evacFans[i]=fan;
                var blades=Group(fan,"转子");
                Part(blades,Vector3.zero,new Vector3(.32f,.20f,.32f),"#99aca5",false,PrimitiveType.Capsule);
                for(int k=0;k<3;k++)
                {
                    var bladeRoot=Group(blades,"桨叶");bladeRoot.localRotation=Quaternion.Euler(0,k*120,0);
                    Part(bladeRoot,new Vector3(.05f,0,1.12f),new Vector3(.23f,.048f,2.04f),"#223438").transform.localRotation=Quaternion.Euler(0,-6,0);
                    Part(bladeRoot,new Vector3(.16f,.003f,2.08f),new Vector3(.25f,.053f,.17f),"#c2d4b7").transform.localRotation=Quaternion.Euler(0,-6,0);
                }
                Bake(blades);
            }
            evacRamp=Group(evacCraft,"货舱折叠跳板");evacRamp.localPosition=new Vector3(0,-.80f,-2.92f);
            var ramp=Group(evacRamp,"跳板面");
            Part(ramp,new Vector3(0,0,-.55f),new Vector3(1.12f,.085f,1.21f),"#6d8581");
            for(int i=0;i<7;i++)Part(ramp,new Vector3(0,.05f,-.12f-i*.15f),new Vector3(1.02f,.025f,.045f),"#233b3f");
            Part(ramp,new Vector3(0,.05f,-1.15f),new Vector3(1.13f,.026f,.058f),"#a2efc3",true);
            Bake(ramp);
            evacCable=Part(evacCraft,new Vector3(.95f,-2.3f,-1.7f),Vector3.one,"#7d9991",false,PrimitiveType.Cylinder).transform;
            evacHook=Group(evacCraft,"绞盘救援环");
            var hook=Group(evacHook,"绞盘挂架");
            Part(hook,Vector3.zero,new Vector3(.28f,.10f,.23f),"#91e5b5");
            for(int s=-1;s<=1;s+=2)EvacBeam(hook,new Vector3(s*.13f,0,0),new Vector3(s*.20f,-.32f,0),.034f,.034f,"#98b4aa");
            EvacBeam(hook,new Vector3(-.20f,-.32f,0),new Vector3(.20f,-.32f,0),.034f,.034f,"#98b4aa");Bake(hook);
            BuildEvacAir();
            evacCraft.gameObject.SetActive(false);
        }

        Mesh EvacAnnulus(float inner,float outer,int segments)
        {
            var v=new List<Vector3>();var triangles=new List<int>();var uv=new List<Vector2>();
            for(int i=0;i<=segments;i++)
            {
                float a=i*Mathf.PI*2/segments;var p=new Vector3(Mathf.Cos(a),0,Mathf.Sin(a));
                v.Add(p*inner);v.Add(p*outer);uv.Add(new Vector2(i/(float)segments,0));uv.Add(new Vector2(i/(float)segments,1));
                if(i==segments)continue;
                int n=i*2;triangles.Add(n);triangles.Add(n+2);triangles.Add(n+1);triangles.Add(n+1);triangles.Add(n+2);triangles.Add(n+3);
            }
            var mesh=new Mesh {name="旋翼气流"};mesh.SetVertices(v);mesh.SetUVs(0,uv);mesh.SetTriangles(triangles,0);mesh.RecalculateNormals();mesh.RecalculateBounds();evacMeshes.Add(mesh);return mesh;
        }

        void BuildEvacAir()
        {
            evacAir=new Material(Resources.Load<Shader>("EvacAir"));
            var rotorMesh=EvacAnnulus(.32f,2.16f,48);
            var washMesh=EvacAnnulus(.74f,1f,48);
            for(int i=0;i<2;i++)
            {
                var obj=Group(evacEngines[i],"旋翼残影").gameObject;obj.transform.localPosition=Vector3.up*1.015f;
                obj.AddComponent<MeshFilter>().sharedMesh=rotorMesh;var rr=obj.AddComponent<MeshRenderer>();rr.sharedMaterial=evacAir;
                rr.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                evacPaint.SetColor("_Color",new Color(.56f,.68f,.64f,.12f));rr.SetPropertyBlock(evacPaint);evacDiscs[i]=obj.transform;
            }
            for(int i=0;i<8;i++)
            {
                var obj=Group(evacRoot,"下洗水雾").gameObject;obj.AddComponent<MeshFilter>().sharedMesh=washMesh;
                var rr=obj.AddComponent<MeshRenderer>();rr.sharedMaterial=evacAir;rr.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                evacWash.Add(obj.transform);obj.SetActive(false);
            }
        }

        void EvacuationFrame(Round r,float dt,float departure)
        {
            evacTime+=dt;
            Vector3 nearest=r.Destination;
            float range=float.MaxValue;
            foreach(var e in rescueExits)
            {
                var v=e.position-r.Eye;v.y=0;
                if(v.sqrMagnitude<range){range=v.sqrMagnitude;nearest=e.position;}
            }
            if(r.Returning && range<50*50 && (!evacCalled || (nearest-evacPad).sqrMagnitude>64))
            {
                evacCalled=true;evacArrival=0;evacPad=nearest;
                evacHover=evacPad+new Vector3(evacPad.x>0?-5:5,8.5f,-2);
                evacStart=evacHover+new Vector3(evacPad.x>0?19:-19,9,-15);
            }
            if(!evacCalled)return;
            evacCraft.gameObject.SetActive(true);
            evacArrival=Mathf.Min(1,evacArrival+dt*.19f);
            float ease=1-Mathf.Pow(1-evacArrival,3);
            Vector3 hover=evacHover+Vector3.up*(.13f*Mathf.Sin(evacTime*1.3f));
            evacCraft.localPosition=Vector3.Lerp(evacStart,hover,ease)+new Vector3(0,departure*departure*13,departure*departure*18);
            float yaw=(evacPad.x>0?-19:19)*(1-ease*.7f);
            evacCraft.localRotation=Quaternion.Euler((1-ease)*-9-departure*12,yaw,Mathf.Sin(evacTime*.7f)*.8f*ease);
            for(int i=0;i<2;i++)
            {
                evacEngines[i].localRotation=Quaternion.Euler(-78*(1-ease)+departure*45,0,0);
                evacFans[i].localRotation=Quaternion.Euler(0,evacTime*(i==0?1640:-1640),0);
            }
            bool boarding=r.AtExit && r.Progress>0 && departure==0;
            evacWinch=Mathf.MoveTowards(evacWinch,boarding?1:0,dt*(departure>0?2.2f:.75f));
            float cable=1+evacWinch*4.5f;
            evacCable.localPosition=new Vector3(.95f,-.92f-cable*.5f,-1.7f);
            evacCable.localScale=new Vector3(.018f,cable*.5f,.018f);
            evacHook.localPosition=new Vector3(.95f,-.92f-cable,-1.7f);
            evacHook.localRotation=Quaternion.Euler(0,Mathf.Sin(evacTime)*12,Mathf.Sin(evacTime*1.1f)*3);
            evacCable.gameObject.SetActive(evacArrival>.85f && departure<.42f);
            evacHook.gameObject.SetActive(evacArrival>.85f && departure<.42f);
            evacRamp.localRotation=Quaternion.Euler(Mathf.Lerp(-72,14,Mathf.Clamp01(ease+evacWinch*.2f))*(1-departure),0,0);
            for(int i=0;i<evacWash.Count;i++)
            {
                var wash=evacWash[i];bool visible=evacArrival>.74f && departure<.7f;wash.gameObject.SetActive(visible);
                if(!visible)continue;
                float phase=Mathf.Repeat(evacTime*.56f+i*.137f,1);
                float size=1.3f+phase*4.9f;
                wash.localPosition=evacPad+new Vector3((i%2==0?-1:1)*2.1f,.064f+phase*.13f,-1.8f);
                wash.localScale=new Vector3(size,1,size);wash.localRotation=Quaternion.Euler(0,evacTime*21+i*44,0);
                evacPaint.SetColor("_Color",new Color(.52f,.68f,.65f,Mathf.Sin(phase*Mathf.PI)*.10f*(1-departure)));
                wash.GetComponent<Renderer>().SetPropertyBlock(evacPaint);
            }
        }

        // Settlement has already happened. Only the transport and the chase camera move here.
        public void Departure(Round r,float phase)
        {
            if(phase==0)
            {
                // The west cache beacon sits directly in the tracking camera's path.
                foreach(var marker in locators)marker.SetActive(false);
            }
            hands.SetActive(false);
            arrowLine.gameObject.SetActive(false);
            tracer.enabled=false;
            foreach(var b in bolts) b.SetActive(false);
            if(r.TookShuttle)
            {
                evacRoot.gameObject.SetActive(false);
                RideShuttle(phase);
                return;
            }
            EvacuationFrame(r,Time.deltaTime,phase);
            float side=evacPad.x>0?-1:1;
            var origin=evacHover+new Vector3(side*(13-6*phase),4+11*phase,-12+13*phase);
            camera.fieldOfView=Mathf.Lerp(45,39,phase);
            camera.transform.SetPositionAndRotation(origin,Quaternion.LookRotation(evacCraft.position-origin));
            sky.position=origin;
            ReflectPavement();
        }

        void DisposeEvacuation()
        {
            if(evacRoot)Object.Destroy(evacRoot.gameObject);
            foreach(var mesh in evacMeshes)if(mesh)Object.Destroy(mesh);
            if(evacAir)Object.Destroy(evacAir);
        }
    }
}
