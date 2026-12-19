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
        GameObject held,rideRig;Item displayed;int rideRigKind=-1,displayedCritterKind=-1;
        Transform critBody,critHandL,critHandR;
        Renderer critRenderer;
        GameObject[] arcDots;
        Material arcMat;
        void ClearAvatars(){
            foreach(var a in models.Values)if(a.go)Destroy(a.go);
            models.Clear();
            if(held)Destroy(held);displayed=Item.Empty;displayedCritterKind=-1;critBody=critHandL=critHandR=null;critRenderer=null;
            if(rideRig)Destroy(rideRig);rideRigKind=-1;
            if(arcDots!=null){foreach(var d in arcDots)if(d)Destroy(d);arcDots=null;}
            if(arcMat){Destroy(arcMat);arcMat=null;}
        }
        void UpdateChalkArc(){
            bool show=me!=null&&me.Walking&&!menu&&!paused&&!showMap&&!bigMap&&me.ride<0&&me.weapon==Item.Chalk&&me.ammo>0;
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
            if(displayed!=me.weapon||(displayed==Item.Critter&&displayedCritterKind!=me.critterKind)){
                if(held)Destroy(held);
                displayed=me.weapon;
                displayedCritterKind=displayed==Item.Critter?me.critterKind:-1;
                critBody=critHandL=critHandR=null;critRenderer=null;
                if(displayed==Item.Critter&&me.critterKind>=0){
                    held=CharacterRig.BuildHeldCritter(Map,me.critterKind,Map.View.transform,out critBody,out critHandL,out critHandR,out critRenderer);
                }else if(displayed!=Item.Empty){
                    held=CharacterRig.BuildHeldWeapon(Map,displayed,Map.View.transform);
                }
            }
            bool wantAds=me.Walking&&!menu&&!paused&&!bigMap&&me.ride<0&&displayed==Item.Critter&&me.aiming&&me.critterReload<=0f;
            me.adsBlend=Mathf.MoveTowards(me.adsBlend,wantAds?1f:0f,dt*7.5f);
            if(Map!=null&&Map.View){
                Map.View.fieldOfView=Mathf.Lerp(72f,50f,me.adsBlend);
            }
            if(held){
                bool activeHeld=me.Walking&&!menu&&!paused&&me.ride<0&&(displayed!=Item.Chalk||me.ammo>0||me.attackAnim>0);
                held.SetActive(activeHeld);
                if(displayed==Item.Critter){
                    bool dog=me.critterKind==2;
                    float adsY=dog?0.302f:me.critterKind==3?0.278f:0.295f;
                    float hzF=dog?0.095f:0.065f;
                    float hzB=dog?-0.095f:-0.065f;
                    if(me.critterReload>0f){
                        float u=1f-Mathf.Clamp01(me.critterReload/Runner.CritterReloadTime);
                        ApplyCritterReloadPose(me.critterKind,u,true,held.transform,critBody,critHandL,critHandR,critRenderer);
                    }else{
                        float swayX=Mathf.Sin(time*2.2f)*0.004f*(1f-me.adsBlend*0.85f);
                        float swayY=Mathf.Cos(time*4.4f)*0.003f*(1f-me.adsBlend*0.85f);
                        float rec=me.fireRecoil;
                        Vector3 hipPos=new Vector3(.20f+swayX,-.26f+swayY,.44f-.032f*rec);
                        Vector3 adsPos=new Vector3(swayX,-adsY+swayY,.35f-.024f*rec);
                        held.transform.localPosition=Vector3.Lerp(hipPos,adsPos,me.adsBlend);
                        Quaternion hipRot=Quaternion.Euler(-2.8f*rec,-7f,0f);
                        Quaternion adsRot=Quaternion.Euler(-2.0f*rec,0f,0f);
                        held.transform.localRotation=Quaternion.Slerp(hipRot,adsRot,me.adsBlend);
                        if(critBody){critBody.localPosition=Vector3.zero;critBody.localScale=new Vector3(1f+.05f*rec,1f+.04f*rec,1f-.08f*rec);critBody.localRotation=Quaternion.identity;}
                        if(critHandL){critHandL.localPosition=new Vector3(-.085f,.02f,hzF);critHandL.localRotation=Quaternion.Euler(28f,34f,-38f);}
                        if(critHandR){critHandR.localPosition=new Vector3(.085f,.02f,hzB);critHandR.localRotation=Quaternion.Euler(26f,-32f,36f);}
                        Students.SetNaiwaPose(critRenderer,0f,0f,0f);
                    }
                }else if(displayed==Item.Chalk&&me.attackAnim>0){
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
                    float ped=bike.electric?Mathf.Sin(time*11f)*Mathf.Clamp01(spd/5.5f)*.004f:Mathf.Sin(time*(3.5f+spd*.9f))*Mathf.Clamp01(spd/2.8f)*.010f;
                    var fwd=Quaternion.Euler(0f,bike.yaw,0f)*Vector3.forward;
                    rideRig.transform.position=me.pos+Vector3.up*(1.22f+ped)+fwd*.44f;
                    rideRig.transform.rotation=Quaternion.Euler(6f,bike.yaw+steer*.72f,-steer*.35f);
                }
            }
        }
        void ItemIcon(float x,float y,Item item,Color c){
            if(item==Item.Critter){
                Box(x+3,y+2,5,6,c);Box(x+17,y+2,5,6,c);
                Box(x+3,y+6,19,12,c);
                Box(x+7,y+10,3,3,InkDeep);Box(x+15,y+10,3,3,InkDeep);
            }else if(item==Item.Book){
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
            foreach(var p in players)if(p!=me&&p.Walking&&Vector3.Distance(Position,p.pos)<(me.aiScan>0?95:52)&&(me.aiScan>0||Map.Clear(Position,p.pos)))
                Pin(p.pos+Vector3.up*2.14f,"P"+(p.id+1)+" "+(int)p.health,p.team==me.team?PubgTeal:Danger,84);
            if(me.hitTimer>0)Center(328,"×",36,Danger);
            if(me.ride>=0)return;
            float right=width-234;
            for(int i=4;i>=1;i--){
                Item item=i==4?Item.Critter:(Item)i;
                if(item==Item.Critter?me.critterKind<0:item==Item.Pen?!me.pen:item==Item.Book?!me.bookOwned:me.ammo<=0)continue;
                right-=62;
                bool active=me.weapon==item;
                Box(right,663,59,32,active?White:InkSoft);
                Color tint=active?InkDeep:Fog;
                Label(right+3,665,16,i.ToString(),12,tint,true);
                ItemIcon(right+23,669,item,tint);
            }
            if(me.weapon==Item.Critter&&me.critterKind>=0){
                string cname=Students.CritterNames[Mathf.Clamp(me.critterKind,0,3)];
                int mCap=Runner.CritterMagCap(me.critterKind);
                if(me.critterReload>0f){
                    string rMsg=me.critterKind==2?"  ·  挤压换弹中…":me.critterKind==3?"  ·  拉尾回弹叫两声换弹中…":"  ·  转身捧腹大笑换弹中…";
                    Center(614,cname+rMsg,17,Gold);
                }else{
                    RightLabel(width/2-83,607,76,me.critterMag+"/"+mCap,26,me.critterMag>(me.critterKind==3?1:3)?White:Danger);
                    Box(width/2+3,624,1,18,BorderCol);
                    string wSuffix=me.critterKind==3?(me.aiming?" · 喷子瞄准中":" · 3发喷子 R换弹"):(me.aiming?" · 瞄准中":" · 右键瞄准 R换弹");
                    ShadowLabel(width/2+15,619,185,cname+wSuffix,13,me.aiming?Gold:White);
                }
            }else if(me.weapon==Item.Chalk){
                RightLabel(width/2-83,607,76,me.ammo.ToString(),31,me.ammo>0?White:Danger);
                Box(width/2+3,624,1,18,BorderCol);
                ShadowLabel(width/2+15,619,98,"粉笔",14,White);
            }else if(me.weapon!=Item.Empty)Center(616,me.weapon==Item.Pen?"签字笔":"课本",18,White);
        }
        static void ApplyCritterReloadPose(int kind,float u,bool firstPerson,Transform gunRoot,Transform bodyPivot,Transform handL,Transform handR,Renderer meshRenderer){
            bool dog=kind==2;
            float hzF=dog?.095f:.065f;
            float hzB=dog?-.095f:-.065f;
            var restRotL=Quaternion.Euler(28f,34f,-38f);
            var restRotR=Quaternion.Euler(26f,-32f,36f);
            if(dog){
                // 奶狗：先双手挤压前后腿两次，再回过头来看玩家“汪！汪！”叫两声后转回！
                float lift=Mathf.Sin(u*Mathf.PI);
                float sq=0f;
                if(u<0.48f){
                    float su=u/0.48f;
                    sq=Mathf.Pow(Mathf.Abs(Mathf.Sin(su*Mathf.PI*2f)),0.7f);
                }
                float lookBack=0f;
                if(u>=0.48f&&u<0.60f)lookBack=Mathf.SmoothStep(0,1,(u-0.48f)/0.12f);
                else if(u>=0.60f&&u<0.88f)lookBack=1f;
                else if(u>=0.88f)lookBack=1f-Mathf.SmoothStep(0,1,(u-0.88f)/0.12f);
                float bark=0f,barkTilt=0f;
                if(u>=0.61f&&u<0.73f){bark=Mathf.Sin(((u-0.61f)/0.12f)*Mathf.PI);barkTilt=8f*bark;}
                else if(u>=0.75f&&u<0.87f){bark=Mathf.Sin(((u-0.75f)/0.12f)*Mathf.PI);barkTilt=-8f*bark;}
                if(firstPerson){
                    gunRoot.localPosition=new Vector3(.07f-.03f*lift,-.245f+.03f*lift,.41f-.03f*sq-.02f*lookBack);
                    gunRoot.localRotation=Quaternion.Euler(6f*lift-4f*lookBack,-6f+10f*lift,10f*(1f-lookBack)*lift);
                }
                if(bodyPivot){
                    bodyPivot.localPosition=new Vector3(0f,.012f*bark,0f);
                    bodyPivot.localScale=new Vector3(1f+.28f*sq-.04f*bark,1f+.22f*sq+.08f*bark,1f-.48f*sq-.03f*bark);
                    bodyPivot.localRotation=Quaternion.Euler(-8f*bark,124f*lookBack,barkTilt);
                }
                if(handL){
                    Vector3 sqL=new Vector3(-.085f*(1f-.16f*sq),.02f,Mathf.Lerp(hzF,.020f,sq));
                    Vector3 holdL=new Vector3(-.102f,-.008f,.025f);
                    handL.localPosition=Vector3.Lerp(sqL,holdL,lookBack);
                    handL.localRotation=Quaternion.Slerp(restRotL,Quaternion.Euler(18f,18f,-24f),lookBack);
                }
                if(handR){
                    Vector3 sqR=new Vector3(.085f*(1f-.16f*sq),.02f,Mathf.Lerp(hzB,-.020f,sq));
                    Vector3 holdR=new Vector3(.102f,-.008f,-.025f);
                    handR.localPosition=Vector3.Lerp(sqR,holdR,lookBack);
                    handR.localRotation=Quaternion.Slerp(restRotR,Quaternion.Euler(18f,-18f,24f),lookBack);
                }
                Students.SetNaiwaPose(meshRenderer,lookBack>0.01f?5f:0f,0.66f*lookBack,bark,0f);
                return;
            }
            if(kind==3){
                // 奶鼠喷子：左手托稳，右手像拉皮筋一样把尾巴拉得很长再松手弹回 -> 奶鼠自己转向玩家叫两声 -> 转回去换弹完成！
                float mLift=Mathf.Sin(u*Mathf.PI);
                if(firstPerson){
                    gunRoot.localPosition=new Vector3(.06f-.04f*mLift,-.25f+.03f*mLift,.40f-.02f*mLift);
                    gunRoot.localRotation=Quaternion.Euler(-6f*mLift,-8f+10f*mLift,0f);
                }
                if(handL){handL.localPosition=new Vector3(-.088f,.015f,hzF*.85f);handL.localRotation=restRotL;}
                Vector3 mRestR=new Vector3(.085f,.02f,hzB);
                Vector3 tailGrab=new Vector3(.125f,.040f,-.086f); Quaternion tailGrabRot=Quaternion.Euler(36f,-18f,42f);
                Vector3 tailMax =new Vector3(.285f,.012f,-.255f); Quaternion tailMaxRot =Quaternion.Euler(54f,-4f,62f);
                Vector3 tailSnap=new Vector3(.215f,.035f,-.175f); Quaternion tailSnapRot=Quaternion.Euler(22f,-22f,44f);
                Vector3 watchR  =new Vector3(.102f,.005f,-.035f); Quaternion watchRot   =Quaternion.Euler(24f,-30f,34f);
                Vector3 mPos=mRestR; Quaternion mRot=restRotR;
                if(u<0.09f){float a=Mathf.SmoothStep(0,1,u/0.09f);mPos=Vector3.Lerp(mRestR,tailGrab,a);mRot=Quaternion.Slerp(restRotR,tailGrabRot,a);}
                else if(u<0.34f){
                    float a=Mathf.SmoothStep(0,1,(u-0.09f)/0.25f);
                    // 越拉越紧的微小发力颤抖
                    float tremor=a*a*0.004f*Mathf.Sin(u*95f);
                    mPos=Vector3.Lerp(tailGrab,tailMax,a)+new Vector3(tremor,tremor*0.6f,-tremor);
                    mRot=Quaternion.Slerp(tailGrabRot,tailMaxRot,a);
                }
                else if(u<0.44f){float a=Mathf.SmoothStep(0,1,(u-0.34f)/0.10f);mPos=Vector3.Lerp(tailMax,tailSnap,a);mRot=Quaternion.Slerp(tailMaxRot,tailSnapRot,a);}
                else if(u<0.54f){float a=Mathf.SmoothStep(0,1,(u-0.44f)/0.10f);mPos=Vector3.Lerp(tailSnap,watchR,a);mRot=Quaternion.Slerp(tailSnapRot,watchRot,a);}
                else if(u<0.88f){mPos=watchR;mRot=watchRot;}
                else{float a=Mathf.SmoothStep(0,1,(u-0.88f)/0.12f);mPos=Vector3.Lerp(watchR,mRestR,a);mRot=Quaternion.Slerp(watchRot,restRotR,a);}
                if(handR){handR.localPosition=mPos;handR.localRotation=mRot;}
                // 尾巴像皮筋一样长拉 + 松手猛烈弹性回弹
                float tailYank=0f;
                if(u>=0.09f&&u<0.34f){
                    float a=(u-0.09f)/0.25f;
                    tailYank=1.25f*Mathf.Pow(a,0.85f);
                }else if(u>=0.34f&&u<0.56f){
                    float t=(u-0.34f)/0.22f;
                    tailYank=1.25f*Mathf.Exp(-t*4.8f)*Mathf.Cos(t*Mathf.PI*4.5f);
                }
                // 奶鼠自己转向玩家 (0 -> 180°)，叫两声，再转回去 (180° -> 0°)
                float yawTurn=0f;
                if(u>=0.44f&&u<0.56f)yawTurn=180f*Mathf.SmoothStep(0,1,(u-0.44f)/0.12f);
                else if(u>=0.56f&&u<0.86f)yawTurn=180f;
                else if(u>=0.86f)yawTurn=180f*(1f-Mathf.SmoothStep(0,1,(u-0.86f)/0.14f));
                // 面向玩家“吱！吱！”叫两声
                float squeak=0f,sqTilt=0f;
                if(u>=0.57f&&u<0.70f){squeak=Mathf.Sin(((u-0.57f)/0.13f)*Mathf.PI);sqTilt=9f*squeak;}
                else if(u>=0.72f&&u<0.85f){squeak=Mathf.Sin(((u-0.72f)/0.13f)*Mathf.PI);sqTilt=-9f*squeak;}
                float yankStretch=Mathf.Max(0f,tailYank);
                if(bodyPivot){
                    bodyPivot.localPosition=new Vector3(.006f*tailYank,.014f*squeak,-.026f*yankStretch);
                    bodyPivot.localRotation=Quaternion.Euler(-12f*yankStretch-11f*squeak,yawTurn,sqTilt);
                    bodyPivot.localScale=new Vector3(1f-.06f*yankStretch-.05f*squeak,1f+.04f*yankStretch+.10f*squeak,1f+.12f*yankStretch-.04f*squeak);
                }
                Students.SetNaiwaPose(meshRenderer,4f,tailYank,squeak,0f);
                return;
            }
            // 奶蛙·黄/粉：把奶蛙转过来 180° 面朝玩家，看他双手捧腹大笑后再转回去！
            float fLift=Mathf.Sin(u*Mathf.PI);
            if(firstPerson){
                gunRoot.localPosition=new Vector3(.05f-.03f*fLift,-.255f+.025f*fLift,.38f-.02f*fLift);
                gunRoot.localRotation=Quaternion.Euler(-5f*fLift,-6f+6f*fLift,0f);
            }
            float fYaw=0f;
            if(u<0.18f)fYaw=180f*Mathf.SmoothStep(0,1,u/0.18f);
            else if(u<0.82f)fYaw=180f;
            else fYaw=180f*(1f-Mathf.SmoothStep(0,1,(u-0.82f)/0.18f));
            float laughEnv=0f;
            if(u>=0.15f&&u<0.27f)laughEnv=Mathf.SmoothStep(0,1,(u-0.15f)/0.12f);
            else if(u>=0.27f&&u<0.73f)laughEnv=1f;
            else if(u>=0.73f&&u<0.85f)laughEnv=1f-Mathf.SmoothStep(0,1,(u-0.73f)/0.12f);
            // 玩家双手退到奶蛙下方两侧托稳，完全不遮挡奶蛙捧腹大笑的双手与表情
            float spreadH=Mathf.Clamp01(laughEnv+Mathf.Sin(u*Mathf.PI)*0.4f);
            if(handL){
                handL.localPosition=Vector3.Lerp(new Vector3(-.085f,.02f,hzF),new Vector3(-.108f,-.012f,.010f),spreadH);
                handL.localRotation=Quaternion.Slerp(restRotL,Quaternion.Euler(18f,18f,-24f),spreadH);
            }
            if(handR){
                handR.localPosition=Vector3.Lerp(new Vector3(.085f,.02f,hzB),new Vector3(.108f,-.012f,.010f),spreadH);
                handR.localRotation=Quaternion.Slerp(restRotR,Quaternion.Euler(18f,-18f,24f),spreadH);
            }
            if(bodyPivot){
                bodyPivot.localPosition=Vector3.zero;
                bodyPivot.localRotation=Quaternion.Euler(-6f*laughEnv,fYaw,0f);
                bodyPivot.localScale=Vector3.one;
            }
            Students.SetNaiwaPose(meshRenderer,laughEnv>0.01f?1f:0f,u*36f,laughEnv,0f);
        }
    }
}
