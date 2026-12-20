using UnityEngine;
using UnityEngine.Rendering;
using System.Collections.Generic;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        GameObject shuttleLightObject;
        Material shuttleLightMaterial;
        Mesh shuttleLightMesh;
        float shuttleLampPower=.35f,shuttleLampReady,shuttleLampClock;

        void BuildShuttleLights(Transform root)
        {
            var vertices=new List<Vector3>();var uv=new List<Vector2>();var kinds=new List<Vector2>();
            var colors=new List<Color>();var indices=new List<int>();
            void Quad(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int kind,Color color)
            {
                int v=vertices.Count;vertices.Add(a);vertices.Add(b);vertices.Add(c);vertices.Add(d);
                uv.Add(Vector2.zero);uv.Add(Vector2.right);uv.Add(Vector2.one);uv.Add(Vector2.up);
                for(int i=0;i<4;i++){kinds.Add(new Vector2(kind,0));colors.Add(color);}
                indices.Add(v);indices.Add(v+1);indices.Add(v+2);indices.Add(v);indices.Add(v+2);indices.Add(v+3);
            }
            void FrontPatch(Vector3 p,float w,float h,int kind,Color c)
            {Quad(p+new Vector3(-w,-h,0),p+new Vector3(w,-h,0),p+new Vector3(w,h,0),p+new Vector3(-w,h,0),kind,c);}
            var white=new Color(.96f,1f,.92f,.30f);
            var amber=new Color(1,.68f,.18f,.74f);
            var mint=new Color(.33f,.78f,.66f,.23f);
            for(int side=-1;side<=1;side+=2)
            {
                float x=side*.831f;
                for(int lamp=0;lamp<2;lamp++)
                {
                    float lx=x+side*(-.102f+lamp*.184f);
                    FrontPatch(new Vector3(lx,.893f,4.274f),.12f,.12f,0,white);
                }
                FrontPatch(new Vector3(side*1.039f,1.014f,4.214f),.073f,.027f,1,amber);
                FrontPatch(new Vector3(side*.992f,.96f,-4.243f),.09f,.055f,1,amber);
                FrontPatch(new Vector3(side*.91f,.452f,4.218f),.098f,.041f,0,new Color(.84f,.89f,.77f,.18f));
                // A broad, low-opacity pool falls onto the wet pavement ahead of each projector.
                float start=4.44f,end=8.45f;
                Quad(new Vector3(x-.19f,.037f,start),new Vector3(x+.19f,.037f,start),
                    new Vector3(x+1.05f,.037f,end),new Vector3(x-1.05f,.037f,end),2,new Color(.71f,.79f,.66f,.105f));
                // These two crossed sheets suggest humid air only close to the actual lamp cone.
                Quad(new Vector3(x-.035f,.89f,4.29f),new Vector3(x+.035f,.89f,4.29f),
                    new Vector3(x+.48f,.11f,7.6f),new Vector3(x-.48f,.11f,7.6f),3,new Color(.78f,.84f,.74f,.035f));
                Quad(new Vector3(x,.86f,4.29f),new Vector3(x,.92f,4.29f),
                    new Vector3(x,.30f,7.2f),new Vector3(x,.025f,7.2f),3,new Color(.78f,.84f,.74f,.025f));
                // The mirror repeater is on the outside face, at the same position as ShuttleCab.
                float mx=side*1.512f;
                Quad(new Vector3(mx,2.235f,4.0f),new Vector3(mx,2.235f,4.068f),
                    new Vector3(mx,2.305f,4.068f),new Vector3(mx,2.305f,4.0f),1,amber);
            }
            // Boarding illumination is confined to the right-hand front passenger door.
            Quad(new Vector3(1.20f,.041f,2.50f),new Vector3(2.54f,.041f,2.50f),
                new Vector3(2.54f,.041f,3.68f),new Vector3(1.20f,.041f,3.68f),4,mint);
            for(int i=0;i<3;i++)
            {
                float x=1.32f+i*.32f;
                Quad(new Vector3(x,.046f,2.94f),new Vector3(x+.045f,.046f,2.94f),
                    new Vector3(x+.045f,.046f,3.30f),new Vector3(x,.046f,3.30f),5,new Color(.34f,.89f,.73f,.33f));
            }
            Quad(new Vector3(1.196f,2.62f,2.52f),new Vector3(1.196f,2.62f,3.66f),
                new Vector3(1.196f,2.68f,3.66f),new Vector3(1.196f,2.68f,2.52f),5,new Color(.41f,.88f,.75f,.32f));
            shuttleLightMesh=new Mesh {name="末班校车 · 雨晨班次灯"};
            shuttleLightMesh.SetVertices(vertices);shuttleLightMesh.SetUVs(0,uv);shuttleLightMesh.SetUVs(1,kinds);
            shuttleLightMesh.SetColors(colors);shuttleLightMesh.SetTriangles(indices,0);shuttleLightMesh.RecalculateBounds();
            shuttleLightMesh.UploadMeshData(true);
            shuttleLightMaterial=new Material(Resources.Load<Shader>("ShuttleLights"));
            shuttleLightMaterial.SetFloat("_Power",shuttleLampPower);
            shuttleLightObject=new GameObject("前灯与班次指示");shuttleLightObject.transform.SetParent(root,false);
            shuttleLightObject.AddComponent<MeshFilter>().sharedMesh=shuttleLightMesh;
            var renderer=shuttleLightObject.AddComponent<MeshRenderer>();renderer.sharedMaterial=shuttleLightMaterial;
            renderer.shadowCastingMode=ShadowCastingMode.Off;renderer.receiveShadows=false;
            renderer.lightProbeUsage=LightProbeUsage.Off;renderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void ShuttleLights(float dt,bool charging,bool ready)
        {
            if(!shuttleLightMaterial)return;
            shuttleLampClock+=dt;
            shuttleLampPower=Mathf.MoveTowards(shuttleLampPower,charging||ready?1:.35f,dt*1.5f);
            shuttleLampReady=Mathf.MoveTowards(shuttleLampReady,ready?1:0,dt*2.2f);
            shuttleLightMaterial.SetFloat("_Power",shuttleLampPower);
            shuttleLightMaterial.SetFloat("_Ready",shuttleLampReady);
            shuttleLightMaterial.SetFloat("_Charging",charging?1:0);
            shuttleLightMaterial.SetFloat("_Clock",shuttleLampClock);
        }

        void DisposeShuttleLights()
        {
            if(shuttleLightObject)Object.Destroy(shuttleLightObject);
            if(shuttleLightMesh)Object.Destroy(shuttleLightMesh);
            if(shuttleLightMaterial)Object.Destroy(shuttleLightMaterial);
        }
    }
}
