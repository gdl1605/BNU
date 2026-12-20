using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Procedural joint animation in metres. The two-bone legs keep stance feet fixed in world space.
    public sealed partial class RivalActor
    {
        sealed class Leg
        {
            public Transform thigh,shin,boot;
            public Vector3 anchor,swingStart,lastAnkle;
            public float phase,yaw;
            public bool stance=true;
        }

        readonly Transform root,pelvis,head,upper;
        readonly Leg[] legs=new Leg[2];
        readonly List<OperatorRig> meshes=new List<OperatorRig>();
        readonly bool heavy;
        readonly Vector3 muzzle;
        Vector3 lastFeet,travel;
        float heading,clock,pace,crouchBlend,aimBlend,hitBlend,fallBlend,strideCycle,priorGait;
        bool initialized;
        const float thighLength=.42f, shinLength=.415f;
        public void Show(bool visible)
        {
            if(root.gameObject.activeSelf!=visible) root.gameObject.SetActive(visible);
        }
        public Vector3 Muzzle=>upper.TransformPoint(muzzle);

        static Transform Joint(Transform parent,string name,Vector3 location)
        {
            var t=new GameObject(name).transform;
            t.SetParent(parent,false);t.localPosition=location;return t;
        }
        OperatorRig Rig()
        {
            var rig=new OperatorRig();meshes.Add(rig);return rig;
        }

        public RivalActor(Transform parent,bool heavy,Operator outfit=null,Gun equipped=null,int tier=0)
        {
            this.heavy=heavy;
            root=Joint(parent,heavy?"重装回收队员":"战术回收队员",Vector3.zero);
            pelvis=Joint(root,"骨盆与躯干",new Vector3(0,.94f,0));
            if(outfit==null)Rig().RivalTorso(pelvis,heavy);
            else Rig().FieldUniform(pelvis,outfit,false);
            head=Joint(pelvis,"颈与头部",new Vector3(0,.55f,0));
            if(outfit==null)Rig().RivalHead(head,heavy);
            else Rig().FieldUniform(head,outfit,true);
            upper=Joint(pelvis,"肩与持枪手臂",new Vector3(0,.48f,0));
            muzzle=equipped==null?Rig().RivalUpper(upper,heavy):Rig().PartnerUpper(upper,outfit,equipped,tier);
            for(int i=0;i<2;i++)
            {
                int side=i==0?-1:1;
                var leg=new Leg();legs[i]=leg;
                leg.thigh=Joint(root,side<0?"左髋":"右髋",new Vector3(side*.11f,.94f,0));
                leg.shin=Joint(root,side<0?"左膝":"右膝",new Vector3(side*.11f,.52f,0));
                leg.boot=Joint(root,side<0?"左踝":"右踝",new Vector3(side*.11f,.105f,0));
                Rig().RivalThigh(leg.thigh,side,heavy);
                Rig().RivalShin(leg.shin,side,heavy);
                Rig().RivalBoot(leg.boot,side,heavy);
            }
        }

        static float Ease(float t)=>t*t*(3-2*t);
        static Quaternion BoneRotation(Vector3 from,Vector3 to,Vector3 forward)
        {
            var up=(from-to).normalized;
            var front=Vector3.ProjectOnPlane(forward,up);
            if(front.sqrMagnitude<.0001f)front=Vector3.ProjectOnPlane(Vector3.right,up);
            return Quaternion.LookRotation(front.normalized,up);
        }

        void PlaceLeg(Leg leg,Vector3 hip,Vector3 ankle,Vector3 forward,Quaternion bootRotation)
        {
            var delta=ankle-hip;
            float distance=Mathf.Clamp(delta.magnitude,.12f,thighLength+shinLength-.003f);
            var axis=delta.sqrMagnitude>.00001f?delta.normalized:Vector3.down;
            // A front-facing bend plane produces a stable human knee through crouch and backward travel.
            var bend=Vector3.ProjectOnPlane(forward,axis);
            if(bend.sqrMagnitude<.001f)bend=Vector3.ProjectOnPlane(Vector3.up,axis);
            bend.Normalize();
            float along=(thighLength*thighLength-shinLength*shinLength+distance*distance)/(2*distance);
            float height=Mathf.Sqrt(Mathf.Max(0,thighLength*thighLength-along*along));
            var knee=hip+axis*along+bend*height;
            ankle=hip+axis*distance;
            leg.thigh.SetPositionAndRotation(hip,BoneRotation(hip,knee,forward));
            leg.shin.SetPositionAndRotation(knee,BoneRotation(knee,ankle,forward));
            leg.boot.SetPositionAndRotation(ankle,bootRotation);
            leg.lastAnkle=ankle;
        }

        public void Pose(Vector3 feet,float yaw,float gait,float speed,float crouch,float aim,float recoil,float hit,float down,float pitch=0)
        {
            float dt=Mathf.Clamp(Time.deltaTime,.001f,.05f);
            clock+=dt;
            crouch=Mathf.Clamp01(crouch);aim=Mathf.Clamp01(aim);down=Mathf.Clamp01(down);
            if(!initialized)
            {
                heading=yaw;lastFeet=feet;priorGait=gait;travel=Quaternion.Euler(0,yaw,0)*Vector3.forward;
                crouchBlend=crouch;aimBlend=aim;
                root.SetPositionAndRotation(feet,Quaternion.Euler(0,yaw,0));
                for(int i=0;i<2;i++)
                {
                    var leg=legs[i];leg.anchor=root.TransformPoint(new Vector3(i==0?-.11f:.11f,.105f,0));
                    leg.swingStart=leg.lastAnkle=leg.anchor;leg.yaw=yaw;
                }
                initialized=true;
            }
            var displacement=feet-lastFeet;displacement.y=0;
            if(displacement.sqrMagnitude>.000004f)travel=Vector3.Slerp(travel,displacement.normalized,1-Mathf.Exp(-dt*18));
            lastFeet=feet;
            heading=Mathf.LerpAngle(heading,yaw,1-Mathf.Exp(-dt*Mathf.Lerp(10,19,aim)));
            pace=Mathf.Lerp(pace,Mathf.Max(0,speed),1-Mathf.Exp(-dt*13));
            crouchBlend=Mathf.Lerp(crouchBlend,crouch,1-Mathf.Exp(-dt*10));
            aimBlend=Mathf.Lerp(aimBlend,aim,1-Mathf.Exp(-dt*14));
            hitBlend=Mathf.Max(Mathf.Clamp01(hit),hitBlend-dt*4.2f);
            fallBlend=down;
            float fall=Ease(fallBlend);
            float cycleLength=Mathf.Lerp(1.09f,1.64f,Mathf.InverseLerp(2.1f,6.1f,pace))*(heavy?.91f:1);
            strideCycle=Mathf.Repeat(strideCycle+Mathf.Max(0,gait-priorGait)/Mathf.Max(.65f,cycleLength),1);
            priorGait=gait;
            float phase=strideCycle;
            float run=Mathf.InverseLerp(2.4f,6.1f,pace);
            float movement=Mathf.Clamp01(pace*1.7f)*(1-fall);
            float wave=Mathf.Sin(phase*Mathf.PI*2);
            float fallSide=Mathf.Sin(feet.x*1.3f+feet.z*.67f)>=0?1:-1;
            var facing=Quaternion.Euler(0,heading,0);
            root.SetPositionAndRotation(feet+Vector3.up*(fall*.13f),facing*Quaternion.Euler(fall*78,0,fallSide*fall*19));
            float hipY=.94f-.315f*crouchBlend-.48f*fall-(.035f+run*.065f)*movement;
            float bob=(.017f+run*.018f)*(Mathf.Sin(phase*Mathf.PI*4-.4f)-1)*.5f*movement*(1-crouchBlend*.45f);
            pelvis.localPosition=new Vector3(wave*.018f*movement,hipY+bob,-.072f*crouchBlend);
            float shake=hitBlend*Mathf.Sin(clock*29)*5;
            float lean=(4+run*9)*movement*(1-aimBlend*.67f)+crouchBlend*10;
            pelvis.localRotation=Quaternion.Euler(lean+hitBlend*5,-wave*4*movement*(1-aimBlend*.88f),-wave*1.8f*movement+shake);
            head.localRotation=Quaternion.Euler(-lean*.58f+crouchBlend*(1-aimBlend)*19,Mathf.Sin(clock*.63f)*2*(1-aimBlend)-wave*1.6f*movement,-shake*.45f);
            upper.localPosition=new Vector3(0,.48f-recoil*.012f,-Mathf.Clamp01(recoil)*.052f);
            upper.localRotation=Quaternion.Euler(-lean*.72f+(1-aimBlend)*(crouchBlend*38+10)-recoil*2.5f, wave*2.5f*movement*(1-aimBlend),shake*.48f);
            // Once shouldered, place the barrel in world space. The pelvis can keep
            // its run/crouch animation while the firing origin stays on the optical axis.
            float shouldered=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.15f,.85f,aimBlend))*(1-fall);
            var gunTurn=Rival.GunRotation(yaw,pitch,recoil);
            var optical=Rival.GunOrigin(feet,yaw,pitch,crouch,recoil);
            upper.position=Vector3.Lerp(upper.position,optical-gunTurn*Rival.OpticalPivot,shouldered);
            upper.rotation=Quaternion.Slerp(upper.rotation,gunTurn,shouldered);
            head.rotation=Quaternion.Slerp(head.rotation,Quaternion.Euler(-pitch*.82f,yaw,0),shouldered*.85f);
            // Quiet breath and shoulder settling keep the standing silhouette alive without foot sliding.
            head.localPosition=new Vector3(0,.55f+Mathf.Sin(clock*2.3f)*.003f*(1-fall),0);
            for(int i=0;i<2;i++)
            {
                var leg=legs[i];float side=i==0?-1:1;
                float localPhase=Mathf.Repeat(phase+i*.5f,1);
                float stanceFraction=Mathf.Lerp(.64f,.44f,run);
                bool stance=localPhase<stanceFraction;
                var sideDirection=facing*Vector3.right;
                var walk=travel.sqrMagnitude>.01f?travel.normalized:facing*Vector3.forward;
                float stride=cycleLength*stanceFraction*Mathf.Clamp01(pace);
                var rest=feet+sideDirection*(side*(.11f+.022f*crouchBlend))+Vector3.up*.105f;
                Vector3 ankle;
                Quaternion bootOrientation=Quaternion.Euler(0,leg.yaw,0);
                if(fall>.05f)
                {
                    // The pelvis carries the collapsed body forward while knees fold and boots spread behind it.
                    ankle=root.TransformPoint(new Vector3(side*(.14f+fall*.12f),.105f,-fall*(i==0?.26f:.08f)));
                    bootOrientation=root.rotation*Quaternion.Euler(fall*(i==0?-16:22),side*fall*24,side*fall*13);
                    leg.anchor=ankle;leg.stance=true;
                }
                else if(movement<.12f)
                {
                    // Settle a planted stance through turning and the crouch transition.
                    leg.anchor=Vector3.Lerp(leg.lastAnkle,rest,1-Mathf.Exp(-dt*14));
                    leg.anchor.y=feet.y+.105f;ankle=leg.anchor;
                    leg.yaw=Mathf.LerpAngle(leg.yaw,heading,1-Mathf.Exp(-dt*10));
                    bootOrientation=Quaternion.Euler(0,leg.yaw+side*5,0);
                    leg.stance=true;leg.swingStart=ankle;
                }
                else
                {
                    if(stance)
                    {
                        if(!leg.stance || localPhase<leg.phase-.2f)
                        {
                            leg.anchor=rest+walk*(stride*.40f);leg.anchor.y=feet.y+.105f;
                            leg.yaw=heading;
                        }
                        ankle=leg.anchor;
                        var horizontal=ankle-rest;horizontal.y=0;
                        // A turn in place shortens the stance step before it overstretches a hip.
                        if(horizontal.sqrMagnitude>.34f)
                        {
                            ankle=rest+horizontal.normalized*.56f;leg.anchor=ankle;
                        }
                        ankle.y=feet.y+.105f;
                        float heel=Mathf.InverseLerp(stanceFraction*.76f,stanceFraction,localPhase)*(9+run*11);
                        bootOrientation=Quaternion.Euler(-heel,leg.yaw+side*3,0);
                    }
                    else
                    {
                        if(leg.stance)leg.swingStart=leg.lastAnkle;
                        float swing=(localPhase-stanceFraction)/(1-stanceFraction);
                        var land=rest+walk*(stride*.40f);
                        ankle=Vector3.Lerp(leg.swingStart,land,Ease(swing));
                        ankle.y=feet.y+.105f+Mathf.Sin(swing*Mathf.PI)*Mathf.Lerp(.095f,.19f,run)*(1-crouchBlend*.28f);
                        float toe=Mathf.Sin(swing*Mathf.PI*1.7f)*(12+run*12);
                        leg.yaw=Mathf.LerpAngle(leg.yaw,heading,Ease(swing));
                        bootOrientation=Quaternion.Euler(toe,leg.yaw+side*3,0);
                    }
                    leg.stance=stance;
                }
                var hip=root.TransformPoint(pelvis.localPosition+new Vector3(side*.11f,-.015f,0));
                PlaceLeg(leg,hip,ankle,root.forward,bootOrientation);
                leg.phase=localPhase;
            }
        }

        public void Dispose()
        {
            if(root) {root.gameObject.SetActive(false);Object.Destroy(root.gameObject);}
            foreach(var mesh in meshes)mesh.Dispose();
            meshes.Clear();
        }
    }
}
