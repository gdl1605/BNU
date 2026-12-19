using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Color SearchQuality(SearchSlot s)
        {
            return s.item!=null?(s.item.pool=="echo"?violet:s.Value>=700?gold:orange):s.kits>0?mint:cyan;
        }

        void SearchIcon(float x,float y,SearchSlot s,Color tint)
        {
            if(s.empty)
            {
                for(int k=0;k<4;k++) Fill(x-20+k*12,y-1,6,2,muted);
                return;
            }
            if(s.ammunition>0)
            {
                for(int i=0;i<3;i++)
                {
                    Fill(x-22+i*17,y-16,10,30,tint);
                    Fill(x-21+i*17,y-22,8,7,tint);
                    Fill(x-23+i*17,y+15,12,4,tint);
                    Fill(x-19+i*17,y-12,2,18,panel);
                }
                return;
            }
            if(s.kits>0)
            {
                Fill(x-22,y-25,44,50,tint);
                Fill(x-19,y-21,38,42,panel);
                Fill(x-3,y-12,6,26,tint);Fill(x-12,y-3,24,6,tint);
                Fill(x-12,y-29,24,5,tint);
                return;
            }
            string id=s.item==null?"":s.item.id;
            if(id=="salvage-wire" || id=="fiber")
            {
                for(int n=0;n<3;n++)
                {
                    Fill(x-23+n*15,y-19,9,38,tint);Fill(x-20+n*15,y-15,3,30,panel);
                    Fill(x-21+n*15,y-24,5,6,tint);Fill(x-21+n*15,y+19,5,6,tint);
                }
                return;
            }
            if(id=="salvage-lens" || id=="lens")
            {
                var prev=GUI.matrix;
                for(int j=0;j<12;j++)
                {
                    GUI.matrix=prev;Turn(j*30,new Vector2(x,y));
                    Fill(x-7,y-27,14,5,tint);Fill(x-5,y-19,10,3,tint);
                }
                GUI.matrix=prev;Fill(x-2,y-9,4,18,tint);Fill(x-9,y-2,18,4,tint);
                return;
            }
            if(id=="salvage-cell" || id=="cell")
            {
                Fill(x-19,y-23,38,46,tint);Fill(x-15,y-19,30,38,panel);
                Fill(x-12,y-27,7,5,tint);Fill(x+5,y-27,7,5,tint);
                for(int k=0;k<3;k++) Fill(x-11,y-12+k*10,22,6,tint);
                return;
            }
            if(id=="salvage-relay" || id=="regulator" || id=="chip")
            {
                Fill(x-17,y-19,34,38,tint);Fill(x-13,y-15,26,30,panel);
                Fill(x-8,y-10,16,20,tint);
                for(int j=-1;j<=1;j++)
                {
                    Fill(x-25,y+j*13-2,8,4,tint);Fill(x+17,y+j*13-2,8,4,tint);
                }
                return;
            }
            var mat=GUI.matrix;
            Turn(45,new Vector2(x,y));
            if(id=="echo")
            {
                Fill(x-26,y-26,52,52,tint);Fill(x-23,y-23,46,46,panel);
                Fill(x-5,y-34,10,10,tint);Fill(x-5,y+24,10,10,tint);
            }
            Fill(x-21,y-21,42,42,tint);Fill(x-17,y-17,34,34,panel);
            Fill(x-10,y-10,20,20,tint);Fill(x-6,y-6,12,12,panel);
            for(int i=-1;i<=1;i+=2)
            {Fill(x+23*i-2,y-9,4,18,tint);Fill(x-9,y+23*i-2,18,4,tint);}
            GUI.matrix=mat;
        }

        void SearchHud()
        {
            if(round==null || !round.SearchActive) return;
            float x=width-626,y=101,w=600;
            Fill(x-295,y,895,493,new Color(.016f,.04f,.058f,.9f));
            Fill(x,y,w,460,new Color(.018f,.05f,.073f,.98f));
            Fill(x,y,w,3,cyan);
            Text(x+22,y+11,350,34,"物资扫描   /   FIELD SCANNER",19,white,true);
            Text(x+23,y+47,445,25,round.SearchCache.core?"加密物资箱   ·   逐格识别":"区域物资箱   ·   逐格识别",15,muted);
            if(Button(x+w-89,y+16,67,36,"退出")) {round.CloseSearch();return;}
            float total=round.SearchSlots[round.SearchSlots.Count-1].finishes;
            float scan=Mathf.Clamp01(round.SearchTime/total);
            Fill(x+23,y+84,w-46,3,slate);
            Fill(x+23,y+84,(w-46)*scan,3,cyan);
            for(int i=0;i<round.SearchSlots.Count;i++)
            {
                var s=round.SearchSlots[i];
                float bx=x+23+(i%2)*283,by=y+96+(i/2)*124;
                bool ready=round.SearchReady(s),current=!ready && round.SearchTime>=s.begins;
                var tint=ready?SearchQuality(s):current?cyan:muted;
                var bounds=new Rect(bx,by,270,113);
                bool hover=bounds.Contains(Event.current.mousePosition);
                Fill(bx,by,270,113,s.taken?new Color(.035f,.075f,.09f):hover&&ready?new Color(.12f,.21f,.25f):new Color(.055f,.11f,.14f));
                Fill(bx,by,3,113,tint*(s.taken?.45f:1));
                Text(bx+12,by+7,41,22,(i+1).ToString("00"),13,muted,true);
                if(ready)
                {
                    SearchIcon(bx+46,by+65,s,tint*(s.taken?.5f:1));
                    Text(bx+88,by+24,174,31,s.Name,18,s.taken?muted:white,true);
                    string detail=s.item!=null?"价值   "+s.Value:s.ammunition>0?s.ammunition+" 发   /   当前武器":s.kits>0?s.kits+" 支   /   即时补给":"扫描完成";
                    Text(bx+88,by+56,170,25,detail,14,s.taken?muted:tint);
                    Text(bx+88,by+83,166,23,s.taken?(s.empty?"—":"已收入背包"):"点击收取   /   "+(i+1),13,s.taken?muted:tint,true);
                    if(!s.taken && GUI.Button(bounds,GUIContent.none,GUIStyle.none)) {round.TakeSearchSlot(i);return;}
                }
                else
                {
                    float reveal=current?Mathf.Clamp01((round.SearchTime-s.begins)/(s.finishes-s.begins)):0;
                    SearchIcon(bx+46,by+60,s,current?new Color(.12f,.28f,.32f):slate);
                    if(current) Fill(bx+13,by+20+78*reveal,66,2,cyan);
                    if(!current) Center(bx+25,by+43,44,44,"?",25,muted);
                    Text(bx+88,by+30,174,32,current?"正在识别…":"等待扫描",18,current?white:muted,true);
                    Text(bx+88,by+67,162,24,current?Mathf.RoundToInt(reveal*100)+" %":"信号已接入",14,current?cyan:muted);
                    Fill(bx+88,by+103,155,2,slate);Fill(bx+88,by+103,155*reveal,2,cyan);
                    if(current)
                    {
                        float line=by+9+92*reveal;
                        Fill(bx+7,line,256,2,new Color(.3f,.9f,1,.65f));
                    }
                }
            }
            Text(x+23,y+352,550,27,round.NoticeTime>0?round.Notice:round.SearchFinished?"扫描完成   ·   收取已识别物资":"扫描进行中   ·   敌机仍在行动",15,round.SearchFinished?mint:gold,true);
            if(Button(x+23,y+391,270,45,"E   收取已识别",true)) {round.TakeSearchReady();return;}
            if(Button(x+305,y+391,271,45,round.SearchAutoTake?"自动收取   已开启":"自动收取   点击开启")) round.SearchAutoTake=!round.SearchAutoTake;
            Text(x+8,y+465,w-8,25,"长按 E 自动收取    ·    1—4 收取对应格    ·    Esc / Tab 退出",14,white,true);
            float bagX=x-294;
            Fill(bagX,y,276,389,new Color(.018f,.05f,.073f,.94f));
            Fill(bagX,y,276,3,orange);
            Text(bagX+19,y+15,241,35,"随身背包   "+round.Bag.Count+" / "+round.Capacity,20,white,true);
            Text(bagX+19,y+52,240,30,"物资价值   "+round.Value,18,gold,true);
            for(int i=0;i<round.Bag.Count && i<8;i++)
            {
                var item=round.Bag[i];
                float iy=y+98+i*29;
                Fill(bagX+19,iy+5,3,17,item.value>=700?gold:orange);
                Text(bagX+29,iy,165,28,item.name,15,white);
                Text(bagX+182,iy,74,28,item.value.ToString(),15,gold,true,TextAnchor.MiddleRight);
            }
            Text(bagX+19,y+333,240,25,"备弹  "+round.Reserve+"    治疗剂  "+round.Kits,15,mint);
            Text(bagX+18,y+398,259,48,"领取后立即放入背包\n再次打开会继续识别",14,muted);
        }
    }
}
