using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        sealed class PlayerAvatar
        {
            public GameObject go;
            public RigJoints rig;
            public float phase;
        }
        readonly Dictionary<int,PlayerAvatar> models=new Dictionary<int,PlayerAvatar>();
        GameObject held;Item displayed;
        void ClearAvatars(){
            foreach(var a in models.Values)if(a.go)Destroy(a.go);
            models.Clear();
            if(held)Destroy(held);displayed=Item.Empty;
        }
        PlayerAvatar Actor(Runner p){
            var g=new GameObject("P"+(p.id+1));g.transform.SetParent(transform);
            var rig=CharacterRig.BuildHuman(Map,g.transform,p.team==me.team?ActorRole.PlayerAlly:ActorRole.PlayerEnemy);
            g.transform.position=p.pos;
            return new PlayerAvatar{go=g,rig=rig,phase=p.id*1.3f};
        }
        void ShowPlayers(float dt){
            foreach(var p in players){
                if(me==p||!p.Walking)continue;
                if(!models.TryGetValue(p.id,out var av))models.Add(p.id,av=Actor(p));
                av.go.SetActive(true);
                var t=av.go.transform;
                Vector3 prev=t.position;
                t.position=Vector3.Distance(t.position,p.pos)>6?p.pos:Vector3.Lerp(t.position,p.pos,dt*24);
                t.rotation=Quaternion.Euler(0,p.yaw,0);
                if(p.ride>=0){
                    var bike=Map.bikes[p.ride];t.rotation=Quaternion.Euler(0,bike.yaw,0);
                    t.position=bike.pos+Vector3.up*.035f;
                    var rig=av.rig;
                    float pedal=bike.electric?0:Mathf.Sin(time*8)*15;
                    rig.torso.localRotation=Quaternion.Euler(16,0,0);
                    rig.leftLeg.localRotation=Quaternion.Euler(-55+pedal,0,-9);
                    rig.rightLeg.localRotation=Quaternion.Euler(-55-pedal,0,9);
                    rig.kneeL.localRotation=Quaternion.Euler(78-pedal,0,0);
                    rig.kneeR.localRotation=Quaternion.Euler(78+pedal,0,0);
                    rig.leftArm.localRotation=rig.rightArm.localRotation=Quaternion.Euler(-56,0,0);
                    rig.elbowL.localRotation=rig.elbowR.localRotation=Quaternion.Euler(-29,0,0);
                    continue;
                }
                float spd=dt>0.0001f?(t.position-prev).magnitude/dt:0f;
                float amp=Mathf.Clamp01(spd/5.2f);
                if(amp>0.05f)av.phase+=dt*(7.5f+amp*3.5f);
                float sVal=Mathf.Sin(av.phase)*amp;
                float swing=32f*sVal;
                if(av.rig.leftLeg)av.rig.leftLeg.localRotation=Quaternion.Euler(swing,0,0);
                if(av.rig.rightLeg)av.rig.rightLeg.localRotation=Quaternion.Euler(-swing,0,0);
                if(av.rig.kneeL)av.rig.kneeL.localRotation=Quaternion.Euler(Mathf.Max(0,-sVal)*44f+4f,0,0);
                if(av.rig.kneeR)av.rig.kneeR.localRotation=Quaternion.Euler(Mathf.Max(0,sVal)*44f+4f,0,0);
                if(av.rig.leftArm)av.rig.leftArm.localRotation=Quaternion.Euler(-swing*.85f,0,4f);
                if(av.rig.rightArm)av.rig.rightArm.localRotation=Quaternion.Euler(swing*.85f,0,-4f);
                if(av.rig.elbowL)av.rig.elbowL.localRotation=Quaternion.Euler(-28f-Mathf.Max(0,sVal)*26f,0,0);
                if(av.rig.elbowR)av.rig.elbowR.localRotation=Quaternion.Euler(-34f-Mathf.Max(0,-sVal)*22f,0,0);
                if(av.rig.torso){
                    av.rig.torso.localPosition=new Vector3(0,.89f+Mathf.Abs(sVal)*.032f,0);
                    av.rig.torso.localRotation=Quaternion.Euler(5f*amp,sVal*5f,0);
                }
            }
            foreach(var kv in models)if(!players.Exists(q=>q.id==kv.Key&&q.Walking))kv.Value.go.SetActive(false);
            if(displayed!=me.weapon){
                if(held)Destroy(held);
                displayed=me.weapon;
                if(displayed!=Item.Empty)held=CharacterRig.BuildHeldWeapon(Map,displayed,Map.View.transform);
            }
            if(held){
                held.SetActive(me.Walking&&!menu&&!paused&&me.ride<0);
                float k=Mathf.Sin(Mathf.Clamp01(me.attackAnim/.23f)*Mathf.PI);
                held.transform.localPosition=new Vector3(.29f-.19f*k,-.21f+.16f*k,.49f+k*(me.ranged?2.3f:.26f));
                held.transform.localRotation=Quaternion.Euler(30+55*k,-34,-14+60*k);
            }
        }
        void WeaponSlot(float x,float y,float w,float h,string key,string name,string qty,bool active,bool owned){
            float shift=active?-6f:0f;
            float rx=x+shift,rw=w-shift;
            Color bg=active?new Color(.14f,.13f,.09f,.86f):new Color(.009f,.019f,.043f,owned?.93f:.84f);
            Box(rx,y,rw,h,bg);
            Frame(rx,y,rw,h,active?Gold:new Color(1,1,1,owned?.14f:.06f));
            if(active)Box(rx,y,4,h,Gold);
            // Keycap badge
            Box(rx+8,y+6,20,20,active?Gold:new Color(1,1,1,owned?.14f:.06f));
            Label(rx+8,y+4,20,key,12,active?InkDeep:(owned?White:Fog),true);
            // Weapon name & right-aligned ammo/status
            Label(rx+36,y+5,rw-96,name,14,active?White:(owned?new Color(.86f,.88f,.88f):Fog));
            RightLabel(rx+rw-78,y+5,70,qty,13,active?Gold:(owned?Fog:Fog));
        }
        void DrawKit(){
            // Compact Top-Left Multiplayer Room Tag (keeps Top-Center clear for PUBG Compass)
            if(Connected){
                string room=Shareable
                    ?"房间 "+activeRoomCode+" · 第"+(me.team+1)+"队 ("+players.Count+"/"+(teamCount==4?12:18)+") F9分享"
                    :(IsLanHost?"房主 "+hostAddress:address)+" · 第"+(me.team+1)+"队 ("+players.Count+"/"+(teamCount==4?12:18)+")";
                SideCard(20,16,319,30,Gold);
                Label(30,18,300,room,12,White);
            }
            foreach(var p in players)if(p!=me&&p.Walking&&Vector3.Distance(Position,p.pos)<52&&Map.Clear(Position,p.pos))
                Pin(p.pos+Vector3.up*2.2f,"P"+(p.id+1)+" "+(int)p.health,p.team==me.team?PubgTeal:Danger,84);
            if(me.hitTimer>0){Center(328,"×",36,Danger);}

            // PUBG Right-Side Vertical Weapon Rack (stacked neatly above bottom-right minimap)
            const float sw=204f,sh=32f,gap=5f;
            float sx=width-sw-20f,sy=354f;
            WeaponSlot(sx,sy,sw,sh,"1","粉笔","×"+me.ammo,me.weapon==Item.Chalk,me.ammo>0);
            WeaponSlot(sx,sy+(sh+gap),sw,sh,"2","签字笔",me.pen?"就绪":"—",me.weapon==Item.Pen,me.pen);
            WeaponSlot(sx,sy+2*(sh+gap),sw,sh,"3","课本",me.bookOwned?"就绪":"—",me.weapon==Item.Book,me.bookOwned);
        }
    }
}
