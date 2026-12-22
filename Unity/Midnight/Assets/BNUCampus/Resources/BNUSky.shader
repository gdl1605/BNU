Shader "Campus/Sky" {
 Properties {
  _Zenith ("Zenith", Color) = (0.24, 0.50, 0.86, 1)
  _Horizon ("Horizon", Color) = (0.76, 0.87, 0.96, 1)
  _Ground ("Ground", Color) = (0.34, 0.36, 0.38, 1)
  _SunDir ("Sun Dir", Vector) = (0.4, 0.65, -0.5, 0)
  _SunCol ("Sun Color", Color) = (1, 0.95, 0.82, 1)
  _Night ("Night", Range(0,1)) = 0
 }
 SubShader {
  Tags { "Queue"="Background" "RenderType"="Background" "PreviewType"="Skybox" }
  Cull Off ZWrite Off
  Pass {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #include "UnityCG.cginc"
   #include "CampusMist.cginc"

   half4 _Zenith, _Horizon, _Ground, _SunCol;
   float4 _SunDir;
   half _Night;

   struct appdata { float4 vertex : POSITION; };
   struct v2f { float4 pos : SV_POSITION; float3 dir : TEXCOORD0; };

   v2f vert(appdata v) {
    v2f o;
    o.pos = UnityObjectToClipPos(v.vertex);
    o.dir = v.vertex.xyz;
    return o;
   }

   float hash21(float2 p) {
    p = frac(p * float2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return frac(p.x * p.y);
   }
   float noise(float2 p) {
    float2 i = floor(p), f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + float2(1, 0));
    float c = hash21(i + float2(0, 1)), d = hash21(i + float2(1, 1));
    return lerp(lerp(a, b, f.x), lerp(c, d, f.x), f.y);
   }
   float fbm(float2 p) {
    float s = 0.0, a = 0.5;
    for (int k = 0; k < 4; k++) { s += noise(p) * a; p = p * 2.03 + 17.1; a *= 0.5; }
    return s;
   }

   half4 frag(v2f i) : SV_Target {
    float3 d = normalize(i.dir);
    float h = saturate(d.y);
    half3 col = lerp(_Horizon.rgb, _Zenith.rgb, pow(h, 0.55));
    if (d.y < 0.0) col = lerp(_Horizon.rgb, _Ground.rgb, saturate(-d.y * 5.0));

    // Soft drifting sky clouds
    if (d.y > 0.02) {
     float2 cuv = d.xz / (d.y + 0.18) * 1.35 + float2(_Time.y * 0.004, _Time.y * 0.002);
     float n = fbm(cuv);
     float cloud = smoothstep(0.46, 0.78, n) * smoothstep(0.02, 0.22, d.y) * (1.0 - _Night * 0.72);
     half3 cloudCol = lerp(half3(1.0, 0.99, 0.96), _Horizon.rgb * 1.12, 0.35);
     cloudCol = lerp(cloudCol, half3(0.14, 0.19, 0.32), _Night);
     col = lerp(col, cloudCol, cloud * 0.55);
    }

    // Sun / moon glow
    float3 sunD = normalize(_SunDir.xyz);
    float sd = saturate(dot(d, sunD));
    col += _SunCol.rgb * (pow(sd, 12.0) * 0.22 + pow(sd, 160.0) * 0.85) * (1.0 - _Night * 0.6);

    col += half3(.72,.81,1.)*smoothstep(.99934,.99955,sd);
    // Crisp night starfield for Astronomy skill
    if (_Night > 0.05 && d.y > 0.06) {
     float2 suv = floor(d.xz / (d.y + 0.15) * 140.0);
     float st = hash21(suv);
     if (st > 0.994) {
      float twinkle = 0.65 + 0.35 * sin(_Time.y * 2.5 + st * 900.0);
      col += half3(0.85, 0.92, 1.0) * _Night * twinkle * smoothstep(0.06, 0.35, d.y);
     }
    }
    if (_CampusMist.z>0 && _WorldSpaceCameraPos.y<45.)
     col = lerp(col,CampusMistHorizon(),(1.-smoothstep(0.,.16,abs(d.y)))*(1.-smoothstep(10.,45.,_WorldSpaceCameraPos.y)));
    return half4(col, 1.0);
   }
   ENDCG
  }
 }
}
