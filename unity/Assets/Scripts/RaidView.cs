using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Collision and visible cover share the same campus coordinates.
    public sealed partial class RaidView : WorldKit
    {
        readonly Camera camera;
        readonly GameObject field, hands;
        readonly Transform gun, flash, blade;
        readonly List<OperatorRig> props=new List<OperatorRig>();
        readonly List<GameObject> locators=new List<GameObject>();
        readonly List<Transform> eyes=new List<Transform>();
        float lower,surveyFocus;
        Vector3 surveyPoint;
        Material lens;
        readonly List<GameObject> chests=new List<GameObject>();
        readonly List<RivalActor> rivals=new List<RivalActor>();
        readonly List<GameObject> bots=new List<GameObject>();
        readonly List<GameObject> bolts=new List<GameObject>();
        readonly List<Transform[]> rotors=new List<Transform[]>();
        readonly LineRenderer tracer;
        readonly Transform sky;
        readonly Material dusk;
        float zoom,lean,sprint,swayX,swayY;
        Quaternion gaze;
        Vector3 previous;
        public RaidView(Camera cam, FieldData map, Rules rules, Round r)
        {
            camera=cam;
            field=new GameObject("京师广场");
            var ground=Group(field.transform,"Blockout");
            sky=Part(field.transform,r.Eye,Vector3.one*350,Ink).transform;
            dusk=new Material(Resources.Load<Shader>("Dusk"));
            var horizon=sky.GetComponent<MeshRenderer>();
            horizon.sharedMaterial=dusk;
            horizon.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
            BuildField(map,rules,ground);
            StreetFurniture(ground);
            Landscape(ground,map);
            CityEdge(ground);
            FurnishArchive(ground,map.archive);
            BusStop(ground);
            Bake(ground);
            ReleaseGrove();
            BuildCampus(field.transform);
            BuildShuttle(map);
            BuildPavement();
            InstallVault(map.archive);
            BuildRescue(map,rules,field.transform);
            BuildEvacuation(field.transform);
            BuildClimb(field.transform,r.Role);
            BuildSlideSpray(field.transform);
            CreateWeather(field.transform);
            MakeTrail();
            previous=r.Eye;
            gaze=r.Facing;
            r.Impact=(point,n)=>Fragments(field.transform,point,Orange,n);
            foreach (var b in r.Bots) bots.Add(Drone(b));
            SetupRivalFx(field.transform);
            if(r.Opponent!=null)BuildPeer(field.transform,r);
            foreach(var rival in r.Rivals)rivals.Add(new RivalActor(field.transform,rival.Heavy));
            hands=new GameObject("View model");
            hands.transform.SetParent(camera.transform,false);
            gun=Group(hands.transform,r.Weapon.name);
            flash=GunModel(r);
            BuildPlume(flash,r);
            BuildBrass(field.transform,r);
            blade=Group(hands.transform,"折光");
            bladeRig.BuildBlade(blade,r.Role);
            foreach(var t in blade.GetComponentsInChildren<Transform>()) t.gameObject.layer=8;
            var overlay=Group(hands.transform,"Weapon camera").gameObject.AddComponent<Camera>();
            overlay.clearFlags=CameraClearFlags.Depth;
            overlay.cullingMask=1<<8;
            overlay.depth=camera.depth+1;
            overlay.nearClipPlane=.01f;
            overlay.farClipPlane=4;
            overlay.fieldOfView=56;
            camera.cullingMask=~(1<<8);
            foreach (var t in gun.GetComponentsInChildren<Transform>()) t.gameObject.layer=8;
            tracer=Group(field.transform,"Pulse").gameObject.AddComponent<LineRenderer>();
            tracer.sharedMaterial=Surface("#ffdc99",false);
            tracer.startWidth=.022f; tracer.endWidth=.009f; tracer.positionCount=2;
            tracer.enabled=false;
            r.Beam=target=>{tracer.SetPosition(1,target);shots++;};
            Frame(r);
        }

        void BuildField(FieldData map, Rules rules, Transform root)
        {
            foreach (var side in new[]{-1,1})
            {

                Part(root,new Vector3(side*53,.29f,25),new Vector3(.24f,.58f,124),Ink);
                Part(root,new Vector3(side*53,.62f,25),new Vector3(.1f,.08f,124),Orange,true);
            }
            Building(root,0,-66,100,20,26);
            foreach (float z in new[]{map.bounds.top,map.bounds.bottom})
            {
                Part(root,new Vector3(0,.29f,z),new Vector3(106,.58f,.24f),Ink);
                Part(root,new Vector3(0,.62f,z),new Vector3(106,.08f,.1f),Orange,true);
            }
            int index=0;
            foreach (var o in map.cover)
            {
                if(o.type=="archive" || o.type=="shuttle" || o.type=="shelter")continue;
                var t=Group(root,o.id);
                t.localPosition=o.Center;
                if (o.type=="tree")
                {
                    Grove(t,o,index++);
                }
                else if (o.type=="bell") continue; // Original bronze bell is loaded from Campus.bytes.
                else if (o.type=="container" || o.type=="barrier")
                {
                    float w=Mathf.Max(o.w,o.d), d=Mathf.Min(o.w,o.d);
                    string color=index++%3==0?"#a94725":"#284555";
                    if (o.d>o.w) t.localRotation=Quaternion.Euler(0,90,0);
                    IndustrialCover(t,w,d,o.h,color);
                    if(o.type=="container") RoofDetails(t,w,d,o.h);
                }
                else PlazaCover(t,o);
            }
        }

        GameObject Drone(Bot b)
        {
            var t=Group(field.transform,b.spec.id);
            bool heavy=b.spec.id=="heavy";
            bool hunter=b.spec.id=="hunter";
            var blades=new Transform[4]; int k=0;
            var shell=Prop("drone",b.spec.id,t);
            if(shell!=null) shell.Airframe(t,b.spec.id);
            var eye=Part(t,new Vector3(0,0,.504f),Vector3.one*.28f,hunter?"#f868ff":"#ff4822",true,PrimitiveType.Sphere).transform;
            eyes.Add(eye);
            foreach (int s in new[]{-1,1})
                foreach (int d in new[]{-1,1})
                {
                    var p=new Vector3(s*1.02f,.38f,d*.72f);
                    blades[k++]=Part(t,p,new Vector3(.90f,.022f,.092f),Ink).transform;
                }
            rotors.Add(blades);
            if (heavy) t.localScale=Vector3.one*1.28f;
            return t.gameObject;
        }

        GameObject Chest(Cache c)
        {
            var t=Group(field.transform,c.rivalPack?"对手背包":"物资箱");
            t.localPosition=c.position;
            string color=c.core?"#e690ff":c.airdrop?"#fa903a":c.loot.pool=="rare"?"#ffdc63":Orange;
            Transform signal=Group(t,"物资信标");
            locators.Add(signal.gameObject);
            if(c.archive)return t.gameObject;
            if(c.roof)
            {
                var kit=Prop("survey","kit",t);
                if(kit!=null)kit.SurveyCase(t);
                Part(signal,new Vector3(0,.40f,.09f),new Vector3(.22f,.008f,.021f),"#ffb13f",true);
                return t.gameObject;
            }
            if(c.rivalPack)
            {
                var bag=Prop("rival","pack",t);
                if(bag!=null)bag.FieldBag(t);
                Ring(signal,Vector3.up*.039f,.54f,Orange,12,.035f);
                return t.gameObject;
            }
            if (c.core || c.airdrop)
            {
                Ring(signal,Vector3.up*.06f,1.74f,color,24,.07f);
                Part(signal,Vector3.up*3.1f,Vector3.one*.42f,color,true).transform.localRotation=Quaternion.Euler(30,35,18);
            }
            var shell=Prop("case",c.core?"core":c.loot.pool,t);
            if(shell!=null) shell.Case(t,c);
            // The light is mounted on the case, out of the weapon's line of sight.
            Part(signal,new Vector3(0,1.006f,-.33f),new Vector3(.65f,.023f,.026f),color,true);
            if (c.drop) t.localScale=Vector3.one*.62f;
            return t.gameObject;
        }

        // Reuse identical chassis instead of generating one mesh and material per patrol.
        readonly Dictionary<string,Transform> originals=new Dictionary<string,Transform>();
        OperatorRig Prop(string kind,string variation,Transform host)
        {
            string key=kind+variation;
            if(originals.TryGetValue(key,out var source))
            {
                host.gameObject.AddComponent<MeshFilter>().sharedMesh=source.GetComponent<MeshFilter>().sharedMesh;
                host.gameObject.AddComponent<MeshRenderer>().sharedMaterial=source.GetComponent<MeshRenderer>().sharedMaterial;
                return null;
            }
            var model=new OperatorRig(); props.Add(model);originals.Add(key,host);
            return model;
        }

        readonly OperatorRig rig=new OperatorRig(),bladeRig=new OperatorRig();
        Transform GunModel(Round r)
        {
            float reach=rig.Build(gun,r.Weapon,r.Role,true,r.ModTier);
            var optic=Part(gun,rig.EyePiece,
                new Vector3(rig.EyeOpening.x,rig.EyeOpening.y,.008f),Ink,false,PrimitiveType.Sphere);
            lens=new Material(Resources.Load<Shader>("Lens"));
            lens.SetFloat("_Reflex",rig.Telescopic?0:1);
            optic.GetComponent<Renderer>().sharedMaterial=lens;
            var muzzle=Group(gun,"枪口");
            muzzle.localPosition=new Vector3(0,.005f,reach+.016f);
            return muzzle;
        }

        public float AimBlend=>zoom;

        int shots;
        public void Frame(Round r,Command input=default)
        {
            float dt=Time.deltaTime;
            var move=r.Eye-previous;
            previous=r.Eye;
            zoom=Mathf.Lerp(zoom,r.Aiming?1:0,1-Mathf.Exp(-18*dt));
            if(lens) lens.SetFloat("_Aim",zoom);
            float yawDelta=Mathf.DeltaAngle(gaze.eulerAngles.y,r.Yaw);
            float tiltDelta=Mathf.DeltaAngle(gaze.eulerAngles.x,-r.Pitch);
            gaze=r.Facing;
            swayX=Mathf.Lerp(swayX,Mathf.Clamp(yawDelta*-.35f,-1,1),1-Mathf.Exp(-12*dt));
            swayY=Mathf.Lerp(swayY,Mathf.Clamp(tiltDelta*.28f,-1,1),1-Mathf.Exp(-12*dt));
            sprint=Mathf.MoveTowards(sprint,r.Sprinting?1:0,dt*6.5f);
            float lateral=Vector3.Dot(move,r.Facing*Vector3.right)/Mathf.Max(.0001f,dt);
            lean=Mathf.Lerp(lean,Mathf.Clamp(-lateral*.14f,-3.5f,3.5f),1-Mathf.Exp(-12*dt));
            float step=move.sqrMagnitude>.000001f && r.Grounded && !r.Sliding?Mathf.Sin(r.Steps):0;
            float landing=Mathf.Sin(Mathf.PI*Mathf.Clamp01(r.Landing/.21f));
            float airborne=Mathf.Clamp(r.Vertical/8,-1,1);
            bool survey=r.Near!=null && r.Near.roof && r.Progress>0;
            if(survey)surveyPoint=r.Near.position+Vector3.up*.23f;
            surveyFocus=Mathf.MoveTowards(surveyFocus,survey?1:0,dt*3.4f);
            lower=Mathf.MoveTowards(lower,r.SearchActive || r.TurningDial || survey?1:0,dt*5);
            float holster=Mathf.Max(lower,Mathf.Clamp01(r.DrawTime/.22f));
            if(r.Mantling)zoom=0;
            gun.gameObject.SetActive(!r.Downed && !r.Mantling && !r.Blade && !(rig.Telescopic && zoom>.81f));
            blade.gameObject.SetActive(!r.Downed && !r.Mantling && r.Blade);
            sky.position=r.Eye;
            float kick=r.Recoil*r.Stability;
            camera.transform.SetPositionAndRotation(r.Eye+Vector3.up*(.019f*step-.055f*landing),r.Facing*Quaternion.Euler(-kick*.43f,0,lean));
            camera.fieldOfView=2*Mathf.Rad2Deg*Mathf.Atan(.68f/Mathf.Lerp(1,r.Weapon.zoom,zoom))+r.DashFraction*13;
            float reload=Mathf.Sin(Mathf.PI*r.Reload/r.ReloadSeconds);
            rig.AnimateReload(r.Reload>0?1-r.Reload/r.ReloadSeconds:0);
            float breath=Mathf.Sin(r.Clock*1.85f)*.0024f;
            var inertia=new Vector3(.019f*swayX+.013f*step*sprint,breath+.017f*swayY-.025f*sprint,.02f*r.Stance);
            gun.localPosition=Vector3.Lerp(new Vector3(.292f+.011f*step,-.298f-.082f*reload-.09f*r.DashFraction+.012f*step-.029f*airborne,.37f)+inertia,
                new Vector3(-rig.SightCenter.x,-rig.SightCenter.y,.265f-rig.EyePiece.z),zoom)-Vector3.forward*(Mathf.Lerp(.052f,.014f,zoom)*kick)-Vector3.up*(.37f*holster+.019f*landing*(1-zoom));
            gun.localRotation=Quaternion.Euler(-Mathf.Lerp(4,.62f,zoom)*kick+7*reload+sprint*4,(-6-sprint*9)*(1-zoom),32*reload+lean*(1-zoom)*1.5f+sprint*10);
            if(r.Blade)
            {
                float phase=1-Mathf.Clamp01(r.CutTime/r.CutDuration);
                float strike=phase<.39f?Mathf.SmoothStep(0,1,phase/.39f):Mathf.SmoothStep(1,0,(phase-.39f)/.61f);
                float swipe=r.HeavyCut?0:strike, thrust=r.HeavyCut?strike:0;
                var pivot=new Vector3(.27f,-.12f,.6f);
                var thrustPose=Quaternion.Euler(54*thrust,0,0);
                blade.localPosition=inertia+pivot-thrustPose*pivot+new Vector3(-.22f*swipe-.189f*thrust+.008f*step,
                    -.048f-.66f*holster+.012f*step-.044f*airborne-.03f*landing+.105f*thrust,
                    .064f+.17f*thrust+.045f*swipe);
                blade.localRotation=Quaternion.Euler(0, -11*swipe, 42*swipe+lean)*thrustPose;
            }
            while(bots.Count<r.Bots.Count) bots.Add(Drone(r.Bots[bots.Count]));
            AnimateSparks(dt);
            InspectFrame(r,dt,input.move.sqrMagnitude>0 || input.fire || input.aim || input.use || r.Mantling ||
                !r.Grounded || r.CutTime>0 || r.DrawTime>0 || r.Reload>0 || r.SearchActive || r.Dash>0 || r.Sliding);
            for(int n=0;n<shots;n++){FirePlume(r);Eject(r);}
            shots=0;
            UpdatePlume(dt);
            UpdateBrass(dt);
            tracer.enabled=r.Recoil>.62f;
            if (tracer.enabled) tracer.SetPosition(0,flash.position);
            for(int i=0;i<r.Bots.Count;i++)
            {
                var b=r.Bots[i];
                var t=bots[i].transform;
                t.gameObject.SetActive(b.hp>0);
                if (b.hp<=0) continue;
                t.position=b.position;
                t.rotation=Quaternion.LookRotation(r.Eye-b.position)*Quaternion.Euler(b.jam>0?18:0,0,Mathf.Sin(r.Clock*3+b.phase)*6);
                foreach(var blade in rotors[i]) blade.localRotation=Quaternion.Euler(0,r.Clock*(b.jam>0?18:1040),0);
                eyes[i].localScale=Vector3.one*(b.flash>0?.44f:b.alert && b.timer<.6f?.33f:.246f);
            }
            for(int i=0;i<r.Rivals.Count;i++)
            {
                var other=r.Rivals[i];var actor=rivals[i];
                bool present=other.mode!=RivalMode.Gone && other.down<1;
                actor.Show(present);
                if(present) actor.Pose(other.feet,other.yaw,other.gait,other.speed,other.crouch,other.aim,other.recoil,other.hit,other.down,other.pitch);
                RivalFrameFx(i,other,actor.Muzzle,dt);
            }
            while (chests.Count<r.Chests.Count) chests.Add(Chest(r.Chests[chests.Count]));
            for (int i=0;i<chests.Count;i++)
            {
                var cache=r.Chests[i];
                if(cache.open) { if(chests[i].activeSelf) chests[i].SetActive(false); continue; }
                bool visible=cache!=r.Near && !r.Aiming && (!cache.core || !r.HasCore);
                if(locators[i].activeSelf!=visible) locators[i].SetActive(visible);
            }
            while (bolts.Count<r.Bolts.Count)
            {
                var dart=Part(field.transform,Vector3.zero,new Vector3(.142f,.142f,.72f),"#ff5c22",true,PrimitiveType.Sphere);
                Part(dart.transform,Vector3.forward*.24f,new Vector3(1.18f,1.18f,.72f),"#ffda81",true,PrimitiveType.Sphere);
                bolts.Add(dart);
            }
            for(int i=0;i<bolts.Count;i++)
            {
                bolts[i].SetActive(i<r.Bolts.Count);
                if (i<r.Bolts.Count)
                {
                    var b=r.Bolts[i];
                    bolts[i].transform.SetPositionAndRotation(b.position,Quaternion.LookRotation(b.direction));
                }
            }
            FollowTrail(r);
            RescueFrame(r,dt);
            EvacuationFrame(r,dt,0);
            WeatherFrame(r,dt);
            ArchiveFrame(r,dt);
            if(surveyFocus>0)
            {
                var look=Quaternion.LookRotation(surveyPoint-camera.transform.position);
                camera.transform.rotation=Quaternion.Slerp(r.Facing,look,Mathf.SmoothStep(0,1,surveyFocus));
            }
            if(r.Mantling)
            {
                float phase=r.MantlePhase;
                float weight=Mathf.SmoothStep(0,1,Mathf.InverseLerp(0,.32f,phase))*
                    (1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.64f,1,phase)));
                float dip=Mathf.Lerp(18,43,Mathf.SmoothStep(0,1,Mathf.InverseLerp(.35f,.70f,phase)));
                var push=Quaternion.LookRotation(r.ClimbDir)*Quaternion.Euler(dip,0,-1.7f*Mathf.Sin(phase*6.28f));
                camera.transform.rotation=Quaternion.Slerp(r.Facing,push,weight);
            }
            if(r.Sliding)
            {
                float glide=Mathf.Sin(r.SlidePhase*Mathf.PI);
                camera.fieldOfView+=5*glide;
                camera.transform.rotation*=Quaternion.Euler(0,0,-4f*glide);
                gun.localPosition+=new Vector3(-.06f,-.054f,.032f)*glide;
                gun.localRotation*=Quaternion.Euler(6*glide,5*glide,21*glide);
            }
            ClimbHands(r,dt);
            SlideSprayFrame(r,dt);
            ShuttleFrame(r,dt);
            if(r.Opponent!=null)PosePeer(r,dt);
            ReflectPavement();
        }

        public void Dispose()
        {
            field.SetActive(false);
            ReleasePeer();ReleasePlume();ReleaseBrass();
            DisposeClimb(); DisposeSlideSpray();
            DisposeArchiveLight();DisposeArchiveShell();
            DisposeShuttleGlass();DisposeShuttleLights();
            DisposePavement(); DisposeEvacuation(); DisposeCampus(); DisposeFoliage(); DisposeWeather(); DisposeRescue();
            hands.SetActive(false);
            Object.Destroy(dusk);
            Object.Destroy(arrowMesh);Object.Destroy(directionLight);
            if(lens) Object.Destroy(lens);
            ReleaseRivalFx();
            foreach(var actor in rivals)actor.Dispose();
            rig.Dispose();bladeRig.Dispose();
            foreach(var model in props) model.Dispose();
            Object.Destroy(hands);
            Object.Destroy(field);
            ReleaseSurfaces();
        }
    }
}
