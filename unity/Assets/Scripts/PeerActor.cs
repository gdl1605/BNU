using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Transform peerRoot,peerFlash;
        RivalActor peerActor;
        Round peerRound;
        Vector3 peerFeet,peerLastFeet;
        float peerGait,peerSpeed,peerDeath,peerFlashTime;
        int peerLastAmmo;

        void BuildPeer(Transform root,Round r)
        {
            var opponent=r.Opponent;
            if(opponent==null)return;
            peerRound=opponent;
            peerRoot=Group(root,"对手回收员");
            peerActor=new RivalActor(peerRoot,opponent.Role.id=="rock");
            peerActor.PeerLivery();
            peerFeet=peerLastFeet=new Vector3(opponent.Eye.x,opponent.Height,opponent.Eye.z);
            peerLastAmmo=opponent.Ammo;
            peerFlash=Part(peerRoot,Vector3.zero,new Vector3(.075f,.075f,.18f),"#ffe0a1",true).transform;
            peerFlash.gameObject.SetActive(false);
            PosePeer(r,0);
        }

        void PosePeer(Round r,float dt)
        {
            var o=r.Opponent;
            if(o==null)
            {
                peerActor?.Show(false);return;
            }
            if(peerActor==null || peerRound!=o)
            {
                ReleasePeer();BuildPeer(field.transform,r);return;
            }
            dt=Mathf.Max(0,dt);
            var target=new Vector3(o.Eye.x,o.Height,o.Eye.z);
            peerFeet=Vector3.Lerp(peerFeet,target,dt>0?1-Mathf.Exp(-dt*30):1);
            var delta=peerFeet-peerLastFeet;delta.y=0;
            peerLastFeet=peerFeet;
            if(dt>0)peerSpeed=Mathf.Lerp(peerSpeed,delta.magnitude/dt,1-Mathf.Exp(-dt*16));
            if(o.Grounded && !o.Sliding)peerGait+=delta.magnitude;
            if(o.Hp<=0 || o.Result==Outcome.Down)peerDeath=Mathf.Min(1,peerDeath+dt*1.4f);
            bool gone=o.Result==Outcome.Extracted || o.Result==Outcome.Abandoned || o.Result==Outcome.Timeout;
            peerActor.Show(!gone);
            float searching=o.SearchActive || o.PeerSearching?1:0;
            float crouch=Mathf.Clamp01(o.Stance);
            float aim=o.Aiming?1:searching>0?0:.72f;
            peerActor.Pose(peerFeet,o.Yaw,peerGait,o.Grounded && !o.Sliding?peerSpeed:0,crouch,aim,o.Recoil,o.Hurt,peerDeath);
            // Eye carries the authoritative stance height. Height carries the authoritative floor or jump height.
            var eye=peerFeet+Vector3.up*(o.Eye.y-o.Height);
            float reload=o.Reload>0?1-Mathf.Clamp01(o.Reload/o.ReloadSeconds):0;
            float cut=o.CutTime>0?1-Mathf.Clamp01(o.CutTime/o.CutDuration):0;
            peerActor.PeerDetails(eye,o.Yaw,o.Pitch,crouch,reload,o.Sliding?1:0,o.Blade,cut,searching);
            if(o.Ammo<peerLastAmmo && o.Recoil>.05f && !o.Blade)peerFlashTime=.055f;
            peerLastAmmo=o.Ammo;
            peerFlashTime=Mathf.Max(0,peerFlashTime-dt);
            peerFlash.gameObject.SetActive(!gone && peerFlashTime>0 && peerDeath<=0);
            if(peerFlashTime>0)
            {
                peerFlash.position=peerActor.Muzzle;
                peerFlash.rotation=o.Facing;
                peerFlash.localScale=new Vector3(.075f,.075f,.18f)*(1+peerFlashTime*9);
            }
        }

        void ReleasePeer()
        {
            peerActor?.Dispose();peerActor=null;peerRound=null;
            if(peerRoot)Object.Destroy(peerRoot.gameObject);
            peerRoot=null;peerFlash=null;
            peerGait=peerSpeed=peerDeath=peerFlashTime=0;
        }
    }

    public sealed partial class RivalActor
    {
        // All generated meshes belong to this actor. Recolour cloth and plates while preserving eyes, gloves and polished hardware.
        public void PeerLivery()
        {
            foreach(var filter in root.GetComponentsInChildren<MeshFilter>())
            {
                var mesh=filter.sharedMesh;
                if(!mesh || !mesh.isReadable)continue;
                var colors=mesh.colors;
                for(int i=0;i<colors.Length;i++)
                {
                    var c=colors[i];
                    float value=Mathf.Max(c.r,Mathf.Max(c.g,c.b));
                    if(c.a<.25f && value>.19f && value<.72f)
                    {
                        float luminance=c.r*.30f+c.g*.59f+c.b*.11f;
                        c.r=Mathf.Clamp01(.10f+luminance*1.68f);
                        c.g=.025f+luminance*.54f;c.b=.019f+luminance*.28f;
                        colors[i]=c;
                    }
                    else if(c.a>=.25f && c.a<.50f && value>.25f && Mathf.Abs(c.r-c.g)<.11f)
                    {
                        c.r=Mathf.Min(.66f,c.r*1.43f);c.g*=.62f;c.b*=.47f;colors[i]=c;
                    }
                }
                mesh.colors=colors;
            }
        }

        public void PeerDetails(Vector3 eye,float yaw,float pitch,float stance,float reload,float slide,bool blade,float cut,float searching)
        {
            if(fallBlend>.001f)return;
            stance=Mathf.Clamp01(stance);slide=Mathf.Clamp01(slide);
            root.rotation=Quaternion.Euler(0,yaw,0);
            var hip=pelvis.localPosition;
            hip.y-=.365f*stance;
            if(slide>0){hip.y=Mathf.Lerp(hip.y,.29f,slide);hip.z-=.07f*slide;}
            pelvis.localPosition=hip;
            pelvis.localRotation*=Quaternion.Euler(-19*slide,0,-6*slide);
            float look=Mathf.Clamp(pitch,-65,65);
            head.rotation=Quaternion.Euler(-look+searching*24,yaw,0);
            // The rival's simulated eye is also the muzzle-aim reference, including a full .68m crouch.
            head.position=eye-head.rotation*new Vector3(0,.185f,.055f);
            var baseRotation=upper.localRotation;
            float change=reload>0?Mathf.Sin(reload*Mathf.PI):0;
            float swing=blade && cut>0?Mathf.Sin(cut*Mathf.PI):0;
            upper.localRotation=baseRotation*Quaternion.Euler(-look+searching*38+change*25-swing*27,change*-18+swing*44,change*20-swing*26);
            upper.localPosition+=new Vector3(-change*.035f,-change*.065f,-change*.035f);
            // Recompute knees after lowering the pelvis, preserving the grounded ankles from the primary gait pass.
            for(int i=0;i<legs.Length;i++)
            {
                float side=i==0?-1:1;
                var leg=legs[i];var ankle=leg.lastAnkle;
                var boot=leg.boot.rotation;
                if(slide>0)
                {
                    ankle=root.TransformPoint(new Vector3(side*.17f,.105f,i==0?.66f:.40f));
                    boot=root.rotation*Quaternion.Euler(-8,side*10,0);
                }
                var hipWorld=root.TransformPoint(pelvis.localPosition+new Vector3(side*.11f,-.015f,0));
                PlaceLeg(leg,hipWorld,ankle,root.forward,boot);
            }
        }
    }
}
