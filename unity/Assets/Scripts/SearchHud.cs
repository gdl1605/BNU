using UnityEngine;
namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Color LootUiQuality(SearchSlot s) => s.item!=null?(s.item.id=="survey"?new Color(1,.67f,.27f):s.item.pool=="echo"?violet:s.Value>=700?gold:s.Value>=180?mint:muted):s.kits>0?mint:cyan;
        string LootUiGrade(SearchSlot s) => s.item!=null?(s.item.id=="survey"?"测绘情报":s.item.id=="chronicle"?"校史馆藏":s.item.pool=="echo"?"核心物资":s.Value>=700?"稀有物资":s.Value>=180?"回收物资":"元器件"):s.kits>0?"医疗用品":"弹药补给";
        void LootUiRing(float x,float y,float r,Color c,int count=20)
        {
            var old=GUI.matrix;
            for(int j=0;j<count;j++)
            {GUI.matrix=old;Turn(j*360f/count,new Vector2(x,y));Fill(x-r*.19f,y-r,r*.38f,3,c);}
            GUI.matrix=old;
        }
        void LootUiIcon(float x,float y,SearchSlot s,Color tint)
        {
            Color body=Color.Lerp(new Color(.12f,.2f,.24f),tint,.48f),bright=Color.Lerp(tint,white,.4f),shadow=new Color(.025f,.05f,.07f);
            if(s.empty){LootUiRing(x,y,20,slate,12);Fill(x-13,y-1,26,2,muted);return;}
            if(s.ammunition>0)
            {
                for(int i=0;i<3;i++)
                {
                    float xx=x-24+i*16;
                    Fill(xx+3,y-22,12,51,shadow);Fill(xx,y-20,11,43,body);Fill(xx+2,y-20,3,41,bright);
                    Fill(xx+2,y-28,7,9,tint);Fill(xx+3,y-33,5,5,bright);Fill(xx-1,y+21,13,5,bright);
                    Fill(xx+6,y-13,3,28,shadow);
                }
                return;
            }
            if(s.kits>0)
            {
                Fill(x-25,y-24,53,53,shadow);Fill(x-27,y-27,50,50,body);Fill(x-23,y-23,42,42,tint);
                Fill(x-19,y-18,34,35,shadow);Fill(x-5,y-11,7,23,bright);Fill(x-13,y-3,23,7,bright);
                Fill(x-15,y-32,27,6,body);Fill(x-24,y+17,45,5,body);Fill(x+20,y-21,4,39,bright);
                return;
            }
            string id=s.item.id;
            if(id=="salvage-wire"||id=="fiber")
            {
                for(int i=0;i<3;i++)
                {LootUiRing(x-15+i*14,y+3,19,body);LootUiRing(x-15+i*14,y,17,bright);}
                Fill(x-29,y-4,58,10,shadow);Fill(x-27,y-3,54,6,tint);
                Fill(x-29,y-28,10,9,bright);Fill(x+16,y+23,12,9,tint);return;
            }
            if(id=="salvage-lens"||id=="lens")
            {
                LootUiRing(x+3,y+4,31,shadow);LootUiRing(x,y,29,body);LootUiRing(x,y,24,bright);LootUiRing(x,y,20,tint);
                Fill(x-13,y-13,26,26,new Color(.08f,.25f,.32f));Fill(x-10,y-10,17,6,new Color(.23f,.61f,.68f));
                Fill(x-5,y-7,8,4,white);Fill(x-18,y+19,37,6,body);return;
            }
            if(id=="recorder")
            {
                Fill(x-23,y-31,48,65,shadow);Fill(x-27,y-35,48,65,body);
                Fill(x-22,y-27,38,31,shadow);Fill(x-18,y-23,30,23,new Color(.08f,.25f,.32f));
                for(int j=0;j<4;j++)Fill(x-15+j*6,y-15-3*(j%2),3,12+3*(j%2),bright);
                Fill(x-19,y+11,7,7,tint);Fill(x-7,y+11,7,7,tint);Fill(x+5,y+11,7,7,tint);
                Fill(x-16,y-39,28,5,bright);Fill(x+18,y-25,4,50,bright);return;
            }
            if(id=="survey")
            {
                // Cut-corner PCB, copper traces, package pins and the survey sensor.
                float visible=Mathf.InverseLerp(.6f,1.5f,tint.r+tint.g+tint.b);
                var board=Color.Lerp(slate,new Color(.24f,.14f,.045f),visible);
                var copper=Color.Lerp(slate,new Color(1,.65f,.25f),visible);
                var edge=Color.Lerp(slate,new Color(.96f,.82f,.49f),visible);
                Fill(x-25,y-29,54,62,shadow);Fill(x-28,y-32,53,61,board);
                Fill(x-25,y-29,47,55,body);Fill(x-22,y-26,41,49,board);
                Fill(x-27,y-31,9,3,edge);Fill(x+17,y-30,6,8,shadow);
                for(int i=0;i<5;i++)
                {
                    float yy=y-20+i*9;
                    Fill(x-26,yy,5,4,copper);Fill(x+17,yy,7,4,copper);
                    Fill(x-20,yy+1,7+(i%2)*3,2,copper);
                    Fill(x+8,yy+1,8,2,copper);
                    Fill(x-12+(i%2)*3,yy+1,2,7,copper);
                }
                Fill(x-11,y-13,22,27,shadow);Fill(x-8,y-10,16,21,copper);
                Fill(x-5,y-7,10,15,board);Fill(x-2,y-5,4,11,edge);
                for(int j=-1;j<=1;j++)
                {
                    Fill(x+j*6-1,y-19,2,6,edge);Fill(x+j*6-1,y+15,2,7,edge);
                }
                foreach(int side in new[]{-1,1})
                {
                    Fill(x+side*20-3,y-28,5,5,edge);Fill(x+side*20-1,y-27,2,3,shadow);
                    Fill(x+side*20-3,y+21,5,5,edge);Fill(x+side*20-1,y+22,2,3,shadow);
                }
                Fill(x-15,y+27,29,3,copper);
                return;
            }
            if(id=="chronicle")
            {
                // A rolled archive folio with gilt ends, ink lines and a wax ribbon seal.
                float visibility=Mathf.InverseLerp(.6f,1.5f,tint.r+tint.g+tint.b);
                var parchment=Color.Lerp(slate,Color.Lerp(tint,new Color(1,.9f,.64f),.6f),visibility);
                var paper=Color.Lerp(slate,Color.Lerp(tint,new Color(.93f,.76f,.43f),.6f),visibility);
                var inkColor=Color.Lerp(shadow,new Color(.32f,.19f,.08f),visibility);
                bright=Color.Lerp(slate,bright,visibility);
                Fill(x-25,y-28,53,59,shadow);Fill(x-27,y-31,51,59,paper);
                Fill(x-23,y-27,42,51,parchment);Fill(x-21,y-25,2,45,bright);
                Fill(x+18,y-25,5,49,body);Fill(x-23,y+20,42,4,paper);
                for(int k=0;k<2;k++)
                {
                    float yy=y-32+k*58;
                    Fill(x-30,yy,58,8,body);Fill(x-28,yy+1,54,5,tint);
                    Fill(x-32,yy-2,6,12,bright);Fill(x+25,yy-2,6,12,bright);
                    Fill(x-24,yy+2,46,2,parchment);
                }
                for(int line=0;line<4;line++)
                {
                    float yy=y-19+line*8;
                    for(int glyph=0;glyph<4;glyph++)
                    {
                        float xx=x-16+glyph*8;
                        Fill(xx,yy,5,1,inkColor);Fill(xx+2,yy-2,1,6,inkColor);
                        if((line+glyph)%2==0)Fill(xx,yy+3,5,1,inkColor);
                    }
                }
                Fill(x+7,y+11,5,18,Color.Lerp(shadow,new Color(.65f,.19f,.12f),visibility));
                Fill(x+15,y+11,5,21,Color.Lerp(shadow,new Color(.75f,.23f,.14f),visibility));
                LootUiRing(x+13,y+10,9,tint,12);Fill(x+6,y+3,14,14,Color.Lerp(shadow,new Color(.67f,.17f,.11f),visibility));
                Fill(x+9,y+6,8,8,tint);Fill(x+12,y+7,2,6,inkColor);Fill(x+10,y+9,6,2,inkColor);
                return;
            }
            if(id=="dogtag")
            {
                LootUiRing(x-10,y-20,15,bright,16);
                var saved=GUI.matrix;Turn(-13,new Vector2(x,y));
                Fill(x-15,y-8,39,43,shadow);Fill(x-19,y-12,38,43,body);
                Fill(x-15,y-8,30,35,bright);Fill(x-12,y-5,24,29,tint);
                Fill(x-4,y-7,8,5,shadow);
                for(int k=0;k<3;k++)Fill(x-8,y+4+k*6,16-(k%2)*4,2,shadow);
                GUI.matrix=saved;return;
            }
            if(id=="key")
            {
                LootUiRing(x-12,y-11,18,body);LootUiRing(x-14,y-13,15,bright);
                Fill(x-4,y-8,29,11,tint);Fill(x+16,y-8,7,22,bright);Fill(x+6,y-5,6,15,body);
                Fill(x-19,y-15,10,5,shadow);return;
            }
            if(id=="salvage-cell"||id=="cell")
            {
                Fill(x-22,y-25,46,53,shadow);Fill(x-25,y-28,45,52,body);Fill(x-21,y-24,36,43,tint);
                Fill(x-20,y-16,34,28,shadow);for(int k=0;k<3;k++)Fill(x-16,y-11+k*8,25,4,bright);
                Fill(x-15,y-34,9,7,bright);Fill(x+4,y-34,9,7,bright);Fill(x+17,y-23,4,46,bright);return;
            }
            if(id=="negative"||id=="rubbing")
            {
                Fill(x-24,y-30,49,64,shadow);Fill(x-28,y-34,49,64,body);Fill(x-24,y-30,41,56,tint);
                for(int k=0;k<3;k++)
                {Fill(x-20,y-25+k*17,33,12,shadow);Fill(x-16,y-20+k*17,7,3,bright);Fill(x-6,y-22+k*17,14,2,body);}
                for(int k=0;k<6;k++){Fill(x-27,y-27+k*9,3,4,bright);Fill(x+17,y-27+k*9,3,4,bright);}return;
            }
            if(id=="echo")
            {
                LootUiRing(x,y,33,tint,12);LootUiRing(x,y,27,body,12);
                var prev=GUI.matrix;Turn(45,new Vector2(x,y));Fill(x-18,y-18,36,36,tint);Fill(x-13,y-13,26,26,shadow);
                Fill(x-8,y-8,16,16,bright);Fill(x-3,y-3,6,6,white);GUI.matrix=prev;
                for(int k=-1;k<=1;k+=2){Fill(x+35*k-2,y-5,4,10,tint);Fill(x-5,y+35*k-2,10,4,tint);}return;
            }
            Fill(x-25,y-24,52,53,shadow);Fill(x-28,y-27,50,50,body);Fill(x-24,y-23,42,42,tint);
            Fill(x-19,y-18,32,32,shadow);Fill(x-13,y-12,20,20,body);Fill(x-10,y-9,14,14,bright);
            for(int j=-1;j<=1;j++)
            {Fill(x-35,y+j*14-3,10,5,bright);Fill(x+23,y+j*14-3,10,5,tint);Fill(x+j*14-3,y-35,5,10,tint);}
        }
        void SearchHud()
        {
            if(round==null || !round.SearchActive || round.SearchSlots==null)return;
            float w=626,x=width-w-24,y=Mathf.Max(88,height*.5f-262),h=486;
            var cache=round.SearchCache;
            SurfaceBox(x,y,w,h,true);
            string source=cache.roof?"箱顶情报匣":cache.archive?"校史档案馆 · 密匣":cache.rivalPack?"对手背包 · "+cache.rivalName:cache.airdrop?"战备空投":cache.core?"回声核心箱":"区域物资箱";
            Text(x+22,y+13,440,42,round.SearchDone?"搜寻完成":"正在搜寻",32,white,true);
            Text(x+23,y+57,round.SearchDone?w-46:446,24,round.SearchDone?round.SearchFeedback:source,15,round.SearchDone?mint:muted);
            if(Button(x+w-86,y+22,64,34,"离开")){round.CloseSearch();return;}
            float end=0;int identified=0;
            foreach(var slot in round.SearchSlots){end=Mathf.Max(end,slot.finishes);if(round.SearchReady(slot))identified++;}
            if(!round.SearchDone)Text(x+w-160,y+57,137,24,identified+" / "+round.SearchSlots.Count+" 已识别",14,muted,false,TextAnchor.MiddleRight);
            float overall=Mathf.Clamp01(round.SearchTime/Mathf.Max(.01f,end));
            Fill(x+23,y+91,w-46,2,new Color(.65f,.71f,.72f,.16f));
            Fill(x+23,y+91,(w-46)*overall,2,round.SearchDone?mint:orange);
            for(int i=0;i<round.SearchSlots.Count;i++)
            {
                var slot=round.SearchSlots[i];
                bool known=round.SearchReady(slot),scanning=!known && round.SearchTime>=slot.begins;
                float sx=x+22+(i%2)*297,sy=y+108+(i/2)*137,sw=285,sh=125;
                Color quality=LootUiQuality(slot);
                Color metal=Color.Lerp(new Color(.64f,.67f,.66f),quality,.3f);
                float fresh=round.SearchRevealedIndex==i?Mathf.Clamp01(round.SearchGlow/.85f):0;
                Fill(sx,sy,sw,sh,new Color(.48f,.55f,.58f,known?.035f:.018f));
                FrameLine(sx,sy,sw,sh,scanning?new Color(orange.r,orange.g,orange.b,.58f):new Color(.68f,.74f,.75f,known?.18f:.08f));
                if(fresh>0)Fill(sx+1,sy+1,sw-2,sh-2,new Color(quality.r,quality.g,quality.b,fresh*.065f));
                float ix=sx+46,iy=sy+66;
                if(known)
                {
                    LootUiIcon(ix,iy,slot,metal);
                    Fill(sx+96,sy+16,4,4,quality);
                    Text(sx+106,sy+5,169,25,slot.empty?"空舱":LootUiGrade(slot),13,muted);
                    Text(sx+96,sy+29,180,31,slot.Name,18,slot.empty?muted:white,true);
                    string quantity=slot.item!=null?slot.Value.ToString():slot.ammunition>0?slot.ammunition+" 发":slot.kits>0?slot.kits+" 支":"—";
                    Text(sx+96,sy+60,173,31,quantity,24,slot.empty?muted:white);
                    string state=slot.empty?"扫描完成":slot.taken?"已放入背包":slot.considered?"保留现有高价物资":"已识别";
                    Text(sx+96,sy+94,175,23,state,13,slot.taken?mint:muted);
                    if(slot.taken && !slot.empty)
                    {
                        Stroke(sx+14,sy+104,sx+18,sy+108,1.5f,mint);
                        Stroke(sx+18,sy+108,sx+26,sy+98,1.5f,mint);
                    }
                }
                else
                {
                    float p=scanning?Mathf.Clamp01((round.SearchTime-slot.begins)/Mathf.Max(.01f,slot.finishes-slot.begins)):0;
                    LootUiIcon(ix,iy,slot,new Color(.12f,.15f,.16f));
                    if(scanning)
                    {
                        LootUiIcon(ix,iy,slot,metal);
                        Fill(sx+7,sy+26+80*p,80,80*(1-p),new Color(.044f,.066f,.079f,.98f));
                        for(int line=0;line<6;line++)
                            Fill(sx+9,sy+26+80*p-line*2,75,2,new Color(orange.r,orange.g,orange.b,(6-line)*.025f));
                        Fill(sx+8,sy+26+80*p,77,1,orange);
                    }
                    Text(sx+96,sy+12,174,26,scanning?"正在识别":"待识别",14,scanning?orange:muted);
                    Text(sx+96,sy+42,174,32,scanning?Mathf.RoundToInt(p*100)+" %":"封装物资",scanning?26:18,scanning?white:muted);
                    Fill(sx+96,sy+91,167,1,new Color(.66f,.73f,.75f,.14f));
                    if(scanning)Fill(sx+96,sy+91,167*p,1,orange);
                }
            }
            Rule(x+22,y+384,w-44);
            Stroke(x+25,y+404,x+25,y+423,1.5f,muted);Stroke(x+25,y+423,x+43,y+423,1.5f,muted);
            Stroke(x+43,y+423,x+43,y+404,1.5f,muted);Stroke(x+25,y+404,x+43,y+404,1.5f,muted);
            Stroke(x+29,y+404,x+29,y+399,1.5f,muted);Stroke(x+29,y+399,x+39,y+399,1.5f,muted);Stroke(x+39,y+399,x+39,y+404,1.5f,muted);
            Text(x+55,y+394,150,20,"背包占用",13,muted);
            Text(x+53,y+413,152,29,round.Bag.Count+" / "+round.Capacity,24,white);
            Text(x+220,y+394,190,20,"物资总值",13,muted);
            Text(x+218,y+413,205,29,round.Value.ToString(),24,round.SearchTransferPulse>0?gold:white);
            if(round.SearchTransferPulse>0)
                Text(x+403,y+413,195,28,(round.SearchLastGain>=0?"+":"")+round.SearchLastGain,18,mint,true,TextAnchor.MiddleRight);
            Keycap(x+23,y+454,42,"Tab");Text(x+73,y+451,76,26,"离开",14,muted);
            Keycap(x+151,y+454,64,"WASD");Text(x+223,y+451,130,26,"移动离开",14,muted);
            Text(x+366,y+451,234,26,round.SearchDone?"物资已整理":"识别后自动收取",14,round.SearchDone?mint:muted,false,TextAnchor.MiddleRight);
        }
    }
}
