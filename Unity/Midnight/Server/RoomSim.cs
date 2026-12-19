using System;
using System.Collections.Generic;
using System.IO;
using Bnu;
using UnityEngine;
using static Bnu.Campus;
using static Bnu.Command;

namespace MidnightServer
{
    public struct AttackSpec
    {
        public float reach, interval, damage;
        public int monster;
        public AttackSpec(float reach, float interval, float damage, int monster)
        {
            this.reach = reach; this.interval = interval; this.damage = damage; this.monster = monster;
        }
        public static AttackSpec For(Item weapon, bool thrown)
        {
            switch (weapon)
            {
                case Item.Chalk: return new AttackSpec(48f, .5f, 9.5f, 25);
                case Item.Pen: return new AttackSpec(2.6f, .8f, 22f, 50);
                case Item.Book: return thrown ? new AttackSpec(36f, 1.5f, 25f, 40) : new AttackSpec(3f, 1.2f, 25f, 45);
                default: return default;
            }
        }
    }

    public sealed class RoomSim
    {
        public const int Version = 2178;
        const double Dusk = Round.NightAt, WaveInterval = 40;
        const float StudyDuration = 12f;
        const int SwarmSize = 72;
        static readonly string[] Gear = { "空手", "粉笔", "签字笔", "书", "个人课表", "学生卡" };

        sealed class Walker
        {
            public Vector3 pos, home, other;
            public float yaw;
            public bool student, monster, warden, rooted, patrol, back, library;
            public Rank rank;
            public int room, point, id, health = 100;
            public float size = 1f, stride, phase, speed, frozenUntil, birth;
            public Walker next;
            public List<Vector3> road;
            public bool HasRoute => road != null;
            public string Title => monster ? "灯鼓蛙" : student ? "学生" : warden ? "楼管" : rank == Rank.Monitor ? "班委" : rank == Rank.Assistant ? "助教" : "班主任";
        }

        sealed class Loot
        {
            public int id, value;
            public Item kind;
            public Vector3 pos;
        }

        sealed class Raven
        {
            public int id;
            public float age;
            public Vector3 target;
        }

        public readonly string Code;
        public readonly int TeamCount;
        public int Capacity => TeamCount == 4 ? 12 : 18;
        public readonly Campus Map = new Campus();
        public readonly List<Runner> Players = new List<Runner>();
        public readonly int Seed;
        public Round SharedClock { get; private set; }
        public int Wave { get; private set; }
        public int Departed { get; private set; }
        public float TimeSeconds { get; private set; }

        readonly System.Random rng;
        readonly List<Walker> crowd = new List<Walker>();
        readonly Stack<Walker> reserve = new Stack<Walker>();
        readonly List<Loot> loot = new List<Loot>();
        readonly List<Raven> birds = new List<Raven>();
        readonly Walker[] bins = new Walker[90 * 106];

        double nextWave = Dusk;
        int previousSlot = -2;
        bool nightStarted;
        int pendingBeasts;
        int entityId;
        float birdWait;

        public RoomSim(string code, int teamCount, int? seed = null)
        {
            Code = code;
            TeamCount = teamCount == 3 ? 3 : 4;
            Seed = seed ?? Guid.NewGuid().GetHashCode();
            rng = new System.Random(Seed ^ 0x51A7);
            SharedClock = new Round(Seed, 0);
            Drop(P(-9, 20), Item.Paper, 0);
            RefreshCrowd();
        }

        float Rand01() => (float)rng.NextDouble();
        float RandRange(float lo, float hi) => lo + (hi - lo) * Rand01();

        public Runner AddPlayer(out string error)
        {
            if (Players.Count >= Capacity) { error = "房间已满"; return null; }
            if (SharedClock.Minute >= Round.Close) { error = "本局已封校结束"; return null; }
            int id = 0;
            while (Players.Exists(p => p.id == id)) id++;
            var p = new Runner(id, Seed, TeamCount, SharedClock);
            Players.Add(p);
            p.Tell("已进入房间 " + Code + " · 第 " + (p.team + 1) + " 队", 5f);
            foreach (var other in Players)
                if (other != p) other.Tell("P" + (id + 1) + " 加入第 " + (p.team + 1) + " 队", 3f);
            error = null;
            return p;
        }

        public void RemovePlayer(Runner p)
        {
            if (p == null || !Players.Contains(p)) return;
            foreach (int cardId in p.cards) Drop(p.pos, Item.Card, cardId);
            foreach (var other in Players) other.cards.Remove(p.id);
            for (int k = loot.Count - 1; k >= 0; k--)
                if (loot[k].kind == Item.Card && loot[k].value == p.id) loot.RemoveAt(k);
            p.Park(Map); Players.Remove(p);
            foreach (var other in Players)
                other.Tell("P" + (p.id + 1) + " 已离开房间", 2.5f);
        }

