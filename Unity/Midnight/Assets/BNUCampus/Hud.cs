using UnityEngine;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        Font font;
        GUIStyle text,btnStyle,primaryBtnStyle,fieldStyle;
        // Authentic PUBG Tactical Palette: matte charcoal, off-white, signature PUBG amber (#F2AA0D), tactical red
        static readonly Color Ink=new Color(.05f,.10f,.19f,.88f),InkDeep=new Color(.032f,.065f,.14f,.94f),
            InkSoft=new Color(.03f,.07f,.14f,.76f),BorderCol=new Color(1,1,1,.16f),
            Fog=new Color(.69f,.71f,.74f),Mint=new Color(.95f,.67f,.05f), // Mint aliased to PUBG Amber for shared accents
            PubgTeal=new Color(.24f,.84f,.72f),Gold=new Color(1f,.75f,.42f),
            Danger=new Color(.90f,.24f,.20f),White=new Color(.95f,.95f,.94f),ZoneBlue=new Color(.24f,.64f,.96f);
        static readonly string[] ShortLabels={"教二","教四","教八","教十","前主楼","东门","图书馆","教三","杏坛","学八","总务"};
        float width;

        void EnsureStyles(){
            if(text==null)text=new GUIStyle(GUI.skin.label){font=font,clipping=TextClipping.Clip,padding=new RectOffset()};
            if(btnStyle==null)btnStyle=new GUIStyle(GUI.skin.button){font=font,fontSize=15};
            if(primaryBtnStyle==null){
                primaryBtnStyle=new GUIStyle(GUI.skin.button){font=font,fontSize=19,fontStyle=FontStyle.Bold};
                primaryBtnStyle.normal.textColor=InkDeep;
                primaryBtnStyle.hover.textColor=InkDeep;
                primaryBtnStyle.active.textColor=InkDeep;
            }
            if(fieldStyle==null)fieldStyle=new GUIStyle(GUI.skin.textField){font=font,fontSize=17,alignment=TextAnchor.MiddleLeft};
        }
        void Box(float x,float y,float w,float h,Color c){
            GUI.color=c;GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture);GUI.color=Color.white;
        }
        void Frame(float x,float y,float w,float h,Color c){
            Box(x,y,w,1,c);Box(x,y+h-1,w,1,c);Box(x,y,1,h,c);Box(x+w-1,y,1,h,c);
        }
        void Card(float x,float y,float w,float h,Color accent){
            Box(x,y,w,h,Ink);
            Frame(x,y,w,h,BorderCol);
            Box(x,y,w,3,accent);
        }
        void SideCard(float x,float y,float w,float h,Color accent){
            Box(x,y,w,h,InkSoft);
            Frame(x,y,w,h,BorderCol);
            Box(x,y,3,h,accent);
        }
        void Label(float x,float y,float w,string s,int size,Color c,bool center=false){
            text.normal.textColor=c;text.fontSize=size;
            text.alignment=center?TextAnchor.MiddleCenter:TextAnchor.MiddleLeft;
            GUI.Label(new Rect(x,y,w,size+10),s,text);
        }
        void ShadowLabel(float x,float y,float w,string s,int size,Color c,bool center=false){
            text.fontSize=size;
            text.alignment=center?TextAnchor.MiddleCenter:TextAnchor.MiddleLeft;
            text.normal.textColor=new Color(0,0,0,.78f);
            GUI.Label(new Rect(x+1,y+1,w,size+10),s,text);
            text.normal.textColor=c;
            GUI.Label(new Rect(x,y,w,size+10),s,text);
        }
        void RightLabel(float x,float y,float w,string s,int size,Color c){
            text.fontSize=size;text.alignment=TextAnchor.MiddleRight;
            text.normal.textColor=new Color(0,0,0,.75f);
            GUI.Label(new Rect(x+1,y+1,w,size+10),s,text);
            text.normal.textColor=c;
            GUI.Label(new Rect(x,y,w,size+10),s,text);
        }
        void Center(float y,string s,int size,Color c)=>ShadowLabel(0,y,width,s,size,c,true);
        void Pin(Vector3 p,string desc,Color tint,float w=128){
            var v=Map.View.WorldToViewportPoint(p);
            if(v.z<=0 || v.x<.03f||v.x>.97f||v.y<.08f||v.y>.90f)return;
            float x=width*v.x,y=(1-v.y)*720;
            if(y<76||y>604||(x+w/2>width-237&&y>325)||(Connected&&x-w/2<202&&y>473))return;
            Box(x-w/2,y,w,21,new Color(.05f,.055f,.065f,.76f));
            Box(x-w/2,y,3,21,tint);
            Box(x-2,y+21,4,4,tint);
            Label(x-w/2+4,y-2,w-4,desc,12,White,true);
        }
        void DrawLoadingScreen(){
            float h=Screen.height*width/Screen.width;
            Evening(h);TitleBlock(width*.06f,h*.19f);
            float px=width*.06f,py=h*.75f-144;
            Label(px,py+136,492,loadStatus,17,White);
            Box(px,py+182,420,4,Ocean);
            Box(px,py+182,420*Mathf.Clamp01(loadProgress),4,Coral);
            Label(px,py+202,492,Mathf.RoundToInt(loadProgress*100)+"%   /   BNU   HAIDIAN",14,Paper);
            if(!string.IsNullOrEmpty(campusError)){
                Label(px+34,py+234,492,campusError,13,Danger);
                if(GUI.Button(new Rect(px+34,py+258,180,32),"重试加载",btnStyle))RetryLoadCampus();
            }
        }
        // Signature PUBG Top-Center Sliding Degree Compass
        void DrawCompass(){
            const float cw=400f,ch=36f,span=136f;
            float cx=width*0.5f,x0=cx-cw*0.5f,y0=12f;
            Box(x0,y0,cw,ch,new Color(.04f,.045f,.055f,.36f));
            Box(x0,y0+ch-1,cw,1,new Color(1,1,1,.14f));

            float yaw=((me.yaw%360f)+360f)%360f;
            GUI.BeginGroup(new Rect(x0,y0,cw,ch));
            float halfW=cw*0.5f;
            int baseDeg=Mathf.FloorToInt(yaw/15f)*15;
            for(int k=-6;k<=6;k++){
                int deg=((baseDeg+k*15)%360+360)%360;
                float diff=Mathf.DeltaAngle(yaw,deg);
                if(Mathf.Abs(diff)>span*0.5f)continue;
                float tx=halfW+(diff/(span*0.5f))*halfW;
                bool card=deg%90==0,inter=deg%45==0;
                Box(tx-0.5f,card?22:26,1,card?13:8,new Color(1,1,1,card?.88f:.45f));
                string lbl=deg==0?"N":deg==45?"NE":deg==90?"E":deg==135?"SE":deg==180?"S":deg==225?"SW":deg==270?"W":deg==315?"NW":deg.ToString();
                Color col=deg==0?Gold:(card?White:inter?new Color(.88f,.89f,.90f):Fog);
                ShadowLabel(tx-18,card?3:5,36,lbl,card?14:(inter?12:11),col,true);
            }
            // Plot East Gate amber marker on compass strip
            Vector3 toEast=Doors[5]-Position;
            if(Match.IsNight || toEast.sqrMagnitude<180f*180f){
                float eDeg=Mathf.Atan2(toEast.x,toEast.z)*Mathf.Rad2Deg;
                float ed=Mathf.DeltaAngle(yaw,eDeg);
                if(Mathf.Abs(ed)<=span*0.49f){
                    float ex=halfW+(ed/(span*0.5f))*halfW;
                    Box(ex-4,25,8,8,Gold);
                }
            }
            GUI.EndGroup();

            // Center PUBG amber downward pointer + crisp heading degree
            Box(cx-5,y0-2,10,3,Gold);
            Box(cx-2,y0+1,4,4,Gold);
            Box(cx-24,y0+ch+2,48,18,new Color(.04f,.045f,.055f,.62f));
            ShadowLabel(cx-24,y0+ch,48,Mathf.RoundToInt(yaw).ToString(),12,Gold,true);
        }
        // Signature PUBG Top-Right Dual Counter Badges ([VALUE] LABEL)
        void DrawTopRightBadges(){
            float rx=width-20f,y=16f;
            int learned=0;for(int i=0;i<6;i++)if(Match.Level[i]>0)learned++;

            // Badge 1 (Rightmost): Clock + Current Phase
            string phaseTxt=Match.IsNight?("夜间 · 第"+Wave+"波"):(Match.Slot<0?"课间休整":"第"+(Match.Slot+1)+"节课");
            float b1ValW=68f,b1LblW=92f,bh=28f;
            float b1x=rx-b1ValW-b1LblW;
            Box(b1x,y,b1ValW,bh,Match.IsNight?Gold:White);
            Label(b1x,y-1,b1ValW,Round.Clock(Match.Minute),16,InkDeep,true);
            Box(b1x+b1ValW,y,b1LblW,bh,new Color(.12f,.13f,.15f,.86f));
            Frame(b1x,y,b1ValW+b1LblW,bh,BorderCol);
            Label(b1x+b1ValW,y-1,b1LblW,phaseTxt,13,Match.IsNight?Gold:White,true);

            // Badge 2 (Left of Badge 1): Skills Learned (or Online Count)
            float b2ValW=48f,b2LblW=54f;
            float b2x=b1x-b2ValW-b2LblW-8f;
            Box(b2x,y,b2ValW,bh,new Color(.88f,.89f,.90f,.95f));
            Label(b2x,y-1,b2ValW,Connected?players.Count.ToString():(learned+"/6"),15,InkDeep,true);
            Box(b2x+b2ValW,y,b2LblW,bh,new Color(.12f,.13f,.15f,.86f));
            Frame(b2x,y,b2ValW+b2LblW,bh,BorderCol);
            Label(b2x+b2ValW,y-1,b2LblW,Connected?"在线":"技能",13,Fog,true);

            // Subtle Tab reminder beneath badges
            RightLabel(width-260,y+32,240,Match.Admin?"[Tab] 全校课表已解锁":"[Tab] 课表与技能",12,Fog);
        }
        // Signature PUBG Bottom-Center Health + Segmented Boost/Stamina Bar + Ammo Readout
        void DrawBottomVitals(float hp,float stamina,float mathCD){
            float x=width*.5f-177,y=632;
            Box(x,y,354,62,InkDeep);
            Box(x,y,4,62,hp<35?Danger:PubgTeal);
            Label(x+16,y+7,73,Mathf.CeilToInt(hp).ToString(),27,hp<35?Danger:Paper);
            Label(x+17,y+40,68,"HP",11,Fog);
            Box(x+83,y+23,251,10,Ocean);
            Box(x+83,y+23,251*Mathf.Clamp01(hp*.01f),10,hp<35?Danger:Paper);
            for(int i=0;i<5;i++){
                Box(x+83+i*51,y+39,47,5,Ocean);
                Box(x+83+i*51,y+39,47*Mathf.Clamp01(stamina/20-i),5,me.exhausted?Danger:me.coffee>0?Gold:PubgTeal);
            }
            string sub=me.stained?"前往教三楼领取咖啡":me.cup?"C  饮用咖啡":me.exhausted?"体力耗尽":me.coffee>0?"咖啡   "+Mathf.CeilToInt(me.coffee)+" s":Match.Level[0]>0?(mathCD<=0?"Q   数学分析":"Q   "+Mathf.CeilToInt(mathCD)+" s"):"Shift  冲刺     E  交互";
            ShadowLabel(x,y-31,354,sub,14,Paper,true);
        }
        void DrawMinimap(){
            const float ms=204f,scale=1.22f;
            float mx=width-ms-20f,my=720f-ms-18f;

            // PUBG Blue-Zone / Phase Countdown Strip directly above minimap
            float zy=my-28f;
            Box(mx,zy,ms,22,new Color(.05f,.055f,.065f,.80f));
            Frame(mx,zy,ms,22,BorderCol);
            float phaseProg=Match.IsNight
                ?Mathf.Clamp01((float)((Match.Minute-1290.0)/150.0))
                :Mathf.Clamp01((float)((Match.Minute-Round.Start)/(double)(Round.Night-Round.Start)));
            Box(mx+3,zy+16,(ms-6),3,new Color(1,1,1,.14f));
            Box(mx+3,zy+16,(ms-6)*phaseProg,3,Match.IsNight?Gold:ZoneBlue);
            int secondsLeft=Mathf.Max(0,Mathf.CeilToInt((float)((Match.IsNight?Round.Duration:Round.NightAt)-Match.Seconds)));
            Label(mx+6,zy-2,124,Match.IsNight?"东门撤离中":"距东门开放",11,Match.IsNight?Gold:White);
            RightLabel(mx+ms-82,zy-2,76,(secondsLeft/60)+":"+(secondsLeft%60).ToString("00"),12,Match.IsNight?Gold:ZoneBlue);

            // Clipped PUBG Satellite Tactical Minimap
            GUI.BeginGroup(new Rect(mx,my,ms,ms));
            Box(0,0,ms,ms,new Color(.009f,.028f,.049f,.94f));
            // PUBG 100m Grid Lines
            Color grid=new Color(1,1,1,.08f);
            for(int g=1;g<=3;g++){
                Box(ms*g/4f,0,1,ms,grid);
                Box(0,ms*g/4f,ms,1,grid);
            }

            float cx=ms*0.5f,cy=ms*0.5f;
            float px=Position.x,pz=Position.z;
            // Building footprints (muted architectural warm concrete)
            Color bldg=new Color(.086f,.148f,.216f,.97f);
            Color bldgEdge=new Color(.18f,.19f,.18f,.95f);
            foreach(var r in Map.Walls){
                float x1=cx+(r.xMin-px)*scale,x2=cx+(r.xMax-px)*scale;
                float y1=cy-(r.yMax-pz)*scale,y2=cy-(r.yMin-pz)*scale;
                if(x2<0||x1>ms||y2<0||y1>ms)continue;
                float rw=Mathf.Max(2,x2-x1),rh=Mathf.Max(2,y2-y1);
                Box(x1,y1,rw,rh,bldg);
                Frame(x1,y1,rw,rh,bldgEdge);
            }
            // Doors & Landmarks
            for(int i=0;i<Doors.Length;i++){
                float dx=cx+(Doors[i].x-px)*scale;
                float dy=cy-(Doors[i].z-pz)*scale;
                bool east=i==5;
                if(dx<-8||dx>ms+8||dy<-8||dy>ms+8){
                    if(east&&Match.IsNight){
                        Vector2 dir=new Vector2(Doors[i].x-px,-(Doors[i].z-pz)).normalized;
                        float ex=Mathf.Clamp(cx+dir.x*(ms*0.44f),9,ms-9);
                        float ey=Mathf.Clamp(cy+dir.y*(ms*0.44f),9,ms-9);
                        Box(ex-5,ey-5,10,10,Gold);
                        Box(ex-2,ey-2,4,4,InkDeep);
                    }
                    continue;
                }
                Color dc=east?Gold:new Color(.82f,.86f,.84f);
                Box(dx-3,dy-3,6,6,dc);
                ShadowLabel(Mathf.Clamp(dx-24,1,ms-49),Mathf.Clamp(dy-17,0,ms-24),48,ShortLabels[i],10,east?Gold:White,true);
            }
            // Nearby NPC blips
            foreach(var a in crowd){
                float dx=cx+(a.pos.x-px)*scale;
                float dy=cy-(a.pos.z-pz)*scale;
                if(dx<2||dx>ms-2||dy<2||dy>ms-2)continue;
                Color nc=a.student?new Color(.62f,.82f,.86f,.48f):a.monster?Gold:a.warden?new Color(.88f,.44f,.96f,.95f):Danger;
                Box(dx-2,dy-2,4,4,nc);
            }
            // Multiplayer teammates (PUBG numbered cyan/amber dots)
            foreach(var q in players){
                if(q==me||!q.Walking||q.team!=me.team)continue;
                float dx=cx+(q.pos.x-px)*scale,dy=cy-(q.pos.z-pz)*scale;
                if(dx<3||dx>ms-3||dy<3||dy>ms-3)continue;
                Box(dx-3.5f,dy-3.5f,7,7,PubgTeal);
            }
            // Player center marker + directional PUBG view-cone ticks
            float rad=me.yaw*Mathf.Deg2Rad;
            for(int step=1;step<=3;step++){
                float d=step*6.5f,spread=step*2.6f;
                float fx=cx+Mathf.Sin(rad)*d,fy=cy-Mathf.Cos(rad)*d;
                Box(fx-spread*0.5f,fy-spread*0.5f,spread,spread,new Color(1,1,1,.24f-step*.05f));
            }
            Box(cx+Mathf.Sin(rad)*11-2,cy-Mathf.Cos(rad)*11-2,4,4,Gold);
            Box(cx-4,cy-4,8,8,White);
            Box(cx-2,cy-2,4,4,InkDeep);

            // Minimap bottom-left nearest landmark pill + top-right N badge
            int nearIdx=0;float bestD=1e9f;
            for(int i=0;i<Doors.Length;i++){float d=(Position-Doors[i]).sqrMagnitude;if(d<bestD){bestD=d;nearIdx=i;}}
            Box(5,ms-21,92,16,new Color(.04f,.045f,.05f,.76f));
            Label(9,ms-23,86,Labels[nearIdx],11,White);
            Box(ms-22,4,18,16,new Color(.04f,.045f,.05f,.72f));
            Label(ms-22,2,18,"N",11,Gold,true);
            GUI.EndGroup();
            Frame(mx,my,ms,ms,new Color(1,1,1,.30f));
        }
        // Signature PUBG Bottom-Left Squad List (Multiplayer) / Status Strip
        void DrawSquadStrip(){
            if(!Connected)return;
            float sx=20f,sy=676f;
            int idx=1;
            foreach(var q in players){
                if(q.team!=me.team)continue;
                sy-=28f;
                Box(sx,sy,176,24,new Color(.05f,.055f,.065f,.72f));
                Color tag=q==me?Gold:PubgTeal;
                Box(sx,sy,20,24,tag);
                Label(sx,sy-2,20,idx.ToString(),12,InkDeep,true);
                Label(sx+26,sy-5,80,"P"+(q.id+1)+(q==me?" (你)":""),12,White);
                Box(sx+26,sy+17,142,4,new Color(1,1,1,.15f));
                Box(sx+26,sy+17,142*Mathf.Clamp01(q.health/100f),4,q.health<35?Danger:White);
                idx++;
            }
            Box(sx,sy-22,176,18,new Color(.05f,.055f,.065f,.68f));
            Label(sx+6,sy-24,166,"余额 "+me.cash+" · 学生卡 "+(IsRemoteClient?me.cardCount:me.cards.Count),11,Gold);
        }
        void OnGUI(){
            float k=Mathf.Min(Screen.height/720f,Screen.width/1080f);
            if(k<=0)return;
            width=Screen.width/k;
            GUI.matrix=Matrix4x4.TRS(new Vector3(0,campusReady&&!menu?(Screen.height-720*k)*.5f:0,0),Quaternion.identity,new Vector3(k,k,1));
            EnsureStyles();
            if(!campusReady){DrawLoadingScreen();return;}
            if(Match==null)return;
            float flash=me.flash,hp=me.health,stamina=me.energy,toastTime=me.timeLeft,study=me.study,mathCD=me.math,observe=me.observe,forecast=me.forecast;
            string toast=me.toast,prompt=me.prompt;
            if(menu){Lobby(Screen.height/k);return;}
            if(paused||Match.Finished){
                if(!menu)Box(0,0,width,Screen.height/k,new Color(.03f,.035f,.042f,.55f));
                Card(48,66,512,586,Gold);
                Label(84,96,440,"BNU  //  海淀校园",14,Gold);
                string title=menu?"午夜之前":paused?"暂时休息":Match.State==Mode.Escaped?"成功撤离":Match.State==Mode.LockedOut?"午夜封校":me.rescuable&&Connected?"等待救援":"阵亡";
                Label(82,134,464,title,48,Match.State==Mode.Escaped?Gold:White);
                string subLine=Match.Finished
                    ?(Match.State==Mode.Escaped?"平安离校  ·  于 "+Round.Clock(Match.Minute)+" 从东门成功撤离":"离场时间  "+Round.Clock(Match.Minute)+"  ·  夜间波次  "+Wave)
                    :"搜集课表、习得技能、躲避追捕。21:30 后自东门撤离。";
                Label(84,214,448,subLine,16,Gold);
                Box(84,248,440,1,BorderCol);
                string[] lines={"WASD  移动     Shift  冲刺     鼠标  环顾","E  交互、听课、撤离       Tab  按住看课表与技能","1 / 2 / 3  切换装备     Q  数学分析     R  换书","C  喝咖啡       左键攻击       右键投书"};
                for(int i=0;i<lines.Length;i++)Label(84,268+34*i,448,lines[i],15,Fog);

                // Live mouse sensitivity slider
                Box(84,414,440,1,BorderCol);
                Label(84,428,220,"鼠标视角灵敏度  "+mouseSens.ToString("0.00"),14,White);
                mouseSens=GUI.HorizontalSlider(new Rect(274,434,250,20),mouseSens,0.35f,2.4f);

                if(paused){
                    var prevBg=GUI.backgroundColor;GUI.backgroundColor=Gold;
                    if(GUI.Button(new Rect(84,468,440,48),"继续游戏 (Enter)",primaryBtnStyle)){paused=false;Lock();}
                    GUI.backgroundColor=prevBg;
                    if(Shareable){
                        if(GUI.Button(new Rect(84,524,214,40),"复制邀请链接 (F9)",btnStyle))CopyCurrentShareUrl();
                        if(GUI.Button(new Rect(310,524,214,40),"离开房间 (F10)",btnStyle))BackToMenu("已退出联机");
                    }else if(Connected){
                        if(GUI.Button(new Rect(84,524,440,40),"离开联机 (F10)",btnStyle))BackToMenu("已退出联机");
                    }
                }else if(Match.Finished){
                    if(Connected){
                        if(OnlineConnected && GUI.Button(new Rect(84,468,440,42),"复制邀请链接 (F9)",btnStyle))CopyCurrentShareUrl();
                        if(GUI.Button(new Rect(84,518,440,48),"离开联机 (F10)",btnStyle))BackToMenu("已退出联机");
                    }else{
                        var prevBg=GUI.backgroundColor;GUI.backgroundColor=Gold;
                        if(GUI.Button(new Rect(84,488,440,54),"返回大厅 (Enter)",primaryBtnStyle)){Restart();menu=true;Release();}
                        GUI.backgroundColor=prevBg;
                    }
                }

                string footer=Shareable?"房间 "+activeRoomCode+"  /  F9 复制链接  F10 退出":Connected?"局域网联机中  /  F10 退出":"20 分钟整局  /  校园实景  Xiang-Sanshan";
                Label(84,578,440,footer,13,Fog);
#if UNITY_EDITOR
                Label(84,604,440,"单机  F4 杏坛路   F5 教三楼   F6 课   F7 夜   F8 东门",13,Gold);
#endif
                if(toastTime>0 && !menu){Card(width/2-230,16,460,34,Gold);Center(20,toast,14,Gold);}
                if(!Map.AllChunksLoaded) Label(width-260,684,240,$"外围建筑加载中 {Map.LoadedChunks}/{Map.TotalChunks}",12,Fog);
                return;
            }
            if(Event.current.type!=EventType.Repaint)return;
            if(Match.State!=Mode.Walk){
                Box(0,0,width,74,InkDeep);Box(0,560,width,160,InkDeep);
                Center(18,Match.Reason+"   //   "+Round.Clock(Match.Minute),20,Gold);
                string s=Match.Room<0?"前主楼  ·  训话":Round.Rooms[Match.Room]+"  /  "+Round.Names[(int)Match.Subject];
                Center(242,s,38,White);
                Center(306,Match.State==Mode.Lesson?"课程结束后习得  "+Round.Skills[(int)Match.Subject]:"本次不授予技能",18,Gold);
                Center(584,"剩余 "+Mathf.CeilToInt(Match.Remaining)+" 秒  ·  结束后自动返回",20,White);
                Box(width/2-230,644,460,6,new Color(1,1,1,.16f));Box(width/2-230,644,460*(1-Match.Remaining/Match.Length),6,Gold);
                return;
            }
            if(showMap){DrawSchedule();return;}

            if(flash>0)Box(0,0,width,720,new Color(.88f,.05f,.05f,flash*.52f));
            for(int i=0;i<Doors.Length;i++){
                float d=Vector3.Distance(Position,Doors[i]);
                if(i==5&&!Match.IsNight&&d>90)continue;
                if(i!=5 && d>140)continue;
                string title=Labels[i];
                if(i<4&&Match.Slot>=0&&d<30)title=Round.Names[(int)Match.Schedule[Match.Slot,i]];
                Pin(Doors[i]+Vector3.up*3.3f,title+" "+Mathf.RoundToInt(d)+"m",i==5?Gold:White);
            }
            foreach(var a in crowd)
                if(!a.monster && (a.pos-Position).sqrMagnitude<400 && Map.Clear(a.pos,Position))
                    Pin(a.pos+Vector3.up*2.25f,a.frozenUntil>time?(a.rooted?"定身":"眩晕"):a.Title,a.student?PubgTeal:Danger,72);
            foreach(var g in loot)if(Vector3.Distance(Position,g.pos)<14)Pin(g.pos+Vector3.up*1.3f,Gear[(int)g.kind],Gold,78);

            // Crisp PUBG Crosshair (4 thin ticks with subtle dark shadow)
            Box(width/2-9,359,6,2,new Color(0,0,0,.55f));Box(width/2-8,359,5,1,new Color(1,1,1,.88f));
            Box(width/2+3,359,6,2,new Color(0,0,0,.55f));Box(width/2+3,359,5,1,new Color(1,1,1,.88f));
            Box(width/2-1,351,2,6,new Color(0,0,0,.55f));Box(width/2,352,1,5,new Color(1,1,1,.88f));
            Box(width/2-1,363,2,6,new Color(0,0,0,.55f));Box(width/2,363,1,5,new Color(1,1,1,.88f));

            // PUBG HUD Elements
            DrawCompass();
            DrawTopRightBadges();
            DrawKit();
            DrawBottomVitals(hp,stamina,mathCD);
            DrawSquadStrip();
            DrawMinimap();BikeHud();

            // PUBG Toast Notification & [E] Keycap Interaction Prompt
            if(toastTime>0){SideCard(width/2-220,76,440,32,Gold);ShadowLabel(width/2-214,78,428,toast,14,White,true);}
            if(prompt!=""){
                float pw=368f,px=(width-pw)*0.5f,py=534f;
                Box(px,py,pw,38,new Color(.05f,.055f,.065f,.84f));
                Frame(px,py,pw,38,BorderCol);
                Box(px+8,py+7,26,24,Gold);
                Label(px+8,py+5,26,"E",15,InkDeep,true);
                Label(px+44,py+6,pw-52,prompt.StartsWith("[E]")?prompt.Substring(3).TrimStart():prompt,15,White);
            }
            if(study>0){
                Box(width/2-184,576,368,6,InkDeep);
                Box(width/2-184,576,368*study/StudyDuration,6,Gold);
            }
            if(!Map.AllChunksLoaded) RightLabel(width-224,322,204,$"外围建筑 {Map.LoadedChunks}/{Map.TotalChunks}",11,Fog);

            if(Match.Level[5]>0&&Match.IsNight){
                string side=WaveFrom(Wave);
                string msg=observe>0?"观测中  "+Mathf.CeilToInt(3-observe)+" s":"露天仰望夜空 3 秒";
                if(forecast>0){
                    int eta=Round.Start+(int)((nextWave+(Wave%2==0?36:57))*(Round.Close-Round.Start)/Round.Duration);
                    msg=nextWave>=Round.Duration?"已是最后一波":"下一波来自"+side+(Match.Level[5]>1?(eta>=1440?"  ·  预计封校后抵达":"  ·  预计 "+Round.Clock(eta)+" 抵达东门"):"");
                }
                Center(488,msg,17,Gold);
            }
        }
        // PUBG-Style Two-Column Tab Tactical Briefing (Schedule + Skills & Gear — no map)
        void DrawSchedule(){
            float pw=880,ph=540;
            float x=(width-pw)/2f,y=88;
            Box(0,0,width,Screen.height*width/Screen.width,new Color(.035f,.040f,.048f,.82f));
            Card(x,y,pw,ph,Gold);
            Label(x+26,y+18,460,"战术课表与技能  //  "+Round.Clock(Match.Minute),22,White);
            Box(x+pw-152,y+20,126,26,new Color(1,1,1,.10f));
            Label(x+pw-152,y+19,126,"松开 TAB 关闭",13,Gold,true);
            Box(x+26,y+56,pw-52,1,BorderCol);

            // Left Column: Course Schedule Table
            float lx=x+26,ly=y+70,lw=520;
            Label(lx,ly,lw,Match.Admin?"全校课表（教务处已解锁）":"已获取课表（拾取金色纸张或前往前主楼解锁）",14,Gold);
            for(int i=0;i<4;i++)Label(lx+114+i*101,ly+32,98,Round.Rooms[i],14,White,true);
            for(int s=0;s<Round.Starts.Length;s++){
                float ry=ly+62+s*40;
                bool active=s==Match.Slot;
                Box(lx,ry,lw,34,active?new Color(.34f,.24f,.04f,.90f):new Color(.10f,.11f,.13f,.88f));
                if(active)Box(lx,ry,3,34,Gold);
                Label(lx+10,ry+4,104,Round.Clock(Round.Starts[s])+"–"+Round.Clock(Round.Starts[s]+Round.ClassMinutes),13,active?Gold:White);
                for(int i=0;i<4;i++){
                    Course c=Match.Schedule[s,i];
                    bool known=Match.Admin||Match.Papers.Contains(i)||Match.Identity[s]==i;
                    Label(lx+114+i*101,ry+4,98,known?Round.Names[(int)c]+(i==Match.Identity[s]?" *":""):"—",13,known&&Round.Strong(c)?Gold:(known?White:Fog),true);
                }
            }
            Label(lx,ly+312,lw,"* 你的身份课表  ·  金色课程附近有更多班委巡逻",13,Gold);
            Label(lx,ly+338,lw,"主动听课 10 秒不可中途离开；被抓强制听课不授予技能。",12,Fog);

            // Vertical divider
            Box(x+566,y+70,1,ph-94,BorderCol);

            // Right Column: Skills & Tactical Gear Status
            float rx=x+586,ry0=y+70,rw=268;
            Label(rx,ry0,rw,"已学技能  ·  AI Token "+Match.Tokens,15,Gold);
            for(int i=0;i<6;i++){
                int l=Match.Level[i];
                float sy=ry0+34+i*42;
                Box(rx,sy,rw,34,l>0?new Color(.16f,.15f,.11f,.92f):new Color(.09f,.10f,.12f,.82f));
                Box(rx,sy,3,34,l>0?Gold:new Color(1,1,1,.14f));
                Label(rx+12,sy+4,rw-20,(l>0?"●  ":"○  ")+Round.Skills[i]+(l==1?" · 自学":""),14,l>0?White:Fog);
            }
            Label(rx,ry0+296,rw,"当前装备状态",14,Gold);
            Box(rx,ry0+326,rw,72,new Color(.09f,.10f,.12f,.86f));
            Frame(rx,ry0+326,rw,72,BorderCol);
            Label(rx+12,ry0+334,rw-20,"粉笔 ×"+me.ammo+"   ·   签字笔 "+(me.pen?"有":"无")+"   ·   课本 "+(me.bookOwned?"有":"无"),13,White);
            Label(rx+12,ry0+362,rw-20,me.coffee>0?"咖啡增益 "+Mathf.CeilToInt(me.coffee)+"s":(me.cup?"随身咖啡已备好（按 C）":"无状态增益"),13,Gold);
        }
    }
}
