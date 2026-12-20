using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        // Small feathered scrims keep the battlefield visible and support text over wet paving and sky.
        Texture2D fieldFalloff,hudShade;
        void DrawHudShade()
        {
            if(!hudShade)
            {
                hudShade=new Texture2D(1,128,TextureFormat.RGBA32,false)
                    {name="战场边缘渐变",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp};
                var strip=new Color32[128];
                for(int i=0;i<128;i++)
                {
                    float t=i/127f;
                    strip[i]=new Color32(2,12,18,(byte)(191*Mathf.SmoothStep(0,1,t)));
                }
                hudShade.SetPixels32(strip);hudShade.Apply(false,true);
            }
            GUI.DrawTexture(new Rect(0,0,width,161),hudShade);
            GUI.DrawTextureWithTexCoords(new Rect(0,height-190,width,190),hudShade,new Rect(0,1,1,-1));
        }
        void FieldVeil(float x,float y,float w,float h)
        {
            if(!fieldFalloff)
            {
                fieldFalloff=new Texture2D(96,48,TextureFormat.RGBA32,false)
                    {name="界面衬影",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp};
                var pixels=new Color32[96*48];
                for(int a=0;a<48;a++)for(int b=0;b<96;b++)
                {
                    float sx=Mathf.Clamp01(Mathf.Min(b,95-b)/30f);
                    float sy=Mathf.Clamp01(Mathf.Min(a,47-a)/19f);
                    pixels[a*96+b]=new Color32(2,12,19,(byte)(135*Mathf.SmoothStep(0,1,sx)*Mathf.SmoothStep(0,1,sy)));
                }
                fieldFalloff.SetPixels32(pixels);fieldFalloff.Apply(false,true);
            }
            GUI.DrawTexture(new Rect(x-w*.22f,y-h*.29f,w*1.44f,h*1.58f),fieldFalloff);
        }

        void Hud()
        {
            DrawHudShade();
            float cx=width*.5f,cy=height*.5f;
            if(!round.SearchActive)
            {
                if(!round.Mantling && !(round.Coop && round.Hp<=0))
                {
                    Sight(cx,cy);
                    FieldPeerAim(cx,cy);
                }
                Radar(24,24,136);
            }
            DrawInstruments(cx,cy);

            Text(width-148,22,126,18,round.Coop?"双人协作":round.Opponent!=null?"好友对抗":"行动剩余",13,muted,false,TextAnchor.MiddleRight);
            Text(width-145,40,123,35,Clock(round.TimeLeft),27,round.TimeLeft<31?frontRed:white,true,TextAnchor.MiddleRight);
            if(round.Opponent!=null)FieldPeerRules();
            else if(round.HighRisk)Text(width-150,77,128,24,"高危 ×1.6",13,gold,false,TextAnchor.MiddleRight);
            if(!round.SearchActive && !(round.Coop && round.Hp<=0))
            {
                FieldWorldHints(cx,cy);
                if(round.Opponent==null || round.Coop)
                {
                    DrawRivals(cx,cy);
                    Incoming(cx,cy);
                }
                if(round.Coop && round.CanRevive)
                    FieldInteraction(cx,height*.72f,"E","救援队友","持续按住 2.5 秒",round.Progress,mint,
                        round.Progress>0?((1-Mathf.Clamp01(round.Progress))*2.5f).ToString("0.0")+" 秒":"");
                else if(FieldShuttleInteraction(cx)) { }
                else if(round.Coop && round.Returning && round.Zone!=null && !round.TeamInZone)
                    FieldInteraction(cx,height*.72f,"","等待队友会合","两人进入同一撤离圈",0,mint,"");
                else if(round.Grounded && (round.Near!=null || round.AtExit))
                {
                    bool extraction=round.AtExit;
                    var chest=round.Near;
                    string action=extraction?"撤离":chest.roof?"搜索情报匣":chest.archive?(round.ArchiveOpening>=1?"搜索密匣":"开启密匣"):
                        chest.rivalPack?"搜索背包":chest.airdrop?"搜索空投":chest.core && !round.HasCore?"取回声核心":"搜索物资";
                    var tint=extraction?mint:chest.archive?gold:orange;
                    FieldInteraction(cx,height*.72f,"E",action,extraction?(round.Coop?"一人按住四秒 · 全队撤离":"按住四秒"):"持续按住",round.Progress,tint,
                        extraction && round.Progress>0?Mathf.CeilToInt((1-round.Progress)*rules.exitSeconds).ToString()+" 秒":"");
                }
                else if(round.FindLedge(out _,out _) && !round.Aiming)
                    FieldInteraction(cx,height*.72f,"空格","翻上箱顶","向前靠近上沿",0,gold,"");
                else if(round.Clock<9 && round.Steps<2 && !round.Aiming && !round.Mantling)
                {
                    FieldVeil(cx-150,height*.73f,300,32);
                    Center(cx-150,height*.73f,300,30,"WASD 移动    鼠标转向",14,muted);
                }
            }
            FieldVitals();
            if(round.Coop && round.Hp<=0)
            {
                FieldVeil(cx-195,height*.68f,390,76);
                Center(cx-190,height*.68f,380,34,"等待队友救援",23,white);
                Center(cx-190,height*.68f+37,380,25,"队友靠近后按住 E 即可救起",14,muted);
            }
            else FieldWeapon();
            FieldCoopStatus();
            FieldShuttleStatus();
            if(!round.SearchActive && !(round.Coop && round.Hp<=0))
            {
                if(round.Crouched)
                    Center(cx-70,height-87,140,23,round.Sliding?"滑铲":"蹲伏",13,muted);
                else if(round.Sprinting && !round.AtExit && round.Near==null && !round.OnContainer && round.Steps<36)
                    Center(cx-70,height-87,140,23,"X  滑铲",13,muted);
            }
            if(round.Hurt>0)
            {
                var edge=new Color(.78f,.20f,.13f,round.Hurt*.20f);
                Fill(0,0,width,2,edge);Fill(0,height-2,width,2,edge);
                Fill(0,2,2,height-4,edge);Fill(width-2,2,2,height-4,edge);
            }
        }

        void FieldVitals()
        {
            float x=32,y=height-112;

            Text(x,y,147,22,round.Role.name,14,muted);
            var tint=round.Hp<round.MaxHp*.30f?frontRed:round.Hp<round.MaxHp*.52f?orange:white;
            Text(x,y+21,66,35,round.Hp.ToString(),30,tint,true);
            Text(x+68,y+31,77,22,"/ "+round.MaxHp,14,muted);
            Stroke(x+3,y+61,x+245,y+61,2,new Color(.82f,.9f,.88f,.19f));
            Stroke(x+3,y+61,x+3+242*Mathf.Clamp01(round.Hp/(float)round.MaxHp),y+61,2.5f,round.Hp<round.MaxHp*.30f?frontRed:mint);
            if(round.Coop && round.Hp<=0)Text(x+161,y+23,89,24,"等待救援",13,frontRed,false,TextAnchor.MiddleRight);
            else
            {
                Keycap(x+174,y+23,23,"Q");
                Text(x+204,y+23,46,24,"× "+round.Kits,15,round.Kits>0?white:muted);
            }
            // Bag icon and remaining space are visible independently of the cash figure.
            float by=y+74;
            Stroke(x,by+2,x+10,by+2,1,muted);Stroke(x,by+2,x,by+12,1,muted);Stroke(x+10,by+2,x+10,by+12,1,muted);Stroke(x,by+12,x+10,by+12,1,muted);
            Stroke(x+3,by-1,x+7,by-1,1,muted);
            Text(x+20,by-6,94,25,round.Bag.Count+" / "+round.Capacity,15,round.Bag.Count>=round.Capacity?gold:white);
            Text(x+120,by-6,130,25,round.Value.ToString("N0")+" 币",15,round.Value>0?gold:muted,false,TextAnchor.MiddleRight);
        }

        void FieldWeapon()
        {
            float x=width-274,y=height-109;

            string title=round.Blade?"折光 · 战术刀":round.Weapon.name;
            Text(x,y,242,23,title,14,muted,false,TextAnchor.MiddleRight);
            if(round.Blade)
            {
                Text(x+16,y+31,225,26,"横斩  /  重刺",19,white,false,TextAnchor.MiddleRight);
                Text(x+16,y+64,225,23,"左键       右键",13,muted,false,TextAnchor.MiddleRight);
                Fill(x+80,y+63,162,1,new Color(1,.82f,.62f,.16f));
                Fill(x+80,y+63,162*Mathf.Clamp01(1-round.CutTime/round.CutDuration),1.5f,new Color(1,.68f,.35f,.75f));
            }
            else
            {
                Text(x+75,y+23,102,44,round.Ammo.ToString(),34,round.Ammo==0?orange:white,true,TextAnchor.MiddleRight);
                Text(x+179,y+36,64,24,"/ "+round.Reserve,16,muted,false,TextAnchor.MiddleRight);
                if(round.Reload>0)
                {
                    float progress=Mathf.Clamp01(1-round.Reload/round.ReloadSeconds);
                    Fill(x+73,y+72,170,1,new Color(.9f,.9f,.8f,.16f));
                    Fill(x+73,y+72,170*progress,1.5f,gold);
                    Text(x+21,y+76,222,21,"装填中   "+round.Reload.ToString("0.0")+" 秒",13,gold,false,TextAnchor.MiddleRight);
                }
                else
                {
                    Keycap(x+162,y+72,23,"R");
                    Text(x+192,y+72,51,23,"换弹",13,muted,false,TextAnchor.MiddleRight);
                }
            }
        }

        void FieldInteraction(float cx,float y,string key,string action,string hint,float progress,Color tint,string count)
        {
            float left=cx-137;
            FieldVeil(left-9,y-5,292,64);
            float keyWidth=key.Length>1?47:28;
            if(key.Length>0)Keycap(left,y+9,keyWidth,key);
            Text(left+keyWidth+14,y,197-keyWidth,29,action,18,white,true);
            Text(left+keyWidth+14,y+28,172,23,hint,13,muted);
            if(count.Length>0)Text(cx+79,y+2,58,29,count,17,tint,false,TextAnchor.MiddleRight);
            float lineX=left+keyWidth+14,lineWidth=260-keyWidth-14;
            Fill(lineX,y+55,lineWidth,1,new Color(.83f,.9f,.9f,.17f));
            if(progress>0)Fill(lineX,y+55,lineWidth*Mathf.Clamp01(progress),2,tint);
        }

        void FieldWorldHints(float cx,float cy)
        {
            foreach(var c in round.Chests)
            {
                if(c.open || c==round.Near || round.Aiming || round.Opponent!=null && c.airdrop)continue;
                if(c==guidedCache)
                {
                    var p=c.position+Vector3.up*(1.35f+.035f*Mathf.Sin(round.Clock*3));
                    Ping(p,c.archive?gold:orange);
                }
                else if(!c.archive && (round.Scan>0 || (c.position-round.Eye).sqrMagnitude<56))
                    Ping(c.position+Vector3.up*1.43f,c.core?violet:c.loot.pool=="rare"?gold:orange);
            }
            if(round.Opponent==null || round.Coop)foreach(var bot in round.Bots)
            {
                if(bot.hp<=0)continue;
                if(bot.alert || bot.jam>0)
                {
                    if(bot.hp==bot.maxHp && !bot.warning && bot.jam<=0 && round.Target!=bot)continue;
                    var p=cam.WorldToScreenPoint(bot.position+Vector3.up*1.10f);
                    if(p.z<=0)continue;
                    float px=p.x/scale,py=height-p.y/scale;
                    if(px<35 || px>width-35 || py<108 || py>height-142 || px<183 && py<208)continue;
                    if(Mathf.Abs(px-cx)<52 && Mathf.Abs(py-cy)<35)py=cy-46;
                    float span=bot.spec.id=="heavy"?52:38;
                    var tint=bot.jam>0?cyan:bot.spec.id=="hunter"?violet:frontRed;
                    Fill(px-span*.5f,py,span,2,new Color(.045f,.068f,.074f,.68f));
                    Fill(px-span*.5f,py,span*Mathf.Clamp01(bot.hp/(float)bot.maxHp),2,tint);
                    if(bot.warning)
                    {
                        float f=1-Mathf.Clamp01(bot.timer/Mathf.Max(.01f,rules.operation.warningSeconds));
                        Fill(px-span*.5f,py+5,span*f,1,bot.committed?frontRed:orange);
                    }
                    else if(bot.jam>0)
                    {
                        Fill(px-3,py-7,2,2,cyan);Fill(px+2,py-7,2,2,cyan);
                    }
                }
                else if(round.Scan>0)Ping(bot.position,orange);
            }
            if(!round.Aiming && !round.AtExit && !(round.ShuttleEnabled && round.ShuttleActive && round.Returning) && (waypoint!=null || round.Returning))
                Ping(round.Destination+Vector3.up*2.2f,round.PathColor);
            FieldShuttleMarker(cx,cy);
        }

        void DrawInstruments(float cx,float cy)
        {
            if(!round.SearchActive)
            {
                var guide=round.FirstTurn();
                var goal=round.Destination;
                string teamGoal=FieldTeamGoal(ref guide,ref goal);
                if(round.ShuttleEnabled && round.ShuttleActive && round.Returning && !(round.Coop && round.Opponent!=null && round.Opponent.Hp<=0))
                {
                    guide=goal=round.ShuttleStop.position;
                    teamGoal=round.ShuttleReady?"前往校车前门":"到站牌后躲避";
                }
                var to=guide-round.Eye;
                float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
                var tint=round.AtExit?mint:round.PathColor;
                bool atCase=round.Near!=null && (round.Near.archive || !round.Returning && waypoint==null);
                string title=round.AtExit?"已进入撤离区":atCase?(round.Near.roof?"箱顶情报匣":round.Near.archive?"密匣":round.Near.rivalPack?"对手背包":"物资箱"):objective;

                if(teamGoal.Length>0)title=teamGoal;
                if(round.Coop && round.Hp<=0)Center(cx-150,26,300,29,"等待队友救援",17,white);
                else if(round.Coop && round.CanRevive)Center(cx-150,26,300,29,"救援队友",17,mint);
                else if(round.ShuttleEnabled && round.AtShuttle && round.Returning && !round.Mantling)
                {
                    Center(cx-150,26,300,29,round.ShuttleReady?"校车已就绪":round.ShuttleActive?"守住站台":"校车撤离",17,white);
                    Center(cx-145,53,290,21,round.ShuttleReady?(round.Coop && !round.MayBoard?"等待队友在前门会合":"按住 E 上车撤离"):round.ShuttleActive?"可躲到站牌后":"启动校车后守住前门八秒",13,round.ShuttleReady?mint:muted);
                }
                else if(round.Mantling)Center(cx-150,26,300,29,"正在攀爬",17,white);
                else if(teamGoal.Length==0 && (atCase || round.AtExit))
                {
                    Center(cx-150,26,300,29,title,17,white);
                    if(round.AtExit)Center(cx-130,53,260,21,round.Coop?(round.TeamInZone?"全队到齐 · 一人按住 E 撤离":"等待队友进入同一撤离圈"):"持有物资 · 接应就绪",13,mint);
                    else Center(cx-130,53,260,21,"可以搜索",13,muted);
                }
                else
                {
                    Text(cx-144,23,207,29,title,17,white);
                    Text(cx+64,23,79,29,Range(goal)+" m",16,tint,false,TextAnchor.MiddleRight);
                    Stroke(cx-143,57,cx+143,57,1,new Color(.83f,.9f,.9f,.14f));
                    var prior=GUI.matrix;var center=new Vector2(cx-131,69);
                    Turn(bearing,center);
                    Stroke(center.x,center.y-5,center.x-4,center.y+1,1.5f,tint);
                    Stroke(center.x,center.y-5,center.x+4,center.y+1,1.5f,tint);
                    GUI.matrix=prior;
                    string hint=Mathf.Abs(bearing)<19?"沿路线向前":Mathf.Abs(bearing)>152?"转身沿路线":bearing>0?"沿路线向右":"沿路线向左";
                    Text(cx-116,59,228,22,hint,13,muted);
                }
                if(round.NoticeTime>0 && !round.AtExit && !atCase && !round.Mantling)
                {
                    float w=Mathf.Clamp(round.Notice.Length*14+30,180,460);
                    FieldVeil(cx-w*.5f,91,w,27);
                    Center(cx-w*.5f,91,w,26,round.Notice,14,gold);
                }
                if((round.Opponent==null || round.Coop) && round.ArchiveAlarm>0 && !round.AtExit)
                {
                    FieldVeil(width-236,110,216,33);
                    Text(width-233,112,210,26,"档案馆警报  "+Mathf.CeilToInt(round.ArchiveAlarm)+" 秒",14,gold,false,TextAnchor.MiddleRight);
                }
                float y=height-53;
                if(round.Hp>0 && round.Hp<round.MaxHp*.46f && round.Kits>0)
                    Center(cx-100,y-59,200,24,"Q  使用治疗剂",14,mint);
                if(round.Hp>0 && !round.AtExit && round.Near==null && !round.Aiming && !round.InArchive && !round.Mantling)
                {
                    Ability(cx-108,y,"C 闪避",round.DashCooldown,rules.mobility.dashCooldown,orange);
                    Ability(cx+8,y,"F 扫描",round.ScanCooldown,rules.mobility.scanCooldown,cyan);
                }
            }
            if(round.Scan>0 && !round.SearchActive)
            {
                Text(27,180,148,23,"扫描  "+round.Scan.ToString("0.0")+" 秒",13,cyan);
                FieldPeerBearing();
            }
            SightFeedback(cx,cy);
        }

        bool FieldShuttleInteraction(float cx)
        {
            if(!round.ShuttleEnabled || !round.Returning || !round.AtShuttle || !round.Grounded || round.Mantling || round.Sliding)return false;
            float y=height*.72f;
            if(round.ShuttleActive && !round.ShuttleReady && round.Aiming)return true;
            if(!round.ShuttleActive)
                FieldInteraction(cx,y,"E","启动校车",round.Coop?"按住 0.8 秒 · 全队准备撤离":"按住 0.8 秒 · 额外赏金 +500",round.Progress,gold,
                    round.Progress>0?((1-Mathf.Clamp01(round.Progress))*.8f).ToString("0.0")+" 秒":"");
            else if(!round.ShuttleReady)
            {
                float wait=Mathf.Max(0,round.ShuttleWait);
                FieldInteraction(cx,y,"","守住校车","可躲到站牌后",1-Mathf.Clamp01(wait/8),orange,Mathf.CeilToInt(wait)+" 秒");
            }
            else if(!round.MayBoard)
                FieldInteraction(cx,y,"","等待队友到前门","两人在同一车门集合",0,mint,"");
            else
                FieldInteraction(cx,y,"E","上车撤离",round.Coop?"按住 1 秒 · 全队撤离":"按住 1 秒 · 额外赏金 +500",round.Progress,mint,
                    round.Progress>0?(1-Mathf.Clamp01(round.Progress)).ToString("0.0")+" 秒":"");
            return true;
        }

        void FieldShuttleStatus()
        {
            if(!round.ShuttleEnabled || !round.ShuttleActive || round.SearchActive || round.Coop && round.Hp<=0)return;
            float x=width-253,y=round.ArchiveAlarm>0?153:113;
            string status=round.ShuttleReady?(round.Coop && !round.MayBoard?"校车就绪 · 前门会合":"校车就绪 · 前门上车"):
                "校车准备  "+Mathf.CeilToInt(Mathf.Max(0,round.ShuttleWait))+" 秒";
            Text(x,y,231,25,status,14,round.ShuttleReady?mint:gold,false,TextAnchor.MiddleRight);
            if(!round.ShuttleReady)
            {
                Fill(width-185,y+29,163,1,new Color(.88f,.90f,.82f,.16f));
                Fill(width-185,y+29,163*(1-Mathf.Clamp01(round.ShuttleWait/8)),1.4f,gold);
            }
        }

        void FieldShuttleMarker(float cx,float cy)
        {
            if(!round.ShuttleEnabled || !round.Returning || round.Aiming || round.ShuttleStop==null)return;
            Vector3 door=round.ShuttleStop.position;
            float distance=Vector3.Distance(round.Eye,door);
            if(distance>42 || round.AtShuttle)return;
            var at=cam.WorldToScreenPoint(door+Vector3.up*1.55f);
            if(at.z<=0)return;
            float x=at.x/scale,y=height-at.y/scale;
            if(x<205 || x>width-155 || y<112 || y>height-145)return;
            if(Mathf.Abs(x-cx)<55 && Mathf.Abs(y-cy)<38)y=cy-49;
            var color=round.ShuttleReady?mint:gold;
            // A small door outline marks the boarding side, leaving the centre clear for combat.
            Stroke(x-5,y-8,x+5,y-8,1.2f,color);
            Stroke(x-5,y-8,x-5,y+8,1.2f,color);Stroke(x+5,y-8,x+5,y+8,1.2f,color);
            Stroke(x-7,y+9,x+7,y+9,1.2f,color);
            Stroke(x+1,y+1,x+3,y+1,1.2f,color);
            Text(x-40,y+13,80,21,"前门  "+Mathf.RoundToInt(distance)+" m",12,muted,false,TextAnchor.MiddleCenter);
        }

        void FieldPeerRules()
        {
            const float y=79;
            if(round.Coop)
            {
                Text(width-319,y,297,24,"两人会合撤离 · 可以救援队友",13,muted,false,TextAnchor.MiddleRight);
                return;
            }
            FieldVeil(width-294,y-2,274,26);
            Text(width-297,y,275,24,"先带货撤离或击倒对手",13,muted,false,TextAnchor.MiddleRight);
            float protection=Mathf.Max(0,3-round.Clock);
            if(protection>0)
            {
                FieldVeil(width-206,y+26,186,27);
                Text(width-205,y+28,183,23,"入场保护  "+Mathf.CeilToInt(protection)+" 秒",13,mint,false,TextAnchor.MiddleRight);
            }
        }

        void FieldPeerAim(float cx,float cy)
        {
            if(round.Coop || round.Opponent==null || !round.OnPlayerTarget || round.HitTime>0)return;
            var tint=round.Clock<3?gold:orange;
            Fill(cx-1.3f,cy-1.3f,2.6f,2.6f,tint);
            // Target confirmation follows the combat ray and therefore respects walls and cover.
            float gap=round.Blade?18:round.Aiming?14:16;
            Stroke(cx-gap-3,cy,cx-gap,cy,1,tint);
            Stroke(cx+gap,cy,cx+gap+3,cy,1,tint);
        }

        void FieldPeerBearing()
        {
            if(round.Coop)return;
            var peer=round.Opponent;
            if(peer==null || peer.Hp<=0 || peer.Result!=Outcome.Active)return;
            var to=peer.Eye-round.Eye;to.y=0;
            float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
            float absolute=Mathf.Abs(bearing);
            string direction=absolute<22.5f?"前方":absolute<67.5f?(bearing>0?"右前方":"左前方"):
                absolute<112.5f?(bearing>0?"右侧":"左侧"):absolute<157.5f?(bearing>0?"右后方":"左后方"):"后方";
            FieldVeil(21,204,229,27);
            Text(27,205,217,24,"对手  "+direction+" · "+Mathf.RoundToInt(to.magnitude)+" m",13,orange);
        }

        string FieldTeamGoal(ref Vector3 guide,ref Vector3 goal)
        {
            if(!round.Coop || round.Opponent==null)return "";
            var peer=round.Opponent;
            if(peer.Hp<=0)
            {
                guide=goal=peer.Eye;
                return "救援队友";
            }
            if(!round.Returning || round.TeamInZone)return "";
            var destination=peer.Zone ?? round.Zone;
            if(peer.Zone!=null && round.Zone!=null && string.CompareOrdinal(round.Zone.id,peer.Zone.id)<0)destination=round.Zone;
            if(destination==null)return "";
            guide=goal=destination.position;
            return round.Zone==destination?"等待队友会合":"前往队友撤离区";
        }

        void FieldCoopStatus()
        {
            if(!round.Coop || round.Opponent==null)return;
            var peer=round.Opponent;
            bool down=peer.Hp<=0;
            var tint=down?frontRed:mint;
            float y=round.Scan>0?208:184;
            FieldVeil(20,y-3,209,59);
            Stroke(28,y+10,38,y+10,2,tint);Stroke(33,y+5,33,y+15,2,tint);
            Text(46,y-2,125,23,down?"队友倒地":"队友 · "+peer.Role.name,14,tint);
            Text(165,y-2,51,23,down?"0":peer.Hp.ToString(),15,tint,true,TextAnchor.MiddleRight);
            Fill(47,y+25,169,1,new Color(.85f,.94f,.91f,.20f));
            if(!down)Fill(47,y+25,169*Mathf.Clamp01(peer.Hp/(float)peer.MaxHp),1.7f,mint);
            var to=peer.Eye-round.Eye;to.y=0;
            float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
            string direction=Mathf.Abs(bearing)<25?"前方":Mathf.Abs(bearing)>155?"后方":bearing>0?"右侧":"左侧";
            Text(47,y+30,177,23,direction+"  ·  "+Mathf.RoundToInt(to.magnitude)+" m"+(down?"  ·  前往救援":""),13,muted);
            var point=peer.Eye+Vector3.up*(down?-.60f:.24f);
            var at=cam.WorldToScreenPoint(point);
            float x=at.x/scale,sy=height-at.y/scale;
            if(at.z>0 && x>224 && x<width-150 && sy>118 && sy<height-145)
            {
                float size=down?6:4;
                Stroke(x-size,sy,x+size,sy,down?2:1.4f,tint);
                Stroke(x,sy-size,x,sy+size,down?2:1.4f,tint);
                Text(x+11,sy-11,70,22,down?"需要救援":"队友",13,tint);
            }
        }

        void Ability(float x,float y,string name,float remaining,float cooldown,Color tint)
        {

            Keycap(x,y,23,name.Substring(0,1));
            Text(x+32,y,49,23,name.Substring(2),14,remaining>0?muted:white);
            if(remaining>0)Text(x+69,y+2,33,21,remaining.ToString("0.0"),12,muted,false,TextAnchor.MiddleRight);
            float ready=1-Mathf.Clamp01(remaining/Mathf.Max(.01f,cooldown));
            Fill(x+31,y+27,71,1,new Color(.84f,.9f,.9f,.13f));
            Fill(x+31,y+27,71*ready,1.5f,new Color(tint.r,tint.g,tint.b,remaining>0?.34f:.70f));
        }

        void Ping(Vector3 point,Color tint)
        {
            var p=cam.WorldToScreenPoint(point);
            if(p.z<=0)return;
            float x=p.x/scale,y=height-p.y/scale;
            if(x<18 || x>width-18 || y<91 || y>height-133)return;
            float s=4;
            Stroke(x-s,y,x,y-s,1.2f,tint);Stroke(x,y-s,x+s,y,1.2f,tint);
            Stroke(x+s,y,x,y+s,1.2f,tint);Stroke(x,y+s,x-s,y,1.2f,tint);
        }
    }
}
