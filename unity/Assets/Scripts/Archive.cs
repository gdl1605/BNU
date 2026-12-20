using System;
using UnityEngine;

namespace Jingshi
{
    [Serializable] public class ArchiveSite
    {
        public Vector3 center,safe,size;
        public Vector3[] guards;
        public bool Inside(Vector3 p)=>Mathf.Abs(p.x-center.x)<6 && Mathf.Abs(p.z-center.z)<6;
        public Vector3 Handle=>safe+new Vector3(-.785f,.74f,0);
    }
    public partial class Cache {public bool archive;}

    public sealed partial class Round
    {
        public Cache Archive {get;private set;}
        public bool InArchive=>map.archive.Inside(Eye);
        public bool HasManuscript=>Bag.Contains(Archive.loot);
        public float ArchiveAlarm {get;private set;}
        public float ArchiveOpening {get;private set;}
        public bool TurningDial=>Near==Archive && Progress>0 && !SearchActive;
        public Vector3 SafeHandle=>map.archive.Handle;
        Bounds[] overhead;
        void AddArchive()
        {
            var site=map.archive;
            SpawnLoot(site.safe,"archive",false);
            Archive=Chests[Chests.Count-1];
            Archive.id="archive-vault";Archive.archive=true;
            walls.Add(new Bounds(site.safe+Vector3.up*site.size.y*.5f,site.size));
            overhead=new[]{
                new Bounds(new Vector3(-33.08f,2.90f,2.5f),new Vector3(2.34f,.14f,7.12f)),
                new Bounds(site.center+Vector3.up*4.36f,new Vector3(12.32f,.32f,12.32f)),
                new Bounds(site.center+new Vector3(-6,3.675f,0),new Vector3(.32f,1.05f,3.8f)),
                new Bounds(site.center+new Vector3(0,3.675f,6),new Vector3(3.8f,1.05f,.32f))
            };
        }
        void TurnSafeDial(float dt)
        {
            if(Progress<=0)Sound?.Invoke("unlock");
            ArchiveOpening=Mathf.Min(1,ArchiveOpening+dt/rules.operation.archiveOpenSeconds);
            Progress=ArchiveOpening;
        }
        void ArchiveTaken()
        {
            ArchiveAlarm=rules.operation.alarmSeconds;
            Sound?.Invoke("archive");
            if(Opponent!=null){Opponent.ArchiveAlarm=ArchiveAlarm;Opponent.Sound?.Invoke("archive");if(!Coop)return;}
            AddDrone(map.archive.guards[0],"scout");
            if(HighRisk)AddDrone(map.archive.guards[1],"hunter");
            foreach(var b in Bots)
            {
                if(b.hp<=0 || FlatDistance(b.position,Archive.position)>30)continue;
                b.investigate=ArchiveAlarm;
                b.destination=map.archive.center+new Vector3(0,0,7);
            }
        }
    }

    public sealed partial class RaidView
    {
        float dialFocus;
        void FurnishArchive(Transform ground,ArchiveSite site)
        {
            var root=Group(ground,"京师校史档案馆");root.localPosition=site.center;
            ArchiveShell(root);
            ArchiveShelves(root);
            ArchiveDesk(root);
            ArchiveSigns(root);
        }
        void InstallVault(ArchiveSite site)
        {
            var root=Group(field.transform,"档案馆灯光");root.localPosition=site.center;
            ArchiveLight(root);
            var safe=Group(field.transform,"校史密匣");safe.localPosition=site.safe;
            ArchiveSafe(safe);
        }
        void ArchiveFrame(Round r,float dt)
        {
            ArchiveLightFrame(r.ArchiveAlarm>0,dt);
            ArchiveSafeFrame(r.ArchiveOpening,r.HasManuscript,r.Clock);
            dialFocus=Mathf.MoveTowards(dialFocus,r.TurningDial?1:0,dt*3.6f);
            if(dialFocus<=0)return;
            var look=Quaternion.LookRotation(r.SafeHandle-camera.transform.position);
            camera.transform.rotation=Quaternion.Slerp(camera.transform.rotation,look,Mathf.SmoothStep(0,1,dialFocus));
            camera.fieldOfView=Mathf.Lerp(camera.fieldOfView,62,dialFocus);
        }
    }
}
