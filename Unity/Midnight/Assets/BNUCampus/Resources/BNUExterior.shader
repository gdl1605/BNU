Shader "Campus/Exteriors" {
 Properties {
  _StoneTex ("Stone Detail", 2D) = "gray" {}
  _TurfTex ("Turf Detail", 2D) = "gray" {}
  _GravelTex ("Gravel Detail", 2D) = "gray" {}
  _SkyZenith ("Sky Zenith", Color) = (0.36, 0.58, 0.88, 1)
  _SkyHorizon ("Sky Horizon", Color) = (0.76, 0.86, 0.94, 1)
  _GroundBounce ("Ground Bounce", Color) = (0.36, 0.34, 0.31, 1)
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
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

   sampler2D _StoneTex;
   sampler2D _TurfTex;
   sampler2D _GravelTex;
   half4 _SkyZenith;
   half4 _SkyHorizon;
   half4 _GroundBounce;

   struct Vertex { float4 vertex:POSITION; half3 normal:NORMAL; half4 color:COLOR; };
   struct Data {
    float4 pos:SV_POSITION;
    half4 color:COLOR;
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
    o.color.rgb = v.color.rgb;
    o.color.a = v.color.a;
    #ifndef UNITY_COLORSPACE_GAMMA
     o.color.rgb = GammaToLinearSpace(o.color.rgb);
    #endif
    UNITY_TRANSFER_FOG(o, o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }

   half3 ToneMap(half3 x) {
    return saturate((x * (2.51h * x + 0.03h)) / (x * (2.43h * x + 0.59h) + 0.14h));
   }

   half4 frag(Data i) : SV_Target {
    half3 n = normalize(i.norm);
    float3 viewVec = _WorldSpaceCameraPos - i.worldPos;
    float camDist = length(viewVec);
    half3 V = (half3)(viewVec / max(camDist, 0.001));
    // Flip normal on double-sided thin faces if viewed from back
    if (dot(n, V) < 0) n = -n;

    half3 L = normalize(_WorldSpaceLightPos0.xyz);
    half shadow = SHADOW_ATTENUATION(i);
    half ndotl = saturate(dot(n, L));
    half tag = i.color.a * 255.0h;

    half3 albedo = i.color.rgb;
    half distFade = saturate(1.0h - (half)((camDist - 45.0) / 110.0));

    // Sample world-space surface maps unconditionally so WebGL mipmap derivatives stay crisp
    float2 stoneUV = i.worldPos.xz * 0.45;
    float2 turfUV = i.worldPos.xz * 0.30;
    float2 gravelUV = i.worldPos.xz * 0.45;
    half3 stoneDet = tex2D(_StoneTex, stoneUV).rgb;
    half3 turfDet = tex2D(_TurfTex, turfUV).rgb;
    half3 gravelDet = tex2D(_GravelTex, gravelUV).rgb;

    if (tag >= 124.0h && tag < 225.0h && distFade > 0.01h) {
     half3 detail = (tag < 159.0h) ? stoneDet : ((tag < 193.0h) ? turfDet : gravelDet);
     // High-contrast tileable grain matching gdl1605/BNU viewer/views.js
     half3 modDetail = clamp(detail * 3.8h, 0.32h, 1.85h);
     albedo *= lerp(half3(1, 1, 1), modDetail, 0.72h * distFade);
    }

    // Hemisphere ambient (sky zenith + horizon + warm ground bounce)
    half hemi = n.y * 0.5h + 0.5h;
    half3 skyAmb = lerp(_SkyHorizon.rgb, _SkyZenith.rgb, saturate(n.y));
    half3 ambient = lerp(_GroundBounce.rgb, skyAmb, hemi) * 0.62h + UNITY_LIGHTMODEL_AMBIENT.rgb * 0.25h;

    half3 lit;
    if (tag >= 225.0h) {
     // Botanical foliage: soft wrap diffuse + backlit translucency
     half wrap = saturate((dot(n, L) + 0.35h) / 1.35h) * (0.35h + 0.65h * shadow);
     half back = pow(saturate(dot(V, -L)), 3.0h) * 0.22h;
     lit = albedo * (ambient * 1.08h + _LightColor0.rgb * (wrap * 0.85h + back));
    } else if (tag >= 64.0h && tag < 124.0h) {
     // Glass windows & glossy architectural trim: Fresnel sky reflection + Blinn-Phong sun spec
     bool isGlass = tag >= 88.0h;
     half3 H = normalize(L + V);
     half ndotv = saturate(dot(n, V));
     half fres = pow(1.0h - ndotv, 4.0h);
     half3 R = reflect(-V, n);
     half3 envSky = lerp(_GroundBounce.rgb * 0.85h, lerp(_SkyHorizon.rgb, _SkyZenith.rgb, saturate(R.y * 0.8h + 0.2h)), saturate(R.y * 2.0h + 0.5h));
     half specPow = isGlass ? 96.0h : 44.0h;
     half spec = pow(saturate(dot(n, H)), specPow) * shadow * (isGlass ? 0.85h : 0.42h);
     half reflAmt = isGlass ? (0.20h + 0.52h * fres) : (0.07h + 0.24h * fres);
     half3 baseLit = albedo * (ambient + _LightColor0.rgb * (ndotl * shadow * 0.86h));
     lit = lerp(baseLit, envSky, reflAmt) + _LightColor0.rgb * spec;
    } else {
     // Architectural matte / semi-gloss facade
     half smooth = saturate(tag / 55.0h);
     half3 H = normalize(L + V);
     half spec = pow(saturate(dot(n, H)), 18.0h + smooth * 32.0h) * shadow * smooth * 0.18h;
     lit = albedo * (ambient + _LightColor0.rgb * (ndotl * shadow * 0.88h)) + _LightColor0.rgb * spec;
    }

    half4 c = half4(ToneMap(lit * 1.15h), 1.0h);
    UNITY_APPLY_FOG(i.fogCoord, c);
    return c;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
