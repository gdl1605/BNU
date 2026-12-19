using UnityEngine;
namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Color SearchQuality(SearchSlot s) => s.item!=null?(s.item.id=="survey"?new Color(1,.67f,.27f):s.item.pool=="echo"?violet:s.Value>=700?gold:s.Value>=180?mint:muted):s.kits>0?mint:cyan;
        string SearchGrade(SearchSlot s) => s.item!=null?(s.item.id=="survey"?"情报 / 测绘芯片":s.item.id=="chronicle"?"馆藏 / 校史手稿":s.item.pool=="echo"?"独特 / 核心":s.Value>=700?"稀有 / 高价值":s.Value>=180?"精良 / 回收物":"常见 / 元器件"):s.kits>0?"战备 / 医疗":"战备 / 补给";
        void SearchRing(float x,float y,float r,Color c,int count=20)
        {
            var old=GUI.matrix;
            for(int j=0;j<count;j++)
            {GUI.matrix=old;Turn(j*360f/count,new Vector2(x,y));Fill(x-r*.19f,y-r,r*.38f,3,c);}
            GUI.matrix=old;
        }
        void SearchIcon(float x,float y,SearchSlot s,Color tint)
        {
            Color body=Color.Lerp(new Color(.12f,.2f,.24f),tint,.48f),bright=Color.Lerp(tint,white,.4f),shadow=new Color(.025f,.05f,.07f);
            if(s.empty){SearchRing(x,y,20,slate,12);Fill(x-13,y-1,26,2,muted);return;}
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
                {SearchRing(x-15+i*14,y+3,19,body);SearchRing(x-15+i*14,y,17,bright);}
                Fill(x-29,y-4,58,10,shadow);Fill(x-27,y-3,54,6,tint);
                Fill(x-29,y-28,10,9,bright);Fill(x+16,y+23,12,9,tint);return;
            }
            if(id=="salvage-lens"||id=="lens")
            {
                SearchRing(x+3,y+4,31,shadow);SearchRing(x,y,29,body);SearchRing(x,y,24,bright);SearchRing(x,y,20,tint);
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
                SearchRing(x+13,y+10,9,tint,12);Fill(x+6,y+3,14,14,Color.Lerp(shadow,new Color(.67f,.17f,.11f),visibility));
                Fill(x+9,y+6,8,8,tint);Fill(x+12,y+7,2,6,inkColor);Fill(x+10,y+9,6,2,inkColor);
                return;
            }
            if(id=="dogtag")
            {
                SearchRing(x-10,y-20,15,bright,16);
                var saved=GUI.matrix;Turn(-13,new Vector2(x,y));
                Fill(x-15,y-8,39,43,shadow);Fill(x-19,y-12,38,43,body);
                Fill(x-15,y-8,30,35,bright);Fill(x-12,y-5,24,29,tint);
                Fill(x-4,y-7,8,5,shadow);
                for(int k=0;k<3;k++)Fill(x-8,y+4+k*6,16-(k%2)*4,2,shadow);
                GUI.matrix=saved;return;
            }
            if(id=="key")
            {
                SearchRing(x-12,y-11,18,body);SearchRing(x-14,y-13,15,bright);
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
                SearchRing(x,y,33,tint,12);SearchRing(x,y,27,body,12);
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
            if(round==null||!round.SearchActive)return;
            float bx=(width-1010)*.5f,y=(height-530)*.5f,bagW=300,x=bx+320,w=690;
            Fill(bx-6,y-6,1022,491,new Color(.006f,.02f,.03f,.94f));
            Fill(bx,y,bagW,470,new Color(.025f,.052f,.066f,.98f));Fill(x,y,w,470,new Color(.023f,.048f,.066f,.99f));
            Fill(bx,y,bagW,3,orange);Fill(x,y,w,3,round.SearchCache.roof?orange:round.SearchCache.archive || round.SearchCache.airdrop?gold:cyan);
            Text(x+20,y+10,475,32,round.SearchDone?"搜寻完成":"正在搜寻物资",20,white,true);
            Text(x+21,y+42,530,26,round.SearchCache.roof?"箱顶情报匣":round.SearchCache.archive?"校史档案馆   /   密匣":round.SearchCache.rivalPack?"对手背包   /   "+round.SearchCache.rivalName:round.SearchCache.airdrop?"战备空投":round.SearchCache.core?"加密物资箱":"区域物资箱",14,muted);
            if(round.SearchCache.archive)
            {
                SearchRing(x+w-112,y+40,17,gold,16);
                Center(x+w-128,y+24,32,31,"藏",16,gold);
            }
            if(Button(x+w-81,y+17,62,33,"离开")){round.CloseSearch();return;}
            float end=0;
            foreach(var s in round.SearchSlots)end=Mathf.Max(end,s.finishes);
            float overall=Mathf.Clamp01(round.SearchTime/Mathf.Max(.01f,end));
            Fill(x+20,y+76,w-40,3,slate);Fill(x+20,y+76,(w-40)*overall,3,cyan);
            for(int i=0;i<round.SearchSlots.Count;i++)
            {
                var s=round.SearchSlots[i];bool ready=round.SearchReady(s),active=!ready&&round.SearchTime>=s.begins;
                float cx=x+20+(i%2)*331,cy=y+91+(i/2)*139;

                var tint=SearchQuality(s);float flash=round.SearchRevealedIndex==i?Mathf.Clamp01(round.SearchGlow/.85f):0;
                Fill(cx,cy,319,127,new Color(.048f,.092f,.119f));
                if(flash>0)Fill(cx,cy,319,127,new Color(tint.r,tint.g,tint.b,flash*.23f));
                Fill(cx,cy,3,127,ready?tint:active?cyan:slate);

                Fill(cx+12,cy+28,88,86,new Color(.02f,.044f,.058f));
                if(ready)
                {
                    if(s.item!=null && s.item.id=="chronicle")
                    {
                        Fill(cx+7,cy+23,99,96,new Color(.78f,.51f,.12f,.09f+flash*.14f));
                        SearchRing(cx+56,cy+70,39,new Color(gold.r,gold.g,gold.b,.38f+flash*.4f),24);
                    }
                    SearchIcon(cx+56,cy+70,s,s.taken?Color.Lerp(tint,white,.12f):tint);
                    Text(cx+113,cy+8,192,21,s.empty?"信号消散":SearchGrade(s),12,tint,true);
                    Text(cx+112,cy+32,196,31,s.Name,19,white,true);
                    string amount=s.item!=null?"价值  "+s.Value:s.ammunition>0?s.ammunition+" 发 / 当前武器":s.kits>0?s.kits+" 支 / 治疗补给":"空舱";
                    Text(cx+113,cy+65,190,26,amount,17,tint,true);
                    Text(cx+113,cy+97,194,23,s.empty?"空舱":s.taken?(s.item!=null&&s.item.id=="survey"?"情报已收入背包":s.item!=null&&s.item.id=="chronicle"?"馆藏已收入背包":"已自动收取"):s.considered?"保留当前高价物资":"识别完成",13,s.taken?mint:muted,true);
                    if(s.item!=null && s.item.id=="chronicle")
                    {
                        SearchRing(cx+286,cy+102,12,gold,12);
                        Center(cx+275,cy+90,22,24,"藏",12,gold);
                    }
                }
                else
                {
                    float p=active?Mathf.Clamp01((round.SearchTime-s.begins)/Mathf.Max(.01f,s.finishes-s.begins)):0;
                    SearchIcon(cx+56,cy+70,s,slate);
                    if(active)
                    {
                        SearchIcon(cx+56,cy+70,s,Color.Lerp(cyan,tint,p));
                        Fill(cx+12,cy+28+86*p,88,86*(1-p),new Color(.02f,.044f,.058f));
                        for(int k=0;k<5;k++)Fill(cx+12,cy+28+86*p-k*2,88,2,new Color(.35f,.94f,1,(5-k)*.045f));
                        Fill(cx+10,cy+28+86*p,92,2,s.item!=null&&(s.item.id=="chronicle" || s.item.id=="survey")?tint:cyan);
                        for(int k=0;k<12;k++)Fill(cx+113+k*15,cy+104,10,3,k<Mathf.FloorToInt(p*12)?cyan:slate);
                    }
                    Text(cx+113,cy+19,190,23,active?"正在扫描物品轮廓":"加密封装",13,active?cyan:muted,true);
                    Text(cx+112,cy+47,195,31,active?"识别中…":"未知物品",21,active?white:muted,true);
                    Text(cx+113,cy+81,194,22,active?Mathf.RoundToInt(p*100)+" %   /   材质解析":"等待扫描序列",13,muted);
                }
            }
            Center(x+20,y+391,w-40,49,round.SearchFeedback,19,round.SearchDone?mint:white);
            Text(bx+19,y+10,260,34,"随身背包   "+round.Bag.Count+" / "+round.Capacity,20,white,true);
            var gain=round.SearchTransferPulse;var valueColor=gain>0?Color.Lerp(gold,white,gain):gold;
            Text(bx+20,y+48,164,35,"价值  "+round.Value,21,valueColor,true);
            if(gain>0)Text(bx+155,y+50-6*gain,124,31,(round.SearchLastGain>=0?"+":"")+round.SearchLastGain,19,round.SearchLastGain>=0?mint:orange,true,TextAnchor.MiddleRight);

            for(int i=0;i<round.Bag.Count;i++)
            {
                var item=round.Bag[i];float iy=y+116+i*27;
                bool locked=round.SearchProtected(item);
                Fill(bx+12,iy,276,25,i%2==0?new Color(.045f,.085f,.103f):new Color(.032f,.065f,.08f));
                Fill(bx+12,iy,3,25,locked?violet:item.value>=700?gold:slate);
                Text(bx+24,iy,168,25,item.name,14,white,false);
                Text(bx+192,iy,81,25,locked?"锁定":item.value.ToString(),14,locked?violet:gold,true,TextAnchor.MiddleRight);
            }
            Text(bx+20,y+391,264,25,"备弹 "+round.Reserve+"   /   治疗剂 "+round.Kits,15,mint,true);
        }
    }
}
