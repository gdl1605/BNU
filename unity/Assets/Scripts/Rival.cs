using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    [Serializable] public class RivalStart
    {
        public string id, name;
        public bool heavy;
        public Vector3 position;
        public string[] targets;
        public string exit;
    }

    [Serializable] public class RivalSettings
    {
        public int hp, armor, damage, burst;
        public float speed, range, alertDelay, extractionSeconds, searchSeconds, cooldown, bulletSpeed;
    }

    public enum RivalMode { Seek, Search, Engage, Retreat, Escape, Gone, Down }
    public sealed class Rival
    {
        public RivalStart site;
        public RivalSettings stats;
        public Vector3 feet,previous,aimPoint,priorTarget;
        public int hp,maxHp,burst,index;
        public float yaw,gait,speed,crouch,aim,recoil,hit,down,timer,progress,volley,aware,jam;
        public RivalMode mode;
        public Item cargo;
        public Cache target;
        public Marker exit;
        public bool Active=>mode!=RivalMode.Gone && hp>0;
        public bool Heavy=>site.heavy;
        public Vector3 Head=>feet+Vector3.up*(1.67f-.32f*crouch);
        public Vector3 Chest=>feet+Vector3.up*(1.21f-.31f*crouch);
        public Vector3 Shoulder=>feet+Quaternion.Euler(0,yaw,0)*new Vector3(.115f,1.51f-.315f*crouch,0);
        public Vector3 Muzzle=>Shoulder+Quaternion.Euler(0,yaw,0)*Vector3.forward*(Heavy?.894f:.724f);
        public bool Visible,warning;
    }

    public sealed partial class Round
    {
        public readonly List<Rival> Rivals=new List<Rival>();
        public Rival RivalTarget;
        public int RivalKills;
        public bool RivalHit;
    }
}
