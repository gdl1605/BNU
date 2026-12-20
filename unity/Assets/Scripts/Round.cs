using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public enum Outcome { Active, Extracted, Down, Timeout, Abandoned, Victory, Outrun, Disconnected }

    [Serializable] public struct Command
    {
        public Vector2 move;
        public bool run, aim, fire, use, crouch;
    }

    public class Bot
    {
        public Vector3 home, position;
        public DroneSpec spec;
        public bool alert,warning,committed;
        public Vector3 aimPoint;
        public float investigate,insertion;
        public Vector3 destination;
        public float timer = 1.9f, phase, flash, jam, volley;
        public int burst;
        public int hp,maxHp;
    }

    public partial class Cache
    {
        public Vector3 position;
        public string id;
        public Item loot;
        public Pool supplies;
        public bool open, drop, core, airdrop;
    }

    public class Bolt
    {
        public Vector3 position, direction;
        public float life = 2.3f;
        public DroneSpec spec;
    }

    // World positions are metres in Unity space. The client supplies input and consumes events.
    public sealed partial class Round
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
        public Round Opponent {get;private set;}
        public Cache StartCache {get;private set;}
        public int PeerDamage,PeerHits;
        public bool PlayerProtected=>Opponent!=null && Clock<3;
        public readonly int MaxHp, Capacity, ModTier;
        public float Stability => ModTier>=2?.75f:1f;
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
        public Action<Vector3,int> Impact;
        public readonly CoreSite Site;
        public readonly Cache Core;
        public bool HasCore => Bag.Contains(Core.loot);
        public int Bonus => (Kills>=rules.contract.bountyKills?rules.contract.bounty:0)+(TookShuttle && !Coop?500:0);
        public int Payout => Mathf.RoundToInt((Value+Bonus)*(HighRisk?rules.operation.highRiskMultiplier:1f));
        public float ScanCooldown, Scan, DashCooldown, Dash, HitTime, ThreatTime, ThreatAngle;
        public int HitDamage, PrecisionHits;
        public bool Destroyed, Critical;
        public Vector3 HitPoint;
        Vector3 dashDirection;
        public float Clock => Duration-TimeLeft;
        public float DashFraction => Dash/rules.mobility.dashSeconds;
        public float ScanFraction => Scan/rules.mobility.scanSeconds;
        float cooldown;
        public float ReloadSeconds => Weapon.reload * Role.reload * (ModTier>=1?.85f:1f);
        public Quaternion Facing => Quaternion.Euler(-Pitch, Yaw, 0);
        public int Value { get { int n=0; foreach (var a in Bag) n+=a.value; return n; } }

        public Round(FieldData field, Rules data, Profile profile, bool highRisk, int seat=-1, Round shared=null, bool coop=false)
        {
            Coop=coop;
            map = field;
            if(shared!=null)
            {
                Bots=shared.Bots;Bolts=shared.Bolts;
                Chests=shared.Chests;walls=shared.walls;overhead=shared.overhead;
                Core=shared.Core;Archive=shared.Archive;Site=shared.Site;
                Opponent=shared;shared.Opponent=this;
            }
            guide=new CampusRoute(field,walls);
            rules = data;
            Role = Array.Find(data.operators, o => o.id == profile.operatorId);
            Weapon = Array.Find(data.guns, g => g.id == profile.gun);
            ModTier=profile.ModTier(Weapon.id);
            MaxHp = Hp = Role.hp + (profile.armor ? 30 : 0);
            Kits = Role.kits + (profile.med ? 2 : 0);
            Capacity = Role.slots + (profile.pack ? 3 : 0);
            Ammo = Weapon.size;
            Reserve = Ammo * Role.mags;
            HighRisk=highRisk;
            Duration=TimeLeft=seat>=0 && !Coop?180:HighRisk?rules.operation.highRiskSeconds:rules.duration;
            LandingZone=shared!=null?shared.LandingZone:map.landingZones[UnityEngine.Random.Range(0,map.landingZones.Length)];
            DropPoint=LandingZone.position;
            Eye = map.spawn.position;
            Yaw = map.spawn.yaw * Mathf.Rad2Deg;
            Pitch = map.spawn.pitch * Mathf.Rad2Deg;
            if(seat==1)
            {
                Eye.x=Coop?-10:15;Eye.z=Coop?-27:-28;
                StartCache=Chests.Find(c=>c.id=="cache-02");return;
            }
            foreach (var s in map.cover) walls.Add(new Bounds(s.Center, s.Size));
            Site=map.coreSites[UnityEngine.Random.Range(0,map.coreSites.Length)];
            foreach (var c in map.caches)
            {
                if (c.id==Site.id)
                {
                    var offer=rules.contract;
                    Core=new Cache {position=c.position,core=true,
                        loot=new Item{id=offer.id,name=offer.name,value=offer.value,pool=offer.id},
                        supplies=Array.Find(rules.pools,p=>p.id==offer.id)};
                    Chests.Add(Core);
                }
                else SpawnLoot(c.position, c.pool, false);
                Chests[Chests.Count-1].id=c.id;
                walls.Add(CacheBounds(c.position));
            }
            // Thin street lighting columns are solid at ground level as well as visible.
            for(int j=0;j<7;j++)
                for(int side=-1;side<=1;side+=2)
                    walls.Add(new Bounds(new Vector3(20.3f*side,2.45f,j*17-24),new Vector3(.21f,4.9f,.21f)));
            foreach (float s in new[]{-1f,1f})
                walls.Add(new Bounds(new Vector3(32.15f*s,.33f,-20.4f),new Vector3(.78f,.66f,1.44f)));
            if(seat<0 || Coop)foreach (var p in map.patrols) AddDrone(p.position,p.type);
            AddArchive();
            SpawnSurveyCases();
            if(seat<0)StartRivals();
            else StartCache=Chests.Find(c=>c.id=="cache-01");
        }

        void Tell(string text) { Notice=text; NoticeTime=2.8f; }

        Bounds CacheBounds(Vector3 pos) => new Bounds(pos + Vector3.up * (map.cacheSize.h*.5f), map.cacheSize.Size);

        void SpawnLoot(Vector3 at, string pool, bool drop)
        {
            var items=Array.FindAll(rules.items, i => i.pool==pool);
            Chests.Add(new Cache { position=at, drop=drop, loot=items[UnityEngine.Random.Range(0,items.Length)].Copy(),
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
            foreach(var slab in overhead)
                if(slab.IntersectRay(ray,out float t) && t>=0 && t<limit)limit=t;
            return limit;
        }

        static bool Inside(Vector3 p, Bounds b) =>
            Mathf.Abs(p.x-b.center.x)<b.extents.x+.37f && Mathf.Abs(p.z-b.center.z)<b.extents.z+.37f;

        bool Blocked(Vector3 p, float feet)
        {
            foreach (var b in walls)
                if (b.max.y>feet+.001f && Inside(p,b)) return true;
            return false;
        }

        void Move(ref Vector3 p, Vector3 offset, float feet=-1)
        {
            var q=p;
            q.x=Mathf.Clamp(q.x+offset.x,map.bounds.left,map.bounds.right);
            if (Blocked(q,feet)) q.x=p.x;
            q.z=Mathf.Clamp(q.z+offset.z,map.bounds.bottom,map.bounds.top);
            if (Blocked(q,feet)) q.z=p.z;
            p=q;
        }

        public void Burst(Vector2 input)
        {
            if (DashCooldown>0 || Mantling || Sliding) return;
            var dir=input.sqrMagnitude>.01f?input.normalized:Vector2.up;
            dashDirection=Quaternion.Euler(0,Yaw,0)*new Vector3(dir.x,0,dir.y);
            Dash=rules.mobility.dashSeconds;
            DashCooldown=rules.mobility.dashCooldown;
            Sound?.Invoke("dash");
        }

        public void Pulse()
        {
            if (ScanCooldown>0) return;
            var skill=rules.mobility;
            ScanCooldown=skill.scanCooldown;
            Scan=skill.scanSeconds;
            int count=0;
            foreach(var b in Bots)
            {
                if(b.hp<=0 || FlatDistance(b.position,Eye)>skill.jamRadius) continue;
                b.warning=b.committed=false;
                b.jam=skill.jamSeconds; b.timer=.85f; b.burst=0;
                count++;
            }
            foreach(var rival in Rivals)
                if(rival.Active && FlatDistance(rival.feet,Eye)<=skill.jamRadius)
                    rival.jam=Mathf.Max(rival.jam,skill.jamSeconds*.58f);
            Bolts.RemoveAll(b=>FlatDistance(b.position,Eye)<skill.jamRadius);
            Sound?.Invoke("pulse");
            if(Coop){Tell("干扰 "+count+" 架巡逻机");return;}
            if(Opponent!=null){Tell("已标记对手位置");return;}
            Tell("全域扫描   /   干扰 "+count+" 架   /   核心"+(HasCore?"已回收":"在"+Site.name));
        }

        public void Heal()
        {
            if (Kits==0 || Hp==MaxHp) return;
            int gain=Math.Min(MaxHp-Hp,Role.heal);
            Hp+=gain; Kits--;
            Tell("治疗剂   +"+gain+" HP");
            Sound?.Invoke("heal");
        }

        public void StartReload()
        {
            if (Blade || Mantling || Reload>0 || Ammo==Weapon.size || Reserve==0) return;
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
            if (Ammo==0) { if(Reserve==0) {Sound?.Invoke("empty");cooldown=.48f;} else StartReload(); return; }
            Ammo--; Recoil=1; cooldown=Weapon.interval;
            Sound?.Invoke("fire");
            GunReport();
            float dispersion=Spread;
            Bloom=Mathf.Min(1,Bloom+.19f);
            for (int i=0;i<Weapon.pellets;i++)
            {
                var direction=forward;
                if (i==0 && dispersion>0)
                {
                    var dev=UnityEngine.Random.insideUnitCircle*dispersion;
                    direction=Facing*new Vector3(dev.x,dev.y,1).normalized;
                }
                if (i>0)
                {
                    var offset=UnityEngine.Random.insideUnitCircle*(Weapon.spread*Stability);
                    direction=Facing*new Vector3(offset.x,offset.y,1).normalized;
                }
                var bot=Aim(direction,out float distance);
                bool rivalHit=Opponent!=null && !Coop ? PlayerShot(direction,ref distance,true,Weapon.damage)
                    : RivalShot(direction,ref distance,true,Weapon.damage);
                if (i==0) Beam?.Invoke(Eye+direction*distance);
                if(rivalHit)continue;
                if (bot==null) {
                    if (distance<Weapon.range && i==0) Impact?.Invoke(Eye+direction*distance,3);
                    continue;
                }
                var dst=bot.position-Eye;
                bool sensor=Vector3.Cross(direction,dst).sqrMagnitude<Mathf.Pow(bot.spec.radius*.35f,2);
                Strike(bot,sensor?Mathf.RoundToInt(Weapon.damage*1.6f):Weapon.damage,sensor);
            }
            if (Ammo==0) StartReload();
        }

        Bot hitBot;
        void Strike(Bot bot,int damage,bool critical=false)
        {
            RivalHit=false;
            if(critical)PrecisionHits++;
            Critical=critical || (hitBot==bot && HitTime>.26f && Critical);
            HitPoint=bot.position;
            HitDamage=hitBot==bot && HitTime>.26f ? HitDamage+damage : damage;
            hitBot=bot; HitTime=.36f;
            bot.hp=Math.Max(0,bot.hp-damage);
            Destroyed=bot.hp==0;
            Impact?.Invoke(bot.position,Destroyed?26:5);
            bot.alert=true; bot.flash=.14f;
            if (bot.hp>0) { Sound?.Invoke("hit"); return; }
            Kills++;
            var pos=bot.position; pos.y=0;
            // A wreck over cover falls to the nearest accessible edge.
            for(int ring=1;ring<=12 && Blocked(pos,0);ring++)
                for(int n=0;n<8;n++)
                {
                    var p=new Vector3(bot.position.x,0,bot.position.z)+Quaternion.Euler(0,n*45,0)*Vector3.forward*(ring*.55f);
                    if(p.x<map.bounds.left || p.x>map.bounds.right || p.z>map.bounds.top || p.z<map.bounds.bottom || Blocked(p,0)) continue;
                    pos=p;
                    break;
                }
            SpawnLoot(pos,bot.spec.pool,true);
            Tell("击落巡逻机   ·   残骸可搜索");
            Sound?.Invoke("kill");
        }

        void Patrol(Bot b, float dt)
        {
            if (b.hp<=0) return;
            float t=Clock*.68f+b.phase;
            b.investigate=Mathf.Max(0,b.investigate-dt);
            b.position.y=b.spec.altitude+.35f*Mathf.Sin(t*1.8f);
            // Begin climbing before the rotor disc crosses the shelter's roof or the bus.
            float span=Mathf.Max(Mathf.Abs(b.position.x-(map.shuttleStop.position.x-.88f))-3.60f,
                Mathf.Abs(b.position.z-(map.shuttleStop.position.z-2.65f))-6.20f);
            if(span<3.5f)b.position.y=Mathf.Lerp(b.position.y,4.54f+.16f*Mathf.Sin(t),1-Mathf.SmoothStep(0,1,span/3.5f));
            b.flash-=dt;
            if(b.insertion>0)
            {
                b.insertion=Mathf.Max(0,b.insertion-dt);
                b.position.y+=b.insertion*b.insertion*1.1f;return;
            }
            if(b.jam>0) {b.jam=Mathf.Max(0,b.jam-dt);return;}
            bool hunter=b.spec.id=="hunter";
            var aim=Eye-b.position;
            float distance=aim.magnitude;
            float sight=HighRisk?rules.operation.highRiskSpotRange:23;
            if(Crouched && !b.alert && b.investigate<=0) sight*=.64f;
            bool sees=distance<(hunter?75:b.alert || b.investigate>0?37:sight) && WallDistance(b.position,aim.normalized,distance)>=distance;
            if (sees && !b.alert) Sound?.Invoke("alert");
            if(!sees && b.alert) { b.investigate=3.8f; b.destination=Eye; }
            b.alert=sees;
            if (!sees)
            {
                b.warning=b.committed=false;
                b.burst=0;
                var target=hunter?Eye:b.investigate>0?b.destination:b.home+new Vector3(3.3f*Mathf.Sin(t),0,-1.8f*Mathf.Cos(t));
                target.y=b.position.y;
                Fly(b,target-b.position,(hunter||b.investigate>0?4.4f:2.5f)*dt);
                b.timer=hunter?1.05f:HighRisk?1.38f:1.9f;
                return;
            }
            if (distance>12) Fly(b,aim,(hunter?7.2f:HighRisk?3.25f:2.3f)*dt);
            else Fly(b,Vector3.Cross(aim.normalized,Vector3.up)*Mathf.Sin(t*2f),dt*(hunter?3.6f:1.7f));
            b.timer-=dt; b.volley-=dt;
            if(!b.warning && b.timer<=rules.operation.warningSeconds)
            {
                b.warning=true;
                Sound?.Invoke("lock");
            }
            // A patrol commits to one point for its entire burst. Breaking line of sight cancels the lock.
            if(b.warning && !b.committed)
            {
                b.aimPoint=Eye;
                b.committed=b.timer<=rules.operation.commitSeconds;
            }
            if (b.timer<=0)
            {
                b.warning=b.committed=false;
                b.timer=b.spec.interval*(HighRisk?rules.operation.highRiskFireInterval:1);
                b.burst=b.spec.id=="heavy"?3:1;
                b.volley=0;
            }
            if (b.burst==0 || b.volley>0) return;
            b.burst--; b.volley=.14f;
            var direction=(b.aimPoint-b.position).normalized;
            if(b.spec.id=="heavy") direction=Quaternion.Euler(0,(1-b.burst)*7,0)*direction;
            Bolts.Add(new Bolt { position=b.position,direction=direction,spec=b.spec });
            Sound?.Invoke("shot");
        }

        bool waitForRelease;
        void Interact(float dt,bool held)
        {
            if(!held) waitForRelease=false;
            if(Mantling || Sliding){Progress=0;Near=null;Zone=null;return;}
            var last=Near;
            var zone=Zone;
            Near=null; Zone=null;
            foreach (var e in map.exits)
                if (FlatDistance(Eye,e.position)<rules.exitRadius) { Zone=e;break; }
            if(Coop && Aid(dt,held))return;
            if(ShuttleEnabled && UseShuttle(held,dt))return;
            float best=rules.searchRadius;
            foreach (var c in Chests)
            {
                if (c.open || (Opponent!=null && Opponent.SearchCache==c) || c.roof && !OnContainer || Mathf.Abs(c.position.y-Height)>1.25f) continue;
                float distance=FlatDistance(Eye,c.position);
                if(distance>=best) continue;
                if(c.archive && (!InArchive || Eye.x>c.position.x-.68f))continue;
                var handle=c.archive?SafeHandle:c.position+Vector3.up*(c.roof?.4f:c.drop?.65f:1.03f);
                var to=handle-Eye;
                if(WallDistance(Eye,to.normalized,to.magnitude)<to.magnitude-.015f) continue;
                best=distance;
                Near=c;
            }
            if (zone!=Zone || ((Zone==null || !Returning) && last!=Near) || !held) Progress=0;
            if (!held || waitForRelease || !Grounded) {Progress=0;return;}
            if (Zone!=null && Returning)
            {
                if(Coop && !TeamInZone){Progress=0;return;}
                if(Progress<=0) Sound?.Invoke("ping");
                Progress+=dt/rules.exitSeconds;
                if (Progress>=1) Result=Outcome.Extracted;
                return;
            }
            if (Near==null) return;
            Near.playerClaimed=true;
            if(Near.archive && ArchiveOpening<1)
            {
                TurnSafeDial(dt);
                if(Opponent!=null)Opponent.ArchiveOpening=ArchiveOpening;
            }
            else Progress+=dt/(rules.searchSeconds*Role.search);
            if (Progress<1) return;
            Progress=0;
            waitForRelease=true;
            OpenSearch(Near);
        }

        void FinishChest(Cache cache)
        {
            cache.open=true;
            if (!cache.drop && !cache.archive && !cache.roof) walls.Remove(CacheBounds(cache.position));
            Near=null; Progress=0;
        }

        void CoreTaken(Cache cache)
        {
            if(Opponent!=null && !Coop){Tell("回声核心已入包");return;}
            foreach(var pos in Site.guards) AddDrone(pos,"hunter");
            Tell("核心入包   /   两架追击机已出动");
            Sound?.Invoke("alert");
        }

        public void Step(float dt, Command input)
        {
            TimeLeft-=dt;
            if (TimeLeft<=0) { Result=Outcome.Timeout;return; }
            ArchiveAlarm=Mathf.Max(0,ArchiveAlarm-dt);
            if(Downed){HoldForAid(dt);return;}
            UpdateShuttle();
            MissionFrame(dt);
            NoticeTime-=dt; cooldown-=dt; HitTime-=dt; ThreatTime-=dt;
            ScanCooldown=Mathf.Max(0,ScanCooldown-dt); Scan=Mathf.Max(0,Scan-dt);
            DashCooldown=Mathf.Max(0,DashCooldown-dt);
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
            bool searching=SearchActive;
            if(searching) input=default;
            Travel(input,searching,dt);
            if(!Coop)foreach (var b in Bots) Patrol(b,dt);
            StepRivals(dt);
            var front=Facing*Vector3.forward;
            DrawTime=Mathf.Max(0,DrawTime-dt);
            if (Mantling) {Target=null;RivalTarget=null;}
            else if (Blade) Melee(dt,input,front);
            else {
                Target=Aim(front,out float distance);
                if(Opponent!=null && !Coop)PlayerShot(front,ref distance,false,0);
                else if(RivalShot(front,ref distance,false,0))Target=null;
                if (input.fire && DrawTime<=0) Fire(front);
            }
            if(!Coop)for (int i=Bolts.Count-1;i>=0;i--)
            {
                var b=Bolts[i];
                float step=b.spec.speed*dt;
                b.life-=dt;
                if (b.life<=0 || WallDistance(b.position,b.direction,step)<step) {Bolts.RemoveAt(i);continue;}
                b.position+=b.direction*step;
                if ((b.position-Eye).sqrMagnitude<.64f)
                {
                    if (Dash>0) { Bolts.RemoveAt(i);continue; }
                    ThreatTime=.85f; ThreatAngle=Mathf.Atan2(-b.direction.x,-b.direction.z)*Mathf.Rad2Deg;
                    Hp=Math.Max(0,Hp-b.spec.damage);
                    Hurt=1; Sound?.Invoke("damage");
                    Bolts.RemoveAt(i);
                }
            }
            if (Hp==0) { Result=Outcome.Down;return; }
            if(searching) StepSearch(dt);
            else Interact(dt,input.use);
        }
    }
}
