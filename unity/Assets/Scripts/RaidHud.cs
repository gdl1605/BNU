using UnityEngine;
using System;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Texture2D coverArt;
        GUIStyle label;
        Font typeBody,typeHeading;
        Matrix4x4 labelTransform;
        float width, height, scale;
        readonly Color orange=new Color(1,.63f,.32f);
        readonly Color mint=new Color(.45f,.91f,.75f);
        readonly Color muted=new Color(.68f,.75f,.78f);
        readonly Color gold=new Color(1,.8f,.34f);
        readonly Color panel=new Color(.061f,.107f,.137f,.94f);
        readonly Color white=new Color(.963f,.968f,.95f);
        readonly Color ink=new Color(.031f,.062f,.081f);

        static void Turn(float angle,Vector2 anchor)
        {
            // Keep pivots in the same logical pixel space as the 1280-wide HUD.
            var p=new Vector3(anchor.x,anchor.y,0);
            GUI.matrix=GUI.matrix*Matrix4x4.Translate(p)*Matrix4x4.Rotate(Quaternion.Euler(0,0,angle))*Matrix4x4.Translate(-p);
        }

        void Fill(float x,float y,float w,float h,Color color)
        {
            GUI.color=color; GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture); GUI.color=Color.white;
        }
        void Text(float x,float y,float w,float h,string s,int size,Color color,
            bool bold=false,TextAnchor align=TextAnchor.MiddleLeft)
        {
            label.normal.textColor=color;
            label.font=bold?typeHeading:typeBody;
            label.fontSize=Mathf.Max(1,Mathf.RoundToInt(size*scale));
            label.alignment=align;
            // Use native atlas pixels at the display scale. Only transformed captions need an extra matrix.
            var matrix=GUI.matrix;
            GUI.matrix=matrix*labelTransform;
            GUI.Label(new Rect(Mathf.Round(x*scale),Mathf.Round(y*scale),Mathf.Ceil(w*scale),Mathf.Ceil(h*scale)),s,label);
            GUI.matrix=matrix;
        }
        void Center(float x,float y,float w,float h,string s,int px,Color c)
        {
            Text(x,y,w,h,s,px,c,true,TextAnchor.MiddleCenter);
        }
        readonly Color fineLine=new Color(.77f,.87f,.91f,.17f);
        void Rule(float x,float y,float w)=>Fill(x,y,w,1/scale,fineLine);
        void FrameLine(float x,float y,float w,float h,Color c)
        {
            float px=1/scale;
            Fill(x,y,w,px,c);Fill(x,y+h-px,w,px,c);
            Fill(x,y+px,px,h-2*px,c);Fill(x+w-px,y+px,px,h-2*px,c);
        }
        void Stroke(float x1,float y1,float x2,float y2,float thickness,Color color)
        {
            var m=GUI.matrix;
            var anchor=new Vector2(x1,y1);
            var d=new Vector2(x2-x1,y2-y1);
            Turn(Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg,anchor);
            Fill(x1,y1-thickness*.5f,d.magnitude,thickness,color);
            GUI.matrix=m;
        }
        void SurfaceBox(float x,float y,float w,float h,bool raised=false)
        {
            Fill(x,y,w,h,raised?new Color(.092f,.145f,.18f,.95f):new Color(.039f,.076f,.098f,.92f));
            FrameLine(x,y,w,h,fineLine);
        }
        void Keycap(float x,float y,float w,string title)
        {
            Fill(x,y,w,23,new Color(.82f,.9f,.94f,.09f));
            FrameLine(x,y,w,23,new Color(.84f,.9f,.96f,.31f));
            Center(x,y-1,w,24,title,13,white);
        }
        bool Button(float x,float y,float w,float h,string title,bool primary=false)
        {
            var rect=new Rect(x,y,w,h);
            bool hover=rect.Contains(Event.current.mousePosition);
            Color shade=primary?(hover?new Color(1,.72f,.49f):orange):
                (hover?new Color(.18f,.26f,.3f,.95f):new Color(.095f,.156f,.19f,.90f));
            Fill(x,y,w,h,shade);
            if(!primary)FrameLine(x,y,w,h,hover?muted:fineLine);
            int px=h>=54?19:h>=40?16:h>=32?15:13;
            Text(x+2,y-1,w-4,h,title,px,primary?ink:white,primary,TextAnchor.MiddleCenter);
            return GUI.Button(rect,GUIContent.none,GUIStyle.none);
        }
        static string Clock(float s)
        {
            int t=Math.Max(0,Mathf.CeilToInt(s));
            return (t/60).ToString("00")+":"+(t%60).ToString("00");
        }

        void OnGUI()
        {
            if (label==null)
            {
                typeBody=Resources.Load<Font>("Jingshi");
                typeHeading=Resources.Load<Font>("JingshiHeading");
                label=new GUIStyle(GUI.skin.label){font=typeBody,fontStyle=FontStyle.Normal,clipping=TextClipping.Clip,padding=new RectOffset()};
            }
            scale=Mathf.Min(Screen.width/1280f,Screen.height/720f);
            width=Screen.width/scale; height=Screen.height/scale;
            labelTransform=Matrix4x4.Scale(new Vector3(1/scale,1/scale,1));
            GUI.matrix=Matrix4x4.Scale(new Vector3(scale,scale,1));
            if(peerLoading && !peerRoomUI)
            {
                GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                FrontGradient(.93f);
                Text(width*.067f,height*.5f-50,480,65,"准备下一局",37,white,true);
                Text(width*.067f,height*.5f+31,490,35,"等待双方进入京师广场",17,muted);
                return;
            }
            if(peerRoomUI)
            {
                GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                return;
            }
            if(fieldMenuVisible)
            {
                if(showingHelp) GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                return;
            }
            if (mode==ScreenMode.ArenaMenu) { ArenaMenu();return; }
            if (mode==ScreenMode.Arena || mode==ScreenMode.ArenaPause || mode==ScreenMode.ArenaResult)
                { ArenaHud();return; }
            if (mode==ScreenMode.Lobby||mode==ScreenMode.Loadout)
            {
                GUI.DrawTexture(new Rect(0,0,width,height),coverArt,ScaleMode.ScaleAndCrop);
                if (showingHelp) NativePanel(false);
                else if (mode==ScreenMode.Lobby) Lobby(); else Loadout();
                return;
            }
            if (mode==ScreenMode.Action) { Hud();if(round.SearchActive) SearchHud();return; }
            if (mode==ScreenMode.Airlift)
            {
                Fill(0,0,width,28,ink);
                Fill(0,height-28,width,28,ink);
                SurfaceBox(46,height-148,305,86);
                Stroke(67,height-112,74,height-105,3,mint);
                Stroke(74,height-105,88,height-121,3,mint);
                Text(107,height-138,230,34,round.TookShuttle?"C 区   ·   校车发车":round.Zone.id+" 区   ·   接应完成",18,mint,true);
                Text(107,height-105,230,28,round.Coop?"共同带出    "+(round.Value+round.Opponent.Value):"已带出 "+round.Bag.Count+" 件物资    + "+round.Payout,15,white);
                return;
            }
            if(mode==ScreenMode.Paused){NativePanel(true);return;}
            Fill(0,0,width,height,new Color(.009f,.035f,.052f,.67f));
            if(mode==ScreenMode.Map){TacticalMap();return;}
            Debrief(width/2-520,height/2-304);
        }

    }
}
