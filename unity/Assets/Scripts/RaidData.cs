using System;
using UnityEngine;

namespace Jingshi
{
    // Map data uses positive south. Unity uses positive north.
    [Serializable] public class Marker
    {
        public string id, name, pool, type;
        public Vector3 position;
        public float yaw, pitch;
    }

    [Serializable] public class Solid
    {
        public string id, type;
        public float x, z, w, d, h;
        public Vector3 Center => new Vector3(x, h * .5f, z);
        public Vector3 Size => new Vector3(w, h, d);
    }

    [Serializable] public class CoreSite
    {
        public string id, name;
        public Vector3[] guards;
    }

    [Serializable] public class LandingZone
    {
        public string id,name;
        public Vector3 position;
        public Vector3[] escorts;
    }

    [Serializable] public class FieldData
    {
        [Serializable] public class Limits { public float left, right, top, bottom; }
        public Limits bounds;
        public Marker spawn,shuttleStop;
        public Marker[] caches, exits, patrols;
        public RivalStart[] rivals;
        public string[] surveySites;
        public Solid[] cover;
        public CoreSite[] coreSites;
        public LandingZone[] landingZones;
        public ArchiveSite archive;
        public Solid cacheSize;

        public static FieldData Read()
        {
            var map = JsonUtility.FromJson<FieldData>(Resources.Load<TextAsset>("map").text);
            map.spawn.position.z *= -1;
            map.shuttleStop.position.z*=-1;
            foreach (var points in new[] {map.caches, map.exits, map.patrols})
                foreach (var p in points) p.position.z *= -1;
            foreach (var s in map.rivals) s.position.z *= -1;
            foreach (var s in map.cover) s.z *= -1;
            foreach (var site in map.coreSites)
                for (int i=0;i<site.guards.Length;i++) site.guards[i].z*=-1;
            foreach (var landing in map.landingZones)
            {
                landing.position.z*=-1;
                for (int i=0;i<landing.escorts.Length;i++) landing.escorts[i].z*=-1;
            }
            map.archive.center.z*=-1;map.archive.safe.z*=-1;
            for(int i=0;i<map.archive.guards.Length;i++)map.archive.guards[i].z*=-1;
            map.bounds.top *= -1;
            map.bounds.bottom *= -1;
            return map;
        }
    }

    [Serializable] public class Operator
    {
        public string id, name, role, trait, color;
        public int hp, kits, heal, slots, mags;
        public float move, reload, search;
    }

    [Serializable] public class Gun
    {
        public int id, size, damage, pellets;
        public string name, model, color;
        public float interval, zoom, reload, spread, range;
    }

    [Serializable] public class DroneSpec
    {
        public string id, pool;
        public int hp, damage;
        public float altitude, radius, speed, interval;
    }

    [Serializable] public class Item
    {
        public string id,name,pool;
        public int value;
        public bool airdrop;
        public Item Copy(bool fromDrop=false) => new Item {id=id,name=name,pool=pool,value=value,airdrop=fromDrop};
    }
    [Serializable] public class Pool { public string id; public int kits, magazines; }
    [Serializable] public class Upgrade { public string id, name, effect; public int price; }

    [Serializable] public class Contract
    {
        public string id,name;
        public int value,bountyKills,bounty;
    }
    [Serializable] public class Mobility
    {
        public float coyoteSeconds,mantleSeconds,mantleReach,slideSeconds,slideSpeed,slideRecovery;
        public float dashCooldown,dashSpeed,dashSeconds,scanCooldown,scanSeconds,jamSeconds,jamRadius;
    }

    [Serializable] public class Operation
    {
        public float highRiskSeconds, highRiskMultiplier, highRiskHealth, highRiskFireInterval,
            highRiskSpotRange, alertRadius, dropAnnouncement, dropLanding, crouchHeight, warningSeconds, commitSeconds,archiveOpenSeconds,alarmSeconds;
    }

    [Serializable] public class Rules
    {
        public float duration, exitSeconds, searchSeconds, exitRadius, searchRadius;
        public Contract contract;
        public Operation operation;
        public Mobility mobility;
        public Operator[] operators;
        public Gun[] guns;
        public Item[] items;
        public Pool[] pools;
        public DroneSpec[] drones;
        public RivalSettings raider, guard;
        public Upgrade[] upgrades;
    }

    [Serializable] public class Profile
    {
        public int gun, credits, runs, escapes, best, kills;
        public int riskWins, recoveredDrops, rivalsDown;
        public int duels,blueWins,redWins,cpuWins,cores;
        public float sensitivity=1,adsSensitivity;
        public bool muted;
        public string operatorId = "guide";
        public bool armor, med, pack;

        // Saved by stable weapon ID, independently of loadout order.
        [Serializable] public class WeaponRecord { public int id, escapes; }
        public WeaponRecord[] weapons;
        public int GunRuns(int id)
        {
            if(weapons!=null)
                foreach(var record in weapons)
                    if(record.id==id) return record.escapes;
            return 0;
        }
        public static int ModGoal(int tier) => tier==3?6:tier==2?3:tier==1?1:0;
        public static string ModName(int tier) => tier==3?"抑制器":tier==2?"制退器":tier==1?"快拔弹匣":"原厂";
        public static string ModEffect(int tier) => tier==3?"枪声传播距离 −50%":tier==2?"后坐与散布 −25%":tier==1?"换弹用时 −15%":"";
        public int ModTier(int id)
        {
            int count=GunRuns(id);
            for(int t=3;t>0;t--) if(count>=ModGoal(t))return t;
            return 0;
        }
        void CreditWeapon(int id)
        {
            if(weapons!=null)
                foreach(var record in weapons)
                    if(record.id==id) {record.escapes++;return;}
            int at=weapons?.Length??0;
            Array.Resize(ref weapons,at+1);
            weapons[at]=new WeaponRecord{id=id,escapes=1};
        }

        public bool Owns(string id) => id == "med" ? med : id == "pack" ? pack : armor;

        public void Buy(Upgrade gear)
        {
            if (Owns(gear.id) || credits < gear.price) return;
            credits -= gear.price;
            if (gear.id == "pack") pack = true;
            if (gear.id == "armor") armor = true;
            if (gear.id == "med") med = true;
        }

        public void Settle(Round r)
        {
            runs++;
            kills += r.Kills;
            rivalsDown += r.RivalKills;
            if (r.Result != Outcome.Extracted) return;
            escapes++;
            CreditWeapon(r.Weapon.id);
            credits += r.Payout;
            if (r.HasCore) cores++;
            if (r.HighRisk) riskWins++;
            if (r.HasAirdropCargo) recoveredDrops++;
            best = Math.Max(best, r.Payout);
        }
    }
}