        public static float Bounded(BinaryReader r, float limit)
        {
            float n = r.ReadSingle();
            if (float.IsNaN(n) || Mathf.Abs(n) > limit) throw new InvalidDataException();
            return n;
        }

        public void ApplyControls(Runner p, BinaryReader r)
        {
            if (r.ReadInt32() != Version) throw new InvalidDataException();
            var cmd = new Command
            {
                buttons = r.ReadInt32(),
                x = Bounded(r, 1f),
                z = Bounded(r, 1f),
                yaw = Bounded(r, 360f),
                pitch = Bounded(r, 85f)
            };
            cmd.buttons |= p.input.buttons & (Use | Next | One | Two | Three | Cast | Drink | Ride | Jump);
            p.input = cmd;
        }

        public void Simulate(float dt)
        {
            TimeSeconds += dt;
            SharedClock.Tick(dt);
            foreach (var p in Players)
            {
                p.StepTimers(dt);
                var r = p.round;
                if (!p.Walking || !p.input.Has(Look)) p.study = 0;
                else
                {
                    p.yaw = p.input.yaw; p.pitch = p.input.pitch;
                    p.Move(dt, Map);
                    if(p.ride<0) Interact(p, dt);
                    if (p.Walking && p.ride<0) EquipAndAttack(p);
                }
                p.input.ClearEdges();
                Mode before = r.State; r.Tick(dt);
                if (before != Mode.Walk && p.Walking)
                {
                    p.pos = Doors[r.Room < 0 ? 4 : r.Room] + Vector3.back * 2; p.grace = 6;
                    if (before == Mode.Lesson) p.Award();
                    else p.Tell("已离开教室或前主楼，本次未获得技能");
                }
            }
            StepChalks(dt);
            if (SharedClock.Minute < Round.Close)
            {
                RefreshCrowd();
                TickBirds(dt);
                if (SharedClock.IsNight && SharedClock.Seconds >= nextWave)
                {
                    SpawnWave();
                    nextWave += WaveInterval;
                }
                TickCrowd(dt);
            }
        }

        void Drop(Vector3 pos, Item item, int value)
        {
            loot.Add(new Loot { id = ++entityId, kind = item, value = value, pos = pos });
        }

        void StudentLoot(Vector3 door, int room)
        {
            Drop(door + P(-2, -3), Item.Paper, room);
            Drop(door + P(2, -3), Item.Pen, 0);
            for (int i = 0; i < 2; i++)
                if (Rand01() < .8f) Drop(door + P(i * 4 - 2, -6), Item.Paper, room);
        }

        bool Pickup(Runner p, bool use)
        {
            float best = 3.5f; int idx = -1;
            for (int i = 0; i < loot.Count; i++)
            {
                var it = loot[i];
                if (it.kind == Item.Card && !Players.Exists(q => q.team == p.team && q.id == it.value && q.rescuable)) continue;
                if (it.kind == Item.Paper && p.round.Papers.Contains(it.value) || it.kind == Item.Pen && p.pen) continue;
                float d = Vector3.Distance(p.pos, it.pos);
                if (d < best) { best = d; idx = i; }
            }
            if (idx < 0) return false;
            var l = loot[idx];
            p.prompt = "[E]  拾取" + Gear[(int)l.kind];
            if (use)
            {
                switch (l.kind)
                {
                    case Item.Paper: p.round.Papers.Add(l.value); break;
                    case Item.Pen: p.pen = true; p.weapon = Item.Pen; break;
                    case Item.Book: p.bookOwned = true; p.weapon = Item.Book; break;
                    case Item.Chalk: p.ammo += l.value; p.weapon = Item.Chalk; break;
                    case Item.Card: p.cards.Add(l.value); break;
                }
                p.Tell("已拾取 " + Gear[(int)l.kind]);
                loot.RemoveAt(idx);
                p.prompt = "";
            }
            return true;
        }

        void ReadBook(Runner player, bool held, float dt)
        {
            int book = player.book;
            var round = player.round;
            if (round.Level[book] > 0)
            {
                player.study = 0; player.prompt = "[R] 换书    " + Round.Names[book] + "  ·  已掌握"; return;
            }
            if (!held) { player.study = 0; player.prompt = "[R] 换书    长按 E 自学 12 秒  /  " + Round.Names[book]; return; }
            player.study += dt;
            player.prompt = "自学  /  " + Round.Names[book] + "   剩余 " + Mathf.Max(0, StudyDuration - player.study).ToString("0.0") + " 秒";
            if (player.study < StudyDuration) return;
            player.study = 0; round.Level[book] = 1;
            player.Tell("自学完成  /  " + Round.Skills[book] + " · 弱化版");
        }

