Shader "Jingshi/ShuttleLights"
{
 Properties {_Power("Ignition",Float)=.35 _Charging("Charging",Float)=0 _Ready("Boarding",Float)=0 _Clock("Clock",Float)=0}
 SubShader
 {
  Tags {"Queue"="Transparent-7" "RenderType"="Transparent" "IgnoreProjector"="True"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   float _Power,_Charging,_Ready,_Clock;
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float kind:TEXCOORD1;fixed4 color:COLOR;UNITY_FOG_COORDS(2)};
   Vary vert(App v){Vary o;o.p=UnityObjectToClipPos(v.p);o.uv=v.uv;o.kind=v.kind.x;o.color=v.color;UNITY_TRANSFER_FOG(o,o.p);return o;}
   fixed4 frag(Vary i):SV_Target
   {
    float2 q=i.uv*2-1;float a;
    if(i.kind<.5) a=pow(saturate(1-length(q)),2.4)*_Power;
    else if(i.kind<1.5) {
      float blink=smoothstep(.12,.30,sin(_Clock*6.283185));
      a=pow(saturate(1-abs(q.x)),.45)*pow(saturate(1-abs(q.y)),.45)*blink*_Charging;
    } else if(i.kind<2.5) a=pow(saturate(1-abs(q.x)),1.5)*sin(i.uv.y*3.14159)*_Power;
    else if(i.kind<3.5) a=pow(saturate(1-abs(q.x)),2)*sin(i.uv.y*3.14159)*_Power;
    else if(i.kind<4.5) a=pow(saturate(1-length(q*.82)),1.4)*_Ready;
    else a=sin(i.uv.y*3.14159)*_Ready*(.83+.17*sin(_Clock*1.9));
    fixed4 color=i.color;color.a*=a;
    if(i.kind>.5 && i.kind<1.5)color.rgb=saturate(color.rgb*1.35);
    UNITY_APPLY_FOG(i.fogCoord,color);return color;
   }
   ENDCG
  }
 }
}
