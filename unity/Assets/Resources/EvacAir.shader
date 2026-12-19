Shader "Jingshi/EvacAir"
{
 Properties { _Color("Tint",Color)=(.6,.7,.6,.12) }
 SubShader
 {
  Tags { "Queue"="Transparent" "RenderType"="Transparent" }
  Blend SrcAlpha OneMinusSrcAlpha
  ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #include "UnityCG.cginc"
   struct A { float4 p:POSITION;float2 uv:TEXCOORD0; };
   struct V { float4 p:SV_POSITION;float2 uv:TEXCOORD0; };
   fixed4 _Color;
   V vert(A i){V o;o.p=UnityObjectToClipPos(i.p);o.uv=i.uv;return o;}
   fixed4 frag(V i):SV_Target {
     float rim=sin(i.uv.y*3.141593);
     float streak=.57+.24*sin(i.uv.x*94.25+_Time.y*5)+.16*sin(i.uv.x*263.89-_Time.y*7);
     return fixed4(_Color.rgb,_Color.a*rim*rim*streak);
   }
   ENDCG
  }
 }
}
