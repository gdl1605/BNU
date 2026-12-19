using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Collision and visible cover share the same campus coordinates.
    public sealed class RaidView : WorldKit
    {
        readonly Camera camera;
        readonly GameObject field, hands;
        readonly Transform gun, flash, blade;
        readonly List<OperatorRig> props=new List<OperatorRig>();
        readonly List<GameObject> locators=new List<GameObject>();
        readonly List<Transform> eyes=new List<Transform>();
        float lower;
        readonly List<GameObject> chests=new List<GameObject>();
        readonly List<GameObject> bots=new List<GameObject>();
        readonly List<GameObject> bolts=new List<GameObject>();
        readonly List<Transform[]> rotors=new List<Transform[]>();
        readonly LineRenderer tracer;
        readonly Transform sky;
        readonly Material dusk;
        float zoom,lean;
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
            Bake(ground);
            previous=r.Eye;
            r.Impact=(point,n)=>Fragments(field.transform,point,Orange,n);
            foreach (var b in r.Bots) bots.Add(Drone(b));
            hands=new GameObject("View model");
            hands.transform.SetParent(camera.transform,false);
            gun=Group(hands.transform,r.Weapon.name);
            flash=GunModel(r);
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
            r.Beam=target=>tracer.SetPosition(1,target);
            Frame(r);
        }

        void BuildField(FieldData map, Rules rules, Transform root)
        {
            // One top plane at y=0. Seams, lane paint and stone are shaded on the same surface.
            Part(root,new Vector3(0,-.15f,20),new Vector3(450,.30f,450),"#566779",false,PrimitiveType.Cube,1);
            foreach (var side in new[]{-1,1})
            {

                for(int j=0;j<7;j++)
                {
                    var pole=new Vector3(20.3f*side,0,j*17-24);
                    Part(root,pole+Vector3.up*2.55f,new Vector3(.1f,5.1f,.1f),Ink);
                    Part(root,pole+Vector3.up*4.9f,new Vector3(.93f,.24f,.39f),"#ffd69e",true);
                    Part(root,pole+Vector3.up*5.12f,new Vector3(1.04f,.19f,.53f),Ink);
                    Part(root,pole+Vector3.up*.55f,new Vector3(.25f,1.1f,.25f),Steel);
                }
                for (int j=-1;j<=2;j++) Building(root,side*75,j*40,18,35,j==0?35:19);
                Building(root,side*38,108,14,24,29);
                Part(root,new Vector3(side*53,.29f,25),new Vector3(.24f,.58f,124),Ink);
                Part(root,new Vector3(side*53,.62f,25),new Vector3(.1f,.08f,124),Orange,true);
            }
            Building(root,0,123,69,13,28);
            // Bands of lit rooms remain visible beneath the deep overhang.
            foreach(int side in new[]{-1,1})
            {
                for(int floor=0;floor<8;floor++)
                {
                    var p=new Vector3(38*side,2.35f+floor*3.53f,95.61f);
                    Part(root,p,new Vector3(12.4f,2.12f,.2f),"#243a46",true);
                    for(int bay=-2;bay<=2;bay++)
                    {
                        var at=p+new Vector3(bay*2.28f,0,-.15f);
                        Part(root,at,new Vector3(1.82f,1.7f,.11f),(floor*3+bay+side*3)%5==0?"#ffc575":"#48616a",true);
                    }
                }
                for(int floor=1;floor<8;floor++)
                    for(int bay=0;bay<8;bay++)
                    {
                        var at=new Vector3((1.86f+bay*3.76f)*side,1.85f+floor*3.5f,116.16f);
                        Part(root,at,new Vector3(2.77f,2,.17f),(floor*11+bay+side)%4==0?"#ffc482":"#233a48",true);
                    }
            }
            Building(root,0,141,44,21,39);
            Part(root,new Vector3(0,30,109),new Vector3(104,2,47),Paper);
            Part(root,new Vector3(0,29.32f,85.45f),new Vector3(104,.19f,.18f),"#ffc779",true);
            Part(root,new Vector3(0,7,115),new Vector3(19,14,3),Steel);
            for (int j=-4;j<=4;j++)
            {
                Part(root,new Vector3(j*2,5,113.45f),new Vector3(1.74f,9,.15f),j%2==0?"#8c6046":"#dda060",true);
                Part(root,new Vector3(j*10,29,91),new Vector3(4,.16f,.4f),"#ffce8a",true);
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
                var t=Group(root,o.id);
                t.localPosition=o.Center;
                if (o.type=="tree")
                {
                    int seed=index++;
                    Part(t,Vector3.down*.95f,new Vector3(o.w,6.1f,o.d),"#4f4138");
                    Part(t,Vector3.down*3.5f,new Vector3(o.w+.025f,1,o.d+.025f),Paper);
                    string[] leaves=seed%3==0?new[]{"#ac4d25","#e47e32","#7e3e2a"}:new[]{"#335a4b","#667e49","#26463d"};
                    for (int i=0;i<7;i++)
                    {
                        var turn=Quaternion.Euler(0,137.5f*i+seed*63,0);
                        var pos=turn*new Vector3(0,1.7f+i*.48f,i==6?.25f:1.47f);
                        if (i<4) Part(t,pos*.46f,new Vector3(.24f,3.7f,.24f),"#534438")
                            .transform.localRotation=turn*Quaternion.Euler(36,0,0);
                        Part(t,pos,new Vector3(3.7f-i*.06f,3.1f,3.35f),leaves[i%3],false,PrimitiveType.Sphere);
                    }
                }
                else if (o.type=="bell")
                {
                    Part(t,Vector3.zero,o.Size,Paper);
                    for(int s=-1;s<=1;s+=2)
                        Part(t,new Vector3(s*1.96f,2.84f,0),new Vector3(.81f,4,1.26f),"#493425").transform.localRotation=Quaternion.Euler(0,0,9*s);
                    for(int i=0;i<7;i++)
                    {
                        Part(t,new Vector3(0,4.9f+i*.91f,0),new Vector3(5.36f-i*.41f,.49f,5.36f-i*.41f),"#533a2d",false,PrimitiveType.Cylinder);
                        Ring(t,new Vector3(0,4.56f+i*.91f,0),2.7f-i*.205f,"#b47642",22,.13f);
                    }
                }
                else if (o.type=="container" || o.type=="barrier")
                {
                    float w=Mathf.Max(o.w,o.d), d=Mathf.Min(o.w,o.d);
                    string color=index++%3==0?"#a94725":"#284555";
                    if (o.d>o.w) t.localRotation=Quaternion.Euler(0,90,0);
                    Part(t,Vector3.zero,new Vector3(w,o.h,d),color);
                    foreach (float a in new[]{-1f,1f})
                    {
                        Part(t,new Vector3(0,a*(o.h-.13f)/2,0),new Vector3(w+.1f,.14f,d+.09f),Ink);
                        Part(t,new Vector3(a*(w/2-.21f),0,0),new Vector3(.14f,o.h,d+.09f),Ink);
                        Part(t,new Vector3(a*(w/2-.21f),o.h*.26f,0),new Vector3(.14f,.19f,d+.105f),Orange,true);
                    }
                    for(int j=-6;j<=6;j++)
                        Part(t,new Vector3(j*w/15,0,0),new Vector3(.102f,o.h-.28f,d+.103f),color);
                    foreach(int s in new[]{-1,1})
                    {
                        var sign=new Vector3(s*w*.21f,o.h*.07f,s*(d*.5f+.065f));
                        Part(t,sign,new Vector3(1.44f,.56f,.041f),Ink);
                        for(int n=-1;n<=1;n++)
                        {
                            Part(t,sign+new Vector3(n*.35f,0,s*.025f),new Vector3(.17f,.38f,.027f),
                                "#ffb65b",true).transform.localRotation=Quaternion.Euler(0,0,-22*s);
                            Part(t,new Vector3(s*(w/2+.05f),0,n*d*.31f),new Vector3(.054f,o.h-.13f,.07f),Steel);
                        }
                    }
                }
                else Part(t,Vector3.zero,o.Size,Paper);
            }
            foreach (var e in map.exits)
            {
                for (int i=0;i<32;i++)
                {
                    var rotation=Quaternion.Euler(0,i*11.25f,0);
                    var pos=e.position+rotation*Vector3.forward*rules.exitRadius;
                    Part(root,pos+Vector3.up*.08f,new Vector3(.68f,.07f,.21f),Mint,true).transform.rotation=rotation;
                    if (i%8==0) Part(root,pos+Vector3.up*1.45f,new Vector3(.14f,2.9f,.14f),Mint,true);
                }
                Part(root,e.position+Vector3.up*9,new Vector3(.11f,18,.11f),Mint,true);
                Ring(root,e.position+Vector3.up*.12f,rules.exitRadius-.31f,Mint,44,.054f);
            }
        }

        void Building(Transform root,float x,float z,float w,float d,float h)
        {
            var t=Group(root,"楼体");
            t.localPosition=new Vector3(x,0,z);
            Part(t,Vector3.up*(h/2),new Vector3(w,h,d),"#8e8981",false,PrimitiveType.Cube,2);
            Part(t,Vector3.up*h,new Vector3(w+1.4f,.65f,d+1.4f),Paper);
            for (float i=-w/2;i<=w/2;i+=7.7f)
                Part(t,new Vector3(i,h*.5f,0),new Vector3(.61f,h,d+.45f),"#938b7c");
            for (float i=-d/2;i<=d/2;i+=7.7f)
                Part(t,new Vector3(0,h*.5f,i),new Vector3(w+.5f,h,.61f),Paper);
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
            var t=Group(field.transform,"物资箱");
            t.localPosition=c.position;
            string color=c.core?"#e690ff":c.loot.pool=="rare"?"#ffdc63":Orange;
            Transform signal=Group(t,"物资信标");
            locators.Add(signal.gameObject);
            if(c.core)
            {
                Ring(signal,Vector3.up*.1f,1.86f,color,20,.12f);
                Part(signal,Vector3.up*5,new Vector3(.16f,10,.16f),color,true);
                Part(signal,Vector3.up*3.1f,Vector3.one*.68f,color,true).transform.localRotation=Quaternion.Euler(30,35,18);
            }
            var shell=Prop("case",c.core?"core":c.loot.pool,t);
            if(shell!=null) shell.Case(t,c);
            Part(signal,Vector3.up*1.57f,new Vector3(.045f,1.18f,.045f),color,true);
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
            float reach=rig.Build(gun,r.Weapon,r.Role);
            return Part(gun,new Vector3(0,0,reach+.115f),new Vector3(.08f,.08f,.17f),"#ffbf54",true,PrimitiveType.Sphere).transform;
        }

        public void Frame(Round r)
        {
            float dt=Time.deltaTime;
            var move=r.Eye-previous;
            previous=r.Eye;
            zoom=Mathf.Lerp(zoom,r.Aiming?1:0,1-Mathf.Exp(-18*dt));
            float lateral=Vector3.Dot(move,r.Facing*Vector3.right)/Mathf.Max(.0001f,dt);
            lean=Mathf.Lerp(lean,Mathf.Clamp(-lateral*.14f,-3.5f,3.5f),1-Mathf.Exp(-12*dt));
            float step=move.sqrMagnitude>.000001f && r.Grounded?Mathf.Sin(r.Steps):0;
            float landing=Mathf.Sin(Mathf.PI*Mathf.Clamp01(r.Landing/.21f));
            float airborne=Mathf.Clamp(r.Vertical/8,-1,1);
            lower=Mathf.MoveTowards(lower,r.SearchActive?1:0,dt*5);
            float holster=Mathf.Max(lower,Mathf.Clamp01(r.DrawTime/.22f));
            gun.gameObject.SetActive(!r.Blade);
            blade.gameObject.SetActive(r.Blade);
            sky.position=r.Eye;
            camera.transform.SetPositionAndRotation(r.Eye+Vector3.up*(.019f*step-.055f*landing),r.Facing*Quaternion.Euler(-r.Recoil*.43f,0,lean));
            camera.fieldOfView=2*Mathf.Rad2Deg*Mathf.Atan(.68f/Mathf.Lerp(1,r.Weapon.zoom,zoom))+r.DashFraction*13;
            float reload=Mathf.Sin(Mathf.PI*r.Reload/r.ReloadSeconds);
            gun.localPosition=Vector3.Lerp(new Vector3(.292f+.011f*step,-.300f-.124f*reload-.09f*r.DashFraction+.012f*step-.029f*airborne,.37f),
                new Vector3(0,-.17f,.26f),zoom)-Vector3.forward*(.052f*r.Recoil)-Vector3.up*(.37f*holster+.019f*landing);
            gun.localRotation=Quaternion.Euler(-4*r.Recoil+16*reload,-6*(1-zoom),38*reload+lean*1.5f);
            if(r.Blade)
            {
                float phase=1-Mathf.Clamp01(r.CutTime/r.CutDuration);
                float strike=phase<.39f?Mathf.SmoothStep(0,1,phase/.39f):Mathf.SmoothStep(1,0,(phase-.39f)/.61f);
                float swipe=r.HeavyCut?0:strike, thrust=r.HeavyCut?strike:0;
                var pivot=new Vector3(.27f,-.12f,.6f);
                var thrustPose=Quaternion.Euler(54*thrust,0,0);
                blade.localPosition=pivot-thrustPose*pivot+new Vector3(-.22f*swipe-.189f*thrust+.008f*step,
                    -.048f-.66f*holster+.012f*step-.044f*airborne-.03f*landing+.105f*thrust,
                    .064f+.17f*thrust+.045f*swipe);
                blade.localRotation=Quaternion.Euler(0, -11*swipe, 42*swipe+lean)*thrustPose;
            }
            while(bots.Count<r.Bots.Count) bots.Add(Drone(r.Bots[bots.Count]));
            AnimateSparks(dt);
            flash.gameObject.SetActive(r.Recoil>.62f);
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
            while (chests.Count<r.Chests.Count) chests.Add(Chest(r.Chests[chests.Count]));
            for (int i=0;i<chests.Count;i++)
            {
                var cache=r.Chests[i];
                if(cache.open) { if(chests[i].activeSelf) chests[i].SetActive(false); continue; }
                bool visible=cache!=r.Near && (!cache.core || !r.HasCore);
                if(locators[i].activeSelf!=visible) locators[i].SetActive(visible);
            }
            while (bolts.Count<r.Bolts.Count)
                bolts.Add(Part(field.transform,Vector3.zero,Vector3.one*.44f,"#ff5520",true,PrimitiveType.Sphere));
            for(int i=0;i<bolts.Count;i++)
            {
                bolts[i].SetActive(i<r.Bolts.Count);
                if (i<r.Bolts.Count) bolts[i].transform.position=r.Bolts[i].position;
            }
        }

        public void Dispose()
        {
            field.SetActive(false);
            hands.SetActive(false);
            Object.Destroy(dusk);
            rig.Dispose();bladeRig.Dispose();
            foreach(var model in props) model.Dispose();
            Object.Destroy(hands);
            Object.Destroy(field);
            ReleaseSurfaces();
        }
    }
}
