Shader "Jingshi/SlideSpray"
{
 SubShader
 {
  Tags {"Queue"="Transparent-6" "RenderType"="Transparent" "IgnoreProjector"="True"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;UNITY_FOG_COORDS(2)};
   Vary vert(App v){Vary o;o.p=UnityObjectToClipPos(v.p);o.uv=v.uv*2-1;o.kind=v.kind;o.color=v.color;UNITY_TRANSFER_FOG(o,o.p);return o;}
   fixed4 frag(Vary i):SV_Target
   {
    float radius=length(i.uv),opacity;
    if(i.kind.x<.5){opacity=pow(saturate(1-radius),1.7);}
    else if(i.kind.x<1.5){opacity=pow(saturate(1-radius),1.35);}
    else {
      float ribs=.75+.25*sin(i.uv.y*21+i.uv.x*12);
      opacity=pow(saturate(1-abs(i.uv.x)),1.5)*pow(saturate(1-abs(i.uv.y)),.55)*ribs;
    }
    fixed4 color=i.color;color.a*=opacity;
    UNITY_APPLY_FOG(i.fogCoord,color);return color;
   }
   ENDCG
  }
 }
}
