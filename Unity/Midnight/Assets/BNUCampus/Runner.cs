using System.Collections.Generic;
using UnityEngine;
using static Bnu.Campus;

namespace Bnu
{
    public enum Item : byte { Empty, Chalk, Pen, Book, Paper, Card, Critter }
    public struct Command
    {
        public float x,z,yaw,pitch;
        public int buttons;
        public const int Run=1, Study=2, Use=4, Next=8, Cast=16, Hit=32, Throw=64,
            One=128, Two=256, Three=512, Drink=1024, Look=2048, Ride=4096, Jump=8192,
            Four=16384, SkillBio=32768, SkillEdu=65536, SkillEng=131072, SkillAI=262144, SkillAstro=524288;
        public bool Has(int flag)=>(buttons&flag)!=0;
        public void ClearEdges()=>buttons&=Run|Study|Hit|Throw|Look;
#if !MIDNIGHT_SERVER
        public static Command FromKeys(float yaw,float pitch){
            int b=0;
            if(Input.GetKeyDown(KeyCode.F))b|=Ride;
            if(Input.GetKeyDown(KeyCode.Space))b|=Jump;
            if(Input.GetKey(KeyCode.LeftShift))b|=Run;
            if(Input.GetKey(KeyCode.E))b|=Study;
            if(Input.GetKeyDown(KeyCode.E))b|=Use;
            if(Input.GetKeyDown(KeyCode.R))b|=Next;
            if(Input.GetKeyDown(KeyCode.Q))b|=Cast;
            if(Input.GetKeyDown(KeyCode.Z))b|=SkillBio;
            if(Input.GetKeyDown(KeyCode.X))b|=SkillEdu;
            if(Input.GetKeyDown(KeyCode.V))b|=SkillEng;
            if(Input.GetKeyDown(KeyCode.G))b|=SkillAI;
            if(Input.GetKeyDown(KeyCode.T))b|=SkillAstro;
            if(Input.GetMouseButton(0))b|=Hit;
            if(Input.GetMouseButton(1))b|=Throw;
            if(Input.GetKeyDown(KeyCode.Alpha1))b|=One;
            if(Input.GetKeyDown(KeyCode.Alpha2))b|=Two;
            if(Input.GetKeyDown(KeyCode.Alpha3))b|=Three;
            if(Input.GetKeyDown(KeyCode.Alpha4))b|=Four;
            if(Input.GetKeyDown(KeyCode.C))b|=Drink;
            return new Command{x=Input.GetAxisRaw("Horizontal"),z=Input.GetAxisRaw("Vertical"),
                yaw=yaw,pitch=pitch,buttons=b|Look};
        }
#endif
    }
    // Owned by the map for one round. Shared by the desktop, web and dedicated simulation.
    public sealed class Bike {
        public Vector3 pos;
        public int rider=-1;
        public float yaw;
        public bool electric;
        public static Bike[] Park(){
            // Tucked neatly along each dorm entrance apron (verified against CampusWalls, never in road center).
            var doors=new[]{
                P(-416,57f),P(-416,12f),P(-550,88f),P(-550,191f),
                P(-644,-23f),P(-569,-23f),P(-489,-23f),P(-419,-23f),P(-336,-23f),P(-248,-22.2f),
                P(-661,297f),P(-661,230f)
            };
            var yaws=new float[]{0,0,180,0,0,0,0,0,0,0,180,180};
            var lot=new Bike[doors.Length*6];
            for(int i=0;i<lot.Length;i++)lot[i]=new Bike{pos=doors[i/6]+P((i%6-2.5f)*1.45f,0),yaw=yaws[i/6],electric=i%2==1};
            return lot;
        }
    }
    public sealed class Runner
    {
        public int id,team,book,ammo,cash=100;
        public readonly HashSet<int> cards=new HashSet<int>();
        public bool pen,bookOwned,stained,cup,redeemed,rescuable,exhausted;
        public float health=100,energy=100,yaw=6,pitch,grace=4,cooldown,math,study,coffee,observe,forecast;
        public float bioCd,bioBoost,eduCd,engCd,aiCd,aiScan,astroCd;
        public const int CritterMagSize=15,MouseShotgunMagSize=6;
        public const float CritterReloadTime=1.65f;
        public static int CritterMagCap(int kind)=>kind==3?MouseShotgunMagSize:CritterMagSize;
        public int critterKind=-1,critterMag;
        public float critterReload,adsBlend,fireRecoil;
        public bool aiming;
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
            pos=Campus.Starts[team]+P((id/teams)*1.65f,0);
            yaw=team==3?180:0;
        }
        public void Tell(string msg,float duration=3){toast=msg;timeLeft=duration;}
        public void Award(){
            ammo+=24;weapon=Item.Chalk;
            Tell("学会 "+Round.Skills[(int)round.Subject]+"   ·   粉笔 +24");
        }
        public int ride=-1;
        public float velocity,jumpY,jumpVy;
        public void Park(Campus map){
            if(ride<0)return;
            var cycle=map.bikes[ride];
            cycle.pos=pos;cycle.rider=-1;ride=-1;velocity=0;
        }
        public int Nearest(Campus map){
            int n=-1;float d=2.6f;
            for(int i=0;i<map.bikes.Length;i++){
                var c=map.bikes[i];if(c.rider!=-1)continue;
                float dist=Vector3.Distance(c.pos,pos);
                if(dist<d&&map.Clear(c.pos,pos)){d=dist;n=i;}
            }
            return n;
        }
        bool Cycle(Campus map,float dt){
            if(input.Has(Command.Ride)){
                if(ride>=0){Park(map);Tell("已下车",1);return false;}
                int i=Nearest(map);
                if(i>=0){
                    ride=i;map.bikes[i].rider=id;pos=map.bikes[i].pos;yaw=map.bikes[i].yaw;
                    study=0;Tell("W S 加减速   A D 转向   鼠标环顾   F 下车",2.8f);
                }
            }
            if(ride<0)return false;
            var bike=map.bikes[ride];
            float target=(bike.electric?6.5f:5.1f)*Mathf.Clamp(input.z,-.26f,1);
            float dv=(target>velocity?(bike.electric?3.8f:3.0f):7.8f)*dt;
            velocity+=Mathf.Clamp(target-velocity,-dv,dv);
            float steerInput=Mathf.Clamp(input.x,-1f,1f);
            float turnSpeed=Mathf.Abs(velocity)>0.4f?105f:65f;
            float revSign=velocity<-0.25f?-1f:1f;
            bike.yaw=Mathf.Repeat(bike.yaw+steerInput*turnSpeed*revSign*dt,360f);
            var delta=Quaternion.Euler(0,bike.yaw,0)*Vector3.forward*(velocity*Mathf.Min(.15f,dt));
            var old=pos;pos=map.Slide(pos,delta);bike.pos=pos;
            if((pos-old).sqrMagnitude<delta.sqrMagnitude*.15f)velocity=0;
            energy=Mathf.Min(100,energy+dt*3);prompt="";
            return true;
        }
        public void Move(float dt,Campus world){
            if(Cycle(world,dt)){jumpY=0;jumpVy=0;return;}
            float step=Mathf.Min(.15f,dt);
            // Space jump: exact 30 cm apex (v0^2 / (2*g) = 2.6833^2 / 24 = 0.30m)
            if(input.Has(Command.Jump)&&jumpY<=0.001f){jumpVy=2.6833f;}
            if(jumpY>0f||jumpVy>0f){
                jumpY+=jumpVy*step;
                jumpVy-=12f*step;
                if(jumpY<=0f){jumpY=0f;jumpVy=0f;}
            }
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
            float boost=bioBoost>0f?1.25f:1f;
            float aimSlow=aiming?0.72f:1f;
            pos=world.Slide(pos,Quaternion.Euler(0,yaw,0)*v*(Mathf.Min(.15f,dt)*(run?5.6f:3.2f)*boost*aimSlow));
        }
        public void StepTimers(float dt){
            coffee=Mathf.Max(0,coffee-dt);math=Mathf.Max(0,math-dt);cooldown=Mathf.Max(0,cooldown-dt);timeLeft=Mathf.Max(0,timeLeft-dt);
            grace=Mathf.Max(0,grace-dt);hitTimer=Mathf.Max(0,hitTimer-dt);flash=Mathf.Max(0,flash-dt);attackAnim=Mathf.Max(0,attackAnim-dt);forecast=Mathf.Max(0,forecast-dt);
            bioCd=Mathf.Max(0,bioCd-dt);bioBoost=Mathf.Max(0,bioBoost-dt);eduCd=Mathf.Max(0,eduCd-dt);
            engCd=Mathf.Max(0,engCd-dt);aiCd=Mathf.Max(0,aiCd-dt);aiScan=Mathf.Max(0,aiScan-dt);astroCd=Mathf.Max(0,astroCd-dt);
            fireRecoil=Mathf.Max(0,fireRecoil-dt*7.5f);
            if(critterReload>0f){
                critterReload-=dt;
                if(critterReload<=0f){
                    critterReload=0f;
                    if(critterKind>=0)critterMag=CritterMagCap(critterKind);
                }
            }
        }
    }
}
