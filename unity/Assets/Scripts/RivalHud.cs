using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        bool RivalKnown(Rival rival,float distance)
        {
            return rival.Active && (round.Scan>0 || rival.Visible && (distance<=30 || round.RivalTarget==rival));
        }

        void RivalCargoIcon(Vector2 p,float size,Color tint)
        {
            float w=size*.74f,h=size*.67f;
            Fill(p.x-w*.5f-1,p.y-h*.5f-1,w+2,h+2,ink);
            Fill(p.x-w*.5f,p.y-h*.5f,w,h,tint);
            Fill(p.x-w*.18f,p.y-h*.27f,Mathf.Max(1,w*.13f),h*.54f,ink);
            Fill(p.x-w*.18f,p.y-h*.5f-3,w*.36f,2,tint);
        }

        void RivalPersonIcon(Vector2 p,float size,Color tint)
        {
            // The split legs and shoulders distinguish people from drone squares.
            float u=size*.125f;
            Fill(p.x-u,p.y-u*4,2*u,2*u,tint);
            Fill(p.x-2*u,p.y-u*1.4f,4*u,1.3f*u,tint);
            Fill(p.x-1.35f*u,p.y-u*.3f,2.7f*u,2.3f*u,tint);
            Fill(p.x-1.35f*u,p.y+u*1.7f,u,2.3f*u,tint);
            Fill(p.x+.35f*u,p.y+u*1.7f,u,2.3f*u,tint);
        }

        void DrawRivals(float cx,float cy)
        {
            if(round.SearchActive)return;
            Rival threat=null;
            foreach(var rival in round.Rivals)
            {
                if(!rival.Active)continue;
                float distance=Vector3.Distance(round.Eye,rival.Chest);
                if(!RivalKnown(rival,distance))continue;
                if(rival.warning && rival.Visible && rival.jam<=0 && (threat==null || rival.timer<threat.timer))threat=rival;
                var p=cam.WorldToScreenPoint(rival.Head+Vector3.up*.31f);
                if(p.z<=0)continue;
                float px=p.x/scale,py=height-p.y/scale;
                bool selected=round.RivalTarget==rival;
                float size=selected?68:rival.Heavy?58:46;
                if(px<48 || px>width-48 || py<123 || py>height-139 || px<184 && py<208)continue;
                if(Mathf.Abs(px-cx)<74 && Mathf.Abs(py-cy)<48)py=cy-55;
                bool scanOnly=!rival.Visible;
                var tint=rival.jam>0?cyan:rival.warning?Color.Lerp(orange,frontRed,1-Mathf.Clamp01(rival.timer/Mathf.Max(.01f,rival.stats.alertDelay))):frontRed;
                if(scanOnly)tint.a=.52f;
                float left=px-size*.5f;
                Fill(left-1,py-1,size+2,6,ink);
                Fill(left,py,size,4,new Color(.27f,.34f,.37f,.73f));
                Fill(left,py,size*Mathf.Clamp01(rival.hp/(float)Mathf.Max(1,rival.maxHp)),4,tint);
                if(rival.warning && rival.jam<=0)
                {
                    Fill(left,py+7,size,2,new Color(.15f,.21f,.24f,.8f));
                    Fill(left,py+7,size*(1-Mathf.Clamp01(rival.timer/Mathf.Max(.01f,rival.stats.alertDelay))),2,tint);
                }
                if(selected)
                {
                    Fill(px-47,py-26,94,22,backdrop);
                    Center(px-47,py-26,94,22,rival.jam>0?"干扰中":"AI · "+rival.site.name,13,rival.jam>0?cyan:white);
                }
                else RivalPersonIcon(new Vector2(left-8,py+1),8,tint);
                if(rival.cargo!=null)
                    RivalCargoIcon(new Vector2(left+size+10,py+1),11,rival.cargo.value>=700?gold:orange);
            }
            if(threat==null)return;
            // The existing drone warning keeps the center clear when both threats overlap.
            foreach(var bot in round.Bots)
                if(bot.hp>0 && bot.warning && bot.jam<=0)return;
            float progress=1-Mathf.Clamp01(threat.timer/Mathf.Max(.01f,threat.stats.alertDelay));
            var delta=threat.Chest-round.Eye;
            float angle=Mathf.Atan2(delta.x,delta.z)*Mathf.Rad2Deg-round.Yaw;
            var pivot=new Vector2(cx,cy);
            var matrix=GUI.matrix;
            var color=Color.Lerp(orange,frontRed,progress);
            float radius=126-15*progress;
            for(int i=-3;i<=3;i++)
            {
                GUI.matrix=matrix;
                Turn(angle+i*3.5f,pivot);
                Fill(cx-1.5f,cy-radius,3,i==0?9:4,color);
            }
            GUI.matrix=matrix;
        }

        void RivalRadar(bool large,Func<Vector3,Vector2> project,float k)
        {
            Rival caption=null;
            float closest=float.MaxValue;
            foreach(var rival in round.Rivals)
            {
                float distance=Vector3.Distance(round.Eye,rival.Chest);
                if(!RivalKnown(rival,distance))continue;
                var p=project(rival.feet);
                var tint=rival.jam>0?cyan:rival.warning?frontRed:orange;
                if(!rival.Visible)tint.a=.64f;
                float size=large?13:7;
                Fill(p.x-size*.4f-1,p.y-size*.58f-1,size*.8f+2,size*1.16f+2,ink);
                RivalPersonIcon(p,size,tint);
                if(rival.cargo!=null && rival.cargo.value>=700)
                    RivalCargoIcon(p+new Vector2(large?10:6,-2),large?8:5,gold);
                if(large && distance<closest){closest=distance;caption=rival;}
            }
            // A single label explains the silhouette while preserving the extraction route.
            if(caption!=null)
            {
                var p=project(caption.feet);
                float labelX=p.x+(caption.feet.x>15?-75:10);
                Fill(labelX,p.y+9,61,18,backdrop);
                Text(labelX+4,p.y+9,56,18,"人形 AI",12,muted,true);
            }
        }
    }
}
