Shader "Jingshi/MuzzlePlume"
{
 SubShader
 {
  Tags {"Queue"="Transparent+20" "RenderType"="Transparent" "IgnoreProjector"="True"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #include "UnityCG.cginc"
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;};
   Vary vert(App v){Vary o;o.p=UnityObjectToClipPos(v.p);o.uv=v.uv*2-1;o.kind=v.kind;o.color=v.color;return o;}
   fixed4 frag(Vary i):SV_Target
   {
    float2 q=i.uv;float r=length(q);float alpha;
    fixed3 color=i.color.rgb;
    if(i.kind.x<.5) {
      float angle=atan2(q.y,q.x);
      float petal=.24+.50*pow(abs(cos(angle*2.5)),5.);
      alpha=saturate(1-r/(petal+.06));
      alpha=alpha*alpha+.55*pow(saturate(1-r),6.);
      color=lerp(color,fixed3(1.,.97,.72),pow(saturate(1-r),7.));
    } else if(i.kind.x<1.5) {
      float swirl=.77+.16*sin(q.x*7.+q.y*5.+i.kind.y*3.);
      alpha=pow(saturate(1-r),2.4)*swirl;
    } else {
      alpha=pow(saturate(1-abs(q.x)),3.)*pow(saturate(1-abs(q.y)),1.2);
    }
    return fixed4(color,i.color.a*saturate(alpha));
   }
   ENDCG
  }
 }
}
