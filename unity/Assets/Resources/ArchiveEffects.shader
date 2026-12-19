Shader "Jingshi/ArchiveEffects"
{
 Properties {_Origin("Room",Vector)=(42,0,-4,0) _Alarm("Alert",Float)=0}
 SubShader
 {
  Tags {"Queue"="Transparent-15" "RenderType"="Transparent"}
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #include "UnityCG.cginc"
   float4 _Origin;float _Alarm;
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float2 kind:TEXCOORD1;fixed4 color:COLOR;float3 pos:TEXCOORD2;};
   Vary vert(App v)
   {
    Vary o;float3 p=mul(unity_ObjectToWorld,v.p).xyz;
    if(v.kind.x>1.5 && v.kind.x<2.5) {
      float t=_Time.y*.045+v.kind.y;
      p.x+=sin(t*4.1)*.13;p.z+=cos(t*3.1)*.12;
      p.y=_Origin.y+.4+frac((p.y-_Origin.y)/3.1+t*.13)*3.1;
      float3 right=unity_CameraToWorld._m00_m10_m20;
      float3 up=unity_CameraToWorld._m01_m11_m21;
      p+=(right*(v.uv.x-.5)+up*(v.uv.y-.5))*(.007+v.kind.y*.005);
    }
    o.p=UnityWorldToClipPos(p);o.pos=p-_Origin.xyz;o.uv=v.uv;o.kind=v.kind;o.color=v.color;return o;
   }
   fixed4 frag(Vary i):SV_Target
   {
    float opacity;
    if(i.kind.x<1.5) {
      opacity=pow(saturate(1-abs(i.uv.x-.5)*2),1.8)*sin(i.uv.y*3.14159)*.034;
    } else if(i.kind.x<2.5) {
      opacity=pow(saturate(1-length((i.uv-.5)*2)),2)*(.22+.16*sin(_Time.y*.43+i.kind.y*18));
    } else {
      float2 q=i.pos.xz-float2(2.8,0);
      float angle=atan2(q.y,q.x);
      float sweep=pow(saturate(cos(angle-_Time.y*1.8)),9.);
      opacity=_Alarm*(.11+sweep*.49)*pow(saturate(1-abs(i.uv.y-.5)*2),.6);
    }
    return fixed4(i.color.rgb,opacity*i.color.a);
   }
   ENDCG
  }
 }
}
