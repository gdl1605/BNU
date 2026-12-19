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
            if (mode==ScreenMode.Lobby||mode==ScreenMode.Loadout)
            {
                GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                if (mode==ScreenMode.Lobby) Lobby(); else Loadout();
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
                Text(x+400,y+395,255,38,"物资价值   "+round.Value,19,gold,true);
                if (Button(x+400,y+446,238,55,"继续行动",true)) SetMode(ScreenMode.Action);
                return;
            }
            Fill(x,y,600,476,panel); Fill(x,y,600,3,orange);
            if (mode==ScreenMode.Paused)
            {
                Text(x+38,y+29,500,64,"行动暂停",36,white,true);
                Text(x+38,y+117,540,176,"WASD 移动     Shift 冲刺     鼠标转向\n左键开火     右键瞄准     R 换弹     Q 治疗\nM 地图与背包     Esc 暂停\n\n按住 E 搜索，携带物资进入绿色区域后按住 E 撤离。",18,muted);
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
            Text(x+38,y+195,524,58,win?"回收币    +"+round.Value:"物资损失    "+round.Value,25,gold,true);
            Text(x+38,y+264,524,58,"仓库余额    "+profile.credits+"      累计撤离    "+profile.escapes+" / "+profile.runs,18,muted);
            if (Button(x+38,y+375,250,56,"再次行动",true)) StartRound();
            if (Button(x+308,y+375,250,56,"返回大厅")) SetMode(ScreenMode.Lobby);
        }

        void Lobby()
        {
            for(int i=0;i<80;i++)
                Fill(i*width/80f,0,width/80f,height,new Color(0,.04f,.06f,Mathf.Max(0,.58f-i*.011f)));
            float x=width*.064f,y=height*.32f;
            Text(x,28,510,46,"BNU    /    平行校园",22,white,true);
            Text(width-380,32,300,40,"仓库余额    "+profile.credits,20,gold,true,TextAnchor.MiddleRight);
            Text(x,y,700,32,"///   J I N G S H I    E X T R A C T I O N",15,orange,true);
            Text(x-4,y+35,700,115,"京师回收线",82,white,true);
            Text(x,y+162,620,36,"京师广场     /     单人搜打撤     /     "+Clock(rules.duration),20,white,true);
            if (Button(x,y+236,221,61,"开始行动      〉〉",true)) StartRound();
            if (Button(x+238,y+236,195,61,"战备仓库")) SetMode(ScreenMode.Loadout);
            var op=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var gun=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x,y+312,650,39,op.name+"   ·   "+op.role+"      /      "+gun.name,18,white);
            Text(x,height-70,960,47,"WASD 移动      鼠标瞄准射击      按住 E 搜索或撤离      M 地图      Esc 暂停",16,muted);
            Text(width-375,height-70,295,47,"UNITY     /     SECTOR 01",15,muted,true,TextAnchor.MiddleRight);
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
            Fill(cx-158,25,316,41,panel);
            Center(cx-158,25,316,41,round.Bag.Count==0?"搜索橙色物资箱":"带着物资前往 A 或 B 撤离区",17,white);
            Fill(width-157,25,132,41,panel);Center(width-157,25,132,41,Clock(round.TimeLeft),22,white);
            if (round.NoticeTime>0) Center(cx-260,85,520,36,round.Notice,17,gold);
            foreach (var c in round.Chests)
            {
                if(c.open || Vector3.Distance(c.position,round.Eye)>26 || c==round.Near) continue;
                Mark(c.position+Vector3.up*2.6f,c.drop?"残骸":c.loot.pool=="rare"?"稀有箱":"物资箱",orange);
            }
            foreach (var b in round.Bots)
                if (b.alert && b.hp>0) Mark(b.position+Vector3.up*1.35f,(b.timer<.6f?"锁定   ":"")+b.hp+" HP",new Color(1,.43f,.25f));
            if (round.Bag.Count>0 && round.Zone==null)
                foreach (var e in field.exits) Mark(e.position+Vector3.up*9,e.id+"   "+Mathf.RoundToInt(Vector3.Distance(e.position,round.Eye))+" m",mint);
            var c1=round.Target!=null?orange:white;
            for(int i=-1;i<=1;i+=2)
            {
                Fill(cx+i*11-4,cy-1,8,2,c1); Fill(cx-1,cy+i*11-4,2,8,c1);
            }
            Fill(cx-1.5f,cy-1.5f,3,3,c1);
            if (round.Near!=null || round.Zone!=null)
            {
                string prompt=round.Zone==null?"按住 E 搜索":round.Bag.Count==0?"携带物资后撤离":
                    "按住 E 撤离    "+Mathf.CeilToInt((1-round.Progress)*rules.exitSeconds)+" 秒";
                Fill(cx-130,height*.74f,260,53,panel);
                Center(cx-130,height*.74f,260,45,prompt,19,white);
                Fill(cx-130,height*.74f+49,260*round.Progress,4,orange);
            }
            Fill(25,height-127,277,102,panel);
            Text(40,height-122,252,37,round.Role.name+"     "+round.Hp+" HP       Q  治疗 × "+round.Kits,17,white,true);
            Fill(41,height-80,244,5,muted);
            Fill(41,height-80,244f*round.Hp/round.MaxHp,5,mint);
            Text(40,height-68,252,34,"背包   "+round.Bag.Count+" / "+round.Capacity+"       价值   "+round.Value,17,gold);
            Fill(width-268,height-127,243,102,panel);
            Text(width-254,height-121,214,37,round.Weapon.name,16,white,true,TextAnchor.MiddleRight);
            Text(width-254,height-86,214,47,round.Reload>0?"换弹中  "+round.Reload.ToString("0.0"):round.Ammo+" / "+round.Reserve,28,white,true,TextAnchor.MiddleRight);
            Center(cx-326,height-65,652,40,"Shift 冲刺   /   R 换弹   /   E 交互   /   M 地图与背包   /   Esc 暂停",14,white);
            if (round.Hurt>0) Fill(0,0,width,height,new Color(1,0,0,round.Hurt*.25f));
        }

        void Mark(Vector3 pos,string title,Color color)
        {
            var p=cam.WorldToScreenPoint(pos);
            if (p.z<0) return;
            float x=p.x/scale-49,y=height-p.y/scale-12;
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
                if (!chest.open) Fill(X(chest.position.x)-2*k,Y(chest.position.z)-2*k,4*k,4*k,chest.loot.pool=="rare"?gold:orange);
            foreach (var b in round.Bots)
                if (b.hp>0 && b.alert) Fill(X(b.position.x)-2*k,Y(b.position.z)-2*k,4*k,4*k,Color.red);
            foreach (var e in field.exits)
                Center(X(e.position.x)-12,Y(e.position.z)-12,24,24,e.id,18,mint);
            float a=round.Yaw*Mathf.Deg2Rad;
            float px=X(round.Eye.x),py=Y(round.Eye.z);
            Fill(px-3*k,py-3*k,6*k,6*k,white);
            Fill(px+Mathf.Sin(a)*6*k-k,py-Mathf.Cos(a)*6*k-k,2*k,2*k,orange);
        }
    }
}
