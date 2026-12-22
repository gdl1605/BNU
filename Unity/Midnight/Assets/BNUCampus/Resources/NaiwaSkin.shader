// Ported verbatim facial expression, cream belly & satin lighting from gdl1605/BNU project/naiwa-bath (skin.js).
// Extended with GPU-driven attack & held-reload poses via per-renderer MaterialPropertyBlock (_Atk).
Shader "Campus/NaiwaSkin" {
 Properties {
  _CampusActor ("In world", Float) = 0
  _Kind ("Pet Kind (0=YellowFrog 1=PinkFrog 2=Dog 3=Mouse)", Float) = 0
  _Atk ("Attack/Reload Pose (x=mode 1:laugh 2:headbutt 3:flick, y=phase, z=strength, w=extra)", Vector) = (0,0,0,0)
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
   #include "CampusLamp.cginc"

   float _CampusActor;

   float _Kind;
   float4 _Atk;

   struct appdata {
    float4 vertex : POSITION;
    half3 normal : NORMAL;
    float4 tangent : TANGENT;
    half4 color : COLOR;
    float2 uv0 : TEXCOORD0;
    float2 uv1 : TEXCOORD1;
   };
   struct v2f {
    float4 pos : SV_POSITION;
    half3 n : TEXCOORD0;
    float3 world : TEXCOORD1;
    half3 c : COLOR;
    float4 rest : TEXCOORD2;
    UNITY_FOG_COORDS(3)
    SHADOW_COORDS(4)
   };

   float3 rotX(float3 v, float a) {
    float s, c; sincos(a, s, c);
    return float3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
   }
   float3 rotY(float3 v, float a) {
    float s, c; sincos(a, s, c);
    return float3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
   }
   float3 rotZ(float3 v, float a) {
    float s, c; sincos(a, s, c);
    return float3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
   }

   v2f vert(appdata a) {
    v2f o;
    float3 p = a.vertex.xyz;
    float3 nrm = a.normal;
    float slot = floor(a.color.a * 255.0 / 32.0 + 0.5);
    float mode = _Atk.x;
    float ph = _Atk.y;
    float str = saturate(_Atk.z);

    // Mode -1 receives sine, stride strength and cosine once per actor.
    // The imported mesh is continuous, so blend over the hips and keep the sole flat.
    if (mode < -0.5) {
     float dog = step(1.5,_Kind)*(1.0-step(2.5,_Kind));
     float mouse = step(2.5,_Kind);
     float side = smoothstep(-.08,.08,p.x)*2.0-1.0;
     float paw = side*lerp(1.0,smoothstep(-.18,.18,p.z)*2.0-1.0,dog);
     float swing = ph*paw;
     float lift = max(0.0,_Atk.w*paw);
     float leg = 1.0-smoothstep(.105,lerp(.40,.245,mouse),p.y);
     float tail = mouse*max(smoothstep(.365,.55,p.x),smoothstep(.16,.32,-p.z))
                  *(1.0-smoothstep(.23,.38,p.y));
     leg *= 1.0-tail;
     float reach = lerp(lerp(.213,.123,mouse),.241,dog);
     float body = smoothstep(.12,.50,p.y);
     float hand = a.tangent.w*(1.0-dog);
     float bounce = _Atk.w*_Atk.w;
     p.z += str*(reach*leg*swing - .185*hand*side*ph);
     p.y += str*(leg*lift*lift*lerp(.115,.085,mouse) + body*bounce*lerp(.046,.026,dog)
            + hand*.033*ph*ph + tail*.05*(_Atk.w+1.0));
     p.x -= body*str*_Atk.w*lerp(.045,.018,dog);
     p.z += tail*str*ph*.10;
     float roll = str*_Atk.w*body*lerp(.052,.021,dog);
     p.xy += float2(.7-p.y,p.x)*roll;
     nrm.xy += float2(-nrm.y,nrm.x)*roll;
     nrm.y += nrm.z*str*(.27*leg*swing-.24*hand*side*ph);
    }
    // Mode 1: 奶蛙/奶鼠 捧腹大笑 (exact Catmull-Clark subdivided belly-hug morph target in tangent.xyz + laugh rock)
    else if (mode > 0.5 && mode < 1.5 && str > 0.001) {
     float pulse = sin(ph);
     float rock = sin(ph * 0.45);
     // 1) True sculpted morph: both arms fold symmetrically across the front of the belly!
     p += a.tangent.xyz * str;
     // Subtle rapid hand-patting & tummy-clutching tremor on the hugged hands
     float armW = a.tangent.w * str;
     p.y += 0.024 * pulse * armW;
     p.z += 0.014 * pulse * armW;
     // 2) Round cream belly heaves outward rhythmically with laughter (excluding arms so hands never clip inside)
     float bellyW = smoothstep(0.06, 0.30, p.z) * smoothstep(0.46, 0.72, p.y) * smoothstep(1.18, 0.88, p.y) * smoothstep(0.40, 0.14, abs(p.x)) * (1.0 - a.tangent.w) * str;
     p.z += bellyW * (0.028 + 0.032 * pulse);
     p.x *= 1.0 + bellyW * (0.022 + 0.024 * pulse);
     // 3) Head tilts way back cackling (smooth neck blend so zero seam tear)
     float hw = smoothstep(1.15, 1.32, p.y) * str;
     if (hw > 0.001) {
      float headBack = (-0.34 - 0.14 * pulse) * hw;
      float3 hp = float3(0.0, 1.22, 0.0);
      p = hp + rotX(p - hp, headBack);
      nrm = rotX(nrm, headBack);
     }
     // 4) Upper body leans back & shudders side-to-side while feet stay grounded (carrying both hugged arms cleanly)
     float uw = smoothstep(0.32, 0.54, p.y) * str;
     if (uw > 0.001) {
      float leanBack = (-0.22 - 0.12 * sin(ph * 0.5 + 0.6)) * uw;
      float swayZ = 0.15 * rock * uw;
      float3 hip = float3(0.0, 0.42, 0.0);
      float3 rel = p - hip;
      rel = rotX(rel, leanBack);
      rel = rotZ(rel, swayZ);
      p = hip + rel;
      p.y += 0.036 * abs(pulse) * uw;
      nrm = rotZ(rotX(nrm, leanBack), swayZ);
     }
    }
    // Mode 2: 奶狗 用头冲撞 (wind-up crouch + head lower -> explosive forward ram -> bonk squash & recoil)
    else if (mode > 1.5 && mode < 2.5 && str > 0.001) {
     float u = frac(ph);
     float zOff = 0.0, headPitch = 0.0, crouch = 0.0, sqZ = 1.0, bodyPitch = 0.0;
     if (u < 0.32) {
      float k = sin((u / 0.32) * 1.5707963);
      zOff = -0.28 * k;
      headPitch = 0.48 * k;
      bodyPitch = 0.12 * k;
      crouch = -0.10 * k;
      sqZ = 1.0 - 0.08 * k;
     } else if (u < 0.62) {
      float k = (u - 0.32) / 0.30;
      float lunge = sin(k * 1.5707963);
      zOff = lerp(-0.28, 0.72, lunge);
      headPitch = lerp(0.48, 0.66, lunge);
      bodyPitch = lerp(0.12, 0.22, lunge);
      crouch = -0.08 * (1.0 - lunge);
      sqZ = 1.0 + 0.14 * sin(k * 3.1415926) - 0.18 * smoothstep(0.76, 1.0, k);
     } else {
      float k = (u - 0.62) / 0.38;
      float ease = (1.0 - k) * (1.0 - k);
      zOff = 0.72 * ease;
      headPitch = lerp(-0.22, 0.0, k) * sin((1.0 - k) * 3.1415926);
      bodyPitch = 0.10 * ease;
      sqZ = 1.0 - 0.15 * exp(-k * 5.5) * cos(k * 13.0);
     }
     // Head lowers to ram with forehead (smooth neck blend along +Z)
     float hw = smoothstep(0.24, 0.44, p.z) * str;
     if (hw > 0.001) {
      float3 np = float3(0.0, 0.90, 0.34);
      p = np + rotX(p - np, headPitch * hw);
      nrm = rotX(nrm, headPitch * hw);
      // Sweep ears slightly back during forward rush
      float earW = smoothstep(1.18, 1.44, p.y) * saturate(zOff) * str;
      p.z -= 0.10 * earW;
     }
     // Body pitch, crouch & stretch/squash on impact
     float bw = smoothstep(0.18, 0.42, p.y) * str;
     if (bw > 0.001) {
      float3 bp = float3(0.0, 0.45, 0.0);
      p = bp + rotX(p - bp, bodyPitch * bw);
      nrm = rotX(nrm, bodyPitch * bw);
     }
     float invSq = 1.0 / sqrt(max(0.72, lerp(1.0, sqZ, str)));
     p.x *= invSq;
     p.y *= (1.0 + crouch * str) * invSq;
     p.z = (p.z - 0.05) * lerp(1.0, sqZ, str) + 0.05 + zOff * str;
    }
    // Mode 3: 被弹脑袋瓜 (head bonk wobble & crown squash during frog critter-gun reload)
    else if (mode > 2.5 && mode < 3.5 && str > 0.001) {
     float hw = smoothstep(1.12, 1.38, p.y);
     float angX = ph * 0.58;
     float angZ = _Atk.w * 0.24;
     float3 np = float3(0.0, 1.22, 0.0);
     float3 rel = p - np;
     rel.y *= 1.0 - 0.12 * str * hw;
     rel.x *= 1.0 + 0.08 * str * hw;
     rel = rotZ(rotX(rel, angX * hw), angZ * hw);
     p = np + rel;
     nrm = rotZ(rotX(nrm, angX * hw), angZ * hw);
    }
    // Mode 4: 奶鼠换弹 — 像拉皮筋一样长拉尾巴并弹性回弹 (_Atk.y) + 转身朝玩家叫两声张嘴/竖耳 (_Atk.z)
    else if (mode > 3.5 && mode < 4.5) {
     float yank = _Atk.y;
     if (abs(yank) > 0.001 && p.y < 0.35 && p.z < -0.17) {
      float tw = smoothstep(-0.18, -0.35, p.z) * smoothstep(0.35, 0.24, p.y);
      p.z -= 1.05 * yank * tw;
      p.x += 0.68 * yank * tw;
      p.y = lerp(p.y, 0.17, saturate(yank) * 0.36 * tw);
     }
     float sq = saturate(_Atk.z);
     if (sq > 0.001) {
      // Head tilts slightly upward calling out "吱！吱！"
      float hw = smoothstep(1.02, 1.28, p.y) * sq;
      if (hw > 0.001) {
       float3 hp = float3(0.0, 1.12, 0.0);
       p = hp + rotX(p - hp, -0.20 * hw);
       nrm = rotX(nrm, -0.20 * hw);
      }
      // Both big ears perk & bounce expressively on each squeak
      if (p.y > 1.14 && abs(p.x) > 0.12) {
       float side = p.x >= 0.0 ? 1.0 : -1.0;
       float3 er = float3(side * 0.22, 1.36, -0.05);
       float3 rel = rotZ(rotX(p - er, -0.22 * sq), -side * 0.24 * sq);
       p = er + rel;
       nrm = rotZ(rotX(nrm, -0.22 * sq), -side * 0.24 * sq);
      }
     }
    }
    // Mode 5: 奶狗换弹挤压后回过头来叫两声 — 颈部自然回望 (_Atk.y 弧度) + 张下颌仰头抖耳叫两声 (_Atk.z)
    else if (mode > 4.5) {
     float lookAng = _Atk.y;
     float bark = saturate(_Atk.z);
     float nw = smoothstep(0.02, 0.18, p.z) * smoothstep(0.68, 0.90, p.y);
     if (nw > 0.001) {
      // Lower jaw & lower teeth drop cleanly open on each bark ("汪！汪！")
      if (bark > 0.001) {
       float jawW = smoothstep(1.02, 0.93, p.y) * smoothstep(0.42, 0.58, p.z) * bark;
       p.y -= 0.090 * jawW;
       p.z -= 0.018 * jawW;
       // Floppy ears perk & bounce slightly on each bark
       float earW = smoothstep(1.14, 1.32, p.y) * bark;
       p.y += 0.050 * earW;
      }
      float3 np = float3(0.04, 0.88, 0.16);
      float3 rel = p - np;
      rel = rotX(rel, -0.18 * bark * nw);
      rel = rotY(rel, lookAng * nw);
      p = np + rel;
      nrm = rotY(rotX(nrm, -0.18 * bark * nw), lookAng * nw);
     }
    }

    float4 w = mul(unity_ObjectToWorld, float4(p, 1.0));
    o.pos = UnityObjectToClipPos(float4(p, 1.0));
    o.n = UnityObjectToWorldNormal(nrm);
    o.world = w.xyz;
    TRANSFER_SHADOW(o)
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
    half3 v = normalize(_WorldSpaceCameraPos-i.world);
    half3 albedo = i.c;
    float4 vRest = i.rest;
    float isPink = step(0.5, _Kind) * step(_Kind, 1.5);
    float isMouse = step(2.5, _Kind);
    float laugh = (abs(_Atk.x - 1.0) < 0.25) ? saturate(_Atk.z) : 0.0;
    float call = (abs(_Atk.x - 4.0) < 0.25) ? saturate(_Atk.z) : 0.0;
    float wince = (abs(_Atk.x - 3.0) < 0.25) ? saturate(_Atk.z * 1.4) : (abs(_Atk.x - 4.0) < 0.25) ? saturate((_Atk.y - 0.18) * 1.4) : 0.0;
    float squint = max(laugh, wince);

    // Cream belly for Yellow Frog and Pink Frog
    if (vRest.w > -10.0 && isMouse < 0.5) {
     float h = vRest.y - 2.15 - 0.055 * isPink;
     float bx = vRest.x / (0.944 - 0.053 * isPink);
     h *= 1.0 + 0.20 * isPink;
     float belly = bx * bx + (h > 0.0 ? pow(h, 1.72) : pow(-h / 0.65, 2.25));
     float cream = cover(belly - 1.0, 0.09) * smoothstep(0.065, 0.32, vRest.z) * (1.0 - smoothstep(0.12, 0.62, vRest.w));
     albedo = lerp(albedo, half3(1.0, 0.88, 0.74) * max(albedo.r, 0.72), cream);
    }

    // Keep the preview, dropped items and held weapons on the original lighting.
    half3 l = normalize(half3(0.55, 0.85, 0.38) + v * 0.65);
    half d = dot(n, l);
    half3 light = lerp(half3(0.66, 0.68, 0.82), half3(1.12, 1.04, 0.96), smoothstep(-0.20, 0.28, d)) * (0.92 + 0.14 * max(d, 0.0));
    half rim = pow(1.0 - saturate(dot(n, v)), 2.8) * saturate(n.y * 0.45 + 0.55);
    half spec = pow(saturate(dot(n, normalize(l + v))), 18.0) * 0.06;
    float studio = step(400.0, _WorldSpaceCameraPos.y);
    half3 lit = _CampusActor>.5 ? albedo :
        albedo * light * lerp(0.76, 1.0, studio) + half3(0.95, 0.72, 0.48) * rim * 0.32 + spec;

    // Verbatim naiwa-bath eyes, green/gold iris, catchlight & smile + dynamic laugh/wince expressions
    if (vRest.w > -10.0) {
     float3 p = vRest.xyz;
     if (isMouse > 0.5) {
      p.y = 3.947 + (p.y - 3.017) * 0.678;
      p.x *= 0.711;
     }
     if (p.z >= 0.14 && p.y >= 3.32 && p.y <= 4.18) {
      float side = p.x >= 0.0 ? 1.0 : -1.0;
      float u = (abs(p.x) - 0.295) / 0.112;
      float2 eye = float2(side * u, (p.y - 3.947) / 0.125 + 0.285 * u);
      float radius = length(eye);
      float aa = 0.042;
      if (radius < 1.48) {
       // Normal eye slit vs ecstatic ^_^ laughing arc or >_< wince
       float laughArc = eye.y + 0.48 * eye.x * eye.x - 0.16;
       float slit = lerp(eye.y - 0.12 * eye.x * eye.x + 0.08, laughArc, squint);
       float lid = max(slit - lerp(1.10, 0.18, squint), -slit - lerp(0.94, 0.18, squint));
       float aperture = max(radius - 1.0, lid);
       float rimEye = cover(abs(aperture) - 0.045, aa) * cover(radius - 1.05, aa);
       lit = lerp(lit, half3(0.204, 0.074, 0.012), lerp(0.35, 0.85, squint) * rimEye);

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
       glass = lerp(glass, half3(0.12, 0.04, 0.01), squint * 0.92);
       lit = lerp(lit, glass, cover(aperture, aa));
      }
      if (call > 0.02 && laugh < 0.01) {
       // Cute round-oval "O" squeaking mouth for Mouse (zero upturned cheek corners!)
       if (abs(p.x) < 0.24 && p.y < 3.80 && p.y > 3.50) {
        float rx = lerp(0.185, 0.118, call);
        float ry = lerp(0.026, 0.088, call);
        float cy = lerp(3.706, 3.676, call);
        float2 q = float2(p.x / rx, (p.y - cy) / ry);
        float dOval = length(q) - 1.0;
        float crease = cover(dOval, 0.14);
        lit *= 1.0 - half3(0.08, 0.24, 0.30) * crease * 0.60;
        half3 mouth = lerp(half3(0.11, 0.018, 0.010), half3(0.45, 0.10, 0.032), smoothstep(0.20, -0.85, q.y));
        float tongue = cover(length(float2(q.x * 1.20, (q.y + 0.52) * 1.45)) - 0.62, 0.14);
        mouth = lerp(mouth, half3(0.95, 0.34, 0.28), 0.82 * tongue);
        lit = lerp(lit, mouth, cover(dOval, 0.06));
       }
      } else {
       float mLim = lerp(0.273, 0.365, laugh);
       if (abs(p.x) < mLim && p.y < lerp(3.79, 3.84, laugh)) {
        float jaw = 0.5 + 0.5 * sin(_Atk.y);
        float mx = p.x / lerp(0.205, 0.305, laugh);
        float arch = mx * mx;
        float my = p.y - lerp(3.719, 3.745, laugh) - lerp(0.020, 0.045, laugh) * arch;
        float mw = sqrt(max(0.0, 1.0 - arch));
        float upper = lerp(0.015, 0.048, laugh) * mw;
        float lower = lerp(-0.055, -0.235 - 0.055 * jaw, laugh) * mw;
        float lip = max((abs(mx) - 1.0) * 0.18, max(my - upper, lower - my));
        float crease = cover(lip, 0.018);
        lit *= 1.0 - half3(0.08, 0.27, 0.34) * crease;
        half3 mouth = lerp(half3(0.09, 0.014, 0.005), half3(0.42, 0.08, 0.018), cover(my - lower - 0.012, 0.016));
        float tongueY = lerp(0.022, 0.115 + 0.028 * jaw, laugh);
        float tongue = cover(my + 0.048 * arch + tongueY, lerp(0.01, 0.022, laugh));
        mouth = lerp(mouth, half3(0.94, 0.28, 0.22), 0.80 * tongue);
        lit = lerp(lit, mouth, cover(lip, 0.006));
       }
      }
     }
    }

    // Shade the completed face too, including the belly, teeth and eye reflections.
    if(_CampusActor>.5){
     #ifndef UNITY_COLORSPACE_GAMMA
     lit=GammaToLinearSpace(lit);
     #endif
     lit=CampusActorLight(lit,i.world,n,v,SHADOW_ATTENUATION(i));
    }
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
