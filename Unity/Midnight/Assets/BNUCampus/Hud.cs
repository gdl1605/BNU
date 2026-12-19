using UnityEngine;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        Font font;
        GUIStyle text,btnStyle,primaryBtnStyle,fieldStyle;
        static readonly Color Ink=new Color(.032f,.072f,.115f,.88f),InkDeep=new Color(.02f,.048f,.082f,.95f),
            BorderCol=new Color(1,1,1,.14f),Fog=new Color(.73f,.82f,.87f),
            Mint=new Color(.36f,.96f,.80f),Gold=new Color(1,.81f,.40f),Danger=new Color(1,.38f,.30f),White=Color.white;
        static readonly string[] ShortLabels={"教二","教四","教八","教十","前主楼","东门","图书馆","教三","杏坛","学八","总务"};
        float width;

        void EnsureStyles(){
            if(text==null)text=new GUIStyle(GUI.skin.label){font=font,clipping=TextClipping.Clip,padding=new RectOffset()};
            if(btnStyle==null)btnStyle=new GUIStyle(GUI.skin.button){font=font,fontSize=16};
            if(primaryBtnStyle==null){
                primaryBtnStyle=new GUIStyle(GUI.skin.button){font=font,fontSize=20,fontStyle=FontStyle.Bold};
                primaryBtnStyle.normal.textColor=InkDeep;
                primaryBtnStyle.hover.textColor=InkDeep;
                primaryBtnStyle.active.textColor=InkDeep;
            }
            if(fieldStyle==null)fieldStyle=new GUIStyle(GUI.skin.textField){font=font,fontSize=18,alignment=TextAnchor.MiddleLeft};
        }
        void Box(float x,float y,float w,float h,Color c){
            GUI.color=c;GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture);GUI.color=White;
        }
        void Card(float x,float y,float w,float h,Color accent){
            Box(x,y,w,h,Ink);
            Box(x,y,w,1,BorderCol);Box(x,y+h-1,w,1,BorderCol);Box(x,y,1,h,BorderCol);Box(x+w-1,y,1,h,BorderCol);
            Box(x,y,w,3,accent);
        }
        void SideCard(float x,float y,float w,float h,Color accent){
            Box(x,y,w,h,Ink);
            Box(x,y,w,1,BorderCol);Box(x,y+h-1,w,1,BorderCol);Box(x+w-1,y,1,h,BorderCol);
            Box(x,y,3,h,accent);
        }
        void Label(float x,float y,float w,string s,int size,Color c,bool center=false){
            text.normal.textColor=c;text.fontSize=size;
            text.alignment=center?TextAnchor.MiddleCenter:TextAnchor.MiddleLeft;
            GUI.Label(new Rect(x,y,w,size+10),s,text);
        }
        void Center(float y,string s,int size,Color c)=>Label(0,y,width,s,size,c,true);
        void Pin(Vector3 p,string desc,Color tint,float w=132){
            var v=Map.View.WorldToViewportPoint(p);
            if(v.z<=0 || v.x<.03f||v.x>.97f||v.y<.08f||v.y>.90f)return;
            float x=width*v.x,y=(1-v.y)*720;
            Box(x-w/2,y,w,23,new Color(.025f,.06f,.10f,.82f));
            Box(x-w/2,y,w,1,new Color(tint.r,tint.g,tint.b,.55f));
            Box(x-2,y+23,4,5,tint);
            Label(x-w/2,y-1,w,desc,13,tint,true);
        }
        void DrawLoadingScreen(){
            float h=Screen.height*width/Screen.width;
            Box(0,0,width,h,new Color(.018f,.045f,.078f,1));
            float px=(width-560)/2f,py=185;
            Card(px,py,560,310,Mint);
            Label(px+36,py+28,488,"B N U    /    海 淀 校 园",15,Mint);
            Label(px+36,py+66,488,"午夜之前",46,White);
            Label(px+36,py+144,488,loadStatus,18,Gold);
            Box(px+36,py+190,488,10,new Color(.14f,.24f,.30f,1));
            Box(px+36,py+190,488*Mathf.Clamp01(loadProgress),10,Mint);
            Label(px+36,py+212,488,Mathf.RoundToInt(loadProgress*100)+"%  ·  首次加载校园外景模型",15,Fog);
            if(!string.IsNullOrEmpty(campusError)){
                Label(px+36,py+242,488,campusError,14,Danger);
                if(GUI.Button(new Rect(px+36,py+268,180,34),"重试加载",btnStyle))RetryLoadCampus();
            }
        }
        void DrawMinimap(){
            const float ms=188f,scale=1.22f;
            float mx=width-ms-20f,my=720f-ms-20f;
            Card(mx-4,my-26,ms+8,ms+30,Match.IsNight?Gold:Mint);
            // Header bar with compass & nearest landmark
            int nearIdx=0;float bestD=1e9f;
            for(int i=0;i<Doors.Length;i++){float d=(Position-Doors[i]).sqrMagnitude;if(d<bestD){bestD=d;nearIdx=i;}}
            Label(mx+4,my-24,132,Labels[nearIdx],13,White);
            Label(mx+ms-46,my-24,42,"N ↑",13,Mint,true);

            // Clipped radar viewport centered on player
            GUI.BeginGroup(new Rect(mx,my,ms,ms));
            Box(0,0,ms,ms,new Color(.045f,.105f,.15f,.94f));
            // Subtle tactical radar grid
            Color grid=new Color(1,1,1,.05f);
            Box(ms/2,0,1,ms,grid);Box(0,ms/2,ms,1,grid);
            Box(ms/4,0,1,ms,grid);Box(ms*3/4,0,1,ms,grid);
            Box(0,ms/4,ms,1,grid);Box(0,ms*3/4,ms,1,grid);

            float cx=ms*0.5f,cy=ms*0.5f;
            float px=Position.x,pz=Position.z;
            // Building footprints
            Color bldg=new Color(.24f,.38f,.44f,.92f);
            foreach(var r in Map.Walls){
                float x1=cx+(r.xMin-px)*scale,x2=cx+(r.xMax-px)*scale;
                float y1=cy-(r.yMax-pz)*scale,y2=cy-(r.yMin-pz)*scale;
                if(x2<0||x1>ms||y2<0||y1>ms)continue;
                Box(x1,y1,Mathf.Max(2,x2-x1),Mathf.Max(2,y2-y1),bldg);
            }
            // Doors & key landmarks
            for(int i=0;i<Doors.Length;i++){
                float dx=cx+(Doors[i].x-px)*scale;
                float dy=cy-(Doors[i].z-pz)*scale;
                bool east=i==5;
                if(dx<-8||dx>ms+8||dy<-8||dy>ms+8){
                    // Keep East Gate edge beacon visible at night
                    if(east&&Match.IsNight){
                        Vector2 dir=new Vector2(Doors[i].x-px,-(Doors[i].z-pz)).normalized;
                        float ex=Mathf.Clamp(cx+dir.x*(ms*0.44f),8,ms-8);
                        float ey=Mathf.Clamp(cy+dir.y*(ms*0.44f),8,ms-8);
                        Box(ex-4,ey-4,8,8,Gold);
                    }
                    continue;
                }
                Color dc=east?Gold:Mint;
                Box(dx-3,dy-3,6,6,dc);
                Label(dx-24,dy-17,48,ShortLabels[i],11,east?Gold:Fog,true);
            }
            // Nearby NPC blips (guards/monsters/students within radar radius)
            foreach(var a in crowd){
                float dx=cx+(a.pos.x-px)*scale;
                float dy=cy-(a.pos.z-pz)*scale;
                if(dx<2||dx>ms-2||dy<2||dy>ms-2)continue;
                Color nc=a.student?new Color(.35f,.85f,.95f,.55f):a.monster?new Color(.95f,.45f,.18f,.92f):a.warden?new Color(.82f,.42f,.98f,.9f):Danger;
                Box(dx-2,dy-2,4,4,nc);
            }
            // Multiplayer teammates
            foreach(var q in players){
                if(q==me||!q.Walking||q.team!=me.team)continue;
                float dx=cx+(q.pos.x-px)*scale,dy=cy-(q.pos.z-pz)*scale;
                if(dx<2||dx>ms-2||dy<2||dy>ms-2)continue;
                Box(dx-3,dy-3,6,6,Mint);
            }
            // Player center marker + facing heading tick
            float rad=me.yaw*Mathf.Deg2Rad;
            Box(cx+Mathf.Sin(rad)*10-2,cy-Mathf.Cos(rad)*10-2,4,4,Gold);
            Box(cx-4,cy-4,8,8,White);
            Box(cx-2.5f,cy-2.5f,5,5,Danger);
            GUI.EndGroup();
        }
        void OnGUI(){
            float k=Mathf.Min(Screen.height/720f,Screen.width/1080f);
            if(k<=0)return;
            width=Screen.width/k;
            GUI.matrix=Matrix4x4.Scale(new Vector3(k,k,1));
            EnsureStyles();
            if(!campusReady){DrawLoadingScreen();return;}
            if(Match==null)return;
            float flash=me.flash,hp=me.health,stamina=me.energy,toastTime=me.timeLeft,study=me.study,mathCD=me.math,observe=me.observe,forecast=me.forecast;
            string toast=me.toast,prompt=me.prompt;
            if(menu||paused||Match.Finished){
                if(!menu)Box(0,0,width,Screen.height/k,new Color(.01f,.03f,.06f,.42f));
                Card(52,70,510,578,Mint);
                Label(90,102,430,"B N U    /    海 淀 校 园      +      01",15,Mint);
                string title=menu?"午夜之前":paused?"暂停":Match.State==Mode.Escaped?"已从东门撤离":Match.State==Mode.LockedOut?"午夜封校":me.rescuable&&Connected?"等待队友救援":"阵亡";
                Label(86,144,464,title,48,White);
                Label(90,224,440,Match.Finished?"离场时间    "+Round.Clock(Match.Minute)+"    /    夜间波次    "+Wave:"学习技能，避开追捕。21:30 后从东门撤离。",17,Gold);
                string[] lines={"WASD  行走     Shift  冲刺     鼠标  环顾","E  交互、听课、撤离       Tab  按住看课表与技能","Q  数学分析      R  图书馆换书      Esc  暂停","右下角实时小地图，躲开红点追捕者。"};
                for(int i=0;i<lines.Length;i++)Label(90,278+36*i,440,lines[i],16,Fog);

                // Live mouse sensitivity slider
                Label(90,428,220,"鼠标视角灵敏度  "+mouseSens.ToString("0.00"),15,Mint);
                mouseSens=GUI.HorizontalSlider(new Rect(280,434,230,20),mouseSens,0.35f,2.4f);

                if(menu){
                    GUI.enabled=!joining&&!IsRemoteClient;
                    var prevBg=GUI.backgroundColor;GUI.backgroundColor=Mint;
                    if(GUI.Button(new Rect(90,485,421,54),"点击或按 Enter   单人进入校园",primaryBtnStyle))EnterSinglePlayer();
                    GUI.backgroundColor=prevBg;GUI.enabled=true;
                    RoomPanel();
                }else if(paused){
                    var prevBg=GUI.backgroundColor;GUI.backgroundColor=Mint;
                    if(GUI.Button(new Rect(90,468,421,48),"点击或按 Enter   继续探索",primaryBtnStyle)){paused=false;Lock();}
                    GUI.backgroundColor=prevBg;
                    if(OnlineConnected){
                        if(GUI.Button(new Rect(90,524,205,40),"复制邀请链接 (F9)",btnStyle))CopyCurrentShareUrl();
                        if(GUI.Button(new Rect(306,524,205,40),"离开房间 (F10)",btnStyle))BackToMenu("已退出联机");
                    }else if(Connected){
                        if(GUI.Button(new Rect(90,524,421,40),"离开联机 (F10)",btnStyle))BackToMenu("已退出联机");
                    }
                }else if(Match.Finished){
                    if(Connected){
                        if(OnlineConnected && GUI.Button(new Rect(90,468,421,42),"复制邀请链接 (F9)",btnStyle))CopyCurrentShareUrl();
                        if(GUI.Button(new Rect(90,518,421,48),"离开联机 (F10)",btnStyle))BackToMenu("已退出联机");
                    }else{
                        var prevBg=GUI.backgroundColor;GUI.backgroundColor=Mint;
                        if(GUI.Button(new Rect(90,493,421,54),"点击或按 Enter   返回菜单",primaryBtnStyle)){Restart();menu=true;Release();}
                        GUI.backgroundColor=prevBg;
                    }
                }

                string footer=OnlineConnected?"公网房间 "+activeRoomCode+"  /  F9 复制链接  F10 退出":Connected?"局域网联机中  /  F10 退出，房主退出会结束房间":"40 分钟    /    校园外景  Xiang-Sanshan";
                Label(90,576,440,footer,14,Fog);
#if UNITY_EDITOR
                Label(90,602,440,"单机  F4 杏坛路   F5 教三楼   F6 课   F7 夜   F8 东门",14,Gold);
#endif
                if(toastTime>0 && !menu){Card(width/2-240,18,480,36,Gold);Center(22,toast,15,Gold);}
                if(!Map.AllChunksLoaded) Label(width-260,684,240,$"外围建筑加载中 {Map.LoadedChunks}/{Map.TotalChunks}",13,Fog);
                return;
            }
            if(Event.current.type!=EventType.Repaint)return;
            if(Match.State!=Mode.Walk){
                Box(0,0,width,78,InkDeep);Box(0,556,width,164,InkDeep);
                Center(18,Match.Reason+"     /     "+Round.Clock(Match.Minute),21,White);
                string s=Match.Room<0?"前主楼  ·  训话":Round.Rooms[Match.Room]+"  /  "+Round.Names[(int)Match.Subject];
                Center(240,s,38,White);
                Center(305,Match.State==Mode.Lesson?"课程结束后习得    "+Round.Skills[(int)Match.Subject]:"本次不授予技能",19,Gold);
                Center(582,"剩余 "+Mathf.CeilToInt(Match.Remaining)+" 秒     ·     结束后自动离场",21,White);
                Box(width/2-230,644,460,6,new Color(1,1,1,.18f));Box(width/2-230,644,460*(1-Match.Remaining/Match.Length),6,Mint);
                return;
            }
            if(showMap){DrawSchedule();return;}
            DrawKit();
            if(flash>0)Box(0,0,width,720,new Color(.9f,0,0,flash*.55f));
            for(int i=0;i<Doors.Length;i++){
                float d=Vector3.Distance(Position,Doors[i]);
                if(i==5&&!Match.IsNight&&d>90)continue;
                if(i!=5 && d>140)continue;
                string title=Labels[i];
                if(i<4&&Match.Slot>=0&&d<30)title=Round.Names[(int)Match.Schedule[Match.Slot,i]];
                Pin(Doors[i]+Vector3.up*3.3f,title+"  "+Mathf.RoundToInt(d)+"m",i==5?Gold:Mint);
            }
            foreach(var a in crowd)
                if(!a.monster && (a.pos-Position).sqrMagnitude<400 && Map.Clear(a.pos,Position))
                    Pin(a.pos+Vector3.up*2.2f,a.frozenUntil>time?(a.rooted?"定身":"眩晕"):a.Title,a.student?Mint:Danger,72);
            foreach(var g in loot)if(Vector3.Distance(Position,g.pos)<14)Pin(g.pos+Vector3.up*1.3f,Gear[(int)g.kind],Gold,78);

            // Clean subtle tactical crosshair
            Box(width/2-6,359,4,2,new Color(1,1,1,.75f));
            Box(width/2+2,359,4,2,new Color(1,1,1,.75f));
            Box(width/2-1,354,2,4,new Color(1,1,1,.75f));
            Box(width/2-1,362,2,4,new Color(1,1,1,.75f));

            // Top-left compact clock & phase card
            SideCard(20,18,274,74,Match.IsNight?Gold:Mint);
            Label(34,21,115,Round.Clock(Match.Minute),30,White);
            Label(144,28,142,Match.IsNight?"夜间 · 第 "+Wave+" 波":Match.Slot<0?"课间休息":"第 "+(Match.Slot+1)+" 节课",16,Match.IsNight?Gold:Mint);
            Label(35,62,252,Match.IsNight?"前往东门 · 午夜前按 E 撤离":"21:30 开放撤离 · 24:00 封校",13,Fog);

            // Top-right schedule hint card (Tab no longer opens map!)
            SideCard(width-244,18,224,58,Mint);
            Label(width-230,23,204,"Tab  课表与技能",16,Mint);
            Label(width-230,49,204,Match.Admin?"已解锁全校课表":"前主楼可解锁全校课表",13,Fog);

            if(toastTime>0){Card(width/2-220,70,440,34,Gold);Center(73,toast,15,Gold);}
            if(prompt!=""){Card(width/2-200,544,400,44,Mint);Center(551,prompt,18,Mint);}
            if(study>0){
                Box(width/2-200,590,400,6,InkDeep);
                Box(width/2-200,590,400*study/StudyDuration,6,Gold);
            }

            // Bottom-left vitals card (HP + Stamina with exhaustion indicator)
            SideCard(20,606,246,94,me.exhausted?Danger:Mint);
            Label(34,613,110,"生命  "+Mathf.CeilToInt(hp),15,hp<35?Danger:White);
            Label(138,613,122,me.exhausted?"体力耗尽":"体力  "+(int)stamina,15,me.exhausted?Danger:White);
            Box(34,644,216,7,new Color(1,1,1,.14f));Box(34,644,2.16f*hp,7,hp<35?Danger:Mint);
            Box(34,663,216,7,new Color(1,1,1,.14f));Box(34,663,2.16f*stamina,7,me.exhausted?Danger:Gold);
            string subVitals=Connected?"余额 "+me.cash+" · 学生卡 "+(IsRemoteClient?me.cardCount:me.cards.Count):(Match.Level[0]>0?(mathCD>0?"数学分析冷却 "+Mathf.CeilToInt(mathCD)+"s":"Q 释放眩晕瘫坐"):"Shift 冲刺 · E 交互");
            Label(34,676,220,subVitals,12,Fog);

            // Always-on bottom-right minimap!
            DrawMinimap();
            if(!Map.AllChunksLoaded) Label(width-214,478,196,$"外围建筑 {Map.LoadedChunks}/{Map.TotalChunks}",12,Fog);

            if(Match.Level[5]>0&&Match.IsNight){
                string side=WaveFrom(Wave);
                string msg=observe>0?"观测中  "+Mathf.CeilToInt(3-observe)+" s":"露天仰望夜空 3 秒";
                if(forecast>0){
                    int eta=480+(int)((nextWave+(Wave%2==0?36:57))/2.5);
                    msg=nextWave>=Round.Duration?"已是最后一波":"下一波来自"+side+(Match.Level[5]>1?(eta>=1440?"  ·  预计封校后抵达":"  ·  预计 "+Round.Clock(eta)+" 抵达东门"):"");
                }
                Center(492,msg,18,Gold);
            }
        }
        // Tab key now displays ONLY the clean schedule & skills panel (map lives in bottom-right minimap)
        void DrawSchedule(){
            float pw=600,ph=572;
            float x=(width-pw)/2f,y=74;
            Box(0,0,width,Screen.height*width/Screen.width,new Color(.014f,.038f,.068f,.78f));
            Card(x,y,pw,ph,Mint);
            Label(x+28,y+22,380,"海淀校园课表与技能  ·  "+Round.Clock(Match.Minute),23,White);
            Label(x+pw-158,y+28,136,"松开 Tab 返回",15,Fog);

            Label(x+28,y+68,544,Match.Admin?"教务处  /  全校课表（已解锁）":"个人所获课表  /  拾取金色纸张或前往前主楼解锁全校",16,Mint);
            for(int i=0;i<4;i++)Label(x+146+i*107,y+104,104,Round.Rooms[i],16,White,true);
            for(int s=0;s<Round.Starts.Length;s++){
                float ry=y+136+s*38;
                Box(x+28,ry,544,34,s==Match.Slot?new Color(.13f,.32f,.35f,.95f):new Color(.06f,.12f,.18f,.9f));
                Label(x+38,ry+4,112,Round.Clock(Round.Starts[s])+"–"+Round.Clock(Round.Starts[s]+90),14,White);
                for(int i=0;i<4;i++){
                    Course c=Match.Schedule[s,i];
                    bool known=Match.Admin||Match.Papers.Contains(i)||Match.Identity[s]==i;
                    Label(x+146+i*107,ry+4,104,known?Round.Names[(int)c]+(i==Match.Identity[s]?" *":""):"—",14,known&&Round.Strong(c)?Gold:Fog,true);
                }
            }
            Label(x+28,y+372,544,"* 你的身份课表   /   金色课程附近班委巡逻更多",14,Gold);
            Label(x+28,y+410,544,"本局已学技能   ·   AI Token  "+Match.Tokens,17,Mint);
            for(int i=0;i<6;i++){
                int l=Match.Level[i];
                Label(x+28+i%2*276,y+446+34*(i/2),268,(l==0?"○  ":"●  ")+Round.Skills[i]+(l==1?" · 自学":""),16,l>0?White:Fog);
            }
            Label(x+28,y+542,544,"主动听课 10 秒不可中途离开；被抓强制听课不获得技能。",13,Fog);
        }
    }
}
