using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        sealed class Walker {
            public GameObject body;
            public RigJoints rig;
            public Renderer naiwaRenderer;
            public Vector3 pos,home;
            public bool student,monster,warden,wild,atkPoseActive;
            public Rank rank;
            public int room,point,id,health=100,style,critterKind=-1,detourSign=1;
            public bool rooted;
            public bool patrol,back,library;
            public Vector3 other,stuckOrigin;
            public float size=1,stride,stuckTimer,attackTimer,attackDur;
            public Walker next;
            public float phase,speed,frozenUntil,birth,stepPhase,stepWeight;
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
            pos=Map.WalkerStart(pos);
            var g=new GameObject(beast?"夜怪":"校园行人");
            g.transform.SetParent(transform);g.transform.position=pos;
            int id=++entityId;
            int cKind=beast?(kindOverride>=0?kindOverride%NightCast.Length:id%NightCast.Length):-1;
            var a=new Walker {id=id,body=g,pos=pos,home=pos,stuckOrigin=pos,detourSign=(id%2==0?1:-1),phase=Random.Range(0,6.28f),birth=time,monster=beast,critterKind=cKind};
            var rig=beast?CharacterRig.BuildBeast(Map,g.transform,coat,EnsureGlow(),NightCast[cKind]):CharacterRig.BuildHuman(Map,g.transform,role,EnsureGlow());
            a.rig=rig;a.naiwaRenderer=rig.meshRenderer;a.stepPhase=a.phase;
            crowd.Add(a);return a;
        }
        const float DogAttackDur=0.78f,LaughAttackDur=1.28f;
        static void TriggerMonsterAttack(Walker a){
            if(!a.monster&&!a.wild)return;
            if(a.attackTimer>0.06f)return;
            a.attackDur=a.critterKind==2?DogAttackDur:LaughAttackDur;
            a.attackTimer=a.attackDur;
        }
        void UpdateMonsterAttackPose(Walker a,float dt){
            if(!a.naiwaRenderer)return;
            if(a.attackTimer>0f){
                a.attackTimer=Mathf.Max(0f,a.attackTimer-dt);
                float dur=Mathf.Max(0.1f,a.attackDur);
                float u=Mathf.Clamp(1f-a.attackTimer/dur,0f,0.999f);
                if(a.critterKind==2){
                    // 奶狗：用头冲撞
                    Students.SetNaiwaPose(a.naiwaRenderer,2f,u,1f);
                }else{
                    // 奶蛙/奶鼠：捧腹大笑（抱肚+仰身剧烈抽搐+眯眼张大嘴）
                    float env=Mathf.Sin(Mathf.Clamp01(u/0.14f)*Mathf.PI*0.5f)*Mathf.Sin(Mathf.Clamp01((1f-u)/0.18f)*Mathf.PI*0.5f);
                    Students.SetNaiwaPose(a.naiwaRenderer,1f,time*20f+a.phase,env);
                }
                a.stepWeight=0;
                a.atkPoseActive=true;
            }else if(a.atkPoseActive){
                Students.SetNaiwaPose(a.naiwaRenderer,0f,0f,0f);
                a.atkPoseActive=false;
            }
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
                    if(a.wild||a.monster)StopCritter(a);
                    continue;
                }
                Runner focus=null,nearTarget=null;float dist=13,nearDist=2.45f;
                foreach(var p in players){
                    if(!p.Walking)continue;
                    float range=Vector3.Distance(a.pos,p.pos);
                    if(range<nearDist&&Map.Clear(a.pos,p.pos)){nearTarget=p;nearDist=range;}
                    if(p.grace<=0&&range<dist&&Map.Clear(a.pos,p.pos)){focus=p;dist=range;}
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
                        if(dist<2.25f)TriggerMonsterAttack(a);
                        if(dist<1.75f){Damage(focus,34);focus.grace=1.25f;}
                    }else{
                        if(nearTarget!=null&&nearDist<2.25f)TriggerMonsterAttack(a);
                        float angle=time*.42f+a.phase;
                        target=a.home+P(Mathf.Sin(angle)*6.5f,Mathf.Cos(angle*.8f)*5.5f);
                        speed=isDog?1.9f:1.6f;
                    }
                    UpdateMonsterAttackPose(a,dt);
                    bool attacking=a.attackTimer>0f;
                    float moveMul=attacking?(isDog?0.55f:0.35f):1f;
                    var wv=Vector3.ClampMagnitude(target-a.pos,speed*moveMul*dt);
                    Vector3 prevP=a.pos;
                    a.pos=Map.SteerMove(a.pos,wv,ref a.detourSign);
                    Vector3 moved=a.pos-prevP;
                    a.body.transform.position=a.pos;
                    WalkCritter(a,moved.magnitude,dt);
                    Vector3 faceDir=attacking&&(focus!=null||nearTarget!=null)?((focus??nearTarget).pos-a.pos):moved;
                    faceDir.y=0f;
                    if(faceDir.sqrMagnitude>.00001f)a.body.transform.rotation=Quaternion.Slerp(a.body.transform.rotation,Quaternion.LookRotation(faceDir),dt*(attacking?14f:8f));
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
                if(a.monster&&((active&&dist<2.35f)||(nearTarget!=null&&nearDist<2.25f)))TriggerMonsterAttack(a);
                if(active && (a.monster||a.warden)&&dist<1.75f){
                    Damage(focus,a.monster?34:18);focus.grace=1.25f;
                }
                if(a.monster)UpdateMonsterAttackPose(a,dt);
                bool mAttacking=a.monster&&a.attackTimer>0f;
                var desired=a.monster ? SwarmVelocity(a,target-a.pos)*(mAttacking?(a.critterKind==2?0.55f:0.35f):1f)*dt : Vector3.ClampMagnitude(target-a.pos,speed*dt);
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
                    var t=a.body.transform;
                    t.position=a.pos;
                    WalkCritter(a,v.magnitude,dt);
                    Vector3 faceDir=mAttacking&&(focus!=null||nearTarget!=null)?((focus??nearTarget).pos-a.pos):v;
                    faceDir.y=0f;
                    if(faceDir.sqrMagnitude>.00001f)t.rotation=Quaternion.Slerp(t.rotation,Quaternion.LookRotation(faceDir),dt*(mAttacking?14f:8f));
                }else a.body.transform.position=a.pos;
                if(!a.monster && v.sqrMagnitude>.00001f)a.body.transform.rotation=Quaternion.Slerp(a.body.transform.rotation,Quaternion.LookRotation(v),dt*10f);
                if(!a.monster)CharacterRig.Stride(a.rig,time*6.2f+a.phase,Mathf.Clamp01(v.magnitude/(Mathf.Max(dt,.001f)*3f)));
            }
        }
        static void StopCritter(Walker a){
            if(a.stepWeight>0||a.atkPoseActive)Students.SetNaiwaPose(a.naiwaRenderer,0,0,0);
            a.stepWeight=a.attackTimer=0;
            a.atkPoseActive=false;
        }
        static void WalkCritter(Walker a,float distance,float dt){
            if(a.atkPoseActive||dt<=0)return;
            // Ground travel in unscaled model metres, independent of steering and spawn phase.
            float travel=distance/Mathf.Max(.1f,a.size);
            float speed=travel/dt;
            float target=Mathf.SmoothStep(0,.50f,Mathf.InverseLerp(.04f,.8f,speed))
                        +.5f*Mathf.InverseLerp(.8f,3.5f,speed);
            if(a.stepWeight<=0&&target<=0)return;
            a.stepWeight=Mathf.MoveTowards(a.stepWeight,target,dt*9);
            float length=a.critterKind==2?1.32f:a.critterKind==3?.84f:1.10f;
            float cycles=travel/(length*Mathf.Max(.5f,a.stepWeight));
            a.stepPhase=Mathf.Repeat(a.stepPhase+Mathf.Min(cycles,dt*3.8f)*2*Mathf.PI,2*Mathf.PI);
            CharacterRig.CritterStride(a.naiwaRenderer,a.stepPhase,a.stepWeight);
        }
    }
}
