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
                default:return default;
            }
        }
    }
    public sealed partial class CampusGame
    {
        public static readonly string[] Gear={"空手","粉笔","签字笔","书","个人课表","学生卡"};
        void EquipAndAttack(Runner p){
            var input=p.input;
            if(input.Has(One)&&p.ammo>0)p.weapon=Item.Chalk;
            if(input.Has(Two)&&p.pen)p.weapon=Item.Pen;
            if(input.Has(Three)&&p.bookOwned)p.weapon=Item.Book;
            if(input.Has(Drink)&&p.cup){p.cup=false;p.coffee=600;p.Tell("咖啡生效，冲刺消耗减半");}
            bool thrown=p.weapon==Item.Book&&input.Has(Throw);
            if(p.cooldown>0||(!thrown&&!input.Has(Hit))||p.weapon==Item.Empty)return;
            if(p.weapon==Item.Chalk && p.ammo<=0)return;
            var attack=Attack.For(p.weapon,thrown);
            p.ranged=thrown||p.weapon==Item.Chalk;
            if(p.weapon==Item.Chalk)p.ammo--;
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
                if(LockOn(a.pos,a.monster?.55f*a.size:.39f,a.monster?a.size:.98f))npc=a;
            }
            if(npc!=null){
                if(npc.monster){
                    npc.health-=attack.monster;
                    p.Tell(npc.health<=0?"灯鼓蛙已击倒":"灯鼓蛙  −"+attack.monster,.85f);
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
            p.cards.Clear();p.round.Papers.Clear();p.ammo=0;p.weapon=Item.Empty;
            p.pen=p.bookOwned=p.cup=false;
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
