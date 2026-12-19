using UnityEngine;
namespace Jingshi
{
    public sealed partial class Round
    {
        public readonly bool Coop;
        public int Revives;
        public bool Downed=>Coop && Hp<=0;
        bool helping;
        public bool CanRevive
        {
            get
            {
                if(!Coop || Hp<=0 || Opponent.Hp>0 || !Grounded || !Opponent.Grounded || Opponent.Result!=Outcome.Active)return false;
                var to=Opponent.Eye-Eye;
                return to.sqrMagnitude<=2.65f*2.65f &&
                    (to.sqrMagnitude<.001f || WallDistance(Eye,to.normalized,to.magnitude)>=to.magnitude-.02f);
            }
        }
        public bool TeamInZone=>Coop && Zone!=null && Hp>0 && Opponent.Hp>0 && Grounded && Opponent.Grounded &&
            FlatDistance(Opponent.Eye,Zone.position)<rules.exitRadius;

        public void FallForAid()
        {
            if(!Downed)return;
            CloseSearch();
            Stance=1;Crouched=true;Aiming=Sprinting=Mantling=Sliding=OnContainer=false;
            Dash=Recoil=CutTime=Reload=0;
            NoticeTime=0;
            Near=null;Zone=null;Target=null;
            Eye.y=map.spawn.position.y+Height-rules.operation.crouchHeight;
        }
        void HoldForAid(float dt)
        {
            Gravity(dt);Hurt=Mathf.Max(0,Hurt-dt);
            Stance=1;
            Eye.y=map.spawn.position.y+Height-rules.operation.crouchHeight;
        }
        bool Aid(float dt,bool held)
        {
            if(!CanRevive)
            {
                if(helping){Progress=0;helping=false;}
                return false;
            }
            Near=null;
            if(!helping || !held)Progress=0;
            helping=held;
            if(!held || waitForRelease)return true;
            if(Progress==0)Sound?.Invoke("ping");
            Progress+=dt/2.5f;
            if(Progress<1)return true;
            Revives++;
            Opponent.Hp=Mathf.CeilToInt(Opponent.MaxHp*.55f);
            Opponent.Hurt=0;Opponent.Landing=0;Opponent.DrawTime=.22f;
            Opponent.Tell("队友已扶起你");Tell("救援完成");
            Sound?.Invoke("heal");Opponent.Sound?.Invoke("heal");
            helping=false;Progress=0;waitForRelease=true;
            return true;
        }
    }
}
