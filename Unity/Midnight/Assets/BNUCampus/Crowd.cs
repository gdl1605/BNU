using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        sealed class Walker {
            public GameObject body;
            public Transform left,right,kneeL,kneeR,armL,armR,elbowL,elbowR,torso,head,tail;
            public Vector3 pos,home;
            public bool student,monster,warden,wild;
            public Rank rank;
            public int room,point,id,health=100,style,critterKind=-1,detourSign=1;
            public bool rooted;
            public bool patrol,back,library;
            public Vector3 other,stuckOrigin;
            public float size=1,stride,stuckTimer;
            public Walker next;
            public float phase,speed,frozenUntil,birth;
            public List<Vector3> road;
            public bool HasRoute=>road!=null;
            public string Title=>(monster||wild)?Students.CritterNames[Mathf.Clamp(critterKind,0,3)]:student?"学生":warden?"楼管":rank==Rank.Monitor?"班委":rank==Rank.Assistant?"助教":"班主任";
        }
        Material eyes;
        readonly List<Walker> crowd=new List<Walker>();
        public int CountEnemies()=>crowd.FindAll(a=>a.monster).Count;
        Material EnsureGlow(){
            if(!eyes){
                var sh=Resources.Load<Shader>("BNUSolid")??Shader.Find("Standard");
                eyes=new Material(sh);
                eyes.color=Color.yellow;
                eyes.EnableKeyword("_EMISSION");
                eyes.SetColor("_EmissionColor",new Color(2.4f,.72f,.05f));
            }
            return eyes;
        }
        static readonly ActorRole[] NightCast={ActorRole.Beast,ActorRole.BeastPink,ActorRole.BeastDog,ActorRole.BeastMouse};
        Walker SpawnWalker(Vector3 pos,Color coat,bool beast=false,ActorRole role=ActorRole.Monitor,int kindOverride=-1){
            var g=new GameObject(beast?"夜怪":"校园行人");
            g.transform.SetParent(transform);g.transform.position=pos;
            int id=++entityId;
            int cKind=beast?(kindOverride>=0?kindOverride%NightCast.Length:id%NightCast.Length):-1;
            var a=new Walker {id=id,body=g,pos=pos,home=pos,stuckOrigin=pos,detourSign=(id%2==0?1:-1),phase=Random.Range(0,6.28f),birth=time,monster=beast,critterKind=cKind};
            var rig=beast?CharacterRig.BuildBeast(Map,g.transform,coat,EnsureGlow(),NightCast[cKind]):CharacterRig.BuildHuman(Map,g.transform,role,EnsureGlow());
            a.left=rig.leftLeg;a.right=rig.rightLeg;a.kneeL=rig.kneeL;a.kneeR=rig.kneeR;
            a.armL=rig.leftArm;a.armR=rig.rightArm;a.elbowL=rig.elbowL;a.elbowR=rig.elbowR;
            a.torso=rig.torso;a.head=rig.head;a.tail=rig.tail;
            crowd.Add(a);return a;
        }
        void RefreshCrowd(){
            int s=Match.Slot;
            if(previousSlot==s && NightStarted==Match.IsNight)return;
            for(int i=crowd.Count-1;i>=0;i--){
                if(crowd[i].monster||crowd[i].wild||crowd[i].student||(crowd[i].patrol&&!Match.IsNight))continue;
                Destroy(crowd[i].body);crowd.RemoveAt(i);
            }
            bool enteringNight=!NightStarted && Match.IsNight;
            if(previousSlot==-2 && !Match.IsNight){StreetPatrols();SpawnWildCritters();}
            else if(!Match.IsNight && crowd.FindAll(x=>x.wild).Count<18)SpawnWildCritters();
            bool dismiss=previousSlot>=0 || Match.IsNight;
            previousSlot=s;NightStarted=Match.IsNight;
            if(enteringNight){
                // At 21:30, teleport all players back to their team spawns so nobody camps East Gate!
                foreach(var p in players){
                    if(p.round.Finished)continue;
                    p.Park(Map);
                    p.study=0;p.jumpY=0;p.jumpVy=0;
                    if(p.round.State==Mode.Lesson||p.round.State==Mode.Forced||p.round.State==Mode.Lecture)
                        p.round.Restore(p.round.Seconds,Mode.Walk,0,0,0,0);
                    p.pos=Campus.Starts[p.team]+P((p.id/teamCount)*1.65f,0);
                    p.yaw=Mathf.Atan2(Doors[5].x-p.pos.x,Doors[5].z-p.pos.z)*Mathf.Rad2Deg;
                    p.grace=5f;
                    p.Tell("21:30 午夜降临 · 全员传回出生地，冲破怪海前往东门撤离！",5.5f);
                }
            }
            for(int room=0;room<4;room++){
                var door=Doors[room];
                int n=Match.IsNight?0:s>=0 && Round.Strong(Match.Schedule[s,room])?4:2;
                for(int j=0;j<n;j++){
                    var a=SpawnWalker(door+P((j%2==0?1:-1)*(8+6*(j/2)),-4-5*(j/2)),
                        Match.IsNight?new Color(.65f,.24f,.82f):new Color(.9f,.22f,.14f),false,
                        Match.IsNight?ActorRole.Warden:ActorRole.Monitor);
                    a.warden=Match.IsNight;a.room=room;
                }
                if(!Match.IsNight){
                    var a=SpawnWalker(door+P(0,-18),new Color(.92f,.55f,.12f),false,
                        room==2?ActorRole.Teacher:ActorRole.Assistant);
                    a.rank=room==2?Rank.Teacher:Rank.Assistant;a.room=room;
                }
                if(!dismiss)continue;
                StudentLoot(door,room);
                for(int j=0;j<3;j++){
                    Vector3 start=door+P(j*2-2,-1);
                    Vector3 target=Match.IsNight?P(98+j*3,202):Doors[(room+1+j%2)%4];
                    var route=Map.Route(start,target);
                    if(route.Count==0)continue;
                    var a=SpawnWalker(start,new Color(.16f,.61f,.75f),false,ActorRole.Student);a.student=true;a.room=room;
                    a.speed=1.53f+j*.23f;a.road=route;
                }
            }
        }
        void TickCrowd(float dt){
            if(Match.IsNight){StreamPack();BinCrowd();}
            for(int i=crowd.Count-1;i>=0;i--){
                var a=crowd[i];
                if((a.monster||a.wild)&&a.health<=0){
                    Drop(a.pos,Item.Critter,Mathf.Clamp(a.critterKind,0,3));
                    if(a.wild){Destroy(a.body);}
                    else{a.body.SetActive(false);a.road=null;a.next=null;reserve.Push(a);}
                    crowd.RemoveAt(i);continue;
                }
                if(a.frozenUntil>time){
                    continue;
                }
                Runner focus=null;float dist=13;
                foreach(var p in players){
                    float range=Vector3.Distance(a.pos,p.pos);
                    if(p.Walking&&p.grace<=0&&range<dist&&Map.Clear(a.pos,p.pos)){focus=p;dist=range;}
                }
                bool active=focus!=null;
                Vector3 target;float speed;
                if(a.wild){
                    bool isDog=a.critterKind==2;
                    float detectRange=12.5f;
                    bool aggro=active&&dist<detectRange&&Vector3.Distance(a.home,focus.pos)<38f;
                    if(aggro){
                        target=focus.pos;
                        speed=isDog?4.0f:3.4f;
                        if(dist<1.75f){Damage(focus,34);focus.grace=1.25f;}
                    }else{
                        float angle=time*.42f+a.phase;
                        target=a.home+P(Mathf.Sin(angle)*6.5f,Mathf.Cos(angle*.8f)*5.5f);
                        speed=isDog?1.9f:1.6f;
                    }
                    var wv=Vector3.ClampMagnitude(target-a.pos,speed*dt);
                    Vector3 prevP=a.pos;
                    a.pos=Map.SteerMove(a.pos,wv,ref a.detourSign);
                    Vector3 moved=a.pos-prevP;
                    float hopRate=aggro?(isDog?9.5f:8.0f):5.6f;
                    float hop=Mathf.Max(0,Mathf.Sin(time*hopRate+a.phase));
                    a.body.transform.position=a.pos+Vector3.up*(hop*hop*.24f*a.size);
                    if(moved.sqrMagnitude>.00001f)a.body.transform.rotation=Quaternion.Slerp(a.body.transform.rotation,Quaternion.LookRotation(moved),dt*8f);
                    continue;
                }
                if(a.HasRoute){
                    if(a.point>=a.road.Count){
                        if(a.monster){
                            Departed++;a.body.SetActive(false);a.road=null;a.next=null;reserve.Push(a);
                        }else{

                            Destroy(a.body);
                        }
                        crowd.RemoveAt(i);continue;
                    }
                    target=a.road[a.point];speed=a.speed;
                    if(Vector3.Distance(a.pos,target)<(a.monster?1.2f:.65f)){a.point++;continue;}
                }else{
                    if(a.patrol){
                        target=a.back?a.home:a.other;
                        if((a.pos-target).sqrMagnitude<1.0f)a.back=!a.back;
                        speed=a.speed;
                    }else{
                        float angle=time*.32f+a.phase;
                        target=a.home+P(Mathf.Sin(angle)*6,Mathf.Cos(angle)*3);
                        speed=1.8f;
                    }
                    float sight=a.library?8:a.patrol?10:12;
                    if(active && dist<sight && Vector3.Distance(target,focus.pos)<(a.patrol?120:24)){
                        target=focus.pos;speed=3.10f+(int)a.rank*.43f;
                        if(dist<1.32f && !a.warden){focus.study=0;focus.Park(Map);focus.round.Catch(a.rank);}
                    }
                }
                if(active && (a.monster||a.warden)&&dist<1.75f){
                    Damage(focus,a.monster?34:18);focus.grace=1.25f;
                }
                var desired=a.monster ? SwarmVelocity(a,target-a.pos)*dt : Vector3.ClampMagnitude(target-a.pos,speed*dt);
                Vector3 oldPos=a.pos;
                a.pos=Map.SteerMove(a.pos,desired,ref a.detourSign);
                var v=a.pos-oldPos;
                // Stuck recovery for students & patrols: flip detour side and re-route around any obstacle.
                if(!a.monster){
                    a.stuckTimer+=dt;
                    if(a.stuckTimer>=0.9f){
                        if((a.pos-a.stuckOrigin).sqrMagnitude<0.28f*0.28f){
                            a.detourSign=-a.detourSign;
                            if(a.HasRoute&&a.road.Count>0){
                                var reroute=Map.Route(a.pos,a.road[a.road.Count-1]);
                                if(reroute.Count>0){a.road=reroute;a.point=0;}
                            }else if(a.patrol){
                                a.back=!a.back;
                            }
                        }
                        a.stuckOrigin=a.pos;a.stuckTimer=0f;
                    }
                }
                if(a.monster){
                    float leap=Mathf.Max(0,Mathf.Sin(time*7.2f+a.phase));
                    var t=a.body.transform;
                    t.position=a.pos+Vector3.up*(leap*leap*.34f*a.size);
                    if(v.sqrMagnitude>.00001f)t.rotation=Quaternion.Slerp(t.rotation,Quaternion.LookRotation(v)*Quaternion.Euler(8*leap,0,Mathf.Sin(time*5+a.phase)*7),dt*8);
                }else a.body.transform.position=a.pos;
                if(!a.monster && v.sqrMagnitude>.00001f)a.body.transform.rotation=Quaternion.Slerp(a.body.transform.rotation,Quaternion.LookRotation(v),dt*10f);
                float moveAmp=a.monster?1f:Mathf.Clamp01(v.magnitude/(Mathf.Max(dt,.001f)*3.0f));
                float cyc=time*(a.monster?7.5f:6.2f)+a.phase;
                float sVal=Mathf.Sin(cyc)*moveAmp;
                float swing=32f*sVal;
                a.left.localRotation=Quaternion.Euler(swing,0,0);
                a.right.localRotation=Quaternion.Euler(-swing,0,0);
                if(!a.monster){
                    if(a.kneeL)a.kneeL.localRotation=Quaternion.Euler(Mathf.Max(0,-sVal)*44f+4f,0,0);
                    if(a.kneeR)a.kneeR.localRotation=Quaternion.Euler(Mathf.Max(0,sVal)*44f+4f,0,0);
                    if(a.armL)a.armL.localRotation=Quaternion.Euler(-swing*.85f,0,4f);
                    if(a.armR)a.armR.localRotation=Quaternion.Euler(swing*.85f,0,-4f);
                    if(a.elbowL)a.elbowL.localRotation=Quaternion.Euler(-28f-Mathf.Max(0,sVal)*26f,0,0);
                    if(a.elbowR)a.elbowR.localRotation=Quaternion.Euler(-34f-Mathf.Max(0,-sVal)*22f,0,0);
                    if(a.torso){
                        a.torso.localPosition=new Vector3(0,.89f+Mathf.Abs(sVal)*.032f,0);
                        a.torso.localRotation=Quaternion.Euler(5f*moveAmp,sVal*5f,0);
                    }
                }else{
                    if(a.armL)a.armL.localRotation=Quaternion.Euler(-swing*.9f,0,0);
                    if(a.armR)a.armR.localRotation=Quaternion.Euler(swing*.9f,0,0);
                }
                if(a.tail)a.tail.localRotation=Quaternion.Euler(0,Mathf.Sin(time*8+a.phase)*22,0);
            }
        }
    }
}
