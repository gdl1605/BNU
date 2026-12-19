using System;
using UnityEngine;

namespace Jingshi
{
    public partial class Cache
    {
        public bool roof;
    }

    public sealed partial class Round
    {
        public bool Mantling {get;private set;}
        public bool Sliding {get;private set;}
        public float SlidePhase {get;private set;}
        public float MantlePhase {get;private set;}
        public Vector3 SlideDir {get;private set;}
        public Vector3 Ledge {get;private set;}
        public Vector3 ClimbDir {get;private set;}
        public bool OnContainer {get;private set;}
        float recovery;
        Vector3 takeOff;

        void SpawnSurveyCases()
        {
            foreach(var id in map.surveySites)
            {
                var top=Array.Find(map.cover,c=>c.id==id);
                var offset=top.w>top.d?Vector3.right*(top.w*.5f-.78f):Vector3.forward*(top.d*.5f-.78f);
                SpawnLoot(new Vector3(top.x,top.h+.035f,top.z)+offset,"roof",false);
                var box=Chests[Chests.Count-1];
                box.id="survey-"+id;box.roof=true;
            }
        }

        bool IsOnContainer()
        {
            if(!Grounded || Height<=0)return false;
            foreach(var o in map.cover)
                if(o.type=="container" && Mathf.Abs(o.h-Height)<.001f && Inside(Eye,new Bounds(o.Center,o.Size)))return true;
            return false;
        }

        public bool FindLedge(out Vector3 lip,out Vector3 inward)
        {
            lip=Vector3.zero;inward=Vector3.zero;
            if(!Grounded || Mantling || SearchActive || Sliding || Dash>0 || InArchive || OnContainer)return false;
            var forward=Quaternion.Euler(0,Yaw,0)*Vector3.forward;
            float best=rules.mobility.mantleReach;
            foreach(var box in map.cover)
            {
                if(box.type!="container" || box.h-Height<1.2f)continue;
                var solid=new Bounds(box.Center,box.Size);
                var p=solid.ClosestPoint(new Vector3(Eye.x,box.h,Eye.z));
                var toward=p-Eye;toward.y=0;
                if(Mathf.Abs(toward.x)>.001f && Mathf.Abs(toward.z)>.001f)continue;
                float gap=toward.magnitude;
                if(gap<.03f || gap>best)continue;
                var into=toward/gap;
                if(Vector3.Dot(forward,into)<.66f)continue;
                if(Mathf.Abs(into.z)>.5f)
                    p.x=Mathf.Clamp(p.x,solid.min.x+.43f,solid.max.x-.43f);
                else p.z=Mathf.Clamp(p.z,solid.min.z+.43f,solid.max.z-.43f);
                var reach=p-Eye;
                if(WallDistance(Eye,reach.normalized,reach.magnitude)<reach.magnitude-.015f)continue;
                // The survey kit sits at one end. Land next to it, clear of the lid.
                var end=p+into*.76f;
                foreach(var c in Chests)
                    if(!c.open && c.roof && FlatDistance(c.position,end)<.86f)
                    {
                        if(Mathf.Abs(into.x)>.5f)
                            p.z=box.z+Mathf.Sign(end.z-box.z)*Mathf.Min(.82f,box.d*.5f-.43f);
                        else p.x=box.x+Mathf.Sign(end.x-box.x)*Mathf.Min(.82f,box.w*.5f-.43f);
                        break;
                    }
                if(Blocked(p+into*.76f,solid.max.y))continue;
                best=gap;inward=into;lip=p;
            }
            return inward.sqrMagnitude>0;
        }

        bool TryClimb()
        {
            if(!FindLedge(out Vector3 lip,out Vector3 face))return false;
            Mantling=true;MantlePhase=0;Ledge=lip;ClimbDir=face;
            takeOff=Eye;Grounded=false;Crouched=Aiming=Sprinting=false;
            Recoil=Stance=Landing=Vertical=Progress=CutTime=Reload=0;
            Near=null;Zone=null;Target=null;RivalTarget=null;
            Sound?.Invoke("jump");
            return true;
        }

        void ClimbStep(float dt)
        {
            float previous=MantlePhase;
            MantlePhase=Mathf.Min(1,MantlePhase+dt/rules.mobility.mantleSeconds);
            float t=MantlePhase;
            var grab=Ledge-ClimbDir*.54f+Vector3.up*.20f;
            var end=Ledge+ClimbDir*.76f+Vector3.up*map.spawn.position.y;
            if(t<.35f)
            {
                float a=t/.35f;
                Eye=Vector3.Lerp(takeOff,grab,a*(2-a));
            }
            else
            {
                float lift=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.35f,.97f,t));
                float advance=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.52f,1,t));
                Eye=Vector3.Lerp(grab,end,advance);
                Eye.y=Mathf.Lerp(grab.y,end.y,lift);
                if(previous<.35f)Sound?.Invoke("grip");
            }
            Height=Eye.y-map.spawn.position.y;
            if(previous<.67f && t>=.67f)Sound?.Invoke("mantle");
            if(t>=1)
            {
                Eye=end;Height=Ledge.y;Vertical=0;Landing=.15f;
                Mantling=false;Grounded=true;OnContainer=true;DrawTime=.17f;
            }
        }

        public bool StartSlide(Vector2 move)
        {
            if(!Grounded || Mantling || Sliding || Aiming || Dash>0 || recovery>0 || move.sqrMagnitude<.01f)return false;
            SlideDir=Quaternion.Euler(0,Yaw,0)*new Vector3(move.x,0,move.y).normalized;
            Sliding=true;SlidePhase=0;Sprinting=false;Progress=0;
            recovery=rules.mobility.slideSeconds+rules.mobility.slideRecovery;
            Sound?.Invoke(InArchive || OnContainer?"slideDry":"slide");
            return true;
        }

        void Travel(Command input,bool searching,float dt)
        {
            recovery=Mathf.Max(0,recovery-dt);
            if(Mantling){ClimbStep(dt);return;}
            if(!searching) Crouched=Grounded && (Sliding || input.crouch && !input.run) && Dash<=0;
            Stance=Mathf.MoveTowards(Stance,Crouched?1:0,dt*(Sliding?9:6));
            Aiming=!Blade && input.aim && Reload<=0 && Dash<=0 && DrawTime<=0 && !Sliding;
            var delta=Quaternion.Euler(0,Yaw,0)*new Vector3(input.move.x,0,input.move.y);
            delta=Vector3.ClampMagnitude(delta,1)*((Crouched?2.9f:input.run&&!Aiming?9.2f:Aiming?3.7f:5.8f)*Role.move*dt*(Blade?1.12f:1f));
            if (Dash>0) delta=dashDirection*(rules.mobility.dashSpeed*Mathf.Min(dt,Dash));
            Dash=Mathf.Max(0,Dash-dt);
            if(Sliding)
            {
                delta=SlideDir*(Mathf.Lerp(rules.mobility.slideSpeed,3.15f,SlidePhase)*Role.move*dt);
                SlidePhase=Mathf.Min(1,SlidePhase+dt/rules.mobility.slideSeconds);
            }
            var old=Eye;
            Move(ref Eye,delta,Height);
            Gravity(dt);
            OnContainer=IsOnContainer();
            var travel=FlatDistance(old,Eye);
            if(Sliding && (!Grounded || SlidePhase>=1 || travel<delta.magnitude*.05f))Sliding=false;
            if(Grounded && !Sliding) Steps+=travel*1.65f;
            Sprinting=input.run && !Aiming && Grounded && !Sliding && Dash<=0 && travel>.0001f;
        }
    }
}
