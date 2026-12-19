using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // The established blockout dimensions are retained. Frames and reveals face the plaza.
        void Building(Transform root,float x,float z,float w,float d,float h)
        {
            var t=Group(root,"校园楼体 · 窗框与石材");
            t.localPosition=new Vector3(x,0,z);
            Part(t,Vector3.up*h*.5f,new Vector3(w,h,d),"#8d8b83");
            Part(t,new Vector3(0,.42f,0),new Vector3(w+.22f,.84f,d+.22f),"#59656b");
            Part(t,Vector3.up*(h+.13f),new Vector3(w+.7f,.26f,d+.7f),"#c7c2b4");
            Part(t,Vector3.up*(h-.4f),new Vector3(w+.34f,.16f,d+.34f),"#6d7376");
            Part(t,Vector3.up*(h+.47f),new Vector3(w-.4f,.52f,d-.4f),"#8a8c85");
            int floors=Mathf.Max(2,Mathf.FloorToInt((h-1.2f)/3.35f));
            float spacing=(h-1.6f)/floors;
            for(int f=0;f<floors;f++)
            {
                float y=1.9f+f*spacing;
                Part(t,new Vector3(0,y-1.04f,-d*.5f-.09f),new Vector3(w,.13f,.22f),"#b5b3a8");
                if(w<30)Part(t,new Vector3(0,y-1.04f,d*.5f+.09f),new Vector3(w,.13f,.22f),"#b5b3a8");
                int bays=Mathf.Max(2,Mathf.FloorToInt(w/3.8f));
                for(int b=0;b<bays;b++)
                {
                    float bx=-w*.5f+(b+.5f)*w/bays;
                    float ww=Mathf.Min(2.56f,w/bays-.65f);
                    bool lit=(f*11+b*7+Mathf.RoundToInt(x))%7==0;
                    var p=new Vector3(bx,y,-d*.5f-.025f);
                    Part(t,p,new Vector3(ww+.24f,2.15f,.17f),"#4a5359");
                    Part(t,p+new Vector3(0,0,-.098f),new Vector3(ww,1.91f,.052f),lit?"#c89153":"#263c49",true);
                    Part(t,p+new Vector3(0,-1.1f,-.17f),new Vector3(ww+.49f,.13f,.47f),"#c6c0ac");
                    Part(t,p+new Vector3(0,.04f,-.14f),new Vector3(.055f,1.99f,.057f),"#a5aaa4");
                    if(w<23 && (b+f)%2==0)
                        Part(t,p+new Vector3(ww*.5f+.34f,-.63f,-.21f),new Vector3(.61f,.53f,.35f),"#b7b5a8");
                }
            }
            for(float bx=-w*.5f;bx<=w*.5f+.01f;bx+=Mathf.Max(3.5f,w/Mathf.Max(2,Mathf.CeilToInt(w/7.5f))))
                Part(t,new Vector3(bx,h*.5f,-d*.5f-.14f),new Vector3(.19f,h,.31f),"#b4b0a3");
            if(Mathf.Abs(x)>50)
            {
                float face=x>0?-1:1;
                for(int f=0;f<floors;f++)
                {
                    float y=1.9f+f*spacing;
                    Part(t,new Vector3(face*(w*.5f+.065f),y-1.04f,0),new Vector3(.17f,.13f,d),"#b5b3a8");
                    int bays=Mathf.Max(2,Mathf.FloorToInt(d/4.1f));
                    for(int b=0;b<bays;b++)
                    {
                        float bz=-d*.5f+(b+.5f)*d/bays;
                        var p=new Vector3(face*(w*.5f+.035f),y,bz);
                        Part(t,p,new Vector3(.16f,2.14f,2.68f),"#4b555b");
                        Part(t,p+Vector3.right*(face*.097f),new Vector3(.055f,1.92f,2.42f),(f*5+b*3)%6==0?"#d49b58":"#293f4b",true);
                        Part(t,p+new Vector3(face*.17f,-1.1f,0),new Vector3(.42f,.12f,2.95f),"#c4c0b0");
                    }
                }
            }
            var door=new Vector3(0,1.45f,-d*.5f-.15f);
            Part(t,door,new Vector3(2.22f,2.9f,.24f),"#233743");
            Part(t,door+new Vector3(0,0,-.14f),new Vector3(.065f,2.8f,.07f),"#afb6b2");
            Part(t,door+new Vector3(0,1.65f,-.68f),new Vector3(3.6f,.2f,1.75f),"#73828b");
            for(int s=0;s<3;s++)Part(t,new Vector3(0,.08f+s*.13f,-d*.5f-.32f-.21f*(2-s)),new Vector3(3.4f,.16f,.67f+.41f*(2-s)),"#b1afa3");
        }

        void CampusDetails(Transform root)
        {
            var t=Group(root,"前主楼 · 挑檐格构与入口");
            // A deep canopy with coffered soffit, a stepped fascia and continuous bronze reveal.
            Part(t,new Vector3(0,29.06f,108.8f),new Vector3(103.7f,.22f,46.1f),"#7f8178");
            for(int i=-12;i<=12;i++)
                Part(t,new Vector3(i*4.1f,28.89f,108.8f),new Vector3(.17f,.32f,46.0f),"#b4b3a4");
            for(int i=0;i<12;i++)
                Part(t,new Vector3(0,28.89f,86.6f+i*4.05f),new Vector3(103.4f,.32f,.18f),"#b4b3a4");
            for(int s=-1;s<=1;s+=2)
            {
                Part(t,new Vector3(s*51.81f,30.2f,109),new Vector3(.19f,1.2f,46.7f),"#c6c0ae");
                Part(t,new Vector3(s*51.94f,29.65f,109),new Vector3(.1f,.09f,46.7f),"#aa895e");
                for(int p=0;p<3;p++)
                {
                    float xx=s*(31.5f+p*8.8f);
                    Part(t,new Vector3(xx,13.95f,99),new Vector3(.78f,27.9f,.84f),"#b7b5a9");
                    Part(t,new Vector3(xx,.5f,99),new Vector3(1.1f,1f,1.19f),"#737d7d");
                    Part(t,new Vector3(xx,27.95f,99),new Vector3(1.46f,.43f,1.67f),"#91988e");
                }
                for(int k=0;k<8;k++)
                {
                    float xx=s*(12+k*4.8f);
                    Part(t,new Vector3(xx,3.4f,113.34f),new Vector3(3.9f,5.8f,.13f),"#28434d",true);
                    Part(t,new Vector3(xx,3.4f,113.22f),new Vector3(.065f,5.8f,.055f),"#aeb7b1");
                    Part(t,new Vector3(xx,3.4f,113.18f),new Vector3(3.9f,.06f,.06f),"#aeb7b1");
                }
            }
            for(int s=0;s<5;s++)
                Part(t,new Vector3(0,.08f+s*.12f,112.8f-s*.28f),new Vector3(22f,.15f,1.65f+s*.55f),"#9e9f92");
            Part(t,new Vector3(0,15.15f,113.28f),new Vector3(20.9f,.23f,.38f),"#c9c3ad");
            Part(t,new Vector3(0,16.2f,113.39f),new Vector3(20.4f,1.6f,.18f),"#6b5140");
            // Six separated bronze plaques retain the university sign's rhythm at this distance.
            for(int i=0;i<6;i++)
            {
                float x=(i-2.5f)*2.15f;
                Part(t,new Vector3(x,16.2f,113.24f),new Vector3(1.46f,1.1f,.11f),"#bc9a62");
                Part(t,new Vector3(x,16.2f,113.17f),new Vector3(1.14f,.06f,.055f),"#4d4032");
                Part(t,new Vector3(x,16.2f,113.16f),new Vector3(.07f,.8f,.055f),"#4d4032");
            }
        }
    }
}
