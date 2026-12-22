// Realistic textured human character shader for MIT VALID avatars (night-campus & lobby portrait).
Shader "Campus/HumanSkin" {
 Properties {
  _MainTex ("Albedo", 2D) = "white" {}
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   #include "CampusMist.cginc"

   sampler2D _MainTex;

   struct appdata {
    float4 vertex : POSITION;
    half3 normal : NORMAL;
    float2 uv : TEXCOORD0;
   };
   struct v2f {
    float4 pos : SV_POSITION;
    half3 n : TEXCOORD0;
    half3 v : TEXCOORD1;
    float2 uv : TEXCOORD2;
    float3 world : TEXCOORD4;
    UNITY_FOG_COORDS(3)
   };

   v2f vert(appdata a) {
    v2f o;
    float4 w = mul(unity_ObjectToWorld, a.vertex);
    o.pos = UnityObjectToClipPos(a.vertex);
    o.n = UnityObjectToWorldNormal(a.normal);
    o.world = w.xyz;
    o.v = normalize(_WorldSpaceCameraPos - w.xyz);
    o.uv = a.uv;
    UNITY_TRANSFER_FOG(o, o.pos);
    return o;
   }

   half4 frag(v2f i) : SV_Target {
    half3 n = normalize(i.n);
    half3 v = normalize(i.v);
    half3 albedo = tex2D(_MainTex, i.uv).rgb;
    half3 l = normalize(half3(0.58, 0.82, 0.42) + v * 0.65);
    half d = dot(n, l);
    half3 light = lerp(half3(0.62, 0.66, 0.82), half3(1.12, 1.04, 0.96), smoothstep(-0.22, 0.30, d)) * (0.90 + 0.14 * max(d, 0.0));
    half rim = pow(1.0 - saturate(dot(n, v)), 3.0) * saturate(n.y * 0.45 + 0.55);
    half spec = pow(saturate(dot(n, normalize(l + v))), 24.0) * 0.045;
    float studio = step(400.0, _WorldSpaceCameraPos.y);
    half3 lit = albedo * light * lerp(0.76, 1.0, studio) + half3(0.88, 0.72, 0.58) * rim * 0.34 + spec;
    half4 col = half4(lit, 1.0);
    UNITY_APPLY_FOG(i.fogCoord, col);
    col.rgb = CampusMist(col.rgb, i.world);
    return col;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
