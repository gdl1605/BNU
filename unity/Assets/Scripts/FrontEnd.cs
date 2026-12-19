using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        readonly Color frontRed=new Color(1,.39f,.24f);
        readonly Color frontBlue=new Color(.47f,.88f,.91f);
        Texture2D studioGradient,studioGlow,frontFade;

        void FrontGradient(float opacity)
        {
            if(!frontFade)
            {
                frontFade=new Texture2D(256,1,TextureFormat.RGBA32,false){name="大厅柔和遮罩",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp};
                var shades=new Color[256];
                for(int i=0;i<256;i++)
                {
                    float v=i/255f;
                    shades[i]=new Color(.008f,.027f,.036f,Mathf.Lerp(1,.022f,Mathf.SmoothStep(0,1,v*1.5f)));
                }
                frontFade.SetPixels(shades);frontFade.Apply(false,true);
            }
            GUI.color=new Color(1,1,1,opacity);
            GUI.DrawTexture(new Rect(0,0,width,height),frontFade,ScaleMode.StretchToFill,true);
            GUI.color=Color.white;
        }
        bool FrontLink(float x,float y,float w,string text,bool active=false)
        {
            var rect=new Rect(x,y,w,42);
            bool hover=rect.Contains(Event.current.mousePosition);
            if(hover)Fill(x,y,w,42,new Color(.83f,.88f,.90f,.08f));
            Text(x,y,w,42,text,16,active?orange:hover?white:muted,active,TextAnchor.MiddleCenter);
            return GUI.Button(rect,GUIContent.none,GUIStyle.none);
        }

        void Brand(float x,float y)
        {
            for(int i=0;i<3;i++)
            {
                float top=y+11+(i==1?-5:0);
                Stroke(x+2+i*8,y+31,x+10+i*8,top,4,orange);
            }
            Text(x+40,y-2,80,42,"BNU",21,white,true);
            Fill(x+102,y+10,1,19,fineLine);
            Text(x+119,y-1,200,42,"平行校园",15,muted);
        }

        void Lobby()
        {
            FrontGradient(.96f);
            float x=width*.067f,y=height*.5f-212;
            if(showingMore){MoreOptions();return;}
            Brand(x,29);
            var settings=new Rect(width-x-115,26,116,42);
            bool over=settings.Contains(Event.current.mousePosition);
            Fill(settings.x,settings.y,116,42,new Color(.02f,.054f,.07f,over?.93f:.70f));
            FrameLine(settings.x,settings.y,116,42,over?muted:fineLine);
            for(int i=0;i<2;i++)
            {
                float lineY=settings.y+17+8*i;
                Fill(settings.x+18,lineY,19,1.5f,white);
                Fill(settings.x+21+8*i,lineY-2.5f,4,6,white);
            }
            Text(settings.x+50,25,65,42,"设置",16,white);
            if(GUI.Button(settings,GUIContent.none,GUIStyle.none)){OpenSettings();return;}

            Fill(x,y+13,25,2,orange);
            Text(x+37,y-1,455,28,hardRaid?"京师广场    /    高危合约    ·    03:00":"京师广场    /    标准行动    ·    04:00",15,hardRaid?frontRed:orange,true);
            Text(x-5,y+33,620,101,"京师回收线",75,white,true);
            Text(x,y+149,540,40,"搜集物资，活着撤离。",23,white);
            float guide=y+213;
            for(int i=0;i<2;i++)
            {
                var c=i==0?orange:mint;
                float gy=guide+37*i;
                var matrix=GUI.matrix;
                Turn(45,new Vector2(x+6,gy+14));
                FrameLine(x+1,gy+9,10,10,c);
                Fill(x+4,gy+12,4,4,c);GUI.matrix=matrix;
                Text(x+26,gy-1,440,29,i==0?"沿橙色指引找箱，按住 E 搜索":"抵达绿色撤离区，按住 E 四秒",16,muted);
            }
            var deploy=new Rect(x,y+325,334,62);
            bool hover=deploy.Contains(Event.current.mousePosition);
            Fill(x,deploy.y,334,62,hover?new Color(1,.71f,.46f):orange);
            Text(x+23,deploy.y-1,224,62,hardRaid?"进入高危行动":"开始行动",22,ink,true);
            float arrow=x+289+(hover?4:0),mid=deploy.center.y;
            Fill(arrow-11,mid-1,24,2,ink);
            Stroke(arrow+4,mid-8,arrow+13,mid,2,ink);Stroke(arrow+4,mid+8,arrow+13,mid,2,ink);
            if(GUI.Button(deploy,GUIContent.none,GUIStyle.none)){StartRound();return;}
            if(FrontLink(x-9,y+403,100,"战备仓库")){SetMode(ScreenMode.Loadout);return;}
            Fill(x+102,y+415,1,18,fineLine);
#if UNITY_WEBGL && !UNITY_EDITOR
            if(FrontLink(x+113,y+403,106,"好友联机",true)){OpenRoom();return;}
            Fill(x+228,y+415,1,18,fineLine);
            if(FrontLink(x+236,y+403,102,"更多玩法")){showingMore=true;return;}
#else
            if(FrontLink(x+116,y+403,118,"更多玩法")){showingMore=true;return;}
#endif

            var op=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            Rule(x,height-83,364);
            Text(x,height-69,370,31,op.name+"    /    "+weapon.name,14,muted);
            Text(x+345,height-69,216,31,profile.credits.ToString("N0")+"  回收币",14,gold);
        }

        void MoreOptions()
        {
            Fill(0,0,width,height,new Color(.013f,.035f,.050f,.52f));
            float x=width*.067f,y=height*.5f-218;
            Brand(x,29);
            Text(x-1,y-4,510,61,"更多玩法",40,white,true);
            Text(x,y+69,550,32,"选择行动方式",16,muted);
            float list=y+130;
            for(int i=0;i<2;i++)
            {
                var rect=new Rect(x,list+i*110,490,96);
                bool over=rect.Contains(Event.current.mousePosition);
                SurfaceBox(rect.x,rect.y,rect.width,rect.height,over);
                if(over)FrameLine(rect.x,rect.y,rect.width,rect.height,orange);
                Text(x+23,rect.y+12,320,38,i==0?"高危合约":"木铎竞技场",21,white,true);
                Text(x+23,rect.y+50,363,31,i==0?"三分钟限时，巡逻增强，回收收益 ×1.6":"练习对战，或与身边的好友同屏交手",15,muted);
                Text(x+379,rect.y+25,86,39,i==0?hardRaid?"已开启":"开启":"进入",16,i==0&&hardRaid?mint:orange,true,TextAnchor.MiddleRight);
                if(GUI.Button(rect,GUIContent.none,GUIStyle.none))
                {
                    showingMore=false;
                    if(i==0)hardRaid=!hardRaid;
                    else SetMode(ScreenMode.ArenaMenu);
                    return;
                }
            }
            if(Button(x,y+389,182,46,"返回大厅")){showingMore=false;return;}
        }

        void EnsureStudioTextures()
        {
            if(studioGradient)return;
            studioGradient=new Texture2D(128,256,TextureFormat.RGBA32,false){name="战备工作室"};
            studioGlow=new Texture2D(128,128,TextureFormat.RGBA32,false){name="平台反射"};
            var pixels=new Color[128*256];
            for(int yy=0;yy<256;yy++)for(int xx=0;xx<128;xx++)
            {
                float u=(xx-63.5f)/64,v=yy/255f;
                float halo=Mathf.Exp(-u*u*2.6f-Mathf.Pow(v-.53f,2)*7);
                var c=Color.Lerp(new Color(.015f,.036f,.05f),new Color(.087f,.167f,.183f),halo);
                c+=new Color(.025f,.012f,.004f)*Mathf.Pow(1-v,3);
                pixels[yy*128+xx]=c;
            }
            studioGradient.SetPixels(pixels);studioGradient.Apply(false,true);
            pixels=new Color[128*128];
            for(int yy=0;yy<128;yy++)for(int xx=0;xx<128;xx++)
            {
                float r=new Vector2((xx-63.5f)/64,(yy-63.5f)/64).magnitude;
                float ring=Mathf.Exp(-Mathf.Pow((r-.74f)*36,2));
                pixels[yy*128+xx]=new Color(.34f,.76f,.78f,Mathf.Clamp01(Mathf.Exp(-r*r*5)*.25f+ring*.67f));
            }
            studioGlow.SetPixels(pixels);studioGlow.Apply(false,true);
        }
    }
}
