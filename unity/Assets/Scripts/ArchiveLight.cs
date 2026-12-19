using UnityEngine;
using System.Collections.Generic;
using UnityEngine.Rendering;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        GameObject archiveLightRoot;
        Material archiveFloorSurface,archiveGuideSurface,archiveAtmosphere;
        Mesh archiveLightMesh;
        float archiveAlert;

        void ArchiveLight(Transform root)
        {
            archiveLightRoot=new GameObject("文保库房 · 灯光与地面");
            archiveLightRoot.transform.SetParent(root,false);
            var staticParts=Group(archiveLightRoot.transform,"室内灯具");
            var origin=new Vector4(root.position.x,root.position.y,root.position.z,1);
            archiveFloorSurface=new Material(Resources.Load<Shader>("ArchiveFloor"));
            archiveFloorSurface.SetVector("_Origin",origin);
            archiveGuideSurface=new Material(Resources.Load<Shader>("ArchiveFloor"));
            archiveGuideSurface.SetVector("_Origin",origin);archiveGuideSurface.SetFloat("_Style",1);
            var floor=Part(staticParts,new Vector3(0,.0085f,0),new Vector3(11.62f,.035f,11.62f),"#1a2024");
            floor.GetComponent<Renderer>().sharedMaterial=archiveFloorSurface;
            // Slim recessed luminaires sit beneath the 4.2 metre ceiling.
            for(int x=-1;x<=1;x+=2)
                for(int z=-1;z<=1;z+=2)
                {
                    var p=new Vector3(x*2.3f,4.10f,z*2.5f);
                    Part(staticParts,p,new Vector3(.34f,.11f,1.94f),"#263238");
                    Part(staticParts,p-Vector3.up*.057f,new Vector3(.245f,.014f,1.79f),"#c3d9d9",true);
                    for(int i=-2;i<=2;i++)
                        Part(staticParts,p+new Vector3(0,-.069f,i*.31f),new Vector3(.26f,.022f,.026f),"#506369");
                    Part(staticParts,p+Vector3.up*.061f,new Vector3(.09f,.02f,2.02f),"#101b22");
                }
            for(int side=-1;side<=1;side+=2)
            {
                Part(staticParts,new Vector3(side*5.69f,.13f,-3.6f),new Vector3(.08f,.13f,3.1f),"#1d2c32");
                Part(staticParts,new Vector3(side*5.64f,.15f,-3.6f),new Vector3(.021f,.026f,2.8f),"#5c8684",true);
            }
            // The west entry and north exit share one unobstructed guide line.
            for(int n=0;n<8;n++)
                ArchiveGuide(staticParts,new Vector3(-5.30f+n*.89f,.040f,0),new Vector3(.37f,.008f,.034f));
            for(int n=1;n<=7;n++)
                ArchiveGuide(staticParts,new Vector3(0,.040f,n*.76f),new Vector3(.034f,.008f,.32f));
            for(int s=-1;s<=1;s+=2)
            {
                var arrow=Part(staticParts,new Vector3(s*.105f,.043f,4.90f),new Vector3(.034f,.008f,.29f),"#5aafb0",true);
                arrow.transform.localRotation=Quaternion.Euler(0,s*43,0);
                arrow.GetComponent<Renderer>().sharedMaterial=archiveGuideSurface;
            }
            ArchiveGuide(staticParts,new Vector3(-5.45f,.04f,0),new Vector3(.08f,.008f,1.24f));
            ArchiveGuide(staticParts,new Vector3(0,.04f,5.45f),new Vector3(1.24f,.008f,.08f));
            // A sealed cabinet gets a local amber pool and a single pilot light.
            Part(staticParts,new Vector3(2.8f,3.99f,0),new Vector3(1.23f,.12f,.34f),"#273339");
            Part(staticParts,new Vector3(2.8f,3.922f,0),new Vector3(1.06f,.016f,.23f),"#d8b66f",true);
            Part(staticParts,new Vector3(5.72f,2.62f,0),new Vector3(.08f,.24f,.30f),"#26363b");
            Part(staticParts,new Vector3(5.671f,2.62f,0),new Vector3(.025f,.11f,.12f),"#82b4af",true);
            Bake(staticParts);
            BuildArchiveAtmosphere(origin);
        }

        void ArchiveGuide(Transform root,Vector3 at,Vector3 dimensions)
        {
            Part(root,at+Vector3.down*.005f,dimensions+new Vector3(.05f,.005f,.05f),"#162429");
            var inset=Part(root,at,dimensions,"#65b3ae",true);
            inset.GetComponent<Renderer>().sharedMaterial=archiveGuideSurface;
        }

        void BuildArchiveAtmosphere(Vector4 origin)
        {
            var v=new List<Vector3>();var uv=new List<Vector2>();var types=new List<Vector2>();
            var c=new List<Color>();var triangles=new List<int>();
            void Quad(Vector3 a,Vector3 b,Vector3 d,Vector3 e,int kind,float seed,Color color)
            {
                int start=v.Count;
                v.Add(a);v.Add(b);v.Add(d);v.Add(e);
                uv.Add(Vector2.zero);uv.Add(Vector2.right);uv.Add(Vector2.one);uv.Add(Vector2.up);
                for(int i=0;i<4;i++){types.Add(new Vector2(kind,seed));c.Add(color);}
                triangles.Add(start);triangles.Add(start+1);triangles.Add(start+2);
                triangles.Add(start);triangles.Add(start+2);triangles.Add(start+3);
            }
            // Sparse shafts reveal airborne dust while retaining a clear view of the cabinet.
            foreach(var center in new[]{new Vector3(-2.3f,0,2.5f),new Vector3(2.3f,0,-2.5f),new Vector3(2.8f,0,0)})
            {
                var warm=center.z==0;
                var color=warm?new Color(.83f,.67f,.37f,.72f):new Color(.58f,.74f,.80f,.55f);
                for(int side=0;side<2;side++)
                {
                    var axis=side==0?Vector3.right:Vector3.forward;
                    var bottom=center+Vector3.up*.27f;
                    var top=center+Vector3.up*4.02f;
                    Quad(bottom-axis*.85f,bottom+axis*.85f,top+axis*.16f,top-axis*.16f,1,0,color);
                }
            }
            var random=new System.Random(1557);
            for(int i=0;i<48;i++)
            {
                var point=new Vector3((float)random.NextDouble()*10-5,.35f+(float)random.NextDouble()*3.1f,(float)random.NextDouble()*10-5);
                float seed=(float)random.NextDouble();
                Quad(point,point,point,point,2,seed,new Color(.88f,.76f,.51f,.43f));
            }
            for(int i=0;i<48;i++)
            {
                float a=i*Mathf.PI/24,b=(i+1)*Mathf.PI/24;
                Vector3 At(float t,float r)=>new Vector3(2.8f+Mathf.Cos(t)*r,.052f,Mathf.Sin(t)*r);
                Quad(At(a,1.25f),At(b,1.25f),At(b,1.40f),At(a,1.40f),3,0,new Color(1,.49f,.115f,.79f));
            }
            archiveLightMesh=new Mesh {name="库房光束与警报"};
            archiveLightMesh.SetVertices(v);archiveLightMesh.SetUVs(0,uv);archiveLightMesh.SetUVs(1,types);
            archiveLightMesh.SetColors(c);archiveLightMesh.SetTriangles(triangles,0);archiveLightMesh.RecalculateBounds();
            archiveLightMesh.bounds=new Bounds(Vector3.up*2.2f,new Vector3(12,5,12));
            archiveLightMesh.UploadMeshData(true);
            archiveAtmosphere=new Material(Resources.Load<Shader>("ArchiveEffects"));archiveAtmosphere.SetVector("_Origin",origin);
            var obj=new GameObject("金尘与琥珀旋光");obj.transform.SetParent(archiveLightRoot.transform,false);
            obj.AddComponent<MeshFilter>().sharedMesh=archiveLightMesh;
            var renderer=obj.AddComponent<MeshRenderer>();renderer.sharedMaterial=archiveAtmosphere;
            renderer.shadowCastingMode=ShadowCastingMode.Off;renderer.receiveShadows=false;
            renderer.lightProbeUsage=LightProbeUsage.Off;renderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void ArchiveLightFrame(bool alarm,float dt)
        {
            archiveAlert=Mathf.MoveTowards(archiveAlert,alarm?1:0,dt*2.2f);
            if(archiveFloorSurface)archiveFloorSurface.SetFloat("_Alarm",archiveAlert);
            if(archiveGuideSurface)archiveGuideSurface.SetFloat("_Alarm",archiveAlert);
            if(archiveAtmosphere)archiveAtmosphere.SetFloat("_Alarm",archiveAlert);
        }

        void DisposeArchiveLight()
        {
            if(archiveLightRoot)Object.Destroy(archiveLightRoot);
            if(archiveFloorSurface)Object.Destroy(archiveFloorSurface);
            if(archiveGuideSurface)Object.Destroy(archiveGuideSurface);
            if(archiveAtmosphere)Object.Destroy(archiveAtmosphere);
            if(archiveLightMesh)Object.Destroy(archiveLightMesh);
        }
    }
}
