using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly List<Mesh> groveMeshes=new List<Mesh>();
        readonly Dictionary<int,Material> foliageFinishes=new Dictionary<int,Material>();
        sealed class GroveMesh
        {
            public readonly List<Vector3> v=new List<Vector3>();
            public readonly List<int> ix=new List<int>();
            public readonly List<Color> c=new List<Color>();
            public readonly List<Vector2> uv=new List<Vector2>();
            public void Tri(Vector3 a,Vector3 b,Vector3 d,Color tint)
            {
                int k=v.Count;v.Add(a);v.Add(b);v.Add(d);
                for(int i=0;i<3;i++){c.Add(tint);uv.Add(Vector2.zero);}
                ix.Add(k);ix.Add(k+1);ix.Add(k+2);
            }
            public void Twig(Vector3 a,Vector3 b,float radius,float end,Color tint)
            {
                var turn=Quaternion.LookRotation((b-a).normalized);
                int sides=radius>.12f?11:7;
                for(int i=0;i<sides;i++)
                {
                    float x=i*Mathf.PI*2/sides,y=(i+1)*Mathf.PI*2/sides;
                    var p=turn*new Vector3(Mathf.Cos(x),Mathf.Sin(x),0);
                    var q=turn*new Vector3(Mathf.Cos(y),Mathf.Sin(y),0);
                    var color=tint*(i%3==0?.8f:1f);color.a=0;
                    Tri(a+p*radius,a+q*radius,b+q*end,color);
                    Tri(a+p*radius,b+q*end,b+p*end,color);
                }
            }
            public void Card(Vector3 pos,Quaternion turn,float width,float height,Color tint,float wind=1)
            {
                int k=v.Count;tint.a=wind;
                v.Add(pos+turn*new Vector3(-width*.5f,0,-height*.5f));
                v.Add(pos+turn*new Vector3(width*.5f,0,-height*.5f));
                v.Add(pos+turn*new Vector3(width*.5f,0,height*.5f));
                v.Add(pos+turn*new Vector3(-width*.5f,0,height*.5f));
                uv.Add(new Vector2(0,0));uv.Add(new Vector2(1,0));uv.Add(new Vector2(1,1));uv.Add(new Vector2(0,1));
                for(int i=0;i<4;i++)c.Add(tint);
                ix.Add(k);ix.Add(k+2);ix.Add(k+1);ix.Add(k);ix.Add(k+3);ix.Add(k+2);
            }
        }
        static Color PlantColor(string value)=>ColorOf(value);
        Material FoliageFinish(int kind)
        {
            if(!foliageFinishes.TryGetValue(kind,out var m))
            {
                m=new Material(Resources.Load<Shader>("Foliage"));m.SetFloat("_Kind",kind);
                foliageFinishes.Add(kind,m);
            }
            return m;
        }
        void AddGroveMesh(Transform parent,GroveMesh data,int kind)
        {
            if(data.v.Count==0)return;
            var mesh=new Mesh{name="Jingshi botanical mesh",indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
            mesh.SetVertices(data.v);mesh.SetColors(data.c);mesh.SetUVs(0,data.uv);mesh.SetTriangles(data.ix,0);
            mesh.RecalculateNormals();mesh.RecalculateBounds();groveMeshes.Add(mesh);
            var go=new GameObject(kind==1?"分枝树干":"风动枝叶");go.transform.SetParent(parent,false);
            go.AddComponent<MeshFilter>().sharedMesh=mesh;
            go.AddComponent<MeshRenderer>().sharedMaterial=FoliageFinish(kind);
        }
        void Grove(Transform t,Solid o,int seed)
        {
            var rng=new System.Random(seed*439+71);
            float N(float a,float b)=>a+(float)rng.NextDouble()*(b-a);
            var bark=new GroveMesh();var crown=new GroveMesh();var grass=new GroveMesh();var fallen=new GroveMesh();
            float ground=-o.h*.5f;
            var origin=new Vector3(0,ground,0);
            var bend=new Vector3(N(-.17f,.17f),ground+3.3f,N(-.16f,.16f));
            var tip=bend+new Vector3(.12f,4.45f,.18f);
            var barkColor=PlantColor(seed%3==0?"#8b806c":"#685d49");
            bark.Twig(origin,bend,o.w*.48f,.155f,barkColor);
            bark.Twig(bend,Vector3.Lerp(bend,tip,.63f),.155f,.082f,barkColor);
            bark.Twig(Vector3.Lerp(bend,tip,.63f),tip,.082f,.014f,barkColor);
            for(int j=0;j<7;j++)
            {
                float angle=j*Mathf.PI*2/7;
                var dir=new Vector3(Mathf.Cos(angle),0,Mathf.Sin(angle));
                bark.Twig(origin+dir*N(.4f,.64f)+Vector3.up*.025f,origin+Vector3.up*N(.66f,.94f),.063f,.12f,barkColor);
            }
            string[] palette=seed%3==0?new[]{"#b08733","#c6a245","#9d782f","#7d883b"}:
                seed%3==1?new[]{"#647e35","#849442","#9c9c43","#526f35"}:
                new[]{"#a3a044","#c2a34a","#758640","#909347"};
            // Several irregular tiers overlap into a broad crown. Individual twig cards carry seven leaflets.
            for(int branch=0;branch<19;branch++)
            {
                int tier=branch/7;
                float theta=branch*2.399963f+seed*.17f;
                var radial=new Vector3(Mathf.Cos(theta),0,Mathf.Sin(theta));
                var side=new Vector3(-radial.z,0,radial.x);
                float y=ground+3.55f+tier*.97f+N(-.16f,.32f);
                float reach=tier==0?N(2.45f,3.05f):tier==1?N(2.16f,2.85f):N(1.30f,2.15f);
                var start=new Vector3(bend.x,y,bend.z);
                var elbow=start+radial*(reach*.57f)+Vector3.up*N(.48f,.88f);
                var end=start+radial*reach+Vector3.up*N(.93f,1.52f);
                bark.Twig(start,elbow,.102f-tier*.022f,.042f,barkColor);
                bark.Twig(elbow,end,.042f,.010f,barkColor);
                for(int twig=0;twig<5;twig++)
                {
                    float s=twig%2==0?1:-1;
                    var from=Vector3.Lerp(elbow,end,.08f+twig*.17f);
                    var outer=from+side*(s*N(.43f,.91f))+radial*N(.15f,.43f)+Vector3.up*N(-.04f,.46f);
                    bark.Twig(from,outer,.019f,.004f,barkColor);
                    for(int layer=0;layer<3;layer++)
                    {
                        var p=Vector3.Lerp(from,outer,.29f+layer*.33f)+new Vector3(N(-.22f,.22f),N(-.18f,.26f),N(-.22f,.22f));
                        float size=N(.88f,1.34f);
                        crown.Card(p,Quaternion.Euler(N(-59,62),N(0,360),N(-36,36)),size*N(.86f,1.1f),size,PlantColor(palette[rng.Next(4)]),N(.55f,1f));
                    }
                }
            }
            for(int j=0;j<90;j++)
            {
                float a=N(0,Mathf.PI*2),r=N(.27f,1.25f);
                var p=origin+new Vector3(Mathf.Cos(a)*r,N(.07f,.16f),Mathf.Sin(a)*r);
                grass.Card(p,Quaternion.Euler(N(-85,-65),N(0,360),0),N(.065f,.12f),N(.17f,.37f),PlantColor(j%3==0?"#8a8e48":"#536f36"),.75f);
            }
            for(int j=0;j<56;j++)
            {
                float a=N(0,Mathf.PI*2),r=N(.4f,2.15f);
                fallen.Card(origin+new Vector3(Mathf.Cos(a)*r,N(.014f,.022f),Mathf.Sin(a)*r),
                    Quaternion.Euler(N(-5,5),N(0,360),N(-5,5)),N(.11f,.19f),N(.15f,.24f),PlantColor(palette[j%4]),0);
            }
            AddGroveMesh(t,bark,1);AddGroveMesh(t,crown,0);AddGroveMesh(t,grass,3);AddGroveMesh(t,fallen,2);
        }
        void Landscape(Transform root,FieldData data)
        {
            var rng=new System.Random(160519);
            float N(float a,float b)=>a+(float)rng.NextDouble()*(b-a);
            bool Clear(Vector3 p,float radius)
            {
                foreach(var box in data.cover)
                    if(box.type!="tree"&&Mathf.Abs(p.x-box.x)<box.w*.5f+radius&&Mathf.Abs(p.z-box.z)<box.d*.5f+radius)return false;
                foreach(var box in data.caches) if((p-box.position).sqrMagnitude<(radius+1.5f)*(radius+1.5f))return false;
                foreach(var zone in data.exits) if((p-zone.position).sqrMagnitude<31)return false;
                return true;
            }
            var shrub=new GroveMesh();var grass=new GroveMesh();var leaves=new GroveMesh();var flower=new GroveMesh();
            for(int s=-1;s<=1;s+=2)
            {
                // Low planting islands stay inside the existing garden bands and clear all cache approaches.
                for(int patch=0;patch<26;patch++)
                {
                    var center=new Vector3(s*N(22.5f,29.3f),0,-28+patch*4.02f+N(-.5f,.5f));
                    if(!Clear(center,1.3f))continue;
                    float radius=N(.67f,1.17f),height=N(.42f,.73f);
                    for(int j=0;j<24;j++)
                    {
                        float a=N(0,Mathf.PI*2),r=Mathf.Sqrt(N(0,1))*radius;
                        var p=center+new Vector3(Mathf.Cos(a)*r,height*(.56f+.44f*(1-r/radius))+N(-.09f,.11f),Mathf.Sin(a)*r);
                        shrub.Card(p,Quaternion.Euler(N(-55,52),N(0,360),N(-30,30)),N(.44f,.67f),N(.47f,.72f),PlantColor(j%4==0?"#9c873d":j%2==0?"#637c3d":"#496b39"),.65f);
                    }
                    for(int j=0;j<70;j++)
                    {
                        float a=N(0,Mathf.PI*2),r=N(0,radius*1.4f);
                        var p=center+new Vector3(Mathf.Cos(a)*r,N(.11f,.23f),Mathf.Sin(a)*r);
                        grass.Card(p,Quaternion.Euler(N(-86,-67),N(0,360),0),N(.08f,.14f),N(.26f,.46f),PlantColor(j%2==0?"#75863f":"#4c6933"),1);
                    }
                    if(patch%3==0)
                    for(int j=0;j<7;j++)
                    {
                        var p=center+new Vector3(N(-.45f,.45f),N(.24f,.42f),N(-.45f,.45f));
                        flower.Card(p,Quaternion.Euler(N(-20,30),N(0,360),0),.11f,.11f,PlantColor(j%2==0?"#dfc28c":"#c9ab77"),.7f);
                    }
                }
                for(int j=0;j<180;j++)
                {
                    var p=new Vector3(s*N(19.8f,32f),N(.014f,.022f),N(-30,78));
                    if(!Clear(p,.16f))continue;
                    leaves.Card(p,Quaternion.Euler(N(-4,4),N(0,360),N(-4,4)),N(.10f,.19f),N(.16f,.25f),PlantColor(j%3==0?"#a47931":"#b2953e"),0);
                }
            }
            AddGroveMesh(root,shrub,0);AddGroveMesh(root,grass,3);AddGroveMesh(root,leaves,2);AddGroveMesh(root,flower,4);
        }
        public void ReleaseGrove()
        {
            foreach(var mesh in groveMeshes)UnityEngine.Object.Destroy(mesh);
            groveMeshes.Clear();
        }
        void DisposeFoliage()
        {
            foreach(var material in foliageFinishes.Values)UnityEngine.Object.Destroy(material);
            foliageFinishes.Clear();
        }
    }
}
