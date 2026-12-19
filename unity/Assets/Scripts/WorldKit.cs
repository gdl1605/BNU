using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Static pieces are grouped by finish. Moving objects keep separate transforms.
    public class WorldKit
    {
        readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();
        readonly List<Mesh> combined=new List<Mesh>();
        readonly Shader solid=Resources.Load<Shader>("Field");
        readonly Shader signal=Resources.Load<Shader>("Signal");
        protected const string Steel="#425969", Ink="#101d26", Orange="#ff8129", Mint="#51f9c6", Paper="#a6b2b4";

        public static Color ColorOf(string hex)
        {
            ColorUtility.TryParseHtmlString(hex,out var c);
            return c;
        }

        protected Material Surface(string color, bool lit, int detail=0)
        {
            string key=color+lit+detail;
            if (!materials.TryGetValue(key,out var surface))
            {
                surface=new Material(lit ? solid : signal);
                surface.color=ColorOf(color);
                if (lit) surface.SetFloat("_Mode",detail);
                materials.Add(key,surface);
            }
            return surface;
        }

        protected static Transform Group(Transform parent, string name)
        {
            var t=new GameObject(name).transform;
            t.SetParent(parent,false);
            return t;
        }

        static readonly Dictionary<PrimitiveType,Mesh> sharedShapes=new Dictionary<PrimitiveType,Mesh>();

        protected GameObject Part(Transform parent,Vector3 p,Vector3 size,string color,bool glow=false,
            PrimitiveType shape=PrimitiveType.Cube,int detail=0)
        {
            if(!sharedShapes.TryGetValue(shape,out var mesh) || !mesh)
            {
                var primitive=GameObject.CreatePrimitive(shape);
                mesh=primitive.GetComponent<MeshFilter>().sharedMesh;
                sharedShapes[shape]=mesh;
                primitive.SetActive(false); Object.Destroy(primitive);
            }
            var go=new GameObject("Part");
            go.AddComponent<MeshFilter>().sharedMesh=mesh;
            go.transform.SetParent(parent,false);
            go.transform.localPosition=p;
            go.transform.localScale=size;
            go.AddComponent<MeshRenderer>().sharedMaterial=Surface(color,!glow,detail);
            return go;
        }

        protected void Bake(Transform input)
        {
            var groups=new Dictionary<Material,List<CombineInstance>>();
            foreach (var mesh in input.GetComponentsInChildren<MeshFilter>())
            {
                var mat=mesh.GetComponent<Renderer>().sharedMaterial;
                if (!groups.TryGetValue(mat,out var parts)) groups.Add(mat,parts=new List<CombineInstance>());
                parts.Add(new CombineInstance {mesh=mesh.sharedMesh,transform=input.parent.worldToLocalMatrix*mesh.transform.localToWorldMatrix});
            }
            foreach (var group in groups)
            {
                var batch=new Mesh {indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
                batch.CombineMeshes(group.Value.ToArray());
                batch.UploadMeshData(true);
                var obj=Group(input.parent,"Geometry").gameObject;
                obj.AddComponent<MeshFilter>().sharedMesh=batch;
                obj.AddComponent<MeshRenderer>().sharedMaterial=group.Key;
                combined.Add(batch);
            }
            input.gameObject.SetActive(false);
            Object.Destroy(input.gameObject);
        }

        protected void ReleaseSurfaces()
        {
            foreach(var surface in materials.Values) Object.Destroy(surface);
            foreach(var mesh in combined) Object.Destroy(mesh);
        }

        protected void Ring(Transform parent, Vector3 center, float radius, string tint, int count, float width)
        {
            for (int i=0;i<count;i++)
            {
                var turn=Quaternion.Euler(0,i*360f/count,0);
                Part(parent,center+turn*Vector3.forward*radius,new Vector3(5.35f*radius/count,.038f,width),tint,true)
                    .transform.localRotation=turn;
            }
        }

        // Fixed pool of ballistic fragments, used by both arena and extraction impacts.
        class Spark
        {
            public GameObject obj;
            public Renderer renderer;
            public Vector3 speed;
            public float life;
        }
        readonly List<Spark> sparks=new List<Spark>();
        int next;
        protected void Fragments(Transform root,Vector3 point,string tint,int amount)
        {
            for(int i=0;i<amount;i++)
            {
                if(next>=sparks.Count)
                {
                    var obj=Part(root,point,Vector3.one,tint,true);
                    sparks.Add(new Spark {obj=obj,renderer=obj.GetComponent<Renderer>()});
                }
                var s=sparks[next];
                next=(next+1)%64;
                s.life=Random.Range(.18f,.52f);
                s.speed=Random.insideUnitSphere*6+Vector3.up*2;
                s.obj.SetActive(true);
                s.renderer.sharedMaterial=Surface(i%3==0?"#fff2bb":tint,false);
                s.obj.transform.localPosition=point;
                s.obj.transform.localRotation=Quaternion.LookRotation(s.speed);
            }
        }

        protected void AnimateSparks(float dt)
        {
            foreach(var s in sparks)
            {
                if(s.life<=0) continue;
                s.life-=dt;
                if(s.life<=0) {s.obj.SetActive(false);continue;}
                s.speed.y-=14*dt;
                s.obj.transform.localPosition+=s.speed*dt;
                s.obj.transform.localScale=new Vector3(.072f,.072f,.41f)*Mathf.Clamp01(s.life*5);
            }
        }
    }
}
