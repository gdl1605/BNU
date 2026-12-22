Shader "Campus/Exteriors" {
 Properties {
  _StoneTex ("Stone Detail", 2D) = "gray" {}
  _TurfTex ("Turf Detail", 2D) = "gray" {}
  _GravelTex ("Gravel Detail", 2D) = "gray" {}
  _SkyZenith ("Sky Zenith", Color) = (0.18, 0.42, 0.80, 1)
  _SkyHorizon ("Sky Horizon", Color) = (0.72, 0.84, 0.95, 1)
  _GroundBounce ("Ground Bounce", Color) = (0.28, 0.25, 0.22, 1)
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma target 3.0
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
   #include "UnityCG.cginc"
   #include "CampusMist.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"
   #include "CampusLamp.cginc"

   sampler2D _StoneTex;
   sampler2D _TurfTex;
   sampler2D _GravelTex;
   half4 _SkyZenith;
   half4 _SkyHorizon;
   half4 _GroundBounce;
   half _Late;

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
     // Tags 100 and 116 hold data, not sRGB.
     half tag = v.color.a * 255.0h;
     if (abs(tag-100)>.5h && abs(tag-116)>.5h) o.color.rgb = GammaToLinearSpace(o.color.rgb);
    #endif
    UNITY_TRANSFER_FOG(o, o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }

   half3 ACESFilm(half3 x) {
    return saturate((x * (2.51h * x + 0.03h)) / (x * (2.43h * x + 0.59h) + 0.14h));
   }

   half D_GGX_Approx(half ndoth, half rough) {
    half a = max(rough * rough, 0.008h);
    half a2 = a * a;
    half d = ndoth * ndoth * (a2 - 1.0h) + 1.0h;
    return a2 / (3.14159h * d * d + 0.0001h);
   }

   half4 frag(Data i) : SV_Target {
    half3 n = normalize(i.norm);
    float3 viewVec = _WorldSpaceCameraPos - i.worldPos;
    float camDist = length(viewVec);
    half3 V = (half3)(viewVec / max(camDist, 0.001));
    if (dot(n, V) < 0) n = -n;

    half3 L = normalize(_WorldSpaceLightPos0.xyz);
    half shadow = SHADOW_ATTENUATION(i);
    half tag = i.color.a * 255.0h;
    half3 albedo = i.color.rgb;

    // Sample world-space ground textures unconditionally for sharp 8x aniso mipmaps
    float2 stoneUV = i.worldPos.xz * 0.45;
    float2 turfUV = i.worldPos.xz * 0.30;
    float2 gravelUV = i.worldPos.xz * 0.45;
    half3 stoneDet = tex2D(_StoneTex, stoneUV).rgb;
    half3 turfDet = tex2D(_TurfTex, turfUV).rgb;
    half3 gravelDet = tex2D(_GravelTex, gravelUV).rgb;

    half distFade = saturate(1.0h - (half)((camDist - 45.0) / 110.0));
    half bumpFade = saturate(1.0h - (half)((camDist - 8.0) / 38.0));

    // Micro-bump height perturbation for horizontal paved/grass/gravel ground
    half groundSpecBoost = 0.0h;
    if (tag >= 124.0h && tag < 225.0h && distFade > 0.01h) {
     half3 detail;
     float2 bumpUV;
     half bumpScale;
     if (tag < 159.0h) { detail = stoneDet; bumpUV = stoneUV; bumpScale = 0.24h; groundSpecBoost = 0.14h; }
     else if (tag < 193.0h) { detail = turfDet; bumpUV = turfUV; bumpScale = 0.34h; groundSpecBoost = 0.03h; }
     else { detail = gravelDet; bumpUV = gravelUV; bumpScale = 0.28h; groundSpecBoost = 0.08h; }

     half3 modDetail = clamp(detail * 3.6h, 0.30h, 1.75h);
     albedo *= lerp(half3(1, 1, 1), modDetail, 0.76h * distFade);

     if (bumpFade > 0.02h && n.y > 0.5h) {
      half h0 = dot(detail, half3(0.33h, 0.50h, 0.17h));
      half hx, hz;
      if (tag < 159.0h) {
       hx = dot(tex2D(_StoneTex, bumpUV + float2(0.008, 0)).rgb, half3(0.33h, 0.50h, 0.17h));
       hz = dot(tex2D(_StoneTex, bumpUV + float2(0, 0.008)).rgb, half3(0.33h, 0.50h, 0.17h));
      } else if (tag < 193.0h) {
       hx = dot(tex2D(_TurfTex, bumpUV + float2(0.010, 0)).rgb, half3(0.33h, 0.50h, 0.17h));
       hz = dot(tex2D(_TurfTex, bumpUV + float2(0, 0.010)).rgb, half3(0.33h, 0.50h, 0.17h));
      } else {
       hx = dot(tex2D(_GravelTex, bumpUV + float2(0.008, 0)).rgb, half3(0.33h, 0.50h, 0.17h));
       hz = dot(tex2D(_GravelTex, bumpUV + float2(0, 0.008)).rgb, half3(0.33h, 0.50h, 0.17h));
      }
      n = normalize(n + half3((h0 - hx) * bumpScale * bumpFade, 0, (h0 - hz) * bumpScale * bumpFade));
     }
    }

    // Only the near-horizontal campus paving gets joints. Use world metres so mesh
    // boundaries and the streamed WebGL chunks agree. Filter before the grid aliases.
    float2 dx=ddx(i.worldPos.xz), dz=ddy(i.worldPos.xz);
    float2 footprint=abs(dx)+abs(dz);
    half3 finish = half3(1,1,1);
    bool low = i.worldPos.y < .07 && i.worldPos.y > -.04 && n.y > .8h;
    bool stone = abs(tag-140.0h)<.5h;
    bool yellowEdge = stone && i.color.r > i.color.g*1.42h && i.color.b < i.color.g*.53h;
    if (stone && low && !yellowEdge && camDist < 48.0) {
      // Small permeable pavers on raised walks, larger granite flags in the forecourt.
      bool walk = i.worldPos.y>.028;
      bool dorm = i.worldPos.x < -215;
      float2 size = walk ? float2(.30,.16) : float2(.8,.53);
      float2 tile = i.worldPos.xz / size;
      tile.x += walk ? frac(floor(tile.y)*.5) : 0;
      float2 cell = floor(tile);
      float2 edge = (.5-abs(frac(tile)-.5))*size;
      float2 aa = max(footprint*.55,.0007);
      float2 joint = 1-smoothstep(.004-aa,.004+aa,edge);
      float2 fade = saturate(1-footprint*3/size);
      half groove = max(joint.x*fade.x,joint.y*fade.y);
      float2 h = frac(cell*float2(.1031,.11369));
      h += dot(h,h.yx+19.19);
      half variation = frac((h.x+h.y)*h.y);
      half valueShift = (variation-.5h)*.21h;
      half3 tint = walk && dorm && variation>.65h ? half3(1.14h,.82h,.74h) : half3(1,1,1);
      finish = lerp(half3(1,1,1),tint*(1+valueShift),min(fade.x,fade.y))*(1-.52h*groove);
    }

    float2 ground = i.worldPos.xz;
    if (stone && low && !yellowEdge && abs(ground.x)<56 && ground.y>-39 && ground.y<83) {
      // Warm granite forecourt. Follow the inlaid rings on the existing 11.55 m disc.
      half blend = saturate(min(56-abs(ground.x), min(ground.y+39,83-ground.y))*.24);
      half3 granite = half3(1.55h,1.36h,1.13h);
      float radius = length(ground);
      if (radius<11.55) {
        float band = min(abs(radius-10.22)-.14,abs(radius-11.11)-.11);
        band = min(band,abs(radius-6.18)-.085);
        float aa = max(.003,length(footprint)*.48);
        half inlay = (1-smoothstep(-aa,aa,band))*saturate(.42/aa);
        granite *= lerp(half3(1,1,1),half3(.66h,.66h,.70h),inlay);
      }
      finish *= lerp(half3(1,1,1),granite,blend);
    }
    // Retain the modelled seasonal flower bed and its golden border under moonlight.
    if (abs(tag-18)<.5 && abs(ground.x)<7.6 && abs(ground.y-64)<7.6 && i.worldPos.y<.45)
      finish *= half3(1.91h,1.03h,.94h);

    half ndotl = saturate(dot(n, L));
    half ndotv = max(saturate(dot(n, V)), 0.001h);
    half3 H = normalize(L + V);
    half ndoth = saturate(dot(n, H));
    half vdoth = saturate(dot(V, H));

    // Architectural ambient occlusion: ground-contact crevice + dark downward overhangs/ceilings
    half wallMask = 1.0h - saturate(abs(n.y) * 2.2h);
    half groundAO = lerp(1.0h, 0.68h + 0.32h * saturate((half)(i.worldPos.y * 1.4)), wallMask);
    half overhangAO = lerp(1.0h, 0.52h, saturate(-n.y * 1.5h));
    half ao = groundAO * overhangAO;

    // Physically balanced sky-dome irradiance (rich cool sky on top/shadow vs warm ground bounce below)
    half upT = saturate(n.y * 0.5h + 0.5h);
    half3 skyFill = lerp(_SkyHorizon.rgb * 0.68h, _SkyZenith.rgb * 0.95h, saturate(n.y * 0.85h + 0.15h));
    half3 indirect = lerp(_GroundBounce.rgb * 0.55h, skyFill, upT) * 0.34h * ao;

    // Direct sun radiance with realistic warm-sun / cool-shadow contrast
    half3 directLight = _LightColor0.rgb * (ndotl * shadow);

    half3 lit;
    if (tag >= 248.0h) {
     // Real GitHub campus streetlamp diffusers & shades glowing warmly at night
     lit = albedo * 0.45h + half3(1.95h, 1.24h, 0.52h);
    } else if (tag >= 225.0h) {
     // Botanical foliage: directional sunlight + warm leaf subsurface transmission + shaded inner core
     half wrap = saturate((dot(n, L) + 0.25h) / 1.25h) * (0.18h + 0.82h * shadow);
     half backTrans = pow(saturate(dot(V, -L)), 3.0h) * (0.25h + 0.75h * shadow) * 0.34h;
     half leafRim = pow(1.0h - ndotv, 3.0h) * 0.08h;
     lit = albedo * (indirect * 1.15h + _LightColor0.rgb * (wrap * 0.92h + backTrans)) + _SkyHorizon.rgb * leafRim * ao;
     // Thin petals transmit a little of the ambient skylight even in deep shade.
     if (abs(tag-244.0h)<.5h) lit += albedo * (_SkyHorizon.rgb*.32h + half3(.034h,.021h,.012h));
    } else if (tag >= 64.0h && tag < 124.0h) {
     // Architectural glass & bronze/metallic trim
     bool isGlass = tag >= 88.0h;
     half rough = isGlass ? 0.11h : 0.26h;
     half3 R = reflect(-V, n);
     half envUp = saturate(R.y * 1.6h + 0.15h);
     half3 envSky = lerp(_GroundBounce.rgb * 0.62h, lerp(_SkyHorizon.rgb * 0.95h, _SkyZenith.rgb * 1.10h, saturate(R.y)), envUp);
     half fres = pow(1.0h - ndotv, 5.0h);
     half spec = D_GGX_Approx(ndoth, rough) * 0.22h * ndotl * shadow;

     if (isGlass) {
      bool pane = abs(tag-100.0h)<.5h || abs(tag-116.0h)<.5h;
      half3 glassTint = pane ? half3(.046h,.088h,.124h) : albedo * 0.42h;
      half reflStrength = lerp(0.24h, 0.84h, fres);
      lit = lerp(glassTint * (indirect + directLight * 0.65h), envSky, reflStrength) + _LightColor0.rgb * spec * 1.2h;
      if (pane) {
       half2 uv = i.color.rg;
       float seed = floor(i.color.b*255.0+.5)/255.0;
       bool dorm = tag>110;
       half on = smoothstep(.01h,.075h,seed-(dorm ? .43h+.14h*_Late : .58h+.24h*_Late));
       half tint = frac(seed*16.37);
       half3 lamp = dorm ? lerp(half3(1,.49,.22),half3(1,.79,.55),tint)
                         : lerp(half3(1,.70,.40),half3(.83,.91,1),tint);
       // A recessed reveal, curtains drawn from either side and a brighter upper third.
       half2 edge = min(uv,1-uv);
       half inset = smoothstep(.0h,.085h,min(edge.x,edge.y));
       half side = tint<.5h ? uv.x : 1-uv.x;
       half curtain = smoothstep(.0h,.065h,side-.38h*frac(seed*31));
       half interior = (.27h+.73h*uv.y)*(.48h+.52h*inset)*(.39h+.61h*curtain);
       half energy = lerp(.12h,.54h,frac(seed*7.0h)) * (dorm ? .96h : .74h);
       // The front hall is a single glazed lobby behind a recessed curtain wall.
       if (abs(i.worldPos.x)<8.7 && abs(i.worldPos.z-135.8)<2.5 && i.worldPos.y<22) {
        on = i.worldPos.y<3.5 ? .94h : .18h;
        lamp = half3(1,.73,.43);
        energy = .32h;
       }
       lit += lamp*on*energy*interior*(1-.55h*fres);
      }
     } else {
      // Metallic / bronze finish (e.g. Muduo bell, window mullions)
      half3 f0 = lerp(half3(0.06h, 0.06h, 0.06h), albedo, 0.72h);
      half3 fresCol = f0 + (1.0h - f0) * fres;
      lit = albedo * 0.55h * (indirect + directLight) + envSky * fresCol * 0.48h + _LightColor0.rgb * fresCol * spec;
     }
    } else {
     // Architectural concrete, brick, stone, turf, gravel (GGX micro-specular)
     half smooth = (tag < 64.0h) ? saturate(tag / 55.0h) : groundSpecBoost;
     half rough = clamp(0.92h - smooth * 0.52h, 0.34h, 0.94h);
     half fres = 0.03h + 0.14h * pow(1.0h - vdoth, 5.0h);
     half spec = D_GGX_Approx(ndoth, rough) * fres * 0.25h * ndotl * shadow * (0.25h + smooth * 0.9h);
     lit = albedo * (indirect + directLight * 0.96h) + _LightColor0.rgb * spec;
    }

    // A small sky bounce keeps brickwork readable beyond the pools of light.
    if (tag<64) lit += wallMask * ao * (albedo*half3(.024,.029,.042)+half3(.003,.004,.008));
    // Subtle moonlit surface readability across campus plazas and roads (no fake mid-road lamp pools).
    half surface=saturate(abs(n.y)*2.-.65)*saturate(1.-abs(i.worldPos.y)*.48);
    half grain=dot(gravelDet,half3(.3,.6,.1));
    bool turf = tag>=159 && tag<193;
    if (turf) {
      // Break up repetition across the broad lawns and keep the margins in shade.
      half fieldSample = tex2Dgrad(_TurfTex, i.worldPos.xz*.067 + float2(.18,.43),dx*.067,dz*.067).g;
      half margin = saturate(i.color.g*3.6h+.12h);
      // Patchy moisture on mown grass. Sample the existing turf at a second,
      // rotated scale to avoid a repeated square motif on the central lawn.
      float2 axis = float2(.023,.017);
      float2 ortho = float2(-axis.y,axis.x);
      half patchG = tex2Dgrad(_TurfTex, float2(dot(ground,axis),dot(ground,ortho)),
        float2(dot(dx,axis),dot(dx,ortho)),float2(dot(dz,axis),dot(dz,ortho))).g;
      half dry = smoothstep(.20h,.46h,patchG*.73h+fieldSample*.27h);
      half3 field = lerp(half3(.90h,.86h,.80h),half3(1.36h,1.10h,.83h),dry);
      field *= .81h+saturate(fieldSample*.93h);
      float apron = min(21.7-abs(ground.x),min(ground.y-49,80.5-ground.y));
      if (apron>=0)
        field *= lerp(half3(.71h,.63h,.62h),half3(1,1,1),smoothstep(.0,1.36,apron));
      lit = (lit*half3(.82h,.75h,.73h)+half3(.014,.036,.020)*(.45h+turfDet.g*2.4h+grain*.55h))*field*margin;
    } else if (tag<225) {
      lit += half3(.029,.040,.062)*surface*(.82+grain);
    }
    if (abs(tag-145.0h)<.5h) finish *= half3(1.52h,1.40h,1.25h);
    if (yellowEdge) {
      // Ochre curb paint remains visible on the narrow vertical face at night.
      lit += half3(.091,.042,.009)*(.7+grain);
    } else if (low && abs(tag-208.0h)<.5h) {
      if (i.color.r > .52h) {
        lit += half3(.078,.088,.097)*(.74+grain);
      } else if (i.worldPos.y<-.01 && i.color.r<.15h) {
        half aggregate = tex2Dgrad(_GravelTex, i.worldPos.xz*1.92,dx*1.92,dz*1.92).g;
        finish = (.49h+aggregate*.79h+stoneDet.r*.38h)*half3(.97h,.96h,.96h);
      }
    }
    // Nearby paving, steps and lamp posts share the same spill as the pedestrians.
    if (tag < 248.0h && i.worldPos.y < 4.2 && camDist < 110.0h) {
      half fade = saturate((110.0h-camDist)*.025h);
      lit += CampusLamp(i.worldPos,n) * (albedo*.72h+.055h) * fade;
    }
    lit *= finish;
    // Subtle sun-tinted aerial perspective haze at far distances
    half haze = saturate(1.0h - exp(-camDist * 0.0014h));
    half sunScatter = pow(saturate(dot(-V, L)), 6.0h) * 0.22h;
    half3 hazeCol = _SkyHorizon.rgb * 0.85h + _LightColor0.rgb * sunScatter;
    lit = lerp(lit, hazeCol, haze * 0.42h);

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
