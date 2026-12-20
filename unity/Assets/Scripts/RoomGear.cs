using System;
using UnityEngine;

namespace Jingshi
{
    // Only the equipped items cross the connection. Balances and save data stay on the device.
    [Serializable] sealed class RoomGear
    {
        public string role;
        public int gun,tier;
        public bool pack,armor,med;
        public RoomGear(){}
        public RoomGear(Profile p)
        {
            role=p.operatorId;gun=p.gun;tier=p.ModTier(p.gun);
            pack=p.pack;armor=p.armor;med=p.med;
        }
        public bool Available(Rules rules)=>
            Array.Exists(rules.operators,x=>x.id==role) && Array.Exists(rules.guns,x=>x.id==gun)
            && tier>=0 && tier<=3;
        public Profile ForGame() => new Profile {
            operatorId=role,gun=gun,pack=pack,armor=armor,med=med,
            weapons=new[]{new Profile.WeaponRecord{id=gun,escapes=Profile.ModGoal(tier)}}
        };
        public GearCaption Describe(Rules rules)
        {
            var op=Array.Find(rules.operators,x=>x.id==role);
            var weapon=Array.Find(rules.guns,x=>x.id==gun);
            return new GearCaption{role=op.name,gun=weapon.name,tint=op.color,mod=tier==0?"原厂":Profile.ModName(tier)};
        }
    }
    [Serializable] sealed class GearCaption { public string role,gun,tint,mod; }
    [Serializable] sealed class PairCaption { public GearCaption own,other; public bool isHost; }

    public sealed partial class RaidGame
    {
        RoomGear ownKit,otherKit;
        void TransferKit()
        {
            ownKit=new RoomGear(profile);
            JingshiSend("kit "+JsonUtility.ToJson(ownKit));
        }
        void ReceiveKit(string data)
        {
            var remote=JsonUtility.FromJson<RoomGear>(data);
            if(remote==null || !remote.Available(rules))return;
            otherKit=remote;
            var roster=new PairCaption{isHost=peerHost,own=ownKit.Describe(rules),other=otherKit.Describe(rules)};
            JingshiRoom("kits "+JsonUtility.ToJson(roster));
        }
    }
}