        void Claim(Runner p)
        {
            if (!p.stained || p.redeemed) return;
            p.stained = false; p.redeemed = p.cup = p.bookOwned = true; p.weapon = Item.Book;
            p.Tell("领取成功  /  C 喝咖啡   书：左键近战，右键投掷", 5);
        }

        void Interact(Runner p, float dt)
        {
            var r = p.round; var cmd = p.input;
            bool use = cmd.Has(Use);
            int nearest = -1; p.prompt = "";
            for (int i = 0; i < Doors.Length; i++) if (Vector3.Distance(p.pos, Doors[i]) < 5) nearest = i;
            if (nearest != 6) p.study = 0;
            if (Pickup(p, use)) return;
            if (nearest >= 0 && nearest < 4)
            {
                int s = r.Slot;
                p.prompt = s < 0 ? "课间休息" : "[E] 听课  /  " + Round.Names[(int)r.Schedule[s, nearest]] + "   ·   10 秒";
                if (use)
                {
                    string msg = r.Enroll(nearest);
                    if (msg != null) p.Tell(msg); else return;
                }
            }
            else if (nearest == 4)
            {
                p.prompt = r.Admin ? "教务处  /  已开通查询" : "[E] 解锁全校课表";
                if (use) { r.Admin = true; p.Tell("查询权限已开通  ·  按住 Tab 查看全校课表"); }
            }
            else if (nearest == 5)
            {
                p.prompt = r.IsNight ? "[E] 从东门撤离" : "东门  /  21:30 开放";
                if (use && r.Escape()) return;
            }
            else if (nearest == 6)
            {
                if (cmd.Has(Next)) { p.book = (p.book + 1) % 6; p.study = 0; }
                ReadBook(p, cmd.Has(Study), dt);
            }
            else if (nearest == 7)
            {
                p.prompt = p.stained ? "[E] 领取咖啡与书" : p.redeemed ? "已领取" : "杏坛路乌鸦事件  /  领取处";
                if (use) Claim(p);
            }
            else if (nearest == 9 || nearest == 10)
            {
                p.prompt = nearest == 9 ? "[E] 学八楼 · 刷卡救人" : "[E] 总务处 · 补卡救人 50 元";
                if (use) Rescue(p, nearest == 10);
            }
            if (cmd.Has(Cast) && r.Level[0] > 0 && p.math <= 0)
            {
                p.math = 45;
                foreach (var a in crowd) if (!a.student && Vector3.Distance(p.pos, a.pos) < 16)
                {
                    a.frozenUntil = TimeSeconds + (r.Level[0] == 2 ? 15 : 5); a.rooted = false;
                }
                p.Tell("眩晕瘫坐  /  附近追捕者与怪物被定住");
            }
            if (r.IsNight && r.Level[5] > 0 && p.pitch < -55)
            {
                p.observe += dt;
                if (p.observe >= 3 && p.forecast <= 0) { p.forecast = 12; p.observe = 0; }
                if (p.forecast > 0) foreach (var q in Players) if (q.team == p.team && q != p && r.Level[5] == 2) q.Tell("队友观测到下一波来自" + WaveFrom(Wave), .8f);
            }
            else p.observe = 0;
        }

        const float ChalkSpeed = 24f, ChalkUp = 1.6f, ChalkGravity = 12f;
        sealed class ChalkShot { public Runner owner; public Vector3 pos, vel; public float age; }
        readonly List<ChalkShot> chalks = new List<ChalkShot>();

        void LaunchChalk(Runner p)
        {
            var q = Quaternion.Euler(p.pitch, p.yaw, 0);
            var fwd = q * Vector3.forward;
            var right = q * new Vector3(1, 0, 0);
            var eye = p.pos + Vector3.up * (1.62f + p.jumpY);
            var origin = p.pos + Vector3.up * (1.46f + p.jumpY) + fwd * .35f + right * .14f;
            var dir = ((eye + fwd * 14f) - origin).normalized;
            var vel = dir * ChalkSpeed + Vector3.up * ChalkUp;
            chalks.Add(new ChalkShot { owner = p, pos = origin, vel = vel });
        }

