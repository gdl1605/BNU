using System;
using UnityEngine;

namespace Jingshi
{
    // The host captures one packet per player. Equipment and immutable round
    // setup come from the room's initial profiles; loot has its own snapshot.
    [Serializable] public sealed class PeerPose
    {
        public Vector3 eye,hitPoint,dashDirection,slideDir,ledge,climbDir,takeOff;
        public string notice;
        public float[] f=new float[30];
        public int[] n=new int[15];
        public int flags;

        public void Capture(Round r)=>r.CapturePeerPose(this);
        public void Apply(Round r,bool local)=>r.ApplyPeerPose(this,local);
    }

    public sealed partial class Round
    {
        public bool PeerSearching;

        // Float layout covers the private movement timers as well as HUD/view
        // state, allowing the receiving round to render the authoritative pose.
        internal void CapturePeerPose(PeerPose p)
        {
            var f=p.f;var n=p.n;
            p.eye=Eye;p.hitPoint=HitPoint;p.dashDirection=dashDirection;
            p.slideDir=SlideDir;p.ledge=Ledge;p.climbDir=ClimbDir;p.takeOff=takeOff;
            p.notice=Notice;
            f[0]=Yaw;f[1]=Pitch;f[2]=TimeLeft;f[3]=Progress;
            f[4]=Reload;f[5]=Recoil;f[6]=Hurt;f[7]=Steps;
            f[8]=Height;f[9]=Vertical;f[10]=Landing;f[11]=DrawTime;f[12]=CutTime;
            f[13]=ScanCooldown;f[14]=Scan;f[15]=DashCooldown;f[16]=Dash;
            f[17]=HitTime;f[18]=ThreatTime;f[19]=ThreatAngle;f[20]=NoticeTime;
            f[21]=Stance;f[22]=Bloom;f[23]=cooldown;f[24]=coyoteLeft;
            f[25]=recovery;f[26]=SlidePhase;f[27]=MantlePhase;f[28]=protectionNotice;f[29]=ShuttleStart;
            n[0]=Hp;n[1]=Ammo;n[2]=Reserve;n[3]=Kits;n[4]=Kills;
            n[5]=HitDamage;n[6]=PrecisionHits;n[7]=RivalKills;n[8]=(int)Result;
            n[9]=Target==null?-1:Bots.IndexOf(Target);
            n[10]=RivalTarget==null?-1:Rivals.IndexOf(RivalTarget);
            n[11]=PeerDamage;n[12]=PeerHits;n[13]=Revives;n[14]=Zone==null?-1:Array.IndexOf(map.exits,Zone);
            p.flags=(Grounded?1:0)|(Blade?2:0)|(HeavyCut?4:0)|(Aiming?8:0)|
                (Crouched?16:0)|(Sprinting?32:0)|(Destroyed?64:0)|(Critical?128:0)|
                (RivalHit?256:0)|(Mantling?512:0)|(Sliding?1024:0)|(OnContainer?2048:0)|
                (contactDone?4096:0)|(OnPlayerTarget?8192:0)|(previousPlayerHit?16384:0)|
                (SearchActive?32768:0)|(TookShuttle?65536:0);
        }

        internal void ApplyPeerPose(PeerPose p,bool local)
        {
            var f=p.f;var n=p.n;int bits=p.flags;
            Eye=p.eye;HitPoint=p.hitPoint;dashDirection=p.dashDirection;
            SlideDir=p.slideDir;Ledge=p.ledge;ClimbDir=p.climbDir;takeOff=p.takeOff;
            Notice=p.notice;
            // A local guest keeps its predicted camera orientation. Position,
            // outcomes and all action counters continue to follow the host.
            if(!local){Yaw=f[0];Pitch=f[1];}
            TimeLeft=f[2];Progress=f[3];Reload=f[4];Recoil=f[5];Hurt=f[6];Steps=f[7];
            Height=f[8];Vertical=f[9];Landing=f[10];DrawTime=f[11];CutTime=f[12];
            ScanCooldown=f[13];Scan=f[14];DashCooldown=f[15];Dash=f[16];
            HitTime=f[17];ThreatTime=f[18];ThreatAngle=f[19];NoticeTime=f[20];
            Stance=f[21];Bloom=f[22];cooldown=f[23];coyoteLeft=f[24];
            recovery=f[25];SlidePhase=f[26];MantlePhase=f[27];protectionNotice=f[28];ShuttleStart=f[29];TookShuttle=(bits&65536)!=0;
            Hp=n[0];Ammo=n[1];Reserve=n[2];Kits=n[3];Kills=n[4];
            HitDamage=n[5];PrecisionHits=n[6];RivalKills=n[7];Result=(Outcome)n[8];
            Target=n[9]>=0 && n[9]<Bots.Count?Bots[n[9]]:null;
            RivalTarget=n[10]>=0 && n[10]<Rivals.Count?Rivals[n[10]]:null;
            PeerDamage=n[11];PeerHits=n[12];Revives=n[13];Zone=TookShuttle?ShuttleStop:n[14]>=0 && n[14]<map.exits.Length?map.exits[n[14]]:null;
            Grounded=(bits&1)!=0;Blade=(bits&2)!=0;HeavyCut=(bits&4)!=0;Aiming=(bits&8)!=0;
            Crouched=(bits&16)!=0;Sprinting=(bits&32)!=0;Destroyed=(bits&64)!=0;Critical=(bits&128)!=0;
            RivalHit=(bits&256)!=0;Mantling=(bits&512)!=0;Sliding=(bits&1024)!=0;OnContainer=(bits&2048)!=0;
            contactDone=(bits&4096)!=0;OnPlayerTarget=(bits&8192)!=0;previousPlayerHit=(bits&16384)!=0;
            PeerSearching=(bits&32768)!=0;
        }
    }
}
