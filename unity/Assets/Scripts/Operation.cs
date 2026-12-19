using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        public readonly bool HighRisk;
        public readonly float Duration;
        public readonly LandingZone LandingZone;
        public readonly Vector3 DropPoint;
        public Cache DropCache {get;private set;}
        public bool DropAnnounced {get;private set;}
        public float DropIn=>rules.operation.dropLanding-Clock;
        public bool HasAirdropCargo => Bag.Exists(item=>item.airdrop);
        public bool DropAvailable=>DropAnnounced && (DropCache==null || !DropCache.open);
        bool escortActive;
        public float Stance, Bloom;
        public bool Crouched,Sprinting;
        public float Spread => (.012f*Bloom+(Sprinting?.014f:0)+(Grounded?0:.021f))*
            (Crouched?.64f:1)*(Aiming?.24f:1)*Stability;

        void AddDrone(Vector3 position,string type)
        {
            var spec=Array.Find(rules.drones,d=>d.id==type);
            int hp=Mathf.RoundToInt(spec.hp*(HighRisk?rules.operation.highRiskHealth:1));
            Bots.Add(new Bot {
                spec=spec, hp=hp,maxHp=hp,
                home=position,position=position,timer=type=="hunter"?1.7f:HighRisk?1.38f:1.9f,
                phase=Bots.Count==0?0:UnityEngine.Random.Range(0f,2*Mathf.PI)
            });
        }

        void MissionFrame(float dt)
        {
            Bloom=Mathf.Max(0,Bloom-dt*.91f);
            if(Opponent!=null)return;
            if(!DropAnnounced && Clock>=rules.operation.dropAnnouncement)
            {
                DropAnnounced=true;
                if(HighRisk) Sound?.Invoke("inbound");
            }
            if(!escortActive && DropIn<=2.5f)
            {
                escortActive=true;
                for(int i=0;i<(HighRisk?2:1);i++)
                {
                    AddDrone(LandingZone.escorts[i],i==0 && HighRisk?"heavy":"scout");
                    var guard=Bots[Bots.Count-1];
                    guard.insertion=2.6f;
                    guard.investigate=8.5f;
                    guard.destination=DropPoint;
                }
            }
            if(DropIn>0 || DropCache!=null) return;
            SpawnLoot(DropPoint,"rare",false);
            DropCache=Chests[Chests.Count-1];
            DropCache.airdrop=true;
            DropCache.loot.airdrop=true;
            var solid=CacheBounds(DropPoint);
            walls.Add(solid);
            if(Inside(Eye,solid) && Height<solid.max.y)
            {
                Height=solid.max.y;
                Vertical=Mathf.Max(0,Vertical);
            }
            if(HighRisk) Sound?.Invoke("arrived");
        }

        void GunReport()
        {
            // Patrols investigate the firing point. Cover breaks the visual lock.
            float range=rules.operation.alertRadius*(HighRisk?1.26f:1f);
            if(Weapon.model=="sniper" || Weapon.model=="lmg") range+=7;
            if(ModTier==3)range*=.5f;
            foreach(var rival in Rivals)
                if(rival.Active && (rival.feet-Eye).sqrMagnitude<range*range)
                {
                    rival.priorTarget=Eye;
                    rival.aware=Mathf.Max(rival.aware,2.2f);
                }
            foreach(var b in Bots)
            {
                if(b.hp<=0 || b.alert || b.jam>0 || (b.position-Eye).sqrMagnitude>range*range) continue;
                b.destination=Eye;
                b.investigate=5.5f;
            }
        }

        void Fly(Bot b,Vector3 direction,float distance)
        {
            direction.y=0;
            float clearance=b.position.y-.45f;
            var start=b.position;
            var step=Vector3.ClampMagnitude(direction,distance);
            Move(ref b.position,step,clearance);
            if((b.position-start).sqrMagnitude>=step.sqrMagnitude*.5f) return;
            var across=new Vector3(step.z,0,-step.x).normalized*distance;
            if(Mathf.Sin(b.phase)<0)across=-across;
            Move(ref b.position,across,clearance);
            if((b.position-start).sqrMagnitude<.000001f) Move(ref b.position,-across,clearance);
        }
    }
}
