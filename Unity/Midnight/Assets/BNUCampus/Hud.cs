using UnityEngine;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        Font font;
        GUIStyle text,btnStyle,primaryBtnStyle,fieldStyle;
        static readonly Color Ink=new Color(.009f,.011f,.014f,.88f),InkDeep=new Color(.006f,.008f,.01f,.89f),
            InkSoft=new Color(.006f,.007f,.01f,.52f),BorderCol=new Color(1,1,1,.18f),
            Fog=new Color(.76f,.78f,.8f),Mint=new Color(.95f,.67f,.05f),
            PubgTeal=new Color(.29f,.8f,.96f),Gold=new Color(1f,.72f,.15f),
            ZoneBlue=new Color(.24f,.64f,.96f),Danger=new Color(1,.28f,.19f),White=new Color(.98f,.98f,.955f);
        static readonly string[] ShortLabels={"教二","教四","教八","教十","前主楼","东门","图书馆","教三","杏坛","学八","总务","生实"};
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
            if(y<75||y>592||(x+w/2>width-220&&y>440)||(Connected&&x-w/2<218&&y>441))return;
            ShadowLabel(x-w/2,y,w,desc,12,tint,true);
            for(int i=0;i<4;i++) Box(x-4+i,y+23+i,8-i*2,1,tint);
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
        static readonly string[] headings={"N","NE","E","SE","S","SW","W","NW"};
        void DrawCompass(){
            float cx=width*.5f;
            for(int i=-16;i<=16;i++){
                int bearing=(Mathf.FloorToInt(me.yaw/5)+i+360)*5%360;
                float delta=Mathf.DeltaAngle(me.yaw,bearing),x=cx+delta*3.15f;
                float fade=Mathf.Clamp01((82-Mathf.Abs(delta))*.06f);
                bool major=bearing%15==0,cardinal=bearing%45==0;
                Color tint=bearing==0?Gold:White;tint.a=fade;
                if(major)ShadowLabel(x-19,cardinal?9:12,38,cardinal?headings[bearing/45]:bearing.ToString(),cardinal?15:11,tint,true);
                Box(x,35,1,major?8:4,new Color(1,1,1,fade*(major?.85f:.51f)));
            }
            for(int i=0;i<6;i++)Box(cx-6+i,6+i,12-2*i,1,Gold);
            Box(cx-1,34,2,13,Gold);
            if(Match.IsNight){
                Vector3 to=Doors[5]-Position;
                float d=Mathf.DeltaAngle(me.yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
                ShadowLabel(cx+Mathf.Clamp(d,-75,75)*3.15f-48,46,96,"东门 "+(int)to.magnitude+"m",12,Gold,true);
            }
        }
        void DrawTopRightBadges(){
            float r=width-25;
            string phase=Match.IsNight?("第 "+Wave+" 波"):Match.Slot<0?"课间":"第 "+(Match.Slot+1)+" 节课";
            if(Connected){
                RightLabel(r-215,12,83,players.Count.ToString(),24,White);
                RightLabel(r-132,19,32,"在线",12,Fog);
                Box(r-88,21,1,21,BorderCol);
            }
            RightLabel(r-86,12,86,Round.Clock(Match.Minute),24,White);
            RightLabel(r-210,45,210,phase,13,Match.IsNight?Gold:White);
            if(!Connected)ShadowLabel(24,18,250,Match.Admin?"TAB    全校课表":"TAB    课表",13,Fog);
        }
        void DrawBottomVitals(float hp,float stamina,float mathCD){
            float cx=width*.5f,x=cx-148;
            Box(x-1,662,298,15,InkSoft);
            Box(x,663,296*Mathf.Clamp01(hp*.01f),13,hp<35?Danger:White);
            for(int i=1;i<=3;i++)Box(x+i*74,663,1,13,new Color(0,0,0,.25f));
            if(stamina<99.9f||me.coffee>0){
                Box(x,656,296,4,InkSoft);
                Box(x,656,296*stamina*.01f,4,me.exhausted?Danger:Gold);
            }
            if(hp<99.9f)RightLabel(x-55,653,48,Mathf.CeilToInt(hp).ToString(),17,White);
            string sub=me.stained?"前往教三楼领取咖啡":me.cup?"C  饮用咖啡":me.exhausted?"体力耗尽":me.coffee>0?"咖啡   "+Mathf.CeilToInt(me.coffee)+" s":Match.Level[0]>0?(mathCD<=0?"长按 J   技能轮盘":"数学分析冷却   "+Mathf.CeilToInt(mathCD)+" s"):"";
            if(sub!="")Center(681,sub,13,Gold);
        }
        Camera miniCam;
        RenderTexture miniTex,bigMapTex;
        Vector3 lastMiniPos;
        float nextMiniRender,nextBigRender;
        int lastMiniChunks=-1,lastBigChunks=-1;
        Vector2 bigMapCenter;
        float bigMapOrtho=240f;
        bool bigMapDirty=true,bigMapDragging;
        Vector2 bigMapLastMouse;
        const float MiniOrtho=115f;
        static readonly (float x,float z,string name,bool major)[] CampusLandmarks={
            (-9,25,"京师广场",true),(-44,12,"木铎",false),
            (-115,-8,"英东楼",false),(104,-2,"京师大厦",false),
            (-150,128,"教九楼",false),(-108,253,"教七楼",false),
            (-278,135,"四合院",true),(-240,262,"京师学堂",true),(-292,374,"科技楼",true),
            (-416,135,"邱季端体育馆",true),(-428,365,"东田径场",true),(-558,365,"西田径场",true),
            (-416,1,"学9楼",false),(-275,18,"学16楼",false),(-550,138,"学6/7/17/18",false),
            (-660,138,"学5楼",false),(-674,22,"兰蕙公寓",false),(-550,24,"学五学八食堂",false),
            (-620,6,"新乐群食堂",false),(-440,-34,"学10–15楼",false),
            (-662,243,"学4楼",false),(-662,310,"学3楼",false),(-662,376,"学2楼",false),(-662,442,"学1楼",false),
            (103,215,"新松公寓",false),(114,296,"留学生公寓",false),
            (-576,556,"化学楼",false),(-396,556,"生地楼",false),
            (-143,492,"校医院",false),(-83,558,"三食堂",false),(-94,475,"物美超市",false),
            (-566,710,"生物园",true),(-490,-155,"南院",false)
        };
        void ToggleBigMap(){
            bigMap=!bigMap;
            bigMapDragging=false;
            if(bigMap){
                showMap=false;
                bigMapCenter=new Vector2(Position.x,Position.z);
                bigMapOrtho=Mathf.Clamp(bigMapOrtho,70f,560f);
                bigMapDirty=true;
                Release();
            }else{
                Lock();
            }
        }
        void EnsureOverheadCam(){
            if(miniCam)return;
            miniTex=new RenderTexture(256,256,16,RenderTextureFormat.ARGB32);
            miniTex.wrapMode=TextureWrapMode.Clamp;
            miniCam=new GameObject("MinimapCam").AddComponent<Camera>();
            miniCam.targetTexture=miniTex;
            miniCam.orthographic=true;
            miniCam.orthographicSize=MiniOrtho;
            miniCam.aspect=1f;
            miniCam.cullingMask=~(1<<30);
            miniCam.clearFlags=CameraClearFlags.SolidColor;
            miniCam.backgroundColor=new Color(.09f,.11f,.13f,1f);
            miniCam.nearClipPlane=5f;
            miniCam.farClipPlane=260f;
            miniCam.allowMSAA=false;
            miniCam.enabled=false;
            lastMiniPos=new Vector3(99999f,0,99999f);
        }
        void RenderOverhead(RenderTexture rt,float cx,float cz,float ortho){
            miniCam.targetTexture=rt;
            miniCam.orthographicSize=ortho;
            miniCam.transform.SetPositionAndRotation(new Vector3(cx,195f,cz),Quaternion.Euler(90f,0f,0f));
            bool prevFog=RenderSettings.fog;
            var prevShadow=Map.Sun.shadows;
            RenderSettings.fog=false;
            Map.Sun.shadows=LightShadows.None;
            Map.Sun.transform.rotation=Quaternion.Euler(76f,32f,0f);
            Map.Sun.color=new Color(.96f,.97f,1f);
            Map.Sun.intensity=1.25f;
            Map.SetSkyPalette(new Color(.34f,.42f,.56f),new Color(.42f,.48f,.58f),new Color(.24f,.25f,.24f),Vector3.up,Color.white,.25f);
            miniCam.Render();
            RenderSettings.fog=prevFog;
            Map.Sun.shadows=prevShadow;
            Lighting();
        }
        void UpdateMinimapCam(){
            if(menu||paused||!campusReady||Match==null||Match.State!=Mode.Walk)return;
            EnsureOverheadCam();
            if(bigMap){
                if(!bigMapTex){
                    bigMapTex=new RenderTexture(768,768,16,RenderTextureFormat.ARGB32);
                    bigMapTex.wrapMode=TextureWrapMode.Clamp;
                    bigMapDirty=true;
                }
                if(bigMapDirty||Time.unscaledTime>=nextBigRender||Map.LoadedChunks!=lastBigChunks){
                    bigMapDirty=false;
                    nextBigRender=Time.unscaledTime+0.35f;
                    lastBigChunks=Map.LoadedChunks;
                    RenderOverhead(bigMapTex,bigMapCenter.x,bigMapCenter.y,bigMapOrtho);
                }
                return;
            }
            var pos=Position;
            if((pos-lastMiniPos).sqrMagnitude<0.09f&&Time.unscaledTime<nextMiniRender&&Map.LoadedChunks==lastMiniChunks)return;
            lastMiniPos=pos;
            nextMiniRender=Time.unscaledTime+0.20f;
            lastMiniChunks=Map.LoadedChunks;
            RenderOverhead(miniTex,pos.x,pos.z,MiniOrtho);
        }
        void DrawMinimap(){
            const float ms=188f,c=ms*0.5f;
            const float scale=ms/(MiniOrtho*2f);
            float mx=width-ms-22f,my=508f,px=Position.x,pz=Position.z;
            int left=Mathf.Max(0,Mathf.CeilToInt((float)((Match.IsNight?Round.Duration:Round.NightAt)-Match.Seconds)));
            ShadowLabel(mx,my-37,108,Match.IsNight?"东门撤离中":"距东门开放",12,White);
            RightLabel(mx+ms-76,my-43,76,(left/60)+":"+(left%60).ToString("00"),21,Match.IsNight?Gold:White);
            GUI.BeginGroup(new Rect(mx,my,ms,ms));
            if(miniTex)GUI.DrawTexture(new Rect(0,0,ms,ms),miniTex,ScaleMode.StretchToFill,false);
            else Box(0,0,ms,ms,InkDeep);
            for(int i=-2;i<=2;i++){
                Box(c+(i*100-px%100)*scale,0,1,ms,new Color(1,1,1,.10f));
                Box(0,c-(i*100-pz%100)*scale,ms,1,new Color(1,1,1,.10f));
            }
            for(int i=0;i<Doors.Length;i++){
                float dx=c+(Doors[i].x-px)*scale,dy=c-(Doors[i].z-pz)*scale;
                if(dx<3||dx>ms-3||dy<3||dy>ms-3){
                    if(i==5&&Match.IsNight){
                        Vector2 dir=new Vector2(dx-c,dy-c).normalized;
                        Box(c+dir.x*84-4,c+dir.y*84-4,8,8,Gold);
                    }
                    continue;
                }
                ShadowLabel(Mathf.Clamp(dx-23,0,ms-46),Mathf.Clamp(dy-24,1,ms-23),46,ShortLabels[i],11,i==5?Gold:White,true);
                Box(dx-2,dy-2,4,4,i==5?Gold:White);
            }
            foreach(var a in crowd){
                float x=c+(a.pos.x-px)*scale,y=c-(a.pos.z-pz)*scale;
                if(x<2||x>ms-2||y<2||y>ms-2)continue;
                Box(x-2,y-2,4,4,a.student?Fog:a.monster?Gold:Danger);
            }
            foreach(var q in players)if(q!=me&&q.Walking&&q.team==me.team){
                float tx=c+(q.pos.x-px)*scale,ty=c-(q.pos.z-pz)*scale;
                if(tx>=3&&tx<=ms-3&&ty>=3&&ty<=ms-3)Box(tx-3,ty-3,6,6,PubgTeal);
            }
            // Player marker locked strictly at center (c, c); only the view cone & pointer rotate by yaw.
            float rad=me.yaw*Mathf.Deg2Rad;
            float fx=Mathf.Sin(rad),fy=-Mathf.Cos(rad);
            float rx=Mathf.Cos(rad),ry=Mathf.Sin(rad);
            for(int d=5;d<=21;d+=2){
                float spread=d*0.46f;
                float alpha=0.24f*(1f-d/25f);
                for(float s=-spread;s<=spread;s+=2.2f)
                    Box(c+fx*d+rx*s-1.1f,c+fy*d+ry*s-1.1f,2.3f,2.3f,new Color(1,1,1,alpha));
            }
            for(int d=4;d<=9;d++){
                float hw=(10-d)*0.42f;
                Box(c+fx*d-hw,c+fy*d-hw,hw*2f+1f,hw*2f+1f,Gold);
            }
            Box(c-4.5f,c-4.5f,9f,9f,InkDeep);
            Box(c-3.5f,c-3.5f,7f,7f,Gold);
            ShadowLabel(ms-24,0,24,"N",13,White,true);
            ShadowLabel(5,ms-21,76,"M 大地图",11,Gold);
            GUI.EndGroup();
            Frame(mx,my,ms,ms,new Color(1,1,1,.57f));
        }
        void DrawBigMap(){
            float h=Screen.height*width/Screen.width;
            Box(0,0,width,h,new Color(.015f,.018f,.024f,.86f));
            float mapSz=560f,pw=mapSz+24f,ph=mapSz+92f;
            float px=(width-pw)*.5f,py=(720f-ph)*.5f;
            Card(px,py,pw,ph,Gold);
            float zoomMag=240f/bigMapOrtho;
            Label(px+16,py+12,240,"北师大海淀校园  ·  大地图",18,White);
            Label(px+242,py+15,96,"缩放 "+zoomMag.ToString("0.0")+"×",14,Gold);
            if(GUI.Button(new Rect(px+pw-268,py+10,36,28),"-",btnStyle)){bigMapOrtho=Mathf.Clamp(bigMapOrtho*1.28f,70f,560f);bigMapDirty=true;}
            if(GUI.Button(new Rect(px+pw-226,py+10,36,28),"+",btnStyle)){bigMapOrtho=Mathf.Clamp(bigMapOrtho*0.78f,70f,560f);bigMapDirty=true;}
            if(GUI.Button(new Rect(px+pw-184,py+10,54,28),"定位",btnStyle)){bigMapCenter=new Vector2(Position.x,Position.z);bigMapOrtho=200f;bigMapDirty=true;}
            if(GUI.Button(new Rect(px+pw-124,py+10,54,28),"全校",btnStyle)){bigMapCenter=new Vector2(-280f,340f);bigMapOrtho=520f;bigMapDirty=true;}
            if(GUI.Button(new Rect(px+pw-64,py+10,52,28),"关闭",btnStyle)){ToggleBigMap();return;}

            Rect mapRect=new Rect(px+12f,py+46f,mapSz,mapSz);
            var ev=Event.current;
            if(ev.type==EventType.MouseDown&&ev.button==0&&mapRect.Contains(ev.mousePosition)){
                bigMapDragging=true;bigMapLastMouse=ev.mousePosition;ev.Use();
            }else if(ev.type==EventType.MouseUp&&ev.button==0){
                bigMapDragging=false;
            }else if(bigMapDragging&&ev.type==EventType.MouseDrag){
                Vector2 delta=ev.mousePosition-bigMapLastMouse;
                bigMapLastMouse=ev.mousePosition;
                float worldPerPx=(bigMapOrtho*2f)/mapSz;
                bigMapCenter.x=Mathf.Clamp(bigMapCenter.x-delta.x*worldPerPx,-730f,180f);
                bigMapCenter.y=Mathf.Clamp(bigMapCenter.y+delta.y*worldPerPx,-240f,815f);
                bigMapDirty=true;ev.Use();
            }else if(ev.type==EventType.ScrollWheel&&mapRect.Contains(ev.mousePosition)){
                float factor=ev.delta.y<0f?0.84f:1.19f;
                bigMapOrtho=Mathf.Clamp(bigMapOrtho*factor,70f,560f);
                bigMapDirty=true;ev.Use();
            }

            float c=mapSz*0.5f,scale=mapSz/(bigMapOrtho*2f);
            float cx=bigMapCenter.x,cz=bigMapCenter.y;
            GUI.BeginGroup(mapRect);
            if(bigMapTex)GUI.DrawTexture(new Rect(0,0,mapSz,mapSz),bigMapTex,ScaleMode.StretchToFill,false);
            else Box(0,0,mapSz,mapSz,InkDeep);

            // 100m campus coordinate grid
            int gx0=Mathf.FloorToInt((cx-bigMapOrtho)/100f)*100,gx1=Mathf.CeilToInt((cx+bigMapOrtho)/100f)*100;
            for(int gx=gx0;gx<=gx1;gx+=100){
                float sx=c+(gx-cx)*scale;
                if(sx>=0&&sx<=mapSz)Box(sx,0,1,mapSz,new Color(1,1,1,.08f));
            }
            int gz0=Mathf.FloorToInt((cz-bigMapOrtho)/100f)*100,gz1=Mathf.CeilToInt((cz+bigMapOrtho)/100f)*100;
            for(int gz=gz0;gz<=gz1;gz+=100){
                float sy=c-(gz-cz)*scale;
                if(sy>=0&&sy<=mapSz)Box(0,sy,mapSz,1,new Color(1,1,1,.08f));
            }

            // Parked bike racks
            if(bigMapOrtho<=360f){
                for(int i=0;i<Map.bikes.Length;i+=6){
                    var b=Map.bikes[i];
                    float bx=c+(b.pos.x-cx)*scale,by=c-(b.pos.z-cz)*scale;
                    if(bx>=4&&bx<=mapSz-4&&by>=4&&by<=mapSz-4)Box(bx-2.5f,by-2.5f,5f,5f,PubgTeal);
                }
            }

            // Extra BNU campus landmarks so students orient immediately
            foreach(var lm in CampusLandmarks){
                if(!lm.major&&bigMapOrtho>360f)continue;
                float lx=c+(lm.x-cx)*scale,ly=c-(lm.z-cz)*scale;
                if(lx<18||lx>mapSz-18||ly<12||ly>mapSz-12)continue;
                ShadowLabel(lx-44,ly-10,88,lm.name,lm.major?12:11,lm.major?new Color(.96f,.93f,.78f):new Color(.82f,.86f,.92f,.88f),true);
            }

            // Mission doors / buildings
            for(int i=0;i<Doors.Length;i++){
                float dx=c+(Doors[i].x-cx)*scale,dy=c-(Doors[i].z-cz)*scale;
                if(dx<4||dx>mapSz-4||dy<4||dy>mapSz-4)continue;
                Box(dx-3.5f,dy-3.5f,7f,7f,InkDeep);
                Box(dx-2.5f,dy-2.5f,5f,5f,i==5?Gold:White);
                ShadowLabel(Mathf.Clamp(dx-34,0,mapSz-68),Mathf.Clamp(dy-23,2,mapSz-22),68,ShortLabels[i],12,i==5?Gold:White,true);
            }

            // Crowd & teammates
            foreach(var a in crowd){
                float ax=c+(a.pos.x-cx)*scale,ay=c-(a.pos.z-cz)*scale;
                if(ax<2||ax>mapSz-2||ay<2||ay>mapSz-2)continue;
                Box(ax-2f,ay-2f,4f,4f,a.student?Fog:a.monster?Gold:Danger);
            }
            foreach(var q in players)if(q!=me&&q.Walking&&q.team==me.team){
                float tx=c+(q.pos.x-cx)*scale,ty=c-(q.pos.z-cz)*scale;
                if(tx>=3&&tx<=mapSz-3&&ty>=3&&ty<=mapSz-3)Box(tx-3.5f,ty-3.5f,7f,7f,PubgTeal);
            }

            // Player marker + view cone
            float ux=c+(Position.x-cx)*scale,uy=c-(Position.z-cz)*scale;
            if(ux>=-10&&ux<=mapSz+10&&uy>=-10&&uy<=mapSz+10){
                float rad=me.yaw*Mathf.Deg2Rad;
                float fx=Mathf.Sin(rad),fy=-Mathf.Cos(rad);
                float rx=Mathf.Cos(rad),ry=Mathf.Sin(rad);
                for(int d=6;d<=26;d+=2){
                    float spread=d*0.46f;
                    float alpha=0.26f*(1f-d/30f);
                    for(float s=-spread;s<=spread;s+=2.5f)
                        Box(ux+fx*d+rx*s-1.2f,uy+fy*d+ry*s-1.2f,2.5f,2.5f,new Color(1,1,1,alpha));
                }
                Box(ux-5.5f,uy-5.5f,11f,11f,InkDeep);
                Box(ux-4f,uy-4f,8f,8f,Gold);
            }

            // Scale bar & North badge
            float barMeters=bigMapOrtho>320f?200f:bigMapOrtho>140f?100f:50f;
            float barPx=barMeters*scale;
            Box(14,mapSz-22,barPx,3,White);
            Box(14,mapSz-26,2,7,White);
            Box(14+barPx-2,mapSz-26,2,7,White);
            ShadowLabel(14,mapSz-42,100,((int)barMeters)+" m",12,White);
            ShadowLabel(mapSz-30,8,24,"N",16,Gold,true);
            GUI.EndGroup();
            Frame(mapRect.x,mapRect.y,mapRect.width,mapRect.height,new Color(1,1,1,.45f));

            Label(px+16,py+ph-34,pw-32,"滚轮 / ± 缩放   ·   左键拖拽平移   ·   青点=停车点   ·   再次按 M 关闭",13,Fog,true);
        }
        void DrawSquadStrip(){
            if(!Connected)return;
            float sy=692;
            int idx=0;
            foreach(var q in players){
                if(q.team!=me.team)continue;
                sy-=31;idx++;
                Box(23,sy+3,18,18,q==me?Gold:PubgTeal);
                Label(23,sy+1,18,idx.ToString(),12,InkDeep,true);
                ShadowLabel(48,sy-5,122,"P"+(q.id+1)+(q==me?" (你)":""),13,White);
                Box(48,sy+17,137,5,InkSoft);
                Box(48,sy+17,137*Mathf.Clamp01(q.health*.01f),5,q.health<35?Danger:White);
            }
            ShadowLabel(23,sy-29,243,"第 "+(me.team+1)+" 队",13,White);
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
                Label(84,96,440,"海淀校园",14,Gold);
                string title=menu?"午夜之前":paused?"暂时休息":Match.State==Mode.Escaped?"成功撤离":Match.State==Mode.LockedOut?"午夜封校":me.rescuable&&Connected?"等待救援":"阵亡";
                Label(82,134,464,title,48,Match.State==Mode.Escaped?Gold:White);
                string subLine=Match.Finished
                    ?(Match.State==Mode.Escaped?"平安离校  ·  于 "+Round.Clock(Match.Minute)+" 从东门成功撤离":"离场时间  "+Round.Clock(Match.Minute)+"  ·  夜间波次  "+Wave)
                    :"搜集课表、习得技能、躲避追捕。21:30 后自东门撤离。";
                Label(84,214,448,subLine,16,Gold);
                Box(84,248,440,1,BorderCol);
                string[] lines={"WASD  移动     Shift  冲刺     Space  跳跃     鼠标  环顾","E  交互/听课/撤离    Tab  课表    M  缩放校园大地图","F  骑车/下车 (AD转向 鼠标环顾)    1-4  切换装备   R  换弹/换书","长按 J  技能轮盘 (鼠标/滚轮切换)    C  喝咖啡    右键  瞄准/投书"};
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
            if(bigMap&&Match.State==Mode.Walk){DrawBigMap();return;}
            if(Event.current.type!=EventType.Repaint)return;
            if(Match.State!=Mode.Walk){
                Box(0,0,width,74,InkDeep);Box(0,560,width,160,InkDeep);
                Center(18,Match.Reason+"      "+Round.Clock(Match.Minute),20,Gold);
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
                if(i!=5 && d>64)continue;
                string title=Labels[i];
                if(i<4&&Match.Slot>=0&&d<30)title=Round.Names[(int)Match.Schedule[Match.Slot,i]];
                Pin(Doors[i]+Vector3.up*3.3f,title+" "+Mathf.RoundToInt(d)+"m",i==5?Gold:White);
            }
            foreach(var a in crowd){
                float sq=(a.pos-Position).sqrMagnitude;
                if(a.wild&&sq<22f*22f&&Map.Clear(a.pos,Position))
                    Pin(a.pos+Vector3.up*1.35f,a.Title,Gold,76);
                else if(!a.monster&&!a.wild&&sq<144&&Map.Clear(a.pos,Position))
                    Pin(a.pos+Vector3.up*2.25f,a.frozenUntil>time?(a.rooted?"定身":"眩晕"):a.Title,a.student?PubgTeal:Danger,72);
            }
            foreach(var g in loot)if(Vector3.Distance(Position,g.pos)<14)
                Pin(g.pos+Vector3.up*1.3f,g.kind==Item.Critter?Students.CritterNames[Mathf.Clamp(g.value,0,3)]+"模型":Gear[(int)g.kind],Gold,88);

            // Clean center dot crosshair (replaces 4-arm cross)
            Color dotCol=me.aiming?Gold:new Color(1f,1f,1f,.95f);
            Box(width/2-2.5f,357.5f,5f,5f,new Color(0,0,0,.62f));
            Box(width/2-1.5f,358.5f,3f,3f,dotCol);

            DrawCompass();
            DrawTopRightBadges();
            DrawKit();
            DrawBottomVitals(hp,stamina,mathCD);
            DrawSquadStrip();
            DrawSkillsDock();
            DrawMinimap();BikeHud();
            if(skillWheelOpen)DrawSkillWheel();

            if(toastTime>0){Center(88,toast,15,White);}
            if(prompt!=""){
                float pw=Mathf.Min(455,62+prompt.Length*15f),px=(width-pw)*0.5f,py=534f;
                Box(px,py,pw,38,new Color(.05f,.055f,.065f,.84f));
                
                Box(px+8,py+7,26,24,White);
                Label(px+8,py+5,26,"E",15,InkDeep,true);
                Label(px+44,py+6,pw-52,prompt.StartsWith("[E]")?prompt.Substring(3).TrimStart():prompt,15,White);
            }
            if(study>0){
                Box(width/2-184,576,368,6,InkDeep);
                Box(width/2-184,576,368*study/StudyDuration,6,Gold);
            }
            if(!Map.AllChunksLoaded) RightLabel(width-224,322,204,$"外围建筑 {Map.LoadedChunks}/{Map.TotalChunks}",11,Fog);

            if(me.selfStun>0f){
                Box(width/2-185,432,370,40,new Color(.26f,.06f,.05f,.88f));
                Frame(width/2-185,432,370,40,Danger);
                Center(440,"眩晕瘫坐中  ·  "+me.selfStun.ToString("0.0")+" s",17,White);
            }
            if((Match.Level[5]>0||forecast>0)&&Match.IsNight){
                string side=WaveFrom(Wave);
                string msg=observe>0?"观测中  "+Mathf.CeilToInt(3-observe)+" s":"露天仰望夜空 3 秒";
                if(forecast>0){
                    bool showEta=Match.Level[5]>=2||(Match.Level[5]==0&&forecast>0);
                    int eta=Round.Start+(int)((nextWave+(Wave%2==0?36:57))*(Round.Close-Round.Start)/Round.Duration);
                    msg=nextWave>=Round.Duration?"已是最后一波":"下一波来自"+side+(showEta?(eta>=1440?"  ·  预计封校后抵达":"  ·  预计 "+Round.Clock(eta)+" 抵达东门"):"");
                }
                Center(488,msg,17,Gold);
            }
        }
        void DrawSchedule(){
            float pw=880,ph=540;
            float x=(width-pw)/2f,y=88;
            Box(0,0,width,Screen.height*width/Screen.width,new Color(.035f,.040f,.048f,.82f));
            Card(x,y,pw,ph,Gold);
            Label(x+26,y+18,460,"课表    "+Round.Clock(Match.Minute),22,White);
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
            Label(lx,ly+338,lw,"余额  "+me.cash+"      学生卡  "+(IsRemoteClient?me.cardCount:me.cards.Count),14,White);

            // Vertical divider
            Box(x+566,y+70,1,ph-94,BorderCol);

            // Right Column: Skills & Tactical Gear Status
            float rx=x+586,ry0=y+70,rw=268;
            Label(rx,ry0,rw,"技能 · 长按 J 轮盘 · Token "+Match.Tokens+(Match.Boost>0?" · Lv."+Match.Boost:""),13,Gold);
            string[] skillTags={"轮盘","生实","轮盘","被动","轮盘","仰望"};
            for(int i=0;i<6;i++){
                int l=Match.Level[i];
                float sy=ry0+34+i*42;
                Box(rx,sy,rw,34,l>0?new Color(.16f,.15f,.11f,.92f):new Color(.09f,.10f,.12f,.82f));
                Box(rx,sy,3,34,l>0?Gold:new Color(1,1,1,.14f));
                Label(rx+12,sy+4,rw-20,(l>0?"●  ":"○  ")+"["+skillTags[i]+"] "+Round.Skills[i]+(l==1?" · 弱":""),13,l>0?White:Fog);
            }
            Label(rx,ry0+296,rw,"当前装备状态",14,Gold);
            Box(rx,ry0+326,rw,72,new Color(.09f,.10f,.12f,.86f));
            Frame(rx,ry0+326,rw,72,BorderCol);
            string critStr=me.critterKind>=0?Students.CritterNames[Mathf.Clamp(me.critterKind,0,3)]+"("+me.critterMag+")":"无";
            Label(rx+12,ry0+334,rw-20,"粉笔 ×"+me.ammo+"  笔:"+(me.pen?"有":"无")+"  书:"+(me.bookOwned?"有":"无")+"  小怪:"+critStr,13,White);
            Label(rx+12,ry0+362,rw-20,me.coffee>0?"咖啡增益 "+Mathf.CeilToInt(me.coffee)+"s":(me.cup?"随身咖啡已备好（按 C）":"无状态增益"),13,Gold);
        }
        static readonly string[] SkillHotkeys={"轮盘","生实","轮盘","被动","轮盘","仰望"};
        static readonly string[] SkillShort={"眩晕","美金","身教","Claude","AI强化","天象"};
        void DrawSkillsDock(){
            float x=22f,y=Connected?456f:656f;
            Box(x,y,92,38,skillWheelOpen?new Color(.34f,.24f,.04f,.94f):InkSoft);
            Frame(x,y,92,38,skillWheelOpen?Gold:BorderCol);
            Label(x+4,y+2,84,"长按 J",11,Gold,true);
            Label(x+4,y+17,84,"技能轮盘",12,White,true);
            x+=98f;
            for(int i=0;i<6;i++){
                if(Match.Level[i]<=0)continue;
                int aiCost=Match.Level[3]>0?3:5;
                bool ready=i==0?me.math<=0.05f:i==1?(Match.Level[3]>0&&me.bioCd<=0.05f):i==2?me.copiedSkill>=0:i==4?(Match.Boost<3&&Match.Tokens>=aiCost&&me.aiCd<=0.05f):true;
                Box(x,y,74,38,ready?new Color(.14f,.13f,.08f,.88f):InkSoft);
                Frame(x,y,74,38,ready?Gold:BorderCol);
                Label(x+5,y+2,32,SkillHotkeys[i],11,ready?Gold:Fog);
                if(i==4)RightLabel(x+26,y+2,43,"×"+Match.Tokens,11,Match.Tokens>=aiCost?Gold:Danger);
                else if(i==2&&me.copiedSkill>=0)RightLabel(x+24,y+2,45,"可复制",10,PubgTeal);
                string sub=i==0&&me.math>0.05f?(Mathf.CeilToInt(me.math)+"s"):i==1&&me.bioCd>0.05f?(Mathf.CeilToInt(me.bioCd)+"s"):i==4&&Match.Boost>=3?"已满级":SkillShort[i];
                Label(x+4,y+17,66,sub,12,ready?White:Fog,true);
                x+=79f;
            }
            if(Match.Boost>0)ShadowLabel(22f,y-22f,260,(Match.Level[3]>0?"Claude · AI 强化":"AI 系统强化")+" Lv."+Match.Boost,12,Gold);
        }
        void DrawSkillWheel(){
            float cx=width*0.5f,cy=356f;
            Box(0,0,width,720,new Color(.015f,.02f,.03f,.46f));
            // Subtle radial guide ring
            for(int k=0;k<48;k++){
                float a=k*7.5f*Mathf.Deg2Rad;
                float gx=cx+Mathf.Cos(a)*148f,gy=cy+Mathf.Sin(a)*126f;
                Box(gx-1.5f,gy-1.5f,3f,3f,new Color(1f,1f,1f,.18f));
            }
            // Directional pointer ray from center toward current mouse/scroll vector
            if(skillWheelVec.sqrMagnitude>4f){
                Vector2 dir=skillWheelVec.normalized;
                float len=Mathf.Min(skillWheelVec.magnitude*0.86f,118f);
                for(int s=1;s<=14;s++){
                    float t=s/14f;
                    Box(cx+dir.x*len*t-1.5f,cy+dir.y*len*t-1.5f,3f,3f,skillWheelIdx>=0?Gold:new Color(1f,1f,1f,.45f));
                }
                Box(cx+dir.x*len-5f,cy+dir.y*len-5f,10f,10f,skillWheelIdx>=0?Gold:White);
            }
            // Center hub
            float hw=156f,hh=108f;
            Box(cx-hw*0.5f,cy-hh*0.5f,hw,hh,new Color(.04f,.048f,.062f,.94f));
            Frame(cx-hw*0.5f,cy-hh*0.5f,hw,hh,skillWheelIdx>=0?Gold:BorderCol);
            Box(cx-hw*0.5f,cy-hh*0.5f,hw,3f,skillWheelIdx>=0?Gold:BorderCol);
            if(skillWheelIdx<0){
                Label(cx-hw*0.5f,cy-36f,hw,"技能轮盘",16,Gold,true);
                Label(cx-hw*0.5f,cy-6f,hw,"鼠标 / 滚轮选择",12,White,true);
                Label(cx-hw*0.5f,cy+18f,hw,"松开 J 释放 · 中心取消",11,Fog,true);
            }else{
                int si=skillWheelIdx;
                bool learned=Match.Level[si]>0;
                Label(cx-hw*0.5f+6,cy-42f,hw-12,Round.Names[si]+(Match.Level[si]==1?" · 弱化":""),12,Gold,true);
                Label(cx-hw*0.5f+6,cy-18f,hw-12,Round.Skills[si],14,learned?White:Fog,true);
                string hint=!learned?"未学习 · 听课/自学":si==0?(me.math>0.05f?"冷却中 "+Mathf.CeilToInt(me.math)+"s":"松开 J 释放眩晕")
                    :si==1?"前往生地楼按 E 实验":si==2?(me.copiedSkill>=0?"松开 J 释放复制技能":"施法传队友 / 观摩复制")
                    :si==3?"被动资格 · 优惠强化":si==4?(Match.Boost>=3?"已满级 Lv.3":"松开 J 耗 Token 强化"):"夜间仰望夜空 3 秒";
                Label(cx-hw*0.5f+6,cy+14f,hw-12,hint,11,learned?Gold:Danger,true);
            }
            // 6 skill sector cards around the ring
            float cw=168f,ch=68f,rx=206f,ry=166f;
            int aiCost=Match.Level[3]>0?3:5;
            for(int i=0;i<6;i++){
                float rad=(i*60f-90f)*Mathf.Deg2Rad;
                float sx=cx+Mathf.Cos(rad)*rx-cw*0.5f;
                float sy=cy+Mathf.Sin(rad)*ry-ch*0.5f;
                bool sel=skillWheelIdx==i;
                bool learned=Match.Level[i]>0;
                bool ready=learned&&(i==0?me.math<=0.05f:i==1?(Match.Level[3]>0&&me.bioCd<=0.05f):i==2?me.copiedSkill>=0:i==4?(Match.Boost<3&&Match.Tokens>=aiCost&&me.aiCd<=0.05f):true);
                Color bg=sel?new Color(.26f,.19f,.04f,.96f):learned?new Color(.09f,.105f,.13f,.92f):new Color(.05f,.058f,.072f,.80f);
                Color br=sel?Gold:ready?PubgTeal:BorderCol;
                Box(sx,sy,cw,ch,bg);
                Frame(sx,sy,cw,ch,br);
                Box(sx,sy,cw,sel?4f:2f,sel?Gold:learned?PubgTeal:BorderCol);
                string badge=!learned?"未学":i==0?(me.math>0.05f?Mathf.CeilToInt(me.math)+"s":"就绪")
                    :i==1?(me.bioCd>0.05f?Mathf.CeilToInt(me.bioCd)+"s":"生实")
                    :i==2?(me.copiedSkill>=0?"可复制":"身教")
                    :i==3?"被动":i==4?(Match.Boost>=3?"满级":"×"+Match.Tokens):"仰望";
                Label(sx+8,sy+6,cw-58,(learned?"● ":"○ ")+Round.Names[i],12,sel?Gold:(learned?White:Fog));
                RightLabel(sx+cw-60,sy+6,52,badge,11,!learned?Fog:ready?Gold:Danger);
                Label(sx+8,sy+24,cw-16,Round.Skills[i],14,sel?White:(learned?White:Fog));
                string desc=i==0?"周围班委/怪眩晕瘫坐":i==1?"生地楼生物实验室领资助":i==2?(me.copiedSkill>=0?"复制: "+Round.Skills[me.copiedSkill]:"施法传队友 · 观摩复制")
                    :i==3?"AI强化3Token · 生实资格":i==4?("耗"+aiCost+"Token永久提升Lv."+Mathf.Min(3,Match.Boost+1)):"夜间抬头3s测下波怪潮";
                Label(sx+8,sy+45,cw-16,desc,11,sel?Gold:Fog);
            }
        }
    }
}
