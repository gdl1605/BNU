// Ported verbatim facial expression, cream belly & satin lighting from gdl1605/BNU project/naiwa-bath (skin.js).
Shader "Campus/NaiwaSkin" {
 Properties {
  _Kind ("Pet Kind (0=YellowFrog 1=PinkFrog 2=Dog 3=Mouse)", Float) = 0
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"

   float _Kind;

   struct appdata {
    float4 vertex : POSITION;
    half3 normal : NORMAL;
    half4 color : COLOR;
    float2 uv0 : TEXCOORD0;
    float2 uv1 : TEXCOORD1;
   };
   struct v2f {
    float4 pos : SV_POSITION;
    half3 n : TEXCOORD0;
    half3 v : TEXCOORD1;
    half3 c : COLOR;
    float4 rest : TEXCOORD2;
    UNITY_FOG_COORDS(3)
   };

   v2f vert(appdata a) {
    v2f o;
    float4 w = mul(unity_ObjectToWorld, a.vertex);
    o.pos = UnityObjectToClipPos(a.vertex);
    o.n = UnityObjectToWorldNormal(a.normal);
    o.v = normalize(_WorldSpaceCameraPos - w.xyz);
    o.c = a.color.rgb;
    o.rest = float4(a.uv0.x, a.uv0.y, a.uv1.x, a.uv1.y);
    UNITY_TRANSFER_FOG(o, o.pos);
    return o;
   }

   float cover(float d, float feather) {
    return 1.0 - smoothstep(-feather, feather, d);
   }

   half4 frag(v2f i) : SV_Target {
    half3 n = normalize(i.n);
    half3 v = normalize(i.v);
    half3 albedo = i.c;
    float4 vRest = i.rest;
    float isPink = step(0.5, _Kind) * step(_Kind, 1.5);
    float isMouse = step(2.5, _Kind);

    // Cream belly for Yellow Frog and Pink Frog
    if (vRest.w > -10.0 && isMouse < 0.5) {
     float h = vRest.y - 2.15 - 0.055 * isPink;
     float bx = vRest.x / (0.944 - 0.053 * isPink);
     h *= 1.0 + 0.20 * isPink;
     float belly = bx * bx + (h > 0.0 ? pow(h, 1.72) : pow(-h / 0.65, 2.25));
     float cream = cover(belly - 1.0, 0.09) * smoothstep(0.065, 0.32, vRest.z) * (1.0 - smoothstep(0.12, 0.62, vRest.w));
     albedo = lerp(albedo, half3(1.0, 0.88, 0.74) * max(albedo.r, 0.72), cream);
    }

    // Soft satin studio/night campus shading (matches CampusCloth readability in both Lobby & Night campus)
    half3 l = normalize(half3(0.55, 0.85, 0.38) + v * 0.65);
    half d = dot(n, l);
    half3 light = lerp(half3(0.66, 0.68, 0.82), half3(1.12, 1.04, 0.96), smoothstep(-0.20, 0.28, d)) * (0.92 + 0.14 * max(d, 0.0));
    half rim = pow(1.0 - saturate(dot(n, v)), 2.8) * saturate(n.y * 0.45 + 0.55);
    half spec = pow(saturate(dot(n, normalize(l + v))), 18.0) * 0.06;
    float studio = step(400.0, _WorldSpaceCameraPos.y);
    half3 lit = albedo * light * lerp(0.76, 1.0, studio) + half3(0.95, 0.72, 0.48) * rim * 0.32 + spec;

    // Verbatim naiwa-bath eyes, green/gold iris, catchlight & smile on rest-space coordinates
    if (vRest.w > -10.0) {
     float3 p = vRest.xyz;
     if (isMouse > 0.5) {
      p.y = 3.947 + (p.y - 3.017) * 0.678;
      p.x *= 0.711;
     }
     if (p.z >= 0.14 && p.y >= 3.38 && p.y <= 4.18) {
      float side = p.x >= 0.0 ? 1.0 : -1.0;
      float u = (abs(p.x) - 0.295) / 0.112;
      float2 eye = float2(side * u, (p.y - 3.947) / 0.125 + 0.285 * u);
      float radius = length(eye);
      float aa = 0.042;
      if (radius < 1.48) {
       float slit = eye.y - 0.12 * eye.x * eye.x + 0.08;
       float lid = max(slit - 1.10, -slit - 0.94);
       float aperture = max(radius - 1.0, lid);
       float rimEye = cover(abs(aperture) - 0.045, aa) * cover(radius - 1.05, aa);
       lit = lerp(lit, half3(0.204, 0.074, 0.012), 0.35 * rimEye);

       float2 pupil = eye + float2(0.048 * side, 0.016 + 0.082 * isMouse);
       float dp = length(pupil * float2(0.95, 1.025));
       float dark = cover(dp - 0.585, aa * 0.86);
       float edge = smoothstep(0.73, 1.02, radius);
       half3 iris = lerp(half3(0.55, 0.72, 0.08), half3(0.18, 0.35, 0.04), 0.50 + 0.44 * eye.y);
       iris = lerp(iris, half3(0.30, 0.56, 0.22) * (1.0 - 0.52 * eye.y), isPink);
       iris = lerp(iris, half3(0.66, 0.74, 0.20) * (1.0 - 0.28 * eye.y), isMouse);
       iris *= (1.0 - 0.55 * edge);
       half3 ink = lerp(half3(0.015, 0.008, 0.004), half3(0.004, 0.005, 0.004), smoothstep(-0.45, 0.0, pupil.y));
       half3 glass = lerp(iris, ink, dark);
       float2 hl = pupil - float2(-0.125 - side * 0.155, 0.36);
       glass = lerp(glass, half3(1.0, 1.0, 1.0), cover(length(hl) - 0.145, aa * 0.78) * (1.0 - 0.55 * isMouse));
       glass *= 1.0 - 0.38 * smoothstep(-0.24, 0.0, lid);
       lit = lerp(lit, glass, cover(aperture, aa));
      }
      if (abs(p.x) < 0.273 && p.y < 3.79) {
       float mx = p.x / 0.205;
       float arch = mx * mx;
       float my = p.y - 3.719 - 0.020 * arch;
       float mw = sqrt(max(0.0, 1.0 - arch));
       float upper = 0.015 * mw;
       float lower = -0.055 * mw;
       float lip = max((abs(mx) - 1.0) * 0.18, max(my - upper, lower - my));
       float crease = cover(lip, 0.018);
       lit *= 1.0 - half3(0.08, 0.27, 0.34) * crease;
       half3 mouth = lerp(half3(0.09, 0.014, 0.005), half3(0.38, 0.08, 0.015), cover(my - lower - 0.009, 0.012));
       float tongue = cover(my + 0.048 * arch + 0.022, 0.01);
       mouth = lerp(mouth, half3(0.92, 0.26, 0.16), 0.75 * tongue);
       lit = lerp(lit, mouth, cover(lip, 0.006));
      }
     }
    }

    half4 col = half4(lit, 1.0);
    UNITY_APPLY_FOG(i.fogCoord, col);
    return col;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
