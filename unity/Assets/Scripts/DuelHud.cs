using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        readonly Color cyan=new Color(.29f,.91f,1);
        readonly Color violet=new Color(.91f,.61f,1);
        readonly Color slate=new Color(.1f,.155f,.19f);
        readonly Color backdrop=new Color(.01f,.035f,.056f,.79f);

        void IconDuel(float x, float y, Color tint, int side)
        {
            var m=GUI.matrix;
            GUIUtility.RotateAroundPivot(side*8,new Vector2(x,y));
            Fill(x-35,y-8,70,21,ink);
            Fill(x-24,y-14,48,18,tint);
            Fill(x-9,y-1,18,17,ink);
            Fill(x-5,y+4,10,5,white);
            for (int i=-1;i<=1;i+=2)
            {
                Fill(x+i*51-19,y-3,38,6,ink);
                Fill(x+i*63-8,y-11,16,20,tint);
                Fill(x+i*63-23,y-15,46,4,white);
                Fill(x+i*21-3,y+11,6,11,tint);
            }
            GUI.matrix=m;
        }

        void ArenaMenu()
        {
            GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
            Fill(0,0,width,height,backdrop);
            float x=width*.5f-496, y=height*.5f-280;
            Text(x,y,570,29,"///    DRONE  DUEL      /      01",16,orange,true);
            Text(x,y+33,700,78,"木铎竞技场",53,white,true);
            Text(x+610,y+72,380,30,"战绩    "+profile.duels+" 场      蓝方胜场    "+profile.blueWins,17,muted,true,TextAnchor.MiddleRight);
            Text(x,y+118,980,38,"自动瞄准对手。横移躲避弹道，松开射击散热。抢金色核心，恢复 20 生命并强化火力。",20,white);
            for(int i=0;i<2;i++)
            {
                float bx=x+i*506, by=y+182;
                var tint=i==0?cyan:orange;
                var area=new Rect(bx,by,486,250);
                bool hover=area.Contains(Event.current.mousePosition);
                Fill(bx,by,486,250,hover?Color.Lerp(panel,tint,.16f):panel);
                Fill(bx,by,486,4,tint);
                Text(bx+26,by+22,240,26,i==0?"01   /   VS   AI":"02   /   LOCAL   PVP",15,tint,true);
                Text(bx+25,by+56,360,54,i==0?"人机挑战":"同屏双人",34,white,true);
                IconDuel(bx+380,by+66,tint,i==0?1:-1);
                Text(bx+26,by+120,425,36,"蓝方     WASD 移动      F 射击      G 闪避",18,cyan,true);
                Text(bx+26,by+156,425,36,i==0?"橙方     AI 自动追踪，寻找空隙反击":"橙方     方向键移动      K 射击      L 闪避",18,orange,true);
                Text(bx+26,by+202,430,34,"按 "+(i+1)+" 或点击开始                 〉〉",17,white,true);
                if (GUI.Button(area,GUIContent.none,GUIStyle.none)) {StartDuel(i==0);return;}
            }
            Text(x,y+455,990,32,"每局 45 秒，率先赢得两局的一方获胜。超时按剩余生命判定，平局加赛。双方使用相同装备。",17,muted);
            if (Button(x,y+507,182,46,"返回大厅")) SetMode(ScreenMode.Lobby);
        }

        void PilotHud(Duel.Pilot p)
        {
            bool left=p.team==0;
            Color tint=left?cyan:orange;
            float x=left?28:width-392,y=19;
            Fill(x,y,364,94,panel);
            Fill(x,y,5,94,tint);
            Text(x+20,y+3,207,34,left?"蓝方   /   P1":duel.Solo?"橙方   /   AI":"橙方   /   P2",20,tint,true);
            Text(x+212,y+3,134,34,p.hp+"  HP",20,white,true,TextAnchor.MiddleRight);
            Fill(x+20,y+40,325,9,slate);
            Fill(x+20,y+40,325*p.hp/100f,9,p.hit>0?white:tint);
            Fill(x+20,y+54,325,4,slate);
            Fill(x+20,y+54,325*Mathf.Clamp01(p.heat),4,p.overheat>0?Color.red:gold);
            string stat=p.overheat>0?"过热 "+p.overheat.ToString("0.0")+" s":
                p.power>0?"超频 "+p.power.ToString("0.0")+" s":"武器就绪";
            Text(x+20,y+61,165,28,stat,15,p.overheat>0||p.power>0?gold:muted,true);
            Text(x+194,y+61,151,28,p.shift>0?"闪避 "+p.shift.ToString("0.0")+" s":"闪避就绪",15,
                p.shift>0?muted:tint,true,TextAnchor.MiddleRight);
            var pos=cam.WorldToScreenPoint(new Vector3(p.pos.x,2.0f,p.pos.y));
            float px=pos.x/scale,py=height-pos.y/scale-13;
            Fill(px-24,py-1,48,7,ink);
            Fill(px-23,py,46*p.hp/100f,5,tint);
        }

        void ArenaHud()
        {
            float cx=width/2,cy=height/2;
            PilotHud(duel.Players[0]); PilotHud(duel.Players[1]);
            Fill(cx-151,19,302,81,panel);
            Center(cx-140,27,59,51,duel.Players[0].wins.ToString(),38,cyan);
            Center(cx+81,27,59,51,duel.Players[1].wins.ToString(),38,orange);
            Center(cx-70,22,140,42,Clock(duel.TimeLeft),29,duel.TimeLeft<=10?orange:white);
            Center(cx-112,62,224,28,"第  "+duel.Number+"  局     /     两胜制",14,muted);
            Fill(0,height-55,width,55,panel);
            Text(38,height-52,455,48,"WASD 移动     F 连射     G 闪避",17,cyan,true);
            Text(width-527,height-52,489,48,duel.Solo?"AI   /   橙方":"方向键移动     K 连射     L 闪避",17,orange,true,TextAnchor.MiddleRight);
            Center(cx-200,height-52,400,48,"P   暂停     /     松开射击散热",16,muted);
            if (duel.CalloutTime>0)
            {
                Fill(cx-184,108,368,34,panel);
                Center(cx-180,108,360,34,duel.Callout,16,gold);
            }
            if (mode==ScreenMode.ArenaPause || mode==ScreenMode.ArenaResult)
            {
                bool pause=mode==ScreenMode.ArenaPause;
                Fill(0,0,width,height,backdrop);
                float x=cx-306,y=cy-160;
                Fill(x,y,612,320,panel); Fill(x,y,612,4,pause?gold:duel.Winner==0?cyan:orange);
                Center(x,y+22,612,34,"木铎竞技场    /    "+(duel.Solo?"人机挑战":"同屏双人"),17,muted);
                Center(x,y+64,612,69,pause?"对战暂停":duel.Winner==0?"蓝方获胜":"橙方获胜",43,white);
                Center(x,y+141,612,48,duel.Players[0].wins+"   :   "+duel.Players[1].wins,35,gold);
                if (Button(x+30,y+226,266,58,pause?"继续对战":"再战一场",true))
                {
                    if (pause) SetMode(ScreenMode.Arena); else StartDuel(duel.Solo);
                    return;
                }
                if (Button(x+315,y+226,266,58,"返回竞技场")) SetMode(ScreenMode.ArenaMenu);
                return;
            }
            if(duel.Ready>0 || duel.Intermission>0)
            {
                string text=duel.Ready>0?"准备     "+Mathf.CeilToInt(duel.Ready):duel.Winner==0?"蓝方得分":duel.Winner==1?"橙方得分":"平局加赛";
                Fill(cx-165,cy-45,330,90,backdrop);
                Center(cx-160,cy-40,320,80,text,37,white);
            }
        }
    }
}
