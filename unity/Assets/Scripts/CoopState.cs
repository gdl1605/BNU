using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    [Serializable] public sealed class CoopState
    {
        [Serializable] public struct Drone
        {
            public Vector3 p,h,a,d;
            public int s,hp,max,flags,burst;
            public float timer,phase,flash,jam,volley,investigate,insertion;
        }
        [Serializable] public struct Shot
        {
            public Vector3 p,d;
            public float life;
            public int s;
        }
        [Serializable] public struct Wreck
        {
            public int index,pool;
            public string loot;
            public Vector3 p;
        }
        public Drone[] drones;
        public Shot[] shots;
        public Wreck[] wrecks;

        public void Capture(Round r)
        {
            if(drones==null || drones.Length!=r.Bots.Count)Array.Resize(ref drones,r.Bots.Count);
            for(int i=0;i<drones.Length;i++)
            {
                var b=r.Bots[i];
                drones[i]=new Drone {
                    p=b.position,h=b.home,a=b.aimPoint,d=b.destination,s=r.CoopSpecIndex(b.spec),
                    hp=b.hp,max=b.maxHp,flags=(b.alert?1:0)|(b.warning?2:0)|(b.committed?4:0),burst=b.burst,
                    timer=b.timer,phase=b.phase,flash=b.flash,jam=b.jam,volley=b.volley,
                    investigate=b.investigate,insertion=b.insertion
                };
            }
            if(shots==null || shots.Length!=r.Bolts.Count)Array.Resize(ref shots,r.Bolts.Count);
            for(int i=0;i<shots.Length;i++)
            {
                var b=r.Bolts[i];shots[i]=new Shot{p=b.position,d=b.direction,life=b.life,s=r.CoopSpecIndex(b.spec)};
            }
            int count=0;
            foreach(var c in r.Chests)if(c.drop)count++;
            if(wrecks==null || wrecks.Length!=count)Array.Resize(ref wrecks,count);
            int n=0;
            for(int i=0;i<r.Chests.Count;i++)
            {
                var c=r.Chests[i];if(!c.drop)continue;
                wrecks[n++]=new Wreck {
                    index=i,p=c.position,loot=c.loot.id,pool=r.CoopPoolIndex(c.supplies)
                };
            }
        }

        public void Apply(Round r)
        {
            int count=drones==null?0:drones.Length;
            while(r.Bots.Count<count)r.Bots.Add(new Bot());
            if(r.Bots.Count>count)r.Bots.RemoveRange(count,r.Bots.Count-count);
            for(int i=0;i<count;i++)
            {
                var source=drones[i];var target=r.Bots[i];
                target.position=source.p;target.home=source.h;target.aimPoint=source.a;target.destination=source.d;
                target.spec=r.CoopSpec(source.s);target.hp=source.hp;target.maxHp=source.max;
                target.alert=(source.flags&1)!=0;target.warning=(source.flags&2)!=0;target.committed=(source.flags&4)!=0;
                target.burst=source.burst;target.timer=source.timer;target.phase=source.phase;
                target.flash=source.flash;target.jam=source.jam;target.volley=source.volley;
                target.investigate=source.investigate;target.insertion=source.insertion;
            }
            count=shots==null?0:shots.Length;
            r.CoopResizeBolts(count);
            for(int i=0;i<count;i++)
            {
                var source=shots[i];var target=r.Bolts[i];
                target.position=source.p;target.direction=source.d;target.life=source.life;target.spec=r.CoopSpec(source.s);
            }
            if(wrecks==null)return;
            foreach(var wreck in wrecks)
            {
                // Fixed boxes already exist in the seeded round. Dynamic wrecks append in authority order.
                if(wreck.index==r.Chests.Count)
                    r.Chests.Add(r.CoopCreateWreck(wreck));
                else if(wreck.index>=0 && wreck.index<r.Chests.Count)
                {
                    var cache=r.Chests[wreck.index];
                    // Preserve both Cache and cargo identity for PeerLoot's references and an open scanner.
                    cache.position=wreck.p;
                }
            }
        }
    }

    public sealed partial class Round
    {
        internal int CoopSpecIndex(DroneSpec spec) => Array.IndexOf(rules.drones,spec);
        internal DroneSpec CoopSpec(int index) => rules.drones[index];
        internal int CoopPoolIndex(Pool pool) => Array.IndexOf(rules.pools,pool);
        readonly Stack<Bolt> coopSpareBolts=new Stack<Bolt>();
        internal void CoopResizeBolts(int count)
        {
            while(Bolts.Count>count)
            {
                int last=Bolts.Count-1;coopSpareBolts.Push(Bolts[last]);Bolts.RemoveAt(last);
            }
            while(Bolts.Count<count)Bolts.Add(coopSpareBolts.Count>0?coopSpareBolts.Pop():new Bolt());
        }
        internal Cache CoopCreateWreck(CoopState.Wreck source)
        {
            var template=Array.Find(rules.items,item=>item.id==source.loot);
            return new Cache {position=source.p,loot=template.Copy(),supplies=rules.pools[source.pool],drop=true};
        }
    }
}
