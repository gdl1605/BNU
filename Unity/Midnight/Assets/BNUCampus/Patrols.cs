using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        // Midpoints and ends are outside the simplified building footprints.
        void Patrol(Vector3 start, Vector3 end, bool library=false)
        {
            var a=SpawnWalker(Vector3.Lerp(start,end,Random.value),new Color(.9f,.22f,.14f));
            a.patrol=true; a.library=library;
            a.home=start; a.other=end;
            a.speed=Random.Range(1.57f,2.30f);
            a.back=Random.value<.5f;
            a.body.name=library?"班委 · 图书馆":"班委 · 路巡";
        }
        void StreetPatrols()
        {
            Patrol(P(-46,226),P(48,226),true);
            Patrol(P(-19,219),P(17,231),true);
            Patrol(P(4,209),P(4,233),true);
            Patrol(P(-588,80),P(-473,80));
            Patrol(P(-685,268),P(-620,268));
            Patrol(P(-443,71),P(-384,71));

            // Crossings, approaches to the square and the two long north/south paths.
            Patrol(P(-88,42),P(-12,42));
            Patrol(P(13,48),P(125,48));
            Patrol(P(-33,-31),P(-33,74));
            Patrol(P(32,-26),P(32,69));
            Patrol(P(-42,79),P(42,79));
            Patrol(P(-61,50),P(-61,135));
            Patrol(P(-62,138),P(-62,211));
            Patrol(P(60,49),P(60,118));
            Patrol(P(62,120),P(62,192));
            Patrol(P(-142,166),P(-56,166));
            Patrol(P(58,166),P(150,166));
            Patrol(P(-143,218),P(-55,218));
            Patrol(P(55,201),P(145,201));
            Patrol(P(-62,214),P(-62,323));
            Patrol(P(61,351),P(156,351));
            // The east entrance is on a narrow path. Leave gaps between passes.
            Patrol(P(56,203),P(56,239),true);
            Patrol(P(61,214),P(68,238),true);
            Patrol(P(55,216),P(55,276),true);
            Patrol(P(59,269),P(59,306),true);
            Patrol(P(56,256),P(70,256),true);
            Patrol(P(66,232),P(70,277),true);
            Patrol(P(57,228),P(104,228),true);
            Patrol(P(65,292),P(65,348),true);
        }
        void SpawnWildCritters()
        {
            // Pre-21:30 roaming critters (奶蛙·黄/粉, 奶狗, 奶鼠) slightly larger than players (~2.0m), aggro on approach.
            var spots=new[]{
                P(-532,74),P(-416,74),P(-495,74),P(-615,74),
                P(-350,74),P(-278,135),P(-355,204),P(-485,204),
                P(-428,280),P(-555,280),P(-28,12),P(28,16),
                P(-95,42),P(92,56),P(-95,128),P(95,128),
                P(0,224),P(-195,212)
            };
            for(int i=0;i<spots.Length;i++){
                Vector3 pos=spots[i];
                if(!Map.Free(pos))continue;
                if(crowd.Exists(x=>x.wild&&Vector3.Distance(x.home,pos)<12f))continue;
                int kind=i%4;
                var a=SpawnWalker(pos,Fur[kind],true,ActorRole.Beast,kind);
                a.monster=false;a.wild=true;a.health=60;
                a.size=kind==2?1.38f:kind==3?1.22f:1.18f;
                a.body.transform.localScale=Vector3.one*a.size;
                a.body.name="校园小怪 · "+Students.CritterNames[kind];
            }
        }

        const float StudyDuration=12;

        void ReadBook(Runner player,bool held,float dt)
        {
            int book=player.book;
            var round=player.round;
            if(round.Level[book]>0){
                player.study=0;player.prompt="[R] 换书    "+Round.Names[book]+"  ·  已掌握";return;
            }
            if(!held){player.study=0;player.prompt="[R] 换书    长按 E 自学 12 秒  /  "+Round.Names[book];return;}
            player.study+=dt;
            player.prompt="自学  /  "+Round.Names[book]+"   剩余 "+Mathf.Max(0,StudyDuration-player.study).ToString("0.0")+" 秒";
            if(player.study<StudyDuration)return;
            player.study=0; round.Level[book]=1;
            if(book==(int)Course.AI)round.Tokens+=5;
            player.Tell("自学完成  /  "+Round.Skills[book]+" · 弱化版");
        }

        // Sample a fresh path through each open strip. Packs keep their width across the square.
        static float R(float lo,float hi)=>Random.Range(lo,hi);
        static readonly Color[] Fur={
            new Color(.77f,.12f,.39f),new Color(.96f,.32f,.13f),
            new Color(.51f,.19f,.88f),new Color(.08f,.65f,.68f)
        };
        static List<Vector3> Corridor(int flank)
        {
            var p=new List<Vector3>(10);
            if(flank==0||flank==1){
                float sign=flank==0?1:-1;
                p.Add(P(sign*R(11,37),R(-38,-23)));
                p.Add(P(sign*R(11,36),R(20,36)));
                p.Add(P(sign*R(22,44),R(49,60)));
                p.Add(P(sign*R(55,65),R(72,82)));
                p.Add(P(sign*R(55,65),R(122,141)));
                p.Add(P(sign*R(55,65),R(176,193)));
            }
            if(flank==2){
                p.Add(P(R(-168,-148),R(199,235)));
                p.Add(P(R(-118,-89),R(199,235)));
            }
            if(flank==3){
                p.Add(P(R(-158,-119),R(352,364)));
            }else{
                float sign=flank==0?1:-1;
                p.Add(P(sign*R(55,66),R(211,231)));
                p.Add(P(sign*R(55,67),R(276,300)));
                p.Add(P(sign*R(55,67),R(353,363)));
            }
            if(flank!=0){
                p.Add(P(R(-22,16),R(354,364)));
                p.Add(P(R(55,72),R(354,363)));
            }
            p.Add(P(R(100,130),R(348,363)));
            p.Add(P(168,R(351,360)));
            return p;
        }
        const int SwarmSize=72;
        readonly Stack<Walker> reserve=new Stack<Walker>();
        Walker TakeBeast(Vector3 p){
            if(reserve.Count==0)return SpawnWalker(p,Fur[Random.Range(0,Fur.Length)],true);
            var a=reserve.Pop();a.health=100;a.id=++entityId;
            a.pos=a.home=p;a.phase=R(0,6.28f);a.birth=time;a.frozenUntil=0;a.next=null;
            a.body.transform.SetPositionAndRotation(p,Quaternion.identity);
            a.body.SetActive(true);crowd.Add(a);
            return a;
        }
        int pendingBeasts;
        void StreamPack(){
            // Limit the number of new scene hierarchies created per frame.
            for(int budget=8;pendingBeasts>0 && budget-->0;pendingBeasts--){
                int i=SwarmSize-pendingBeasts;
                int flank=i%9<3?0:i%9<6?1:i%9<8?2:Wave%2==1?3:0;
                var road=Corridor(flank);
                var a=TakeBeast(road[0]);
                a.road=road;a.point=1;
                bool isDog=a.critterKind==2;
                a.size=Random.value<.16f?R(1.55f,1.95f):(isDog?R(1.34f,1.52f):R(1.16f,1.34f));
                a.body.transform.localScale=Vector3.one*a.size;
                a.speed=(R(4.1f,5.4f)-.30f*(a.size-1.2f))*(isDog?1.18f:1.0f);
                a.stride=R(1.0f,2.0f);
            }
        }
        static string WaveFrom(int index)=>index%2==0?"南、西、北三侧":"南、西两侧";
        void SpawnWave()
        {
            int index=Wave++;
            pendingBeasts=SwarmSize;
            Notice("灯鼓蛙  /  第 "+Wave+" 波   ·   "+WaveFrom(index)+"涌入");
        }

        // Neighbour grid, rebuilt once per step. Each member steers independently.
        readonly Walker[] bins=new Walker[90*106];
        static int Bin(Vector3 p)=>((int)(p.z+44)/4)*90+(int)(p.x+176)/4;
        void BinCrowd()
        {
            System.Array.Clear(bins,0,bins.Length);
            foreach(var a in crowd){
                if(!a.monster&&!a.student)continue;
                int key=Bin(a.pos);
                a.next=bins[key]; bins[key]=a;
            }
        }
        Vector3 SwarmVelocity(Walker a, Vector3 delta)
        {
            var forward=delta.normalized;
            var side=Vector3.Cross(Vector3.up,forward);
            Vector3 repel=Vector3.zero,avoid=Vector3.zero;
            int key=Bin(a.pos);
            for(int row=-90;row<=90;row+=90)
            for(int cell=key+row-1;cell<=key+row+1;cell++){
                for(var b=bins[cell];b!=null;b=b.next){
                    if(b==a)continue;
                    Vector3 away=a.pos-b.pos;
                    float sq=away.sqrMagnitude;
                    if(sq<.00001f)continue;
                    if(b.student){
                        if(sq>25)continue;
                        float lateral=Vector3.Dot(away,side)>=0?1:-1;
                        avoid+=(away.normalized+side*lateral*.78f)*(5-Mathf.Sqrt(sq))*3.2f;
                    }else{
                        float radius=(a.size+b.size)*.87f;
                        if(sq>=radius*radius)continue;
                        repel+=away.normalized*(radius-Mathf.Sqrt(sq))*5.6f;
                    }
                }
            }
            float t=time-a.birth;
            float rush=1+.17f*Mathf.Sin(t*1.9f+a.phase);
            float sway=1.65f*Mathf.Sin(t*a.stride+a.phase);
            var velocity=forward*(a.speed*rush)+side*sway+Vector3.ClampMagnitude(repel,3.2f);
            // Near a turn, converge on this individual's waypoint before steering again.
            float remaining=delta.magnitude;
            if(remaining<4)velocity=Vector3.Lerp(forward*a.speed,velocity,remaining/4);
            return Vector3.ClampMagnitude(velocity+avoid,a.critterKind==2?8.6f:7.6f);
        }
    }
}
