Shader "Jingshi/Field"
{
    Properties { _Color ("Surface",Color) = (1,1,1,1)
                 _Mode ("Detail",Float) = 0 }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Lambert addshadow noforwardadd exclude_path:deferred
        struct Input { float3 worldPos; float3 worldNormal; float3 viewDir; };
        fixed4 _Color;
        half _Mode;
        float hash(float2 q) {
            float3 p=frac(q.xyx*.1031);
            p+=dot(p,p.yzx+33.33);
            return frac((p.x+p.y)*p.z);
        }
        void surf(Input i, inout SurfaceOutput o)
        {
            float3 p=i.worldPos;
            float3 c=_Color.rgb;
            float3 light=c*.18;
            if (_Mode==1) {
                float2 uv=p.xz*.80;
                float2 footprint=max(fwidth(uv),.0001);
                float2 grid=abs(frac(uv-.5)-.5)/footprint;
                float joint=(1.-smoothstep(.0,1.1,min(grid.x,grid.y))) * (1.-smoothstep(.18,.72,max(footprint.x,footprint.y)));
                float2 q=p.xz;
                float2 direction=-i.viewDir.xz;
                direction*=rsqrt(max(dot(direction,direction),.00001));
                float sheen=pow(saturate(dot(direction,normalize(float2(.57,1)))),21.);
                float2 f=max(fwidth(q),.0001);
                float2 lane=abs(frac(q*.10+.5)-.5)*10.;
                float2 lanePaint=1.-smoothstep(.022,.022+f,lane);
                float band=1.-smoothstep(.04,.04+f.x,abs(abs(q.x)-12.));
                float radius=length(q);
                float ringAA=max(fwidth(radius),.0001);
                float circle=1.-smoothstep(.075,.075+ringAA,abs(radius-11.6));
                circle+=1.-smoothstep(.029,.029+ringAA,abs(radius-10.8));
                float garden=step(20.5,abs(q.x))*step(abs(q.x),31.5)*step(-31.,q.y)*step(q.y,79.);
                float3 stone=c*(.88+.085*hash(floor(uv))-.20*joint);
                float mottling=hash(floor(q*5.))*.075+hash(floor(q*44.))*.11;
                stone*=.95+.075*hash(floor(q*8.))*(1.-smoothstep(.03,.16,f.y));
                stone=lerp(stone,float3(.13,.19,.12)+mottling*.52,garden);
                stone=lerp(stone,float3(.23,.32,.37),max(lanePaint.x,lanePaint.y)*.57*(1.-garden));
                c=lerp(stone,float3(.76,.60,.38),saturate(circle+band*step(.51,frac(q.y/7.)))*.85);
                float puddle=smoothstep(.05,.85,sin(q.x*.74+q.y*.12)*.42+.5*cos(q.y*.41+q.x*.9)+.35);
                light=c*.19+(1.-garden)*puddle*(float3(.047,.090,.095)+float3(.28,.127,.055)*sheen);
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
                light=c*.18+pow(1.-saturate(abs(dot(normalize(i.viewDir),i.worldNormal))),4.)*float3(.067,.085,.11);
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