        void StepChalks(float dt)
        {
            if (chalks.Count == 0) return;
            var attack = AttackSpec.For(Item.Chalk, false);
            int steps = Math.Max(1, (int)Math.Ceiling(dt / 0.02f));
            float h = dt / steps;
            for (int i = chalks.Count - 1; i >= 0; i--)
            {
                var s = chalks[i];
                bool done = false;
                for (int k = 0; k < steps && !done; k++)
                {
                    s.age += h;
                    s.vel.y -= ChalkGravity * h;
                    Vector3 next = s.pos + s.vel * h;
                    if (next.y <= 0.04f || s.age > 3.0f || !Map.Free(next)) { done = true; break; }
                    foreach (var target in Players)
                    {
                        if (target == s.owner || target.team == s.owner.team || !target.Walking || target.grace > 0) continue;
                        float ty = next.y - (target.pos.y + target.jumpY);
                        if (ty < -0.05f || ty > 1.82f) continue;
                        float dx = next.x - target.pos.x, dz = next.z - target.pos.z;
                        if (dx * dx + dz * dz <= 0.48f * 0.48f)
                        {
                            Damage(target, attack.damage);
                            s.owner.Tell("命中 P" + (target.id + 1) + "   −" + attack.damage, .9f);
                            s.owner.hitTimer = .2f;
                            done = true; break;
                        }
                    }
                    if (done) break;
                    foreach (var a in crowd)
                    {
                        if (a.student || a.warden || a.health <= 0) continue;
                        float rad = a.monster ? 0.68f * a.size : 0.48f;
                        float maxH = a.monster ? 1.85f * a.size : 1.85f;
                        if (next.y < -0.05f || next.y > maxH) continue;
                        float dx = next.x - a.pos.x, dz = next.z - a.pos.z;
                        if (dx * dx + dz * dz <= rad * rad)
                        {
                            if (a.monster)
                            {
                                a.health -= attack.monster;
                                s.owner.Tell(a.health <= 0 ? "夜怪已击倒" : "夜怪  −" + attack.monster, .85f);
                            }
                            else
                            {
                                a.frozenUntil = TimeSeconds + 2.5f; a.rooted = false;
                                s.owner.Tell(a.Title + "  眩晕", 1);
                            }
                            s.owner.hitTimer = .2f;
                            done = true; break;
                        }
                    }
                    s.pos = next;
                }
                if (done) chalks.RemoveAt(i);
            }
        }

        void EquipAndAttack(Runner p)
        {
            var input = p.input;
            if (input.Has(One) && p.ammo > 0) p.weapon = Item.Chalk;
            if (input.Has(Two) && p.pen) p.weapon = Item.Pen;
            if (input.Has(Three) && p.bookOwned) p.weapon = Item.Book;
            if (input.Has(Drink) && p.cup) { p.cup = false; p.coffee = 600; p.Tell("咖啡生效，冲刺消耗减半"); }
            bool thrown = p.weapon == Item.Book && input.Has(Throw);
            if (p.cooldown > 0 || (!thrown && !input.Has(Hit)) || p.weapon == Item.Empty) return;
            if (p.weapon == Item.Chalk && p.ammo <= 0) return;
            var attack = AttackSpec.For(p.weapon, thrown);
            p.ranged = thrown || p.weapon == Item.Chalk;
            if (p.weapon == Item.Chalk)
            {
                p.ammo--;
                p.cooldown = attack.interval; p.attackAnim = .36f; p.serial++;
                LaunchChalk(p);
                return;
            }
            p.cooldown = attack.interval; p.attackAnim = .23f; p.serial++;
            var origin = p.pos + Vector3.up * 1.55f;
            var forward = Quaternion.Euler(p.pitch, p.yaw, 0) * Vector3.forward;
            float best = attack.reach;
            bool LockOn(Vector3 pos, float radius, float height)
            {
                Vector3 diff = pos + Vector3.up * height - origin;
                float d = Vector3.Dot(diff, forward);
                if (d < 0 || d > best) return false;
                var offset = diff - forward * d;
                offset.y = Mathf.Sign(offset.y) * Mathf.Max(0, Mathf.Abs(offset.y) - height * .69f);
                if (offset.magnitude > radius + (p.ranged ? .09f : .63f) || !Map.Clear(p.pos, pos)) return false;
                best = d; return true;
            }
            Runner player = null; Walker npc = null;
            foreach (var target in Players)
                if (target.team != p.team && target.Walking && target.grace <= 0 && LockOn(target.pos, .37f, .98f)) player = target;
            foreach (var a in crowd)
            {
                if (a.student || a.warden || a.health <= 0) continue;
                if (LockOn(a.pos, a.monster ? .55f * a.size : .39f, a.monster ? a.size : .98f)) npc = a;
            }
            if (npc != null)
            {
                if (npc.monster)
                {
                    npc.health -= attack.monster;
                    p.Tell(npc.health <= 0 ? "灯鼓蛙已击倒" : "灯鼓蛙  −" + attack.monster, .85f);
                }
                else
                {
                    bool bind = p.weapon == Item.Pen;
                    npc.frozenUntil = TimeSeconds + (bind ? 4 : 2.5f); npc.rooted = bind;
                    p.Tell(npc.Title + (bind ? "  定身" : "  眩晕"), 1);
                }
            }
            else if (player != null)
            {
                Damage(player, attack.damage); p.Tell("命中 P" + (player.id + 1) + "   −" + attack.damage, .9f);
            }
            else return;
            p.hitTimer = .2f;
        }

