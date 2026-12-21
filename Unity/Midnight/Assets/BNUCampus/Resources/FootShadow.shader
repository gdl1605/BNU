Shader "Campus/FootShadow" {
 SubShader {
  Tags {"Queue"="Transparent-10" "RenderType"="Transparent"}
  Pass {
   ZWrite Off
   Cull Off
   Blend SrcAlpha OneMinusSrcAlpha
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #include "UnityCG.cginc"
   struct Data {float4 pos:SV_POSITION; half2 uv:TEXCOORD0; half opacity:TEXCOORD1;};
   Data vert(appdata_base v){
      Data o;
      float3 p=mul(unity_ObjectToWorld,v.vertex).xyz;
      o.opacity=saturate(1.08-p.y*1.55)*saturate((34-distance(_WorldSpaceCameraPos,p))*.08);
      p.y=.075;
      o.pos=UnityWorldToClipPos(p);
      o.uv=v.texcoord.xy*2-1;
      return o;
   }
   half4 frag(Data i):SV_Target{
      half a=saturate(1-dot(i.uv,i.uv));
      return half4(.008,.009,.016,a*a*a*i.opacity*.59);
   }
   ENDCG
  }
 }
}
