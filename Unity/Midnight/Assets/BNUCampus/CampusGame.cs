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
        float time,bob,lockedAt;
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
            string initialRoom=OnlineSocket.GetInitialRoomCode();
            if(!string.IsNullOrEmpty(initialRoom)){
                roomCodeInput=initialRoom;
                JoinOnlineRoom(initialRoom);
            }
        }
        void OnDestroy(){
            Disconnect();Release();Map?.Dispose();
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
            if(menu){
                if(!joining && !IsRemoteClient && Input.GetKeyDown(KeyCode.Return)&&GUIFocusFree()){EnterSinglePlayer();}
                return;
            }
            if(Connected && Input.GetKeyDown(KeyCode.F10)){BackToMenu("已退出联机");return;}
            if(OnlineConnected && Input.GetKeyDown(KeyCode.F9)){CopyCurrentShareUrl();}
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
                me.yaw=Mathf.Repeat(me.yaw+Input.GetAxisRaw("Mouse X")*1.075f,360);
                me.pitch=Mathf.Clamp(me.pitch-Input.GetAxisRaw("Mouse Y")*1.075f,-84,84);
                me.input=Command.FromKeys(me.yaw,me.pitch);
                if(me.input.x!=0||me.input.z!=0)bob+=dt*(me.input.Has(Command.Run)?13:9);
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
            float dusk=Mathf.SmoothStep(0,1,Mathf.InverseLerp(990,1150,Match.Minute));
            float night=Mathf.SmoothStep(0,1,Mathf.InverseLerp(1140,1290,Match.Minute));
            var dayZenith=new Color(.30f,.54f,.86f);
            var duskZenith=new Color(.22f,.31f,.56f);
            var nightZenith=new Color(.03f,.06f,.15f);
            var zenith=Color.Lerp(Color.Lerp(dayZenith,duskZenith,dusk),nightZenith,night);

            var dayHorizon=new Color(.74f,.85f,.95f);
            var duskHorizon=new Color(.94f,.66f,.44f);
            var nightHorizon=new Color(.06f,.10f,.21f);
            var horizon=Color.Lerp(Color.Lerp(dayHorizon,duskHorizon,dusk),nightHorizon,night);

            var groundBounce=Color.Lerp(new Color(.42f,.39f,.35f),new Color(.08f,.11f,.18f),night);
            var sunRot=Quaternion.Euler(48-dusk*18-night*10,30-(Match.Minute-480)*.095f,0);
            var sunCol=Color.Lerp(Color.Lerp(new Color(1,.95f,.84f),new Color(1,.72f,.46f),dusk),new Color(.48f,.64f,.96f),night);
            Map.SetSkyPalette(zenith,horizon,groundBounce,-(sunRot*Vector3.forward),sunCol,night);

            Map.View.backgroundColor=RenderSettings.fogColor=horizon;
            Map.View.clearFlags=RenderSettings.skybox ? CameraClearFlags.Skybox:CameraClearFlags.SolidColor;
            RenderSettings.fogDensity=.0016f+dusk*.0008f+night*.0032f;
            RenderSettings.ambientLight=Color.Lerp(new Color(.56f,.60f,.68f),new Color(.19f,.26f,.42f),night);
            Map.Sun.transform.rotation=sunRot;
            Map.Sun.color=sunCol;
            Map.Sun.intensity=Mathf.Lerp(Mathf.Lerp(1.08f,0.92f,dusk),0.58f,night);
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
