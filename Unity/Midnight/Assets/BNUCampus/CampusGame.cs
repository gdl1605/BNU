using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;
using static Bnu.Campus;
using Random = UnityEngine.Random;

namespace Bnu
{
    public sealed partial class CampusGame : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Launch(){
            string path=SceneManager.GetActiveScene().path;
            if(path!="Assets/Scenes/SampleScene.unity" && path!="Assets/BNUCampus/Scenes/CampusRun.unity")return;
            if(!FindObjectOfType<CampusGame>())new GameObject("BNU · 午夜之前").AddComponent<CampusGame>();
        }
        public Campus Map {get;private set;}
        readonly List<Runner> players=new List<Runner>();
        Runner me;
        public Round Match=>me?.round;
        public Vector3 Position=>me.pos;
        float time,bob,lockedAt,mouseSens=1.075f;
        bool menu=true,paused,showMap;
        bool campusReady,campusLoading;
        float loadProgress;
        string loadStatus="正在初始化校园…",campusError="";
        int previousSlot=-2;
        public int Wave {get;private set;}
        public int Departed {get;private set;}
        const double Dusk=2025,WaveInterval=40;
        double nextWave;
        bool NightStarted;
        bool embeddedFont;

        void Start(){
            Application.runInBackground=true;
            serverUrl=OnlineSocket.GetDefaultServerUrl();
            font=Resources.Load<Font>("BNUFont");
            if(font) embeddedFont=true;
            else {
#if !UNITY_WEBGL || UNITY_EDITOR
                font=Font.CreateDynamicFontFromOSFont(new []{"Microsoft YaHei","SimHei","Noto Sans CJK SC","Arial"},22);
#endif
            }
            if(Campus.HasLegacyFile){
                Map=new Campus(gameObject,true);
                OnCampusReady();
            }else{
                Map=new Campus(gameObject,false);
                BeginWebLoad();
            }
        }
        void BeginWebLoad(){
            campusReady=false;campusLoading=true;campusError="";loadProgress=0;loadStatus="正在准备加载校园…";
            StartCoroutine(LoadCampusRoutine());
        }
        IEnumerator LoadCampusRoutine(){
            yield return Map.LoadWebChunks(
                (p,msg)=>{loadProgress=p;loadStatus=msg;},
                ()=>{
                    campusLoading=false;
                    OnCampusReady();
                },
                err=>{
                    campusLoading=false;
                    campusError=err;
                    loadStatus="校园资源加载失败";
                    Debug.LogError("BNU LOAD ERROR: "+err);
                });
        }
        void RetryLoadCampus(){
            if(campusLoading)return;
            StopAllCoroutines();
            Map?.Dispose();
            Map=new Campus(gameObject,false);
            BeginWebLoad();
        }
        void OnCampusReady(){
            campusReady=true;
            Restart();menu=true;Release();
            Debug.Log("BNU READY: "+Map.MeshCount+" meshes");
#if UNITY_WEBGL && !UNITY_EDITOR
            netTab=OnlineSocket.IsOnlineEnabled()?0:1;
#endif
            string initialRoom=OnlineSocket.GetInitialRoomCode();
            if(!string.IsNullOrEmpty(initialRoom)){
                roomCodeInput=initialRoom;
#if UNITY_WEBGL && !UNITY_EDITOR
                if(initialRoom.Length==9&&initialRoom.StartsWith("P")){netTab=1;status="收到邀请，点击加入房间";return;}
                netTab=0;
#endif
                JoinOnlineRoom(initialRoom);
            }
        }
        void OnDestroy(){
            CleanStudio();Disconnect();Release();Map?.Dispose();
            if(font && !embeddedFont)Destroy(font);
            if(eyes)Destroy(eyes);
        }
        static void Release(){Cursor.lockState=CursorLockMode.None;Cursor.visible=true;}
        void Lock(){Cursor.lockState=CursorLockMode.Locked;Cursor.visible=false;lockedAt=Time.realtimeSinceStartup;}
        void OnApplicationFocus(bool focus){
            if(!focus&&campusReady&&!menu&&me!=null&&!Match.Finished){me.study=0;paused=true;Release();}
        }
        void Restart(){
            foreach(var a in crowd)Destroy(a.body);
            crowd.Clear();while(loot.Count>0)RemoveLoot(0);while(birds.Count>0)RemoveBird(0);
            ClearAvatars();players.Clear();birdWait=0;
            me=new Runner(0,Guid.NewGuid().GetHashCode(),teamCount);players.Add(me);
            time=bob=0;Wave=Departed=pendingBeasts=0;nextWave=Dusk;
            NightStarted=paused=showMap=menu=false;previousSlot=-2;
            Drop(P(-9,20),Item.Paper,0);
            Notice("沿地面青色标记赶课，避开红色追捕者",5);
            RefreshCrowd();Lighting();CameraPose();
        }
        void Notice(string s,float seconds=3)=>me.Tell(s,seconds);
        void EnterSinglePlayer(){
            Disconnect();menu=false;paused=false;Lock();
        }
        void Update(){
            if(!campusReady||me==null)return;
            bool wasDead=Match.Finished;
            float dt=Time.deltaTime;
            Pump();
            StudioFrame(menu);
            if(menu){
                if(!joining && !IsRemoteClient && Input.GetKeyDown(KeyCode.Return)&&GUIFocusFree()){EnterSinglePlayer();}
                return;
            }
            if(Connected && Input.GetKeyDown(KeyCode.F10)){BackToMenu("已退出联机");return;}
            if(Shareable && Input.GetKeyDown(KeyCode.F9)){CopyCurrentShareUrl();}
            if(!Connected && Match.Finished){
                if(Input.GetKeyDown(KeyCode.Return)){Restart();menu=true;Release();}
                return;
            }
            bool escPressed=Input.GetKeyDown(KeyCode.Escape);
#if UNITY_WEBGL && !UNITY_EDITOR
            // Browsers consume Esc to exit Pointer Lock without always forwarding KeyDown to Unity.
            if(!paused && !showMap && me.Walking && !Match.Finished &&
               Time.realtimeSinceStartup-lockedAt>0.35f && Cursor.lockState!=CursorLockMode.Locked){
                escPressed=true;
            }
#endif
            if(escPressed||(paused&&Input.GetKeyDown(KeyCode.Return))){
                paused=!paused;
                if(paused)Release();else Lock();
            }
            if(paused&&!Connected){me.study=0;return;}
            showMap=!paused&&Input.GetKey(KeyCode.Tab)&&me.Walking;
            me.input=default;
            if(me.Walking&&!paused&&!showMap){
                me.yaw=Mathf.Repeat(me.yaw+Input.GetAxisRaw("Mouse X")*mouseSens,360);
                me.pitch=Mathf.Clamp(me.pitch-Input.GetAxisRaw("Mouse Y")*mouseSens,-84,84);
                me.input=Command.FromKeys(me.yaw,me.pitch);
                bool sprinting=me.input.Has(Command.Run)&&!me.exhausted&&me.energy>0.01f;
                if(me.input.x!=0||me.input.z!=0)bob+=dt*(sprinting?13:9);
#if UNITY_EDITOR
                if(!Connected){
                    if(Input.GetKeyDown(KeyCode.F6))foreach(var m in Round.Starts)if(m>Match.Minute){SkipTo(m);break;}
                    if(Input.GetKeyDown(KeyCode.F7))SkipTo(Round.Night);
                    if(Input.GetKeyDown(KeyCode.F8)){me.pos=P(153,354);me.yaw=90;me.grace=3;}
                    if(Input.GetKeyDown(KeyCode.F4))me.pos=Doors[8];
                    if(Input.GetKeyDown(KeyCode.F5))me.pos=Doors[7];
                }
#endif
            }
            if(IsRemoteClient){
                SendControls(dt);RenderReplica(dt);
            }else{
                Simulate(dt);Broadcast(dt);
            }
            ShowPlayers(dt);
            foreach(var l in loot)if((l.pos-Position).sqrMagnitude<625){
                l.view.transform.position=l.pos+Vector3.up*(.65f+.035f*Mathf.Sin(time*2+l.id));
                l.view.transform.rotation=Quaternion.Euler(-7,me.yaw+12*Mathf.Sin(time),9);
            }
            if(Match.Finished)Release();else if(wasDead&&!paused&&!menu)Lock();
        }
        public void SkipTo(int minute){
            if(Connected||!me.Walking||minute<=Match.Minute)return;
            Match.Tick((float)((minute-480)*2.5-Match.Seconds));me.grace=2;
        }
        public void Simulate(float dt){
            time+=dt;
            foreach(var p in players){
                p.StepTimers(dt);
                var r=p.round;
                if(!p.Walking||!p.input.Has(Command.Look))p.study=0;
                else {
                    p.yaw=p.input.yaw;p.pitch=p.input.pitch;
                    p.Move(dt,Map);Interact(p,dt);
                    if(p.Walking)EquipAndAttack(p);
                }
                p.input.ClearEdges();
                Mode before=r.State;r.Tick(dt);
                if(before!=Mode.Walk && p.Walking){
                    p.pos=Doors[r.Room<0?4:r.Room]+Vector3.back*2;p.grace=6;
                    if(before==Mode.Lesson)p.Award();
                    else p.Tell("已离开教室或前主楼，本次未获得技能");
                }
            }
            if(Match.Minute<Round.Close){
                RefreshCrowd();TickBirds(dt);
                if(Match.IsNight&&Match.Seconds>=nextWave){SpawnWave();nextWave+=WaveInterval;}
                TickCrowd(dt);
            }
            Lighting();CameraPose();
        }
        void CameraPose(){
            float pitch=me.pitch,yaw=me.yaw;
            var tr=Map.View.transform;
            if(Match.State==Mode.Walk || Match.Finished){
                tr.SetPositionAndRotation(Position+Vector3.up*(1.72f+.024f*Mathf.Sin(bob)),Quaternion.Euler(pitch,yaw,0));
            }else {
                float t=1-Match.Remaining/Match.Length;
                tr.SetPositionAndRotation(Studio+new Vector3(.3f*Mathf.Sin(4*t),1.37f,-3.5f+t*.55f),Quaternion.Euler(-6+1.6f*Mathf.Sin(5*t),0,0));
            }
        }
        void Lighting(){
            float min=Match.Minute;
            float dayT=Mathf.Clamp01((min-480f)/720f); // 08:00 -> 20:00
            float dusk=Mathf.SmoothStep(0,1,Mathf.InverseLerp(980,1150,min));
            float night=Mathf.SmoothStep(0,1,Mathf.InverseLerp(1150,1290,min));

            // Realistic Beijing sky palette: deep azure zenith, bright airy horizon -> golden sunset -> moonlit indigo
            var zenith=Color.Lerp(Color.Lerp(new Color(.17f,.42f,.82f),new Color(.14f,.21f,.44f),dusk),new Color(.025f,.055f,.14f),night);
            var horizon=Color.Lerp(Color.Lerp(new Color(.72f,.84f,.95f),new Color(.96f,.60f,.34f),dusk),new Color(.055f,.095f,.19f),night);
            var groundBounce=Color.Lerp(Color.Lerp(new Color(.32f,.29f,.25f),new Color(.34f,.22f,.16f),dusk),new Color(.05f,.075f,.13f),night);

            // Raking diagonal sun arc for crisp architectural shadow relief (08:00 SE -> 12:30 S -> 18:30 W -> moon)
            float dayElev=Mathf.Lerp(32f,54f,Mathf.Sin(dayT*Mathf.PI))*Mathf.Lerp(1f,0.34f,dusk);
            float dayAzim=Mathf.Lerp(-52f,62f,dayT);
            float elev=Mathf.Lerp(dayElev,36f,night);
            float azim=Mathf.Lerp(dayAzim,-38f,night);
            var sunRot=Quaternion.Euler(elev,azim,0);
            var sunCol=Color.Lerp(Color.Lerp(new Color(1f,.95f,.84f),new Color(1f,.68f,.38f),dusk),new Color(.48f,.66f,1f),night);
            Map.SetSkyPalette(zenith,horizon,groundBounce,-(sunRot*Vector3.forward),sunCol,night);

            Map.View.backgroundColor=RenderSettings.fogColor=horizon;
            Map.View.clearFlags=RenderSettings.skybox?CameraClearFlags.Skybox:CameraClearFlags.SolidColor;
            RenderSettings.fogDensity=.0010f+dusk*.0007f+night*.0030f;
            RenderSettings.ambientLight=Color.Lerp(new Color(.32f,.38f,.48f),new Color(.11f,.16f,.28f),night);
            Map.Sun.transform.rotation=sunRot;
            Map.Sun.color=sunCol;
            Map.Sun.intensity=Mathf.Lerp(Mathf.Lerp(1.62f,1.38f,dusk),0.48f,night);
            Map.Sun.shadowStrength=Mathf.Lerp(0.88f,0.68f,night);
        }
        void Interact(Runner p,float dt){
            var r=p.round;var cmd=p.input;
            bool use=cmd.Has(Command.Use);
            int nearest=-1;p.prompt="";
            for(int i=0;i<Doors.Length;i++)if(Vector3.Distance(p.pos,Doors[i])<5)nearest=i;
            if(nearest!=6)p.study=0;
            if(Pickup(p,use))return;
            if(nearest>=0&&nearest<4){
                int s=r.Slot;
                p.prompt=s<0?"课间休息":"[E] 听课  /  "+Round.Names[(int)r.Schedule[s,nearest]]+"   ·   10 秒";
                if(use){
                    string msg=r.Enroll(nearest);
                    if(msg!=null)p.Tell(msg);else return;
                }
            }else if(nearest==4){
                p.prompt=r.Admin?"教务处  /  已开通查询":"[E] 解锁全校课表";
                if(use){r.Admin=true;p.Tell("查询权限已开通  ·  按住 Tab 查看全校课表");}
            }else if(nearest==5){
                p.prompt=r.IsNight?"[E] 从东门撤离":"东门  /  21:30 开放";
                if(use&&r.Escape())return;
            }else if(nearest==6){
                if(cmd.Has(Command.Next)){p.book=(p.book+1)%6;p.study=0;}
                ReadBook(p,cmd.Has(Command.Study),dt);
            }else if(nearest==7){
                p.prompt=p.stained?"[E] 领取咖啡与书":p.redeemed?"已领取":"杏坛路乌鸦事件  /  领取处";
                if(use)Claim(p);
            }else if(nearest==9||nearest==10){
                p.prompt=nearest==9?"[E] 学八楼 · 刷卡救人":"[E] 总务处 · 补卡救人 50 元";
                if(use)Rescue(p,nearest==10);
            }
            if(cmd.Has(Command.Cast)&&r.Level[0]>0&&p.math<=0){
                p.math=45;
                foreach(var a in crowd)if(!a.student&&Vector3.Distance(p.pos,a.pos)<16){
                    a.frozenUntil=time+(r.Level[0]==2?15:5);a.rooted=false;
                }
                p.Tell("眩晕瘫坐  /  附近追捕者与怪物被定住");
            }
            if(r.IsNight&&r.Level[5]>0&&p.pitch<-55){
                p.observe+=dt;
                if(p.observe>=3&&p.forecast<=0){p.forecast=12;p.observe=0;}
                if(p.forecast>0)foreach(var q in players)if(q.team==p.team&&q!=p&&r.Level[5]==2)q.Tell("队友观测到下一波来自"+WaveFrom(Wave),.8f);
            }else p.observe=0;
        }
    }
}