        void Damage(Runner p, float damage)
        {
            if (!p.Walking || p.grace > 0) return;
            p.health = Mathf.Max(0, p.health - damage); p.flash = .4f;
            if (p.health > 0) return;
            p.Park(Map);p.round.Kill(); p.rescuable = !p.round.IsNight;
            if (p.rescuable) Drop(p.pos, Item.Card, p.id);
            foreach (int id in p.cards) Drop(p.pos, Item.Card, id);
            foreach (int room in p.round.Papers) Drop(p.pos, Item.Paper, room);
            if (p.ammo > 0) Drop(p.pos, Item.Chalk, p.ammo);
            if (p.pen) Drop(p.pos, Item.Pen, 0);
            if (p.bookOwned) Drop(p.pos, Item.Book, 0);
            p.cards.Clear(); p.round.Papers.Clear(); p.ammo = 0; p.weapon = Item.Empty;
            p.pen = p.bookOwned = p.cup = false;
        }

        void Rescue(Runner p, bool office)
        {
            foreach (var dead in Players)
            {
                if (dead.team != p.team || !dead.rescuable || dead.round.State != Mode.Dead) continue;
                if (office ? p.cash < 50 : !p.cards.Contains(dead.id)) continue;
                if (office) p.cash -= 50;
                dead.rescuable = false; dead.round.Revive(); dead.health = 100; dead.grace = 5; dead.pos = Doors[office ? 10 : 9];
                foreach (var other in Players) other.cards.Remove(dead.id);
                for (int i = loot.Count - 1; i >= 0; i--) if (loot[i].kind == Item.Card && loot[i].value == dead.id) loot.RemoveAt(i);
                dead.Tell("队友已将你救回"); p.Tell("已救回 P" + (dead.id + 1)); return;
            }
            p.Tell("没有符合条件的队友或余额不足");
        }

        Walker SpawnWalker(Vector3 pos, bool beast = false)
        {
            var a = new Walker { id = ++entityId, pos = pos, home = pos, phase = RandRange(0, 6.28f), birth = TimeSeconds, monster = beast };
            crowd.Add(a);
            return a;
        }

        void Patrol(Vector3 start, Vector3 end, bool library = false)
        {
            var a = SpawnWalker(Vector3.Lerp(start, end, Rand01()));
            a.patrol = true; a.library = library;
            a.home = start; a.other = end;
            a.speed = RandRange(2.35f, 3.45f);
            a.back = Rand01() < .5f;
        }

        void StreetPatrols()
        {
            Patrol(P(-46,226),P(48,226),true);
            Patrol(P(-19,219),P(17,231),true);
            Patrol(P(4,209),P(4,233),true);
            Patrol(P(-588,80),P(-473,80));
            Patrol(P(-685,268),P(-620,268));
            Patrol(P(-443,71),P(-384,71));

            Patrol(P(-88, 42), P(-12, 42));
            Patrol(P(13, 48), P(125, 48));
            Patrol(P(-33, -31), P(-33, 74));
            Patrol(P(32, -26), P(32, 69));
            Patrol(P(-42, 79), P(42, 79));
            Patrol(P(-61, 50), P(-61, 135));
            Patrol(P(-62, 138), P(-62, 211));
            Patrol(P(60, 49), P(60, 118));
            Patrol(P(62, 120), P(62, 192));
            Patrol(P(-142, 166), P(-56, 166));
            Patrol(P(58, 166), P(150, 166));
            Patrol(P(-143, 218), P(-55, 218));
            Patrol(P(55, 201), P(145, 201));
            Patrol(P(-62, 214), P(-62, 323));
            Patrol(P(61, 351), P(156, 351));
            Patrol(P(56, 203), P(56, 239), true);
            Patrol(P(61, 214), P(68, 238), true);
            Patrol(P(55, 216), P(55, 276), true);
            Patrol(P(59, 269), P(59, 306), true);
            Patrol(P(56, 256), P(70, 256), true);
            Patrol(P(66, 232), P(70, 277), true);
            Patrol(P(57, 228), P(104, 228), true);
            Patrol(P(65, 292), P(65, 348), true);
        }

