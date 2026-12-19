Shader "Jingshi/Rain"
{
 Properties { _Kind ("Layer",Float)=0 _Center ("Observer",Vector)=(0,0,0,0) }
 SubShader
 {
  Tags { "Queue"="Transparent-20" "RenderType"="Transparent" "IgnoreProjector"="True" }
  Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   float _Kind;float4 _Center;
   struct App {float4 p:POSITION;float2 uv:TEXCOORD0;float2 seed:TEXCOORD1;};
   struct Vary {float4 p:SV_POSITION;float2 uv:TEXCOORD0;float alpha:TEXCOORD1;UNITY_FOG_COORDS(2)};
   Vary vert(App i)
   {
    Vary o;float3 q=i.p.xyz;
    float span=_Kind<.5?38.:24.;
    q.xz=_Center.xz+(frac((q.xz-_Center.xz)/span+.5)-.5)*span;
    float distance=length(q.xz-_Center.xz);
    float life=frac(i.seed.x+_Time.y*(.64+i.seed.y*.23));
    if(_Kind<.5) {
     q.y=17.-frac(i.seed.x+_Time.y*(.54+i.seed.y*.22))*18.;
     q.x+=q.y*.086;
     float3 right=unity_CameraToWorld._m00_m10_m20;
     q+=right*((i.uv.x-.5)*(.016+i.seed.y*.012));
     q+=float3(.12,1.,.025)*(i.uv.y-.5)*(.32+i.seed.y*.52);
     o.alpha=(.125+i.seed.y*.095)*(1.-smoothstep(12.,20.,distance))*smoothstep(1.0,3.,distance);
    } else {
     q.y=.018;
     q.xz+=(i.uv-.5)*(.055+life*.37);
     o.alpha=pow(1.-life,2.)*.15*(1.-smoothstep(7.,12.,distance));
     o.alpha*=step(abs(q.x),52.5)*step(-35.8,q.z)*step(q.z,86.5);
     // Garden strips use soil rather than water rings.
     o.alpha*=1.-step(20.5,abs(q.x))*step(abs(q.x),31.5);
    }
    if(q.y<4.5 && abs(q.x-42.)<6.28 && abs(q.z+4.)<6.28)o.alpha=0.;
    float3 toObserver=normalize(_WorldSpaceCameraPos-q);
    float forwardScatter=pow(saturate(dot(-toObserver,normalize(float3(.72,.22,1)))),10.);
    o.alpha*=.78+forwardScatter*.72;
    o.p=UnityWorldToClipPos(q);o.uv=i.uv;UNITY_TRANSFER_FOG(o,o.p);return o;
   }
   fixed4 frag(Vary i):SV_Target
   {
    float opacity;
    if(_Kind<.5) {
      opacity=saturate(1.-abs(i.uv.x-.5)*2.);
      opacity*=sin(i.uv.y*3.1415926);
      opacity*=opacity;
    } else {
      float r=length((i.uv-.5)*2.);
      opacity=(1.-smoothstep(.022,.11,abs(r-.74)))*(1.-smoothstep(.87,.97,r));
    }
    fixed4 c=fixed4(.76,.79,.75,opacity*i.alpha);
    UNITY_APPLY_FOG(i.fogCoord,c);return c;
   }
   ENDCG
  }
 }
}
