Shader "Jingshi/Lens" {
 Properties { _Aim ("Aim",Float)=0 }
 SubShader { Tags {"Queue"="Transparent" "RenderType"="Transparent"}
 Pass { Blend SrcAlpha OneMinusSrcAlpha ZWrite Off
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 struct Vary { float4 pos:SV_POSITION; float2 q:TEXCOORD0; };
 float _Aim;
 Vary vert(float4 p:POSITION) { Vary o; o.pos=UnityObjectToClipPos(p);o.q=p.xy*2;return o; }
 fixed4 frag(Vary i):SV_Target {
   float r=length(i.q);
   float gleam=smoothstep(-.06,.01,i.q.y+.25*i.q.x)*.6+.24*smoothstep(.20,.35,i.q.y);
   float3 c=lerp(float3(.025,.06,.12),float3(.09,.54,.64),gleam);
   c+=float3(.79,.51,.22)*pow(saturate(dot(i.q,normalize(float2(-.67,.74)))),5.);
   c*=1.-.68*smoothstep(.65,1.,r);
   return float4(c,lerp(.84,.06,_Aim));
 }
 ENDCG
 }
 }
}
