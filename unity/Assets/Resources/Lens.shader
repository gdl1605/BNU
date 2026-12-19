Shader "Jingshi/Lens" {
 Properties { _Aim ("Aim",Float)=0 _Reflex ("Reflex",Float)=0 }
 SubShader { Tags {"Queue"="Transparent" "RenderType"="Transparent"}
 Pass { Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 struct Vary { float4 pos:SV_POSITION; float2 q:TEXCOORD0; float3 normal:TEXCOORD1; float3 eye:TEXCOORD2; };
 float _Aim, _Reflex;
 Vary vert(float4 p:POSITION,float3 n:NORMAL) {
   Vary o; o.pos=UnityObjectToClipPos(p);o.q=p.xy*2;
   o.normal=UnityObjectToWorldNormal(n);o.eye=_WorldSpaceCameraPos-mul(unity_ObjectToWorld,p).xyz;return o;
 }
 fixed4 frag(Vary i):SV_Target {
   float2 q=i.q;float r=length(q);
   float3 N=normalize(i.normal),V=normalize(i.eye);
   float fres=pow(1.-abs(dot(N,V)),3.);
   float sweep=exp(-pow((q.y+.38*q.x-.29)/.055,2.));
   float second=exp(-pow((q.y+.31*q.x+.45)/.025,2.));
   float vignette=smoothstep(.58,1.,r);
   float ring=exp(-pow((r-.87)/.018,2.));
   float3 c=lerp(float3(.018,.08,.115),float3(.075,.24,.31),saturate(q.y+.5));
   c+=float3(.39,.62,.68)*sweep+float3(.20,.31,.35)*second;
   c+=float3(.17,.34,.4)*fres+float3(.19,.35,.39)*ring;
   c=lerp(c,float3(.07,.12,.13)+sweep*float3(.3,.36,.38)+ring*float3(.08,.12,.13),saturate(_Reflex));
   c*=1.-vignette*.6;
   float alpha=(lerp(.45,.18,saturate(_Reflex))+.32*fres+.16*vignette)*lerp(1.,.045,saturate(_Aim));
   return float4(c,alpha);
 }
 ENDCG
 }
 }
}
