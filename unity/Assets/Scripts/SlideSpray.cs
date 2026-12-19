using UnityEngine;
using UnityEngine.Rendering;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const int SlideSprayCapacity=160;
        struct SlideDrop
        {
            public Vector3 position,velocity,heading;
            public float remaining,duration,size,spin;
            public int kind;
        }
        readonly SlideDrop[] slideDrops=new SlideDrop[SlideSprayCapacity];
        readonly Vector3[] slideSprayVertices=new Vector3[SlideSprayCapacity*4];
        readonly Color32[] slideSprayColors=new Color32[SlideSprayCapacity*4];
        readonly Vector2[] slideSprayUV=new Vector2[SlideSprayCapacity*4];
        readonly Vector2[] slideSprayKinds=new Vector2[SlideSprayCapacity*4];
        Mesh slideSprayMesh;
        Material slideSprayMaterial;
        GameObject slideSprayObject;
        MeshRenderer slideSprayRenderer;
        int slideSprayNext;
        uint sprayRandom=126337;
        bool sprayWasSliding;
        float sprayClock,trailClock;

        float SprayRandom()
        {
            sprayRandom^=sprayRandom<<13;sprayRandom^=sprayRandom>>17;sprayRandom^=sprayRandom<<5;
            return (sprayRandom&65535)/65535f;
        }

        void BuildSlideSpray(Transform root)
        {
            slideSprayObject=new GameObject("滑铲 · 双侧水花与水迹");
            slideSprayObject.transform.SetParent(root,false);
            slideSprayMesh=new Mesh {name="滑铲水花合批"};slideSprayMesh.MarkDynamic();
            var triangles=new int[SlideSprayCapacity*6];
            for(int i=0;i<SlideSprayCapacity;i++)
            {
                int v=i*4,t=i*6;
                slideSprayUV[v]=Vector2.zero;slideSprayUV[v+1]=Vector2.right;
                slideSprayUV[v+2]=Vector2.one;slideSprayUV[v+3]=Vector2.up;
                triangles[t]=v;triangles[t+1]=v+1;triangles[t+2]=v+2;
                triangles[t+3]=v;triangles[t+4]=v+2;triangles[t+5]=v+3;
            }
            slideSprayMesh.vertices=slideSprayVertices;slideSprayMesh.uv=slideSprayUV;
            slideSprayMesh.uv2=slideSprayKinds;slideSprayMesh.colors32=slideSprayColors;
            slideSprayMesh.triangles=triangles;
            slideSprayMesh.bounds=new Bounds(Vector3.up*2,new Vector3(180,20,240));
            slideSprayMaterial=new Material(Resources.Load<Shader>("SlideSpray"));
            slideSprayObject.AddComponent<MeshFilter>().sharedMesh=slideSprayMesh;
            slideSprayRenderer=slideSprayObject.AddComponent<MeshRenderer>();
            slideSprayRenderer.sharedMaterial=slideSprayMaterial;
            slideSprayRenderer.shadowCastingMode=ShadowCastingMode.Off;slideSprayRenderer.receiveShadows=false;
            slideSprayRenderer.lightProbeUsage=LightProbeUsage.Off;
            slideSprayRenderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void AddSlideDrop(Vector3 position,Vector3 velocity,Vector3 direction,int kind,float size,float duration)
        {
            int index=slideSprayNext++%SlideSprayCapacity;
            slideDrops[index]=new SlideDrop {position=position,velocity=velocity,heading=direction,kind=kind,
                size=size,duration=duration,remaining=duration,spin=SprayRandom()*6.283185f};
        }

        void SlideSprayFrame(Round r,float dt)
        {
            if(!slideSprayMesh)return;
            bool allowed=!r.InArchive && !r.OnContainer;
            slideSprayRenderer.enabled=allowed;
            Vector3 heading=r.SlideDir;heading.y=0;
            if(heading.sqrMagnitude<.01f)heading=camera.transform.forward;
            heading.y=0;heading.Normalize();
            var side=Vector3.Cross(Vector3.up,heading);
            var feet=new Vector3(r.Eye.x,.045f,r.Eye.z);
            if(r.Sliding && allowed)
            {
                if(!sprayWasSliding){sprayClock=.09f;trailClock=.09f;}
                sprayClock+=dt;trailClock+=dt;
                int bursts=0;
                while(sprayClock>.025f && bursts++<5)
                {
                    sprayClock-=.025f;
                    for(int s=-1;s<=1;s+=2)
                    {
                        float force=.72f+.28f*(1-r.SlidePhase);
                        var at=feet+side*(s*(.25f+SprayRandom()*.11f))+heading*(.92f+SprayRandom()*.26f);
                        var speed=side*(s*(1.2f+SprayRandom()*1.7f))*force+heading*(4.6f+SprayRandom()*.8f);
                        speed.y=.48f+SprayRandom()*.65f;
                        AddSlideDrop(at,speed,heading,SprayRandom()<.18f?1:0,.011f+SprayRandom()*.020f,.23f+SprayRandom()*.18f);
                    }
                }
                if(trailClock>.075f)
                {
                    trailClock=0;
                    AddSlideDrop(feet-heading*.38f,Vector3.zero,heading,2,.20f+SprayRandom()*.08f,.85f+SprayRandom()*.32f);
                }
            }
            else {sprayClock=0;trailClock=0;}
            sprayWasSliding=r.Sliding&&allowed;
            var right=camera.transform.right;var up=camera.transform.up;
            for(int i=0;i<SlideSprayCapacity;i++)
            {
                var drop=slideDrops[i];drop.remaining-=Mathf.Min(dt,.08f);
                int v=i*4;
                if(drop.remaining<=0)
                {
                    for(int k=0;k<4;k++){slideSprayVertices[v+k]=Vector3.zero;slideSprayColors[v+k]=new Color32(0,0,0,0);}
                    slideDrops[i]=drop;continue;
                }
                float age=1-drop.remaining/drop.duration;
                Vector3 x,y;
                if(drop.kind==2)
                {
                    x=Vector3.Cross(Vector3.up,drop.heading)*drop.size;
                    y=drop.heading*(.31f+drop.size*.30f);
                }
                else
                {
                    drop.velocity.y-=dt*5.8f;drop.position+=drop.velocity*dt;
                    if(drop.position.y<.026f){drop.position.y=.027f;drop.velocity*=.1f;drop.remaining=Mathf.Min(drop.remaining,.08f);}
                    float a=drop.spin+age*1.3f;
                    x=(right*Mathf.Cos(a)+up*Mathf.Sin(a))*drop.size;
                    y=(up*Mathf.Cos(a)-right*Mathf.Sin(a))*drop.size*(1.5f-age*.6f);
                }
                slideSprayVertices[v]=drop.position-x-y;slideSprayVertices[v+1]=drop.position+x-y;
                slideSprayVertices[v+2]=drop.position+x+y;slideSprayVertices[v+3]=drop.position-x+y;
                Color color=drop.kind==0?new Color(.70f,.83f,.84f,(1-age)*.54f):
                    drop.kind==1?new Color(.35f,.29f,.19f,(1-age)*.46f):new Color(.09f,.145f,.16f,(1-age)*.23f);
                var tint=(Color32)color;
                for(int k=0;k<4;k++){slideSprayColors[v+k]=tint;slideSprayKinds[v+k]=new Vector2(drop.kind,age);}
                slideDrops[i]=drop;
            }
            slideSprayMesh.vertices=slideSprayVertices;slideSprayMesh.colors32=slideSprayColors;slideSprayMesh.uv2=slideSprayKinds;
        }

        void DisposeSlideSpray()
        {
            if(slideSprayObject)Object.Destroy(slideSprayObject);
            if(slideSprayMaterial)Object.Destroy(slideSprayMaterial);
            if(slideSprayMesh)Object.Destroy(slideSprayMesh);
        }
    }
}
