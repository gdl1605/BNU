Shader "Jingshi/Field"
{
    Properties { _Color ("Surface",Color) = (1,1,1,1)
                 _Mode ("Detail",Float) = 0
                 _Water ("Reflection",2D) = "black"{} }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Field addshadow noforwardadd exclude_path:deferred
        #pragma target 3.0
        struct Input { float3 worldPos; float3 worldNormal; INTERNAL_DATA };
        fixed4 _Color;
        half _Mode;
        sampler2D _Water;
        float4 _Water_TexelSize;
        float4x4 _WetVP;
        float hash(float2 q) {
            float3 p=frac(q.xyx*.1031);
            p+=dot(p,p.yzx+33.33);
            return frac((p.x+p.y)*p.z);
        }
        float noise(float2 p) {
            float2 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);
            return lerp(lerp(hash(p),hash(p+float2(1,0)),f.x),lerp(hash(p+float2(0,1)),hash(p+1.),f.x),f.y);
        }
        half4 LightingField(SurfaceOutput s,half3 lightDir,half3 viewDir,half atten)
        {
            half NdotL=saturate(dot(s.Normal,lightDir));
            half3 H=normalize(lightDir+viewDir);
            half spec=pow(saturate(dot(s.Normal,H)),lerp(18.,170.,s.Specular))*s.Gloss;
            half grazing=pow(1.-saturate(dot(viewDir,H)),5.);
            half3 reflectance=lerp(half3(.035,.041,.046),half3(.16,.18,.20),grazing);
            half3 diffuse=s.Albedo*_LightColor0.rgb*NdotL;
            half3 shine=reflectance*_LightColor0.rgb*spec*(1.8+2.*s.Specular)*NdotL;
            return half4((diffuse+shine)*atten,s.Alpha);
        }
        void surf(Input i, inout SurfaceOutput o)
        {
            float3 p=i.worldPos;
            float3 c=_Color.rgb;
            float3 light=c*float3(.24,.25,.26);
            o.Gloss=.10; o.Specular=.38;
            if (_Mode==1) {
                float2 q=p.xz;
                float2 uv=q*float2(.72,.88);
                float2 footprint=max(fwidth(uv),.0001);
                uv.x+=frac(floor(uv.y)*.5)*.5;
                float2 edge=abs(frac(uv-.5)-.5);
                float2 joint=(1.-smoothstep(.0018,.0018+footprint*.85,edge))*(1.-smoothstep(.13,.6,footprint));
                float seam=max(joint.x,joint.y);
                float n=noise(q*.19), veins=noise(q*2.35+noise(q*.17)*2.7);
                float fine=1.-smoothstep(.008,.055,max(fwidth(q.x),fwidth(q.y)));
                float grain=(noise(q*83.)-.5)*fine;
                float slab=hash(floor(uv));
                float tone=.94+.09*slab+.08*(veins-.5)+.034*grain;
                float3 stone=float3(.365,.406,.425)*tone;
                stone=lerp(stone,stone*.42,seam*.52);
                // Shallow water pools have irregular, continuous edges across the stone joints.
                float poolField=noise(q*.135)+.18*noise(q*.35+7.);
                float wet=smoothstep(.46,.66,poolField);
                float puddle=smoothstep(.62,.76,poolField);
                float garden=step(20.5,abs(q.x))*step(abs(q.x),31.5)*step(-31.,q.y)*step(q.y,79.);
                float2 metric=max(fwidth(q),.0001);
                float band=1.-smoothstep(.032,.032+metric.x,abs(abs(q.x)-12.));
                float radius=length(q),aa=max(fwidth(radius),.0001);
                float circle=1.-smoothstep(.053,.053+aa,abs(radius-11.6));
                circle+=1.-smoothstep(.019,.019+aa,abs(radius-10.8));
                stone=lerp(stone,float3(.48,.41,.285),saturate(circle+band*step(.51,frac(q.y/7.)))*.58);
                stone=lerp(stone,float3(.093,.13,.083)*(.92+.16*veins),garden);
                float3 V=normalize(_WorldSpaceCameraPos-p);
                float2 grainNormal=float2(noise(q*8.7),noise(q*8.7+17.))-.5;
                float2 waves=float2(noise(q*1.3+_Time.y*.10),noise(q*1.3+float2(13,7)-_Time.y*.09))-.5;
                float pixelSpan=max(metric.x,metric.y);
                float2 perturb=lerp(grainNormal*.052*(1.-smoothstep(.025,.115,pixelSpan)),
                                    waves*.007*(1.-smoothstep(.14,.6,pixelSpan)),puddle);
                o.Normal=normalize(float3(perturb,1));
                o.Specular=lerp(.34,.86,puddle)*(1.-garden*.85);
                o.Gloss=(.13+.65*wet)*(1.-garden*.92);
                float3 normal=normalize(float3(perturb.x,1,perturb.y));
                float3 ray=reflect(-V,normal);
                float fresnel=.028+.34*pow(1.-saturate(V.y),4.);
                float3 reflectedSky=lerp(float3(.45,.49,.50),float3(.18,.29,.39),smoothstep(.03,.68,ray.y));
                float morning=pow(saturate(dot(ray,normalize(float3(.72,.22,1)))),140.);
                reflectedSky+=float3(.37,.24,.095)*morning;
                float4 clip=mul(_WetVP,float4(p,1));
                float2 samplePoint=.5+.5*clip.xy/max(.001,clip.w);
                float2 edgeDistance=min(samplePoint,1.-samplePoint);
                float coverage=saturate(min(edgeDistance.x,edgeDistance.y)*18.);
                float2 uvWater=samplePoint+perturb*.42;
                float2 tap=abs(_Water_TexelSize.xy)*lerp(1.10,.58,puddle);
                float3 scene=(tex2D(_Water,uvWater+tap).rgb+tex2D(_Water,uvWater-tap).rgb+
                              tex2D(_Water,uvWater+float2(tap.x,-tap.y)).rgb+
                              tex2D(_Water,uvWater+float2(-tap.x,tap.y)).rgb)*.25;
                float sparkle=(.17+.35*wet)*saturate(fresnel*2.+.31*puddle)*(1.-garden);
                float3 water=lerp(reflectedSky,scene,coverage);
                light=stone*float3(.21,.24,.28)+water*sparkle;
                c=stone*(1.-wet*.15-sparkle*.45);
            }
            if (_Mode==2) {
                // Warm, independently lit window bays on all four facades.
                float2 uv=float2(abs(i.worldNormal.x)>.5?p.z:p.x,p.y)*float2(.26,.265);
                float2 f=frac(uv);
                float lit=step(.74,hash(floor(uv)));
                float lattice=step(.035,abs(f.x-.5))*step(.09,f.x)*step(f.x,.91)*step(.17,f.y)*step(f.y,.82);
                float3 glass=lerp(float3(.075,.15,.21),float3(.85,.47,.19),lit);
                c=lerp(c*.79,glass,lattice);
                light=lerp(light,.15*glass+lit*float3(.31,.19,.06),lattice);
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
                o.Gloss=.24;o.Specular=.52;
                light=c*.075+pow(1.-saturate(abs(dot(normalize(_WorldSpaceCameraPos-p),i.worldNormal))),4.)*float3(.067,.085,.11);
            }
            if (_Mode==5) {
                c*=.68+.40*saturate(p.y*.102)+.07*sin(dot(p,float3(6.,1.4,3.2)));
                light=c*float3(.18,.17,.115);
            }
            o.Albedo=c;
            o.Emission=light;
            o.Alpha=1;
        }
        ENDCG
    }
}
