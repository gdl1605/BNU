using UnityEngine;
using System;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Texture2D coverArt;
        GUIStyle label;
        float width, height, scale;
        readonly Color orange=new Color(1,.49f,.15f);
        readonly Color mint=new Color(.36f,1,.78f);
        readonly Color muted=new Color(.72f,.81f,.85f);
        readonly Color gold=new Color(1,.8f,.34f);
        readonly Color panel=new Color(.035f,.083f,.115f,.93f);
        readonly Color white=new Color(.985f,.98f,.945f);
        readonly Color ink=new Color(.018f,.045f,.063f);

        void Fill(float x,float y,float w,float h,Color color)
        {
            GUI.color=color; GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture); GUI.color=Color.white;
        }
        void Text(float x,float y,float w,float h,string s,int size,Color color,
            bool bold=false,TextAnchor align=TextAnchor.MiddleLeft)
        {
            label.normal.textColor=color;
            label.fontSize=size;
            label.alignment=align;
            label.fontStyle=bold?FontStyle.Bold:FontStyle.Normal;
            GUI.Label(new Rect(x,y,w,h),s,label);
        }
        void Center(float x,float y,float w,float h,string s,int px,Color c)
        {
            Text(x,y,w,h,s,px,c,true,TextAnchor.MiddleCenter);
        }
        bool Button(float x,float y,float w,float h,string title,bool primary=false)
        {
            var rect=new Rect(x,y,w,h);
            bool hover=rect.Contains(Event.current.mousePosition);
            Fill(x,y,w,h,primary?(hover?gold:orange):(hover?new Color(.19f,.29f,.32f):new Color(.12f,.19f,.225f)));
            Center(x,y,w,h,title,h>48?21:16,primary?ink:white);
            return GUI.Button(rect,GUIContent.none,GUIStyle.none);
        }
        static string Clock(float s)
        {
            int t=Math.Max(0,Mathf.CeilToInt(s));
            return (t/60).ToString("00")+":"+(t%60).ToString("00");
        }

        void OnGUI()
        {
            if (label==null)
            {
                var font=Resources.Load<Font>("Jingshi");
                label=new GUIStyle(GUI.skin.label){font=font,clipping=TextClipping.Clip,padding=new RectOffset()};
            }
            scale=Mathf.Min(Screen.width/1280f,Screen.height/720f);
            width=Screen.width/scale; height=Screen.height/scale;
            GUI.matrix=Matrix4x4.Scale(new Vector3(scale,scale,1));
            if (mode==ScreenMode.ArenaMenu) { ArenaMenu();return; }
            if (mode==ScreenMode.Arena || mode==ScreenMode.ArenaPause || mode==ScreenMode.ArenaResult)
                { ArenaHud();return; }
            if (mode==ScreenMode.Lobby||mode==ScreenMode.Loadout)
            {
                GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                if (showingHelp) HelpPanel();
                else if (mode==ScreenMode.Lobby) Lobby(); else Loadout();
                return;
            }
            if (mode==ScreenMode.Action) { Hud();return; }
            Fill(0,0,width,height,new Color(0,.035f,.06f,.72f));
            float x=width/2-300,y=height/2-238;
            if (mode==ScreenMode.Map)
            {
                Fill(x-100,y-55,800,586,panel);
                Radar(x-65,y+2,420);
                Text(x+400,y,250,40,"背包   "+round.Bag.Count+" / "+round.Capacity,23,orange,true);
                int row=0;
                foreach (var item in round.Bag)
                    Text(x+400,y+60+row++*29,255,30,item.name+"    "+item.value,17,white);
                Text(x+400,y+342,258,28,round.HasCore?"回声核心已入包":"核心  /  "+round.Site.name,16,violet,true);
                Text(x+400,y+371,255,28,"赏金目标   "+round.Kills+" / "+rules.contract.bountyKills+"      +"+round.Bonus,16,muted);
                Text(x+400,y+404,255,32,"预计收益   "+round.Payout,19,gold,true);
                if (Button(x+400,y+446,238,55,"继续行动",true)) SetMode(ScreenMode.Action);
                return;
            }
            Fill(x,y,600,476,panel); Fill(x,y,600,3,orange);
            if (mode==ScreenMode.Paused)
            {
                Text(x+38,y+29,500,64,"行动暂停",36,white,true);
                Text(x+38,y+117,540,176,"WASD 移动     Shift 冲刺     鼠标转向\n左键开火     右键瞄准     R 换弹     Q 治疗\nM 地图与背包     Esc 暂停\n\nC 定向闪避     F 扫描干扰     绿色区内按住 E 撤离",18,muted);
                SettingsRow(x+38,y+300);
                if (Button(x+38,y+375,250,56,"继续行动",true)) SetMode(ScreenMode.Action);
                if (Button(x+308,y+375,250,56,"放弃本局物资")) {round.Result=Outcome.Abandoned;Finish();}
                return;
            }
            bool win=round.Result==Outcome.Extracted;
            string msg=win?"撤离成功":round.Result==Outcome.Timeout?"信号中断":
                round.Result==Outcome.Abandoned?"放弃行动":"行动失败";
            Text(x+38,y+20,524,49,win?"EXTRACTED":"MISSION ENDED",16,orange,true);
            Text(x+38,y+64,524,60,msg,38,white,true);
            Text(x+38,y+136,524,57,"行动用时    "+Clock(rules.duration-round.TimeLeft)+"      击落巡逻机    "+round.Kills,20,muted);
            Text(x+38,y+195,524,58,win?"回收币    +"+round.Payout:"物资损失    "+round.Value,25,gold,true);
            Text(x+38,y+243,524,34,(round.HasCore?"  回声核心    /    ":"")+"物资 "+round.Value+"     赏金 "+(win?round.Bonus:0),16,round.HasCore?violet:muted);
            Text(x+38,y+278,524,58,"仓库余额    "+profile.credits+"      累计撤离    "+profile.escapes+" / "+profile.runs,18,muted);
            if (Button(x+38,y+375,250,56,"再次行动",true)) StartRound();
            if (Button(x+308,y+375,250,56,"返回大厅")) SetMode(ScreenMode.Lobby);
        }

        void Lobby()
        {
            for(int i=0;i<80;i++)
                Fill(i*width/80f,0,width/80f,height,new Color(0,.04f,.06f,Mathf.Max(0,.58f-i*.011f)));
            float x=width*.064f,y=height*.285f;
            Text(x,28,510,46,"BNU    /    平行校园",22,white,true);
            Text(width-380,32,300,40,"仓库余额    "+profile.credits,20,gold,true,TextAnchor.MiddleRight);
            Text(x,y,700,32,"///   J I N G S H I    /    0 2    暮 色 交 锋",15,orange,true);
            Text(x-4,y+35,700,115,"京师回收线",82,white,true);
            Text(x,y+162,620,36,"京师广场     /     回声核心争夺     /     "+Clock(rules.duration),20,white,true);
            if (Button(x,y+224,208,62,"搜打撤    〉〉",true)) {StartRound();return;}
            if (Button(x+222,y+224,208,62,"木铎竞技场")) {SetMode(ScreenMode.ArenaMenu);return;}
            Fill(x+222,y+224,208,3,cyan);
            if (Button(x,y+298,208,46,"战备仓库")) {SetMode(ScreenMode.Loadout);return;}
            if (Button(x+222,y+298,208,46,"操作指南")) showingHelp=true;
            Text(x+448,y+225,300,55,"B    /    人机 · 同屏双人",16,cyan,true);
            var op=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var gun=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x,y+357,650,39,op.name+"   ·   "+op.role+"      /      "+gun.name,18,white);
            Text(x,height-70,960,47,"WASD 移动     E 搜索与撤离     C 闪避     F 扫描     M 地图     P 暂停",16,muted);
            Text(width-375,height-70,295,47,"UNITY     /     SECTOR 02",15,muted,true,TextAnchor.MiddleRight);
        }

        void SettingsRow(float x,float y)
        {
            Text(x,y,237,46,"瞄准灵敏度   "+profile.sensitivity.ToString("0.0")+"×",16,white,true);
            if(Button(x+190,y,52,43,"−")) {profile.sensitivity=Mathf.Max(.3f,profile.sensitivity-.1f);Store();}
            if(Button(x+250,y,52,43,"+")) {profile.sensitivity=Mathf.Min(2.5f,profile.sensitivity+.1f);Store();}
            if(Button(x+320,y,193,43,profile.muted?"音效  /  关闭":"音效  /  开启"))
            {profile.muted=!profile.muted;Store();PlayTone("loot");}
        }

        void HelpPanel()
        {
            Fill(0,0,width,height,backdrop);
            float x=width*.5f-368,y=height*.5f-278;
            Fill(x,y,736,556,panel);
            Fill(x,y,736,3,orange);
            Text(x+35,y+27,640,58,"行动指南",32,white,true);
            Text(x+35,y+95,675,98,"WASD 移动，Shift 冲刺，鼠标转向，左键或空格射击，右键瞄准。\nR 换弹，Q 治疗，C 沿移动方向闪避。M 打开地图，P 暂停。\nF 扫描全场，干扰 19 米内的敌机并清除附近的来袭弹。",18,white);
            Text(x+35,y+218,665,86,"按住 E 搜箱。带着物资到绿色 A 区或 B 区，按住 E 四秒完成撤离。\n紫色核心价值 2000，拾取后会引来两架追击机。\n击落三架敌机并成功撤离可获得额外 600 回收币。",18,gold);
            Text(x+35,y+324,660,35,"木铎竞技场设有人机与同屏双人对战，双方自动瞄准。",17,cyan);
            SettingsRow(x+35,y+380);
            if (Button(x+35,y+464,190,52,"返回大厅",true)) showingHelp=false;
        }

        void Loadout()
        {
            Fill(0,0,width,height,new Color(0,.04f,.065f,.7f));
            float x=(width-1132)/2,y=(height-630)/2;
            Fill(x,y,1132,630,panel);Fill(x,y,1132,3,orange);
            Text(x+32,y+20,430,50,"战备仓库",32,white,true);
            Text(x+715,y+25,380,43,"回收币    "+profile.credits,21,gold,true,TextAnchor.MiddleRight);
            string[] titles={"选择角色","选择武器","永久升级"};
            for(int i=0;i<3;i++) Text(x+32+i*364,y+81,340,30,titles[i],16,orange,true);
            for(int i=0;i<rules.operators.Length;i++)
            {
                var o=rules.operators[i];
                if (Card(x+32,y+127+i*67,o.name+"   /   "+o.role,o.trait,o.color,profile.operatorId==o.id)) profile.operatorId=o.id;
            }
            for(int i=0;i<rules.guns.Length;i++)
            {
                var g=rules.guns[i];
                string info=(g.pellets>1?g.damage+"×"+g.pellets:g.damage.ToString())+" 伤害    "+g.size+" 发    "+g.zoom+"× 瞄准";
                if (Card(x+396,y+127+i*67,g.name,info,g.color,profile.gun==g.id)) profile.gun=g.id;
            }
            for(int i=0;i<rules.upgrades.Length;i++)
            {
                var u=rules.upgrades[i];
                bool owned=profile.Owns(u.id);
                if (Card(x+760,y+127+i*67,u.name+"     "+(owned?"已装配":u.price+" 币"),u.effect,"#ffba58",owned))
                {
                    profile.Buy(u);Store();
                }
            }
            Text(x+760,y+354,330,106,"累计行动     "+profile.runs+"\n成功撤离     "+profile.escapes+"\n最高收益     "+profile.best,17,muted);
            if (Button(x+32,y+544,219,52,"返回大厅")) {Store();SetMode(ScreenMode.Lobby);}
            if (Button(x+760,y+544,340,52,"开始行动",true)) StartRound();
        }

        bool Card(float x,float y,string title,string detail,string color,bool active)
        {
            var rect=new Rect(x,y,340,59);
            var tint=RaidView.ColorOf(color);
            Fill(x,y,340,59,active?Color.Lerp(panel,tint,.24f):rect.Contains(Event.current.mousePosition)?new Color(.14f,.23f,.27f):new Color(.08f,.14f,.18f));
            Fill(x,y,4,59,tint);
            Text(x+16,y+5,310,26,title,17,white,true);
            Text(x+16,y+30,312,23,detail,14,muted);
            if (active) Text(x+257,y+4,68,25,"已选",13,tint,true,TextAnchor.MiddleRight);
            return GUI.Button(rect,GUIContent.none,GUIStyle.none);
        }

        void Hud()
        {
            float cx=width*.5f,cy=height*.5f;
            Radar(25,25,150);
            DrawInstruments(cx,cy);
            Fill(width-157,25,132,41,panel);Center(width-157,25,132,41,Clock(round.TimeLeft),22,white);
            if (round.NoticeTime>0)
            {
                Fill(cx-219,88,438,34,backdrop);
                Center(cx-219,88,438,34,round.Notice,17,gold);
            }
            foreach (var c in round.Chests)
            {
                if(c.open || c==round.Near) continue;
                float dist=Vector3.Distance(c.position,round.Eye);
                if (c.core) Mark(c.position+Vector3.up*5,"核心 "+Mathf.RoundToInt(dist)+" m",violet);
                else if(dist<26)
                    Mark(c.position+Vector3.up*2.6f,c.drop?"残骸":c.loot.pool=="rare"?"稀有箱":"物资箱",c.loot.pool=="rare"?gold:orange);
                else if(round.Scan>0 && c.loot.pool=="rare") Ping(c.position,gold);
            }
            foreach (var b in round.Bots)
            {
                if (b.hp<=0) continue;
                if (b.alert || b.jam>0)
                    Mark(b.position+Vector3.up*1.45f,(b.jam>0?"干扰 ":b.alert && b.timer<.6f?"锁定 ":b.spec.id=="hunter"?"追击 ":"")+b.hp+" HP",b.jam>0?cyan:b.spec.id=="hunter"?violet:new Color(1,.43f,.25f));
                else if(round.Scan>0) Ping(b.position,orange);
            }
            if (round.Bag.Count>0 && round.Zone==null)
                foreach (var e in field.exits) Mark(e.position+Vector3.up*9,e.id+"   "+Mathf.RoundToInt(Vector3.Distance(e.position,round.Eye))+" m",mint);
            var c1=round.Target!=null?orange:white;
            float gap=round.Aiming?7:11+round.Recoil*7;
            for(int i=-1;i<=1;i+=2)
            {
                Fill(cx+i*gap-4,cy-1,8,2,c1); Fill(cx-1,cy+i*gap-4,2,8,c1);
            }
            Fill(cx-1.5f,cy-1.5f,3,3,c1);
            if (round.Near!=null || round.Zone!=null)
            {
                string prompt=round.Zone==null?(round.Near.core?"按住 E 取核心 · 触发追击":"按住 E 搜索"):round.Bag.Count==0?"携带物资后撤离":
                    "按住 E 撤离    "+Mathf.CeilToInt((1-round.Progress)*rules.exitSeconds)+" 秒";
                Fill(cx-130,height*.74f,260,53,panel);
                Center(cx-130,height*.74f,260,45,prompt,19,white);
                Fill(cx-130,height*.74f+49,260*round.Progress,4,orange);
            }
            Fill(25,height-127,277,102,panel);
            Text(40,height-122,142,37,round.Role.name+"    "+round.Hp+" HP",17,white,true);
            Text(182,height-122,104,37,"Q  治疗 × "+round.Kits,15,mint,true,TextAnchor.MiddleRight);
            Fill(41,height-80,244,5,muted);
            Fill(41,height-80,244f*round.Hp/round.MaxHp,5,mint);
            Text(40,height-68,252,34,"背包   "+round.Bag.Count+" / "+round.Capacity+"       价值   "+round.Value,17,gold);
            Fill(width-268,height-127,243,102,panel);
            Text(width-254,height-121,214,37,round.Weapon.name,16,white,true,TextAnchor.MiddleRight);
            Text(width-254,height-86,214,47,round.Reload>0?"换弹中  "+round.Reload.ToString("0.0"):round.Ammo+" / "+round.Reserve,28,white,true,TextAnchor.MiddleRight);
            Fill(cx-253,height-47,506,30,backdrop);
            Center(cx-253,height-47,506,30,"Shift 冲刺     R 换弹     E 交互     M 地图     P 暂停",14,white);
            if(round.Reload>0)
            {
                Fill(cx-78,cy+59,156,5,slate);
                Fill(cx-78,cy+59,156*(1-round.Reload/round.ReloadSeconds),5,gold);
            }
            if (round.Hurt>0) Fill(0,0,width,height,new Color(1,0,0,round.Hurt*.25f));
        }

        void DrawInstruments(float cx,float cy)
        {
            Marker nearest=field.exits[0];
            foreach(var exit in field.exits)
                if((exit.position-round.Eye).sqrMagnitude<(nearest.position-round.Eye).sqrMagnitude) nearest=exit;
            bool carrying=round.Bag.Count>0;
            var to=(carrying?nearest.position:round.Core.position)-round.Eye;
            float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
            string tag=round.Zone!=null && carrying?"已进入 "+round.Zone.name:
                carrying?"撤离 "+nearest.id+"   /   "+Mathf.RoundToInt(to.magnitude)+" m":"搜寻橙色物资箱";
            Fill(cx-179,21,358,55,panel);
            Center(cx-150,25,300,26,tag,17,white);
            Fill(cx-143,62,286,2,slate);
            for(int j=-6;j<=6;j++) Fill(cx+23*j,58,1,8,muted);
            Fill(cx+Mathf.Clamp(bearing,-90,90)*1.53f-4,56,8,12,carrying?mint:violet);
            if (carrying)
            {
                string dir=Mathf.Abs(bearing)<15?"前方":Mathf.Abs(bearing)>150?"后方":bearing>0?"向右":"向左";
                Text(cx+105,24,70,28,dir,13,mint,true);
            }
            Fill(25,202,220,63,panel);
            Text(37,206,199,27,round.HasCore?"核心已入包   +2000":"核心   /   "+round.Site.name,15,violet,true);
            Text(37,233,195,25,"击落   "+Math.Min(3,round.Kills)+" / 3     撤离赏金  +600",14,round.Bonus>0?gold:muted);
            float y=height-100;
            Ability(cx-135,y,"C   闪避",round.DashCooldown,rules.mobility.dashCooldown,orange);
            Ability(cx+6,y,"F   扫描",round.ScanCooldown,rules.mobility.scanCooldown,cyan);
            if(round.Scan>0)
            {
                float h=(1-round.ScanFraction)*height*4;
                if(h<height) Fill(0,h,width,4,new Color(.12f,.84f,.95f,.48f));
                Text(27,267,214,27,"全域扫描    "+round.Scan.ToString("0.0")+" s",16,cyan,true);
            }
            if(round.ThreatTime>0)
            {
                var mat=GUI.matrix;
                GUIUtility.RotateAroundPivot(round.ThreatAngle-round.Yaw,new Vector2(cx,cy));
                Fill(cx-29,cy-118,58,6,new Color(1,.22f,.12f,round.ThreatTime));
                GUI.matrix=mat;
            }
            if(round.HitTime>0)
            {
                var mat=GUI.matrix;
                GUIUtility.RotateAroundPivot(45,new Vector2(cx,cy));
                var color=round.Destroyed?orange:white;
                for(int s=-1;s<=1;s+=2)
                {
                    Fill(cx+s*13-5,cy-1,10,2.5f,color);
                    Fill(cx-1,cy+s*13-5,2.5f,10,color);
                }
                GUI.matrix=mat;
                var p=cam.WorldToScreenPoint(round.HitPoint);
                if(p.z>0) Text(p.x/scale+32,height-p.y/scale-65+round.HitTime*60,138,32,
                    (round.Destroyed?"击落  ":"")+round.HitDamage,20,color,true);
            }
        }

        void Ability(float x,float y,string name,float remaining,float cooldown,Color tint)
        {
            Fill(x,y,129,39,panel);
            Center(x,y,129,36,remaining>0?name+"  "+remaining.ToString("0.0"):name,15,remaining>0?muted:tint);
            Fill(x,y+36,129*(1-remaining/cooldown),3,tint);
        }

        void Ping(Vector3 point,Color tint)
        {
            var p=cam.WorldToScreenPoint(point);
            if(p.z<=0)return;
            float x=p.x/scale,y=height-p.y/scale;
            var mat=GUI.matrix;
            GUIUtility.RotateAroundPivot(45,new Vector2(x,y));
            Fill(x-5,y-5,10,10,tint);
            Fill(x-3,y-3,6,6,ink);
            GUI.matrix=mat;
        }

        void Mark(Vector3 pos,string title,Color color)
        {
            var p=cam.WorldToScreenPoint(pos);
            if (p.z<0) return;
            if(p.x<0 || p.x>Screen.width) return;
            float x=Mathf.Clamp(p.x/scale-49,6,width-104),y=height-p.y/scale-12;
            if(color==mint)y=Mathf.Min(height/2-86,y);
            if(color==violet)y=Mathf.Min(height/2-121,y);
            Fill(x,y,98,24,panel);Center(x,y,98,24,title,14,color);
        }

        void Radar(float left,float top,float pixels)
        {
            float k=pixels/120;
            Fill(left,top,pixels,136*k,panel);
            float X(float x)=>left+(60+x)*k;
            float Y(float z)=>top+(93-z)*k;
            foreach (var b in field.cover)
            {
                if (b.type=="tree") continue;
                Fill(X(b.x-b.w/2),Y(b.z+b.d/2),b.w*k,b.d*k,new Color(.3f,.4f,.43f));
            }
            foreach (var chest in round.Chests)
                if(!chest.open)
                {
                    float size=chest.core?3.5f:2;
                    Fill(X(chest.position.x)-size*k,Y(chest.position.z)-size*k,size*2*k,size*2*k,
                        chest.core?violet:chest.loot.pool=="rare"?gold:orange);
                }
            foreach (var b in round.Bots)
                if (b.hp>0 && (b.alert || round.Scan>0)) Fill(X(b.position.x)-2*k,Y(b.position.z)-2*k,4*k,4*k,b.jam>0?cyan:Color.red);
            foreach (var e in field.exits)
                Center(X(e.position.x)-12,Y(e.position.z)-12,24,24,e.id,18,mint);
            float a=round.Yaw*Mathf.Deg2Rad;
            float px=X(round.Eye.x),py=Y(round.Eye.z);
            Fill(px-3*k,py-3*k,6*k,6*k,white);
            Fill(px+Mathf.Sin(a)*6*k-k,py-Mathf.Cos(a)*6*k-k,2*k,2*k,orange);
        }
    }
}
