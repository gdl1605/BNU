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
            float w=size*.73f,h=size*.62f;
            float x=p.x-w*.5f,y=p.y-h*.5f;
            FrameLine(x,y,w,h,tint);
            Stroke(p.x-w*.18f,y-1.5f,p.x+w*.18f,y-1.5f,1,tint);
            Stroke(p.x,y+1,p.x,y+h-1,1,tint);
        }

        void RivalPersonIcon(Vector2 p,float size,Color tint)
        {
            // A compact human silhouette stays distinct from aerial markers at minimap scale.
            float u=size*.125f;
            Fill(p.x-u,p.y-u*3.9f,2*u,2*u,tint);
            Stroke(p.x-2*u,p.y-.2f*u,p.x,p.y-1.1f*u,Mathf.Max(1,u),tint);
            Stroke(p.x,p.y-1.1f*u,p.x+2*u,p.y-.2f*u,Mathf.Max(1,u),tint);
            Stroke(p.x,p.y-1.3f*u,p.x,p.y+1.6f*u,Mathf.Max(1,u*1.5f),tint);
            Stroke(p.x,p.y+1.2f*u,p.x-1.3f*u,p.y+3.6f*u,Mathf.Max(1,u),tint);
            Stroke(p.x,p.y+1.2f*u,p.x+1.3f*u,p.y+3.6f*u,Mathf.Max(1,u),tint);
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
                var projected=cam.WorldToScreenPoint(rival.Head+Vector3.up*.25f);
                if(projected.z<=0)continue;
                float px=projected.x/scale,py=height-projected.y/scale;
                if(px<48 || px>width-48 || py<123 || py>height-139 || px<184 && py<208)continue;
                bool selected=round.RivalTarget==rival;
                if(Mathf.Abs(px-cx)<64 && Mathf.Abs(py-cy)<44)py=cy-53;
                bool scanOnly=!rival.Visible;
                bool hurt=rival.hp<rival.maxHp;
                float progress=1-Mathf.Clamp01(rival.timer/Mathf.Max(.01f,rival.stats.alertDelay));
                Color tint=rival.jam>0?cyan:rival.warning?Color.Lerp(orange,frontRed,progress):
                    selected?orange:new Color(.78f,.84f,.81f,.75f);
                if(scanOnly)tint.a=.46f;
                float span=selected?47:rival.Heavy?39:33;
                float left=px-span*.5f;
                if(selected || hurt || rival.warning || rival.jam>0)
                {
                    Fill(left-.5f,py-.5f,span+1,3,new Color(.035f,.06f,.065f,.68f));
                    Fill(left,py,span,2,new Color(.4f,.47f,.47f,.32f));
                    Fill(left,py,span*Mathf.Clamp01(rival.hp/(float)Mathf.Max(1,rival.maxHp)),2,tint);
                    if(rival.warning && rival.jam<=0)
                        Fill(left,py+4,span*progress,.8f,new Color(tint.r,tint.g,tint.b,tint.a*.63f));
                    RivalPersonIcon(new Vector2(left-7,py+.5f),7,tint);
                }
                else
                    RivalPersonIcon(new Vector2(px,py-1),8,tint);
                if(selected)
                {
                    string label=rival.jam>0?"干扰中":rival.Heavy?"重装守卫":"巡逻守卫";
                    Text(px-61,py-24,122,21,label+"  "+Mathf.RoundToInt(distance)+" m",13,
                        rival.jam>0?cyan:new Color(.89f,.91f,.85f,.87f),false,TextAnchor.MiddleCenter);
                }
                if(rival.cargo!=null)
                    RivalCargoIcon(new Vector2((selected || hurt || rival.warning?left+span:px)+9,py+.5f),9,
                        rival.cargo.value>=700?new Color(gold.r,gold.g,gold.b,.8f):new Color(orange.r,orange.g,orange.b,.68f));
            }
            if(threat==null)return;
            // Use the same single directional cue when ground and aerial threats overlap.
            foreach(var bot in round.Bots)
                if(bot.hp>0 && bot.warning && bot.jam<=0)return;
            float warningProgress=1-Mathf.Clamp01(threat.timer/Mathf.Max(.01f,threat.stats.alertDelay));
            var delta=threat.Chest-round.Eye;
            float angle=Mathf.Atan2(delta.x,delta.z)*Mathf.Rad2Deg-round.Yaw;
            SightThreat(cx,cy,angle,warningProgress,Color.Lerp(orange,frontRed,warningProgress));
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
                if(!rival.Visible)tint.a=.6f;
                float size=large?12:7;
                RivalPersonIcon(p,size,new Color(.026f,.045f,.05f,.9f));
                RivalPersonIcon(p,size*.88f,tint);
                if(rival.cargo!=null && rival.cargo.value>=700)
                    RivalCargoIcon(p+new Vector2(large?10:6,-2),large?8:5,gold);
                if(large && distance<closest){closest=distance;caption=rival;}
            }
            if(caption!=null)
            {
                var p=project(caption.feet);
                float labelX=p.x+(caption.feet.x>15?-87:11);
                Fill(labelX,p.y+9,80,20,new Color(.027f,.055f,.06f,.55f));
                Text(labelX+5,p.y+9,73,20,caption.Heavy?"重装守卫":"巡逻守卫",13,muted);
            }
        }
    }
}
