using UnityEngine;
using UnityEngine.Rendering;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const int PlumeFaces=12;
        struct PlumeSmoke {public Vector3 position,velocity;public float life,total,size;}
        readonly PlumeSmoke[] plumeSmoke=new PlumeSmoke[8];
        readonly Vector3[] plumeVertices=new Vector3[PlumeFaces*4];
        readonly Color32[] plumeColors=new Color32[PlumeFaces*4];
        readonly Vector2[] plumeUV=new Vector2[PlumeFaces*4];
        readonly Vector2[] plumeKinds=new Vector2[PlumeFaces*4];
        GameObject plumeRoot;
        Transform plumeAnchor;
        Mesh plumeMesh;
        Material plumeMaterial;
        float plumeLife,plumeDuration,plumeSize,plumeAngle;
        Color plumeTint;
        int plumeNext;
        bool plumeFresh;
        uint plumeRandom=73247;
        float PlumeRandom(){plumeRandom^=plumeRandom<<13;plumeRandom^=plumeRandom>>17;plumeRandom^=plumeRandom<<5;return (plumeRandom&65535)/65535f;}

        void BuildPlume(Transform muzzle,Round r)
        {
            plumeAnchor=muzzle;
            plumeRoot=new GameObject("枪口 · 瞬闪与烟羽");plumeRoot.transform.SetParent(muzzle.parent,false);
            plumeRoot.transform.localPosition=muzzle.localPosition;
            plumeRoot.transform.localRotation=muzzle.localRotation;
            plumeRoot.layer=muzzle.gameObject.layer;
            plumeMesh=new Mesh {name="枪口火焰合批"};plumeMesh.MarkDynamic();
            var triangles=new int[PlumeFaces*6];
            for(int i=0;i<PlumeFaces;i++)
            {
                int v=i*4,t=i*6;
                plumeUV[v]=Vector2.zero;plumeUV[v+1]=Vector2.right;plumeUV[v+2]=Vector2.one;plumeUV[v+3]=Vector2.up;
                triangles[t]=v;triangles[t+1]=v+1;triangles[t+2]=v+2;triangles[t+3]=v;triangles[t+4]=v+2;triangles[t+5]=v+3;
            }
            plumeMesh.vertices=plumeVertices;plumeMesh.uv=plumeUV;plumeMesh.colors32=plumeColors;plumeMesh.uv2=plumeKinds;
            plumeMesh.triangles=triangles;plumeMesh.bounds=new Bounds(Vector3.zero,Vector3.one*2);
            plumeMaterial=new Material(Resources.Load<Shader>("MuzzlePlume"));
            plumeRoot.AddComponent<MeshFilter>().sharedMesh=plumeMesh;
            var renderer=plumeRoot.AddComponent<MeshRenderer>();renderer.sharedMaterial=plumeMaterial;
            renderer.shadowCastingMode=ShadowCastingMode.Off;renderer.receiveShadows=false;
            renderer.lightProbeUsage=LightProbeUsage.Off;renderer.reflectionProbeUsage=ReflectionProbeUsage.Off;
        }

        void FirePlume(Round r)
        {
            if(!plumeMesh)return;
            bool suppressed=r.ModTier==3;
            string type=r.Weapon.model;
            plumeDuration=type=="scatter"?.063f:type=="sniper"?.057f:type=="smg"?.034f:.043f;
            plumeLife=plumeDuration;plumeFresh=true;
            plumeSize=(type=="scatter"?.14f:type=="sniper"?.12f:type=="smg"?.075f:.095f)*(suppressed?.32f:1)*(r.Aiming?.48f:1);
            plumeTint=type=="rail"?new Color(.39f,.89f,1):new Color(1,.72f,.27f);
            plumeAngle=PlumeRandom()*6.283185f;
            int amount=suppressed||r.Aiming?1:2;
            for(int n=0;n<amount;n++)
            {
                int index=plumeNext++%plumeSmoke.Length;
                float duration=r.Aiming?.18f:suppressed?.25f:.38f;
                plumeSmoke[index]=new PlumeSmoke {position=new Vector3((PlumeRandom()-.5f)*.02f,.014f,.02f),
                    velocity=new Vector3((PlumeRandom()-.5f)*.035f,.12f+PlumeRandom()*.06f,.16f+PlumeRandom()*.10f),
                    life=duration,total=duration,size=(suppressed?.017f:.027f)*(r.Aiming?.55f:1)};
            }
        }

        void PlumeQuad(int index,Vector3 center,Vector3 x,Vector3 y,Color color,int kind,float phase)
        {
            int v=index*4;
            plumeVertices[v]=center-x-y;plumeVertices[v+1]=center+x-y;
            plumeVertices[v+2]=center+x+y;plumeVertices[v+3]=center-x+y;
            var tint=(Color32)color;
            for(int k=0;k<4;k++){plumeColors[v+k]=tint;plumeKinds[v+k]=new Vector2(kind,phase);}
        }

        void UpdatePlume(float dt)
        {
            if(!plumeMesh)return;
            plumeRoot.transform.SetPositionAndRotation(plumeAnchor.position,plumeAnchor.rotation);
            if(plumeFresh)plumeFresh=false;
            else plumeLife=Mathf.Max(0,plumeLife-dt);
            float phase=plumeDuration>0?plumeLife/plumeDuration:0;
            // Two camera-facing flowers and two narrow axial tongues leave ADS unobstructed.
            var right=plumeAnchor.InverseTransformDirection(camera.transform.right);
            var up=plumeAnchor.InverseTransformDirection(camera.transform.up);
            float angle=plumeAngle;
            var x=right*Mathf.Cos(angle)+up*Mathf.Sin(angle);
            var y=up*Mathf.Cos(angle)-right*Mathf.Sin(angle);
            Color flashColor=plumeTint;flashColor.a=phase*.78f;
            PlumeQuad(0,Vector3.forward*.025f,x*plumeSize,y*plumeSize,flashColor,0,phase);
            flashColor.a*=.39f;
            PlumeQuad(1,Vector3.forward*.07f,(x+y)*plumeSize*.56f,(y-x)*plumeSize*.56f,flashColor,0,phase);
            flashColor.a=phase*.42f;
            PlumeQuad(2,Vector3.forward*.06f,Vector3.right*plumeSize*.33f,Vector3.forward*plumeSize*1.15f,flashColor,2,phase);
            PlumeQuad(3,Vector3.forward*.06f,Vector3.up*plumeSize*.33f,Vector3.forward*plumeSize*1.15f,flashColor,2,phase);
            for(int i=0;i<plumeSmoke.Length;i++)
            {
                var p=plumeSmoke[i];p.life=Mathf.Max(0,p.life-dt);
                p.position+=p.velocity*dt;
                float age=p.total>0?1-p.life/p.total:1;
                float size=p.size*(1+age*2.8f);
                var smokeColor=new Color(.50f,.54f,.54f,(1-age)*.115f);
                PlumeQuad(4+i,p.position,right*size,up*size,smokeColor,1,age);
                plumeSmoke[i]=p;
            }
            plumeMesh.vertices=plumeVertices;plumeMesh.colors32=plumeColors;plumeMesh.uv2=plumeKinds;
        }

        void ReleasePlume()
        {
            if(plumeRoot)Object.Destroy(plumeRoot);
            if(plumeMaterial)Object.Destroy(plumeMaterial);
            if(plumeMesh)Object.Destroy(plumeMesh);
        }
    }
}
