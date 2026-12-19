Shader "Jingshi/ArchiveFloor"
{
 Properties {_Origin("Room",Vector)=(42,0,-4,0) _Alarm("Alert",Float)=0 _Style("Finish",Float)=0}
 SubShader
 {
  Tags {"RenderType"="Opaque"}
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   float4 _Origin;float _Alarm,_Style;
   struct Vary {float4 p:SV_POSITION;float3 pos:TEXCOORD0;UNITY_FOG_COORDS(1)};
   Vary vert(float4 p:POSITION){Vary o;o.p=UnityObjectToClipPos(p);o.pos=mul(unity_ObjectToWorld,p).xyz;UNITY_TRANSFER_FOG(o,o.p);return o;}
   float hash(float2 p){float3 v=frac(p.xyx*.1031);v+=dot(v,v.yzx+33.3);return frac((v.x+v.y)*v.z);}
   float boxDistance(float2 p,float2 c,float2 h){float2 q=abs(p-c)-h;return length(max(q,0))+min(max(q.x,q.y),0);}
   fixed4 frag(Vary i):SV_Target
   {
    float3 p=i.pos-_Origin.xyz;
    if(_Style>.5) {
      float wave=.75+.25*sin(_Time.y*2.1+p.z*.5);
      return fixed4(lerp(float3(.17,.66,.59),float3(.95,.40,.09),_Alarm)*wave,1);
    }
    float2 uv=p.xz*1.25,cell=floor(uv);
    float2 edge=abs(frac(uv-.5)-.5);
    float aa=max(max(fwidth(uv.x),fwidth(uv.y)),.0002);
    float joint=1-smoothstep(.0025,.0025+aa,min(edge.x,edge.y));
    float grain=hash(floor(p.xz*130))-.5;
    float micro=1-smoothstep(.008,.04,max(fwidth(p.x),fwidth(p.z)));
    float3 base=float3(.071,.081,.086)*(.92+.13*hash(cell)+grain*.035*micro);
    base*=1-joint*.55;
    float cold=0;
    for(int x=-1;x<=1;x+=2) for(int z=-1;z<=1;z+=2) {
       float2 delta=p.xz-float2(x*2.3,z*2.5);
       cold+=exp(-dot(delta,delta)*.145)*.22;
    }
    float softCenter=exp(-dot(p.xz,p.xz)*.065)*.14;
    float warm=exp(-dot(p.xz-float2(2.8,0),p.xz-float2(2.8,0))*.28)*(.105+_Alarm*.17);
    float shadow=1;
    shadow*=lerp(.34,1,smoothstep(-.15,.48,boxDistance(p.xz,float2(-2.8,-3.45),float2(1.6,.48))));
    shadow*=lerp(.34,1,smoothstep(-.15,.48,boxDistance(p.xz,float2(2.65,-3.45),float2(1.6,.48))));
    shadow*=lerp(.34,1,smoothstep(-.15,.48,boxDistance(p.xz,float2(3.8,3.65),float2(1.6,.48))));
    float edgeShade=smoothstep(0,.50,5.84-max(abs(p.x),abs(p.z)));
    float entry=exp(-pow(p.z*.60,2))*exp(-pow((p.x+5.8)*.36,2))*.18;
    float3 c=base*(.75+cold*3+entry)*shadow*(.59+.41*edgeShade);
    c+=float3(.10,.18,.23)*(cold+softCenter)*shadow+float3(.32,.16,.052)*warm;
    float3 V=normalize(_WorldSpaceCameraPos-i.pos);
    float sheen=pow(1-saturate(abs(V.y)),4)*.06;
    c+=float3(.13,.20,.22)*sheen*shadow;
    fixed4 outColor=fixed4(c,1);UNITY_APPLY_FOG(i.fogCoord,outColor);return outColor;
   }
   ENDCG
  }
 }
}
