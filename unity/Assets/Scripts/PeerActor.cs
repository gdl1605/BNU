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
            peerRoot=Group(root,r.Coop?"协作队员":"对手回收员");
            peerActor=new RivalActor(peerRoot,opponent.Role.id=="rock",opponent.Role,opponent.Weapon,opponent.ModTier);
            peerActor.PeerLivery(r.Coop);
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
            bool down=o.Hp<=0 || !r.Coop && o.Result==Outcome.Down;
            if(down)peerDeath=Mathf.Min(1,peerDeath+dt*1.4f);
            else if(r.Coop)peerDeath=Mathf.MoveTowards(peerDeath,0,dt*2.8f);
            bool gone=o.Result==Outcome.Extracted || o.Result==Outcome.Abandoned || o.Result==Outcome.Timeout;
            // Allies can share a narrow doorway. Keep the local camera clear inside their helmet or backpack.
            var teammateOffset=o.Eye-r.Eye;
            bool inCamera=r.Coop && Mathf.Abs(teammateOffset.y)<1.1f &&
                teammateOffset.x*teammateOffset.x+teammateOffset.z*teammateOffset.z<.64f*.64f;
            peerActor.Show(!gone && !inCamera);
            float searching=o.SearchActive || o.PeerSearching?1:0;
            float crouch=Mathf.Clamp01(o.Stance);
            float aim=o.Aiming?1:searching>0?0:.72f;
            peerActor.Pose(peerFeet,o.Yaw,peerGait,o.Grounded && !o.Sliding?peerSpeed:0,crouch,aim,o.Recoil,o.Hurt,peerDeath);
            // Eye carries the authoritative stance height. Height carries the authoritative floor or jump height.
            var eye=peerFeet+Vector3.up*(o.Eye.y-o.Height);
            float reload=o.Reload>0?1-Mathf.Clamp01(o.Reload/o.ReloadSeconds):0;
            float cut=o.CutTime>0?1-Mathf.Clamp01(o.CutTime/o.CutDuration):0;
            peerActor.PeerDetails(eye,o.Yaw,o.Pitch,crouch,reload,o.Sliding?1:0,o.Blade,cut,searching);
            peerActor.PeerBlade(o.Blade,cut);
            if(o.Ammo<peerLastAmmo && o.Recoil>.05f && !o.Blade)peerFlashTime=.055f;
            peerLastAmmo=o.Ammo;
            peerFlashTime=Mathf.Max(0,peerFlashTime-dt);
            peerFlash.gameObject.SetActive(!gone && !inCamera && peerFlashTime>0 && peerDeath<=0);
            if(peerFlashTime>0)
            {
                peerFlash.position=peerActor.Muzzle;
                peerFlash.rotation=o.Facing;
                peerFlash.localScale=new Vector3(.075f,.075f,.18f)*(1+peerFlashTime*9);
            }
        }

        void ReleasePeer()
        {
            peerActor?.ReleasePeerLivery();
            peerActor?.Dispose();peerActor=null;peerRound=null;
            if(peerRoot)Object.Destroy(peerRoot.gameObject);
            peerRoot=null;peerFlash=null;
            peerGait=peerSpeed=peerDeath=peerFlashTime=0;
        }
    }

    public sealed partial class RivalActor
    {
        Transform peerIdentification;
        Material peerIdentificationCloth;

        // Small physical cloth tabs identify the opponent while preserving the model's original palette.
        public void PeerLivery(bool cooperative=false)
        {
            if(peerIdentification)return;
            peerIdentification=Joint(pelvis,cooperative?"队友识别织带":"对手识别织带",Vector3.zero);
            peerIdentificationCloth=new Material(Resources.Load<Shader>("Field"));
            peerIdentificationCloth.color=cooperative?new Color(.31f,.65f,.52f,1):new Color(.54f,.285f,.16f,1);
            peerIdentificationCloth.SetFloat("_Mode",0);
            PeerClothTab(new Vector3(.047f,.393f,.197f),new Vector3(.091f,.026f,.0035f));
            PeerClothTab(new Vector3(0,.373f,-.248f),new Vector3(.108f,.027f,.0035f));
        }

        void PeerClothTab(Vector3 position,Vector3 dimensions)
        {
            var patch=GameObject.CreatePrimitive(PrimitiveType.Cube);
            patch.name="暖橙识别贴布";
            patch.transform.SetParent(peerIdentification,false);
            patch.transform.localPosition=position;
            patch.transform.localScale=dimensions;
            var collider=patch.GetComponent<Collider>();
            if(collider){collider.enabled=false;Object.Destroy(collider);}
            var renderer=patch.GetComponent<MeshRenderer>();
            renderer.sharedMaterial=peerIdentificationCloth;
            renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
        }

        public void ReleasePeerLivery()
        {
            if(peerIdentification)Object.Destroy(peerIdentification.gameObject);
            if(peerIdentificationCloth)Object.Destroy(peerIdentificationCloth);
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
