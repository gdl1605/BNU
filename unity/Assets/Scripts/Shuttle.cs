using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        public bool ShuttleEnabled=>Opponent==null || Coop;
        public Marker ShuttleStop=>map.shuttleStop;
        public float ShuttleStart=-1;
        public bool TookShuttle;
        public bool ShuttleActive=>ShuttleStart>=0;
        public float ShuttleWait=>ShuttleActive?Mathf.Max(0,ShuttleStart+8-Clock):8;
        public bool ShuttleReady=>ShuttleActive && ShuttleWait<=0;
        public bool AtShuttle=>ShuttleEnabled && Eye.x>map.shuttleStop.position.x-.94f && Height<.25f &&
            FlatDistance(Eye,ShuttleStop.position)<2.55f && !Downed && ReachShuttleReader();
        bool ReachShuttleReader()
        {
            var to=ShuttleStop.position+new Vector3(-.63f,1.25f,0)-Eye;
            return WallDistance(Eye,to.normalized,to.magnitude)>=to.magnitude-.01f;
        }
        public bool MayBoard=>AtShuttle && Grounded && (!Coop || (Opponent.AtShuttle && Opponent.Grounded));
        bool boarding,doorBell;

        void UpdateShuttle()
        {
            if(!ShuttleReady || doorBell)return;
            doorBell=true;
            Sound?.Invoke("shuttleDoor");
            Tell("西线校车就绪   ·   前门上车");
        }

        bool UseShuttle(bool held,float dt)
        {
            if(!Returning || !AtShuttle || !Grounded)
            {
                if(boarding)Progress=0;
                boarding=false;
                return false;
            }
            Near=null;
            if(!boarding || !held)Progress=0;
            boarding=held;
            if(!held || waitForRelease)return true;
            if(!ShuttleActive)
            {
                Progress+=dt/.8f;
                if(Progress>=1)
                {
                    Progress=0;waitForRelease=true;ShuttleStart=Clock;
                    Sound?.Invoke("shuttleStart");
                    if(Coop)
                    {
                        Opponent.ShuttleStart=ShuttleStart;
                        Opponent.Progress=0;
                        Opponent.Sound?.Invoke("shuttleStart");
                    }
                    Tell("已启动   ·   可在站牌后避险");
                    // The starter is loud. A responder approaches along the west road.
                    var at=ShuttleStop.position+new Vector3(-2.1f,3,15);
                    AddDrone(at,"hunter");
                    foreach(var bot in Bots)if(bot.hp>0 && FlatDistance(bot.position,ShuttleStop.position)<26)
                    {bot.destination=ShuttleStop.position;bot.investigate=8;}
                }
            }
            else if(!ShuttleReady || !MayBoard)Progress=0;
            else
            {
                Progress+=dt;
                if(Progress>=1)
                {
                    Zone=ShuttleStop;TookShuttle=true;Result=Outcome.Extracted;
                    if(Coop){Opponent.TookShuttle=true;Opponent.Zone=ShuttleStop;}
                }
            }
            return true;
        }
    }

    public sealed partial class RaidView
    {
        Transform shuttleBody;
        Vector3 shuttleOrigin;
        float shuttleTravel,doorPosition;

        void BuildShuttle(FieldData map)
        {
            var shell=System.Array.Find(map.cover,b=>b.type=="shuttle");
            shuttleOrigin=new Vector3(shell.x,0,shell.z);
            shuttleBody=Group(field.transform,"京师校车 · 16");
            shuttleBody.localPosition=shuttleOrigin;
            var geometry=Group(shuttleBody,"车身与内饰");
            ShuttleShell(geometry);
            ShuttleCab(geometry);
            ShuttleInterior(geometry);
            ShuttleGlass(geometry);
            ShuttleSigns(geometry);
            Bake(geometry);
            DisposeShuttleShell();
            ShuttleWheels(shuttleBody);
            BuildShuttleDoor(shuttleBody);
            BuildShuttleLights(shuttleBody);
        }

        void ShuttleFrame(Round r,float dt)
        {
            if(!r.ShuttleActive)return;
            float open=Mathf.MoveTowards(doorPosition,r.ShuttleReady?1:0,dt*1.8f);
            if(!Mathf.Approximately(open,doorPosition))
            {
                doorPosition=open;
                ShuttleDoor(open);
                reflectedView=default;
            }
            ShuttleLights(dt,!r.ShuttleReady,r.ShuttleReady);
        }
        void RideShuttle(float phase)
        {
            float t=Mathf.Clamp01((phase-.20f)/.80f);
            float distance=9.6f*t*t;
            ShuttleDoor(Mathf.Clamp01(1-phase*4.7f));
            SpinShuttle(distance-shuttleTravel);shuttleTravel=distance;
            shuttleBody.position=shuttleOrigin+Vector3.forward*distance;
            ShuttleLights(Time.deltaTime,false,false);
            var arc=Mathf.SmoothStep(0,1,phase);
            var look=shuttleBody.position+new Vector3(0,1.53f,2.55f-1.55f*arc);
            var cameraPoint=shuttleOrigin+new Vector3(1.32f+5.91f*arc,2.38f+1.62f*arc,10.45f+distance*.49f);
            camera.fieldOfView=45+phase*9;
            // Keep the last shot clear of rotors between the tracking camera and the grille.
            foreach(var drone in bots)
            {
                if(!drone.activeSelf)continue;
                var ray=look-cameraPoint;
                var offset=drone.transform.position-cameraPoint;
                var closest=ray*Mathf.Clamp01(Vector3.Dot(offset,ray)/ray.sqrMagnitude);
                if((offset-closest).sqrMagnitude<14.44f)drone.SetActive(false);
            }
            camera.transform.SetPositionAndRotation(cameraPoint,Quaternion.LookRotation(look-cameraPoint));
            sky.position=cameraPoint;
            ReflectPavement();
        }
    }
}