        void RefreshCrowd()
        {
            int s = SharedClock.Slot;
            if (previousSlot == s && nightStarted == SharedClock.IsNight) return;
            for (int i = crowd.Count - 1; i >= 0; i--)
            {
                if (crowd[i].monster || crowd[i].student || (crowd[i].patrol && !SharedClock.IsNight)) continue;
                crowd.RemoveAt(i);
            }
            if (previousSlot == -2 && !SharedClock.IsNight) StreetPatrols();
            bool dismiss = previousSlot >= 0 || SharedClock.IsNight;
            previousSlot = s; nightStarted = SharedClock.IsNight;
            for (int room = 0; room < 4; room++)
            {
                var door = Doors[room];
                int n = SharedClock.IsNight ? 0 : s >= 0 && Round.Strong(SharedClock.Schedule[s, room]) ? 4 : 2;
                for (int j = 0; j < n; j++)
                {
                    var a = SpawnWalker(door + P((j % 2 == 0 ? 1 : -1) * (8 + 6 * (j / 2)), -4 - 5 * (j / 2)));
                    a.warden = SharedClock.IsNight; a.room = room;
                }
                if (!SharedClock.IsNight)
                {
                    var a = SpawnWalker(door + P(0, -18));
                    a.rank = room == 2 ? Rank.Teacher : Rank.Assistant; a.room = room;
                }
                if (!dismiss) continue;
                StudentLoot(door, room);
                for (int j = 0; j < 3; j++)
                {
                    Vector3 start = door + P(j * 2 - 2, -1);
                    Vector3 target = SharedClock.IsNight ? P(98 + j * 3, 202) : Doors[(room + 1 + j % 2) % 4];
                    var route = Map.Route(start, target);
                    if (route.Count == 0) continue;
                    var a = SpawnWalker(start); a.student = true; a.room = room;
                    a.speed = 2.3f + j * .35f; a.road = route;
                }
            }
        }

        void TickBirds(float dt)
        {
            birdWait -= dt;
            foreach (var p in Players)
            {
                if (!p.Walking || p.redeemed || p.stained || Mathf.Abs(p.pos.x + 728) > 10 || birdWait > 0) continue;
                var heading = Quaternion.Euler(0, p.yaw, 0) * Vector3.ClampMagnitude(P(p.input.x, p.input.z), 1);
                var aim = p.pos + heading * (p.input.Has(Run) ? 21 : 12);
                aim.x = Mathf.Clamp(aim.x, -737, -719); aim.z = Mathf.Clamp(aim.z, -38, 364);
                birds.Add(new Raven { id = ++entityId, target = aim + P(RandRange(-1.8f, 1.8f), RandRange(-1.8f, 1.8f)) });
                birdWait = RandRange(5f, 9f); p.Tell("杏坛路   /   头顶传来鸦鸣", 2.3f);
            }
            for (int i = birds.Count - 1; i >= 0; i--)
            {
                var b = birds[i]; float prev = b.age; b.age += dt;
                if (prev < 2.51f && b.age >= 2.51f)
                    foreach (var p in Players)
                        if (p.Walking && !p.redeemed && !p.stained && Vector3.Distance(b.target, p.pos) < 1.6f)
                        {
                            p.stained = true; p.Tell("被鸟粪淋到！去教三楼按 E 领取咖啡和书", 6);
                        }
                if (b.age > 4) birds.RemoveAt(i);
            }
        }

        List<Vector3> Corridor(int flank)
        {
            var p = new List<Vector3>(10);
            if (flank == 0 || flank == 1)
            {
                float sign = flank == 0 ? 1 : -1;
                p.Add(P(sign * RandRange(11, 37), RandRange(-38, -23)));
                p.Add(P(sign * RandRange(11, 36), RandRange(20, 36)));
                p.Add(P(sign * RandRange(22, 44), RandRange(49, 60)));
                p.Add(P(sign * RandRange(55, 65), RandRange(72, 82)));
                p.Add(P(sign * RandRange(55, 65), RandRange(122, 141)));
                p.Add(P(sign * RandRange(55, 65), RandRange(176, 193)));
            }
            if (flank == 2)
            {
                p.Add(P(RandRange(-168, -148), RandRange(199, 235)));
                p.Add(P(RandRange(-118, -89), RandRange(199, 235)));
            }
            if (flank == 3) p.Add(P(RandRange(-158, -119), RandRange(352, 364)));
            else
            {
                float sign = flank == 0 ? 1 : -1;
                p.Add(P(sign * RandRange(55, 66), RandRange(211, 231)));
                p.Add(P(sign * RandRange(55, 67), RandRange(276, 300)));
                p.Add(P(sign * RandRange(55, 67), RandRange(353, 363)));
            }
            if (flank != 0)
            {
                p.Add(P(RandRange(-22, 16), RandRange(354, 364)));
                p.Add(P(RandRange(55, 72), RandRange(354, 363)));
            }
            p.Add(P(RandRange(100, 130), RandRange(348, 363)));
            p.Add(P(168, RandRange(351, 360)));
            return p;
        }

