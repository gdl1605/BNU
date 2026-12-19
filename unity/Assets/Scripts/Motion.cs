using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        public bool Grounded=true, Blade, HeavyCut;
        public float Height, Vertical, Landing, DrawTime, CutTime;
        public float CutDuration => HeavyCut?.68f:.42f;
        bool contactDone;

        public void Jump()
        {
            if (!Grounded || SearchActive) return;
            Vertical=7.55f;
            Grounded=false;
            Progress=0;
            Sound?.Invoke("jump");
        }

        // Ground and the traversable tops of closed cases, benches and barriers share one support height.
        void Gravity(float dt)
        {
            Landing=Mathf.Max(0,Landing-dt);
            float floor=0;
            foreach (var b in walls)
                if(b.max.y<=Height+.001f && b.max.y>floor && Inside(Eye,b)) floor=b.max.y;
            Vertical-=19.6f*dt;
            Height+=Vertical*dt;
            foreach(var slab in overhead)
                if(Inside(Eye,slab) && Height+map.spawn.position.y+.065f>slab.min.y)
                {
                    Height=slab.min.y-map.spawn.position.y-.065f;
                    Vertical=Mathf.Min(0,Vertical);
                }
            Grounded=Height<=floor;
            if (Grounded)
            {
                if (Vertical < -3) { Landing=.21f;Sound?.Invoke("land"); }
                Height=floor;
                Vertical=0;
            }
            Eye.y=map.spawn.position.y+Height-rules.operation.crouchHeight*Stance;
        }

        public void EquipBlade(bool useBlade)
        {
            if (Blade==useBlade || SearchActive) return;
            Blade=useBlade;
            DrawTime=.22f;
            CutTime=0;
            Aiming=false;
            Recoil=Reload=0;
            Sound?.Invoke("draw");
        }

        Bot Reach(Vector3 forward,bool heavy)
        {
            float reach=heavy?3.9f:3.25f;
            Bot best=null;
            foreach (var b in Bots)
            {
                if (b.hp==0) continue;
                var v=b.position-Eye;
                float d=v.magnitude;
                if (d>reach || Vector3.Dot(forward,v.normalized)<(heavy?.81f:.59f)) continue;
                if (WallDistance(Eye,v.normalized,d)<d) continue;
                best=b;
                reach=d;
            }
            return best;
        }

        void Melee(float dt,Command input,Vector3 forward)
        {
            bool heavy=CutTime>0?HeavyCut:input.aim;
            Target=Reach(forward,heavy);
            RivalTarget=ReachRival(forward,heavy,Target!=null?Vector3.Distance(Eye,Target.position):heavy?3.9f:3.25f);
            if(RivalTarget!=null)Target=null;
            if(CutTime<=0 && DrawTime<=0 && (input.fire || input.aim))
            {
                HeavyCut=input.aim;
                CutTime=CutDuration;
                contactDone=false;
                Sound?.Invoke("slice");
            }
            if(CutTime<=0) return;
            CutTime=Mathf.Max(0,CutTime-dt);
            if(contactDone || CutTime>CutDuration*.61f) return;
            contactDone=true;
            if(RivalTarget!=null) StrikeRival(RivalTarget,HeavyCut?175:94,RivalTarget.Chest);
            else if(Target!=null) Strike(Target,HeavyCut?175:94);
            else
            {
                float distance=WallDistance(Eye,forward,2.15f);
                if(distance<2.15f) Impact?.Invoke(Eye+forward*distance,5);
            }
        }
    }
}
