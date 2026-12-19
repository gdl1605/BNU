using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        public bool OnPlayerTarget {get;private set;}
        bool previousPlayerHit;
        float protectionNotice;

        // Hit volumes follow the authoritative round, including its current eye
        // height and floor height. The host performs every damage calculation.
        bool PeerBody(Vector3 direction,ref float nearest,out bool critical)
        {
            var peer=Opponent;
            float crouch=Mathf.Clamp01(peer.Stance);
            bool slide=peer.Sliding;
            var rotation=Quaternion.Euler(0,peer.Yaw,0);
            var feet=new Vector3(peer.Eye.x,peer.Height,peer.Eye.z);
            var hip=feet+Vector3.up*(.94f-.47f*crouch);
            var shoulder=peer.Eye-Vector3.up*.26f;
            bool found=false;critical=false;
            float width=peer.Role.id=="rock"?1.08f:peer.Role.id=="swift"?.94f:1;
            if(RivalEllipsoid(Eye,direction,peer.Eye,rotation,new Vector3(.145f,.17f,.155f),ref nearest))
            {found=true;critical=true;}
            float torsoHeight=Mathf.Max(.18f,(shoulder.y-hip.y)*.5f+.09f);
            if(RivalEllipsoid(Eye,direction,(hip+shoulder)*.5f,rotation,
                new Vector3(.235f*width,torsoHeight,.17f),ref nearest))
            {found=true;critical=false;}
            if(RivalEllipsoid(Eye,direction,hip,rotation,new Vector3(.205f*width,.18f,.16f),ref nearest))
            {found=true;critical=false;}
            var travel=slide?Quaternion.LookRotation(peer.SlideDir):rotation;
            for(int side=-1;side<=1;side+=2)
            {
                var legHip=hip+rotation*new Vector3(side*.11f,0,0);
                var knee=feet+travel*new Vector3(side*.12f,.52f-.26f*crouch,slide?.36f:.24f*crouch);
                var ankle=feet+travel*new Vector3(side*.12f,.105f,slide?.45f:0);
                bool thigh=RivalLimb(Eye,direction,legHip,knee,.12f*width,.13f,ref nearest);
                bool shin=RivalLimb(Eye,direction,knee,ankle,.092f,.105f,ref nearest);
                if(thigh || shin){found=true;critical=false;}
                var upper=shoulder+rotation*new Vector3(side*.205f,0,0);
                var elbow=shoulder+rotation*new Vector3(side*.245f,-.24f,.17f);
                var hand=shoulder+rotation*new Vector3(side<0?-.015f:.12f,-.12f,side<0?.49f:.31f);
                bool arm=RivalLimb(Eye,direction,upper,elbow,.085f,.09f,ref nearest);
                bool forearm=RivalLimb(Eye,direction,elbow,hand,.07f,.075f,ref nearest);
                if(arm || forearm){found=true;critical=false;}
            }
            return found;
        }

        public bool PlayerShot(Vector3 direction,ref float distance,bool fire,int damage)
        {
            OnPlayerTarget=false;
            if(Opponent==null || Opponent.Result!=Outcome.Active || Opponent.Hp<=0 || Result!=Outcome.Active)
                return false;
            float length=direction.magnitude;
            if(length<.0001f)return false;
            direction/=length;
            float nearest=WallDistance(Eye,direction,distance);
            if(!PeerBody(direction,ref nearest,out bool critical))return false;
            distance=nearest;OnPlayerTarget=true;
            if(fire)StrikePeer(damage,Eye+direction*nearest,critical,false);
            return true;
        }

        public bool PlayerMelee(Vector3 forward,bool heavy,bool fire)
        {
            OnPlayerTarget=false;
            if(Opponent==null || Opponent.Result!=Outcome.Active || Opponent.Hp<=0 || Result!=Outcome.Active)
                return false;
            float magnitude=forward.magnitude;
            if(magnitude<.0001f)return false;
            forward/=magnitude;
            // Sample the visible head, upper chest and hip so a low stance can
            // be reached at close range while a solid wall still shields it.
            Vector3 point=Vector3.zero;
            float nearest=heavy?3.9f:3.25f;
            for(int i=0;i<3;i++)
            {
                var at=Opponent.Eye-Vector3.up*(i==0?0:i==1?.32f:.66f);
                var offset=at-Eye;
                float range=offset.magnitude;
                if(range<.0001f || range>nearest || Vector3.Dot(forward,offset/range)<(heavy?.81f:.59f))continue;
                if(WallDistance(Eye,offset/range,range)<range)continue;
                point=at;nearest=range;OnPlayerTarget=true;
            }
            if(OnPlayerTarget && fire)StrikePeer(heavy?82:42,point,false,true);
            return OnPlayerTarget;
        }

        void StrikePeer(int damage,Vector3 point,bool critical,bool melee)
        {
            var peer=Opponent;
            if(peer.Hp<=0 || peer.Result!=Outcome.Active)return;
            if(peer.PlayerProtected)
            {
                if(Clock>=protectionNotice){Sound?.Invoke("ping");protectionNotice=Clock+.35f;}
                return;
            }
            // Friendly-room rifles take about five torso hits. A precision
            // rifle takes two torso hits, while its headshot can finish a duel.
            float baseDamage=melee?damage:Mathf.Min(damage*.67f,peer.MaxHp*.72f);
            int dealt=Mathf.Max(1,Mathf.RoundToInt(baseDamage*(critical?1.65f:1)));
            dealt=Math.Min(dealt,peer.Hp);
            bool repeat=previousPlayerHit && HitTime>.26f && hitBot==null;
            HitDamage=repeat?HitDamage+dealt:dealt;
            Critical=critical || (repeat && Critical);
            HitPoint=point;HitTime=.36f;
            RivalHit=true;previousPlayerHit=true;hitBot=null;
            if(critical)PrecisionHits++;
            PeerDamage+=dealt;PeerHits++;
            peer.Hp-=dealt;
            peer.Hurt=1;peer.ThreatTime=.85f;
            var source=Eye-peer.Eye;
            peer.ThreatAngle=Mathf.Atan2(source.x,source.z)*Mathf.Rad2Deg;
            peer.Sound?.Invoke("damage");
            peer.CloseSearch();peer.Progress=0;
            Destroyed=peer.Hp==0;
            Impact?.Invoke(point,Destroyed?10:4);
            Sound?.Invoke(Destroyed?"rivalDown":"hit");
            if(Destroyed)
            {
                peer.Result=Outcome.Down;
                peer.Aiming=false;peer.Sprinting=false;
                Tell("对手倒地");
            }
        }
    }
}