        Walker TakeBeast(Vector3 p)
        {
            if (reserve.Count == 0) return SpawnWalker(p, true);
            var a = reserve.Pop(); a.health = 100; a.id = ++entityId;
            a.pos = a.home = p; a.phase = RandRange(0, 6.28f); a.birth = TimeSeconds; a.frozenUntil = 0; a.next = null;
            crowd.Add(a);
            return a;
        }

        void StreamPack()
        {
            for (int budget = 8; pendingBeasts > 0 && budget-- > 0; pendingBeasts--)
            {
                int i = SwarmSize - pendingBeasts;
                int flank = i % 9 < 3 ? 0 : i % 9 < 6 ? 1 : i % 9 < 8 ? 2 : Wave % 2 == 1 ? 3 : 0;
                var road = Corridor(flank);
                var a = TakeBeast(road[0]);
                a.road = road; a.point = 1;
                a.size = Rand01() < .16f ? RandRange(1.6f, 2.25f) : RandRange(.76f, 1.33f);
                a.speed = RandRange(6.2f, 8.2f) - .45f * (a.size - 1);
                a.stride = RandRange(1.2f, 2.6f);
            }
        }

        static string WaveFrom(int index) => index % 2 == 0 ? "南、西、北三侧" : "南、西两侧";

        void SpawnWave()
        {
            int index = Wave++;
            pendingBeasts = SwarmSize;
            foreach (var p in Players) p.Tell("灯鼓蛙  /  第 " + Wave + " 波   ·   " + WaveFrom(index) + "涌入", 4);
        }

        static int Bin(Vector3 p) => Mathf.Clamp((int)(p.z + 44) / 4, 1, 104) * 90 + Mathf.Clamp((int)(p.x + 176) / 4, 1, 88);

        void BinCrowd()
        {
            Array.Clear(bins, 0, bins.Length);
            foreach (var a in crowd)
            {
                if (!a.monster && !a.student) continue;
                int key = Bin(a.pos);
                a.next = bins[key]; bins[key] = a;
            }
        }

        Vector3 SwarmVelocity(Walker a, Vector3 delta)
        {
            var forward = delta.normalized;
            var side = Vector3.Cross(Vector3.up, forward);
            Vector3 repel = Vector3.zero, avoid = Vector3.zero;
            int key = Bin(a.pos);
            for (int row = -90; row <= 90; row += 90)
                for (int cell = key + row - 1; cell <= key + row + 1; cell++)
                    for (var b = bins[cell]; b != null; b = b.next)
                    {
                        if (b == a) continue;
                        Vector3 away = a.pos - b.pos;
                        float sq = away.sqrMagnitude;
                        if (sq < .00001f) continue;
                        if (b.student)
                        {
                            if (sq > 25) continue;
                            float lateral = Vector3.Dot(away, side) >= 0 ? 1 : -1;
                            avoid += (away.normalized + side * lateral * .78f) * (5 - Mathf.Sqrt(sq)) * 3.2f;
                        }
                        else
                        {
                            float radius = (a.size + b.size) * .87f;
                            if (sq >= radius * radius) continue;
                            repel += away.normalized * (radius - Mathf.Sqrt(sq)) * 5.6f;
                        }
                    }
            float t = TimeSeconds - a.birth;
            float rush = 1 + .17f * Mathf.Sin(t * 1.9f + a.phase);
            float sway = 2.45f * Mathf.Sin(t * a.stride + a.phase);
            var velocity = forward * (a.speed * rush) + side * sway + Vector3.ClampMagnitude(repel, 4.7f);
            float remaining = delta.magnitude;
            if (remaining < 4) velocity = Vector3.Lerp(forward * a.speed, velocity, remaining / 4);
            return Vector3.ClampMagnitude(velocity + avoid, 11.4f);
        }

