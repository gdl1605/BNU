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

        string DebriefPeerState(Outcome result)
        {
            switch(result)
            {
                case Outcome.Extracted:return "已撤离";
                case Outcome.Victory:return "获胜";
                case Outcome.Outrun:return "对手已撤离";
                case Outcome.Down:return "已倒地";
                case Outcome.Timeout:return "行动超时";
                case Outcome.Disconnected:return "连接结束";
                case Outcome.Abandoned:return "已离开";
                default:return "行动中";
            }
        }

        void DebriefPeerRow(float x,float y,Round player,bool local)
        {
            var state=player.Result;
            bool won=state==Outcome.Extracted || state==Outcome.Victory;
            bool lost=state==Outcome.Down || state==Outcome.Outrun;
            Color tint=won?mint:lost?orange:muted;
            Text(x+20,y+10,151,26,local?"你":"对手",17,white,true);
            Text(x+20,y+39,151,24,player.Role.name+" · "+player.Role.role,13,muted);
            Text(x+180,y+12,155,30,DebriefPeerState(state),16,tint);
            Text(x+344,y+11,107,30,Mathf.Max(0,player.Hp).ToString(),21,white,true);
            Fill(x+345,y+49,77,3,slate);
            Fill(x+345,y+49,77*Mathf.Clamp01(player.Hp/(float)player.MaxHp),3,player.Hp>0?mint:orange);
            Text(x+460,y+11,130,30,player.Value.ToString("N0"),21,gold,true);
            Text(x+605,y+11,127,30,player.PeerDamage.ToString("N0"),21,white,true);
            Text(x+744,y+11,89,30,player.PeerHits.ToString(),21,white,true);
            Text(x+844,y+11,111,30,player.PrecisionHits.ToString(),21,white,true);
        }

        void DebriefPeer()
        {
            float x=(width-1040)*.5f,y=(height-608)*.5f;
            var result=round.Result;
            bool won=result==Outcome.Extracted || result==Outcome.Victory;
            bool lost=result==Outcome.Outrun || result==Outcome.Down;
            string title=won?"本局获胜":lost?"本局落败":result==Outcome.Timeout?"本局平局":"对战结束";
            string reason=result==Outcome.Extracted?"你率先携物撤离":result==Outcome.Victory?"你击倒了对手":
                result==Outcome.Outrun?"对手率先携物撤离":result==Outcome.Down?"你在本局倒地":
                result==Outcome.Timeout?"行动时间结束":result==Outcome.Disconnected?"房间连接已结束":"本局已结束";
            var status=won?mint:lost?orange:muted;
            SurfaceBox(x,y,1040,608);
            FrameLine(x+32,y+38,42,42,new Color(status.r,status.g,status.b,.32f));
            if(won)
            {
                Stroke(x+43,y+59,x+51,y+67,2,status);
                Stroke(x+51,y+67,x+64,y+50,2,status);
            }
            else if(lost)
            {
                Stroke(x+44,y+50,x+63,y+69,1.5f,status);
                Stroke(x+63,y+50,x+44,y+69,1.5f,status);
            }
            else Stroke(x+44,y+59,x+63,y+59,1.5f,status);
            Text(x+92,y+20,440,25,"好友约战 · 京师广场",14,muted);
            Text(x+90,y+46,510,50,title,38,white,true);
            Text(x+706,y+22,302,25,"本房比分  你 / 对手",14,muted,false,TextAnchor.MiddleRight);
            Text(x+690,y+52,318,45,peerWins+" : "+peerLosses,34,won?gold:white,true,TextAnchor.MiddleRight);
            Rule(x+32,y+119,976);
            Text(x+33,y+134,800,27,reason,16,status);

            float tx=x+32,ty=y+176;
            SurfaceBox(tx,ty,976,224,true);
            Text(tx+20,ty+10,151,24,"回收员",13,muted);
            Text(tx+180,ty+10,155,24,"状态",13,muted);
            Text(tx+344,ty+10,107,24,"生命",13,muted);
            Text(tx+460,ty+10,130,24,"携带价值",13,muted);
            Text(tx+605,ty+10,127,24,"造成伤害",13,muted);
            Text(tx+744,ty+10,89,24,"命中",13,muted);
            Text(tx+844,ty+10,111,24,"弱点",13,muted);
            Rule(tx+20,ty+40,936);
            DebriefPeerRow(tx,ty+51,round,true);
            Rule(tx+20,ty+128,936);
            DebriefPeerRow(tx,ty+139,round.Opponent,false);

            Text(x+33,y+418,130,23,"本局用时",13,muted);
            Text(x+133,y+414,180,31,Clock(round.Clock),23,white,true);
            Text(x+365,y+419,643,24,"双方使用相同基础配装，比分与物资记录保存在当前房间。",13,muted,false,TextAnchor.MiddleRight);
            DebriefRoomReady(x,y,false);
        }

        void DebriefRoomReady(float x,float y,bool cooperation)
        {
            SurfaceBox(x+32,y+466,976,60,true);
            bool bothReady=peerRequested && peerOffered;
            string ready=!peerConnected?"连接已结束":bothReady?"双方已准备":peerRequested?"你已准备":peerOffered?(cooperation?"队友已准备":"对手已准备"):"等待下一局";
            string detail=!peerConnected?"离开房间后返回大厅。":bothReady?"正在开启下一局。":peerRequested?(cooperation?"等待队友准备。":"等待对手准备。"):peerOffered?(cooperation?"点击再来一局，继续并肩行动。":"点击再来一局，即可再次对战。"):cooperation?"双方准备后，使用基础配装重新合作进场。":"双方准备后，使用相同基础配装重新进场。";
            Fill(x+52,y+485,4,22,peerConnected?(peerRequested||peerOffered?mint:muted):orange);
            Text(x+68,y+474,268,25,ready,16,peerConnected?(peerRequested||peerOffered?mint:white):muted,true);
            Text(x+344,y+481,642,27,detail,14,muted,false,TextAnchor.MiddleRight);
            if(Button(x+542,y+551,180,42,"离开房间")) {QuitRoom();return;}
            if(peerConnected && !peerRequested)
            {
                if(Button(x+742,y+551,266,42,"再来一局",true))RequestRematch();
            }
            else
            {
                FrameLine(x+742,y+551,266,42,new Color(muted.r,muted.g,muted.b,.24f));
                Text(x+742,y+551,266,42,peerRequested && peerConnected?"已准备":"连接结束",16,muted,false,TextAnchor.MiddleCenter);
            }
        }

        void DebriefCoopRow(float x,float y,Round player,bool local)
        {
            Text(x+20,y+10,151,26,local?"你":"队友",17,white,true);
            if(player==null)
            {
                Text(x+180,y+12,155,30,"连接结束",16,muted);
                return;
            }
            bool safe=player.Result==Outcome.Extracted;
            bool down=player.Result==Outcome.Down || player.Hp<=0;
            var tint=safe?mint:down?orange:muted;
            string state=player.Result==Outcome.Active && player.Hp<=0?"倒地待援":DebriefPeerState(player.Result);
            Text(x+20,y+39,151,24,player.Role.name+" · "+player.Role.role,13,muted);
            Text(x+180,y+12,155,30,state,16,tint);
            Text(x+344,y+11,107,30,Mathf.Max(0,player.Hp).ToString(),21,white,true);
            Fill(x+345,y+49,77,3,slate);
            Fill(x+345,y+49,77*Mathf.Clamp01(player.Hp/(float)player.MaxHp),3,down?orange:mint);
            Text(x+460,y+11,130,30,player.Value.ToString("N0"),21,gold,true);
            Text(x+605,y+11,127,30,player.Kills.ToString(),21,white,true);
            Text(x+744,y+11,89,30,player.Revives.ToString(),21,white,true);
            Text(x+844,y+11,111,30,player.PrecisionHits.ToString(),21,white,true);
        }

        void DebriefCoop()
        {
            float x=(width-1040)*.5f,y=(height-608)*.5f;
            var mate=round.Opponent;
            var own=round.Result;
            var other=mate!=null?mate.Result:Outcome.Disconnected;
            bool success=own==Outcome.Extracted && other==Outcome.Extracted;
            bool failed=(own==Outcome.Down || own==Outcome.Timeout) && (other==Outcome.Down || other==Outcome.Timeout);
            bool disconnected=own==Outcome.Disconnected || other==Outcome.Disconnected;
            bool ended=disconnected || own==Outcome.Abandoned || other==Outcome.Abandoned;
            string title=success?"共同撤离":failed?"协作失败":ended?"行动结束":"队伍状态同步中";
            string reason=success?"两名队员已安全撤离，团队物资完成回收。":failed?
                (own==Outcome.Timeout || other==Outcome.Timeout?"行动时间结束。":"两名队员均已倒地。"):
                disconnected?"房间连接已结束。":ended?"队伍结束了本次行动。":"等待两名队员的最终状态。";
            int total=round.Value+(mate!=null?mate.Value:0);
            var status=success?mint:failed?orange:muted;
            SurfaceBox(x,y,1040,608);
            FrameLine(x+32,y+38,42,42,new Color(status.r,status.g,status.b,.32f));
            if(success)
            {
                Stroke(x+43,y+59,x+51,y+67,2,status);
                Stroke(x+51,y+67,x+64,y+50,2,status);
            }
            else if(failed)
            {
                Stroke(x+44,y+50,x+63,y+69,1.5f,status);
                Stroke(x+63,y+50,x+44,y+69,1.5f,status);
            }
            else Stroke(x+44,y+59,x+63,y+59,1.5f,status);
            Text(x+92,y+20,440,25,"双人协作 · 京师广场",14,muted);
            Text(x+90,y+46,510,50,title,38,white,true);
            Text(x+706,y+22,302,25,success?"团队带出价值":"团队携带估值",14,muted,false,TextAnchor.MiddleRight);
            Text(x+690,y+52,318,45,total.ToString("N0"),34,success?gold:muted,true,TextAnchor.MiddleRight);
            Rule(x+32,y+119,976);
            Text(x+33,y+134,976,27,reason,16,status);

            float tx=x+32,ty=y+176;
            SurfaceBox(tx,ty,976,224,true);
            Text(tx+20,ty+10,151,24,"回收员",13,muted);
            Text(tx+180,ty+10,155,24,"状态",13,muted);
            Text(tx+344,ty+10,107,24,"生命",13,muted);
            Text(tx+460,ty+10,130,24,"携带价值",13,muted);
            Text(tx+605,ty+10,127,24,"击落",13,muted);
            Text(tx+744,ty+10,89,24,"救援",13,muted);
            Text(tx+844,ty+10,111,24,"弱点",13,muted);
            Rule(tx+20,ty+40,936);
            DebriefCoopRow(tx,ty+51,round,true);
            Rule(tx+20,ty+128,936);
            DebriefCoopRow(tx,ty+139,mate,false);

            Text(x+33,y+418,130,23,"本局用时",13,muted);
            Text(x+133,y+414,180,31,Clock(round.Clock),23,white,true);
            Text(x+365,y+412,643,23,"本房合作纪录   成功 "+peerWins+" / 失败 "+peerLosses+" 次",15,white,true,TextAnchor.MiddleRight);
            Text(x+365,y+437,643,20,"团队战果仅记录在当前协作房间。",13,muted,false,TextAnchor.MiddleRight);
            DebriefRoomReady(x,y,true);
        }

        void Debrief(float x,float y)
        {
            if(round.Coop) {DebriefCoop();return;}
            if(round.Opponent!=null) {DebriefPeer();return;}
            x=(width-1040)*.5f;
            y=(height-608)*.5f;
            bool win=round.Result==Outcome.Extracted;
            string outcome=win?(round.TookShuttle?"校车撤离":"撤离成功"):round.Result==Outcome.Timeout?"信号中断":round.Result==Outcome.Abandoned?"行动终止":"行动失败";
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
                Text(x+235,y+351,160,23,round.TookShuttle?"校车及击落赏金":"击落赏金",13,muted);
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
