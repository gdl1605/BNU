using UnityEngine;
using UnityEngine.Rendering;
using System.Collections.Generic;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Material shuttleGlassMaterial;
        readonly List<Mesh> shuttleGlassMeshes=new List<Mesh>();

        void ShuttleGlass(Transform root)
        {
            if(!shuttleGlassMaterial)shuttleGlassMaterial=new Material(Resources.Load<Shader>("ShuttleGlass"));
            var vertices=new List<Vector3>();var uv=new List<Vector2>();var indices=new List<int>();
            void Quad(Vector3 a,Vector3 b,Vector3 c,Vector3 d,float width,float height)
            {
                int v=vertices.Count;
                vertices.Add(a);vertices.Add(b);vertices.Add(c);vertices.Add(d);
                uv.Add(Vector2.zero);uv.Add(new Vector2(width,0));uv.Add(new Vector2(width,height));uv.Add(new Vector2(0,height));
                indices.Add(v);indices.Add(v+1);indices.Add(v+2);indices.Add(v);indices.Add(v+2);indices.Add(v+3);
            }
            // Shallow facets give the panoramic front screen a restrained wraparound highlight.
            for(int panel=0;panel<4;panel++)
            {
                float left=-1.01f+panel*.505f,right=left+.505f;
                float zLeft=4.125f-.028f*Mathf.Pow(Mathf.Abs(left)/1.01f,2);
                float zRight=4.125f-.028f*Mathf.Pow(Mathf.Abs(right)/1.01f,2);
                Quad(new Vector3(left,1.15f,zLeft),new Vector3(right,1.15f,zRight),
                    new Vector3(right*.9703f,2.70f,zRight-.008f),new Vector3(left*.9703f,2.70f,zLeft-.008f),.505f,1.55f);
            }
            Quad(new Vector3(.98f,1.55f,-4.125f),new Vector3(-.98f,1.55f,-4.125f),
                new Vector3(-.98f,2.60f,-4.125f),new Vector3(.98f,2.60f,-4.125f),1.96f,1.05f);
            for(int side=-1;side<=1;side+=2)
            {
                float x=side*1.162f;
                if(side>0)
                    Quad(new Vector3(x,1.42f,-3.86f),new Vector3(x,1.42f,2.30f),
                        new Vector3(x,2.68f,2.30f),new Vector3(x,2.68f,-3.86f),6.16f,1.26f);
                else
                    Quad(new Vector3(x,1.42f,2.30f),new Vector3(x,1.42f,-3.86f),
                        new Vector3(x,2.68f,-3.86f),new Vector3(x,2.68f,2.30f),6.16f,1.26f);
            }
            // The driver's independent port window matches the left cab aperture.
            Quad(new Vector3(-1.162f,1.42f,3.78f),new Vector3(-1.162f,1.42f,2.48f),
                new Vector3(-1.162f,2.68f,2.48f),new Vector3(-1.162f,2.68f,3.78f),1.30f,1.26f);
            var mesh=new Mesh {name="末班校车 · 全景车窗"};
            mesh.SetVertices(vertices);mesh.SetUVs(0,uv);mesh.SetTriangles(indices,0);
            mesh.RecalculateNormals();mesh.RecalculateBounds();shuttleGlassMeshes.Add(mesh);
            var obj=new GameObject("晨光雨痕玻璃");obj.transform.SetParent(root,false);
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            var renderer=obj.AddComponent<MeshRenderer>();renderer.sharedMaterial=shuttleGlassMaterial;
            renderer.shadowCastingMode=ShadowCastingMode.Off;renderer.receiveShadows=false;
            renderer.lightProbeUsage=LightProbeUsage.Off;renderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void DisposeShuttleGlass()
        {
            foreach(var mesh in shuttleGlassMeshes)if(mesh)Object.Destroy(mesh);
            shuttleGlassMeshes.Clear();
            if(shuttleGlassMaterial)Object.Destroy(shuttleGlassMaterial);
        }
    }
}
