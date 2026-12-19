Shader "Jingshi/Studio"
{
 SubShader
 {
  Tags {"RenderType"="Opaque" "Queue"="Geometry"}
  Pass
  {
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #include "UnityCG.cginc"
   struct App {float4 p:POSITION;float3 n:NORMAL;float4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float3 pos:TEXCOORD0;float3 normal:TEXCOORD1;float3 local:TEXCOORD2;float4 color:COLOR;};
   Vary vert(App v)
   {
    Vary o;o.p=UnityObjectToClipPos(v.p);o.pos=mul(unity_ObjectToWorld,v.p).xyz;
    o.normal=UnityObjectToWorldNormal(v.n);o.local=v.p.xyz;o.color=v.color;return o;
   }
   float hash(float3 p){p=frac(p*.1031);p+=dot(p,p.yzx+33.33);return frac((p.x+p.y)*p.z);}
   float noise(float3 p)
   {
    float3 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);
    float x0=lerp(lerp(hash(p),hash(p+float3(1,0,0)),f.x),lerp(hash(p+float3(0,1,0)),hash(p+float3(1,1,0)),f.x),f.y);
    float x1=lerp(lerp(hash(p+float3(0,0,1)),hash(p+float3(1,0,1)),f.x),lerp(hash(p+float3(0,1,1)),hash(p+1),f.x),f.y);
    return lerp(x0,x1,f.z);
   }
   float softBox(float2 p,float2 center,float2 halfSize,float softness)
   {
    float2 e=abs(p-center)-halfSize;
    return (1.-smoothstep(-softness,softness,e.x))*(1.-smoothstep(-softness,softness,e.y));
   }
   float3 studioEnvironment(float3 reflection,float rough)
   {
    float3 r=mul((float3x3)UNITY_MATRIX_V,reflection);
    float2 q=r.xy/max(.24,abs(r.z));
    float softness=.055+rough*.42;
    float left=softBox(q,float2(-.47,.25),float2(.23,.70),softness);
    float right=softBox(q,float2(.65,.16),float2(.11,.88),softness*.74);
    float top=softBox(q,float2(-.05,1.25),float2(.85,.17),softness);
    float front=smoothstep(.02,.27,-r.z);
    float curtain=.88+.12*cos(q.x*47.);
    curtain=lerp(curtain,1.,rough*.75);
    float3 env=lerp(float3(.025,.030,.034),float3(.10,.14,.16),saturate(reflection.y*.5+.5));
    env+=float3(.72,.83,.87)*left*front*curtain;
    env+=float3(.80,.66,.47)*right*front;
    env+=float3(.23,.30,.34)*top;
    return env;
   }
   float4 frag(Vary i,float face:VFACE):SV_Target
   {
    float3 N=normalize(i.normal)*(face>0?1.:-1.);
    float3 parallel=normalize(mul((float3x3)unity_CameraToWorld,float3(0,0,-1)));
    float3 V=normalize(lerp(normalize(_WorldSpaceCameraPos-i.pos),parallel,unity_OrthoParams.w));
    N*=dot(N,V)<0?-1:1;
    float material=saturate(i.color.a);
    float3 base=i.color.rgb;
    if(material>.96)return float4(base*.83,1);
    float textile=1.-smoothstep(.14,.205,material);
    float metal=smoothstep(.43,.70,material)*(1.-smoothstep(.78,.81,material));
    float glass=smoothstep(.775,.815,material);
    float footprint=max(fwidth(i.local.x),max(fwidth(i.local.y),fwidth(i.local.z)));
    float weaveFilter=1.-smoothstep(.00045,.0018,footprint);
    float grainFilter=1.-smoothstep(.00045,.0023,footprint);
    float3 local=i.local;
    float3 axisWeight=pow(abs(normalize(mul((float3x3)unity_WorldToObject,N))),4.);
    axisWeight/=max(.001,axisWeight.x+axisWeight.y+axisWeight.z);
    float weaveX=sin(local.y*1950.)*sin(local.z*1790.);
    float weaveY=sin(local.x*1850.)*sin(local.z*1790.);
    float weaveZ=sin(local.x*1850.)*sin(local.y*1950.);
    float weave=dot(float3(weaveX,weaveY,weaveZ),axisWeight)*.035*weaveFilter;
    float yarn=(hash(floor(local*1170.))-.5)*.026*grainFilter;
    // The low-frequency cloth pattern crosses limbs continuously and keeps seams readable.
    float cloud=noise(local*14.4+float3(noise(local*4.7)*3.1,0,0));
    float patch=smoothstep(.39,.55,cloud)-smoothstep(.64,.73,cloud)*.48;
    float contour=noise(floor(local*115.)/115.*32.+float3(cloud,0,1));
    float camo=1.+(patch-.38)*.28+.14*(smoothstep(.44,.62,contour)-.5);
    base*=lerp(1.,camo+weave+yarn,textile);
    float machining=(hash(floor(local*950.))-.5)*.025*grainFilter;
    base*=1.+machining*(1.-textile);
    // Pull only strongly saturated cloth accents toward natural dyed fabric.
    float luminance=dot(base,float3(.25,.63,.12));
    base=lerp(base,luminance.xxx,textile*.11);
    float3 K=normalize(mul((float3x3)unity_CameraToWorld,float3(-.46,.66,-.79)));
    float3 F=normalize(mul((float3x3)unity_CameraToWorld,float3(.66,.15,-.78)));
    float3 B=normalize(mul((float3x3)unity_CameraToWorld,float3(.55,.42,.71)));
    float key=saturate(dot(N,K));
    float fill=saturate(dot(N,F));
    float back=saturate(dot(N,B));
    float NoV=max(.035,saturate(dot(N,V)));
    float rim=pow(1.-NoV,3.);
    float rough=lerp(.59,.28,metal);
    rough=lerp(rough,.84,textile);
    rough=lerp(rough,.19,glass);
    float3 H=normalize(V+K);
    float NoH=saturate(dot(N,H));
    float alpha=rough*rough,a2=alpha*alpha;
    float denominator=NoH*NoH*(a2-1.)+1.;
    float D=a2/max(.0025,3.14159265*denominator*denominator);
    float k=(rough+1.)*(rough+1.)*.125;
    float G=(key/(key*(1.-k)+k))*(NoV/(NoV*(1.-k)+k));
    float3 F0=lerp(float3(.035,.039,.041),base*.69,metal);
    float3 fresnel=F0+(1.-F0)*pow(1.-saturate(dot(V,H)),5.);
    float3 spec=D*G*fresnel/max(.06,4.*NoV*max(.035,key));
    float upper=saturate(N.y*.5+.5);
    float3 col=base*(float3(.39,.42,.435)+float3(.71,.77,.80)*key+float3(.30,.26,.21)*fill+upper*.055);
    float straps=exp(-pow(abs(local.y+.213)*19.,2.))+.62*exp(-pow(abs(local.y-.206)*24.,2.));
    float lightBlock=(1.-smoothstep(.06,.20,abs(local.x)))*exp(-pow(abs(local.y+.04)*5.0,2.));
    col*=1.-.18*straps*textile-.27*lightBlock*textile-metal*.12;
    col+=spec*key*1.48;
    col+=float3(.35,.47,.51)*back*rim*(.54+metal*.30);
    col+=textile*base*.14*rim;
    float3 reflection=reflect(-V,N);
    float3 environment=studioEnvironment(reflection,rough);
    float3 envF=F0+(1.-F0)*pow(1.-NoV,5.);
    col+=environment*envF*(.52+metal*.85+glass*.74);
    if(glass>.01)
    {
      float3 glassBase=base*.32+float3(.014,.030,.033);
      float3 glassColor=glassBase+environment*(.15+.65*pow(1.-NoV,3.));
      glassColor+=environment*float3(.22,.28,.28)*.27;
      col=lerp(col,glassColor,glass*.92);
    }
    // Soft photographic shoulder roll-off preserves brushed highlights and dark visor detail.
    col=col/(1.+max(col-.72,0.)*.48);
    return float4(saturate(col),1);
   }
   ENDCG
  }
 }
}
