using UnityEngine;
using UnityEngine.Rendering;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // One dynamic mesh and one preallocated particle pool serve every opponent.
        const int RivalParticleCount=384, RivalFxSlots=32;
        struct RivalParticle
        {
            public Vector3 position,velocity;
            public float life,duration,size,angle;
            public int kind;
        }
        struct RivalEmitter
        {
            public bool initialized;
            public Vector3 feet;
            public float recoil,steps,hit;
            public int hp;
        }
        readonly RivalParticle[] rivalParticles=new RivalParticle[RivalParticleCount];
        readonly RivalEmitter[] rivalEmitters=new RivalEmitter[RivalFxSlots];
        readonly Vector3[] rivalFxVertices=new Vector3[RivalParticleCount*4];
        readonly Color32[] rivalFxColors=new Color32[RivalParticleCount*4];
        readonly Vector2[] rivalFxUV=new Vector2[RivalParticleCount*4];
        readonly Vector2[] rivalFxTypes=new Vector2[RivalParticleCount*4];
        Mesh rivalFxMesh;
        Material rivalFxMaterial;
        GameObject rivalFxRoot;
        int nextRivalParticle, rivalFxLastFrame=-1;
        uint rivalFxSeed=974103;

        float RivalNoise()
        {
            rivalFxSeed^=rivalFxSeed<<13;
            rivalFxSeed^=rivalFxSeed>>17;
            rivalFxSeed^=rivalFxSeed<<5;
            return (rivalFxSeed&65535)/65535f;
        }
        Vector3 RivalSpread(float scale)
        {
            return new Vector3(RivalNoise()*2-1,RivalNoise()*2-1,RivalNoise()*2-1)*scale;
        }
        void EmitRivalParticle(Vector3 position,Vector3 velocity,int kind,float size,float duration)
        {
            int index=nextRivalParticle++%RivalParticleCount;
            rivalParticles[index]=new RivalParticle {position=position,velocity=velocity,kind=kind,
                size=size,duration=duration,life=duration,angle=RivalNoise()*360};
        }

        void SetupRivalFx(Transform root)
        {
            rivalFxRoot=new GameObject("交战烟气与湿地脚步");
            rivalFxRoot.transform.SetParent(root,false);
            rivalFxMesh=new Mesh {name="交战特效合批"};
            rivalFxMesh.MarkDynamic();
            var triangles=new int[RivalParticleCount*6];
            for(int i=0;i<RivalParticleCount;i++)
            {
                int v=i*4,t=i*6;
                rivalFxUV[v]=Vector2.zero;rivalFxUV[v+1]=Vector2.right;
                rivalFxUV[v+2]=Vector2.one;rivalFxUV[v+3]=Vector2.up;
                triangles[t]=v;triangles[t+1]=v+1;triangles[t+2]=v+2;
                triangles[t+3]=v;triangles[t+4]=v+2;triangles[t+5]=v+3;
            }
            rivalFxMesh.vertices=rivalFxVertices;rivalFxMesh.uv=rivalFxUV;
            rivalFxMesh.uv2=rivalFxTypes;rivalFxMesh.colors32=rivalFxColors;
            rivalFxMesh.triangles=triangles;
            rivalFxMesh.bounds=new Bounds(Vector3.up*9,new Vector3(180,55,220));
            rivalFxRoot.AddComponent<MeshFilter>().sharedMesh=rivalFxMesh;
            rivalFxMaterial=new Material(Resources.Load<Shader>("RivalFx"));
            var renderer=rivalFxRoot.AddComponent<MeshRenderer>();
            renderer.sharedMaterial=rivalFxMaterial;
            renderer.shadowCastingMode=ShadowCastingMode.Off;
            renderer.receiveShadows=false;
            renderer.lightProbeUsage=LightProbeUsage.Off;
            renderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void RivalFrameFx(int index,Rival rival,Vector3 muzzle,float dt)
        {
            if(!rivalFxMesh || index<0 || index>=RivalFxSlots) return;
            if(rivalFxLastFrame!=Time.frameCount)
            {
                rivalFxLastFrame=Time.frameCount;
                StepRivalFx(Mathf.Min(dt,.08f));
            }
            var last=rivalEmitters[index];
            if(!last.initialized)
            {
                last.initialized=true;last.feet=rival.feet;last.hp=rival.hp;
            }
            float distance=(muzzle-camera.transform.position).sqrMagnitude;
            if(rival.Active && distance<6400)
            {
                var turn=Quaternion.Euler(0,rival.yaw,0);
                var aim=rival.aimPoint-muzzle;
                var forward=aim.sqrMagnitude>.01f?aim.normalized:turn*Vector3.forward;
                var right=Vector3.Cross(Vector3.up,forward).normalized;
                if(rival.recoil>last.recoil+.02f)
                {
                    EmitRivalParticle(muzzle+forward*.035f,forward*.5f,0,.17f,.068f);
                    EmitRivalParticle(muzzle+forward*.065f,forward*1.1f,0,.11f,.042f);
                    EmitRivalParticle(muzzle,forward*.8f+Vector3.up*.35f+RivalSpread(.13f),1,.07f,.68f);
                    EmitRivalParticle(muzzle-forward*.22f+right*.06f,right*(1.3f+RivalNoise())+Vector3.up*(1.7f+RivalNoise()),2,.032f,.83f);
                }
                float moved=(rival.feet-last.feet).magnitude;
                if(moved<1.5f)last.steps+=moved;
                if(last.steps>.85f && distance<2500)
                {
                    last.steps=0;
                    var foot=rival.feet+right*((Mathf.Sin(rival.gait)>0)?-.12f:.12f);
                    foot.y=.028f;
                    for(int i=0;i<4;i++)
                    {
                        var scatter=RivalSpread(.36f);scatter.y=.55f+RivalNoise()*.5f;
                        EmitRivalParticle(foot,scatter,3,.014f+RivalNoise()*.013f,.27f+RivalNoise()*.16f);
                    }
                    EmitRivalParticle(foot,Vector3.zero,4,.09f,.32f);
                }
            }
            if(rival.hp<last.hp && distance<6400)
            {
                Vector3 at=rival.Chest+Vector3.up*.10f;
                for(int i=0;i<7;i++)
                {
                    var velocity=RivalSpread(1.8f)+Vector3.up*.7f;
                    EmitRivalParticle(at+RivalSpread(.10f),velocity,5,.025f+RivalNoise()*.015f,.17f+RivalNoise()*.17f);
                }
                EmitRivalParticle(at,Vector3.up*.30f,1,.075f,.43f);
            }
            last.recoil=rival.recoil;last.hit=rival.hit;
            last.hp=rival.hp;last.feet=rival.feet;rivalEmitters[index]=last;
        }

        void StepRivalFx(float dt)
        {
            var right=camera.transform.right;
            var up=camera.transform.up;
            var view=camera.transform.forward;
            for(int n=0;n<RivalParticleCount;n++)
            {
                int v=n*4;
                var p=rivalParticles[n];
                p.life-=dt;
                if(p.life<=0)
                {
                    for(int k=0;k<4;k++){rivalFxVertices[v+k]=Vector3.zero;rivalFxColors[v+k]=new Color32(0,0,0,0);}
                    rivalParticles[n]=p;continue;
                }
                if(p.kind==2 || p.kind==3 || p.kind==5) p.velocity.y-=dt*(p.kind==2?9.8f:6.0f);
                if(p.kind==1)p.velocity*=Mathf.Max(0,1-dt*.65f);
                p.position+=p.velocity*dt;
                if(p.kind==2 && p.position.y<.025f){p.position.y=.025f;p.velocity=new Vector3(p.velocity.x*.35f,Mathf.Abs(p.velocity.y)*.3f,p.velocity.z*.35f);}
                if(p.kind==3 && p.position.y<.014f)p.life=0;
                float age=1-p.life/p.duration;
                float size=p.size*(p.kind==1?1+age*2.7f:p.kind==4?1+age*3.2f:1);
                Vector3 x=right,y=up;
                if(p.kind==4){x=Vector3.right;y=Vector3.forward;}
                else if(p.kind==5 || p.kind==3)
                {
                    y=p.velocity.normalized;
                    x=Vector3.Cross(y,view).normalized;
                    y*=p.kind==5?2.9f:1.9f;
                }
                else
                {
                    float a=(p.angle+(p.kind==2?age*500:age*11))*Mathf.Deg2Rad;
                    x=right*Mathf.Cos(a)+up*Mathf.Sin(a);
                    y=up*Mathf.Cos(a)-right*Mathf.Sin(a);
                    if(p.kind==2)y*=2.2f;
                }
                x*=size;y*=size;
                var point=p.position;
                rivalFxVertices[v]=point-x-y;rivalFxVertices[v+1]=point+x-y;
                rivalFxVertices[v+2]=point+x+y;rivalFxVertices[v+3]=point-x+y;
                Color color=p.kind==0?new Color(1,.80f,.37f,1-age):
                    p.kind==1?new Color(.40f,.46f,.48f,(1-age)*.29f):
                    p.kind==2?new Color(.71f,.49f,.23f,(1-age)*.93f):
                    p.kind==5?new Color(1,.74f,.35f,1-age):new Color(.68f,.80f,.82f,(1-age)*.30f);
                var tint=(Color32)color;
                for(int k=0;k<4;k++) {rivalFxColors[v+k]=tint;rivalFxTypes[v+k]=new Vector2(p.kind,age);}
                rivalParticles[n]=p;
            }
            rivalFxMesh.vertices=rivalFxVertices;rivalFxMesh.colors32=rivalFxColors;rivalFxMesh.uv2=rivalFxTypes;
        }

        void ReleaseRivalFx()
        {
            if(rivalFxRoot) Object.Destroy(rivalFxRoot);
            if(rivalFxMesh) Object.Destroy(rivalFxMesh);
            if(rivalFxMaterial) Object.Destroy(rivalFxMaterial);
        }
    }
}
