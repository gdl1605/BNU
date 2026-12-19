using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public enum Outcome { Active, Extracted, Down, Timeout, Abandoned }

    public struct Command
    {
        public Vector2 move;
        public bool run, aim, fire, use;
    }

    public class Bot
    {
        public Vector3 home, position;
        public DroneSpec spec;
        public bool alert;
        public float timer = 1.9f, phase, flash;
        public int hp;
    }

    public class Cache
    {
        public Vector3 position;
        public Item loot;
        public Pool supplies;
        public bool open, drop;
    }

    public class Bolt
    {
        public Vector3 position, direction;
        public float life = 2.3f;
        public DroneSpec spec;
    }

    // World positions are metres in Unity space. The client supplies input and consumes events.
    public sealed class Round
    {
        readonly FieldData map;
        readonly Rules rules;
        readonly List<Bounds> walls = new List<Bounds>();
        public readonly List<Cache> Chests = new List<Cache>();
        public readonly List<Bot> Bots = new List<Bot>();
        public readonly List<Bolt> Bolts = new List<Bolt>();
        public readonly List<Item> Bag = new List<Item>();
        public readonly Operator Role;
        public readonly Gun Weapon;
        public readonly int MaxHp, Capacity;
        public int Hp, Ammo, Reserve, Kits, Kills;
        public Vector3 Eye;
        public float Yaw, Pitch, TimeLeft, Progress, Reload, Recoil, Hurt, Steps;
        public bool Aiming;
        public Outcome Result;
        public Cache Near;
        public Marker Zone;
        public Bot Target;
        public string Notice;
        public float NoticeTime;
        public Action<string> Sound;
        public Action<Vector3> Beam;
        float cooldown;
        public float ReloadSeconds => Weapon.reload * Role.reload;
        public Quaternion Facing => Quaternion.Euler(-Pitch, Yaw, 0);
        public int Value { get { int n=0; foreach (var a in Bag) n+=a.value; return n; } }

        public Round(FieldData field, Rules data, Profile profile)
        {
            map = field;
            rules = data;
            Role = Array.Find(data.operators, o => o.id == profile.operatorId);
            Weapon = Array.Find(data.guns, g => g.id == profile.gun);
            MaxHp = Hp = Role.hp + (profile.armor ? 30 : 0);
            Kits = Role.kits + (profile.med ? 2 : 0);
            Capacity = Role.slots + (profile.pack ? 3 : 0);
            Ammo = Weapon.size;
            Reserve = Ammo * Role.mags;
            TimeLeft = rules.duration;
            Eye = map.spawn.position;
            Yaw = map.spawn.yaw * Mathf.Rad2Deg;
            Pitch = map.spawn.pitch * Mathf.Rad2Deg;
            foreach (var s in map.cover) walls.Add(new Bounds(s.Center, s.Size));
            foreach (var c in map.caches)
            {
                SpawnLoot(c.position, c.pool, false);
                walls.Add(new Bounds(c.position + Vector3.up * (map.cacheSize.h*.5f), map.cacheSize.Size));
            }
            foreach (var p in map.patrols)
            {
                var spec=Array.Find(data.drones, d => d.id == p.type);
                Bots.Add(new Bot { spec=spec, hp=spec.hp, position=p.position, home=p.position,
                    phase=Bots.Count==0 ? 0 : UnityEngine.Random.Range(0f, 2*Mathf.PI) });
            }
            Tell("靠近橙色物资箱，按住 E 搜索");
        }

        void Tell(string text) { Notice=text; NoticeTime=2.8f; }

        void SpawnLoot(Vector3 at, string pool, bool drop)
        {
            var items=Array.FindAll(rules.items, i => i.pool==pool);
            Chests.Add(new Cache { position=at, drop=drop, loot=items[UnityEngine.Random.Range(0,items.Length)],
                supplies=Array.Find(rules.pools, p=>p.id==pool) });
        }

        static float FlatDistance(Vector3 a, Vector3 b)
        {
            a.y=b.y;
            return Vector3.Distance(a,b);
        }

        float WallDistance(Vector3 from, Vector3 dir, float limit)
        {
            var ray=new Ray(from,dir);
            foreach (var box in walls)
                if (box.IntersectRay(ray,out float entry) && entry>=0 && entry<limit) limit=entry;
            return limit;
        }

        bool Blocked(Vector3 p)
        {
            foreach (var b in walls)
                if (Mathf.Abs(p.x-b.center.x) < b.extents.x+.37f &&
                    Mathf.Abs(p.z-b.center.z) < b.extents.z+.37f) return true;
            return false;
        }

        void Move(ref Vector3 p, Vector3 offset)
        {
            var q=p;
            q.x=Mathf.Clamp(q.x+offset.x,map.bounds.left,map.bounds.right);
            if (Blocked(q)) q.x=p.x;
            q.z=Mathf.Clamp(q.z+offset.z,map.bounds.bottom,map.bounds.top);
            if (Blocked(q)) q.z=p.z;
            p=q;
        }

        public void Heal()
        {
            if (Kits==0 || Hp==MaxHp) return;
            int gain=Math.Min(MaxHp-Hp,Role.heal);
            Hp+=gain; Kits--;
            Tell("治疗剂   +"+gain+" HP");
            Sound?.Invoke("loot");
        }

        public void StartReload()
        {
            if (Reload>0 || Ammo==Weapon.size || Reserve==0) return;
            Reload=ReloadSeconds;
            Sound?.Invoke("reload");
        }

        Bot Aim(Vector3 direction, out float range)
        {
            range=WallDistance(Eye,direction,Weapon.range);
            Bot nearest=null;
            foreach (var b in Bots)
            {
                if (b.hp<=0) continue;
                var v=b.position-Eye;
                float t=Vector3.Dot(v,direction);
                if (t<=0 || t>range || v.sqrMagnitude-t*t>b.spec.radius*b.spec.radius) continue;
                if (WallDistance(Eye,v.normalized,t)<t) continue;
                range=t; nearest=b;
            }
            return nearest;
        }

        void Fire(Vector3 forward)
        {
            if (cooldown>0 || Reload>0) return;
            if (Ammo==0) { StartReload(); return; }
            Ammo--; Recoil=1; cooldown=Weapon.interval;
            Sound?.Invoke("fire");
            for (int i=0;i<Weapon.pellets;i++)
            {
                var direction=forward;
                if (i>0)
                {
                    var offset=UnityEngine.Random.insideUnitCircle*Weapon.spread;
                    direction=Facing*new Vector3(offset.x,offset.y,1).normalized;
                }
                var bot=Aim(direction,out float distance);
                if (i==0) Beam?.Invoke(Eye+direction*distance);
                if (bot==null) continue;
                bot.hp-=Weapon.damage;
                bot.alert=true; bot.flash=.14f;
                if (bot.hp>0) { Sound?.Invoke("hit"); continue; }
                Kills++;
                var pos=bot.position; pos.y=0;
                SpawnLoot(pos,bot.spec.pool,true);
                Tell("击落巡逻机   ·   残骸可搜索");
                Sound?.Invoke("kill");
            }
            if (Ammo==0) StartReload();
        }

        void Patrol(Bot b, float dt)
        {
            if (b.hp<=0) return;
            float t=(rules.duration-TimeLeft)*.68f+b.phase;
            b.position.y=b.spec.altitude+.35f*Mathf.Sin(t*1.8f);
            b.flash-=dt;
            var aim=Eye-b.position;
            float distance=aim.magnitude;
            bool sees=distance<(b.alert?35:23) && WallDistance(b.position,aim.normalized,distance)>=distance;
            if (sees && !b.alert) Sound?.Invoke("alert");
            b.alert=sees;
            if (!sees)
            {
                var target=b.home+new Vector3(3.3f*Mathf.Sin(t),0,-1.8f*Mathf.Cos(t));
                target.y=b.position.y;
                Move(ref b.position,Vector3.ClampMagnitude(target-b.position,dt*2.5f));
                b.timer=1.9f;
                return;
            }
            if (distance>12) Move(ref b.position,aim.normalized*(dt*2.3f));
            b.timer-=dt;
            if (b.timer>0) return;
            b.timer=b.spec.interval;
            Bolts.Add(new Bolt { position=b.position,direction=(Eye-b.position).normalized,spec=b.spec });
            Sound?.Invoke("shot");
        }

        void Interact(float dt,bool held)
        {
            var last=Near;
            var zone=Zone;
            Near=null; Zone=null;
            foreach (var e in map.exits)
                if (FlatDistance(Eye,e.position)<rules.exitRadius) { Zone=e;break; }
            foreach (var c in Chests)
                if (!c.open && FlatDistance(Eye,c.position)<rules.searchRadius) { Near=c;break; }
            if (last!=Near || zone!=Zone || !held) Progress=0;
            if (!held) return;
            if (Zone!=null && Bag.Count>0)
            {
                Progress+=dt/rules.exitSeconds;
                if (Progress>=1) Result=Outcome.Extracted;
                return;
            }
            if (Near==null) return;
            Progress+=dt/(rules.searchSeconds*Role.search);
            if (Progress<1) return;
            Progress=0;
            Near.open=true;
            Bag.Add(Near.loot);
            Bag.Sort((a,b)=>b.value.CompareTo(a.value));
            if (Bag.Count>Capacity) Bag.RemoveAt(Capacity);
            Reserve+=Weapon.size*Near.supplies.magazines;
            Kits+=Near.supplies.kits;
            Tell("发现 "+Near.loot.name+"   ·   背包价值 "+Value);
            Sound?.Invoke("loot");
            Near=null;
        }

        public void Step(float dt, Command input)
        {
            TimeLeft-=dt;
            if (TimeLeft<=0) { Result=Outcome.Timeout;return; }
            NoticeTime-=dt; cooldown-=dt;
            Hurt=Mathf.Max(0,Hurt-dt*1.65f);
            Recoil=Mathf.Max(0,Recoil-dt*7);
            if (Reload>0)
            {
                Reload=Mathf.Max(0,Reload-dt);
                if (Reload==0)
                {
                    int n=Math.Min(Weapon.size-Ammo,Reserve);
                    Ammo+=n; Reserve-=n;
                }
            }
            Aiming=input.aim && Reload<=0;
            var delta=Quaternion.Euler(0,Yaw,0)*new Vector3(input.move.x,0,input.move.y);
            delta=Vector3.ClampMagnitude(delta,1)*((input.run?9.2f:Aiming?3.7f:5.8f)*Role.move*dt);
            Move(ref Eye,delta); Steps+=delta.magnitude*1.65f;
            foreach (var b in Bots) Patrol(b,dt);
            var front=Facing*Vector3.forward;
            Target=Aim(front,out _);
            if (input.fire) Fire(front);
            for (int i=Bolts.Count-1;i>=0;i--)
            {
                var b=Bolts[i];
                float step=b.spec.speed*dt;
                b.life-=dt;
                if (b.life<=0 || WallDistance(b.position,b.direction,step)<step) {Bolts.RemoveAt(i);continue;}
                b.position+=b.direction*step;
                if ((b.position-Eye).sqrMagnitude<.64f)
                {
                    Hp=Math.Max(0,Hp-b.spec.damage);
                    Hurt=1; Sound?.Invoke("damage");
                    Bolts.RemoveAt(i);
                }
            }
            if (Hp==0) { Result=Outcome.Down;return; }
            Interact(dt,input.use);
        }
    }
}
