using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        void Debrief(float x,float y)
        {
            bool win=round.Result==Outcome.Extracted;
            string outcome=win?"撤离成功":round.Result==Outcome.Timeout?"信号中断":round.Result==Outcome.Abandoned?"放弃行动":"行动失败";
            var accent=win?mint:orange;
            Text(x+38,y+16,320,27,(win?"EXTRACTED":"MISSION ENDED")+(round.HighRisk?"   /   高危合约":"   /   标准行动"),13,accent,true);
            Text(x+36,y+45,320,55,outcome,35,white,true);
            Text(x+353,y+19,209,25,"本局入账",14,muted,true,TextAnchor.MiddleRight);
            Text(x+323,y+44,239,57,"+ "+(win?round.Payout:0),33,win?gold:muted,true,TextAnchor.MiddleRight);
            Text(x+38,y+108,524,29,"用时 "+Clock(round.Clock)+"    击落 "+round.Kills+"    击败对手 "+round.RivalKills+"    弱点 "+round.PrecisionHits,15,muted);

            Fill(x+38,y+147,524,66,new Color(.045f,.108f,.133f));
            Text(x+50,y+149,500,24,(win?"带出物资":"本局损失")+"    "+round.Bag.Count+" 件",13,muted,true);
            Item first=null,second=null;
            foreach(var item in round.Bag)
            {
                if(first==null || item.value>first.value){second=first;first=item;}
                else if(second==null || item.value>second.value)second=item;
            }
            if(first!=null)
            {
                Text(x+50,y+175,172,31,first.name,16,white,true);
                Text(x+218,y+175,67,31,first.value.ToString(),16,gold,true,TextAnchor.MiddleRight);
            }
            else Text(x+50,y+175,490,31,"随身背包  0 件",16,muted);
            if(second!=null)
            {
                Fill(x+300,y+176,1,26,slate);
                Text(x+317,y+175,169,31,second.name,16,white,true);
                Text(x+485,y+175,66,31,second.value.ToString(),16,gold,true,TextAnchor.MiddleRight);
            }
            string earnings=win?("物资 "+round.Value+" + 赏金 "+round.Bonus):"本局入账 0    /    物资损失 "+round.Value;
            if(win && round.HighRisk)earnings="("+earnings+") × "+rules.operation.highRiskMultiplier.ToString("0.#")+" = "+round.Payout;
            Text(x+39,y+216,523,26,earnings,14,win?gold:muted);

            int gun=round.Weapon.id,tier=profile.ModTier(gun),runs=profile.GunRuns(gun);
            bool upgraded=tier>round.ModTier;
            bool complete=tier>=3;
            int next=complete?3:tier+1;
            int goal=Profile.ModGoal(next);
            Fill(x+38,y+249,524,91,new Color(.03f,.09f,.115f));
            Fill(x+38,y+249,3,91,upgraded?gold:cyan);
            string upgrade=upgraded?"装配完成   "+Profile.ModName(tier):complete?"三项装配已完成":"下一装配   "+Profile.ModName(next);
            Text(x+51,y+252,324,26,upgrade,17,upgraded?gold:cyan,true);
            Text(x+375,y+253,175,24,round.Weapon.name,12,muted,true,TextAnchor.MiddleRight);
            Text(x+51,y+279,499,24,Profile.ModEffect(upgraded?tier:next),15,white);
            Fill(x+52,y+308,497,3,slate);
            Fill(x+52,y+308,497*(complete?1:Mathf.Clamp01(runs/(float)goal)),3,upgraded?gold:cyan);
            string progression=complete?"累计带货撤离 "+runs+" 次   /   枪械装配齐备":
                (upgraded?"下一装配 "+Profile.ModName(next)+"    /    ":"")+runs+" / "+goal+" 次带货撤离    ·    还需 "+Mathf.Max(0,goal-runs)+" 次";
            Text(x+51,y+314,500,23,progression,13,muted);
            Text(x+38,y+346,524,26,"仓库余额  "+profile.credits+"      累计撤离  "+profile.escapes+" / "+profile.runs,15,white);
            if(Button(x+38,y+375,250,56,"再次行动",true)) StartRound();
            if(Button(x+308,y+375,250,56,"返回大厅")) SetMode(ScreenMode.Lobby);
        }
    }
}
