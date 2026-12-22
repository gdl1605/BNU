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
                case Item.Critter: return new AttackSpec(55f, .10f, 10f, 10);
                default: return default;
            }
        }
    }

    public sealed partial class RoomSim
    {
        // Implemented only by the optional Unity integration fixture in Tests~.
        partial void OnPlayerAdded(Runner player);

        public const int Version = 2178;
        const double Dusk = Round.NightAt, WaveInterval = 40;
        const float StudyDuration = 12f;
        const int SwarmSize = 216;
        const int MaxActiveMonsters = 450;
        const int BinW = 240, BinH = 230;
        static readonly string[] Gear = { "空手", "粉笔", "签字笔", "书", "个人课表", "学生卡", "小怪模型" };
        static readonly string[] CritterNames = { "奶蛙·黄", "奶蛙·粉", "奶狗", "奶鼠" };

        sealed class Walker
        {
            public Vector3 pos, home, other, stuckOrigin;
            public float yaw;
            public bool student, monster, warden, wild, rooted, patrol, back, library;
            public Rank rank;
            public int room, point, id, health = 100, critterKind = -1, detourSign = 1;
            public float size = 1f, stride, phase, speed, frozenUntil, birth, stuckTimer, attackTimer;
            public Walker next;
            public List<Vector3> road;
            public bool HasRoute => road != null;
            public string Title => (monster || wild) ? CritterNames[Math.Clamp(critterKind, 0, 3)] : student ? "学生" : warden ? "楼管" : rank == Rank.Monitor ? "班委" : rank == Rank.Assistant ? "助教" : "班主任";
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
        readonly Walker[] bins = new Walker[BinW * BinH];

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
            OnPlayerAdded(p);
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
            cmd.buttons |= p.input.buttons & (Use | Next | One | Two | Three | Four | Cast | Drink | Ride | Jump | SkillBio | SkillEdu | SkillEng | SkillAI | SkillAstro);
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
            string itemLabel = l.kind == Item.Critter ? (CritterNames[Math.Clamp(l.value, 0, 3)] + " 模型") : Gear[(int)l.kind];
            p.prompt = "[E]  拾取" + itemLabel;
            if (use)
            {
                switch (l.kind)
                {
                    case Item.Paper: p.round.Papers.Add(l.value); break;
                    case Item.Pen: p.pen = true; p.weapon = Item.Pen; break;
                    case Item.Book: p.bookOwned = true; p.weapon = Item.Book; break;
                    case Item.Chalk: p.ammo += l.value; p.weapon = Item.Chalk; break;
                    case Item.Card: p.cards.Add(l.value); break;
                    case Item.Critter:
                        p.critterKind = Math.Clamp(l.value, 0, 3);
                        p.critterMag = Runner.CritterMagCap(p.critterKind);
                        p.critterReload = 0f;
                        p.weapon = Item.Critter;
                        break;
                }
                string cTip = p.critterKind == 2 ? "右键双耳瞄准  左键连射  R 挤压换弹" : p.critterKind == 3 ? "3发散射喷子  右键瞄准  R 拉尾换弹" : "右键瞄准  左键连射  R 捧腹大笑换弹";
                p.Tell(l.kind == Item.Critter ? ("已拾取 " + itemLabel + "  ·  " + cTip) : ("已拾取 " + itemLabel), l.kind == Item.Critter ? 3.5f : 2.5f);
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
            if (book == (int)Course.AI) round.Tokens += 5;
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
            if (!Pickup(p, use))
            {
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
                    if (cmd.Has(Next) && (p.weapon != Item.Critter || p.critterMag >= Runner.CritterMagCap(p.critterKind))) { p.book = (p.book + 1) % 6; p.study = 0; }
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
                else if (nearest == 11)
                {
                    if (r.Level[1] > 0 && r.Level[3] > 0)
                    {
                        if (p.bioCd > 0f) p.prompt = "生物实验室 · 实验冷却中 (" + Mathf.CeilToInt(p.bioCd) + "s)";
                        else
                        {
                            p.prompt = "[E] 生物实验室 · 完成实验领取十万美金（自晕10秒）";
                            if (use)
                            {
                                bool full = r.Level[1] >= 2 && r.Level[3] >= 2;
                                int cashGain = full ? 1000 : 500, tokGain = full ? 15 : 8;
                                p.cash += cashGain; r.Tokens += tokGain; p.selfStun = 10f; p.bioCd = 90f; p.Park(Map);
                                p.Tell("十万美金实验完成 · 余额 +" + cashGain + "  Token +" + tokGain + "  自身眩晕 10 秒！", 5f);
                                OnSkillCast(p, 1);
                            }
                        }
                    }
                    else p.prompt = "生物实验室 · 需修完【生物学】与【英语】后按 E 做实验";
                }
            }
            if (p.selfStun > 0f) return;
            if (cmd.Has(Cast) && r.Level[0] > 0)
            {
                if (p.math <= 0)
                {
                    p.math = Mathf.Max(20f, 45f - r.Boost * 6f);
                    CastMathStun(p, r.Level[0], false);
                }
                else p.Tell("眩晕瘫坐 冷却中 (" + Mathf.CeilToInt(p.math) + "s)", 1.5f);
            }
            if (cmd.Has(SkillEdu) && r.Level[2] > 0)
            {
                if (p.copiedSkill == 0) { p.copiedSkill = -1; CastMathStun(p, r.Level[2], true); }
                else if (p.copiedSkill == 4) { p.copiedSkill = -1; CastAiUpgrade(p, true); }
                else if (p.copiedSkill == 5)
                {
                    p.copiedSkill = -1;
                    float fDur = 14f + r.Boost * 6f; p.forecast = Mathf.Max(p.forecast, fDur);
                    p.Tell("言传身教·复制 夜观天象 · 已观测下波怪潮！", 4f);
                }
                else p.Tell("言传身教 · 目睹他人施放技能后长按 J 轮盘选【言传身教】复制一次（自己施法时附近队友亦可习得）", 3.5f);
            }
            if (cmd.Has(SkillAI) && r.Level[4] > 0 && p.aiCd <= 0)
            {
                p.aiCd = 2.5f; CastAiUpgrade(p, false);
            }
            if (cmd.Has(SkillBio) && r.Level[1] > 0)
                p.Tell("十万美金 · 请前往北侧【生物实验室（生地楼）】按 E 完成实验（需生物学+英语）", 3.5f);
            if (cmd.Has(SkillEng) && r.Level[3] > 0)
                p.Tell("最好的 Claude 使用者 · 已解锁 Claude 优惠强化与生物实验室英语资格", 3.5f);
            if (cmd.Has(SkillAstro) && r.Level[5] > 0)
                p.Tell("夜观天象 · 夜间露天抬头仰望天空 3 秒即可观测下波怪潮" + (r.Level[5] >= 2 ? "（全队共享来向与抵达时间）" : "（弱化版仅本人见来向）"), 3.5f);
            if (r.IsNight && r.Level[5] > 0 && p.pitch < -55)
            {
                p.observe += dt;
                if (p.observe >= 3 && p.forecast <= 0)
                {
                    float fDur = 14f + r.Boost * 6f;
                    p.forecast = fDur; p.observe = 0;
                    if (r.Level[5] >= 2)
                    {
                        foreach (var q in Players) if (q.team == p.team && q != p)
                        {
                            q.forecast = Mathf.Max(q.forecast, fDur);
                            q.Tell("队友夜观天象：下一波来自" + WaveFrom(Wave), 3.5f);
                        }
                    }
                    OnSkillCast(p, 5);
                }
            }
            else p.observe = 0;
        }

        void OnSkillCast(Runner caster, int courseIdx)
        {
            var cr = caster.round;
            if (cr.Level[2] > 0)
            {
                float teachRange = 18f + cr.Boost * 6f;
                int grantLvl = cr.Level[2] >= 2 ? 2 : 1;
                foreach (var ally in Players)
                {
                    if (ally == caster || ally.team != caster.team || !ally.Walking) continue;
                    if (Vector3.Distance(caster.pos, ally.pos) <= teachRange && ally.round.Level[courseIdx] < grantLvl)
                    {
                        ally.round.Level[courseIdx] = grantLvl;
                        if (courseIdx == 4 && ally.round.Tokens < 5) ally.round.Tokens += 5;
                        ally.Tell("受到队友言传身教 · 习得【" + Round.Names[courseIdx] + "】！", 3.5f);
                    }
                }
            }
            if (courseIdx == 0 || courseIdx == 4 || courseIdx == 5)
            {
                foreach (var other in Players)
                {
                    if (other == caster || !other.Walking || other.round.Level[2] <= 0) continue;
                    float watchRange = 24f + other.round.Boost * 6f;
                    if (Vector3.Distance(caster.pos, other.pos) <= watchRange && Map.Clear(caster.pos, other.pos))
                    {
                        other.copiedSkill = courseIdx;
                        other.Tell("言传身教 · 目睹并复制【" + Round.Skills[courseIdx] + "】，长按 J 轮盘选言传身教施放", 3.5f);
                    }
                }
            }
        }

        void CastMathStun(Runner p, int lvl, bool isCopy)
        {
            var r = p.round;
            float dur = (lvl >= 2 ? 15f : 5f) + r.Boost * 4f;
            float range = 16f + r.Boost * 4f;
            float pvpStun = (lvl >= 2 ? 6f : 3f) + r.Boost * 1.5f;
            foreach (var a in crowd) if (!a.student && Vector3.Distance(p.pos, a.pos) < range)
            {
                a.frozenUntil = TimeSeconds + dur; a.rooted = false;
            }
            foreach (var target in Players) if (target.team != p.team && target.Walking && target.grace <= 0 && Vector3.Distance(p.pos, target.pos) < range)
            {
                target.selfStun = Mathf.Max(target.selfStun, pvpStun); target.Park(Map);
                target.Tell("被 AI 数学进展震慑 · 眩晕瘫坐 " + Mathf.CeilToInt(pvpStun) + " 秒", 3f);
            }
            p.Tell((isCopy ? "言传身教·复制 " : "") + "眩晕瘫坐 · 播放 AI 数学进展，周围目标瘫坐 " + (int)dur + " 秒", 3.5f);
            if (!isCopy) OnSkillCast(p, 0);
        }

        void CastAiUpgrade(Runner p, bool isCopy)
        {
            var r = p.round;
            bool hasClaude = r.Level[3] > 0;
            if (r.Boost >= 3) { p.Tell((hasClaude ? "Claude · AI 强化" : "AI 系统强化") + "已达最高 Lv.3", 2.5f); return; }
            int cost = hasClaude ? 3 : 5;
            if (!isCopy && r.Tokens < cost) { p.Tell((hasClaude ? "Claude 强化" : "AI 系统强化") + "需 " + cost + " Token（当前 " + r.Tokens + "）", 2.5f); return; }
            if (!isCopy) r.Tokens -= cost;
            r.Boost++;
            p.Tell((isCopy ? "言传身教·复制 " : "") + (hasClaude ? "Claude · AI 强化" : "AI 系统强化") + " Lv." + r.Boost + " · 技能范围与时长永久提升（余 " + r.Tokens + " Token）", 4f);
            if (!isCopy) OnSkillCast(p, 4);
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
                    if (next.y <= 0.04f || s.age > 3.0f || !Map.ProjectileClear(s.pos,next)) { done = true; break; }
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
                        bool isC = a.monster || a.wild;
                        float rad = isC ? 0.68f * a.size : 0.48f;
                        float maxH = isC ? 1.85f * a.size : 1.85f;
                        if (next.y < -0.05f || next.y > maxH) continue;
                        float dx = next.x - a.pos.x, dz = next.z - a.pos.z;
                        if (dx * dx + dz * dz <= rad * rad)
                        {
                            if (isC)
                            {
                                a.health -= attack.monster;
                                s.owner.Tell(a.health <= 0 ? (a.Title + " 已击倒") : (a.Title + "  −" + attack.monster), .85f);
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
            if (p.selfStun > 0f) { p.aiming = false; return; }
            var input = p.input;
            var prevWep = p.weapon;
            if (input.Has(One) && p.ammo > 0) p.weapon = Item.Chalk;
            if (input.Has(Two) && p.pen) p.weapon = Item.Pen;
            if (input.Has(Three) && p.bookOwned) p.weapon = Item.Book;
            if (input.Has(Four) && p.critterKind >= 0) p.weapon = Item.Critter;
            if (p.weapon != prevWep && prevWep == Item.Critter) { p.critterReload = 0f; p.aiming = false; }
            if (input.Has(Drink) && p.cup) { p.cup = false; p.coffee = 600; p.Tell("咖啡生效，冲刺消耗减半"); }

            if (p.weapon == Item.Critter)
            {
                if (p.critterKind < 0) { p.weapon = Item.Empty; p.aiming = false; return; }
                int magCap = Runner.CritterMagCap(p.critterKind);
                bool wantsReload = input.Has(Next) && p.critterMag < magCap && p.critterReload <= 0f;
                if (wantsReload || (input.Has(Hit) && p.critterMag <= 0 && p.critterReload <= 0f))
                {
                    p.critterReload = Runner.CritterReloadTime; p.aiming = false;
                    p.Tell(p.critterKind == 2 ? "挤压换弹中…" : p.critterKind == 3 ? "拉尾回弹叫两声换弹中…" : "转身捧腹大笑换弹中…", 1.4f);
                    return;
                }
                p.aiming = p.critterReload <= 0f && input.Has(Throw);
                if (p.critterReload > 0f || p.cooldown > 0f || !input.Has(Hit) || p.critterMag <= 0) return;
                var cOrigin = p.pos + Vector3.up * (1.62f + p.jumpY);
                if (p.critterKind == 3)
                {
                    p.critterMag--;
                    p.cooldown = .62f; p.attackAnim = .16f; p.ranged = true; p.serial++;
                    float spread = p.aiming ? 2.1f : 3.9f;
                    float sTol = p.aiming ? .05f : .10f;
                    float[] yawOff = { 0f, -0.88f, 0.88f };
                    float[] pitchOff = { -0.55f, 0.50f, 0.50f };
                    int pelletsHit = 0, totalDmg = 0;
                    string lastTitle = ""; bool lastKilled = false;
                    for (int k = 0; k < 3; k++)
                    {
                        var rFwd = Quaternion.Euler(p.pitch + pitchOff[k] * spread, p.yaw + yawOff[k] * spread, 0) * Vector3.forward;
                        float rBest = Map.ShotRange(cOrigin,rFwd,42f);
                        bool PLock(Vector3 pos, float radius, float height)
                        {
                            Vector3 diff = pos + Vector3.up * height - cOrigin;
                            float d = Vector3.Dot(diff, rFwd);
                            if (d < 0 || d > rBest) return false;
                            var offset = diff - rFwd * d;
                            offset.y = Mathf.Sign(offset.y) * Mathf.Max(0, Mathf.Abs(offset.y) - height * .72f);
                            if (offset.magnitude > radius + sTol || !Map.ClearGround(p.pos, pos)) return false;
                            rBest = d; return true;
                        }
                        Runner rPlayer = null; Walker rNpc = null;
                        foreach (var target in Players)
                            if (target.team != p.team && target.Walking && target.grace <= 0 && PLock(target.pos, .37f, .98f)) rPlayer = target;
                        foreach (var a in crowd)
                        {
                            if (a.student || a.warden || a.health <= 0) continue;
                            bool isC = a.monster || a.wild;
                            if (PLock(a.pos, isC ? .58f * a.size : .39f, isC ? .85f * a.size : .98f)) rNpc = a;
                        }
                        int dmg = rBest <= 7.5f ? 35 : (int)Math.Round(35f - 25f * Mathf.Clamp01((rBest - 7.5f) / 24.5f));
                        if (rNpc != null)
                        {
                            pelletsHit++;
                            if (rNpc.monster || rNpc.wild) { rNpc.health -= dmg; totalDmg += dmg; lastTitle = rNpc.Title; if (rNpc.health <= 0) lastKilled = true; }
                            else { rNpc.frozenUntil = TimeSeconds + 2.5f; rNpc.rooted = false; lastTitle = rNpc.Title + " 眩晕"; }
                        }
                        else if (rPlayer != null)
                        {
                            pelletsHit++; totalDmg += dmg; lastTitle = "P" + (rPlayer.id + 1);
                            Damage(rPlayer, dmg);
                            if (!rPlayer.Walking) lastKilled = true;
                        }
                    }
                    if (pelletsHit > 0)
                    {
                        p.hitTimer = .20f;
                        p.Tell(lastKilled ? (lastTitle + " 一枪击倒 (" + pelletsHit + "弹 −" + totalDmg + ")") : totalDmg > 0 ? (lastTitle + "  −" + totalDmg + " (" + pelletsHit + "弹)") : lastTitle, .85f);
                    }
                    return;
                }
                var catk = AttackSpec.For(Item.Critter, false);
                p.critterMag--;
                p.cooldown = catk.interval; p.attackAnim = .10f; p.ranged = true; p.serial++;
                var cFwd = Quaternion.Euler(p.pitch, p.yaw, 0) * Vector3.forward;
                float cBest = Map.ShotRange(cOrigin,cFwd,catk.reach);
                float tol = p.aiming ? .06f : .12f;
                bool CLock(Vector3 pos, float radius, float height)
                {
                    Vector3 diff = pos + Vector3.up * height - cOrigin;
                    float d = Vector3.Dot(diff, cFwd);
                    if (d < 0 || d > cBest) return false;
                    var offset = diff - cFwd * d;
                    offset.y = Mathf.Sign(offset.y) * Mathf.Max(0, Mathf.Abs(offset.y) - height * .72f);
                    if (offset.magnitude > radius + tol || !Map.ClearGround(p.pos, pos)) return false;
                    cBest = d; return true;
                }
                Runner cPlayer = null; Walker cNpc = null;
                foreach (var target in Players)
                    if (target.team != p.team && target.Walking && target.grace <= 0 && CLock(target.pos, .37f, .98f)) cPlayer = target;
                foreach (var a in crowd)
                {
                    if (a.student || a.warden || a.health <= 0) continue;
                    bool isC = a.monster || a.wild;
                    if (CLock(a.pos, isC ? .58f * a.size : .39f, isC ? .85f * a.size : .98f)) cNpc = a;
                }
                if (cNpc != null)
                {
                    if (cNpc.monster || cNpc.wild) { cNpc.health -= catk.monster; p.Tell(cNpc.health <= 0 ? (cNpc.Title + " 已击倒") : (cNpc.Title + "  −" + catk.monster), .65f); }
                    else { cNpc.frozenUntil = TimeSeconds + 2.5f; cNpc.rooted = false; p.Tell(cNpc.Title + "  眩晕", .8f); }
                    p.hitTimer = .16f;
                }
                else if (cPlayer != null)
                {
                    Damage(cPlayer, catk.damage); p.Tell("命中 P" + (cPlayer.id + 1) + "   −" + catk.damage, .65f);
                    p.hitTimer = .16f;
                }
                return;
            }
            p.aiming = false;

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
                bool isC = a.monster || a.wild;
                if (LockOn(a.pos, isC ? .58f * a.size : .39f, isC ? a.size : .98f)) npc = a;
            }
            if (npc != null)
            {
                if (npc.monster || npc.wild)
                {
                    npc.health -= attack.monster;
                    p.Tell(npc.health <= 0 ? (npc.Title + " 已击倒") : (npc.Title + "  −" + attack.monster), .85f);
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
            if (p.critterKind >= 0) Drop(p.pos, Item.Critter, p.critterKind);
            p.cards.Clear(); p.round.Papers.Clear(); p.ammo = 0; p.weapon = Item.Empty;
            p.pen = p.bookOwned = p.cup = false; p.critterKind = -1; p.critterMag = 0; p.critterReload = 0f; p.aiming = false;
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

        Walker SpawnWalker(Vector3 pos, bool beast = false, int kindOverride = -1)
        {
            pos = Map.WalkerStart(pos);
            int id = ++entityId;
            int cKind = beast ? (kindOverride >= 0 ? kindOverride % 4 : id % 4) : -1;
            var a = new Walker { id = id, pos = pos, home = pos, stuckOrigin = pos, detourSign = (id % 2 == 0 ? 1 : -1), phase = RandRange(0, 6.28f), birth = TimeSeconds, monster = beast, critterKind = cKind };
            crowd.Add(a);
            return a;
        }
        void SpawnWildCritters()
        {
            var spots = new[] {
                P(-532,74),P(-510,76),P(-488,74),P(-460,76),P(-432,74),P(-404,76),
                P(-378,74),P(-350,74),P(-615,74),P(-640,76),P(-610,120),P(-610,165),
                P(-625,204),P(-565,204),P(-515,204),P(-465,204),P(-410,204),P(-355,204),
                P(-278,135),P(-310,74),P(-250,74),P(-195,74),P(-195,140),P(-195,212),
                P(-300,204),P(-250,204),P(-428,268),P(-490,268),P(-555,268),P(-428,330),
                P(-555,330),P(-360,310),
                P(-28,12),P(28,16),P(-55,15),P(55,15),P(-95,42),P(-62,88),
                P(62,88),P(-95,128),P(95,128),P(92,56),P(-95,205),P(95,198),
                P(0,224),P(-55,265),
                P(62,250),P(62,310),P(105,350),P(-55,355),P(-180,355),P(-290,460),
                P(-430,490),P(-150,450)
            };
            for (int i = 0; i < spots.Length; i++)
            {
                var pos = spots[i];
                if (!Map.Free(pos)) continue;
                if (crowd.Exists(x => x.wild && Vector3.Distance(x.home, pos) < 8f)) continue;
                int kind = i % 4;
                var a = SpawnWalker(pos, true, kind);
                a.monster = false; a.wild = true; a.health = 60;
                a.size = kind == 2 ? 1.38f : kind == 3 ? 1.22f : 1.18f;
            }
        }

        void Patrol(Vector3 start, Vector3 end, bool library = false)
        {
            var a = SpawnWalker(Vector3.Lerp(start, end, Rand01()));
            a.patrol = true; a.library = library;
            a.home = start; a.other = end;
            a.speed = RandRange(1.57f, 2.30f);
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
                if (crowd[i].monster || crowd[i].wild || crowd[i].student || (crowd[i].patrol && !SharedClock.IsNight)) continue;
                crowd.RemoveAt(i);
            }
            bool enteringNight = !nightStarted && SharedClock.IsNight;
            if (previousSlot == -2 && !SharedClock.IsNight) { StreetPatrols(); SpawnWildCritters(); }
            else if (!SharedClock.IsNight && crowd.FindAll(x => x.wild).Count < 18) SpawnWildCritters();
            bool dismiss = previousSlot >= 0 || SharedClock.IsNight;
            previousSlot = s; nightStarted = SharedClock.IsNight;
            if (enteringNight)
            {
                foreach (var p in Players)
                {
                    if (p.round.Finished) continue;
                    p.Park(Map);
                    p.study = 0; p.jumpY = 0; p.jumpVy = 0;
                    if (p.round.State == Mode.Lesson || p.round.State == Mode.Forced || p.round.State == Mode.Lecture)
                        p.round.Restore(p.round.Seconds, Mode.Walk, 0, 0, 0, 0);
                    p.pos = Campus.Starts[p.team] + P((p.id / TeamCount) * 1.65f, 0);
                    p.yaw = Mathf.Atan2(Doors[5].x - p.pos.x, Doors[5].z - p.pos.z) * Mathf.Rad2Deg;
                    p.grace = 5f;
                    p.Tell("21:30 午夜降临 · 全员传回出生地，冲破怪海前往东门撤离！", 5.5f);
                }
            }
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
                    a.speed = 1.53f + j * .23f; a.road = route;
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
            var p = new List<Vector3>(12);
            if (flank == 4)
            {
                p.Add(P(RandRange(-490, -410), RandRange(198, 210)));
                p.Add(P(RandRange(-350, -270), RandRange(198, 210)));
                p.Add(P(RandRange(-195, -140), RandRange(198, 215)));
                p.Add(P(RandRange(-68, -54), RandRange(210, 235)));
                p.Add(P(RandRange(-68, -54), RandRange(348, 362)));
                p.Add(P(RandRange(45, 85), RandRange(348, 362)));
                p.Add(P(168, RandRange(351, 360)));
                return p;
            }
            if (flank == 5)
            {
                p.Add(P(RandRange(-470, -360), RandRange(68, 80)));
                p.Add(P(RandRange(-250, -175), RandRange(68, 80)));
                p.Add(P(RandRange(-70, -52), RandRange(68, 84)));
                p.Add(P(RandRange(54, 66), RandRange(125, 165)));
                p.Add(P(RandRange(54, 68), RandRange(240, 295)));
                p.Add(P(RandRange(65, 115), RandRange(348, 362)));
                p.Add(P(168, RandRange(351, 360)));
                return p;
            }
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
            p = Map.WalkerStart(p);
            var a = reserve.Pop(); a.health = 100; a.id = ++entityId;
            a.pos = a.home = p; a.phase = RandRange(0, 6.28f); a.birth = TimeSeconds; a.frozenUntil = 0; a.attackTimer = 0f; a.next = null;
            crowd.Add(a);
            return a;
        }

        void StreamPack()
        {
            int activeM = crowd.FindAll(x => x.monster).Count;
            for (int budget = 12; pendingBeasts > 0 && budget-- > 0; pendingBeasts--)
            {
                if (activeM >= MaxActiveMonsters)
                {
                    int oldest = crowd.FindIndex(x => x.monster);
                    if (oldest >= 0)
                    {
                        var old = crowd[oldest]; old.road = null; old.next = null;
                        reserve.Push(old); crowd.RemoveAt(oldest); activeM--;
                    }
                }
                int i = SwarmSize - pendingBeasts;
                int m = i % 12;
                int flank = m < 2 ? 0 : m < 4 ? 1 : m < 6 ? 2 : m < 8 ? 3 : m < 10 ? 4 : 5;
                var road = Corridor(flank);
                var a = TakeBeast(road[0]); activeM++;
                a.road = road; a.point = 1;
                bool isDog = a.critterKind == 2;
                a.size = Rand01() < .16f ? RandRange(1.55f, 1.95f) : (isDog ? RandRange(1.34f, 1.52f) : RandRange(1.16f, 1.34f));
                a.speed = (RandRange(4.1f, 5.4f) - .30f * (a.size - 1.2f)) * (isDog ? 1.18f : 1.0f);
                a.stride = RandRange(1.0f, 2.0f);
            }
        }

        static string WaveFrom(int index) => index % 2 == 0 ? "全校多路怪海" : "南、西、中三路怪海";

        void SpawnWave()
        {
            int index = Wave++;
            pendingBeasts = SwarmSize;
            foreach (var p in Players) p.Tell("怪海来袭  /  第 " + Wave + " 波 (" + SwarmSize + " 只)  ·  " + WaveFrom(index) + "涌向东门", 4.5f);
        }

        static int Bin(Vector3 p) => Mathf.Clamp((int)(p.z + 60) / 4, 1, BinH - 2) * BinW + Mathf.Clamp((int)(p.x + 744) / 4, 1, BinW - 2);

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
            for (int row = -BinW; row <= BinW; row += BinW)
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
            float sway = 1.65f * Mathf.Sin(t * a.stride + a.phase);
            var velocity = forward * (a.speed * rush) + side * sway + Vector3.ClampMagnitude(repel, 3.2f);
            float remaining = delta.magnitude;
            if (remaining < 4) velocity = Vector3.Lerp(forward * a.speed, velocity, remaining / 4);
            return Vector3.ClampMagnitude(velocity + avoid, a.critterKind == 2 ? 8.6f : 7.6f);
        }

        void TickCrowd(float dt)
        {
            if (SharedClock.IsNight) { StreamPack(); BinCrowd(); }
            for (int i = crowd.Count - 1; i >= 0; i--)
            {
                var a = crowd[i];
                if ((a.monster || a.wild) && a.health <= 0)
                {
                    Drop(a.pos, Item.Critter, Math.Clamp(a.critterKind, 0, 3));
                    if (!a.wild) { a.road = null; a.next = null; reserve.Push(a); }
                    crowd.RemoveAt(i); continue;
                }
                if (a.frozenUntil > TimeSeconds)
                {
                    a.attackTimer = 0f;
                    continue;
                }
                if (a.attackTimer > 0f) a.attackTimer = Mathf.Max(0f, a.attackTimer - dt);
                Runner focus = null, nearTarget = null; float dist = 13, nearDist = 2.45f;
                foreach (var p in Players)
                {
                    if (!p.Walking) continue;
                    float range = Vector3.Distance(a.pos, p.pos);
                    if (range < nearDist && Map.Clear(a.pos, p.pos)) { nearTarget = p; nearDist = range; }
                    if (p.grace <= 0 && range < dist && Map.Clear(a.pos, p.pos)) { focus = p; dist = range; }
                }
                bool active = focus != null;
                Vector3 target; float speed;
                if (a.wild)
                {
                    bool isDog = a.critterKind == 2;
                    bool aggro = active && dist < 12.5f && Vector3.Distance(a.home, focus.pos) < 38f;
                    if (aggro)
                    {
                        target = focus.pos;
                        speed = isDog ? 4.0f : 3.4f;
                        if (dist < 2.25f && a.attackTimer <= 0.06f) a.attackTimer = isDog ? 0.78f : 1.28f;
                        if (dist < 1.75f) { Damage(focus, 34); focus.grace = 1.25f; }
                    }
                    else
                    {
                        if (nearTarget != null && nearDist < 2.25f && a.attackTimer <= 0.06f) a.attackTimer = isDog ? 0.78f : 1.28f;
                        float angle = TimeSeconds * .42f + a.phase;
                        target = a.home + P(Mathf.Sin(angle) * 6.5f, Mathf.Cos(angle * .8f) * 5.5f);
                        speed = isDog ? 1.9f : 1.6f;
                    }
                    float moveMul = a.attackTimer > 0f ? (isDog ? 0.55f : 0.35f) : 1f;
                    var wv = Vector3.ClampMagnitude(target - a.pos, speed * moveMul * dt);
                    Vector3 prevP = a.pos;
                    a.pos = Map.SteerMove(a.pos, wv, ref a.detourSign);
                    Vector3 moved = a.pos - prevP;
                    if (a.attackTimer > 0f && (focus != null || nearTarget != null))
                    {
                        var f = (focus ?? nearTarget).pos - a.pos;
                        if (f.sqrMagnitude > .00001f) a.yaw = Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg;
                    }
                    else if (moved.sqrMagnitude > .00001f) a.yaw = Mathf.Atan2(moved.x, moved.z) * Mathf.Rad2Deg;
                    continue;
                }
                if (a.HasRoute)
                {
                    if (a.point >= a.road.Count)
                    {
                        if (a.monster) { Departed++; a.road = null; a.next = null; reserve.Push(a); }
                        crowd.RemoveAt(i); continue;
                    }
                    target = a.road[a.point]; speed = a.speed;
                    if (Vector3.Distance(a.pos, target) < (a.monster ? 1.2f : .65f)) { a.point++; continue; }
                }
                else
                {
                    if (a.patrol)
                    {
                        target = a.back ? a.home : a.other;
                        if ((a.pos - target).sqrMagnitude < 1.0f) a.back = !a.back;
                        speed = a.speed;
                    }
                    else
                    {
                        float angle = TimeSeconds * .32f + a.phase;
                        target = a.home + P(Mathf.Sin(angle) * 6, Mathf.Cos(angle) * 3);
                        speed = 1.8f;
                    }
                    float sight = a.library ? 8 : a.patrol ? 10 : 12;
                    if (active && dist < sight && Vector3.Distance(target, focus.pos) < (a.patrol ? 120 : 24))
                    {
                        target = focus.pos; speed = 3.10f + (int)a.rank * .43f;
                        if (dist < 1.32f && !a.warden) { focus.study = 0; focus.Park(Map); focus.round.Catch(a.rank); }
                    }
                }
                if (a.monster && ((active && dist < 2.35f) || (nearTarget != null && nearDist < 2.25f)) && a.attackTimer <= 0.06f)
                    a.attackTimer = a.critterKind == 2 ? 0.78f : 1.28f;
                if (active && (a.monster || a.warden) && dist < 1.75f)
                {
                    Damage(focus, a.monster ? 34 : 18); focus.grace = 1.25f;
                }
                var desired = a.monster ? SwarmVelocity(a, target - a.pos) * (a.attackTimer > 0f ? (a.critterKind == 2 ? 0.55f : 0.35f) : 1f) * dt : Vector3.ClampMagnitude(target - a.pos, speed * dt);
                Vector3 oldPos = a.pos;
                a.pos = Map.SteerMove(a.pos, desired, ref a.detourSign);
                var v = a.pos - oldPos;
                if (!a.monster)
                {
                    a.stuckTimer += dt;
                    if (a.stuckTimer >= 0.9f)
                    {
                        if ((a.pos - a.stuckOrigin).sqrMagnitude < 0.28f * 0.28f)
                        {
                            a.detourSign = -a.detourSign;
                            if (a.HasRoute && a.road.Count > 0)
                            {
                                var reroute = Map.Route(a.pos, a.road[a.road.Count - 1]);
                                if (reroute.Count > 0) { a.road = reroute; a.point = 0; }
                            }
                            else if (a.patrol) a.back = !a.back;
                        }
                        a.stuckOrigin = a.pos; a.stuckTimer = 0f;
                    }
                }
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
            w.Write(a.bioCd); w.Write(a.aiCd); w.Write(a.selfStun); w.Write(a.copiedSkill); w.Write(m.Boost);
            w.Write(a.critterKind); w.Write(a.critterMag); w.Write(a.critterReload); w.Write(a.aiming);
            int crowdCount = Math.Min(crowd.Count, 1200);
            w.Write(crowdCount);
            for (int i = 0; i < crowdCount; i++)
            {
                var npc = crowd[i];
                w.Write(npc.id); V(w, npc.pos); w.Write(npc.yaw);
                w.Write(npc.size); w.Write(npc.frozenUntil); w.Write(npc.rooted);
                byte kindByte = (byte)(npc.wild ? (6 + Math.Clamp(npc.critterKind, 0, 3)) : npc.monster ? 5 : npc.student ? 4 : npc.warden ? 3 : (int)npc.rank);
                if ((npc.monster || npc.wild) && npc.attackTimer > 0f) kindByte |= 128;
                w.Write(kindByte);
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
