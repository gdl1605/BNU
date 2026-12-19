using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        sealed class RivalMind
        {
            public CampusRoute route;
            public float cooldown, combat, disengage, blocked;
            public int targetIndex;
            public bool committed;
        }
        readonly Dictionary<Rival,RivalMind> rivalMinds=new Dictionary<Rival,RivalMind>();

        void StartRivals()
        {
            foreach(var site in map.rivals)
            {
                var stats=site.heavy?rules.guard:rules.raider;
                var feet=site.position;feet.y=0;
                var rival=new Rival {
                    site=site,stats=stats,feet=feet,previous=feet,
                    hp=stats.hp,maxHp=stats.hp,mode=RivalMode.Seek,
                    exit=Array.Find(map.exits,e=>e.id==site.exit),
                    timer=stats.alertDelay,index=Rivals.Count
                };
                var mind=new RivalMind {route=new CampusRoute(map,walls)};
                Rivals.Add(rival);rivalMinds.Add(rival,mind);
                ChooseRivalCache(rival,mind);
            }
        }

        bool RivalSight(Vector3 from,Vector3 to)
        {
            var ray=to-from;
            float distance=ray.magnitude;
            return distance<.01f || WallDistance(from,ray/distance,distance)>=distance-.035f;
        }

        void ChooseRivalCache(Rival rival,RivalMind mind)
        {
            rival.target=null;rival.progress=0;
            // Target lists express each competitor's own route through the plaza.
            if(rival.site.targets!=null)
                for(int i=0;i<rival.site.targets.Length;i++)
                {
                    string id=rival.site.targets[(mind.targetIndex+i)%rival.site.targets.Length];
                    var cache=Chests.Find(c=>c.id==id && CanClaim(c));
                    if(cache==null)continue;
                    mind.targetIndex=(mind.targetIndex+i+1)%rival.site.targets.Length;
                    rival.target=cache;return;
                }
            float best=float.MaxValue;
            foreach(var cache in Chests)
            {
                if(!CanClaim(cache))continue;
                float distance=(cache.position-rival.feet).sqrMagnitude;
                if(distance>=best)continue;
                best=distance;rival.target=cache;
            }
            // A rival with empty hands can leave when the remaining cases are claimed.
            if(rival.target==null)rival.mode=RivalMode.Retreat;
        }

        void RivalFace(Rival rival,Vector3 direction,float dt)
        {
            direction.y=0;
            if(direction.sqrMagnitude>.001f)
                rival.yaw=Mathf.MoveTowardsAngle(rival.yaw,Mathf.Atan2(direction.x,direction.z)*Mathf.Rad2Deg,dt*210);
        }

        void WalkRival(Rival rival,RivalMind mind,Vector3 destination,float pace,float stop,float dt)
        {
            destination.y=0;
            if(FlatDistance(rival.feet,destination)<=stop)return;
            mind.route.Direct(rival.feet,destination);
            var direction=mind.route.FirstTurn()-rival.feet;direction.y=0;
            if(direction.sqrMagnitude<.003f)direction=destination-rival.feet;
            direction=direction.normalized;
            Vector3 separation=Vector3.zero;
            foreach(var other in Rivals)
            {
                if(other==rival || !other.Active)continue;
                var offset=rival.feet-other.feet;offset.y=0;
                float distance=offset.magnitude;
                if(distance>.01f && distance<.88f)separation+=offset/distance*(.88f-distance);
            }
            var move=(direction+separation*1.8f).normalized*pace*dt;
            var before=rival.feet;
            Move(ref rival.feet,move,0);
            float traveled=FlatDistance(before,rival.feet);
            mind.blocked=traveled<pace*dt*.12f?mind.blocked+dt:0;
            // Local movement retains collision sliding. A short shoulder step clears a corner.
            if(mind.blocked>.26f)
            {
                var sideways=new Vector3(direction.z,0,-direction.x)*(rival.index%2==0?1:-1)*pace*dt;
                Move(ref rival.feet,sideways,0);
                if((rival.feet-before).sqrMagnitude<.000001f)Move(ref rival.feet,-sideways,0);
            }
            RivalFace(rival,rival.feet-before,dt);
        }

        void RivalTravel(Rival rival,RivalMind mind,float dt)
        {
            rival.warning=false;mind.committed=false;rival.burst=0;
            rival.aim=Mathf.MoveTowards(rival.aim,0,dt*3);
            rival.pitch=Mathf.MoveTowards(rival.pitch,0,dt*90);
            if(rival.cargo!=null || rival.mode==RivalMode.Retreat || rival.mode==RivalMode.Escape)
            {
                rival.mode=RivalMode.Retreat;
                var dest=rival.exit.position;
                if(FlatDistance(rival.feet,dest)<rules.exitRadius*.70f)
                {
                    rival.mode=RivalMode.Escape;
                    rival.progress+=dt/rival.stats.extractionSeconds;
                    if(rival.progress>=1){rival.mode=RivalMode.Gone;rival.Visible=false;}
                }
                else {rival.progress=0;WalkRival(rival,mind,dest,rival.stats.speed*1.13f,1.4f,dt);}
                rival.crouch=Mathf.MoveTowards(rival.crouch,0,dt*3);
                return;
            }
            if(!CanClaim(rival.target))ChooseRivalCache(rival,mind);
            if(rival.target==null)return;
            var cache=rival.target;
            if(FlatDistance(rival.feet,cache.position)>2.2f)
            {
                rival.mode=RivalMode.Seek;rival.progress=0;
                rival.crouch=Mathf.MoveTowards(rival.crouch,0,dt*3);
                WalkRival(rival,mind,cache.position,rival.stats.speed,2.05f,dt);
                return;
            }
            if(!RivalSight(rival.Head,cache.position+Vector3.up*1.03f))
            {
                WalkRival(rival,mind,cache.position,rival.stats.speed*.65f,1.45f,dt);
                return;
            }
            rival.mode=RivalMode.Search;
            RivalFace(rival,cache.position-rival.feet,dt);
            rival.crouch=Mathf.MoveTowards(rival.crouch,1,dt*2.8f);
            rival.progress+=dt/rival.stats.searchSeconds;
            if(rival.progress>=1)
            {
                bool taken=Claim(rival);
                rival.progress=0;
                if(taken){rival.target=null;rival.mode=RivalMode.Retreat;}
                else ChooseRivalCache(rival,mind);
            }
        }

        void RivalEngage(Rival rival,RivalMind mind,float distance,float dt)
        {
            rival.mode=RivalMode.Engage;
            rival.progress=0;
            rival.aim=Mathf.MoveTowards(rival.aim,1,dt*3.5f);
            rival.crouch=Mathf.MoveTowards(rival.crouch,rival.Heavy?.48f:0,dt*2);
            var aimTarget=mind.committed || rival.burst>0?rival.aimPoint:Eye;
            RivalFace(rival,aimTarget-rival.Shoulder,dt);
            // Alternate between a short planted burst and a side step. Position is never teleported.
            if(!rival.warning && rival.burst==0 && distance>8)
            {
                var to=Eye-rival.feet;to.y=0;
                var flank=Vector3.Cross(Vector3.up,to.normalized)*(rival.index%2==0?1:-1);
                Move(ref rival.feet,flank*(rival.stats.speed*.48f*dt),0);
                RivalFace(rival,to,dt);
            }
            var sight=aimTarget-rival.Shoulder;
            float elevation=Mathf.Atan2(sight.y,new Vector2(sight.x,sight.z).magnitude)*Mathf.Rad2Deg;
            rival.pitch=Mathf.MoveTowards(rival.pitch,Mathf.Clamp(elevation,-72,72),dt*180);
            if(rival.burst>0)
            {
                rival.volley-=dt;
                if(rival.volley<=0)
                {
                    rival.burst--;rival.volley=.145f;
                    FireRival(rival,rival.aimPoint);
                    rival.recoil=1;
                    if(rival.burst==0)mind.cooldown=rival.stats.cooldown;
                }
                return;
            }
            if(mind.cooldown>0)return;
            if(!rival.warning)
            {
                rival.warning=true;rival.timer=rival.stats.alertDelay;mind.committed=false;
                Sound?.Invoke("rivalAlert");
            }
            rival.timer=Mathf.Max(0,rival.timer-dt);
            if(!mind.committed)
            {
                rival.aimPoint=Eye;
                mind.committed=rival.timer<=.33f;
            }
            if(rival.timer<=0)
            {
                rival.warning=false;rival.burst=rival.stats.burst;rival.volley=0;
            }
        }

        void StepRivals(float dt)
        {
            foreach(var rival in Rivals)
            {
                var mind=rivalMinds[rival];
                rival.recoil=Mathf.Max(0,rival.recoil-dt*8);
                rival.hit=Mathf.Max(0,rival.hit-dt*6);
                rival.jam=Mathf.Max(0,rival.jam-dt);
                mind.cooldown=Mathf.Max(0,mind.cooldown-dt);
                mind.disengage=Mathf.Max(0,mind.disengage-dt);
                if(rival.hp<=0)
                {
                    rival.mode=RivalMode.Down;rival.warning=false;rival.burst=0;
                    rival.Visible=false;rival.speed=0;
                    rival.down=Mathf.MoveTowards(rival.down,1,dt/0.75f);
                    continue;
                }
                if(rival.mode==RivalMode.Gone){rival.Visible=false;continue;}
                rival.previous=rival.feet;
                float distance=FlatDistance(rival.feet,Eye);
                rival.Visible=RivalSight(Eye,rival.Chest)||RivalSight(Eye,rival.Head);
                var toward=Eye-rival.feet;toward.y=0;
                var forward=Quaternion.Euler(0,rival.yaw,0)*Vector3.forward;
                bool front=Vector3.Dot(forward,toward.normalized)>.25f;
                float seeRange=rival.stats.range*(Crouched && rival.aware<=0?.67f:1);
                bool sees=rival.Visible && distance<seeRange && (front || distance<10 || rival.aware>0)
                    && RivalSight(rival.Shoulder,Eye);
                if(rival.hit>0){rival.aware=4;rival.priorTarget=Eye;}
                else rival.aware=Mathf.Max(0,rival.aware-dt);
                if(sees){rival.aware=3.2f;rival.priorTarget=Eye;}
                // Break the firing sequence immediately on lost sight or EMP interference.
                if(!sees || rival.jam>0)
                {
                    rival.warning=false;rival.burst=0;mind.committed=false;
                    mind.cooldown=Mathf.Max(mind.cooldown,.34f);
                }
                bool combat=sees && rival.jam<=0 && mind.disengage<=0;
                if(combat)
                {
                    mind.combat+=dt;
                    if(mind.combat>5.2f)
                    {
                        mind.disengage=3.8f;mind.combat=0;
                        rival.warning=false;rival.burst=0;
                        rival.mode=rival.cargo==null?RivalMode.Seek:RivalMode.Retreat;
                    }
                    else RivalEngage(rival,mind,distance,dt);
                }
                else
                {
                    mind.combat=Mathf.Max(0,mind.combat-dt);
                    if(rival.mode==RivalMode.Engage)rival.mode=rival.cargo==null?RivalMode.Seek:RivalMode.Retreat;
                    RivalTravel(rival,mind,dt);
                    if(rival.aware>0)RivalFace(rival,rival.priorTarget-rival.feet,dt);
                }
                float walked=FlatDistance(rival.feet,rival.previous);
                rival.gait+=walked;
                rival.speed=Mathf.Lerp(rival.speed,walked/Mathf.Max(dt,.0001f),1-Mathf.Exp(-dt*12));
            }
        }
    }
}
