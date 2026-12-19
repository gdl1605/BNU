using UnityEngine;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        Font font;
        GUIStyle text;
        static readonly Color Ink=new Color(.025f,.062f,.10f,.93f),Fog=new Color(.71f,.8f,.85f),
            Mint=new Color(.38f,.98f,.82f),Gold=new Color(1,.8f,.39f),Danger=new Color(1,.41f,.29f),White=Color.white;
        float width;
        void Box(float x,float y,float w,float h,Color c){
            GUI.color=c;GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture);GUI.color=White;
        }
        void Label(float x,float y,float w,string s,int size,Color c,bool center=false){
            text.normal.textColor=c;text.fontSize=size;
            text.alignment=center?TextAnchor.MiddleCenter:TextAnchor.MiddleLeft;
            GUI.Label(new Rect(x,y,w,size+12),s,text);
        }
        void Center(float y,string s,int size,Color c)=>Label(0,y,width,s,size,c,true);
        void Pin(Vector3 p,string desc,Color tint,float w=144){
            var v=Map.View.WorldToViewportPoint(p);
            if(v.z<=0 || v.x<.02f||v.x>.98f||v.y<.07f||v.y>.91f)return;
            float x=width*v.x,y=(1-v.y)*720;
            Box(x-w/2,y,w,26,Ink);Box(x-2,y+26,4,6,tint);Label(x-w/2,y,w,desc,14,tint,true);
        }
        void OnGUI(){
            if(Match==null)return;
            float flash=me.flash,hp=me.health,stamina=me.energy,toastTime=me.timeLeft,study=me.study,mathCD=me.math,observe=me.observe,forecast=me.forecast;
            string toast=me.toast,prompt=me.prompt;
            if(text==null)text=new GUIStyle(GUI.skin.label){font=font,clipping=TextClipping.Clip,padding=new RectOffset()};
            float k=Mathf.Min(Screen.height/720f,Screen.width/1080f);
            if(k<=0)return;
            width=Screen.width/k;
            GUI.matrix=Matrix4x4.Scale(new Vector3(k,k,1));
            if(menu)RoomPanel();
            if(Event.current.type!=EventType.Repaint)return;
            if(menu||paused||Match.Finished){
                if(!menu)Box(0,0,width,Screen.height/k,new Color(.01f,.03f,.06f,.34f));
                Box(52,70,510,578,Ink);Box(52,70,510,4,Mint);
                Label(90,104,430,"B N U    /    海 淀 校 园      +      01",16,Mint);
                string title=menu?"午夜之前":paused?"暂停":Match.State==Mode.Escaped?"已从东门撤离":Match.State==Mode.LockedOut?"午夜封校":me.rescuable&&Connected?"等待队友救援":"阵亡";
                Label(86,149,464,title,50,White);
                Label(90,232,440,Match.Finished?"离场时间    "+Round.Clock(Match.Minute)+"    /    夜间波次    "+Wave:"学习技能，避开追捕。21:30 后从东门撤离。",18,Gold);
                string[] lines={"WASD  行走     Shift  冲刺     鼠标  环顾","E  交互、听课、撤离       Tab  按住看地图","Q  数学分析      R  图书馆换书      Esc  暂停","躲开路巡班委，图书馆旁长按 E 自学。"};
                for(int i=0;i<lines.Length;i++)Label(90,292+40*i,440,lines[i],17,Fog);
                Box(90,493,421,57,Mint);
                Label(90,502,421,Connected&&!menu&&!paused?"F10   离开联机":"Enter      "+(menu?"单人进入校园":paused?"继续探索":"返回菜单"),22,Ink,true);
                Label(90,568,440,Connected?"联机中  /  F10 退出，房主退出会结束房间":"40 分钟    /    校园外景  Xiang-Sanshan",14,Fog);
#if UNITY_EDITOR
                Label(90,598,440,"单机  F4 杏坛路   F5 教三楼   F6 课   F7 夜   F8 东门",14,Gold);
#endif
                return;
            }
            if(Match.State!=Mode.Walk){
                Box(0,0,width,80,Ink);Box(0,554,width,166,Ink);
                Center(18,Match.Reason+"     /     "+Round.Clock(Match.Minute),22,White);
                string s=Match.Room<0?"前主楼  ·  训话":Round.Rooms[Match.Room]+"  /  "+Round.Names[(int)Match.Subject];
                Center(240,s,38,White);
                Center(305,Match.State==Mode.Lesson?"课程结束后习得    "+Round.Skills[(int)Match.Subject]:"本次不授予技能",19,Gold);
                Center(580,"剩余 "+Mathf.CeilToInt(Match.Remaining)+" 秒     ·     结束后自动离场",22,White);
                Box(width/2-230,644,460,5,Fog);Box(width/2-230,644,460*(1-Match.Remaining/Match.Length),5,Mint);
                return;
            }
            if(showMap){DrawPlan();return;}
            DrawKit();
            if(flash>0)Box(0,0,width,720,new Color(.9f,0,0,flash*.55f));
            for(int i=0;i<Doors.Length;i++){
                float d=Vector3.Distance(Position,Doors[i]);
                if(i==5&&!Match.IsNight&&d>90)continue;
                if(i!=5 && d>155)continue;
                string title=Labels[i];
                if(i<4&&Match.Slot>=0&&d<30)title=Round.Names[(int)Match.Schedule[Match.Slot,i]];
                Pin(Doors[i]+Vector3.up*3.3f,title+"  "+Mathf.RoundToInt(d)+"m",i==5?Gold:Mint);
            }
            foreach(var a in crowd)
                if(!a.monster && (a.pos-Position).sqrMagnitude<400 && Map.Clear(a.pos,Position))
                    Pin(a.pos+Vector3.up*2.25f,a.frozenUntil>time?(a.rooted?"定身":"眩晕"):a.Title,a.student?Mint:Danger,74);
            foreach(var g in loot)if(Vector3.Distance(Position,g.pos)<14)Pin(g.pos+Vector3.up*1.4f,Gear[(int)g.kind],Gold,80);
            Box(width/2-2,358,4,4,White);
            Box(24,22,299,83,Ink);Box(24,22,4,83,Mint);
            Label(43,26,130,Round.Clock(Match.Minute),32,White);
            Label(161,32,156,Match.IsNight?"夜间   /   第 "+Wave+" 波":Match.Slot<0?"课间休息":"第 "+(Match.Slot+1)+" 节课",18,Mint);
            Label(44,71,269,Match.IsNight?"前往东门    ·    午夜前按 E 撤离":"21:30 开放撤离    ·    24:00 封校",15,Fog);
            Box(width-281,22,257,66,Ink);
            Label(width-265,28,235,"Tab   校园地图与课表",18,Mint);
            Label(width-265,57,238,Match.Admin?"已解锁全校课表":"前主楼教务处可查全校课表",14,Fog);
            if(toastTime>0){Box(width/2-212,109,424,39,Ink);Center(112,toast,17,Gold);}
            if(prompt!=""){Box(width/2-206,543,412,50,Ink);Center(551,prompt,20,Mint);}
            if(study>0){
                Box(width/2-206,593,412,6,Ink);
                Box(width/2-206,593,412*study/StudyDuration,6,Gold);
            }
            Box(24,602,253,95,Ink);
            Label(40,609,220,"生命   "+Mathf.CeilToInt(hp)+"       体力   "+(int)stamina,17,White);
            Box(40,648,216,6,Fog);Box(40,648,2.16f*hp,6,Mint);Box(40,668,216,6,Fog);Box(40,668,2.16f*stamina,6,Gold);
            string hint=Match.Level[0]>0?(mathCD>0?"数学分析冷却 "+Mathf.CeilToInt(mathCD)+" s":"Q  眩晕瘫坐"):"E  交互     Shift  冲刺";
            Box(width-281,643,257,54,Ink);Label(width-263,654,229,hint,17,White);
            if(Match.Level[5]>0&&Match.IsNight){
                string side=WaveFrom(Wave);
                string msg=observe>0?"观测中  "+Mathf.CeilToInt(3-observe)+" s":"露天仰望夜空 3 秒";
                if(forecast>0){
                    int eta=480+(int)((nextWave+(Wave%2==0?36:57))/2.5);
                    msg=nextWave>=Round.Duration?"已是最后一波":"下一波来自"+side+(Match.Level[5]>1?(eta>=1440?"  ·  预计封校后抵达":"  ·  预计 "+Round.Clock(eta)+" 抵达东门"):"");
                }
                Center(486,msg,19,Gold);
            }
        }
        void DrawPlan(){
            float x=(width-1010)/2;
            Box(0,0,width,Screen.height*width/Screen.width,new Color(.018f,.05f,.085f,.98f));
            Label(x,27,590,"海淀校园    /    "+Round.Clock(Match.Minute),28,White);
            Label(x+765,32,255,"北 ↑     松开 Tab 返回",17,Fog);
            bool west=Position.x< -169;
            float ox=x+(west?Mathf.Clamp(212-Position.x*1.2f,212,914):212),oy=555;
            Box(x,116,424,502,new Color(.075f,.16f,.21f));
            foreach(var r in Map.Walls)if(ox+r.xMin*1.2f>x && ox+r.xMax*1.2f<x+424)Box(ox+r.xMin*1.2f,oy-r.yMax*1.2f,r.width*1.2f,r.height*1.2f,new Color(.2f,.32f,.36f));
            for(int i=0;i<Doors.Length;i++){
                var p=Doors[i];float px=ox+p.x*1.2f,py=oy-p.z*1.2f;
                if(px<x||px>x+424)continue;
                Box(px-4,py-4,8,8,i==5?Gold:Mint);
                Label(px-67,py-26,134,Labels[i],15,i==5?Gold:White,true);
            }
            float u=ox+Position.x*1.2f,v=oy-Position.z*1.2f;
            float yaw=me.yaw;
            Box(u-5,v-5,10,10,Danger);
            Box(u+12*Mathf.Sin(yaw*Mathf.Deg2Rad)-2,v-12*Mathf.Cos(yaw*Mathf.Deg2Rad)-2,4,4,Danger);
            Label(x,634,440,"向西沿晨曦路到杏坛路  /  教三楼在教二楼北侧",16,Fog);
            x+=460;
            Label(x,102,530,Match.Admin?"教务处  /  全校课表":"所获课表  /  拾取金色纸张或前往教务处",19,Mint);
            for(int i=0;i<4;i++)Label(x+118+i*107,154,104,Round.Rooms[i],17,White,true);
            for(int s=0;s<Round.Starts.Length;s++){
                float y=193+s*40;
                Box(x,y,545,36,s==Match.Slot?new Color(.14f,.32f,.34f):new Color(.08f,.14f,.19f));
                Label(x+10,y+4,117,Round.Clock(Round.Starts[s])+"–"+Round.Clock(Round.Starts[s]+90),15,White);
                for(int i=0;i<4;i++){
                    Course c=Match.Schedule[s,i];
                    bool known=Match.Admin||Match.Papers.Contains(i)||Match.Identity[s]==i;
                    Label(x+118+i*107,y+4,104,known?Round.Names[(int)c]+(i==Match.Identity[s]?" *":""):"—",15,known&&Round.Strong(c)?Gold:Fog,true);
                }
            }
            Label(x,446,552,"*  你的身份课表     /     金色课程附近班委更多",16,Gold);
            Label(x,490,520,"本局技能     ·     Token   "+Match.Tokens,19,Mint);
            for(int i=0;i<6;i++){
                int l=Match.Level[i];
                Label(x+i%2*265,532+36*(i/2),265,(l==0?"○  ":"●  ")+Round.Skills[i]+(l==1?"  /  自学":""),17,l>0?White:Fog);
            }
            Label(x,654,554,"课堂不可中途离开。被抓听课不获得技能。",15,Fog);
        }
    }
}
