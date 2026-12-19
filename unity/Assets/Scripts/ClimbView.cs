using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Transform climbGripRoot;
        readonly Transform[] climbGripHands=new Transform[2];
        readonly OperatorRig[] climbGripRigs=new OperatorRig[2];
        readonly Vector3[] climbHandLaunch=new Vector3[2];
        readonly Quaternion[] climbLaunchRotation=new Quaternion[2];
        bool climbWasActive;

        void BuildClimb(Transform root,Operator role)
        {
            climbGripRoot=Group(root,"攀爬双手");
            for(int i=0;i<2;i++)
            {
                int side=i==0?-1:1;
                var hand=Group(climbGripRoot,side<0?"左手抓沿":"右手抓沿");
                var rig=new OperatorRig();
                rig.Grip(hand,role,side);
                climbGripRigs[i]=rig;climbGripHands[i]=hand;
                foreach(var piece in hand.GetComponentsInChildren<Transform>())piece.gameObject.layer=0;
            }
            climbGripRoot.gameObject.SetActive(false);
        }

        static float ClimbEase(float t)
        {
            t=Mathf.Clamp01(t);return t*t*(3-2*t);
        }

        static Vector3 ClimbBezier(Vector3 a,Vector3 b,Vector3 c,Vector3 d,float t)
        {
            float s=1-t;
            return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d;
        }

        void ClimbHands(Round r,float dt)
        {
            if(!climbGripRoot)return;
            if(!r.Mantling)
            {
                if(climbWasActive)climbGripRoot.gameObject.SetActive(false);
                climbWasActive=false;return;
            }
            Vector3 inward=r.ClimbDir;inward.y=0;
            if(inward.sqrMagnitude<.001f)
            {
                inward=camera.transform.forward;inward.y=0;
                if(inward.sqrMagnitude<.001f)inward=Vector3.forward;
            }
            inward.Normalize();
            var right=Vector3.Cross(Vector3.up,inward);
            var flat=Quaternion.LookRotation(inward,Vector3.up);
            float phase=Mathf.Clamp01(r.MantlePhase);
            if(!climbWasActive)
            {
                climbGripRoot.gameObject.SetActive(true);
                for(int i=0;i<2;i++)
                {
                    float side=i==0?-1:1;
                    climbHandLaunch[i]=camera.transform.TransformPoint(new Vector3(side*.245f,-.365f,.315f));
                    climbLaunchRotation[i]=Quaternion.Slerp(camera.transform.rotation,flat,.55f)*Quaternion.Euler(-24,side*6,-side*8);
                }
            }
            climbWasActive=true;
            for(int i=0;i<2;i++)
            {
                float side=i==0?-1:1;
                var hand=climbGripHands[i];
                // The finger pads touch y=Ledge.y and curve over the upper lip into the box.
                Vector3 grasp=r.Ledge+right*(side*.235f)+inward*.025f;
                if(phase<.35f)
                {
                    // The left hand arrives first. Both hands are fully planted by phase .35.
                    float u=ClimbEase(phase/(i==0?.315f:.35f));
                    var start=climbHandLaunch[i];
                    var first=start+Vector3.up*.17f+inward*.16f;
                    var last=grasp-inward*.13f+Vector3.up*.10f;
                    hand.position=ClimbBezier(start,first,last,grasp,u);
                    hand.rotation=Quaternion.Slerp(climbLaunchRotation[i],flat,u);
                }
                else if(phase<=.73f)
                {
                    // World-space planting is intentional: the camera and body rise between these fixed palms.
                    hand.SetPositionAndRotation(grasp,flat);
                }
                else
                {
                    float release=ClimbEase((phase-.73f)/.27f);
                    var reach=grasp+inward*.18f+Vector3.up*.11f+right*(side*.025f);
                    var withdraw=camera.transform.TransformPoint(new Vector3(side*.30f,-.485f,.065f));
                    if(release<.40f)
                    {
                        float u=ClimbEase(release/.40f);
                        hand.position=Vector3.Lerp(grasp,reach,u);
                        hand.rotation=flat*Quaternion.Euler(-18*u,0,side*7*u);
                    }
                    else
                    {
                        float u=ClimbEase((release-.40f)/.60f);
                        var control=reach+inward*.045f+Vector3.up*.035f;
                        var below=withdraw+Vector3.up*.09f;
                        hand.position=ClimbBezier(reach,control,below,withdraw,u);
                        var end=camera.transform.rotation*Quaternion.Euler(-12,side*13,side*12);
                        hand.rotation=Quaternion.Slerp(flat*Quaternion.Euler(-18,0,side*7),end,u);
                    }
                }
            }
        }

        void DisposeClimb()
        {
            if(climbGripRoot)
            {
                climbGripRoot.gameObject.SetActive(false);
                Object.Destroy(climbGripRoot.gameObject);
            }
            for(int i=0;i<climbGripRigs.Length;i++)climbGripRigs[i]?.Dispose();
            climbWasActive=false;
        }
    }
}
