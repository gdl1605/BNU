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
            var rect=new Rect(x,y,w,44);
            bool hover=rect.Contains(Event.current.mousePosition);
            Text(x,y,w,44,text,16,active?white:hover?frontBlue:muted,active,TextAnchor.MiddleCenter);
            if(active)Fill(x+16,y+42,w-32,2,orange);
            return GUI.Button(rect,GUIContent.none,GUIStyle.none);
        }
        void Lobby()
        {
            FrontGradient(.94f);
            if(showingMore){MoreOptions();return;}
            float x=width*.064f,y=height*.20f;
            Text(x,25,400,42,"BNU  /  平行校园",21,white,true);
            if(FrontLink(width-x-145,24,145,"灵敏度与设置")){showingHelp=true;return;}
            Fill(x,y+8,32,2,orange);
            Text(x+45,y-6,480,32,"09    战地改装",16,orange,true);
            Text(x-5,y+35,680,111,"京师回收线",80,white,true);
            Text(x,y+151,590,42,"搜到物资，活着撤离。",26,white,true);
            string[] steps={"沿橙色箭头找箱，按住 E 搜索","左键迎击，或绕开对手","沿绿色箭头进圈，按住 E 4 秒"};
            Color[] tints={orange,muted,mint};
            for(int i=0;i<3;i++)
            {
                float sy=y+216+i*41;
                Text(x,sy,30,32,(i+1).ToString("00"),14,tints[i],true);
                Text(x+39,sy,510,32,steps[i],18,i==0?white:tints[i]);
            }
            var deploy=new Rect(x,y+365,340,70);
            bool hover=deploy.Contains(Event.current.mousePosition);
            Fill(deploy.x,deploy.y,deploy.width,deploy.height,hover?gold:orange);
            Text(x+25,y+371,235,56,"开始行动",27,ink,true);
            Text(x+254,y+372,65,55,"回车",14,new Color(.08f,.15f,.16f),false,TextAnchor.MiddleCenter);
            if(GUI.Button(deploy,GUIContent.none,GUIStyle.none)){StartRound();return;}
            if(hardRaid)Text(x,y+442,450,25,"高危合约已开启    ·    03:00    ·    收益 ×1.6",13,frontRed);
            var more=new Rect(x,y+475,210,42);
            bool moreHover=more.Contains(Event.current.mousePosition);
            Text(x,more.y,210,42,"装备与更多   ＋",16,moreHover?white:muted);
            if(GUI.Button(more,GUIContent.none,GUIStyle.none))showingMore=true;
            if(showingMore) MoreOptions();
        }
        void MoreOptions()
        {
            Fill(0,0,width,height,new Color(.005f,.014f,.02f,.88f));
            float x=width*.5f-330,y=height*.5f-286;
            Fill(x,y,660,572,new Color(.023f,.055f,.075f,.98f));
            Fill(x,y,660,2,orange);
            Text(x+30,y+20,600,46,"装备与更多",30,white,true);
            Text(x+30,y+79,600,27,"回收币    "+profile.credits+"       累计撤离    "+profile.escapes,16,gold,true);
            var op=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var gun=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x+30,y+112,600,27,"当前配装    "+op.name+" · "+op.role+"   /   "+gun.name,15,muted);
            Fill(x+30,y+154,600,1,new Color(.3f,.45f,.5f,.38f));
            if(Button(x+30,y+176,600,53,"更换角色与装备"))
                {showingMore=false;SetMode(ScreenMode.Loadout);return;}
            if(Button(x+30,y+239,600,46,"操作与设置"))
                {showingMore=false;showingHelp=true;return;}
            if(Button(x+30,y+295,600,46,"木铎竞技场   /   人机与同屏双人"))
                {showingMore=false;SetMode(ScreenMode.ArenaMenu);return;}
            float ty=y+363;
            var toggle=new Rect(x+30,ty,600,75);
            Fill(toggle.x,toggle.y,toggle.width,toggle.height,new Color(.035f,.078f,.098f));
            Text(x+47,ty+5,430,31,"高危合约",18,white,true);
            Text(x+47,ty+38,500,27,"03:00    ·    更强敌机    ·    收益 ×1.6",14,muted);
            Text(x+517,ty+6,95,31,hardRaid?"已开启":"开启",16,hardRaid?frontRed:muted,true,TextAnchor.MiddleRight);
            if(GUI.Button(toggle,GUIContent.none,GUIStyle.none)){hardRaid=!hardRaid;}
            if(Button(x+30,y+474,600,54,"返回",true)){showingMore=false;return;}
            Text(x+30,y+533,600,25,"Esc 返回行动大厅",13,muted,false,TextAnchor.MiddleCenter);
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
