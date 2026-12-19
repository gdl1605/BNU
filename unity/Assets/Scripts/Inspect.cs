using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const float InspectDuration=2.30f;
        float inspectClock=-1,inspectWeight;
        bool inspectBlade,inspectReturning;
        public bool Inspecting=>inspectClock>=0;

        public void Inspect(Round r)
        {
            if(r.Mantling || r.Sliding || r.SearchActive || r.TurningDial || r.Reload>0 ||
               r.DrawTime>0 || r.CutTime>0 || r.Aiming) return;
            if(Inspecting)
            {
                inspectReturning=true;
                return;
            }
            inspectClock=0;
            inspectWeight=0;
            inspectReturning=false;
            inspectBlade=r.Blade;
            r.Sound?.Invoke("draw");
        }

        // Applied after the normal view-model pose, so every return ends on the live
        // breathing/stance pose. No transform, camera, simulation or input state is retained.
        void InspectFrame(Round r,float dt,bool cancel)
        {
            if(!Inspecting)return;
            // Combat, drawing and traversal immediately regain their authored weapon pose.
            if(r.Blade!=inspectBlade || r.Mantling || r.Sliding || r.SearchActive || r.TurningDial ||
               r.Reload>0 || r.DrawTime>0 || r.CutTime>0 || r.Aiming || r.Recoil>.05f)
            {
                inspectClock=-1;
                inspectWeight=0;
                return;
            }
            if(cancel)inspectReturning=true;
            if(inspectReturning)
            {
                inspectWeight=Mathf.MoveTowards(inspectWeight,0,dt*8f);
                if(inspectWeight<=0) {inspectClock=-1;return;}
            }
            else
            {
                inspectClock+=dt;
                if(inspectClock>=InspectDuration)
                {
                    inspectClock=-1;
                    inspectWeight=0;
                    return;
                }
                float lift=Mathf.SmoothStep(0,1,Mathf.Clamp01(inspectClock/.59f));
                float settle=Mathf.SmoothStep(1,0,Mathf.Clamp01((inspectClock-1.66f)/.64f));
                inspectWeight=lift*settle;
            }

            float t=Mathf.Clamp01((inspectClock-.59f)/1.07f);
            float turn=Mathf.SmoothStep(0,1,t);
            float glance=Mathf.Sin(t*Mathf.PI);
            var target=inspectBlade?blade:gun;
            Vector3 pivot,anchor;
            Quaternion rotation;
            if(inspectBlade)
            {
                // Positive yaw keeps the idle supporting hand away from the near plane.
                pivot=new Vector3(.27f,-.12f,.60f);
                anchor=new Vector3(.285f,-.105f+.010f*glance,.72f);
                rotation=Quaternion.Euler(-9+6*glance,20+17*turn,-18+12*glance);
            }
            else
            {
                // The receiver stays planted in frame while the barrel and optic sweep
                // across the opposite side, exposing the magazine well and attachment rails.
                pivot=new Vector3(0,-.03f,.38f);
                anchor=new Vector3(.20f-.018f*turn,-.125f+.014f*glance,.79f+.025f*turn);
                rotation=Quaternion.Euler(-8+3*glance,-50-8*turn,10+7*glance);
            }
            Vector3 basePosition=target.localPosition;
            Quaternion baseRotation=target.localRotation;
            Vector3 desiredPosition=anchor-rotation*pivot;
            float blend=Mathf.Clamp01(inspectWeight);
            target.localPosition=Vector3.Lerp(basePosition,desiredPosition,blend);
            target.localRotation=Quaternion.Slerp(baseRotation,rotation,blend);
        }
    }
}
