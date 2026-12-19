Shader "Jingshi/Campus"
{
 Properties { _Color("Finish",Color)=(.5,.5,.5,1) _Roughness("Roughness",Float)=.5 _Metallic("Metallic",Float)=0 _Style("Finish Type",Float)=0 _Emission("Emission",Float)=0 }
 SubShader
 {
  Tags { "RenderType"="Opaque" }
  Pass
  {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fwdbase
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"
   struct App { float4 vertex:POSITION;float3 normal:NORMAL; };
   struct Vary { float4 pos:SV_POSITION;float3 world:TEXCOORD0;float3 normal:TEXCOORD1;UNITY_FOG_COORDS(2) SHADOW_COORDS(3) };
   float4 _Color;
   float _Roughness,_Metallic,_Style,_Emission;
   Vary vert(App v)
   {
    Vary o;o.pos=UnityObjectToClipPos(v.vertex);o.world=mul(unity_ObjectToWorld,v.vertex).xyz;
    o.normal=UnityObjectToWorldNormal(v.normal);UNITY_TRANSFER_FOG(o,o.pos);TRANSFER_SHADOW(o);return o;
   }
   float hash(float2 p) {float3 q=frac(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return frac((q.x+q.y)*q.z);}
   float noise(float2 p)
   {
    float2 q=floor(p),f=frac(p);f=f*f*(3.-2.*f);
    return lerp(lerp(hash(q),hash(q+float2(1,0)),f.x),lerp(hash(q+float2(0,1)),hash(q+1.),f.x),f.y);
   }
   fixed4 frag(Vary i):SV_Target
   {
    float3 N=normalize(i.normal),V=normalize(_WorldSpaceCameraPos-i.world);
    N*=dot(N,V)<0?-1:1;
    float3 L=normalize(_WorldSpaceLightPos0.xyz),H=normalize(L+V);
    UNITY_LIGHT_ATTENUATION(attenuation,i,i.world);
    float ndv=saturate(dot(N,V)),ndl=saturate(dot(N,L));
    float3 reflected=reflect(-V,N);
    float fresnel=pow(1.-ndv,5.);
    float2 surface=abs(N.x)>.65?i.world.zy:abs(N.y)>.65?i.world.xz:i.world.xy;
    float footprint=max(fwidth(surface.x),fwidth(surface.y));
    float micro=noise(surface*24.)-.5;
    float mottling=noise(surface*.93)-.5;
    float pores=(1.-smoothstep(.012,.055,footprint))*micro;
    float3 base=_Color.rgb*(1.+.035*mottling+.025*pores);
    float up=saturate(N.y*.5+.5);
    float3 skyFill=lerp(float3(.40,.446,.48),float3(.78,.805,.85),up);
    float groundAo=lerp(.76,1.,smoothstep(.03,2.4,i.world.y));
    // The deep original main-building canopy occludes open-sky fill below its real footprint.
    float canopy=smoothstep(84.5,89.,i.world.z)*(1.-smoothstep(151.,155.,i.world.z));
    canopy*=1.-smoothstep(49.,53.,abs(i.world.x));
    canopy*=1.-smoothstep(25.,29.,i.world.y);
    float cavity=groundAo*(1.-.14*canopy);
    float3 direct=_LightColor0.rgb*ndl*attenuation;
    float3 diffuse=base*(skyFill*cavity+direct*.78);
    float exponent=lerp(114.,13.,saturate(_Roughness));
    float highlight=pow(saturate(dot(N,H)),exponent)*ndl*attenuation;
    float3 specColor=lerp(float3(.052,.052,.052),base,_Metallic);
    float3 c=diffuse+highlight*specColor*_LightColor0.rgb*(.48+.78*_Metallic);
    c+=base*pow(1.-ndv,3.)*float3(.045,.059,.067);
    if(_Style>.5 && _Style<1.5)
    {
      float elevation=smoothstep(-.17,.62,reflected.y);
      float cloud=noise(reflected.xz*3.8+float2(1.7,4.9));
      float3 reflection=lerp(float3(.105,.17,.205),float3(.36,.46,.54),elevation);
      reflection=lerp(reflection,float3(.54,.55,.52),smoothstep(.57,.78,cloud)*elevation*.39);
      float sunDistance=saturate(dot(reflected,L));
      reflection+=_LightColor0.rgb*(pow(sunDistance,20.)*.20+pow(sunDistance,140.)*.58);
      float face=abs(N.x)>.6?i.world.z:i.world.x;
      float2 roomUv=float2(face*.28,i.world.y*.274)+float2(.13,.09);
      float room=noise(floor(roomUv)+float2(17.,31.));
      float occupied=step(.705,room)*step(1.4,i.world.y);
      float2 pane=frac(roomUv);
      float shade=.87+.045*sin(pane.y*21.)+.07*smoothstep(.18,.8,pane.x);
      float ceiling=smoothstep(.70,.79,pane.y)*(1.-smoothstep(.90,.97,pane.y));
      float3 office=float3(.89,.625,.343)*shade+ceiling*float3(.10,.084,.058);
      float reflectionWeight=.48+.36*fresnel;
      c=lerp(base*float3(.21,.275,.31),reflection,reflectionWeight);
      c=lerp(c,office,occupied*(.86-.24*fresnel));
      c+=highlight*_LightColor0.rgb*.22;
    }
    if(_Style>1.5)
    {
      // Bronze keeps its original patina, with the polished inscription catching the rising sun.
      float age=noise(surface*2.7)-.5;
      float3 skyMetal=lerp(float3(.20,.235,.25),float3(.49,.47,.38),smoothstep(-.3,.6,reflected.y));
      c=base*(float3(.48,.44,.35)*cavity+direct*.90);
      c+=base*skyMetal*(.28+.48*fresnel);
      c+=highlight*_LightColor0.rgb*lerp(float3(.36,.23,.105),base,.55);
      c*=1.+age*.09;
    }
    c+=_Emission*base*.43;
    fixed4 result=fixed4(c,1);UNITY_APPLY_FOG(i.fogCoord,result);return result;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
