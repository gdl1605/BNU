using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Symmetric local arena, simulated on the XZ plane in metres.
    public sealed class Duel
    {
        public const float HalfX=16, HalfZ=8.5f, Radius=.79f, DashPeriod=2.6f, Duration=45;
        public static readonly Rect[] Walls={
            new Rect(-10,-5.9f,2.2f,4.4f),new Rect(7.8f,1.5f,2.2f,4.4f),
            new Rect(-7.5f,2.7f,4.6f,1.55f),new Rect(2.9f,-4.25f,4.6f,1.55f),
            new Rect(-1.15f,5.85f,2.3f,1.3f),new Rect(-1.15f,-7.15f,2.3f,1.3f)
        };
        public class Pilot
        {
            public int team,hp=100,wins;
            public Vector2 pos,drive,dash;
            public float fire,shift,burst,hit,power,heat,overheat;
            public bool ActiveDash => burst>0;
        }
        public struct InputState
        {
            public Vector2 move;
            public bool fire,dash;
        }
        public sealed class Pulse
        {
            public int team;
            public Vector2 pos,velocity;
            public bool charged;
        }

        public readonly List<Pulse> Shots=new List<Pulse>();
        public readonly Pilot[] Players={new Pilot {team=0},new Pilot {team=1}};
        public readonly bool Solo;
        public int Number=1;
        public float TimeLeft, Ready, Intermission, Clock, CoreTime;
        public Vector2 Core;
        public int Winner=-1;
        public bool Finished=>Players[0].wins==2 || Players[1].wins==2;
        public bool Live=>Ready<=0 && Intermission<=0 && !Finished;
        public Action<string> Sound;
        public Action<Vector2,int,int> Sparks;
        public string Callout;
        public float CalloutTime;
        float nextThink, aiStrafe;
        int nextCore;
        InputState computer;

        public Duel(bool solo)
        {
            Solo=solo;
            Reset();
        }

        void Reset()
        {
            Shots.Clear();
            TimeLeft=Duration; Ready=2.4f; Clock=0; Intermission=0;
            Core=Vector2.zero; CoreTime=1.65f; nextCore=0;
            Winner=-1; CalloutTime=0;
            nextThink=0; aiStrafe=1;
            foreach(var p in Players)
            {
                p.hp=100;
                p.pos=new Vector2(p.team==0?-12.8f:12.8f,0);
                p.shift=p.fire=p.burst=p.hit=p.power=p.heat=p.overheat=0;
                p.drive=p.dash=Vector2.zero;
            }
        }

        public static bool Obstructed(Vector2 p,float extra)
        {
            foreach (var wall in Walls)
                if(p.x>wall.xMin-extra && p.x<wall.xMax+extra && p.y>wall.yMin-extra && p.y<wall.yMax+extra)
                    return true;
            return false;
        }

        InputState Opponent()
        {
            var bot=Players[1];
            var other=Players[0];
            Vector2 d=other.pos-bot.pos;
            float range=d.magnitude;
            Vector2 to=d.normalized;
            bool clear=true;
            for (float s=0;s<range;s+=.55f)
                if (Obstructed(bot.pos+to*s,.12f)) {clear=false;break;}

            if (UnityEngine.Random.value<.12f) aiStrafe*=-1;
            var goal=new Vector2(-to.y,to.x)*aiStrafe*.74f+to*Mathf.Clamp((range-10)*.25f,-1,1);
            if (CoreTime<1.45f && (Core-bot.pos).magnitude<13) goal=Core-bot.pos;
            else if (!clear) goal=new Vector2(0,Mathf.Sign(bot.pos.y)*.5f)-bot.pos;
            if (Mathf.Abs(bot.pos.y)>6.7f) goal.y=-Mathf.Sign(bot.pos.y);
            if (Obstructed(bot.pos+goal.normalized*1.6f,Radius))
            {
                goal=Mathf.Abs(bot.pos.y)>1.1f?new Vector2(0,-Mathf.Sign(bot.pos.y)):to;
                aiStrafe*=-1;
            }
            bool dodge=false;
            foreach(var pulse in Shots)
            {
                if(pulse.team==1 || bot.shift>0) continue;
                var gap=bot.pos-pulse.pos;
                if(gap.sqrMagnitude<26 && Vector2.Dot(gap,pulse.velocity)>0 && UnityEngine.Random.value<.39f)
                {
                    dodge=true;
                    goal=new Vector2(-to.y,to.x)*aiStrafe;
                    break;
                }
            }
            return new InputState {move=goal.normalized,fire=Clock>.6f && clear && Clock%2.15f<1.45f,
                dash=dodge};
        }

        void PilotStep(Pilot p,Pilot rival,InputState input,float dt)
        {
            p.fire-=dt; p.hit-=dt; p.burst-=dt;
            p.power=Mathf.Max(0,p.power-dt);
            p.shift=Mathf.Max(0,p.shift-dt);
            p.overheat=Mathf.Max(0,p.overheat-dt);
            var towards=(rival.pos-p.pos).normalized;
            Vector2 wish=Vector2.ClampMagnitude(input.move,1);
            if (input.dash && p.shift<=0)
            {
                p.shift=DashPeriod; p.burst=.18f;
                p.dash=wish.sqrMagnitude>.01f?wish.normalized:towards;
                Sound?.Invoke("dash"); Sparks?.Invoke(p.pos,p.team,9);
            }
            p.drive=Vector2.MoveTowards(p.drive,wish*7.1f,dt*66);
            var delta=(p.ActiveDash?p.dash*26:p.drive)*dt;
            var q=p.pos;
            q.x=Mathf.Clamp(q.x+delta.x,-HalfX+Radius,HalfX-Radius);
            if(Obstructed(q,Radius)) q.x=p.pos.x;
            q.y=Mathf.Clamp(q.y+delta.y,-HalfZ+Radius,HalfZ-Radius);
            if(Obstructed(q,Radius)) q.y=p.pos.y;
            if ((q-rival.pos).sqrMagnitude>=2.65f || (q-rival.pos).sqrMagnitude>(p.pos-rival.pos).sqrMagnitude) p.pos=q;
            if (CoreTime<=0 && (p.pos-Core).sqrMagnitude<2.3f)
            {
                p.power=4f; p.heat=0; p.overheat=0; p.hp=Math.Min(100,p.hp+20);
                CoreTime=9; Sparks?.Invoke(Core,2,20);
                nextCore=(nextCore+1)%3;
                Core=new Vector2(0,nextCore==1?3.6f:nextCore==2?-3.6f:0);
                Callout=(p.team==0?"蓝方":"橙方")+"获得超频   /   修复与强化弹";
                CalloutTime=1.6f; Sound?.Invoke("loot");
            }

            p.heat=Mathf.Max(0,p.heat-dt*(p.overheat>0?.93f:input.fire?.12f:.75f));
            if(!input.fire || p.fire>0 || p.overheat>0 || p.ActiveDash) return;
            bool charged=p.power>0;
            p.fire=charged?.147f:.215f;
            p.heat+=charged?.09f:.155f;
            if(p.heat>=1) {p.heat=1;p.overheat=1.1f;}
            Shots.Add(new Pulse {team=p.team,pos=p.pos+towards*.65f,velocity=towards*(charged?31:23),charged=charged});
            Sound?.Invoke("fire");
        }

        public void Step(float dt, InputState a, InputState b)
        {
            if(Finished) return;
            if(Intermission>0)
            {
                Intermission-=dt;
                if (Intermission<=0) {Number++; Reset();}
                return;
            }
            if(Ready>0)
            {
                Ready-=dt;
                if(Ready<=0) Sound?.Invoke("loot");
                return;
            }
            Clock+=dt; TimeLeft=Mathf.Max(0,TimeLeft-dt); CoreTime-=dt; CalloutTime-=dt;
            if (Solo)
            {
                if(Clock>=nextThink)
                {
                    computer=Opponent();
                    nextThink=Clock+.24f;
                }
                b=computer;
                computer.dash=false;
            }
            PilotStep(Players[0],Players[1],a,dt);
            PilotStep(Players[1],Players[0],b,dt);
            for(int i=Shots.Count-1;i>=0;i--)
            {
                var shot=Shots[i];
                shot.pos+=shot.velocity*dt;
                var p=Players[1-shot.team];
                bool stop=Mathf.Abs(shot.pos.x)>=HalfX || Mathf.Abs(shot.pos.y)>=HalfZ || Obstructed(shot.pos,.13f);
                if (!stop && !p.ActiveDash && (p.pos-shot.pos).sqrMagnitude<1.04f)
                {
                    p.hp=Math.Max(0,p.hp-(shot.charged?17:10));
                    p.hit=.17f;
                    Sound?.Invoke("hit");
                    Sparks?.Invoke(shot.pos,shot.team,8);
                    stop=true;
                }
                if(stop) {Sparks?.Invoke(shot.pos,shot.team,3);Shots.RemoveAt(i);}
            }
            if (TimeLeft>0 && Players[0].hp>0 && Players[1].hp>0) return;
            if (Players[0].hp!=Players[1].hp)
            {
                Winner=Players[0].hp>Players[1].hp?0:1;
                Players[Winner].wins++;
                Sparks?.Invoke(Players[1-Winner].pos,1-Winner,30);
            }
            Intermission=2.15f;
            Sound?.Invoke("kill");
        }
    }
}
