using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        Texture2D ocular;

        // A single cached aperture texture is shared by the rail and sniper sights.
        void Aperture(float x,float y,float radius,float alpha)
        {
            if(!ocular)
            {
                const int n=512;
                var pixels=new Color32[n*n];
                for(int j=0;j<n;j++)
                    for(int i=0;i<n;i++)
                    {
                        float u=(i+.5f)*2/n-1,v=(j+.5f)*2/n-1;
                        float r=Mathf.Sqrt(u*u+v*v);
                        float rim=Mathf.Max(0,1-Mathf.Abs(r-.915f)*130);
                        float edge=Mathf.Max(0,1-Mathf.Abs(r-.968f)*120);
                        float light=.48f+.32f*v-.18f*u;
                        float metal=(rim*.33f+edge*.19f)*light;
                        float shade=Mathf.SmoothStep(0,.43f,Mathf.InverseLerp(.55f,.91f,r));
                        pixels[j*n+i]=new Color(.018f+metal,.027f+metal*1.28f,.04f+metal*1.44f,
                            Mathf.Lerp(shade,1,Mathf.InverseLerp(.899f,.905f,r)));
                    }
                ocular=new Texture2D(n,n,TextureFormat.RGBA32,false){name="光学目镜",wrapMode=TextureWrapMode.Clamp};
                ocular.SetPixels32(pixels);ocular.Apply(false,true);
            }
            GUI.color=new Color(1,1,1,alpha);
            GUI.DrawTexture(new Rect(x-radius,y-radius,2*radius,2*radius),ocular);
            GUI.color=Color.white;
            var black=new Color(.018f,.027f,.04f,alpha);
            Fill(0,0,x-radius+.4f,height,black);Fill(x+radius-.4f,0,x-radius+.4f,height,black);
            Fill(x-radius,0,2*radius,y-radius+.4f,black);Fill(x-radius,y+radius-.4f,2*radius,y-radius+.4f,black);
        }

        void Sight(float x,float y)
        {
            var color=round.Target!=null || round.RivalTarget!=null?orange:white;
            float blend=view.AimBlend;
            bool scope=!round.Blade && round.Weapon.zoom>=2;
            if(scope && blend>.55f)
            {
                float opacity=Mathf.InverseLerp(.55f,.81f,blend);
                float radius=height*Mathf.Lerp(.39f,.475f,opacity);
                Aperture(x,y,radius,opacity);
                var inkLine=new Color(.012f,.018f,.02f,.95f*opacity);
                for(int i=-1;i<=1;i+=2)
                {
                    Fill(x+(i>0?6:-radius*.901f),y-.7f,radius*.901f-6,1.4f,inkLine);
                    Fill(x-.7f,y+(i>0?6:-radius*.901f),1.4f,radius*.901f-6,inkLine);
                    Fill(x+(i>0?.62f:-.901f)*radius,y-2,radius*.281f,4,inkLine);
                    for(int j=1;j<=7;j++)
                    {
                        float off=i*j*radius*.074f;
                        float len=j%2==0?6:3;
                        Fill(x+off-.75f,y-len,1.5f,len*2,inkLine);
                        Fill(x-len,y+off-.75f,2*len,1.5f,inkLine);
                    }
                }
                Fill(x-2,y-2,4,4,frontRed);
                Text(x+radius*.34f,y+radius*.57f,81,28,round.Weapon.zoom.ToString("0.0")+"×",14,white,true);
            }
            else if(!scope && blend>.75f && !round.Blade)
            {
                // The dot is on the camera ray. The sight housing moves independently on recoil.
                MapRing(new Vector2(x,y),11,new Color(1,.26f,.06f,.84f),24);
                Fill(x-2,y-2,4,4,new Color(1,.16f,.04f));
                Fill(x-1,y-1,2,2,new Color(1,.95f,.55f));
            }
            else
            {
                float gap=round.Blade?14:Mathf.Lerp(9+round.Recoil*round.Stability*5+round.Spread*480,4,blend);
                for(int i=-1;i<=1;i+=2)
                {
                    Fill(x+i*gap-4,y-1,8,2,color);Fill(x-1,y+i*gap-4,2,8,color);
                }
                Fill(x-1.5f,y-1.5f,3,3,color);
            }
        }

        // The nearest imminent threat gets one directional warning. Avoid covering the reticle.
        void Incoming(float cx,float cy)
        {
            Bot threat=null;
            foreach(var b in round.Bots)
            {
                if(b.hp<=0 || !b.warning || b.jam>0) continue;
                if(threat==null || b.timer<threat.timer)threat=b;
            }
            if(threat==null)return;
            var delta=threat.position-round.Eye;
            float angle=Mathf.Atan2(delta.x,delta.z)*Mathf.Rad2Deg-round.Yaw;
            var pivot=new Vector2(cx,cy);
            var mat=GUI.matrix;Turn(angle,pivot);
            float t=1-Mathf.Clamp01(threat.timer/rules.operation.warningSeconds);
            Color tint=threat.committed?new Color(1,.22f,.12f):orange;
            float radius=116-20*t;
            for(int j=-4;j<=4;j++)
            {
                GUI.matrix=mat;
                Turn(angle+j*3,pivot);
                Fill(cx-2,cy-radius,4,j==0?10:4,tint);
            }
            GUI.matrix=mat;
            if(!round.AtExit && !round.Aiming)
            {
                Fill(cx-80,cy+58,160,30,backdrop);
                Center(cx-80,cy+58,160,30,"锁定   ·   横移躲避",15,tint);
            }
        }
    }
}
