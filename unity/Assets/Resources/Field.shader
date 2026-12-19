Shader "Jingshi/Field"
{
    Properties { _Color ("Surface",Color) = (1,1,1,1)
                 _Mode ("Detail",Float) = 0 }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Lambert addshadow noforwardadd exclude_path:deferred
        #pragma target 3.0
        struct Input { float3 worldPos; float3 worldNormal; float3 viewDir; };
        fixed4 _Color;
        half _Mode;
        float hash(float2 q) {
            float3 p=frac(q.xyx*.1031);
            p+=dot(p,p.yzx+33.33);
            return frac((p.x+p.y)*p.z);
        }
        float noise(float2 p) {
            float2 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);
            return lerp(lerp(hash(p),hash(p+float2(1,0)),f.x),lerp(hash(p+float2(0,1)),hash(p+1.),f.x),f.y);
        }
        void surf(Input i, inout SurfaceOutput o)
        {
            float3 p=i.worldPos;
            float3 c=_Color.rgb;
            float3 light=c*.18;
            if (_Mode==1) {
                float2 q=p.xz;
                float2 uv=q*float2(.83,.62);
                uv.x+=step(.5,frac(floor(uv.y)*.5))*.5;
                float2 footprint=max(fwidth(uv),.0001);
                float2 edge=abs(frac(uv-.5)-.5);
                float seam=1.-smoothstep(.0035,.0035+max(footprint.x,footprint.y)*.85,min(edge.x,edge.y));
                seam*=1.-smoothstep(.18,.72,max(footprint.x,footprint.y));
                float n=noise(q*.23), veins=noise(q*3.2);
                float fine=1.-smoothstep(.009,.07,max(fwidth(q.x),fwidth(q.y)));
                float grain=(noise(q*76.)-.5)*fine*.048;
                float slab=hash(floor(uv));
                float3 stone=lerp(float3(.245,.285,.30),float3(.355,.385,.397),slab*.58+n*.42);
                stone*=.91+.12*veins+grain;
                stone=lerp(stone,stone*.48,seam*.62);
                float wet=smoothstep(.35,.60,noise(q*.14)+.15*noise(q*.37));
                float garden=step(20.5,abs(q.x))*step(abs(q.x),31.5)*step(-31.,q.y)*step(q.y,79.);
                float2 metric=max(fwidth(q),.0001);
                float2 lane=abs(frac(q*.10+.5)-.5)*10.;
                float lanePaint=1.-smoothstep(.014,.014+max(metric.x,metric.y),min(lane.x,lane.y));
                float band=1.-smoothstep(.035,.035+metric.x,abs(abs(q.x)-12.));
                float radius=length(q),aa=max(fwidth(radius),.0001);
                float circle=1.-smoothstep(.060,.060+aa,abs(radius-11.6));
                circle+=1.-smoothstep(.022,.022+aa,abs(radius-10.8));
                stone=lerp(stone,stone*.74,lanePaint*.34);
                stone=lerp(stone,float3(.57,.47,.30),saturate(circle+band*step(.51,frac(q.y/7.)))*.64);
                stone=lerp(stone,float3(.105,.15,.104)*(.88+.20*veins),garden);
                float3 V=normalize(_WorldSpaceCameraPos-p);
                float2 wave=float2(noise(q*1.7+_Time.y*.16),noise(q*1.7+float2(13,7)-_Time.y*.13))-.5;
                float3 normal=normalize(float3(wave.x*.018,1,wave.y*.018));
                float3 ray=reflect(-V,normal);
                float fresnel=.075+.52*pow(1.-saturate(V.y),3.);
                float3 env=lerp(float3(.31,.39,.45),float3(.085,.16,.235),smoothstep(.02,.73,ray.y));
                float sun=pow(saturate(dot(ray,normalize(float3(.57,.32,1)))),54.);
                env+=float3(.80,.44,.18)*sun;
                float t=(113.-p.z)/max(.1,ray.z);
                float3 facade=p+ray*t;
                float visible=step(.05,ray.z)*step(0.,t)*step(abs(facade.x),49.)*step(0.,facade.y)*step(facade.y,28.);
                float2 windowUV=facade.xy*float2(.28,.285);
                float2 w=frac(windowUV);
                float2 wa=max(fwidth(windowUV)*.8,.004);
                float glass=smoothstep(.12-wa.x,.12+wa.x,w.x)*(1.-smoothstep(.87-wa.x,.87+wa.x,w.x));
                glass*=smoothstep(.16-wa.y,.16+wa.y,w.y)*(1.-smoothstep(.78-wa.y,.78+wa.y,w.y));
                float room=step(.77,hash(floor(windowUV)));
                float3 reflectedBuilding=lerp(float3(.16,.20,.21),lerp(float3(.055,.095,.13),float3(.68,.40,.17),room),glass);
                env=lerp(env,reflectedBuilding,visible*.78);
                float lamp=0;
                float lampZ=floor((p.z+24.)/17.+.5)*17.-24.;
                for(int side=-1;side<=1;side+=2) {
                    float3 L=normalize(float3(20.3*side,4.9,lampZ)-p);
                    float3 H=normalize(V+L);
                    float dist=length(float2(20.3*side-p.x,lampZ-p.z));
                    lamp+=pow(saturate(dot(normal,H)),170.)/(1.+dist*.07);
                }
                light=stone*.13+(1.-garden)*(env*fresnel*(.38+.80*wet)+float3(.48,.32,.16)*lamp*(.30+.70*wet));
                c=stone*(1.-wet*.17);
            }
            if (_Mode==2) {
                // Warm, independently lit window bays on all four facades.
                float2 uv=float2(abs(i.worldNormal.x)>.5?p.z:p.x,p.y)*float2(.26,.265);
                float2 f=frac(uv);
                float lit=step(.74,hash(floor(uv)));
                float lattice=step(.035,abs(f.x-.5))*step(.09,f.x)*step(f.x,.91)*step(.17,f.y)*step(f.y,.82);
                float3 glass=lerp(float3(.075,.15,.21),float3(.85,.47,.19),lit);
                c=lerp(c*.79,glass,lattice);
                light=lerp(light,.34*glass+lit*float3(.50,.28,.07),lattice);
            }
            if (_Mode==3) {
                float2 uv=p.xz+.5;
                float2 grid=abs(frac(uv-.5)-.5)/max(fwidth(uv),.001);
                float gridLine=1.-saturate(min(grid.x,grid.y));
                float t=smoothstep(-10.,10.,p.x);
                float3 tint=lerp(float3(.065,.72,.88),float3(1,.29,.075),t);
                float rim=1.-smoothstep(0.,4.,min(16.-abs(p.x),8.5-abs(p.z)));
                float circle=1.-smoothstep(.02,.12,abs(length(p.xz)-3.1));
                c=lerp(c*.52,c,.34+.35*hash(floor(uv))+.31*gridLine);
                light+=tint*(.05+.16*gridLine+.24*rim)+float3(.05,.34,.37)*circle;
            }
            if (_Mode==4) {
                float2 u=float2(abs(i.worldNormal.x)>.5?p.z:p.x,p.y);
                float streak=hash(floor(u*float2(14.,.7)));
                float texel=1.-smoothstep(.006,.035,max(fwidth(u.x),fwidth(u.y)));
                c*=.90+.14*streak+texel*.19*(hash(floor(u*85.))-.5);
                float grime=(1.-smoothstep(.0,.55,u.y))*(.38+.4*streak);
                c=lerp(c,float3(.115,.074,.045),grime);
                light=c*.18+pow(1.-saturate(abs(dot(normalize(_WorldSpaceCameraPos-p),i.worldNormal))),4.)*float3(.067,.085,.11);
            }
            if (_Mode==5) {
                c*=.68+.40*saturate(p.y*.102)+.07*sin(dot(p,float3(6.,1.4,3.2)));
                light=c*float3(.37,.34,.24);
            }
            o.Albedo=c;
            o.Emission=light;
            o.Alpha=1;
        }
        ENDCG
    }
}
