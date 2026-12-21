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
                UpdateSkillWheel();
                if(!skillWheelOpen){
                    me.yaw=Mathf.Repeat(me.yaw+Input.GetAxisRaw("Mouse X")*mouseSens,360);
                    me.pitch=Mathf.Clamp(me.pitch-Input.GetAxisRaw("Mouse Y")*mouseSens,-84,84);
                }
                me.input=Command.FromKeys(me.yaw,me.pitch);
                if(skillWheelOpen)me.input.buttons&=~(Command.Hit|Command.Throw);
                if(pendingWheelCast!=0){me.input.buttons|=pendingWheelCast;pendingWheelCast=0;}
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
            }else{
                skillWheelOpen=false;skillWheelIdx=-1;skillWheelVec=Vector2.zero;pendingWheelCast=0;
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
            ShowBikes(dt);ShowPlayers(dt);UpdateChalkArc();UpdateMinimapCam();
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
                }else if(nearest==11){
                    if(r.Level[1]>0&&r.Level[3]>0){
                        if(p.bioCd>0f)p.prompt="生物实验室 · 实验冷却中 ("+Mathf.CeilToInt(p.bioCd)+"s)";
                        else{
                            p.prompt="[E] 生物实验室 · 完成实验领取十万美金（自晕10秒）";
                            if(use){
                                bool full=r.Level[1]>=2&&r.Level[3]>=2;
                                int cashGain=full?1000:500,tokGain=full?15:8;
                                p.cash+=cashGain;r.Tokens+=tokGain;p.selfStun=10f;p.bioCd=90f;p.Park(Map);
                                p.Tell("十万美金实验完成 · 余额 +"+cashGain+"  Token +"+tokGain+"  自身眩晕 10 秒！",5f);
                                OnSkillCast(p,1);
                            }
                        }
                    }else p.prompt="生物实验室 · 需修完【生物学】与【英语】后按 E 做实验";
                }
            }
            if(p.selfStun>0f)return;
            if(cmd.Has(Command.Cast)&&r.Level[0]>0){
                if(p.math<=0){
                    p.math=Mathf.Max(20f,45f-r.Boost*6f);
                    CastMathStun(p,r.Level[0],false);
                }else p.Tell("眩晕瘫坐 冷却中 ("+Mathf.CeilToInt(p.math)+"s)",1.5f);
            }
            if(cmd.Has(Command.SkillEdu)&&r.Level[2]>0){
                if(p.copiedSkill==0){p.copiedSkill=-1;CastMathStun(p,r.Level[2],true);}
                else if(p.copiedSkill==4){p.copiedSkill=-1;CastAiUpgrade(p,true);}
                else if(p.copiedSkill==5){
                    p.copiedSkill=-1;
                    float fDur=14f+r.Boost*6f;p.forecast=Mathf.Max(p.forecast,fDur);
                    p.Tell("言传身教·复制 夜观天象 · 已观测下波怪潮！",4f);
                }else p.Tell("言传身教 · 目睹他人施放技能后长按 J 轮盘选【言传身教】复制一次（自己施法时附近队友亦可习得）",3.5f);
            }
            if(cmd.Has(Command.SkillAI)&&r.Level[4]>0&&p.aiCd<=0){
                p.aiCd=2.5f;CastAiUpgrade(p,false);
            }
            if(cmd.Has(Command.SkillBio)&&r.Level[1]>0){
                p.Tell("十万美金 · 请前往北侧【生物实验室（生地楼）】按 E 完成实验（需生物学+英语）",3.5f);
            }
            if(cmd.Has(Command.SkillEng)&&r.Level[3]>0){
                p.Tell("最好的 Claude 使用者 · 已解锁 Claude 优惠强化与生物实验室英语资格",3.5f);
            }
            if(cmd.Has(Command.SkillAstro)&&r.Level[5]>0){
                p.Tell("夜观天象 · 夜间露天抬头仰望天空 3 秒即可观测下波怪潮"+(r.Level[5]>=2?"（全队共享来向与抵达时间）":"（弱化版仅本人见来向）"),3.5f);
            }
            if(r.IsNight&&r.Level[5]>0&&p.pitch<-55){
                p.observe+=dt;
                if(p.observe>=3&&p.forecast<=0){
                    float fDur=14f+r.Boost*6f;
                    p.forecast=fDur;p.observe=0;
                    if(r.Level[5]>=2){
                        foreach(var q in players)if(q.team==p.team&&q!=p){
                            q.forecast=Mathf.Max(q.forecast,fDur);
                            q.Tell("队友夜观天象：下一波来自"+WaveFrom(Wave),3.5f);
                        }
                    }
                    OnSkillCast(p,5);
                }
            }else p.observe=0;
        }
        void OnSkillCast(Runner caster,int courseIdx){
            var cr=caster.round;
            // 教育学·言传身教（一）：自己施放技能时，附近队友也可习得
            if(cr.Level[2]>0){
                float teachRange=18f+cr.Boost*6f;
                int grantLvl=cr.Level[2]>=2?2:1;
                foreach(var ally in players){
                    if(ally==caster||ally.team!=caster.team||!ally.Walking)continue;
                    if(Vector3.Distance(caster.pos,ally.pos)<=teachRange&&ally.round.Level[courseIdx]<grantLvl){
                        ally.round.Level[courseIdx]=grantLvl;
                        if(courseIdx==4&&ally.round.Tokens<5)ally.round.Tokens+=5;
                        ally.Tell("受到队友言传身教 · 习得【"+Round.Names[courseIdx]+"】！",3.5f);
                    }
                }
            }
            // 教育学·言传身教（二）：目睹他人施放技能后，可复制使用一次（长按 J 技能轮盘）
            if(courseIdx==0||courseIdx==4||courseIdx==5){
                foreach(var other in players){
                    if(other==caster||!other.Walking||other.round.Level[2]<=0)continue;
                    float watchRange=24f+other.round.Boost*6f;
                    if(Vector3.Distance(caster.pos,other.pos)<=watchRange&&Map.Clear(caster.pos,other.pos)){
                        other.copiedSkill=courseIdx;
                        other.Tell("言传身教 · 目睹并复制【"+Round.Skills[courseIdx]+"】，长按 J 轮盘选言传身教施放",3.5f);
                    }
                }
            }
        }
        void CastMathStun(Runner p,int lvl,bool isCopy){
            var r=p.round;
            float dur=(lvl>=2?15f:5f)+r.Boost*4f;
            float range=16f+r.Boost*4f;
            float pvpStun=(lvl>=2?6f:3f)+r.Boost*1.5f;
            foreach(var a in crowd)if(!a.student&&Vector3.Distance(p.pos,a.pos)<range){
                a.frozenUntil=time+dur;a.rooted=false;
            }
            foreach(var target in players)if(target.team!=p.team&&target.Walking&&target.grace<=0&&Vector3.Distance(p.pos,target.pos)<range){
                target.selfStun=Mathf.Max(target.selfStun,pvpStun);target.Park(Map);
                target.Tell("被 AI 数学进展震慑 · 眩晕瘫坐 "+Mathf.CeilToInt(pvpStun)+" 秒",3f);
            }
            p.Tell((isCopy?"言传身教·复制 ":"")+"眩晕瘫坐 · 播放 AI 数学进展，周围目标瘫坐 "+(int)dur+" 秒",3.5f);
            if(!isCopy)OnSkillCast(p,0);
        }
        void CastAiUpgrade(Runner p,bool isCopy){
            var r=p.round;
            bool hasClaude=r.Level[3]>0;
            if(r.Boost>=3){p.Tell((hasClaude?"Claude · AI 强化":"AI 系统强化")+"已达最高 Lv.3",2.5f);return;}
            int cost=hasClaude?3:5;
            if(!isCopy&&r.Tokens<cost){
                p.Tell((hasClaude?"Claude 强化":"AI 系统强化")+"需 "+cost+" Token（当前 "+r.Tokens+"）",2.5f);return;
            }
            if(!isCopy)r.Tokens-=cost;
            r.Boost++;
            p.Tell((isCopy?"言传身教·复制 ":"")+(hasClaude?"Claude · AI 强化":"AI 系统强化")+" Lv."+r.Boost+" · 技能范围与时长永久提升（余 "+r.Tokens+" Token）",4f);
            if(!isCopy)OnSkillCast(p,4);
        }
        bool skillWheelOpen;
        int skillWheelIdx=-1,pendingWheelCast;
        Vector2 skillWheelVec;
        void CommitSkillWheel(int idx){
            if(idx<0||idx>=6)return;
            if(Match.Level[idx]>0)pendingWheelCast=Command.SkillFlag(idx);
            else me.Tell("尚未学习【"+Round.Names[idx]+"】，请前往教学楼听课或图书馆自学",3f);
        }
        void UpdateSkillWheel(){
            bool holdJ=Input.GetKey(KeyCode.J);
            if(Input.GetKeyDown(KeyCode.J)){
                skillWheelOpen=true;
                skillWheelIdx=-1;
                skillWheelVec=Vector2.zero;
            }
            if(!skillWheelOpen)return;
            if(!holdJ){
                if(skillWheelIdx>=0)CommitSkillWheel(skillWheelIdx);
                skillWheelOpen=false;skillWheelIdx=-1;skillWheelVec=Vector2.zero;
                return;
            }
            float scroll=Input.mouseScrollDelta.y;
            if(Mathf.Abs(scroll)>0.01f){
                int step=scroll>0f?-1:1;
                if(skillWheelIdx<0){
                    skillWheelIdx=0;
                    for(int si=0;si<6;si++)if(Match.Level[si]>0){skillWheelIdx=si;break;}
                }else{
                    skillWheelIdx=(skillWheelIdx+step+6)%6;
                }
                float rad=(skillWheelIdx*60f-90f)*Mathf.Deg2Rad;
                skillWheelVec=new Vector2(Mathf.Cos(rad),Mathf.Sin(rad))*96f;
            }else{
                Vector2 delta=new Vector2(Input.GetAxisRaw("Mouse X"),-Input.GetAxisRaw("Mouse Y"))*16f;
                if(delta.sqrMagnitude>0.0004f){
                    skillWheelVec=Vector2.ClampMagnitude(skillWheelVec+delta,132f);
                    if(skillWheelVec.magnitude>=28f){
                        float deg=Mathf.Atan2(skillWheelVec.y,skillWheelVec.x)*Mathf.Rad2Deg+90f;
                        if(deg<0f)deg+=360f;
                        skillWheelIdx=Mathf.FloorToInt(((deg+30f)%360f)/60f)%6;
                    }else{
                        skillWheelIdx=-1;
                    }
                }
            }
            if(Input.GetMouseButtonDown(1)){skillWheelIdx=-1;skillWheelVec=Vector2.zero;}
            if(Input.GetMouseButtonDown(0)&&skillWheelIdx>=0){
                CommitSkillWheel(skillWheelIdx);
                skillWheelOpen=false;skillWheelIdx=-1;skillWheelVec=Vector2.zero;
            }
        }
    }
}
