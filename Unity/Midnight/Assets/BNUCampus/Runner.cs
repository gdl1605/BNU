using System.Collections.Generic;
using UnityEngine;
using static Bnu.Campus;

namespace Bnu
{
    public enum Item : byte { Empty, Chalk, Pen, Book, Paper, Card }
    public struct Command
    {
        public float x,z,yaw,pitch;
        public int buttons;
        public const int Run=1, Study=2, Use=4, Next=8, Cast=16, Hit=32, Throw=64,
            One=128, Two=256, Three=512, Drink=1024, Look=2048;
        public bool Has(int flag)=>(buttons&flag)!=0;
        public void ClearEdges()=>buttons&=Run|Study|Hit|Throw|Look;
#if !MIDNIGHT_SERVER
        public static Command FromKeys(float yaw,float pitch){
            int b=0;
            if(Input.GetKey(KeyCode.LeftShift))b|=Run;
            if(Input.GetKey(KeyCode.E))b|=Study;
            if(Input.GetKeyDown(KeyCode.E))b|=Use;
            if(Input.GetKeyDown(KeyCode.R))b|=Next;
            if(Input.GetKeyDown(KeyCode.Q))b|=Cast;
            if(Input.GetMouseButton(0))b|=Hit;
            if(Input.GetMouseButton(1))b|=Throw;
            if(Input.GetKeyDown(KeyCode.Alpha1))b|=One;
            if(Input.GetKeyDown(KeyCode.Alpha2))b|=Two;
            if(Input.GetKeyDown(KeyCode.Alpha3))b|=Three;
            if(Input.GetKeyDown(KeyCode.C))b|=Drink;
            return new Command{x=Input.GetAxisRaw("Horizontal"),z=Input.GetAxisRaw("Vertical"),
                yaw=yaw,pitch=pitch,buttons=b|Look};
        }
#endif
    }
    public sealed class Runner
    {
        public int id,team,book,ammo,cash=100;
        public readonly HashSet<int> cards=new HashSet<int>();
        public bool pen,bookOwned,stained,cup,redeemed,rescuable,exhausted;
        public float health=100,energy=100,yaw=6,pitch,grace=4,cooldown,math,study,coffee,observe,forecast;
        public float timeLeft,hitTimer,flash,attackAnim;
        public string toast="",prompt="";
        public Item weapon;
        public Vector3 pos;
        public Round round;
        public Command input;
        public int serial,frame,cardCount;
        public bool ranged;
        public bool Walking=>round.State==Mode.Walk;
        public Runner(int id,int seed,int teams,Round shared=null){
            this.id=id;team=id%teams;round=new Round(seed,id);
            if(shared!=null){
                round.Attendance=shared.Attendance;
                round.Restore(shared.Seconds,Mode.Walk,0,0,0,0);
            }
            pos=new[]{Spawn,P(29,50),P(-36,60),P(20,-12)}[team]+P(id/teams*1.7f,0);
        }
        public void Tell(string msg,float duration=3){toast=msg;timeLeft=duration;}
        public void Award(){
            ammo+=24;weapon=Item.Chalk;
            Tell("学会 "+Round.Skills[(int)round.Subject]+"   ·   粉笔 +24");
        }
        public void Move(float dt,Campus world){
            var v=Vector3.ClampMagnitude(P(input.x,input.z),1);
            bool moving=v.sqrMagnitude>.04f;
            bool wantsRun=moving&&input.Has(Command.Run);
            if(energy<=0.01f){energy=0;exhausted=true;}
            bool run=wantsRun&&!exhausted&&energy>0.01f;
            if(run){
                energy=Mathf.Max(0,energy-(coffee>0?4:8)*dt);
                if(energy<=0.01f){energy=0;exhausted=true;}
            }else{
                energy=Mathf.Min(100,energy+5*dt);
                if(exhausted&&energy>=20f)exhausted=false;
            }
            pos=world.Slide(pos,Quaternion.Euler(0,yaw,0)*v*(Mathf.Min(.15f,dt)*(run?8.4f:4.8f)));
        }
        public void StepTimers(float dt){
            coffee=Mathf.Max(0,coffee-dt);math-=dt;cooldown-=dt;timeLeft-=dt;
            grace-=dt;hitTimer-=dt;flash-=dt;attackAnim-=dt;forecast-=dt;
        }
    }
}
