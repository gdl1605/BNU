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
                if(!round.Mantling)
                {
                    Sight(cx,cy);
                    FieldPeerAim(cx,cy);
                }
                Radar(24,24,136);
            }
            DrawInstruments(cx,cy);

            Text(width-148,22,126,18,round.Opponent!=null?"好友对抗":"行动剩余",13,muted,false,TextAnchor.MiddleRight);
            Text(width-145,40,123,35,Clock(round.TimeLeft),27,round.TimeLeft<31?frontRed:white,true,TextAnchor.MiddleRight);
            if(round.Opponent!=null)FieldPeerRules();
            else if(round.HighRisk)Text(width-150,77,128,24,"高危 ×1.6",13,gold,false,TextAnchor.MiddleRight);
            if(!round.SearchActive)
            {
                FieldWorldHints(cx,cy);
                if(round.Opponent==null)
                {
                    DrawRivals(cx,cy);
                    Incoming(cx,cy);
                }
                if(round.Grounded && (round.Near!=null || round.AtExit))
                {
                    bool extraction=round.AtExit;
                    var chest=round.Near;
                    string action=extraction?"撤离":chest.roof?"搜索情报匣":chest.archive?(round.ArchiveOpening>=1?"搜索密匣":"开启密匣"):
                        chest.rivalPack?"搜索背包":chest.airdrop?"搜索空投":chest.core && !round.HasCore?"取回声核心":"搜索物资";
                    var tint=extraction?mint:chest.archive?gold:orange;
                    FieldInteraction(cx,height*.72f,"E",action,extraction?"按住四秒":"持续按住",round.Progress,tint,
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
            FieldWeapon();
            if(!round.SearchActive)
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
            Keycap(x+174,y+23,23,"Q");
            Text(x+204,y+23,46,24,"× "+round.Kits,15,round.Kits>0?white:muted);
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
            Keycap(left,y+9,keyWidth,key);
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
            if(round.Opponent==null)foreach(var bot in round.Bots)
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
            if(!round.Aiming && !round.AtExit && (waypoint!=null || round.Returning))
                Ping(round.Destination+Vector3.up*2.2f,round.PathColor);
        }

        void DrawInstruments(float cx,float cy)
        {
            if(!round.SearchActive)
            {
                var to=round.FirstTurn()-round.Eye;
                float bearing=Mathf.DeltaAngle(round.Yaw,Mathf.Atan2(to.x,to.z)*Mathf.Rad2Deg);
                var tint=round.AtExit?mint:round.PathColor;
                bool atCase=round.Near!=null && (round.Near.archive || !round.Returning && waypoint==null);
                string title=round.AtExit?"已进入撤离区":atCase?(round.Near.roof?"箱顶情报匣":round.Near.archive?"密匣":round.Near.rivalPack?"对手背包":"物资箱"):objective;

                if(round.Mantling)Center(cx-150,26,300,29,"正在攀爬",17,white);
                else if(atCase || round.AtExit)
                {
                    Center(cx-150,26,300,29,title,17,white);
                    if(round.AtExit)Center(cx-130,53,260,21,"持有物资 · 接应就绪",13,mint);
                    else Center(cx-130,53,260,21,"可以搜索",13,muted);
                }
                else
                {
                    Text(cx-144,23,207,29,title,17,white);
                    Text(cx+64,23,79,29,Range(round.Destination)+" m",16,tint,false,TextAnchor.MiddleRight);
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
                if(round.Opponent==null && round.ArchiveAlarm>0 && !round.AtExit)
                {
                    FieldVeil(width-236,110,216,33);
                    Text(width-233,112,210,26,"档案馆警报  "+Mathf.CeilToInt(round.ArchiveAlarm)+" 秒",14,gold,false,TextAnchor.MiddleRight);
                }
                float y=height-53;
                if(round.Hp<round.MaxHp*.46f && round.Kits>0)
                    Center(cx-100,y-59,200,24,"Q  使用治疗剂",14,mint);
                if(!round.AtExit && round.Near==null && !round.Aiming && !round.InArchive && !round.Mantling)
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

        void FieldPeerRules()
        {
            const float y=79;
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
            if(round.Opponent==null || !round.OnPlayerTarget || round.HitTime>0)return;
            var tint=round.Clock<3?gold:orange;
            Fill(cx-1.3f,cy-1.3f,2.6f,2.6f,tint);
            // Target confirmation follows the combat ray and therefore respects walls and cover.
            float gap=round.Blade?18:round.Aiming?14:16;
            Stroke(cx-gap-3,cy,cx-gap,cy,1,tint);
            Stroke(cx+gap,cy,cx+gap+3,cy,1,tint);
        }

        void FieldPeerBearing()
        {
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
