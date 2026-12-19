Shader "Campus/Cloth" {
SubShader {
 Tags {"RenderType"="Opaque"}
 Pass {
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile_fog
 #include "UnityCG.cginc"
 struct V {float4 p:POSITION;float3 n:NORMAL;float4 c:COLOR;};
 struct F {float4 p:SV_POSITION;half3 n:TEXCOORD0;half3 v:TEXCOORD1;half3 c:COLOR;UNITY_FOG_COORDS(2)};
 F vert(V i){F o;o.p=UnityObjectToClipPos(i.p);o.n=UnityObjectToWorldNormal(i.n);o.v=WorldSpaceViewDir(i.p);o.c=i.c.rgb;
 #ifndef UNITY_COLORSPACE_GAMMA
 o.c=GammaToLinearSpace(o.c);
 #endif
 UNITY_TRANSFER_FOG(o,o.p);return o;}
 fixed4 frag(F i):SV_Target{
 half3 n=normalize(i.n);half3 v=normalize(i.v);
 half3 l=normalize(half3(.65,.83,.33)+v*.75);
 half d=dot(n,l);
 half3 light=lerp(half3(.66,.66,.83),half3(1.13,1.03,.95),smoothstep(-.16,.19,d))*(.93+.13*max(d,0));
 half rim=pow(1-saturate(dot(n,v)),3)*saturate(n.y*.45+n.x+.3);
 half h=pow(saturate(dot(n,normalize(l+v))),21);
 half grain=frac(sin(dot(floor(i.p.xy),float2(12.3,31.2)))*1357.);
 float studio=step(400,_WorldSpaceCameraPos.y);
 half4 c=half4(i.c*light*lerp(.72,1.,studio)*(.99+.01*grain)+half3(.99,.58,.26)*rim*.49+h*.048,1);
 UNITY_APPLY_FOG(i.fogCoord,c);return c;
 }
 ENDCG
 }
 UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
}
}
