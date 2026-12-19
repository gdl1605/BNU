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

        static void Turn(float angle,Vector2 anchor)
        {
            // Keep pivots in the same logical pixel space as the 1280-wide HUD.
            var p=new Vector3(anchor.x,anchor.y,0);
            GUI.matrix=GUI.matrix*Matrix4x4.Translate(p)*Matrix4x4.Rotate(Quaternion.Euler(0,0,angle))*Matrix4x4.Translate(-p);
        }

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
            if (mode==ScreenMode.Action) { Hud();if(round.SearchActive) SearchHud();return; }
            if (mode==ScreenMode.Airlift)
            {
                Fill(0,0,width,36,ink);
                Fill(0,height-36,width,36,ink);
                Fill(48,height-144,278,76,backdrop);
                Fill(48,height-144,4,76,mint);
                Text(68,height-137,233,34,"接应完成     /     "+round.Zone.id+" 区",19,mint,true);
                Text(68,height-104,236,28,"物资已带出     + "+round.Payout,16,white,true);
                return;
            }
            Fill(0,0,width,height,new Color(0,.035f,.06f,.72f));
            float x=width/2-300,y=height/2-238;
            if (mode==ScreenMode.Map) { TacticalMap();return; }
            Fill(x,y,600,476,panel); Fill(x,y,600,3,orange);
            if (mode==ScreenMode.Paused)
            {
                Text(x+38,y+29,500,64,"行动暂停",36,white,true);
                Text(x+38,y+117,540,176,"WASD 移动     Shift 冲刺     鼠标转向\n左键开火     右键瞄准     R 换弹     Q 治疗\n空格 跳跃或攀箱    1 枪     3 切刀     M 地图     Esc 暂停\n\nX 蹲伏或滑铲    T 切目标     C 闪避     F 扫描     E 交互",18,muted);
                SettingsRow(x+38,y+300);
                if (Button(x+38,y+375,250,56,"继续行动",true)) SetMode(ScreenMode.Action);
                if (Button(x+308,y+375,250,56,"放弃本局物资")) {round.Result=Outcome.Abandoned;Finish();}
                return;
            }
            bool win=round.Result==Outcome.Extracted;
            string msg=win?"撤离成功":round.Result==Outcome.Timeout?"信号中断":
                round.Result==Outcome.Abandoned?"放弃行动":"行动失败";
            Text(x+38,y+20,524,49,(win?"EXTRACTED":"MISSION ENDED")+(round.HighRisk?"     /     高危合约":"     /     标准行动"),16,orange,true);
            Text(x+38,y+64,524,60,msg,38,white,true);
            Text(x+38,y+136,524,57,"用时  "+Clock(round.Clock)+"     击落  "+round.Kills+"     击败对手  "+round.RivalKills+"     弱点  "+round.PrecisionHits,17,muted);
            Text(x+38,y+195,524,58,win?"回收币    +"+round.Payout:"物资损失    "+round.Value,25,gold,true);
            Text(x+38,y+243,524,34,(round.HasManuscript?"手稿  ":"")+(round.HasCore?"核心   ":"")+(round.HasAirdropCargo?"空投   ":"")+"物资 "+round.Value+"     赏金 "+(win?round.Bonus:0)+(win && round.HighRisk?"     ×1.6":""),16,round.HasCore?violet:muted);
            Text(x+38,y+278,524,58,"仓库余额    "+profile.credits+"      累计撤离    "+profile.escapes+" / "+profile.runs,18,muted);
            if (Button(x+38,y+375,250,56,"再次行动",true)) StartRound();
            if (Button(x+308,y+375,250,56,"返回大厅")) SetMode(ScreenMode.Lobby);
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
            Text(x+35,y+95,675,98,"空格跳跃或攀箱，冲刺按 X 滑铲。左键射击，右键瞄准。\n1 切枪，3 切刀，滚轮切换。刀的左键横斩，右键重刺。\nX 蹲伏，R 换弹，Q 治疗，C 闪避，F 扫描，M 地图，T 切目标。",18,white);
            Text(x+35,y+218,665,86,"靠近橙色箱子按住 E，扫描后自动入包。满包时自动保留价值高的物品。\n核心价值 2000，取得后触发追击。到 A 或 B 区按住 E 四秒撤离。\n击落 3 架再撤离可获赏金 600。高危合约限时 3 分钟，收益 ×1.6。",18,gold);
            Text(x+35,y+324,660,35,"空投第 25 秒落地。射击敌机传感器可造成 1.6 倍伤害。",17,cyan);
            SettingsRow(x+35,y+380);
            if (Button(x+35,y+464,190,52,"返回大厅",true)) showingHelp=false;
            Text(x+246,y+455,460,23,"校园模型改编自 Xiang-Sanshan《风过木铎》 · CC BY 4.0",14,muted);
            if(Button(x+246,y+486,206,32,"校园原作")) Application.OpenURL("https://github.com/Xiang-Sanshan/bnu-jingshi-blender");
            if(Button(x+465,y+486,186,32,"许可与修改记录")) Application.OpenURL("https://github.com/gdl1605/BNU/blob/project/extraction/docs/project/README.md");
        }

        void Hud()
        {
            float cx=width*.5f,cy=height*.5f;
            if(!round.SearchActive) {if(!round.Mantling)Sight(cx,cy);Radar(22,22,136);}
            DrawInstruments(cx,cy);
            Fill(width-129,22,107,43,backdrop);
            Center(width-129,22,107,43,Clock(round.TimeLeft),21,round.TimeLeft<31?frontRed:white);
            if(round.HighRisk)Center(width-135,65,120,28,"高危 ×1.6",14,frontRed);
            if(!round.SearchActive)
            {
                foreach (var c in round.Chests)
                {
                    if(c.open || c==round.Near || round.Aiming) continue;
                    if(c==guidedCache)
                    {
                        var p=c.position+Vector3.up*(1.35f+.055f*Mathf.Sin(round.Clock*4));
                        var m=cam.WorldToScreenPoint(p);
                        if(m.z>0)
                        {
                            Ping(p,c.archive?gold:orange);
                            float x=m.x/scale,y=height-m.y/scale;
                            Fill(x-1,y+8,2,Mathf.Clamp(88/m.z,4,22),c.archive?gold:orange);
                        }
                    }
                    else if(!c.archive && (round.Scan>0 || (c.position-round.Eye).sqrMagnitude<56))
                        Ping(c.position+Vector3.up*1.43f,c.core?violet:c.loot.pool=="rare"?gold:orange);
                }
                foreach (var b in round.Bots)
                {
                    if (b.hp<=0) continue;
                    if (b.alert || b.jam>0)
                    {
                        var pos=b.position+Vector3.up*1.12f;
                        var p=cam.WorldToScreenPoint(pos);
                        if (p.z<=0) continue;
                        float px=p.x/scale,py=height-p.y/scale;
                        if(px<35 || px>width-35 || py<102 || py>height-105 || px<174 && py<186)continue;
                        float size=b.spec.id=="heavy"?68:50;
                        if(Mathf.Abs(px-cx)<60 && Mathf.Abs(py-cy)<38)py=cy-43;
                        Fill(px-size*.5f-1,py-1,size+2,6,ink);
                        var tint=b.jam>0?cyan:b.spec.id=="hunter"?violet:frontRed;
                        Fill(px-size*.5f,py,size*b.hp/b.maxHp,4,tint);
                        if(b.warning)Fill(px-size*.5f,py+6,size*(1-b.timer/rules.operation.warningSeconds),2,b.committed?frontRed:orange);
                        else if(b.jam>0)Center(px-36,py-25,72,24,"干扰",14,cyan);
                    }
                    else if(round.Scan>0) Ping(b.position,orange);
                }
                if (!round.Aiming && !round.AtExit && (waypoint!=null || round.Returning))
                    Ping(round.Destination+Vector3.up*2.2f,round.PathColor);
                DrawRivals(cx,cy);
                Incoming(cx,cy);
                if (round.Grounded && (round.Near!=null || round.AtExit))
                {
                    string prompt=round.AtExit?"按住 E 撤离    "+Mathf.CeilToInt((1-round.Progress)*rules.exitSeconds)+" 秒":
                        round.Near.roof?"按住 E 搜情报匣":round.Near.archive?(round.ArchiveOpening>=1?"按住 E 搜索":"按住 E 开启密匣"):round.Near.rivalPack?"按住 E 搜背包":round.Near.airdrop?"按住 E 搜空投":round.Near.core && !round.HasCore?"按住 E 取回声核心":"按住 E 搜索";
                    var tint=round.AtExit?mint:round.Near.archive?gold:orange;
                    Fill(cx-125,height*.73f,250,50,panel);
                    Center(cx-125,height*.73f,250,48,prompt,20,white);
                    Fill(cx-125,height*.73f+47,250,3,slate);
                    Fill(cx-125,height*.73f+47,250*round.Progress,3,tint);
                }
                else if(round.FindLedge(out _,out _) && !round.Aiming)
                {
                    Fill(cx-92,height*.73f,184,40,backdrop);
                    Center(cx-92,height*.73f,184,40,"空格   翻上箱顶",18,gold);
                }
                else if(round.Clock<9 && round.Steps<2 && !round.Aiming && !round.Mantling)
                {
                    Fill(cx-137,height*.72f,274,38,backdrop);
                    Center(cx-137,height*.72f,274,38,"WASD 移动    ·    鼠标转向",16,white);
                }
            }
            Fill(22,height-117,283,95,backdrop);
            Text(40,height-118,142,37,round.Role.name+"    "+round.Hp+" HP",17,white,true);
            Text(182,height-118,104,37,"Q  治疗 × "+round.Kits,15,mint,true,TextAnchor.MiddleRight);
            Fill(41,height-80,244,5,muted);
            Fill(41,height-80,244f*round.Hp/round.MaxHp,5,mint);
            Text(40,height-68,252,34,"背包   "+round.Bag.Count+" / "+round.Capacity+"       价值   "+round.Value,17,gold);
            Fill(width-265,height-117,243,95,backdrop);
            if(round.Blade)
            {
                Text(width-254,height-117,214,37,"折光   /   战术刀",18,orange,true,TextAnchor.MiddleRight);
                Text(width-254,height-81,214,36,"左键 横斩   /   右键 重刺",16,white,true,TextAnchor.MiddleRight);
                Fill(width-248,height-43,207*(1-round.CutTime/round.CutDuration),3,orange);
            }
            else
            {
                Text(width-254,height-121,214,37,round.Weapon.name,16,white,true,TextAnchor.MiddleRight);
                Text(width-254,height-86,214,47,round.Reload>0?"换弹中  "+round.Reload.ToString("0.0"):round.Ammo+" / "+round.Reserve,28,round.Ammo==0?orange:white,true,TextAnchor.MiddleRight);
            }
            if(!round.SearchActive && round.Crouched)
                Center(cx-90,height-84,180,25,round.Sliding?"滑铲":"蹲伏中",14,mint);
            else if(round.Sprinting && !round.AtExit && round.Near==null && !round.OnContainer && round.Steps<36)
                Center(cx-90,height-84,180,25,"X  滑铲",14,white);
            if(round.Reload>0)
            {
                Fill(cx-78,cy+59,156,5,slate);
                Fill(cx-78,cy+59,156*(1-round.Reload/round.ReloadSeconds),5,gold);
            }
            if (round.Hurt>0) Fill(0,0,width,height,new Color(1,0,0,round.Hurt*.25f));
        }

        void DrawInstruments(float cx,float cy)
        {
            if(!round.SearchActive)
            {
                var to=round.FirstTurn()-round.Eye;
                float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
                var tint=round.AtExit?mint:round.PathColor;
                bool atCase=round.Near!=null && (round.Near.archive || !round.Returning && waypoint==null);
                string title=round.AtExit?"已进入撤离区":atCase?(round.Near.roof?"箱顶情报匣":round.Near.archive?"校史密匣    "+round.Archive.loot.value:round.Near.rivalPack?"发现对手背包":"发现物资箱"):objective;
                string hint=Mathf.Abs(bearing)<19?"向前":Mathf.Abs(bearing)>152?"转身":bearing>0?"向右":"向左";
                Fill(cx-171,22,342,48,backdrop);
                Fill(cx-171,22,4,48,tint);
                if(round.Mantling)Center(cx-171,22,342,48,"正在攀爬",18,gold);
                else if(atCase || round.AtExit) Center(cx-171,22,342,48,title,18,white);
                else
                {
                    Text(cx-151,22,222,48,title+"   "+Range(round.Destination)+" m",18,white,true);
                    var prior=GUI.matrix;var center=new Vector2(cx+78,46);
                    Turn(bearing,center);
                    MapLine(center-new Vector2(0,9),center+new Vector2(-7,1),2.3f,tint);
                    MapLine(center-new Vector2(0,9),center+new Vector2(7,1),2.3f,tint);
                    Fill(center.x-1,center.y-8,2,18,tint);
                    GUI.matrix=prior;
                    Text(cx+93,22,60,48,hint,15,tint,true,TextAnchor.MiddleRight);
                }
                if(round.NoticeTime>0 && !round.AtExit && !atCase && !round.Mantling)
                {
                    float labelWidth=Mathf.Clamp(round.Notice.Length*15+26,176,444);
                    Fill(cx-labelWidth/2,79,labelWidth,31,backdrop);
                    Center(cx-labelWidth/2,79,labelWidth,31,round.Notice,15,gold);
                }
                if(round.ArchiveAlarm>0 && !round.AtExit)
                {
                    Fill(width-233,96,211,34,backdrop);
                    Center(width-233,96,211,34,"档案馆警报   "+Mathf.CeilToInt(round.ArchiveAlarm)+" 秒",15,gold);
                }
                float y=height-57;
                if(round.Hp<round.MaxHp*.46f && round.Kits>0)
                    Center(cx-120,y-35,240,30,"按 Q 治疗",16,mint);
                if(!round.AtExit && round.Near==null && !round.Aiming && !round.InArchive && !round.Mantling)
                {
                    Ability(cx-118,y,"C 闪避",round.DashCooldown,rules.mobility.dashCooldown,orange);
                    Ability(cx+2,y,"F 扫描",round.ScanCooldown,rules.mobility.scanCooldown,cyan);
                }
            }
            if(round.Scan>0)
            {
                float h=(1-round.ScanFraction)*height*4;
                if(h<height) Fill(0,h,width,4,new Color(.12f,.84f,.95f,.48f));
                Text(24,177,208,27,"全域扫描    "+round.Scan.ToString("0.0")+" s",16,cyan,true);
            }
            if(round.ThreatTime>0)
            {
                var mat=GUI.matrix;
                Turn(round.ThreatAngle-round.Yaw,new Vector2(cx,cy));
                Fill(cx-29,cy-118,58,6,new Color(1,.22f,.12f,round.ThreatTime));
                GUI.matrix=mat;
            }
            if(round.HitTime>0)
            {
                var mat=GUI.matrix;
                Turn(45,new Vector2(cx,cy));
                var color=round.Critical?gold:round.Destroyed?orange:white;
                for(int s=-1;s<=1;s+=2)
                {
                    Fill(cx+s*13-5,cy-1,10,2.5f,color);
                    Fill(cx-1,cy+s*13-5,2.5f,10,color);
                }
                GUI.matrix=mat;
                var p=cam.WorldToScreenPoint(round.HitPoint);
                if(p.z>0) Text(Mathf.Clamp(p.x/scale+32,21,width-160),Mathf.Clamp(height-p.y/scale-65+round.HitTime*60,137,height-151),138,32,
                    (round.Critical?"弱点  ":round.Destroyed?(round.RivalHit?"击败  ":"击落  "):"")+round.HitDamage,20,color,true);
            }
        }

        void Ability(float x,float y,string name,float remaining,float cooldown,Color tint)
        {
            Fill(x,y,115,34,backdrop);
            Center(x,y,115,32,remaining>0?name+"  "+remaining.ToString("0.0"):name,15,remaining>0?muted:tint);
            Fill(x,y+32,115*(1-remaining/cooldown),3,tint);
        }

        void Ping(Vector3 point,Color tint)
        {
            var p=cam.WorldToScreenPoint(point);
            if(p.z<=0)return;
            float x=p.x/scale,y=height-p.y/scale;
            var mat=GUI.matrix;
            Turn(45,new Vector2(x,y));
            Fill(x-5,y-5,10,10,tint);
            Fill(x-3,y-3,6,6,ink);
            GUI.matrix=mat;
        }

    }
}
