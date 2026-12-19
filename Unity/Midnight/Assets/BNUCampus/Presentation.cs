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
        GameObject held,rideRig;Item displayed;int rideRigKind=-1;
        GameObject[] arcDots;
        Material arcMat;
        void ClearAvatars(){
            foreach(var a in models.Values)if(a.go)Destroy(a.go);
            models.Clear();
            if(held)Destroy(held);displayed=Item.Empty;
            if(rideRig)Destroy(rideRig);rideRigKind=-1;
            if(arcDots!=null){foreach(var d in arcDots)if(d)Destroy(d);arcDots=null;}
            if(arcMat){Destroy(arcMat);arcMat=null;}
        }
        void UpdateChalkArc(){
            bool show=me!=null&&me.Walking&&!menu&&!paused&&!showMap&&me.ride<0&&me.weapon==Item.Chalk&&me.ammo>0;
            if(!show){
                if(arcDots!=null)foreach(var d in arcDots)if(d)d.SetActive(false);
                return;
            }
            const int N=14;
            if(arcDots==null){
                arcDots=new GameObject[N];
                arcMat=new Material(Resources.Load<Shader>("BNUSolid")??Shader.Find("Standard"));
                arcMat.color=new Color(1f,.94f,.72f);
                arcMat.EnableKeyword("_EMISSION");
                arcMat.SetColor("_EmissionColor",new Color(1.6f,1.25f,.45f));
                for(int i=0;i<N;i++){
                    var d=Map.Part(PrimitiveType.Sphere,Vector3.zero,Vector3.one*.03f,Color.white,transform);
                    d.name="ArcDot"+i;
                    var r=d.GetComponent<Renderer>();
                    r.sharedMaterial=arcMat;
                    r.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                    arcDots[i]=d;
                }
            }
            ChalkLaunch(me,out var p,out var v);
            float dist=0f,stepT=0.012f;
            float spacing=ChalkPreviewMaxLen/(N+1);
            float nextDist=spacing*1.2f;
            int placed=0;
            for(int s=0;s<90&&placed<N&&dist<ChalkPreviewMaxLen;s++){
                v.y-=ChalkGravity*stepT;
                Vector3 next=p+v*stepT;
                float seg=Vector3.Distance(p,next);
                if(next.y<=0.05f||!Map.Free(next))break;
                while(placed<N&&dist+seg>=nextDist&&nextDist<=ChalkPreviewMaxLen){
                    float f=seg>1e-5f?(nextDist-dist)/seg:0f;
                    var dot=arcDots[placed];
                    dot.SetActive(true);
                    dot.transform.position=Vector3.Lerp(p,next,f);
                    float tNorm=(float)placed/(N-1);
                    float sz=Mathf.Lerp(0.044f,0.015f,tNorm);
                    dot.transform.localScale=new Vector3(sz,sz,sz);
                    placed++;
                    nextDist+=spacing;
                }
                dist+=seg;p=next;
            }
            for(int i=placed;i<N;i++)arcDots[i].SetActive(false);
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
                Vector3 goal=p.pos+Vector3.up*p.jumpY;
                t.position=Vector3.Distance(t.position,goal)>6?goal:Vector3.Lerp(t.position,goal,dt*24);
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
                bool activeHeld=me.Walking&&!menu&&!paused&&me.ride<0&&(displayed!=Item.Chalk||me.ammo>0||me.attackAnim>0);
                held.SetActive(activeHeld);
                if(displayed==Item.Chalk&&me.attackAnim>0){
                    // 2-phase overhand chalk throw: wind-up back/up -> forward flick release -> recover
                    float u=1f-Mathf.Clamp01(me.attackAnim/.36f);
                    float px,py,pz,rx,ry,rz;
                    if(u<0.28f){
                        float a=u/0.28f;
                        px=.29f+.06f*a; py=-.21f+.11f*a; pz=.49f-.14f*a;
                        rx=30f-48f*a; ry=-34f+12f*a; rz=-14f-16f*a;
                    }else if(u<0.66f){
                        float a=(u-0.28f)/0.38f;
                        float snap=Mathf.Sin(a*Mathf.PI*0.5f);
                        px=Mathf.Lerp(.35f,.11f,snap); py=Mathf.Lerp(-.10f,-.16f,snap); pz=Mathf.Lerp(.35f,.76f,snap);
                        rx=Mathf.Lerp(-18f,92f,snap); ry=Mathf.Lerp(-22f,-44f,snap); rz=Mathf.Lerp(-30f,32f,snap);
                    }else{
                        float a=(u-0.66f)/0.34f;
                        px=Mathf.Lerp(.11f,.29f,a); py=Mathf.Lerp(-.16f,-.21f,a); pz=Mathf.Lerp(.76f,.49f,a);
                        rx=Mathf.Lerp(92f,30f,a); ry=Mathf.Lerp(-44f,-34f,a); rz=Mathf.Lerp(32f,-14f,a);
                    }
                    held.transform.localPosition=new Vector3(px,py,pz);
                    held.transform.localRotation=Quaternion.Euler(rx,ry,rz);
                }else{
                    float k=Mathf.Sin(Mathf.Clamp01(me.attackAnim/.23f)*Mathf.PI);
                    held.transform.localPosition=new Vector3(.29f-.19f*k,-.21f+.16f*k,.49f+k*(me.ranged?2.3f:.26f));
                    held.transform.localRotation=Quaternion.Euler(30+55*k,-34,-14+60*k);
                }
            }
            bool riding=me.Walking&&!menu&&!paused&&me.ride>=0;
            int wantKind=riding?(Map.bikes[me.ride].electric?1:0):-1;
            if(wantKind!=rideRigKind){
                if(rideRig)Destroy(rideRig);
                rideRigKind=wantKind;
                // Anchor handlebars in world space (not under camera) so looking up/around never lifts the bars into the sky.
                if(wantKind>=0)rideRig=CharacterRig.BuildRideRig(Map,wantKind==1,transform);
            }
            if(rideRig){
                rideRig.SetActive(riding);
                if(riding){
                    var bike=Map.bikes[me.ride];
                    float steer=Mathf.Clamp(me.input.x,-1f,1f)*22f;
                    float spd=Mathf.Abs(me.velocity);
                    float ped=bike.electric?Mathf.Sin(time*14f)*Mathf.Clamp01(spd/8f)*.004f:Mathf.Sin(time*(4f+spd*.9f))*Mathf.Clamp01(spd/4f)*.010f;
                    var fwd=Quaternion.Euler(0f,bike.yaw,0f)*Vector3.forward;
                    rideRig.transform.position=me.pos+Vector3.up*(1.22f+ped)+fwd*.44f;
                    rideRig.transform.rotation=Quaternion.Euler(6f,bike.yaw+steer*.72f,-steer*.35f);
                }
            }
        }
        void ItemIcon(float x,float y,Item item,Color c){
            if(item==Item.Book){
                Box(x,y+2,24,16,c);Box(x+2,y+4,20,10,InkDeep);
                Box(x+3,y+4,18,9,c);Box(x+5,y+15,18,1,InkDeep);
            }else if(item==Item.Pen){
                Box(x+3,y+8,23,4,c);Box(x+15,y+5,9,1,c);
                Box(x+23,y+6,2,3,c);Box(x,y+9,3,2,c);
            }else{
                Box(x+3,y+7,20,6,c);Box(x+5,y+7,1,6,InkSoft);
            }
        }
        void DrawKit(){
            if(Connected){
                string room=Shareable?activeRoomCode+"    F9  邀请":IsLanHost?hostAddress:address;
                ShadowLabel(24,18,269,room,13,White);
            }
            foreach(var p in players)if(p!=me&&p.Walking&&Vector3.Distance(Position,p.pos)<52&&Map.Clear(Position,p.pos))
                Pin(p.pos+Vector3.up*2.14f,"P"+(p.id+1)+" "+(int)p.health,p.team==me.team?PubgTeal:Danger,84);
            if(me.hitTimer>0)Center(328,"×",36,Danger);
            if(me.ride>=0)return;
            float right=width-234;
            for(int i=3;i>=1;i--){
                Item item=(Item)i;
                if(item==Item.Pen?!me.pen:item==Item.Book?!me.bookOwned:me.ammo<=0)continue;
                right-=62;
                bool active=me.weapon==item;
                Box(right,663,59,32,active?White:InkSoft);
                Color tint=active?InkDeep:Fog;
                Label(right+3,665,16,i.ToString(),12,tint,true);
                ItemIcon(right+23,669,item,tint);
            }
            if(me.weapon==Item.Chalk){
                RightLabel(width/2-83,607,76,me.ammo.ToString(),31,me.ammo>0?White:Danger);
                Box(width/2+3,624,1,18,BorderCol);
                ShadowLabel(width/2+15,619,98,"粉笔",14,White);
            }else if(me.weapon!=Item.Empty)Center(616,me.weapon==Item.Pen?"签字笔":"课本",18,White);
        }
    }
}
