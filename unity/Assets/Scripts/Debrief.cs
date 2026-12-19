using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        void DebriefItem(float x,float y,float w,Item item,bool recovered)
        {
            if(item==null)return;
            var tint=recovered && item.value>=1000?gold:muted;
            // A small archive-case outline gives the manifest a consistent visual anchor.
            Stroke(x+3,y+13,x+17,y+6,1.2f,tint);
            Stroke(x+17,y+6,x+31,y+13,1.2f,tint);
            Stroke(x+3,y+13,x+17,y+20,1.2f,tint);
            Stroke(x+17,y+20,x+31,y+13,1.2f,tint);
            Stroke(x+3,y+13,x+3,y+29,1.2f,tint);
            Stroke(x+31,y+13,x+31,y+29,1.2f,tint);
            Stroke(x+3,y+29,x+17,y+36,1.2f,tint);
            Stroke(x+31,y+29,x+17,y+36,1.2f,tint);
            Stroke(x+17,y+20,x+17,y+36,1.2f,tint);
            Text(x+47,y+4,w-173,35,item.name,17,white);
            Text(x+w-119,y+4,110,35,item.value.ToString("N0"),18,recovered?gold:muted,true,TextAnchor.MiddleRight);
            Rule(x+47,y+46,w-47);
        }

        void DebriefStat(float x,float y,float w,string title,string value)
        {
            Text(x,y,w,22,title,13,muted);
            Text(x,y+23,w,32,value,25,white,true);
        }

        void DebriefMod(float x,float y,float w)
        {
            int id=round.Weapon.id,tier=profile.ModTier(id),runs=profile.GunRuns(id);
            bool upgraded=tier>round.ModTier,complete=tier>=3;
            int next=complete?3:tier+1;
            int goal=Profile.ModGoal(next);
            var active=upgraded?mint:cyan;
            SurfaceBox(x,y,w,281,true);
            Text(x+20,y+14,w-40,23,upgraded?"本局新解锁":complete?"已完成改装":"下一次改装",14,active,true);
            Text(x+20,y+42,w-40,25,round.Weapon.name,15,muted);
            Text(x+19,y+77,w-38,40,Profile.ModName(upgraded?tier:next),27,white,true);
            Text(x+20,y+122,w-40,29,Profile.ModEffect(upgraded?tier:next),16,white);
            // Each stage has its own segment and caption, so a new unlock stays easy to locate.
            float segment=(w-48)/3;
            for(int stage=1;stage<=3;stage++)
            {
                float sx=x+20+(stage-1)*(segment+4);
                bool owned=tier>=stage;
                var tint=owned?(upgraded && tier==stage?mint:cyan):slate;
                Fill(sx,y+173,segment,3,tint);
                Text(sx,y+182,segment,24,Profile.ModName(stage),13,owned?white:muted);
            }
            Rule(x+20,y+218,w-40);
            string target=complete?"装配已齐备":upgraded?"下一件配件    "+Profile.ModName(next):"携带物资撤离，自动装配";
            Text(x+20,y+230,w-40,22,target,14,complete?mint:white,complete);
            Text(x+20,y+252,w-40,20,complete?"累计携物撤离 "+runs+" 次":"携物撤离 "+runs+" / "+goal+" 次   ·   还需 "+Mathf.Max(0,goal-runs)+" 次",13,muted);
        }

        void Debrief(float x,float y)
        {
            x=(width-1040)*.5f;
            y=(height-608)*.5f;
            bool win=round.Result==Outcome.Extracted;
            string outcome=win?"撤离成功":round.Result==Outcome.Timeout?"信号中断":round.Result==Outcome.Abandoned?"行动终止":"行动失败";
            var status=win?mint:orange;
            SurfaceBox(x,y,1040,608);
            // The outcome and actual payment establish the hierarchy before the detailed manifest.
            FrameLine(x+32,y+38,42,42,new Color(status.r,status.g,status.b,.32f));
            if(win)
            {
                Stroke(x+43,y+59,x+51,y+67,2,status);
                Stroke(x+51,y+67,x+64,y+50,2,status);
            }
            else
            {
                Stroke(x+44,y+50,x+63,y+69,1.5f,status);
                Stroke(x+63,y+50,x+44,y+69,1.5f,status);
            }
            Text(x+92,y+20,440,25,round.HighRisk?"高危合约 · 京师广场":"标准行动 · 京师广场",14,muted);
            Text(x+90,y+46,510,50,outcome,38,white,true);
            Text(x+706,y+22,302,25,"本局入账",14,muted,false,TextAnchor.MiddleRight);
            Text(x+690,y+52,318,45,"+ "+(win?round.Payout:0).ToString("N0"),34,win?gold:muted,true,TextAnchor.MiddleRight);
            Rule(x+32,y+119,976);

            Text(x+32,y+137,320,27,win?"带出物资":"遗失物资",17,white,true);
            Text(x+364,y+139,256,25,round.Bag.Count+" 件"+(round.Bag.Count>3?"   ·   高价值物资":""),14,muted,false,TextAnchor.MiddleRight);
            Item first=null,second=null,third=null;
            foreach(var item in round.Bag)
            {
                if(first==null || item.value>first.value){third=second;second=first;first=item;}
                else if(second==null || item.value>second.value){third=second;second=item;}
                else if(third==null || item.value>third.value)third=item;
            }
            if(first!=null)
            {
                DebriefItem(x+38,y+178,582,first,win);
                DebriefItem(x+38,y+230,582,second,win);
                DebriefItem(x+38,y+282,582,third,win);
            }
            else
            {
                Text(x+33,y+215,580,32,"随身背包 0 件",18,muted);
                Rule(x+32,y+328,588);
            }
            if(win)
            {
                Text(x+33,y+351,160,23,"物资价值",13,muted);
                Text(x+33,y+376,160,34,round.Value.ToString("N0"),24,white,true);
                Text(x+235,y+351,160,23,"击落赏金",13,muted);
                Text(x+235,y+376,160,34,"+ "+round.Bonus.ToString("N0"),24,white,true);
                Text(x+441,y+351,179,23,"合约倍率",13,muted);
                Text(x+441,y+376,179,34,"× "+(round.HighRisk?rules.operation.highRiskMultiplier:1f).ToString("0.#"),24,white,true);
            }
            else
            {
                Text(x+33,y+351,250,23,"物资损失估值",13,muted);
                Text(x+33,y+376,250,34,round.Value.ToString("N0"),24,muted,true);
            }
            DebriefMod(x+652,y+146,356);

            Rule(x+32,y+453,976);
            DebriefStat(x+33,y+468,200,"行动用时",Clock(round.Clock));
            DebriefStat(x+276,y+468,200,"击落巡逻机",round.Kills.ToString());
            DebriefStat(x+519,y+468,200,"击败对手",round.RivalKills.ToString());
            DebriefStat(x+762,y+468,246,"弱点命中",round.PrecisionHits.ToString());
            Rule(x+32,y+533,976);
            Text(x+32,y+550,87,25,"仓库余额",13,muted);
            Text(x+124,y+545,230,33,profile.credits.ToString("N0"),24,gold,true);
            Text(x+33,y+578,440,20,"累计撤离 "+profile.escapes+" / "+profile.runs+" 次",13,muted);
            if(Button(x+542,y+551,180,42,"返回大厅"))SetMode(ScreenMode.Lobby);
            if(Button(x+742,y+551,266,42,"再次行动",true))StartRound();
        }
    }
}
