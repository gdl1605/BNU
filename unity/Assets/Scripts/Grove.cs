using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly List<Mesh> groveMeshes=new List<Mesh>();
        sealed class GroveMesh
        {
            public readonly List<Vector3> v=new List<Vector3>();
            public readonly List<int> ix=new List<int>();
            public void Tri(Vector3 a,Vector3 b,Vector3 c,bool both=false)
            {
                int n=v.Count;v.Add(a);v.Add(b);v.Add(c);
                ix.Add(n);ix.Add(n+1);ix.Add(n+2);
                if(both){int m=v.Count;v.Add(c);v.Add(b);v.Add(a);ix.Add(m);ix.Add(m+1);ix.Add(m+2);}
            }
            public void Twig(Vector3 a,Vector3 b,float r,float end)
            {
                var rot=Quaternion.LookRotation((b-a).normalized);
                for(int j=0;j<7;j++)
                {
                    float u=j*Mathf.PI*2/7,w=(j+1)*Mathf.PI*2/7;
                    var x=rot*new Vector3(Mathf.Cos(u),Mathf.Sin(u),0);
                    var y=rot*new Vector3(Mathf.Cos(w),Mathf.Sin(w),0);
                    Tri(a+x*r,a+y*r,b+y*end);Tri(a+x*r,b+y*end,b+x*end);
                }
            }
            public void Leaf(Vector3 p,Quaternion q,float len,float width)
            {
                Vector3 P(float x,float y,float z)=>p+q*new Vector3(x,y,z);
                var stem=P(0,0,-len*.48f);var tip=P(0,.025f,len*.52f);
                var ridge=P(0,.035f,0);
                var left=P(-width*.55f,-.008f,-len*.05f);
                var right=P(width*.55f,-.008f,-len*.05f);
                var lobeL=P(-width*.35f,.006f,len*.26f);
                var lobeR=P(width*.35f,.006f,len*.26f);
                Tri(stem,left,ridge,true);Tri(left,lobeL,ridge,true);Tri(lobeL,tip,ridge,true);
                Tri(stem,ridge,right,true);Tri(right,ridge,lobeR,true);Tri(lobeR,ridge,tip,true);
            }
        }

        void Grove(Transform t,Solid o,int seed)
        {
            var random=new System.Random(seed*439+71);
            float Next(float a,float b)=>a+(float)random.NextDouble()*(b-a);
            var bark=new GroveMesh();var leaves=new[]{new GroveMesh(),new GroveMesh(),new GroveMesh()};
            float baseY=-o.h*.5f;
            var root=new Vector3(0,baseY,0);
            var bend=new Vector3(Next(-.24f,.24f),baseY+3.7f,Next(-.17f,.17f));
            var top=bend+new Vector3(.13f,2.7f,.06f);
            bark.Twig(root,bend,o.w*.47f,.12f);bark.Twig(bend,top,.12f,.027f);
            for(int i=0;i<8;i++)
            {
                float angle=i*Mathf.PI*.25f;
                var v=new Vector3(Mathf.Cos(angle),0,Mathf.Sin(angle));
                bark.Twig(root+v*.52f+Vector3.up*.025f,root+Vector3.up*.8f,.07f,.11f);
            }
            // Open, branching crowns retain individual leaves and visible gaps.
            for(int branch=0;branch<13;branch++)
            {
                float angle=branch*2.39996f+seed*.71f;
                var dir=new Vector3(Mathf.Cos(angle),0,Mathf.Sin(angle));
                float height=baseY+3.4f+branch*.23f;
                var start=new Vector3(bend.x*.7f,height,bend.z*.7f);
                var middle=start+dir*Next(.7f,1.25f)+Vector3.up*Next(.4f,.7f);
                var end=middle+dir*Next(.6f,1.12f)+Vector3.up*Next(.25f,.8f);
                bark.Twig(start,middle,.08f-branch*.0028f,.035f);
                bark.Twig(middle,end,.035f,.012f);
                for(int twig=0;twig<4;twig++)
                {
                    float side=(twig%2==0?1:-1);
                    var sideways=new Vector3(-dir.z,0,dir.x)*side;
                    var from=Vector3.Lerp(middle,end,.18f+twig*.2f);
                    var tip=from+sideways*Next(.36f,.77f)+dir*Next(.1f,.4f)+Vector3.up*Next(.15f,.5f);
                    bark.Twig(from,tip,.017f,.004f);
                    for(int leaf=0;leaf<16;leaf++)
                    {
                        var pos=Vector3.Lerp(from,tip,Next(.15f,1.12f));
                        pos+=new Vector3(Next(-.43f,.43f),Next(-.25f,.31f),Next(-.43f,.43f));
                        float size=Next(.18f,.37f);
                        var turn=Quaternion.Euler(Next(-28,48),Next(0,360),Next(-35,35));
                        leaves[random.Next(3)].Leaf(pos,turn,size,size*Next(.43f,.73f));
                    }
                }
            }
            AddGroveMesh(t,bark,"#50453a",0);
            string[] colors=seed%4==0?new[]{"#ad7438","#c4934b","#817244"}:new[]{"#3e6250","#667e4e","#81915e"};
            for(int i=0;i<3;i++) AddGroveMesh(t,leaves[i],colors[i],5);
            var grass=new GroveMesh();
            for(int i=0;i<34;i++)
            {
                float a=Next(0,Mathf.PI*2),r=Next(.22f,.84f);
                var p=root+new Vector3(Mathf.Cos(a)*r,.012f,Mathf.Sin(a)*r);
                grass.Leaf(p,Quaternion.Euler(Next(-80,-45),Next(0,360),0),Next(.17f,.34f),.035f);
            }
            AddGroveMesh(t,grass,"#56664a",5);
        }

        void AddGroveMesh(Transform parent,GroveMesh data,string tint,int mode)
        {
            var mesh=new Mesh {name="Jingshi grove",indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
            mesh.SetVertices(data.v);mesh.SetTriangles(data.ix,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            groveMeshes.Add(mesh);
            var go=new GameObject("枝叶");go.transform.SetParent(parent,false);
            go.AddComponent<MeshFilter>().sharedMesh=mesh;
            go.AddComponent<MeshRenderer>().sharedMaterial=Surface(tint,true,mode);
        }
        public void ReleaseGrove()
        {
            foreach(var mesh in groveMeshes) Object.Destroy(mesh);
            groveMeshes.Clear();
        }
    }
}
