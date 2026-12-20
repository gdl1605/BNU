using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly Transform[] shuttleDoorOuter=new Transform[2],shuttleDoorInner=new Transform[2],shuttleDoorLink=new Transform[2];
        Transform shuttleDoorParent;
        Renderer shuttleDoorSignal,shuttleDoorReaderLight;
        Material shuttleDoorAmber,shuttleDoorGreen;
        const float shuttleDoorLeafWidth=.345f;

        void ShuttleDoorPane(Transform content,float direction,float bottom,float top)
        {
            float lo=.037f,hi=shuttleDoorLeafWidth-.037f;
            var mesh=new Mesh {name="校车折门 · 镜面玻璃"};
            mesh.vertices=new[]{new Vector3(.014f,bottom,direction*lo),new Vector3(.014f,bottom,direction*hi),
                new Vector3(.014f,top,direction*hi),new Vector3(.014f,top,direction*lo)};
            mesh.uv=new[]{Vector2.zero,new Vector2(hi-lo,0),new Vector2(hi-lo,top-bottom),new Vector2(0,top-bottom)};
            mesh.triangles=new[]{0,1,2,0,2,3};mesh.RecalculateNormals();mesh.RecalculateBounds();
            shuttleGlassMeshes.Add(mesh);
            var obj=Group(content,"折门玻璃").gameObject;
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            obj.AddComponent<MeshRenderer>().sharedMaterial=shuttleGlassMaterial;
        }

        void ShuttleDoorLeaf(Transform pivot,float direction,bool outside)
        {
            var pieces=Group(pivot,"折门扇构件");
            string metal="#31444c",seal="#121e24",ivory="#e6eee9",silver="#92a5a6";
            float mid=direction*shuttleDoorLeafWidth*.5f;
            // Slim steel members surround two truly open glazed areas in each folding leaf.
            foreach(float z in new[]{.017f,shuttleDoorLeafWidth-.017f})
            {
                Part(pieces,new Vector3(0,1.493f,direction*z),new Vector3(.060f,2.354f,.034f),seal);
                Part(pieces,new Vector3(.034f,1.493f,direction*z),new Vector3(.012f,2.312f,.016f),silver);
                Part(pieces,new Vector3(-.035f,1.493f,direction*z),new Vector3(.012f,2.312f,.014f),metal);
            }
            foreach(float y in new[]{.335f,.551f,1.241f,1.405f,2.648f})
                Part(pieces,new Vector3(0,y,mid),new Vector3(.059f,y==1.241f?.13f:.043f,shuttleDoorLeafWidth-.048f),seal);
            Part(pieces,new Vector3(.009f,.432f,mid),new Vector3(.052f,.176f,shuttleDoorLeafWidth-.052f),ivory);
            Part(pieces,new Vector3(.029f,1.276f,mid),new Vector3(.019f,.127f,shuttleDoorLeafWidth-.051f),"#194d80");
            Part(pieces,new Vector3(.041f,1.359f,mid),new Vector3(.009f,.018f,shuttleDoorLeafWidth-.043f),"#29a1c0");
            Part(pieces,new Vector3(-.034f,.432f,mid),new Vector3(.018f,.136f,shuttleDoorLeafWidth-.067f),"#566c72");
            ShuttleDoorPane(pieces,direction,.577f,1.166f);
            ShuttleDoorPane(pieces,direction,1.433f,2.616f);
            // Glazing beads are distinct from the thick structural members, on both sides of the glass.
            foreach(float x in new[]{.025f,-.025f})
            {
                foreach(float y in new[]{.578f,1.163f,1.433f,2.615f})
                    Part(pieces,new Vector3(x,y,mid),new Vector3(.011f,.012f,shuttleDoorLeafWidth-.064f),silver);
                foreach(float z in new[]{.034f,shuttleDoorLeafWidth-.034f})
                    foreach(var span in new[]{new Vector2(.577f,1.166f),new Vector2(1.433f,2.616f)})
                        Part(pieces,new Vector3(x,(span.x+span.y)*.5f,direction*z),new Vector3(.011f,span.y-span.x,.010f),silver);
            }
            // The meeting edges carry a pliable draught seal; hinges remain obvious at walking distance.
            float hinge=outside?0:shuttleDoorLeafWidth;
            foreach(float y in new[]{.622f,1.676f,2.493f})
            {
                Part(pieces,new Vector3(-.019f,y,direction*hinge),new Vector3(.073f,.116f,.071f),metal,false,PrimitiveType.Cylinder);
                Part(pieces,new Vector3(-.019f,y+.061f,direction*hinge),new Vector3(.080f,.013f,.080f),silver,false,PrimitiveType.Cylinder);
            }
            if(!outside)
            {
                float edge=direction*(shuttleDoorLeafWidth-.005f);
                Part(pieces,new Vector3(.002f,1.473f,edge),new Vector3(.068f,2.294f,.019f),seal);
                // A tactile internal release handle is reachable from the top step.
                Part(pieces,new Vector3(-.063f,1.61f,direction*.222f),new Vector3(.036f,.208f,.026f),"#c2ac72");
                foreach(float y in new[]{1.515f,1.705f})
                    Part(pieces,new Vector3(-.045f,y,direction*.222f),new Vector3(.052f,.022f,.037f),metal);
            }
            Part(pieces,new Vector3(.046f,.422f,mid),new Vector3(.010f,.025f,.127f),"#b3a46b");
            Bake(pieces);
        }

        void BuildShuttleDoor(Transform parent)
        {
            shuttleDoorParent=parent;
            if(!shuttleGlassMaterial)shuttleGlassMaterial=new Material(Resources.Load<Shader>("ShuttleGlass"));
            shuttleDoorAmber=Surface("#dfa454",false);shuttleDoorGreen=Surface("#72e6bf",false);
            for(int side=0;side<2;side++)
            {
                float direction=side==0?1:-1,z=side==0?2.42f:3.80f;
                var outer=Group(parent,side==0?"折门 · 后枢轴":"折门 · 前枢轴");
                outer.localPosition=new Vector3(1.156f,0,z);shuttleDoorOuter[side]=outer;
                var inner=Group(outer,"折门 · 中铰链");
                inner.localPosition=new Vector3(0,0,direction*shuttleDoorLeafWidth);shuttleDoorInner[side]=inner;
                ShuttleDoorLeaf(outer,direction,true);ShuttleDoorLeaf(inner,direction,false);
                // Dynamic pushrod pivots between the pneumatic actuator and the upper door hinge.
                shuttleDoorLink[side]=Part(parent,Vector3.zero,Vector3.one,"#80969c",false,PrimitiveType.Cylinder).transform;
                Part(parent,new Vector3(.866f,2.802f,z+direction*.040f),new Vector3(.087f,.086f,.211f),"#344954");
                Part(parent,new Vector3(.866f,2.802f,z+direction*.040f),new Vector3(.065f,.090f,.155f),"#6d858b");
            }
            // Header drive and a recessed overhead guide rail are fitted above the full-height opening.
            var fixedPieces=Group(parent,"校车门机与刷卡器");
            Part(fixedPieces,new Vector3(1.092f,2.756f,3.11f),new Vector3(.191f,.075f,1.417f),"#2e454e");
            Part(fixedPieces,new Vector3(1.185f,2.763f,3.11f),new Vector3(.017f,.038f,1.306f),"#b6c8c7");
            Part(fixedPieces,new Vector3(1.199f,2.757f,3.11f),new Vector3(.022f,.018f,.286f),"#13252d");
            // Reader stays beside the rear jamb, clear of the passenger's approach and folding envelope.
            var at=new Vector3(1.251f,1.525f,2.339f);
            Part(fixedPieces,at,new Vector3(.073f,.259f,.120f),"#344b55");
            Part(fixedPieces,at+new Vector3(.041f,0,0),new Vector3(.012f,.221f,.091f),"#0e222c");
            Part(fixedPieces,at+new Vector3(.049f,-.027f,0),new Vector3(.009f,.096f,.068f),"#547781");
            Part(fixedPieces,at+new Vector3(.056f,-.027f,0),new Vector3(.006f,.047f,.038f),"#9bb7b7");
            for(int stripe=0;stripe<3;stripe++)
                Part(fixedPieces,at+new Vector3(.060f,-.043f+stripe*.016f,.004f),new Vector3(.005f,.004f,.024f),"#e5ece2");
            foreach(int sign in new[]{-1,1})
                Part(fixedPieces,at+new Vector3(.049f,sign*.101f,.040f),new Vector3(.005f,.009f,.009f),"#91a8ad",false,PrimitiveType.Sphere);
            Bake(fixedPieces);
            // Live indicators stay out of the static batch so their finish can follow the mechanical state.
            shuttleDoorSignal=Part(parent,new Vector3(1.214f,2.757f,3.11f),new Vector3(.009f,.016f,.252f),"#dfa454",true).GetComponent<Renderer>();
            shuttleDoorReaderLight=Part(parent,at+new Vector3(.052f,.077f,0),new Vector3(.009f,.013f,.061f),"#dfa454",true).GetComponent<Renderer>();
            ShuttleDoor(0);
        }

        void ShuttleDoor(float fraction)
        {
            if(!shuttleDoorParent)return;
            float t=Mathf.SmoothStep(0,1,Mathf.Clamp01(fraction));
            for(int side=0;side<2;side++)
            {
                float direction=side==0?1:-1,z=side==0?2.42f:3.80f;
                shuttleDoorOuter[side].localRotation=Quaternion.Euler(0,-direction*84*t,0);
                shuttleDoorInner[side].localRotation=Quaternion.Euler(0,direction*168*t,0);
                Vector3 a=new Vector3(.866f,2.802f,z+direction*.040f);
                Vector3 b=shuttleDoorParent.InverseTransformPoint(shuttleDoorOuter[side].TransformPoint(new Vector3(-.015f,2.802f,direction*.246f)));
                Vector3 delta=b-a;
                shuttleDoorLink[side].localPosition=(a+b)*.5f;
                shuttleDoorLink[side].localRotation=Quaternion.FromToRotation(Vector3.up,delta.normalized);
                shuttleDoorLink[side].localScale=new Vector3(.023f,delta.magnitude*.5f,.023f);
            }
            var lamp=fraction>=.96f?shuttleDoorGreen:shuttleDoorAmber;
            shuttleDoorSignal.sharedMaterial=lamp;shuttleDoorReaderLight.sharedMaterial=lamp;
        }
    }
}
