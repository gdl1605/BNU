using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // A blockout for testing routes and combat. Collision uses the shared map dimensions.
    public sealed class RaidView
    {
        readonly Camera camera;
        readonly GameObject field, hands;
        readonly Transform gun, flash;
        readonly List<GameObject> chests=new List<GameObject>();
        readonly List<GameObject> bots=new List<GameObject>();
        readonly List<GameObject> bolts=new List<GameObject>();
        readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();
        readonly LineRenderer tracer;
        readonly Shader solid=Resources.Load<Shader>("Field");
        readonly Shader signal=Resources.Load<Shader>("Signal");
        const string Steel="#415969", Ink="#13222b", Orange="#ff8129", Mint="#51f9c6", Paper="#b3c3c7";

        public static Color ColorOf(string hex)
        {
            ColorUtility.TryParseHtmlString(hex,out var c);
            return c;
        }

        Material Surface(string color, bool lit)
        {
            string key=color+lit;
            if (!materials.TryGetValue(key,out var surface))
            {
                surface=new Material(lit ? solid : signal);
                surface.color=ColorOf(color);
                materials.Add(key,surface);
            }
            return surface;
        }

        static Transform Group(Transform parent, string name)
        {
            var t=new GameObject(name).transform;
            t.SetParent(parent,false);
            return t;
        }

        GameObject Part(Transform parent,Vector3 p,Vector3 size,string color,bool glow=false,
            PrimitiveType shape=PrimitiveType.Cube)
        {
            var go=GameObject.CreatePrimitive(shape);
            go.transform.SetParent(parent,false);
            go.transform.localPosition=p;
            go.transform.localScale=size;
            go.GetComponent<Collider>().enabled=false;
            go.GetComponent<Renderer>().sharedMaterial=Surface(color,!glow);
            return go;
        }

        public RaidView(Camera cam, FieldData map, Rules rules, Round r)
        {
            camera=cam;
            field=new GameObject("京师广场");
            var ground=Group(field.transform,"Blockout");
            BuildField(map,rules,ground);
            foreach (var b in r.Bots) bots.Add(Drone(b));
            hands=new GameObject("View model");
            hands.transform.SetParent(camera.transform,false);
            gun=Group(hands.transform,r.Weapon.name);
            flash=GunModel(r);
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
            Part(root,new Vector3(0,-.2f,20),new Vector3(450,.38f,450),"#4d6053");
            Part(root,new Vector3(0,-.07f,24),new Vector3(111,.12f,131),"#74858b");
            for(int i=-5;i<=5;i++)
                Part(root,new Vector3(i*10,0,24),new Vector3(.055f,.017f,128),Steel);
            for(int j=-3;j<=8;j++)
                Part(root,new Vector3(0,0,j*10),new Vector3(108,.018f,.052f),Steel);
            foreach (var side in new[]{-1,1})
            {
                Part(root,new Vector3(26*side,.008f,24),new Vector3(13,.035f,110),"#61724c");
                for (int j=-1;j<=2;j++) Building(root,side*75,j*40,18,35,j==0?35:19);
                Building(root,side*38,108,14,24,29);
                Part(root,new Vector3(side*53,.29f,25),new Vector3(.24f,.58f,124),Ink);
                Part(root,new Vector3(side*53,.62f,25),new Vector3(.1f,.08f,124),Orange,true);
            }
            Building(root,0,123,69,13,28);
            Building(root,0,141,44,21,39);
            Part(root,new Vector3(0,30,109),new Vector3(104,2,47),Paper);
            Part(root,new Vector3(0,4,115),new Vector3(15,8,3),Steel);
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
                    Part(t,Vector3.zero,o.Size,"#4f4138");
                    Part(t,Vector3.up*2.9f,new Vector3(5,6,4.6f),index++%4==0?"#a9602d":"#395d46",false,PrimitiveType.Sphere);
                }
                else if (o.type=="bell")
                {
                    Part(t,Vector3.zero,o.Size,Paper);
                    for(int i=0;i<5;i++) Part(t,new Vector3(0,2+i*1.9f,0),
                        new Vector3(6-i*.62f,.96f,6-i*.62f),i%2==0?"#49392c":"#8c6338",false,PrimitiveType.Cylinder);
                }
                else if (o.type=="container" || o.type=="barrier")
                {
                    float w=Mathf.Max(o.w,o.d), d=Mathf.Min(o.w,o.d);
                    string color=index++%3==0?"#af502c":Steel;
                    if (o.d>o.w) t.localRotation=Quaternion.Euler(0,90,0);
                    Part(t,Vector3.zero,new Vector3(w,o.h,d),color);
                    foreach (float a in new[]{-1f,1f})
                    {
                        Part(t,new Vector3(0,a*(o.h-.13f)/2,0),new Vector3(w+.1f,.14f,d+.09f),Ink);
                        Part(t,new Vector3(a*(w/2-.21f),0,0),new Vector3(.14f,o.h,d+.09f),Ink);
                        Part(t,new Vector3(a*(w/2-.21f),o.h*.26f,0),new Vector3(.14f,.19f,d+.105f),Orange,true);
                    }
                    for(int i=-3;i<=3;i++)
                        Part(t,new Vector3(i*w/9,0,0),new Vector3(.1f,o.h-.28f,d+.09f),color);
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
            }
        }

        void Building(Transform root,float x,float z,float w,float d,float h)
        {
            var t=Group(root,"楼体");
            t.localPosition=new Vector3(x,0,z);
            Part(t,Vector3.up*(h/2),new Vector3(w,h,d),"#b0a896");
            Part(t,Vector3.up*h,new Vector3(w+1.4f,.65f,d+1.4f),Paper);
            for(float height=2.8f;height<h-1;height+=3.8f)
                Part(t,Vector3.up*height,new Vector3(w+.1f,1.86f,d+.1f),"#334959");
            for (float i=-w/2;i<=w/2;i+=4.1f)
                Part(t,new Vector3(i,h*.5f,0),new Vector3(1.1f,h,d+.25f),Paper);
            for (float i=-d/2;i<=d/2;i+=4.1f)
                Part(t,new Vector3(0,h*.5f,i),new Vector3(w+.26f,h,1.1f),Paper);
        }

        GameObject Drone(Bot b)
        {
            var t=Group(field.transform,b.spec.id);
            bool heavy=b.spec.id=="heavy";
            Part(t,Vector3.zero,new Vector3(1.25f,.54f,.87f),heavy?"#ae3e1d":Ink);
            Part(t,new Vector3(0,0,.49f),Vector3.one*.42f,"#ff4822",true,PrimitiveType.Sphere);
            foreach (int s in new[]{-1,1})
            {
                Part(t,new Vector3(0,.1f,0),new Vector3(2.55f,.14f,.15f),Steel).transform.localRotation=Quaternion.Euler(0,s*35,0);
                foreach (int d in new[]{-1,1})
                {
                    var p=new Vector3(s*1.02f,.16f,d*.72f);
                    Part(t,p,new Vector3(.29f,.15f,.29f),Ink,false,PrimitiveType.Cylinder);
                    Part(t,p+Vector3.up*.16f,new Vector3(.83f,.022f,.83f),Steel,false,PrimitiveType.Cylinder);
                }
            }
            if (heavy) t.localScale=Vector3.one*1.28f;
            return t.gameObject;
        }

        GameObject Chest(Cache c)
        {
            var t=Group(field.transform,"物资箱");
            t.localPosition=c.position;
            string color=c.loot.pool=="rare"?"#ffdc63":Orange;
            Part(t,new Vector3(0,.46f,0),new Vector3(1.64f,.91f,1.04f),Ink);
            Part(t,new Vector3(0,.48f,0),new Vector3(1.67f,.18f,1.07f),color,true);
            Part(t,new Vector3(0,.92f,0),new Vector3(1.67f,.14f,1.07f),Steel);
            foreach(int s in new[]{-1,1}) Part(t,new Vector3(s*.57f,.51f,0),new Vector3(.12f,1,1.1f),Paper);
            Part(t,Vector3.up*1.57f,new Vector3(.045f,1.18f,.045f),color,true);
            if (c.drop) t.localScale=Vector3.one*.62f;
            return t.gameObject;
        }

        Transform GunModel(Round r)
        {
            string model=r.Weapon.model, color=r.Weapon.color;
            float reach=model=="sniper"?1.22f:model=="smg"?.74f:1;
            Part(gun,new Vector3(0,0,.38f),new Vector3(.18f,.18f,.52f),Steel);
            Part(gun,new Vector3(0,-.05f,.16f),new Vector3(.2f,.165f,.24f),Ink);
            Part(gun,new Vector3(0,0,.64f),new Vector3(.145f,.14f,.36f),Ink);
            Part(gun,new Vector3(0,.03f,.64f),new Vector3(.154f,.056f,.33f),color);
            Part(gun,new Vector3(0,0,.79f),new Vector3(.087f,.087f,2*reach-1.37f),Steel);
            Part(gun,new Vector3(0,0,reach),new Vector3(.113f,.11f,.13f),Ink);
            Part(gun,new Vector3(0,0,reach+.035f),new Vector3(.12f,.12f,.018f),color,true);
            Part(gun,new Vector3(0,-.12f,.45f),new Vector3(model=="lmg"?.31f:.14f,.25f,.17f),Ink);
            if (model=="scatter") Part(gun,new Vector3(0,-.1f,.8f),new Vector3(.09f,.09f,.46f),Steel);
            for(int i=0;i<12;i++) Part(gun,new Vector3(0,.094f,.23f+i*.033f),new Vector3(.12f,.018f,.018f),Ink);
            for(int i=0;i<3;i++) Part(gun,new Vector3(-.093f,0,.26f+i*.03f),new Vector3(.012f,.036f,.015f),color,true);
            float scope=r.Weapon.zoom>=2?.18f:.052f;
            foreach(int s in new[]{-1,1})
                Part(gun,new Vector3(s*.062f,.171f,.37f),new Vector3(.016f,.14f,scope),Ink);
            Part(gun,new Vector3(0,.24f,.37f),new Vector3(.14f,.018f,scope),Ink);
            Part(gun,new Vector3(-.11f,-.08f,.6f),new Vector3(.12f,.14f,.22f),Ink);
            Part(gun,new Vector3(-.21f,-.22f,.49f),new Vector3(.17f,.18f,.36f),r.Role.color).transform.localRotation=Quaternion.Euler(-37,34,0);
            return Part(gun,new Vector3(0,0,reach+.15f),new Vector3(.12f,.12f,.24f),"#ffce63",true).transform;
        }

        public void Frame(Round r)
        {
            camera.transform.SetPositionAndRotation(r.Eye,r.Facing);
            camera.fieldOfView=2*Mathf.Rad2Deg*Mathf.Atan(.68f/(r.Aiming?r.Weapon.zoom:1));
            float reload=Mathf.Sin(Mathf.PI*r.Reload/r.ReloadSeconds);
            gun.localPosition=r.Aiming ? new Vector3(0,-.17f,.26f) :
                new Vector3(.294f+.009f*Mathf.Sin(r.Steps),-.3f-.19f*reload,.27f-.048f*r.Recoil);
            gun.localRotation=r.Aiming ? Quaternion.identity : Quaternion.Euler(-3*r.Recoil+12*reload,-6,38*reload);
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
                t.rotation=Quaternion.LookRotation(r.Eye-b.position);
                t.GetChild(1).localScale=Vector3.one*(b.flash>0?.81f:b.alert && b.timer<.6f?.65f:.4f);
            }
            while (chests.Count<r.Chests.Count) chests.Add(Chest(r.Chests[chests.Count]));
            for (int i=0;i<chests.Count;i++)
                if (r.Chests[i].open) chests[i].transform.localScale=new Vector3(.8f,.28f,.8f);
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
            Object.Destroy(hands);
            Object.Destroy(field);
            foreach (var surface in materials.Values) Object.Destroy(surface);
        }
    }
}
