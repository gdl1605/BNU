Shader "Campus/FoliageCutout" {
 Properties {
  _MainTex ("Foliage Atlas", 2D) = "white" {}
  _Cutoff ("Alpha Cutoff", Range(0.1, 0.9)) = 0.42
 }
 SubShader {
  Tags { "Queue"="AlphaTest" "RenderType"="TransparentCutout" }
  Pass {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
   #include "UnityCG.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"

   sampler2D _MainTex;
   half _Cutoff;
   half4 _GlobalSkyZenith;
   half4 _GlobalSkyHorizon;
   half4 _GlobalGroundBounce;

   struct Vertex {
    float4 vertex : POSITION;
    half3 normal : NORMAL;
    float2 uv : TEXCOORD0;
    half4 color : COLOR;
   };
   struct Data {
    float4 pos : SV_POSITION;
    float2 uv : TEXCOORD0;
    half3 norm : TEXCOORD1;
    half4 color : COLOR;
    float3 worldPos : TEXCOORD3;
    UNITY_FOG_COORDS(4)
    SHADOW_COORDS(5)
   };

   Data vert(Vertex v) {
    Data o;
    float3 wp = mul(unity_ObjectToWorld, v.vertex).xyz;
    // Gentle night campus breeze proportional to vertex alpha (0 at base/trunk, 1 at tips)
    float phase = _Time.y * 1.35 + wp.x * 0.27 + wp.z * 0.31;
    float sway = (sin(phase) + 0.45 * sin(phase * 2.13 + wp.y * 0.6)) * 0.045 * v.color.a;
    wp.x += sway;
    wp.z += sway * 0.65;
    o.worldPos = wp;
    o.pos = UnityWorldToClipPos(wp);
    o.uv = v.uv;
    o.norm = UnityObjectToWorldNormal(v.normal);
    o.color = v.color;
    UNITY_TRANSFER_FOG(o, o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }

   half3 ACESFilm(half3 x) {
    return saturate((x * (2.51h * x + 0.03h)) / (x * (2.43h * x + 0.59h) + 0.14h));
   }

   half4 frag(Data i) : SV_Target {
    half4 tex = tex2D(_MainTex, i.uv);
    clip(tex.a - _Cutoff);

    half3 albedo = tex.rgb * i.color.rgb;
    #ifndef UNITY_COLORSPACE_GAMMA
     albedo = GammaToLinearSpace(albedo);
    #endif

    half3 n = normalize(i.norm);
    float3 viewVec = _WorldSpaceCameraPos - i.worldPos;
    float camDist = length(viewVec);
    half3 V = (half3)(viewVec / max(camDist, 0.001));
    half3 L = normalize(_WorldSpaceLightPos0.xyz);
    half shadow = SHADOW_ATTENUATION(i);

    // Spherical volumetric canopy lighting in realistic night-campus palette
    half upT = saturate(n.y * 0.5h + 0.5h);
    half3 skyZen = _GlobalSkyZenith.rgb;
    half3 skyHor = _GlobalSkyHorizon.rgb;
    half3 gndCol = _GlobalGroundBounce.rgb;
    half3 skyFill = lerp(skyHor * 0.72h, skyZen * 1.05h, saturate(n.y * 0.8h + 0.2h));
    half3 indirect = lerp(gndCol * 0.65h, skyFill, upT) * 0.52h;

    // Wrapped moonlight diffuse + subtle cool night rim & translucent leaf edge
    half wrap = saturate((dot(n, L) + 0.35h) / 1.35h) * (0.28h + 0.72h * shadow);
    half backTrans = pow(saturate(dot(V, -L)), 3.0h) * (0.25h + 0.75h * shadow) * 0.30h;
    half ndotv = max(saturate(abs(dot(n, V))), 0.001h);
    half leafRim = pow(1.0h - ndotv, 2.5h) * 0.11h;

    half3 lit = albedo * (indirect + _LightColor0.rgb * (wrap * 0.95h + backTrans) + half3(0.035h, 0.055h, 0.048h))
              + skyHor * leafRim * saturate(n.y * 0.5h + 0.65h);

    // Subtle aerial perspective matching BNUExterior.shader
    half haze = saturate(1.0h - exp(-camDist * 0.0014h));
    lit = lerp(lit, skyHor * 0.85h, haze * 0.40h);

    half4 c = half4(ACESFilm(lit * 1.08h), 1.0h);
    UNITY_APPLY_FOG(i.fogCoord, c);
    return c;
   }
   ENDCG
  }
  Pass {
   Name "ShadowCaster"
   Tags { "LightMode"="ShadowCaster" }
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_shadowcaster
   #include "UnityCG.cginc"

   sampler2D _MainTex;
   half _Cutoff;

   struct v2f {
    V2F_SHADOW_CASTER;
    float2 uv : TEXCOORD1;
   };

   v2f vert(appdata_base v) {
    v2f o;
    o.uv = v.texcoord.xy;
    TRANSFER_SHADOW_CASTER_NORMALOFFSET(o)
    return o;
   }

   float4 frag(v2f i) : SV_Target {
    clip(tex2D(_MainTex, i.uv).a - _Cutoff);
    SHADOW_CASTER_FRAGMENT(i)
   }
   ENDCG
  }
 }
}
