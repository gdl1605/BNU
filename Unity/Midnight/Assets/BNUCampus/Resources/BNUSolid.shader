Shader "Campus/Solid" {
 Properties {
  _Color ("Color", Color) = (1,1,1,1)
  _EmissionColor ("Emission", Color) = (0,0,0,1)
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   Tags { "LightMode"="ForwardBase" }
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
   #include "UnityCG.cginc"
   #include "CampusMist.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"
   fixed4 _Color;
   half4 _EmissionColor;
   half4 _GlobalSkyZenith;
   half4 _GlobalSkyHorizon;
   half4 _GlobalGroundBounce;

   struct Vertex { float4 vertex:POSITION; half3 normal:NORMAL; };
   struct Data {
    float4 pos:SV_POSITION;
    half3 norm:TEXCOORD0;
    float3 worldPos:TEXCOORD3;
    UNITY_FOG_COORDS(1)
    SHADOW_COORDS(2)
   };

   Data vert(Vertex v) {
    Data o;
    o.pos = UnityObjectToClipPos(v.vertex);
    o.worldPos = mul(unity_ObjectToWorld, v.vertex).xyz;
    o.norm = UnityObjectToWorldNormal(v.normal);
    UNITY_TRANSFER_FOG(o, o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }

   half3 ACESFilm(half3 x) {
    return saturate((x * (2.51h * x + 0.03h)) / (x * (2.43h * x + 0.59h) + 0.14h));
   }

   half4 frag(Data i) : SV_Target {
    half3 n = normalize(i.norm);
    half3 L = normalize(_WorldSpaceLightPos0.xyz);
    half3 V = normalize(_WorldSpaceCameraPos - i.worldPos);
    half shadow = SHADOW_ATTENUATION(i);
    half ndotl = saturate(dot(n, L));
    half3 H = normalize(L + V);
    half spec = pow(saturate(dot(n, H)), 28.0h) * 0.14h * ndotl * shadow;
    half rim = pow(1.0h - saturate(dot(n, V)), 4.0h) * 0.10h;

    half3 skyH = (_GlobalSkyHorizon.a > 0.01h) ? _GlobalSkyHorizon.rgb : UNITY_LIGHTMODEL_AMBIENT.rgb;
    half3 skyZ = (_GlobalSkyZenith.a > 0.01h) ? _GlobalSkyZenith.rgb : UNITY_LIGHTMODEL_AMBIENT.rgb;
    half3 gndB = (_GlobalGroundBounce.a > 0.01h) ? _GlobalGroundBounce.rgb : (UNITY_LIGHTMODEL_AMBIENT.rgb * 0.5h);

    half upT = saturate(n.y * 0.5h + 0.5h);
    half3 indirect = lerp(gndB * 0.65h, lerp(skyH * 0.72h, skyZ * 0.95h, saturate(n.y)), upT) * 0.38h;
    half3 lit = _Color.rgb * (indirect + _LightColor0.rgb * (ndotl * shadow * 0.95h)) + _LightColor0.rgb * spec + skyH * rim + _EmissionColor.rgb;
    half4 c = half4(ACESFilm(lit * 1.04h), 1.0h);
    UNITY_APPLY_FOG(i.fogCoord, c);
    c.rgb = CampusMist(c.rgb, i.worldPos);
    return c;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