        void TickCrowd(float dt)
        {
            if (SharedClock.IsNight) { StreamPack(); BinCrowd(); }
            for (int i = crowd.Count - 1; i >= 0; i--)
            {
                var a = crowd[i];
                if (a.monster && a.health <= 0) { a.road = null; a.next = null; reserve.Push(a); crowd.RemoveAt(i); continue; }
                if (a.frozenUntil > TimeSeconds)
                {
                    continue;
                }
                Runner focus = null; float dist = 13;
                foreach (var p in Players)
                {
                    float range = Vector3.Distance(a.pos, p.pos);
                    if (p.Walking && p.grace <= 0 && range < dist && Map.Clear(a.pos, p.pos)) { focus = p; dist = range; }
                }
                bool active = focus != null;
                Vector3 target; float speed;
                if (a.HasRoute)
                {
                    if (a.point >= a.road.Count)
                    {
                        if (a.monster) { Departed++; a.road = null; a.next = null; reserve.Push(a); }
                        crowd.RemoveAt(i); continue;
                    }
                    target = a.road[a.point]; speed = a.speed;
                    if (Vector3.Distance(a.pos, target) < (a.monster ? 1.1f : .45f)) { a.point++; continue; }
                }
                else
                {
                    if (a.patrol)
                    {
                        target = a.back ? a.home : a.other;
                        if ((a.pos - target).sqrMagnitude < .7f) a.back = !a.back;
                        speed = a.speed;
                    }
                    else
                    {
                        float angle = TimeSeconds * .41f + a.phase;
                        target = a.home + P(Mathf.Sin(angle) * 6, Mathf.Cos(angle) * 3);
                        speed = 2.7f;
                    }
                    float sight = a.library ? 8 : a.patrol ? 10 : 12;
                    if (active && dist < sight && Vector3.Distance(target, focus.pos) < (a.patrol ? 120 : 24))
                    {
                        target = focus.pos; speed = 4.65f + (int)a.rank * .65f;
                        if (dist < 1.32f && !a.warden) { focus.study = 0; focus.Park(Map);focus.round.Catch(a.rank); }
                    }
                }
                if (active && (a.monster || a.warden) && dist < 1.6f)
                {
                    Damage(focus, a.monster ? 27 : 18); focus.grace = 1.25f;
                }
                var v = a.monster ? SwarmVelocity(a, target - a.pos) * dt : Vector3.ClampMagnitude(target - a.pos, speed * dt);
                a.pos = Map.Slide(a.pos, v);
                if (v.sqrMagnitude > .00001f) a.yaw = Mathf.Atan2(v.x, v.z) * Mathf.Rad2Deg;
            }
        }

        static void V(BinaryWriter w, Vector3 p) { w.Write(p.x); w.Write(p.z); }

        public void WriteSnapshot(BinaryWriter w, Runner self)
        {
            w.Write(Version); w.Write(Seed); w.Write(TeamCount); w.Write(self.id);
            w.Write(SharedClock.Seconds); w.Write(TimeSeconds); w.Write(Wave); w.Write(nextWave);
            w.Write(Players.Count);
            foreach (var p in Players)
            {
                w.Write(p.id); V(w, p.pos); w.Write(p.jumpY); w.Write(p.yaw); w.Write((int)p.round.State); w.Write(p.health); w.Write(p.serial);
            }
            foreach(var bike in Map.bikes){V(w,bike.pos);w.Write(bike.yaw);w.Write((sbyte)bike.rider);}
            var a = self; var m = a.round;
            w.Write(m.Room); w.Write((int)m.Subject); w.Write(m.Remaining); w.Write(m.Length); w.Write(m.Reason ?? "");
            w.Write(m.Admin); w.Write(m.Tokens); for (int j = 0; j < 6; j++) w.Write(m.Level[j]);
            for (int j = 0; j < 4; j++) w.Write(m.Papers.Contains(j));
            w.Write(a.energy); w.Write(a.math); w.Write(a.forecast); w.Write(a.observe); w.Write(a.study); w.Write(a.flash);
            w.Write(a.toast ?? ""); w.Write(a.timeLeft); w.Write(a.prompt ?? ""); w.Write(a.hitTimer); w.Write(a.attackAnim);
            w.Write((int)a.weapon); w.Write(a.ammo); w.Write(a.pen); w.Write(a.bookOwned); w.Write(a.cup);
            w.Write(a.coffee); w.Write(a.stained); w.Write(a.rescuable); w.Write(a.cash); w.Write(a.cards.Count);
            int crowdCount = Math.Min(crowd.Count, 600);
            w.Write(crowdCount);
            for (int i = 0; i < crowdCount; i++)
            {
                var npc = crowd[i];
                w.Write(npc.id); V(w, npc.pos); w.Write(npc.yaw);
                w.Write(npc.size); w.Write(npc.frozenUntil); w.Write(npc.rooted);
                w.Write((byte)(npc.monster ? 5 : npc.student ? 4 : npc.warden ? 3 : (int)npc.rank));
            }
            int lootCount = Math.Min(loot.Count, 700);
            w.Write(lootCount);
            for (int i = 0; i < lootCount; i++)
            {
                var l = loot[i];
                w.Write(l.id); w.Write((byte)l.kind); w.Write(l.value); V(w, l.pos);
            }
            int birdCount = Math.Min(birds.Count, 32);
            w.Write(birdCount);
            for (int i = 0; i < birdCount; i++)
            {
                var b = birds[i];
                w.Write(b.id); V(w, b.target); w.Write(b.age);
            }
        }
    }
}
