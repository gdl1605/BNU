using UnityEngine;
using static Bnu.Campus;
using static Bnu.Command;
namespace Bnu
{
    public struct Attack
    {
        public float reach,interval;
        public float damage;
        public int monster;
        public Attack(float reach,float interval,float damage,int monster){
            this.reach=reach;this.interval=interval;this.damage=damage;this.monster=monster;
        }
        public static Attack For(Item weapon,bool thrown){
            switch(weapon){
                case Item.Chalk:return new Attack(48,.5f,9.5f,25);
                case Item.Pen:return new Attack(2.6f,.8f,22,50);
                case Item.Book:return thrown?new Attack(36,1.5f,25,40):new Attack(3,1.2f,25,45);
                case Item.Critter:return new Attack(55,.10f,10f,10);
                default:return default;
            }
        }
    }
    public sealed partial class CampusGame
    {
        public static readonly string[] Gear={"空手","粉笔","签字笔","书","个人课表","学生卡","小怪模型"};
        public const float ChalkSpeed=24f,ChalkUp=1.6f,ChalkGravity=12f,ChalkPreviewMaxLen=7.5f;
        sealed class ChalkShot { public Runner owner; public Vector3 pos,vel; public float age; public GameObject view; }
        sealed class CritterBolt { public Vector3 start,end; public float age,life; public GameObject view; }
        readonly System.Collections.Generic.List<ChalkShot> chalks=new System.Collections.Generic.List<ChalkShot>();
        readonly System.Collections.Generic.List<CritterBolt> bolts=new System.Collections.Generic.List<CritterBolt>();
        public static void ChalkLaunch(Runner p,out Vector3 origin,out Vector3 velocity){
            var q=Quaternion.Euler(p.pitch,p.yaw,0);
            var fwd=q*Vector3.forward;
            var right=q*Vector3.right;
            var eye=p.pos+Vector3.up*(1.62f+p.jumpY);
            origin=p.pos+Vector3.up*(1.46f+p.jumpY)+fwd*.35f+right*.14f;
            var dir=((eye+fwd*14f)-origin).normalized;
            velocity=dir*ChalkSpeed+Vector3.up*ChalkUp;
        }
        void ClearChalks(){
            foreach(var s in chalks)if(s.view)Destroy(s.view);
            chalks.Clear();
            foreach(var b in bolts)if(b.view)Destroy(b.view);
            bolts.Clear();
        }
        void SpawnCritterBolt(Runner p,Vector3 targetPt){
            var q=Quaternion.Euler(p.pitch,p.yaw,0);
            var fwd=q*Vector3.forward;
            var right=q*Vector3.right;
            var up=q*Vector3.up;
            Vector3 muzzle=p.pos+Vector3.up*(1.62f+p.jumpY)+fwd*.58f+(p.aiming?up*(-.04f):(right*.18f-up*.14f));
            Color col=p.critterKind==1?new Color(1f,.58f,.78f):p.critterKind==2?new Color(.98f,.92f,.68f):p.critterKind==3?new Color(.74f,.92f,1f):new Color(1f,.86f,.28f);
            var g=Map.Part(PrimitiveType.Sphere,muzzle,new Vector3(.055f,.055f,.24f),col);
            Vector3 d=targetPt-muzzle;
            if(d.sqrMagnitude>0.01f)g.transform.rotation=Quaternion.LookRotation(d);
            bolts.Add(new CritterBolt{start=muzzle,end=targetPt,age=0f,life=Mathf.Clamp(d.magnitude/95f,0.045f,0.16f),view=g});
        }
        void StepBolts(float dt){
            for(int i=bolts.Count-1;i>=0;i--){
                var b=bolts[i];b.age+=dt;
                if(b.age>=b.life){if(b.view)Destroy(b.view);bolts.RemoveAt(i);}
                else if(b.view)b.view.transform.position=Vector3.Lerp(b.start,b.end,b.age/b.life);
            }
        }
        void LaunchChalk(Runner p){
            ChalkLaunch(p,out var origin,out var vel);
            var g=new GameObject("ChalkShot");
            g.transform.SetParent(transform);
            g.transform.position=origin;
            g.transform.rotation=Quaternion.LookRotation(vel);
            Map.Part(PrimitiveType.Cylinder,Vector3.zero,new Vector3(.028f,.085f,.028f),new Color(.97f,.97f,.95f),g.transform).transform.localRotation=Quaternion.Euler(90,0,0);
            Map.Part(PrimitiveType.Cylinder,new Vector3(0,0,-.015f),new Vector3(.031f,.034f,.031f),new Color(1f,.68f,.14f),g.transform).transform.localRotation=Quaternion.Euler(90,0,0);
            chalks.Add(new ChalkShot{owner=p,pos=origin,vel=vel,view=g});
        }
        public void StepChalks(float dt){
            StepBolts(dt);
            if(chalks.Count==0)return;
            var attack=Attack.For(Item.Chalk,false);
            int steps=Mathf.Max(1,Mathf.CeilToInt(dt/0.02f));
            float h=dt/steps;
            for(int i=chalks.Count-1;i>=0;i--){
                var s=chalks[i];
                bool done=false;
                for(int k=0;k<steps&&!done;k++){
                    s.age+=h;
                    s.vel.y-=ChalkGravity*h;
                    Vector3 next=s.pos+s.vel*h;
                    if(next.y<=0.04f||s.age>3.0f||!Map.ProjectileClear(s.pos,next)){done=true;break;}
                    foreach(var target in players){
                        if(target==s.owner||target.team==s.owner.team||!target.Walking||target.grace>0)continue;
                        float ty=next.y-(target.pos.y+target.jumpY);
                        if(ty<-0.05f||ty>1.82f)continue;
                        float dx=next.x-target.pos.x,dz=next.z-target.pos.z;
                        if(dx*dx+dz*dz<=0.48f*0.48f){
                            Damage(target,attack.damage);
                            s.owner.Tell("命中 P"+(target.id+1)+"   −"+attack.damage,.9f);
                            s.owner.hitTimer=.2f;
                            done=true;break;
                        }
                    }
                    if(done)break;
                    foreach(var a in crowd){
                        if(a.student||a.warden||a.health<=0)continue;
                        bool isCritter=a.monster||a.wild;
                        float rad=isCritter?0.68f*a.size:0.48f;
                        float maxH=isCritter?1.85f*a.size:1.85f;
                        if(next.y<-0.05f||next.y>maxH)continue;
                        float dx=next.x-a.pos.x,dz=next.z-a.pos.z;
                        if(dx*dx+dz*dz<=rad*rad){
                            if(isCritter){
                                a.health-=attack.monster;
                                s.owner.Tell(a.health<=0?(a.Title+" 已击倒"):(a.Title+"  −"+attack.monster),.85f);
                            }else{
                                a.frozenUntil=time+2.5f;a.rooted=false;
                                s.owner.Tell(a.Title+"  眩晕",1);
                            }
                            s.owner.hitTimer=.2f;
                            done=true;break;
                        }
                    }
                    s.pos=next;
                }
                if(done){
                    if(s.view)Destroy(s.view);
                    chalks.RemoveAt(i);
                }else if(s.view){
                    s.view.transform.position=s.pos;
                    s.view.transform.Rotate(720f*dt,380f*dt,0);
                }
            }
        }
        void EquipAndAttack(Runner p){
            if(p.selfStun>0f){p.aiming=false;return;}
            var input=p.input;
            var prevWep=p.weapon;
            if(input.Has(One)&&p.ammo>0)p.weapon=Item.Chalk;
            if(input.Has(Two)&&p.pen)p.weapon=Item.Pen;
            if(input.Has(Three)&&p.bookOwned)p.weapon=Item.Book;
            if(input.Has(Four)&&p.critterKind>=0)p.weapon=Item.Critter;
            if(p.weapon!=prevWep&&prevWep==Item.Critter){p.critterReload=0f;p.aiming=false;}
            if(input.Has(Drink)&&p.cup){p.cup=false;p.coffee=600;p.Tell("咖啡生效，冲刺消耗减半");}

            if(p.weapon==Item.Critter){
                if(p.critterKind<0){p.weapon=Item.Empty;p.aiming=false;return;}
                int magCap=Runner.CritterMagCap(p.critterKind);
                bool wantsReload=input.Has(Next)&&p.critterMag<magCap&&p.critterReload<=0f;
                if(wantsReload||(input.Has(Hit)&&p.critterMag<=0&&p.critterReload<=0f)){
                    p.critterReload=Runner.CritterReloadTime;
                    p.aiming=false;
                    p.Tell(p.critterKind==2?"挤压换弹中…":p.critterKind==3?"拉尾回弹叫两声换弹中…":"转身捧腹大笑换弹中…",1.4f);
                    return;
                }
                p.aiming=p.critterReload<=0f&&input.Has(Throw);
                if(p.critterReload>0f||p.cooldown>0f||!input.Has(Hit)||p.critterMag<=0)return;
                var cOrigin=p.pos+Vector3.up*(1.62f+p.jumpY);
                if(p.critterKind==3){
                    // 奶鼠喷子：一次发射 3 发散射弹丸，近距离（<=7.5m）每发 35 伤害（3×35=105 一枪秒杀），距离越远散射越开、单弹伤害线性衰减至 10
                    p.critterMag--;
                    p.cooldown=.62f;p.attackAnim=.16f;p.fireRecoil=1.45f;p.ranged=true;p.serial++;
                    float spread=p.aiming?2.1f:3.9f;
                    float sTol=p.aiming?.05f:.10f;
                    float[] yawOff={0f,-0.88f,0.88f};
                    float[] pitchOff={-0.55f,0.50f,0.50f};
                    int pelletsHit=0,totalDmg=0;
                    string lastHitTitle="";bool lastKilled=false;
                    for(int k=0;k<3;k++){
                        var rFwd=Quaternion.Euler(p.pitch+pitchOff[k]*spread,p.yaw+yawOff[k]*spread,0)*Vector3.forward;
                        float rBest = Map.ShotRange(cOrigin,rFwd,42f);
                        bool PelletLock(Vector3 pos,float radius,float height){
                            Vector3 diff=pos+Vector3.up*height-cOrigin;
                            float d=Vector3.Dot(diff,rFwd);
                            if(d<0||d>rBest)return false;
                            var offset=diff-rFwd*d;
                            offset.y=Mathf.Sign(offset.y)*Mathf.Max(0,Mathf.Abs(offset.y)-height*.72f);
                            if(offset.magnitude>radius+sTol||!Map.ClearGround(p.pos,pos))return false;
                            rBest=d;return true;
                        }
                        Runner rPlayer=null;Walker rNpc=null;
                        foreach(var target in players){
                            if(target.team!=p.team&&target.Walking&&target.grace<=0&&PelletLock(target.pos,.37f,.98f))rPlayer=target;
                        }
                        foreach(var a in crowd){
                            if(a.student||a.warden||a.health<=0)continue;
                            bool isC=a.monster||a.wild;
                            if(PelletLock(a.pos,isC?.58f*a.size:.39f,isC?.85f*a.size:.98f))rNpc=a;
                        }
                        Vector3 pHitPt=cOrigin+rFwd*Mathf.Min(rBest,42f);
                        SpawnCritterBolt(p,pHitPt);
                        int dmg=rBest<=7.5f?35:Mathf.RoundToInt(Mathf.Lerp(35f,10f,Mathf.Clamp01((rBest-7.5f)/24.5f)));
                        if(rNpc!=null){
                            pelletsHit++;
                            if(rNpc.monster||rNpc.wild){
                                rNpc.health-=dmg;totalDmg+=dmg;lastHitTitle=rNpc.Title;
                                if(rNpc.health<=0)lastKilled=true;
                            }else{
                                rNpc.frozenUntil=time+2.5f;rNpc.rooted=false;lastHitTitle=rNpc.Title+" 眩晕";
                            }
                        }else if(rPlayer!=null){
                            pelletsHit++;totalDmg+=dmg;lastHitTitle="P"+(rPlayer.id+1);
                            Damage(rPlayer,dmg);
                            if(!rPlayer.Walking)lastKilled=true;
                        }
                    }
                    if(pelletsHit>0){
                        p.hitTimer=.20f;
                        p.Tell(lastKilled?(lastHitTitle+" 一枪击倒 ("+pelletsHit+"弹 −"+totalDmg+")"):totalDmg>0?(lastHitTitle+"  −"+totalDmg+" ("+pelletsHit+"弹)"):lastHitTitle,.85f);
                    }
                    return;
                }
                var catk=Attack.For(Item.Critter,false);
                p.critterMag--;
                p.cooldown=catk.interval;p.attackAnim=.10f;p.fireRecoil=1f;p.ranged=true;p.serial++;
                var cFwd=Quaternion.Euler(p.pitch,p.yaw,0)*Vector3.forward;
                float cBest = Map.ShotRange(cOrigin,cFwd,catk.reach);
                float tol=p.aiming?.06f:.12f;
                bool CritterLock(Vector3 pos,float radius,float height){
                    Vector3 diff=pos+Vector3.up*height-cOrigin;
                    float d=Vector3.Dot(diff,cFwd);
                    if(d<0||d>cBest)return false;
                    var offset=diff-cFwd*d;
                    offset.y=Mathf.Sign(offset.y)*Mathf.Max(0,Mathf.Abs(offset.y)-height*.72f);
                    if(offset.magnitude>radius+tol||!Map.ClearGround(p.pos,pos))return false;
                    cBest=d;return true;
                }
                Runner cPlayer=null;Walker cNpc=null;
                foreach(var target in players){
                    if(target.team!=p.team&&target.Walking&&target.grace<=0&&CritterLock(target.pos,.37f,.98f))cPlayer=target;
                }
                foreach(var a in crowd){
                    if(a.student||a.warden||a.health<=0)continue;
                    bool isC=a.monster||a.wild;
                    if(CritterLock(a.pos,isC?.58f*a.size:.39f,isC?.85f*a.size:.98f))cNpc=a;
                }
                Vector3 hitPt=cOrigin+cFwd*Mathf.Min(cBest,46f);
                SpawnCritterBolt(p,hitPt);
                if(cNpc!=null){
                    if(cNpc.monster||cNpc.wild){
                        cNpc.health-=catk.monster;
                        p.Tell(cNpc.health<=0?(cNpc.Title+" 已击倒"):(cNpc.Title+"  −"+catk.monster),.65f);
                    }else{
                        cNpc.frozenUntil=time+2.5f;cNpc.rooted=false;
                        p.Tell(cNpc.Title+"  眩晕",.8f);
                    }
                    p.hitTimer=.16f;
                }else if(cPlayer!=null){
                    Damage(cPlayer,catk.damage);
                    p.Tell("命中 P"+(cPlayer.id+1)+"   −"+catk.damage,.65f);
                    p.hitTimer=.16f;
                }
                return;
            }
            p.aiming=false;

            bool thrown=p.weapon==Item.Book&&input.Has(Throw);
            if(p.cooldown>0||(!thrown&&!input.Has(Hit))||p.weapon==Item.Empty)return;
            if(p.weapon==Item.Chalk && p.ammo<=0)return;
            var attack=Attack.For(p.weapon,thrown);
            p.ranged=thrown||p.weapon==Item.Chalk;
            if(p.weapon==Item.Chalk){
                p.ammo--;
                p.cooldown=attack.interval;p.attackAnim=.36f;p.serial++;
                LaunchChalk(p);
                return;
            }
            p.cooldown=attack.interval;p.attackAnim=.23f;p.serial++;
            var origin=p.pos+Vector3.up*1.55f;
            var forward=Quaternion.Euler(p.pitch,p.yaw,0)*Vector3.forward;
            float best=attack.reach;
            bool LockOn(Vector3 pos,float radius,float height){
                Vector3 diff=pos+Vector3.up*height-origin;
                float d=Vector3.Dot(diff,forward);
                if(d<0||d>best)return false;
                var offset=diff-forward*d;
                offset.y=Mathf.Sign(offset.y)*Mathf.Max(0,Mathf.Abs(offset.y)-height*.69f);
                if(offset.magnitude>radius+(p.ranged?.09f:.63f)||!Map.Clear(p.pos,pos))return false;
                best=d;return true;
            }
            Runner player=null;Walker npc=null;
            foreach(var target in players){
                if(target.team!=p.team && target.Walking && target.grace<=0 && LockOn(target.pos,.37f,.98f))player=target;
            }
            foreach(var a in crowd){
                if(a.student||a.warden||a.health<=0)continue;
                bool isC=a.monster||a.wild;
                if(LockOn(a.pos,isC?.58f*a.size:.39f,isC?a.size:.98f))npc=a;
            }
            if(npc!=null){
                if(npc.monster||npc.wild){
                    npc.health-=attack.monster;
                    p.Tell(npc.health<=0?(npc.Title+" 已击倒"):(npc.Title+"  −"+attack.monster),.85f);
                }else{
                    bool bind=p.weapon==Item.Pen;
                    npc.frozenUntil=time+(bind?4:2.5f);npc.rooted=bind;
                    p.Tell(npc.Title+(bind?"  定身":"  眩晕"),1);
                }
            }else if(player!=null){
                Damage(player,attack.damage);p.Tell("命中 P"+(player.id+1)+"   −"+attack.damage,.9f);
            }else return;
            p.hitTimer=.2f;
        }
        void Damage(Runner p,float damage){
            if(!p.Walking||p.grace>0)return;
            p.health=Mathf.Max(0,p.health-damage);p.flash=.4f;
            if(p.health>0)return;
            p.Park(Map);p.round.Kill();p.rescuable=!p.round.IsNight;
            if(p.rescuable)Drop(p.pos,Item.Card,p.id);
            foreach(int id in p.cards)Drop(p.pos,Item.Card,id);
            foreach(int room in p.round.Papers)Drop(p.pos,Item.Paper,room);
            if(p.ammo>0)Drop(p.pos,Item.Chalk,p.ammo);
            if(p.pen)Drop(p.pos,Item.Pen,0);
            if(p.bookOwned)Drop(p.pos,Item.Book,0);
            if(p.critterKind>=0)Drop(p.pos,Item.Critter,p.critterKind);
            p.cards.Clear();p.round.Papers.Clear();p.ammo=0;p.weapon=Item.Empty;
            p.pen=p.bookOwned=p.cup=false;p.critterKind=-1;p.critterMag=0;p.critterReload=0f;p.aiming=false;
        }
        void Rescue(Runner p,bool office){
            foreach(var dead in players){
                if(dead.team!=p.team||!dead.rescuable||dead.round.State!=Mode.Dead)continue;
                if(office?p.cash<50:!p.cards.Contains(dead.id))continue;
                if(office)p.cash-=50;
                dead.rescuable=false;dead.round.Revive();dead.health=100;dead.grace=5;dead.pos=Doors[office?10:9];
                foreach(var other in players)other.cards.Remove(dead.id);
                for(int i=loot.Count-1;i>=0;i--)if(loot[i].kind==Item.Card&&loot[i].value==dead.id)RemoveLoot(i);
                dead.Tell("队友已将你救回");p.Tell("已救回 P"+(dead.id+1));return;
            }
            p.Tell("没有符合条件的队友或余额不足");
        }
    }
}
