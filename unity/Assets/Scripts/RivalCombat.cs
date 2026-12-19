using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        readonly Dictionary<Rival,DroneSpec> rivalAmmunition=new Dictionary<Rival,DroneSpec>();
        Rival lastRivalHit;

        // Intersect the actual ray with a body ellipsoid instead of a screen-space radius.
        static bool RivalEllipsoid(Vector3 origin,Vector3 direction,Vector3 center,Quaternion turn,
            Vector3 radius,ref float nearest)
        {
            var inverse=Quaternion.Inverse(turn);
            var p=inverse*(origin-center);
            var d=inverse*direction;
            p=new Vector3(p.x/radius.x,p.y/radius.y,p.z/radius.z);
            d=new Vector3(d.x/radius.x,d.y/radius.y,d.z/radius.z);
            float a=Vector3.Dot(d,d),b=Vector3.Dot(p,d),c=Vector3.Dot(p,p)-1;
            float discriminant=b*b-a*c;
            if(discriminant<0)return false;
            float t=(-b-Mathf.Sqrt(discriminant))/a;
            if(t<0)t=(-b+Mathf.Sqrt(discriminant))/a;
            if(t<0 || t>=nearest)return false;
            nearest=t;
            return true;
        }

        static bool RivalLimb(Vector3 origin,Vector3 direction,Vector3 a,Vector3 b,
            float width,float depth,ref float nearest)
        {
            var axis=b-a;
            return RivalEllipsoid(origin,direction,(a+b)*.5f,Quaternion.FromToRotation(Vector3.up,axis),
                new Vector3(width,axis.magnitude*.5f+.045f,depth),ref nearest);
        }

        bool RivalBodyHit(Rival rival,Vector3 direction,ref float nearest,out bool head)
        {
            var rotation=Quaternion.Euler(0,rival.yaw,0);
            float crouch=Mathf.Clamp01(rival.crouch);
            bool found=false;
            head=false;
            float heavy=rival.Heavy?1.09f:1;
            // Head, thorax and pelvis follow the same crouch offsets as the actor's joints.
            if(RivalEllipsoid(Eye,direction,rival.Head,rotation,new Vector3(.145f,.18f,.16f),ref nearest))
            {found=true;head=true;}
            if(RivalEllipsoid(Eye,direction,rival.Chest-Vector3.up*.065f,rotation,
                new Vector3(.245f*heavy,.385f,.18f*heavy),ref nearest))
            {found=true;head=false;}
            var pelvis=rival.feet+Vector3.up*(.88f-.31f*crouch);
            if(RivalEllipsoid(Eye,direction,pelvis,rotation,new Vector3(.215f*heavy,.19f,.165f),ref nearest))
            {found=true;head=false;}
            for(int side=-1;side<=1;side+=2)
            {
                var shoulder=rival.feet+rotation*new Vector3(side*.198f*heavy,1.38f-.31f*crouch,.02f);
                if(RivalEllipsoid(Eye,direction,shoulder,rotation,new Vector3(.113f,.135f,.13f),ref nearest))
                {found=true;head=false;}
                var hip=rival.feet+rotation*new Vector3(side*.11f,.94f-.31f*crouch,0);
                var knee=rival.feet+rotation*new Vector3(side*.12f,.52f-.20f*crouch,.24f*crouch);
                var ankle=rival.feet+rotation*new Vector3(side*.12f,.105f,0);
                bool thigh=RivalLimb(Eye,direction,hip,knee,.12f*heavy,.13f,ref nearest);
                bool shin=RivalLimb(Eye,direction,knee,ankle,.093f*heavy,.105f,ref nearest);
                if(thigh || shin){found=true;head=false;}
            }
            return found;
        }

        public bool RivalShot(Vector3 direction,ref float distance,bool fire,int damage)
        {
            RivalTarget=null;
            float length=direction.magnitude;
            if(length<.0001f)return false;
            direction/=length;
            // The caller supplies the first wall/drone distance. A closer wall remains authoritative.
            float nearest=WallDistance(Eye,direction,distance);
            bool critical=false;
            foreach(var rival in Rivals)
            {
                if(!rival.Active)continue;
                if(!RivalBodyHit(rival,direction,ref nearest,out bool head))continue;
                RivalTarget=rival;critical=head;
            }
            if(RivalTarget==null)return false;
            distance=nearest;
            if(fire)StrikeRival(RivalTarget,damage,Eye+direction*nearest,critical);
            return true;
        }

        public Rival ReachRival(Vector3 forward,bool heavy,float distance)
        {
            Rival best=null;
            float reach=Mathf.Min(distance,heavy?3.9f:3.25f);
            foreach(var rival in Rivals)
            {
                if(!rival.Active)continue;
                var target=rival.Chest;
                var offset=target-Eye;
                float range=offset.magnitude;
                if(range>reach || range<.0001f || Vector3.Dot(forward,offset/range)<(heavy?.81f:.59f))continue;
                if(WallDistance(Eye,offset/range,range)<range)continue;
                reach=range;best=rival;
            }
            return best;
        }

        public void StrikeRival(Rival rival,int damage,Vector3 point,bool critical=false)
        {
            if(rival==null || !rival.Active)return;
            float armor=Mathf.Clamp01(rival.stats.armor/100f);
            float protection=critical?armor*.5f:armor;
            int dealt=Mathf.Max(1,Mathf.RoundToInt(damage*(critical?1.85f:1)*(1-protection)));
            rival.hp=Math.Max(0,rival.hp-dealt);
            rival.hit=1;
            rival.priorTarget=Eye;
            rival.aware=Mathf.Max(rival.aware,2.2f);
            bool repeat=lastRivalHit==rival && RivalHit && HitTime>.26f;
            Critical=critical || (repeat && Critical);
            HitDamage=repeat?HitDamage+dealt:dealt;
            HitPoint=point;HitTime=.36f;
            RivalHit=true;lastRivalHit=rival;
            hitBot=null;
            if(critical)PrecisionHits++;
            Destroyed=rival.hp==0;
            Impact?.Invoke(point,Destroyed?14:5);
            if(!Destroyed){Sound?.Invoke("hit");return;}
            rival.mode=RivalMode.Down;rival.down=0;
            rival.warning=false;rival.burst=0;rival.speed=0;rival.aim=0;
            RivalKills++;
            DropRivalPack(rival);
            Tell("对手倒地   ·   背包可搜索");
            Sound?.Invoke("rivalDown");
        }

        public void FireRival(Rival rival,Vector3 target)
        {
            if(rival==null || !rival.Active)return;
            if(!rivalAmmunition.TryGetValue(rival,out var ammunition))
            {
                ammunition=new DroneSpec {
                    id="rival",pool="chip",damage=rival.stats.damage,
                    speed=rival.stats.bulletSpeed,radius=.06f
                };
                rivalAmmunition.Add(rival,ammunition);
            }
            var origin=rival.Muzzle;
            if(!RivalSight(rival.Shoulder,origin))return;
            var offset=target-origin;
            if(offset.sqrMagnitude<.0001f)return;
            Bolts.Add(new Bolt {
                position=origin,direction=offset.normalized,spec=ammunition,
                life=rival.stats.range/rival.stats.bulletSpeed+.5f
            });
        }
    }
}
