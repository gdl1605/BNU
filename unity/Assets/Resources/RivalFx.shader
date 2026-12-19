Shader "Jingshi/RivalFx"
{
 SubShader
 {
  Tags {"Queue"="Transparent-5" "RenderType"="Transparent" "IgnoreProjector"="True"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 type:TEXCOORD1;fixed4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float2 type:TEXCOORD1;fixed4 color:COLOR;UNITY_FOG_COORDS(2)};
   Vary vert(App v) {Vary o;o.p=UnityObjectToClipPos(v.p);o.uv=v.uv*2-1;o.type=v.type;o.color=v.color;UNITY_TRANSFER_FOG(o,o.p);return o;}
   fixed4 frag(Vary i):SV_Target
   {
    float2 q=i.uv;float radius=length(q);float a;
    if(i.type.x<.5) {
     float angle=atan2(q.y,q.x);
     float flare=.27+.40*pow(abs(cos(angle*3.)),7.);
     a=saturate(1-radius/(flare+.12))*1.5+pow(saturate(1-radius),7.);
    } else if(i.type.x<1.5) {
     a=pow(saturate(1-radius),2.)*(.72+.20*sin(q.x*12+q.y*7+i.type.y*8));
    } else if(i.type.x<2.5) {
     a=(1-smoothstep(.60,.93,abs(q.x)))*(1-smoothstep(.78,1.,abs(q.y)));
    } else if(i.type.x<3.5) {
     a=pow(saturate(1-radius),2.);
    } else if(i.type.x<4.5) {
     a=(1-smoothstep(.025,.14,abs(radius-.72)))*(1-i.type.y)*.55;
    } else {
     a=pow(saturate(1-abs(q.x)),3.)*saturate(1-abs(q.y));
    }
    fixed4 color=i.color;color.a*=saturate(a);
    if(i.type.x<.5 || i.type.x>4.5)color.rgb*=1.20;
    UNITY_APPLY_FOG(i.fogCoord,color);return color;
   }
   ENDCG
  }
 }
}
