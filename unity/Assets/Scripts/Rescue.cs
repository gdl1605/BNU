using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Transform rescueRoot, parachute, dropBody, suspendedCase;
        Mesh chuteMesh, smokeQuad;
        Material smokeMaterial;
        readonly List<Renderer[]> exitProgress=new List<Renderer[]>();
        readonly List<Transform> exitLocators=new List<Transform>();
        readonly List<Marker> rescueExits=new List<Marker>();
        readonly List<Transform> smokePuffs=new List<Transform>();
        readonly MaterialPropertyBlock smokeProperties=new MaterialPropertyBlock();
        float rescueClock;

        void RescueStrut(Transform t,Vector3 a,Vector3 b,float width,string tint,bool glow=false)
        {
            var p=Part(t,(a+b)*.5f,new Vector3(width,width,(b-a).magnitude),tint,glow).transform;
            p.localRotation=Quaternion.LookRotation(b-a);
        }

        void BuildRescue(FieldData map,Rules rules,Transform root)
        {
            rescueRoot=Group(root,"回收与空投");
            foreach(var e in map.exits)
            {
                rescueExits.Add(e);
                var zone=Group(rescueRoot,"撤离 "+e.id);
                zone.localPosition=e.position;
                var fixedParts=Group(zone,"地面灯带");
                int count=48;
                for(int i=0;i<count;i++)
                {
                    var q=Quaternion.Euler(0,i*360f/count,0);
                    var p=q*Vector3.forward*rules.exitRadius;
                    Part(fixedParts,p+Vector3.up*.017f,new Vector3(.36f,.022f,.105f),i%4==0?"#bbf2dc":"#3da58a",true)
                        .transform.localRotation=q;
                    if(i%6==0)
                    {
                        Part(fixedParts,p+Vector3.up*.070f,new Vector3(.30f,.12f,.29f),"#202b30").transform.localRotation=q;
                        Part(fixedParts,p+Vector3.up*.135f,new Vector3(.22f,.018f,.17f),Mint,true).transform.localRotation=q;
                        Part(fixedParts,p+q*Vector3.forward*.21f+Vector3.up*.11f,new Vector3(.09f,.22f,.08f),"#37484a").transform.localRotation=q;
                    }
                }
                // Floating locator stays above head height, with zero pole through the play area.
                Ring(fixedParts,Vector3.up*9,.89f,Mint,16,.08f);
                Ring(fixedParts,Vector3.up*9.09f,.66f,"#152f2c",16,.10f);
                for(int s=-1;s<=1;s+=2)
                {
                    RescueStrut(fixedParts,new Vector3(s*.20f,9.04f,-.07f),new Vector3(0,9.34f,-.07f),.066f,"#bdffe9",true);
                    RescueStrut(fixedParts,new Vector3(s*.20f,9.04f,.07f),new Vector3(0,9.34f,.07f),.066f,"#bdffe9",true);
                }
                Bake(fixedParts);
                var fill=new Renderer[32];
                for(int i=0;i<fill.Length;i++)
                {
                    var q=Quaternion.Euler(0,i*360f/fill.Length,0);
                    var p=q*Vector3.forward*(rules.exitRadius-.24f);
                    var go=Part(zone,p+Vector3.up*.030f,new Vector3(.40f,.018f,.08f),"#24443f",true);
                    go.transform.localRotation=q;
                    fill[i]=go.GetComponent<Renderer>();
                }
                exitProgress.Add(fill);
                var locator=Group(zone,"呼吸定位灯");
                locator.localPosition=Vector3.up*9;
                for(int s=-1;s<=1;s+=2)
                    Part(locator,new Vector3(s*.88f,.05f,0),new Vector3(.16f,.07f,.18f),"#c9ffec",true);
                exitLocators.Add(locator);
            }
            dropBody=Group(rescueRoot,"降落补给");
            parachute=Group(dropBody,"充气翼伞");
            BuildCanopy(parachute);
            var cords=Group(parachute,"吊索与龙骨");
            for(int side=-1;side<=1;side+=2)
                for(int j=0;j<7;j++)
                {
                    float x=-3.09f+j*1.03f;
                    float y=CanopyPoint(x,side*1.46f).y;
                    RescueStrut(cords,new Vector3(x,y,side*1.46f),new Vector3(side*.50f,1.16f,side*.37f),.014f,"#8b9a9c");
                }
            Bake(cords);
            suspendedCase=Group(dropBody,"悬吊箱体");
            var box=Group(suspendedCase,"补给箱");
            Part(box,Vector3.up*.52f,new Vector3(1.63f,.98f,1.06f),"#384541",false,PrimitiveType.Cube,4);
            Part(box,Vector3.up*1.03f,new Vector3(1.71f,.10f,1.14f),"#8d9b94",false,PrimitiveType.Cube,4);
            for(int s=-1;s<=1;s+=2)
            {
                Part(box,new Vector3(s*.57f,.54f,0),new Vector3(.15f,1.04f,1.13f),"#ad652f",false,PrimitiveType.Cube,4);
                Part(box,new Vector3(s*.57f,.68f,-.58f),new Vector3(.23f,.27f,.04f),"#bac4b5");
                Part(box,new Vector3(s*.57f,.68f,-.61f),new Vector3(.12f,.14f,.025f),"#273330");
                RescueStrut(box,new Vector3(s*.64f,1.1f,-.35f),new Vector3(s*.20f,1.47f,0),.031f,"#98a8a3");
                RescueStrut(box,new Vector3(s*.64f,1.1f,.35f),new Vector3(s*.20f,1.47f,0),.031f,"#98a8a3");
            }
            Part(box,new Vector3(0,.59f,-.56f),new Vector3(.67f,.39f,.03f),"#1d2e2d");
            Part(box,new Vector3(0,.59f,-.581f),new Vector3(.39f,.08f,.02f),"#ffb458",true);
            Part(box,new Vector3(0,.59f,-.591f),new Vector3(.08f,.27f,.02f),"#ffb458",true);
            Bake(box);
            BuildSmoke();
            dropBody.gameObject.SetActive(false);
        }

        Vector3 CanopyPoint(float x,float z)
        {
            float cell=Mathf.Sin((x+3.24f)/.54f*Mathf.PI);
            float crown=1-Mathf.Pow(x/3.24f,2);
            float front=1-Mathf.Pow(z/1.66f,2);
            return new Vector3(x,5.39f+crown*.91f+front*.35f+Mathf.Abs(cell)*.065f,z);
        }

        void BuildCanopy(Transform root)
        {
            var v=new List<Vector3>(); var uv=new List<Vector2>(); var white=new List<int>(); var orange=new List<int>();
            int cells=12, cross=4, longitudinal=10;
            for(int c=0;c<cells;c++)
            {
                var indices=c%3==0?orange:white;
                for(int ix=0;ix<cross;ix++)
                    for(int iz=0;iz<longitudinal;iz++)
                    {
                        float x0=-3.24f+(c+ix/(float)cross)*.54f, x1=x0+.54f/cross;
                        float z0=-1.66f+iz*3.32f/longitudinal,z1=z0+3.32f/longitudinal;
                        int n=v.Count;
                        v.Add(CanopyPoint(x0,z0));v.Add(CanopyPoint(x1,z0));v.Add(CanopyPoint(x1,z1));v.Add(CanopyPoint(x0,z1));
                        uv.Add(new Vector2(ix/(float)cross,iz/(float)longitudinal));uv.Add(new Vector2((ix+1f)/cross,iz/(float)longitudinal));
                        uv.Add(new Vector2((ix+1f)/cross,(iz+1f)/longitudinal));uv.Add(new Vector2(ix/(float)cross,(iz+1f)/longitudinal));
                        indices.Add(n);indices.Add(n+2);indices.Add(n+1);indices.Add(n);indices.Add(n+3);indices.Add(n+2);
                        for(int b=0;b<4;b++) {v.Add(v[n+b]);uv.Add(uv[n+b]);}
                        indices.Add(n+4);indices.Add(n+5);indices.Add(n+6);indices.Add(n+4);indices.Add(n+6);indices.Add(n+7);
                    }
            }
            chuteMesh=new Mesh {name="十二气室充气翼伞"};
            chuteMesh.SetVertices(v);chuteMesh.SetUVs(0,uv);chuteMesh.subMeshCount=2;
            chuteMesh.SetTriangles(white,0);chuteMesh.SetTriangles(orange,1);chuteMesh.RecalculateNormals();chuteMesh.RecalculateBounds();
            var obj=Group(root,"伞面").gameObject;
            obj.AddComponent<MeshFilter>().sharedMesh=chuteMesh;
            obj.AddComponent<MeshRenderer>().sharedMaterials=new[]{Surface("#d9d3ba",true),Surface("#b65c32",true)};
            var seams=Group(root,"缝合筋条");
            for(int c=0;c<=12;c++)
            {
                float x=-3.24f+c*.54f;
                for(int k=0;k<10;k++)
                {
                    float a=-1.66f+k*.332f,b=a+.332f;
                    RescueStrut(seams,CanopyPoint(x,a)+Vector3.up*.01f,CanopyPoint(x,b)+Vector3.up*.01f,.013f,"#8e8874");
                }
            }
            // Leading edge inflated cell mouths and tensioned trailing border.
            for(int c=0;c<12;c++)
            {
                float x=-2.97f+c*.54f;
                var p=CanopyPoint(x,-1.66f);
                Part(seams,p+new Vector3(0,-.063f,.026f),new Vector3(.446f,.09f,.034f),"#514e46");
            }
            Bake(seams);
        }

        void BuildSmoke()
        {
            smokeQuad=new Mesh {name="柔光烟片"};
            smokeQuad.vertices=new[]{new Vector3(-.5f,-.5f,0),new Vector3(.5f,-.5f,0),new Vector3(.5f,.5f,0),new Vector3(-.5f,.5f,0)};
            smokeQuad.uv=new[]{Vector2.zero,Vector2.right,Vector2.one,Vector2.up};smokeQuad.triangles=new[]{0,1,2,0,2,3};
            smokeMaterial=new Material(Resources.Load<Shader>("Beacon"));
            for(int i=0;i<12;i++)
            {
                var go=Group(rescueRoot,"补给烟 "+i).gameObject;
                go.AddComponent<MeshFilter>().sharedMesh=smokeQuad;
                var renderer=go.AddComponent<MeshRenderer>(); renderer.sharedMaterial=smokeMaterial;
                renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                renderer.receiveShadows=false;go.SetActive(false);smokePuffs.Add(go.transform);
            }
        }

        void RescueFrame(Round r,float dt)
        {
            rescueClock+=dt;
            for(int e=0;e<exitProgress.Count;e++)
            {
                bool active=r.Zone!=null && r.Zone.id==rescueExits[e].id && r.Bag.Count>0;
                float amount=active?Mathf.Clamp01(r.Progress):0;
                var lamps=exitProgress[e];
                for(int i=0;i<lamps.Length;i++)
                    lamps[i].sharedMaterial=Surface(i<amount*lamps.Length?"#d0ffdf":active?"#66d7a2":"#24443f",false);
                exitLocators[e].localRotation=Quaternion.Euler(0,rescueClock*19,0);
                exitLocators[e].localScale=Vector3.one*(1+.04f*Mathf.Sin(rescueClock*2.4f));
            }
            bool announced=r.DropAnnounced && r.DropIn> -2.4f;
            if(dropBody.gameObject.activeSelf!=announced)dropBody.gameObject.SetActive(announced);
            if(announced)
            {
                float height=Mathf.Max(0,r.DropIn*1.7f);
                dropBody.localPosition=r.DropPoint+Vector3.up*height;
                float sway=Mathf.Clamp01(r.DropIn/3f);
                dropBody.localRotation=Quaternion.Euler(Mathf.Sin(rescueClock*1.1f)*2*sway,Mathf.Sin(rescueClock*.37f)*5,Mathf.Sin(rescueClock*.79f)*3*sway);
                bool flying=r.DropIn>0;
                suspendedCase.gameObject.SetActive(flying);
                // After landing the canopy folds up and drifts clear above the player's eyes.
                float released=Mathf.Clamp01(-r.DropIn/2.4f);
                float fold=Mathf.SmoothStep(0,1,released);
                parachute.localPosition=new Vector3(-5*fold,4.7f*fold,2*fold);
                parachute.localScale=new Vector3(1-.985f*fold,1-.92f*fold,1-.96f*fold);
                parachute.localRotation=Quaternion.Euler(fold*12,fold*24,-fold*16);
            }
            float near=Mathf.SmoothStep(0,1,(Vector3.Distance(r.DropPoint,r.Eye)-1.8f)/4f);
            bool smoke=r.DropAvailable && r.DropCache!=null && near>.01f;
            for(int i=0;i<smokePuffs.Count;i++)
            {
                var puff=smokePuffs[i];puff.gameObject.SetActive(smoke);
                if(!smoke)continue;
                float phase=Mathf.Repeat(rescueClock*.19f+i/(float)smokePuffs.Count,1);
                float size=.66f+phase*2.55f;
                puff.localPosition=r.DropPoint+new Vector3(Mathf.Sin(phase*8+i)*phase*.7f+phase*1.2f,.42f+phase*5.3f,Mathf.Cos(phase*7+i)*phase*.55f);
                puff.rotation=camera.transform.rotation*Quaternion.Euler(0,0,i*51+rescueClock*6);
                puff.localScale=Vector3.one*size;
                smokeProperties.SetColor("_Color",new Color(.96f,.43f,.12f,.32f*near*Mathf.Sin(phase*Mathf.PI)));
                smokeProperties.SetFloat("_Seed",i*3.73f);
                puff.GetComponent<Renderer>().SetPropertyBlock(smokeProperties);
            }
        }

        void DisposeRescue()
        {
            if(rescueRoot) Object.Destroy(rescueRoot.gameObject);
            if(chuteMesh)Object.Destroy(chuteMesh);
            if(smokeQuad)Object.Destroy(smokeQuad);
            if(smokeMaterial)Object.Destroy(smokeMaterial);
        }
    }
}
