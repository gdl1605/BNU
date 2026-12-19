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
        bool menu=true,paused,showMap,bigMap;
        bool campusReady,campusLoading;
        float loadProgress;
        string loadStatus="正在初始化校园…",campusError="";
        int previousSlot=-2;
        public int Wave {get;private set;}
        public int Departed {get;private set;}
        const double Dusk=Round.NightAt,WaveInterval=40;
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
                page=2;roomCodeInput=initialRoom;
#if UNITY_WEBGL && !UNITY_EDITOR
                if(initialRoom.Length==9&&initialRoom.StartsWith("P")){netTab=1;status="收到邀请，点击加入房间";return;}
                netTab=0;
#endif
                JoinOnlineRoom(initialRoom);
            }
        }
        void OnDestroy(){
            ReleaseCycles();CleanStudio();Disconnect();Release();Map?.Dispose();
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
            ClearAvatars();ClearChalks();players.Clear();Map.bikes=Bike.Park();birdWait=0;
            me=new Runner(0,Guid.NewGuid().GetHashCode(),teamCount);players.Add(me);
            time=bob=0;Wave=Departed=pendingBeasts=0;nextWave=Dusk;
            NightStarted=paused=showMap=bigMap=menu=false;previousSlot=-2;
            Drop(P(-9,20),Item.Paper,0);

            RefreshCrowd();Lighting();CameraPose();
        }
        void Notice(string s,float seconds=3)=>me.Tell(s,seconds);
        void EnterSinglePlayer(){
            Disconnect();menu=false;paused=false;bigMap=false;CameraPose();Lock();
        }
        void Update(){
            if(!campusReady||me==null)return;
            bool wasDead=Match.Finished;
            float dt=Time.deltaTime;
            Pump();
            bool inShowcase=menu&&page==5;
            StudioFrame(menu&&!inShowcase);
            ShowcaseFrame(inShowcase);
            if(menu){
                LobbyKeys();
                return;
            }
            if(Connected && Input.GetKeyDown(KeyCode.F10)){BackToMenu("已退出联机");return;}
            if(Shareable && Input.GetKeyDown(KeyCode.F9)){CopyCurrentShareUrl();}
            if(!Connected && Match.Finished){
                if(Input.GetKeyDown(KeyCode.Return)){Restart();menu=true;Release();}
                return;
            }
            bool escPressed=Input.GetKeyDown(KeyCode.Escape);
            if(!paused && me.Walking && !Match.Finished && Input.GetKeyDown(KeyCode.M)){
                ToggleBigMap();
                escPressed=false;
            }
            if(bigMap && escPressed){
                ToggleBigMap();
                escPressed=false;
            }
#if UNITY_WEBGL && !UNITY_EDITOR
            // Browsers consume Esc to exit Pointer Lock without always forwarding KeyDown to Unity.
            if(!paused && !showMap && !bigMap && me.Walking && !Match.Finished &&
               Time.realtimeSinceStartup-lockedAt>0.35f && Cursor.lockState!=CursorLockMode.Locked){
                escPressed=true;
            }
#endif
            if(escPressed||(paused&&Input.GetKeyDown(KeyCode.Return))){
                paused=!paused;
                if(paused)Release();else Lock();
            }
            if(paused&&!Connected){me.study=0;return;}
            if(bigMap&&(!me.Walking||Match.Finished)){bigMap=false;}
            if(bigMap){
                float scroll=Input.mouseScrollDelta.y;
                if(Mathf.Abs(scroll)>0.01f){
                    bigMapOrtho=Mathf.Clamp(bigMapOrtho*(scroll>0f?0.84f:1.19f),70f,560f);
                    bigMapDirty=true;
                }
                if(Input.GetKeyDown(KeyCode.Equals)||Input.GetKeyDown(KeyCode.KeypadPlus)){
                    bigMapOrtho=Mathf.Clamp(bigMapOrtho*0.80f,70f,560f);bigMapDirty=true;
                }
                if(Input.GetKeyDown(KeyCode.Minus)||Input.GetKeyDown(KeyCode.KeypadMinus)){
                    bigMapOrtho=Mathf.Clamp(bigMapOrtho*1.25f,70f,560f);bigMapDirty=true;
                }
            }
            showMap=!paused&&!bigMap&&Input.GetKey(KeyCode.Tab)&&me.Walking;
            me.input=default;
            if(me.Walking&&!paused&&!showMap&&!bigMap){
                me.yaw=Mathf.Repeat(me.yaw+Input.GetAxisRaw("Mouse X")*mouseSens,360);
                me.pitch=Mathf.Clamp(me.pitch-Input.GetAxisRaw("Mouse Y")*mouseSens,-84,84);
                me.input=Command.FromKeys(me.yaw,me.pitch);
                bool sprinting=me.input.Has(Command.Run)&&!me.exhausted&&me.energy>0.01f;
                if(me.input.x!=0||me.input.z!=0)bob+=dt*(sprinting?9:6);
#if UNITY_EDITOR
                if(!Connected){
                    if(Input.GetKeyDown(KeyCode.F6))foreach(var m in Round.Starts)if(m>Match.Minute){SkipTo(m);break;}
                    if(Input.GetKeyDown(KeyCode.F7))SkipTo(Round.Night);
                    if(Input.GetKeyDown(KeyCode.F8)){me.pos=Doors[5];me.yaw=90;me.grace=3;}
                    if(Input.GetKeyDown(KeyCode.F4))me.pos=Doors[8];
                    if(Input.GetKeyDown(KeyCode.F5))me.pos=Doors[7];
                }
#endif
            }
            int prevRide=me.ride;
            float prevBikeYaw=prevRide>=0?Map.bikes[prevRide].yaw:0f;
            if(IsRemoteClient){
                SendControls(dt);RenderReplica(dt);
            }else{
                Simulate(dt);Broadcast(dt);
            }
            // Carry camera yaw smoothly along with A/D bike turns while keeping mouse free-look independent.
            if(me.ride>=0&&!menu&&!paused){
                if(prevRide<0)me.yaw=Map.bikes[me.ride].yaw;
                else{
                    float dy=Mathf.DeltaAngle(prevBikeYaw,Map.bikes[me.ride].yaw);
                    if(Mathf.Abs(dy)>0.001f)me.yaw=Mathf.Repeat(me.yaw+dy,360f);
                }
            }
            ShowPlayers(dt);ShowBikes(dt);UpdateChalkArc();UpdateMinimapCam();
            foreach(var l in loot)if((l.pos-Position).sqrMagnitude<625){
                l.view.transform.position=l.pos+Vector3.up*(.65f+.035f*Mathf.Sin(time*2+l.id));
                l.view.transform.rotation=Quaternion.Euler(-7,me.yaw+12*Mathf.Sin(time),9);
            }
            if(Match.Finished)Release();else if(wasDead&&!paused&&!menu)Lock();
        }
        public void SkipTo(int minute){
            if(Connected||!me.Walking||minute<=Match.Minute)return;
            Match.Tick((float)((minute-Round.Start)*Round.Duration/(Round.Close-Round.Start)-Match.Seconds+.005));me.grace=2;
        }
        public void Simulate(float dt){
            time+=dt;
            foreach(var p in players){
                p.StepTimers(dt);
                var r=p.round;
                if(!p.Walking||!p.input.Has(Command.Look))p.study=0;
                else {
                    p.yaw=p.input.yaw;p.pitch=p.input.pitch;
                    p.Move(dt,Map);if(p.ride<0)Interact(p,dt);
                    if(p.Walking&&p.ride<0)EquipAndAttack(p);
                }
                p.input.ClearEdges();
                Mode before=r.State;r.Tick(dt);
                if(before!=Mode.Walk && p.Walking){
                    p.pos=Doors[r.Room<0?4:r.Room]+Vector3.back*2;p.grace=6;
                    if(before==Mode.Lesson)p.Award();
                    else p.Tell("已离开教室或前主楼，本次未获得技能");
                }
            }
            StepChalks(dt);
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
                tr.SetPositionAndRotation(Position+Vector3.up*(me.ride>=0?1.52f:1.68f+me.jumpY+.024f*Mathf.Sin(bob)),Quaternion.Euler(pitch,yaw,0));
            }else {
                float t=1-Match.Remaining/Match.Length;
                tr.SetPositionAndRotation(Studio+new Vector3(.3f*Mathf.Sin(4*t),1.37f,-3.5f+t*.55f),Quaternion.Euler(-6+1.6f*Mathf.Sin(5*t),0,0));
            }
        }
        void Lighting(){
            float t=Mathf.Clamp01((Match.Minute-Round.Start)/210f);
            var zenith=Color.Lerp(new Color(.035f,.076f,.18f),new Color(.012f,.024f,.08f),t);
            var horizon=Color.Lerp(new Color(.27f,.32f,.46f),new Color(.079f,.124f,.228f),t);
            var moon=Quaternion.Euler(28+18*t,-35+90*t,0);
            var light=new Color(.64f,.78f,1f);
            Map.SetSkyPalette(zenith,horizon,new Color(.08f,.068f,.07f),-(moon*Vector3.forward),light,.86f+.14f*t);
            Map.View.backgroundColor=RenderSettings.fogColor=horizon;
            Map.View.clearFlags=RenderSettings.skybox?CameraClearFlags.Skybox:CameraClearFlags.SolidColor;
            RenderSettings.fogDensity=.0022f+t*.001f;
            RenderSettings.ambientLight=new Color(.12f,.16f,.26f);
            Map.Sun.transform.rotation=moon;
            Map.Sun.color=light;
            Map.Sun.intensity=.42f-.16f*t;
            Map.Sun.shadowStrength=.58f;
        }
        void Interact(Runner p,float dt){
            var r=p.round;var cmd=p.input;
            bool use=cmd.Has(Command.Use);
            int nearest=-1;p.prompt="";
            for(int i=0;i<Doors.Length;i++)if(Vector3.Distance(p.pos,Doors[i])<5)nearest=i;
            if(nearest!=6)p.study=0;
            if(!Pickup(p,use)){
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
                    if(cmd.Has(Command.Next)&&(p.weapon!=Item.Critter||p.critterMag>=Runner.CritterMagCap(p.critterKind))){p.book=(p.book+1)%6;p.study=0;}
                    ReadBook(p,cmd.Has(Command.Study),dt);
                }else if(nearest==7){
                    p.prompt=p.stained?"[E] 领取咖啡与书":p.redeemed?"已领取":"杏坛路乌鸦事件  /  领取处";
                    if(use)Claim(p);
                }else if(nearest==9||nearest==10){
                    p.prompt=nearest==9?"[E] 学八楼 · 刷卡救人":"[E] 总务处 · 补卡救人 50 元";
                    if(use)Rescue(p,nearest==10);
                }
            }
            if(cmd.Has(Command.Cast)&&r.Level[0]>0&&p.math<=0){
                p.math=45;
                foreach(var a in crowd)if(!a.student&&Vector3.Distance(p.pos,a.pos)<16){
                    a.frozenUntil=time+(r.Level[0]==2?15:5);a.rooted=false;
                }
                p.Tell("眩晕瘫坐  /  附近追捕者与怪物被定住");
            }
            if(cmd.Has(Command.SkillBio)&&r.Level[1]>0&&p.bioCd<=0){
                p.bioCd=40;p.bioBoost=4f;
                float heal=r.Level[1]==2?45f:25f;
                p.health=Mathf.Min(100f,p.health+heal);
                p.energy=Mathf.Min(100f,p.energy+60f);p.exhausted=false;
                p.cash+=r.Level[1]==2?100:50;
                p.Tell("十万美金  /  生命 +"+(int)heal+"  余额 +"+(r.Level[1]==2?100:50)+"  移速提升");
            }
            if(cmd.Has(Command.SkillEdu)&&r.Level[2]>0&&p.eduCd<=0){
                p.eduCd=35;
                float dur=r.Level[2]==2?12f:6f;
                foreach(var a in crowd)if(!a.student&&!a.monster&&!a.wild&&Vector3.Distance(p.pos,a.pos)<18){
                    a.frozenUntil=time+dur;a.rooted=false;
                }
                foreach(var q in players)if(q.team==p.team&&q.Walking&&Vector3.Distance(p.pos,q.pos)<20){
                    q.health=Mathf.Min(100f,q.health+25f);q.energy=Mathf.Min(100f,q.energy+30f);
                }
                p.Tell("言传身教  /  感化附近巡逻 "+(int)dur+" 秒并鼓舞队友");
            }
            if(cmd.Has(Command.SkillEng)&&r.Level[3]>0&&p.engCd<=0){
                p.engCd=35;
                float dur=r.Level[3]==2?8f:4f;
                p.grace=Mathf.Max(p.grace,dur);
                p.energy=100f;p.exhausted=false;
                p.Tell("英语资格  /  免抓通行 "+(int)dur+" 秒并回满体力");
            }
            if(cmd.Has(Command.SkillAI)&&r.Level[4]>0&&p.aiCd<=0){
                if(r.Tokens<=0){p.Tell("AI Token 不足",1.5f);}
                else{
                    r.Tokens--;p.aiCd=20;
                    float dur=r.Level[4]==2?15f:8f;
                    p.aiScan=Mathf.Max(p.aiScan,dur);
                    if(p.critterKind>=0){p.critterMag=Runner.CritterMagCap(p.critterKind);p.critterReload=0f;}
                    else{p.ammo+=8;}
                    p.Tell("AI 系统  /  透视扫描 "+(int)dur+" 秒 · 弹药补给 (余 "+r.Tokens+" Token)");
                }
            }
            if(cmd.Has(Command.SkillAstro)&&r.Level[5]>0&&p.astroCd<=0){
                p.astroCd=25;
                if(r.IsNight){
                    p.forecast=12;
                    if(r.Level[5]==2)foreach(var q in players)if(q.team==p.team&&q!=p)q.Tell("队友夜观天象：下一波来自"+WaveFrom(Wave),3f);
                    p.Tell("夜观天象  /  下一波来自"+WaveFrom(Wave),4f);
                }else{
                    int sl=r.Slot>=0?r.Slot:0;
                    for(int rm=0;rm<4;rm++)r.Papers.Add(rm);
                    string hint="";
                    for(int rm=0;rm<4;rm++)hint+=(rm>0?"  ":"")+Round.Rooms[rm]+":"+Round.Names[(int)r.Schedule[sl,rm]];
                    p.Tell("夜观天象  /  "+hint,5f);
                }
            }
            if(r.IsNight&&r.Level[5]>0&&p.pitch<-55){
                p.observe+=dt;
                if(p.observe>=3&&p.forecast<=0){p.forecast=12;p.observe=0;}
                if(p.forecast>0)foreach(var q in players)if(q.team==p.team&&q!=p&&r.Level[5]==2)q.Tell("队友观测到下一波来自"+WaveFrom(Wave),.8f);
            }else p.observe=0;
        }
    }
}
