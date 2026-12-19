using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        // Shared palette fields are also consumed by the extraction HUD.
        readonly Color cyan=new Color(.49f,.78f,.86f);
        readonly Color violet=new Color(.79f,.66f,.91f);
        readonly Color slate=new Color(.105f,.145f,.17f);
        readonly Color backdrop=new Color(.025f,.039f,.048f,.80f);

        void IconDuel(float x,float y,Color tint,int side)
        {
            Color fine=new Color(tint.r,tint.g,tint.b,.65f);
            FrameLine(x-15,y-10,30,20,fine);
            Stroke(x-7,y-3,x+7,y+3,1,fine);
            Stroke(x-7,y+3,x+7,y-3,1,fine);
            foreach(int s in new[]{-1,1})foreach(int e in new[]{-1,1})
            {
                Stroke(x+s*13,y+e*6,x+s*28,y+e*15,2,fine);
                FrameLine(x+s*28-8,y+e*15-3,16,6,fine);
            }
            Fill(x-3,y-2,6,4,tint);
        }
        void DuelControls(float x,float y,bool second)
        {
            Keycap(x,y,second?64:58,second?"方向键":"WASD");
            Text(x+70,y-1,39,25,"移动",14,muted);
            Keycap(x+116,y,25,second?"K":"F");
            Text(x+150,y-1,38,25,"射击",14,muted);
            Keycap(x+200,y,25,second?"L":"G");
            Text(x+234,y-1,41,25,"闪避",14,muted);
        }
        void ArenaMenu()
        {
            GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
            Fill(0,0,width,height,backdrop);
            float x=(width-1096)*.5f,y=(height-576)*.5f;
            Text(x,y,640,57,"木铎竞技场",42,white,true);
            Text(x,y+66,690,31,"自动瞄准对手。利用掩体和闪避，控制射击热量。",17,muted);
            Text(x+834,y+10,122,25,"累计对战",13,muted);
            Text(x+966,y+10,130,25,"蓝方胜场",13,muted,false,TextAnchor.MiddleRight);
            Text(x+834,y+36,122,42,profile.duels.ToString(),28,white,true);
            Text(x+966,y+36,130,42,profile.blueWins.ToString(),28,white,true,TextAnchor.MiddleRight);
            Rule(x,y+119,1096);
            for(int modeIndex=0;modeIndex<2;modeIndex++)
            {
                bool solo=modeIndex==0;
                float bx=x+modeIndex*560,by=y+146;
                var tint=solo?cyan:orange;
                var rect=new Rect(bx,by,536,286);
                bool hover=rect.Contains(Event.current.mousePosition);
                SurfaceBox(bx,by,536,286,hover);
                if(hover)FrameLine(bx,by,536,286,new Color(white.r,white.g,white.b,.22f));
                Keycap(bx+25,by+29,27,solo?"1":"2");
                Text(bx+65,by+17,352,47,solo?"人机挑战":"同屏双人",28,white,true);
                IconDuel(bx+476,by+42,tint,solo?1:-1);
                Text(bx+25,by+70,485,29,solo?"电脑控制橙方，独自练习走位与控温。":"两人共用一台电脑，使用同一套键盘。",15,muted);
                Text(bx+25,by+115,48,25,"蓝方",14,cyan,true);
                DuelControls(bx+83,by+116,false);
                Text(bx+25,by+159,48,25,"橙方",14,orange,true);
                if(solo)Text(bx+83,by+159,397,26,"自动追踪    避开弹道    争夺核心",14,muted);
                else DuelControls(bx+83,by+160,true);
                bool start=Button(bx+24,by+218,488,47,solo?"开始挑战":"开始同屏对战",solo);
                if(start || GUI.Button(new Rect(bx,by,536,207),GUIContent.none,GUIStyle.none))
                    {StartDuel(solo);return;}
            }
            Text(x,y+456,197,27,"每局 45 秒",16,white,true);
            Text(x+233,y+456,199,27,"先赢两局获胜",16,white,true);
            Text(x+490,y+456,606,27,"拾取核心  +20 生命    火力强化 4 秒",15,gold,false,TextAnchor.MiddleRight);
            Text(x,y+488,1096,25,"超时比较剩余生命，平局加赛。松开射击可加快散热。",14,muted);
            if(Button(x,y+536,178,40,"返回大厅")){SetMode(ScreenMode.Lobby);return;}
            Text(x+215,y+543,300,24,"Esc  返回大厅",13,muted);
        }
        void PilotHud(Duel.Pilot p)
        {
            bool left=p.team==0;
            Color tint=left?cyan:orange;
            float x=left?30:width-326,y=22;
            SurfaceBox(x,y,296,79);
            Fill(x+14,y+15,3,11,tint);
            Text(x+25,y+6,170,25,left?"蓝方":duel.Solo?"橙方 · 电脑":"橙方",15,tint,true);
            Text(x+201,y+3,79,32,p.hp.ToString(),24,p.hp<=25?orange:white,true,TextAnchor.MiddleRight);
            Fill(x+15,y+36,265,4,new Color(.61f,.69f,.72f,.16f));
            Fill(x+15,y+36,265*Mathf.Clamp01(p.hp/100f),4,p.hit>0?white:tint);
            Fill(x+15,y+44,265,2,new Color(.61f,.69f,.72f,.10f));
            Fill(x+15,y+44,265*Mathf.Clamp01(p.heat),2,p.overheat>0?orange:gold);
            string state=p.overheat>0?"过热  "+p.overheat.ToString("0.0")+" 秒":
                p.power>0?"强化  "+p.power.ToString("0.0")+" 秒":"武器就绪";
            Text(x+15,y+51,155,21,state,13,p.overheat>0||p.power>0?gold:muted);
            Text(x+165,y+51,115,21,p.shift>0?"闪避  "+p.shift.ToString("0.0")+" 秒":"闪避就绪",13,
                p.shift>0?muted:tint,false,TextAnchor.MiddleRight);
            var point=cam.WorldToScreenPoint(new Vector3(p.pos.x,2f,p.pos.y));
            if(point.z>0 && p.hp>0)
            {
                float px=point.x/scale,py=height-point.y/scale-8;
                Fill(px-22,py,44,3,new Color(.03f,.06f,.07f,.68f));
                Fill(px-22,py,44*Mathf.Clamp01(p.hp/100f),3,tint);
            }
        }
        void DuelRoundScore(float cx,float y)
        {
            SurfaceBox(cx-115,y,230,78);
            Text(cx-98,y+6,49,37,duel.Players[0].wins.ToString(),28,cyan,true,TextAnchor.MiddleCenter);
            Text(cx+49,y+6,49,37,duel.Players[1].wins.ToString(),28,orange,true,TextAnchor.MiddleCenter);
            Text(cx-54,y+5,108,36,Clock(duel.TimeLeft),25,duel.TimeLeft<=10?orange:white,true,TextAnchor.MiddleCenter);
            Text(cx-94,y+45,188,23,"第 "+duel.Number+" 局   ·   两胜制",13,muted,false,TextAnchor.MiddleCenter);
        }
        void DuelOverlay(bool pause)
        {
            float cx=width*.5f,cy=height*.5f,x=cx-312,y=cy-211;
            Fill(0,0,width,height,new Color(.017f,.027f,.033f,.68f));
            SurfaceBox(x,y,624,422,true);
            Text(x+32,y+24,560,25,"木铎竞技场  ·  "+(duel.Solo?"人机挑战":"同屏双人"),14,muted);
            Text(x+32,y+66,560,51,pause?"对战暂停":duel.Winner==0?"蓝方获胜":"橙方获胜",35,white,true);
            string note=pause?"继续后回到当前回合。":duel.Solo?(duel.Winner==0?"本次挑战完成。":"本次挑战结束。"):
                "本场对战结束。";
            Text(x+32,y+121,560,26,note,16,muted);
            Rule(x+32,y+166,560);
            for(int i=0;i<2;i++)
            {
                float sx=x+32+i*284;
                Text(sx,y+187,200,24,i==0?"蓝方":duel.Solo?"橙方 · 电脑":"橙方",15,i==0?cyan:orange);
                Text(sx,y+220,196,47,duel.Players[i].wins.ToString(),34,white,true);
                Text(sx+61,y+234,122,25,"赢得回合",14,muted);
                if(!pause && duel.Winner==i)
                    Text(sx+182,y+188,93,24,"胜方",13,mint,true,TextAnchor.MiddleRight);
            }
            Rule(x+32,y+289,560);
            if(Button(x+32,y+314,274,51,pause?"继续对战":"再战一场",true))
            {
                if(pause)SetMode(ScreenMode.Arena);else StartDuel(duel.Solo);
                return;
            }
            if(Button(x+320,y+314,272,51,"返回竞技场")){SetMode(ScreenMode.ArenaMenu);return;}
            Text(x+32,y+378,560,23,pause?"P 或 Esc  继续对战":"双方使用相同装备",13,muted,false,TextAnchor.MiddleCenter);
        }
        void ArenaHud()
        {
            float cx=width*.5f,cy=height*.5f;
            PilotHud(duel.Players[0]);PilotHud(duel.Players[1]);DuelRoundScore(cx,22);
            if(mode==ScreenMode.ArenaPause || mode==ScreenMode.ArenaResult)
                {DuelOverlay(mode==ScreenMode.ArenaPause);return;}
            Fill(0,height-58,width,58,new Color(.035f,.05f,.059f,.74f));
            DuelControls(30,height-38,false);
            if(duel.Solo)Text(width-310,height-39,280,26,"橙方由电脑控制",14,muted,false,TextAnchor.MiddleRight);
            else DuelControls(width-307,height-38,true);
            string core=duel.CoreTime<=0?"争夺场中核心":"核心 "+Mathf.CeilToInt(duel.CoreTime)+" 秒后出现";
            Text(cx-162,height-57,324,25,core,13,duel.CoreTime<=0?gold:muted,false,TextAnchor.MiddleCenter);
            Keycap(cx-49,height-31,24,"P");
            Text(cx-17,height-33,82,27,"暂停",14,muted);
            if(GUI.Button(new Rect(cx-66,height-33,132,30),GUIContent.none,GUIStyle.none))
                {SetMode(ScreenMode.ArenaPause);return;}
            if(duel.CalloutTime>0)
            {
                SurfaceBox(cx-219,113,438,32);
                Text(cx-207,114,414,29,duel.Callout,15,gold,false,TextAnchor.MiddleCenter);
            }
            if(duel.Ready>0 || duel.Intermission>0)
            {
                float x=cx-148,y=cy-63;
                SurfaceBox(x,y,296,126,true);
                if(duel.Ready>0)
                {
                    Text(x+20,y+17,256,26,"即将开始",15,muted,false,TextAnchor.MiddleCenter);
                    Text(x+20,y+49,256,52,Mathf.CeilToInt(duel.Ready).ToString(),34,white,true,TextAnchor.MiddleCenter);
                }
                else
                {
                    Text(x+16,y+20,264,34,duel.Winner==0?"蓝方赢下本局":duel.Winner==1?"橙方赢下本局":"平局加赛",23,white,true,TextAnchor.MiddleCenter);
                    Text(x+20,y+67,256,31,duel.Players[0].wins+"  :  "+duel.Players[1].wins,24,duel.Winner==0?cyan:duel.Winner==1?orange:muted,true,TextAnchor.MiddleCenter);
                }
            }
        }
    }
}
