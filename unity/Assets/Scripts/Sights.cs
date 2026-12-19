using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Texture2D ocular;

        // Cached optical mask: transparent centre, a soft inner vignette and a machined rim.
        void Aperture(float x,float y,float radius,float alpha)
        {
            if(!ocular)
            {
                const int n=512;
                var pixels=new Color32[n*n];
                for(int j=0;j<n;j++) for(int i=0;i<n;i++)
                {
                    float u=(i+.5f)*2/n-1,v=(j+.5f)*2/n-1;
                    float r=Mathf.Sqrt(u*u+v*v);
                    float inner=Mathf.SmoothStep(0,.29f,Mathf.InverseLerp(.67f,.905f,r));
                    float casing=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.907f,.924f,r));
                    float bevel=Mathf.Max(0,1-Mathf.Abs(r-.939f)*145);
                    float lip=Mathf.Max(0,1-Mathf.Abs(r-.975f)*155);
                    float lighting=.48f-.19f*u+.24f*v;
                    float metal=(bevel*.15f+lip*.075f)*lighting;
                    pixels[j*n+i]=new Color(.016f+metal,.023f+metal*1.13f,.027f+metal*1.22f,Mathf.Max(inner,casing));
                }
                ocular=new Texture2D(n,n,TextureFormat.RGBA32,false){name="光学目镜",wrapMode=TextureWrapMode.Clamp,filterMode=FilterMode.Bilinear};
                ocular.SetPixels32(pixels);ocular.Apply(false,true);
            }
            GUI.color=new Color(1,1,1,alpha);
            GUI.DrawTexture(new Rect(x-radius,y-radius,2*radius,2*radius),ocular);
            GUI.color=Color.white;
            var outside=new Color(.016f,.023f,.027f,alpha);
            Fill(0,0,Mathf.Max(0,x-radius+.5f),height,outside);
            Fill(x+radius-.5f,0,Mathf.Max(0,width-x-radius+.5f),height,outside);
            Fill(x-radius,0,2*radius,Mathf.Max(0,y-radius+.5f),outside);
            Fill(x-radius,y+radius-.5f,2*radius,Mathf.Max(0,height-y-radius+.5f),outside);
        }

        void Sight(float x,float y)
        {
            var tint=round.Target!=null || round.RivalTarget!=null?orange:white;
            float blend=view.AimBlend;
            bool scope=!round.Blade && round.Weapon.zoom>=2;
            if(scope && blend>.55f)
            {
                float opacity=Mathf.InverseLerp(.55f,.81f,blend);
                float radius=height*Mathf.Lerp(.39f,.475f,opacity);
                Aperture(x,y,radius,opacity);
                var etching=new Color(.025f,.033f,.036f,.87f*opacity);
                var etchedEdge=new Color(.93f,.94f,.88f,.17f*opacity);
                float reach=radius*.88f;
                foreach(int sign in new[]{-1,1})
                {
                    Stroke(x+sign*5,y,x+sign*reach,y,1.05f,etching);
                    Stroke(x,y+sign*5,x,y+sign*reach,1.05f,etching);
                    Stroke(x+sign*5,y+1,x+sign*reach,y+1,.65f,etchedEdge);
                    Stroke(x+1,y+sign*5,x+1,y+sign*reach,.65f,etchedEdge);
                    // Outer posts are heavier. The central target stays almost entirely clear.
                    Stroke(x+sign*radius*.65f,y,x+sign*reach,y,2.7f,etching);
                    if(sign>0) Stroke(x,y+radius*.66f,x,y+reach,2.7f,etching);
                    for(int tick=1;tick<=6;tick++)
                    {
                        float offset=sign*tick*radius*.085f;
                        float length=tick%2==0?4:2.3f;
                        Stroke(x+offset,y-length,x+offset,y+length,1,etching);
                        Stroke(x-length,y+offset,x+length,y+offset,1,etching);
                    }
                }
                Fill(x-.9f,y-.9f,1.8f,1.8f,new Color(1,.41f,.22f,opacity));
                float range=round.RivalTarget!=null?Vector3.Distance(round.Eye,round.RivalTarget.Chest):
                    round.Target!=null?Vector3.Distance(round.Eye,round.Target.position):0;
                string caption=round.Weapon.zoom.ToString("0.0")+"×"+(range>0?"   "+Mathf.RoundToInt(range)+" m":"");
                Text(x-radius*.58f,y+radius*.66f,190,22,caption,13,new Color(.84f,.88f,.84f,.79f*opacity));
            }
            else if(!scope && blend>.75f && !round.Blade)
            {
                // Small projected dot leaves the reflex glass and silhouette visible.
                Fill(x-3,y-3,6,6,new Color(1,.37f,.18f,.10f));
                Fill(x-1.55f,y-1.55f,3.1f,3.1f,new Color(1,.37f,.17f,.94f));
                Fill(x-.45f,y-.45f,.9f,.9f,new Color(1,.95f,.74f));
            }
            else
            {
                float gap=round.Blade?10:Mathf.Lerp(8+round.Recoil*round.Stability*5+round.Spread*480,3.5f,blend);
                var quiet=new Color(tint.r,tint.g,tint.b,.76f);
                var outline=new Color(.035f,.052f,.057f,.65f);
                foreach(int side in new[]{-1,1})
                {
                    Stroke(x+side*gap,y,x+side*(gap+5),y,2.5f,outline);
                    Stroke(x+side*gap,y,x+side*(gap+5),y,1,quiet);
                }
                Stroke(x,y+gap,x,y+gap+5,2.5f,outline);
                Stroke(x,y+gap,x,y+gap+5,1,quiet);
                Fill(x-1,y-1,2,2,white);
            }
        }

        void SightThreat(float cx,float cy,float angle,float progress,Color tint,bool impact=false)
        {
            var saved=GUI.matrix;
            var centre=new Vector2(cx,cy);
            float r=impact?128:154-8*progress;
            tint.a*=impact?Mathf.Clamp01(progress):.66f+.28f*progress;
            Turn(angle,centre);
            Stroke(cx-6,cy-r+7,cx,cy-r,impact?2:1.4f,tint);
            Stroke(cx,cy-r,cx+6,cy-r+7,impact?2:1.4f,tint);
            if(impact)
            {
                Stroke(cx-10,cy-r+12,cx-4,cy-r+9,1,tint);
                Stroke(cx+4,cy-r+9,cx+10,cy-r+12,1,tint);
            }
            else
            {
                for(int step=-2;step<=2;step++)
                {
                    GUI.matrix=saved;Turn(angle+step*4,centre);
                    Fill(cx-.55f,cy-r+14,1.1f,step==0?3:1.5f,tint);
                }
            }
            GUI.matrix=saved;
        }

        void Incoming(float cx,float cy)
        {
            Bot threat=null;
            foreach(var bot in round.Bots)
            {
                if(bot.hp<=0 || !bot.warning || bot.jam>0)continue;
                if(threat==null || bot.timer<threat.timer)threat=bot;
            }
            if(threat==null)return;
            var delta=threat.position-round.Eye;
            float angle=Mathf.Atan2(delta.x,delta.z)*Mathf.Rad2Deg-round.Yaw;
            float progress=1-Mathf.Clamp01(threat.timer/rules.operation.warningSeconds);
            SightThreat(cx,cy,angle,progress,threat.committed?frontRed:orange);
        }

        // Kept separate from the reticle so a scope transition never hides hit confirmation.
        void SightFeedback(float cx,float cy)
        {
            if(round.ThreatTime>0)
                SightThreat(cx,cy,round.ThreatAngle-round.Yaw,round.ThreatTime/.85f,frontRed,true);
            if(round.HitTime<=0)return;
            float fade=Mathf.Clamp01(round.HitTime/.12f);
            var tint=round.Critical?gold:round.Destroyed?orange:white;
            tint.a=fade*.92f;
            float inner=round.Destroyed?7.5f:6,outer=round.Destroyed?13:10.5f;
            foreach(int side in new[]{-1,1})foreach(int up in new[]{-1,1})
                Stroke(cx+side*inner,cy+up*inner,cx+side*outer,cy+up*outer,round.Destroyed?1.8f:1.15f,tint);
            var hit=cam.WorldToScreenPoint(round.HitPoint);
            if(hit.z<=0)return;
            float px=Mathf.Clamp(hit.x/scale+21,26,width-132);
            float py=Mathf.Clamp(height-hit.y/scale-35-(.36f-round.HitTime)*26,146,height-164);
            if(Mathf.Abs(px-cx)<53 && Mathf.Abs(py-cy)<36)py=cy-45;
            Text(px,py,93,25,round.HitDamage.ToString(),19,tint,round.Critical || round.Destroyed);
            if(round.Destroyed || round.Critical)
            {
                var small=new Color(tint.r,tint.g,tint.b,fade*.73f);
                Text(px,py+22,100,18,round.Destroyed?(round.RivalHit?"击败":"击落"):"弱点",13,small);
            }
        }
    }
}
