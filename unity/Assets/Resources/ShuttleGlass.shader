Shader "Jingshi/ShuttleGlass"
{
 SubShader
 {
  Tags {"Queue"="Transparent-8" "RenderType"="Transparent" "IgnoreProjector"="True"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   struct App {float4 p:POSITION;float3 n:NORMAL;float2 uv:TEXCOORD0;};
   struct Vary {float4 p:SV_POSITION;float3 normal:TEXCOORD0;float3 eye:TEXCOORD1;float2 uv:TEXCOORD2;UNITY_FOG_COORDS(3)};
   Vary vert(App v){Vary o;o.p=UnityObjectToClipPos(v.p);o.normal=UnityObjectToWorldNormal(v.n);o.eye=_WorldSpaceCameraPos-mul(unity_ObjectToWorld,v.p).xyz;o.uv=v.uv;UNITY_TRANSFER_FOG(o,o.p);return o;}
   float hash(float2 p){float3 v=frac(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return frac((v.x+v.y)*v.z);}
   fixed4 frag(Vary i):SV_Target
   {
    float3 V=normalize(i.eye),N=normalize(i.normal);N*=dot(N,V)<0?-1:1;
    float facing=saturate(dot(N,V));
    float fresnel=.035+.67*pow(1-facing,4.5);
    float3 ray=reflect(-V,N);
    float3 sky=lerp(float3(.40,.51,.55),float3(.105,.225,.30),smoothstep(-.15,.80,ray.y));
    float warm=pow(saturate(dot(ray,normalize(float3(.72,.22,1)))),48.);
    sky+=float3(.53,.32,.12)*warm;
    float upperBand=smoothstep(.04,.19,ray.y)*(1-smoothstep(.23,.34,ray.y));
    sky+=float3(.085,.10,.10)*upperBand;
    // Rain marks stay fixed to the glass and fade smoothly below pixel size.
    float2 q=i.uv*float2(48,31);
    float2 cell=floor(q),f=frac(q);
    float chance=hash(cell);
    float2 dropCenter=float2(.18+.64*hash(cell+19),.3+.4*hash(cell+7));
    float2 delta=(f-dropCenter)*float2(1.,.65);
    float aa=max(max(fwidth(q.x),fwidth(q.y)),.001);
    float droplet=(1-smoothstep(.031,.031+aa,length(delta)))*step(.91,chance);
    float lineX=abs(f.x-dropCenter.x);
    float drip=(1-smoothstep(.011,.011+aa*.7,lineX))*step(.986,chance)*smoothstep(.03,.27,f.y)*(1-smoothstep(.65,.91,f.y));
    float rain=(droplet*.43+drip*.13)*(1-smoothstep(.40,1.0,aa));
    float3 tint=float3(.035,.13,.16);
    float3 color=lerp(tint,sky,.34+fresnel*.64)+rain*float3(.20,.27,.27);
    float alpha=.14+fresnel*.55+rain*.32;
    fixed4 result=fixed4(color,saturate(alpha));UNITY_APPLY_FOG(i.fogCoord,result);return result;
   }
   ENDCG
  }
 }
}
