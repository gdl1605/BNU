using UnityEngine;
using System.Collections.Generic;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        static Texture2D skyImage;
        GameObject weather;
        readonly List<Mesh> rainGeometry=new List<Mesh>();
        readonly List<Material> rainSurfaces=new List<Material>();

        void CreateWeather(Transform root)
        {
            weather=new GameObject("雨幕与水花");
            weather.transform.SetParent(root,false);
            var shader=Resources.Load<Shader>("Rain");
            if(!skyImage)
            {
                var file=Resources.Load<TextAsset>("RainSky");
                skyImage=new Texture2D(2,2,TextureFormat.RGB24,true){name="晨光云海",wrapMode=TextureWrapMode.Repeat,filterMode=FilterMode.Trilinear};
                skyImage.LoadImage(file.bytes,true);
                Resources.UnloadAsset(file);
            }
            dusk.SetTexture("_CloudMap",skyImage);dusk.SetFloat("_HasCloudMap",1);
            var random=new System.Random(7919);
            for(int layer=0;layer<2;layer++)
            {
                int count=layer==0?580:104;
                var vertices=new Vector3[count*4];
                var uv=new Vector2[count*4];
                var seeds=new Vector2[count*4];
                var indices=new int[count*6];
                float span=layer==0?38:24;
                for(int n=0;n<count;n++)
                {
                    var center=new Vector3((float)random.NextDouble()*span,0,(float)random.NextDouble()*span);
                    var seed=new Vector2((float)random.NextDouble(),(float)random.NextDouble());
                    for(int k=0;k<4;k++)
                    {
                        int j=n*4+k;
                        vertices[j]=center;
                        uv[j]=new Vector2(k==1||k==2?1:0,k>=2?1:0);
                        seeds[j]=seed;
                    }
                    int at=n*6,v=n*4;
                    indices[at]=v;indices[at+1]=v+1;indices[at+2]=v+2;
                    indices[at+3]=v;indices[at+4]=v+2;indices[at+5]=v+3;
                }
                var mesh=new Mesh {name=layer==0?"清晨细雨":"铺装水纹"};
                mesh.vertices=vertices;mesh.uv=uv;mesh.uv2=seeds;mesh.triangles=indices;
                mesh.bounds=new Bounds(Vector3.zero,new Vector3(10000,10000,10000));
                rainGeometry.Add(mesh);
                var material=new Material(shader);
                material.SetFloat("_Kind",layer);
                rainSurfaces.Add(material);
                var obj=new GameObject(layer==0?"细雨":"铺装水纹");
                obj.transform.SetParent(weather.transform,false);
                obj.AddComponent<MeshFilter>().sharedMesh=mesh;
                var renderer=obj.AddComponent<MeshRenderer>();renderer.sharedMaterial=material;
                renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                renderer.receiveShadows=false;
                renderer.lightProbeUsage=UnityEngine.Rendering.LightProbeUsage.Off;
                renderer.reflectionProbeUsage=UnityEngine.Rendering.ReflectionProbeUsage.Off;
            }
        }

        void WeatherFrame(Round r,float dt)
        {
            var center=new Vector4(r.Eye.x,r.Eye.y,r.Eye.z,1);
            foreach(var surface in rainSurfaces) surface.SetVector("_Center",center);
        }

        void DisposeWeather()
        {
            if(weather) Object.Destroy(weather);
            foreach(var geometry in rainGeometry) Object.Destroy(geometry);
            foreach(var material in rainSurfaces) Object.Destroy(material);
            rainGeometry.Clear();rainSurfaces.Clear();
        }
    }
}
