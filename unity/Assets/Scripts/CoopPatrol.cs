using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        static bool CoopAlive(Round player)=>player!=null && player.Result==Outcome.Active && player.Hp>0;

        bool CoopVisible(Bot bot,Round player)
        {
            if(!CoopAlive(player))return false;
            var delta=player.Eye-bot.position;
            float distance=delta.magnitude;
            float sight=player.HighRisk?player.rules.operation.highRiskSpotRange:23;
            if(player.Crouched && !bot.alert && bot.investigate<=0)sight*=.64f;
            float limit=bot.spec.id=="hunter"?75:bot.alert || bot.investigate>0?37:sight;
            return distance<limit && (distance<.0001f ||
                player.WallDistance(bot.position,delta/distance,distance)>=distance);
        }

        Round CoopDroneTarget(Bot bot)
        {
            bool a=CoopAlive(this),b=CoopAlive(Opponent);
            if(!a)return b?Opponent:null;
            if(!b)return this;
            bool seesA=CoopVisible(bot,this),seesB=CoopVisible(bot,Opponent);
            if(seesA!=seesB)return seesA?this:Opponent;
            return (Eye-bot.position).sqrMagnitude<=(Opponent.Eye-bot.position).sqrMagnitude?this:Opponent;
        }

        // Return the first intersection in this simulation step, including a
        // projectile which starts inside a player's existing .8m damage sphere.
        static bool CoopBoltHit(Round player,Vector3 from,Vector3 direction,ref float nearest)
        {
            if(!CoopAlive(player))return false;
            var offset=from-player.Eye;
            float outside=offset.sqrMagnitude-.64f;
            float projection=Vector3.Dot(offset,direction);
            float discriminant=projection*projection-outside;
            if(discriminant<0)return false;
            float entry=outside<=0?0:-projection-Mathf.Sqrt(discriminant);
            if(entry<0 || entry>=nearest)return false;
            nearest=entry;
            return true;
        }

        // Only seat zero calls this after both personal movement steps. Every
        // patrol and shared projectile advances once in the host's fixed step.
        public void CoopPatrol(float dt)
        {
            foreach(var bot in Bots)
            {
                var target=CoopDroneTarget(bot);
                if(target!=null)target.Patrol(bot,dt);
            }
            for(int i=Bolts.Count-1;i>=0;i--)
            {
                var bolt=Bolts[i];
                bolt.life-=dt;
                if(bolt.life<=0){Bolts.RemoveAt(i);continue;}
                float travel=bolt.spec.speed*dt;
                var from=bolt.position;
                float nearest=WallDistance(from,bolt.direction,travel);
                bool blocked=nearest<travel;
                Round hit=null;
                if(CoopBoltHit(this,from,bolt.direction,ref nearest))hit=this;
                if(CoopBoltHit(Opponent,from,bolt.direction,ref nearest))hit=Opponent;
                if(hit!=null)
                {
                    bolt.position=from+bolt.direction*nearest;
                    Bolts.RemoveAt(i);
                    if(hit.Dash>0 || hit.PlayerProtected)continue;
                    hit.ThreatTime=.85f;
                    hit.ThreatAngle=Mathf.Atan2(-bolt.direction.x,-bolt.direction.z)*Mathf.Rad2Deg;
                    hit.Hp=Math.Max(0,hit.Hp-bolt.spec.damage);
                    hit.Hurt=1;
                    hit.Sound?.Invoke("damage");
                    // Zero HP stays Active while the partner can still provide aid.
                    continue;
                }
                if(blocked){Bolts.RemoveAt(i);continue;}
                bolt.position=from+bolt.direction*travel;
            }
        }
    }
}
