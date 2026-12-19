Shader "Jingshi/RivalCloth"
{
 SubShader
 {
  Tags { "RenderType"="Opaque" "Queue"="Geometry" }
  Pass
  {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma target 3.0
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   #include "Lighting.cginc"
   struct A { float4 p:POSITION;float3 n:NORMAL;float4 color:COLOR; };
   struct V { float4 pos:SV_POSITION;float3 p:TEXCOORD0;float3 n:TEXCOORD1;float3 local:TEXCOORD2;float4 color:COLOR;UNITY_FOG_COORDS(3) };
   V vert(A i)
   {
    V o;o.pos=UnityObjectToClipPos(i.p);o.p=mul(unity_ObjectToWorld,i.p).xyz;
    o.n=UnityObjectToWorldNormal(i.n);o.local=i.p.xyz;o.color=i.color;
    UNITY_TRANSFER_FOG(o,o.pos);return o;
   }
   float random(float3 p)
   {
    p=frac(p*.1031);p+=dot(p,p.yzx+33.33);return frac((p.x+p.y)*p.z);
   }
   fixed4 frag(V i,float facing:VFACE):SV_Target
   {
    float3 N=normalize(i.n)*(facing>0?1.:-1.);
    float3 V=normalize(_WorldSpaceCameraPos-i.p);
    float3 L=normalize(_WorldSpaceLightPos0.xyz);
    float3 H=normalize(L+V);
    float material=saturate(i.color.a);
    float textile=1.-smoothstep(.13,.27,material);
    float close=1.-smoothstep(.0008,.004,max(fwidth(i.local.x),max(fwidth(i.local.y),fwidth(i.local.z))));
    float weave=sin(i.local.x*1900.)*sin(i.local.y*1730.)*.045*close*textile;
    float grain=(random(floor(i.local*1220.))-.5)*.055*close;
    float3 base=i.color.rgb*(.97+weave+grain);
    float diffuse=saturate(dot(N,L));
    float3 ambient=max(float3(.19,.23,.27),ShadeSH9(float4(N,1)).rgb);
    float fresnel=pow(1.-saturate(dot(N,V)),4.);
    float rough=lerp(.84,.24,material);
    float spec=pow(saturate(dot(N,H)),lerp(8.,94.,material));
    float3 reflected=lerp(float3(.026,.039,.045),float3(.29,.39,.43),saturate(reflect(-V,N).y*.5+.5));
    float3 outColor=base*(ambient*.9+_LightColor0.rgb*diffuse*.82);
    outColor+=_LightColor0.rgb*spec*(.035+.32*material);
    outColor+=reflected*fresnel*(.10+.44*material);
    outColor+=base*textile*pow(saturate(dot(N,V)),.35)*.035;
    if(material>.97)outColor=base*.8;
    fixed4 result=fixed4(outColor,1);UNITY_APPLY_FOG(i.fogCoord,result);return result;
   }
   ENDCG
  }
 }
}
