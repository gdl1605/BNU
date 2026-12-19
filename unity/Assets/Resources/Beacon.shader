Shader "Jingshi/Beacon"
{
 Properties { _Color("Tint",Color)=(1,.5,.2,.2) _Seed("Seed",Float)=0 }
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
   struct App { float4 vertex:POSITION; float2 uv:TEXCOORD0; };
   struct Vary { float4 vertex:SV_POSITION; float2 uv:TEXCOORD0; UNITY_FOG_COORDS(1) };
   fixed4 _Color;float _Seed;
   Vary vert(App i) { Vary o;o.vertex=UnityObjectToClipPos(i.vertex);o.uv=i.uv;UNITY_TRANSFER_FOG(o,o.vertex);return o; }
   float noise(float2 p) { return sin(p.x*7.3+sin(p.y*5.4+_Seed))*sin(p.y*8.1+sin(p.x*6.2-_Seed)); }
   fixed4 frag(Vary i):SV_Target {
    float2 q=i.uv*2-1;
    float n=noise(q+_Time.y*.021);
    float a=saturate(1-dot(q,q)*1.12)*(.68+n*.27);
    fixed4 col=fixed4(_Color.rgb*(.92+n*.12),_Color.a*a*a);
    UNITY_APPLY_FOG(i.fogCoord,col);return col;
   }
   ENDCG
  }
 }
}
