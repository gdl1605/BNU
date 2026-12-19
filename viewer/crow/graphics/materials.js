import * as T from 'three'
import { surface } from './surface.js'

// Keep one opaque draw per campus tile. Surface classes and metallic factors
// travel with the vertices; projections use metres in the campus coordinate system.
const variables = `
varying vec3 site;
varying vec2 st;
flat varying vec3 kind;
`
const functions = `
uniform sampler2D turfMap,flagMap,veinsMap,roots,weatherMap;
uniform sampler2D stoneBase,stoneRelief,townBase,townRelief,hallAO,repairMap;
uniform samplerCube courtyard,previousProbe;
uniform vec3 captureSite;
uniform float probeMix,shadowEnd;
uniform bool captured;
${Object.entries(surface)
  .map(([k, v]) => 'const int S_' + k + '=' + v + ';')
  .join('\n')}

float randCell(vec2 q) {
  vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float field(vec2 q){
  return texture2D(weatherMap,(q+.5)/128.).r;
}
float joints(vec2 q,vec2 width) {
  vec2 pixel=max(fwidth(q),vec2(.0001));
  vec2 edge=.5-abs(fract(q)-.5);
  vec2 coverage=1.-smoothstep(width-pixel*.5,width+pixel*.5,edge);
  coverage*=min(vec2(1.),width*2./pixel);
  return max(coverage.x,coverage.y);
}

// These are the same six elevations, roof, ground and doorway projections
// used by art/occlusion.py. The atlas stores linear diffuse sky visibility.
vec2 buildingLight(vec3 p,vec3 axis){
  float north=-p.z;
  if (abs(p.x)>70. || north<77. || north>163. || p.y>42.) return vec2(1.);
  vec2 uv=vec2(-1.);
  float minValue=.3;
  if(p.y<.08 && axis.y>.75) {
    uv=vec2(8.,1340.)+vec2(p.x+70.,north-77.)*8.;
  }else if(p.y>32.6 && north>88. && north<154. && abs(p.x)<52.){
    uv=vec2(8.,662.)+vec2(p.x+52.,north-88.)*10.;
    minValue=.43;
  }else if (p.y<30.42 && north>91. && north<151.4 && abs(p.x)<45.8) {
    float second=step(p.x,0.);
    if(abs(p.x)>6.6 && abs(p.x)<7.5 && north>=127.8 && north<135.9 && axis.x>.62 && p.y<22.1){
      uv=vec2(1200.+second*215.,1460.)+vec2(north-127.75,p.y)*20.;
    }else if (abs(p.x)>43.85 && axis.x>.6 && north>94.) {
      uv=vec2(944.,8.+second*324.)+vec2(north-94.,p.y)*10.;
    }else if (abs(abs(p.x)-31.35)<.83 && north>96. && north<128. && axis.x>.55) {
      uv=vec2(1536.,8.+second*324.)+vec2(north-96.,p.y)*10.;
    }else if ((north>126.5 && north<136. && abs(p.x)<31.95) ||
         (north>148.) || (north<97. && abs(p.x)>31.)){
      uv=vec2(8.,north>148.?332.:8.)+vec2(p.x+46.,p.y)*10.;
    }
  }
  if(uv.x<0.)return vec2(1.);
  vec3 light=texture2D(hallAO,uv/2048.).rgb;
  float local=mix(minValue,1.,pow(max(light.r,.001),1.55));
  return vec2(local*mix(.69,1.,light.b),light.g);
}

// Wrapped atlas pages, each with a 16 pixel gutter. Explicit gradients keep
// the mip choice continuous at UV repeats even at low flight height.
void town(vec2 q,vec2 offset,out vec3 albedo,out vec3 relief){
  vec2 uv=(fract(q)*992.+16.)/2048.+offset*.5;
  vec2 dx=dFdx(q)*.484375,dy=dFdy(q)*.484375;
  float scale=max(1.,max(length(dx),length(dy))*32.);
  albedo=textureGrad(townBase,uv,dx/scale,dy/scale).rgb;
  relief=textureGrad(townRelief,uv,dx/scale,dy/scale).rgb;
}
vec3 detailNormal(vec3 n,vec3 a,vec3 nr,float strength){
  vec2 xy=(nr.xy*2.-1.)*strength;
  vec3 mark=a.y>.7 ? vec3(xy.x,0.,xy.y) : a.x>a.z?vec3(0.,xy.y,xy.x):vec3(xy,0.);
  return mat3(viewMatrix)*normalize(n+mark-n*dot(n,mark));
}
`
const finish = `
  int type=int(kind.x);
  vec3 faceW=normalize(transpose(mat3(viewMatrix))*normal);
  vec3 a=abs(faceW);
  vec2 plane=a.y>.7?site.xz:vec2(a.x>a.z?site.z:site.x,site.y);
  vec3 base=diffuseColor.rgb;
  float dist=length(vViewPosition);
  float nearFade=1.-smoothstep(30.,100.,dist);
  vec2 reception=buildingLight(site,a);
  float ao=reception.x;
  float bevel=0.;
  vec3 grain,nr;
  if(type==S_flag)base*=texture2D(flagMap,st).rgb;
  else if(type==S_leaf)base*=.68+.64*texture2D(veinsMap,st).g;
  else if(type==S_paving || type==S_granite || type==S_stone || type==S_marquetry){
    bool paving=type==S_paving;
    bool ornament=type==S_marquetry;
    bool flagstone=type==S_stone;
    vec2 tile=plane/(paving?vec2(.92,.61):vec2(1.12,.59));
    if(ornament){
      float radius=length(site.xz);
      float segments=radius<3.4?32.:radius<5.4?48.:radius<8.?72.:96.;
      tile=vec2(atan(site.z,site.x)*segments*.15915494,radius*1.64);
      if(radius<.72)tile=vec2(.5);
    }
    float joint=flagstone ? 0. : joints(tile,ornament?vec2(.006,.007):paving?vec2(.006,.009):vec2(.0045,.007));
    float seed=randCell(floor(tile));
    vec2 q=plane*(paving||ornament?.82:1.45);
    grain=texture2D(stoneBase,q).rgb;
    nr=texture2D(stoneRelief,q).rgb;
    float variation=field(plane*.31)-.5;
    float wear=field(plane*1.06);
    float noise=dot(grain,vec3(.23,.59,.18))-.37;
    float patina=(paving||ornament?.19:.089)*variation+(wear-.5)*.052;
    base*=max(.32,1.+noise*(paving||ornament?.99:.68)+patina);
    base*=1.+(seed-.5)*(paving?.24:ornament?.19:.118)*(flagstone?0.:.58+.42*nearFade);
    base*=mix(vec3(1.),vec3(.38,.355,.33),joint*.85);
    if(paving||ornament) {
      float seam=joint*smoothstep(.42,.66,wear+.06*noise);
      base*=1.-.21*seam;
      base+=vec3(.022,.009,-.009)*(seed-.5)*nearFade;
    }
    if(!paving&&!ornament){
      float grime=1.-smoothstep(.0,1.75,site.y+variation*.52);
      base*=vec3(.944,.919,.89)*(.982-.17*grime);
    } else base*=vec3(.87,.885,.902);
    roughnessFactor=clamp(.49+.31*nr.z+joint*.17+noise*.16+variation*.12,.49,.94);
    normal=detailNormal(faceW,a,nr,nearFade*(paving?.64:.37));
    bevel=-joint*.61;
  } else if(type==S_wall||type==S_roof||type==S_brick||type==S_oak){
    bool brick=type==S_brick;
    bool roof=type==S_roof;
    bool timber=type==S_oak;
    vec2 uv=plane/(brick?vec2(2.6,2.6):timber?vec2(2.88,1.28):vec2(3.2));
    town(uv,timber?vec2(1,1):brick?vec2(1,0):vec2(0,1),grain,nr);
    float mottling=field(plane*.54)-.5;
    float staining=field(plane*vec2(2.2,.28))-.5;
    float yfade=1.-smoothstep(.03,1.64,site.y+mottling*.46);
    vec2 grid=plane/(roof?vec2(1.14,2.46):vec2(2.08,1.04));
    float joint=roof?joints(grid,vec2(.007,.005)):0.;
    if(timber){
      base=mix(base,grain,.82);
      roughnessFactor=.47+.4*nr.z;
    } else if(brick){
      base*=clamp(vec3(.53)+grain*vec3(.92,1.16,1.57),.44,1.57);
      roughnessFactor=.58+nr.z*.34;
    } else {
      float pitting=dot(grain,vec3(.25,.64,.11))-.181;
      base*=.95+clamp(pitting,-.16,.33)*(roof?1.27:.65)+mottling*.124+staining*.062;
      base*=1.-yfade*.18-joint*.41;
      if(roof)base*=vec3(.8,.806,.823)*(1.+.131*(randCell(floor(grid))-.5));
      roughnessFactor=clamp(.61+.27*nr.z+mottling*.13,.56,.97);
    }
    normal=detailNormal(faceW,a,nr,nearFade*(brick?.83:timber?.63:roof?.56:.29));
    bevel=-joint*.44;
  } else if(type==S_clay||type==S_athletic||type==S_trackGrass){
    if(type==S_trackGrass){
      vec3 blades=texture2D(turfMap,plane*.29).rgb;
      base*=.53+1.56*blades.g;
    }else{
      bool clay=type==S_clay;
      town(plane*(clay?.44:.71),clay?vec2(1,0):vec2(0),grain,nr);
      base*=.76+.89*grain.g+.16*(field(plane*.4)-.5);
      normal=detailNormal(faceW,a,nr,.67*nearFade);
    }
    roughnessFactor=.89;
  } else if(type==S_turf || type==S_grass){
    vec2 p=site.xz;
    vec3 blades=texture2D(turfMap,p*.51).rgb;
    vec3 clumps=texture2D(turfMap,mat2(.6,.8,-.8,.6)*p*.122).rgb;
    vec2 mask=texture2D(roots,(p+vec2(128.,176.))/256.).rg;
    float patches=field(p*.19)*.64+field(p*.58)*.36;
    float tufts=(blades.g-.24)*1.42+(clumps.g-.24)*.98;
    float dry=smoothstep(.22,.91,patches+(clumps.r-.25)*.59+tufts*.22);
    base=mix(vec3(.053,.138,.031),vec3(.21,.265,.062),dry)*max(.34,1.04+tufts+.22*(field(p*1.1)-.5));
    float soil=smoothstep(.24,.72,mask.x+tufts*.24);
    base=mix(base,vec3(.12,.076,.033)*(.87+tufts*.89),soil);
    ao*=1.-mask.y*.36-mask.x*.19;
    roughnessFactor=.94;
    bevel=tufts*.46;
    if(type==S_grass){
      base*=diffuseColor.rgb*1.58;
      normal=mat3(viewMatrix)*vec3(0.,1.,0.);
    }
  } else if(type==S_asphalt||type==S_gravel){
    town(plane/2.3,vec2(0.),grain,nr);
    float wear=field(plane*.19)*.64+field(plane*1.4)*.36;
    vec3 aged=grain*vec3(.48,.53,.64);
    if(type==S_asphalt)base=aged*(.74+.51*wear);
    else base*=.61+grain*2.1;
    normal=detailNormal(faceW,a,nr,.82*nearFade);
    roughnessFactor=.63+.29*nr.z;
    if(type==S_asphalt && dist<47.){
      // Four independent strips in the scan. Choose one occasionally,
      // leaving most of the wearing course unbroken and paint on top.
      vec2 q=mat2(.93,.367,-.367,.93)*plane/vec2(5.6,4.2);
      vec2 cell=floor(q);
      vec2 offset=fract(q)-.5;
      float seed=randCell(cell+vec2(71.2,32.8));
      offset.y+=.37*(randCell(cell)-.5);
      offset*=vec2(1.24+seed*1.22,4.9);
      vec2 uv=vec2(offset.x+.5,(offset.y+.5+floor(seed*4.))*.25);
      vec4 crack=texture2D(repairMap,uv);
      float mask=(1.-smoothstep(.39,.5,max(abs(offset.x),abs(offset.y))))*
                  (1.-smoothstep(29.,47.,dist))*crack.a*step(.27,randCell(cell+5.));
      base=mix(base,base*(.29+crack.g*1.61),mask*.87);
      roughnessFactor=mix(roughnessFactor,.91,mask);
      bevel=-mask*.49;
    }
  }else if(type==S_glass || type==S_curtain || type==S_skylight){
    float scatter=randCell(floor(plane*vec2(.57,.42)));
    roughnessFactor=(type==S_skylight?.24:.084)+.068*scatter;
    metalnessFactor=.056;
    base*=type==S_skylight?vec3(.32,.4,.44):vec3(.085,.143,.16);
  }else if(type==S_trim||type==S_metal||type==S_steel){
    float brushed=texture2D(stoneBase,plane*vec2(.35,2.21)).r-.38;
    if(type==S_steel){base=vec3(.31,.31,.295);metalnessFactor=.55;}
    if(type==S_trim)base*=.79;
    roughnessFactor=clamp(roughnessFactor*.84+.06+.083*brushed,.22,.87);
    base*=.97+brushed*.13;
  }else if(type==S_lamp){
    totalEmissiveRadiance+=vec3(.7,.53,.32);
  }
  if(a.y>.8 && site.y<.35 && type!=S_turf && type!=S_grass){
    vec2 shadow=texture2D(roots,(site.xz+vec2(128.,176.))/256.).rg;
    ao*=1.-.31*shadow.y;
  }
  normal=normalize(normal-vec3(dFdx(bevel),dFdy(bevel),0.));
  diffuseColor.rgb=max(base*mix(.69,1.,ao),vec3(0.));
`
const glazing = `
  if((type==S_glass || type==S_curtain || type==S_skylight) && captured){
    vec3 eye=normalize(site-cameraPosition);
    vec3 ray=reflect(eye,faceW);
    float graze=pow(1.-abs(dot(eye,faceW)),4.);
    vec3 origin=captureSite;
    vec3 extent=vec3(72.,max(92.,origin.y+8.),115.);
    vec3 delta=clamp(site-origin,-extent+.1,extent-.1);
    vec3 travel=(extent-sign(ray)*delta)/max(abs(ray),vec3(.0001));
    vec3 corrected=delta+ray*min(travel.x,min(travel.y,travel.z));
    if(ray.y<-.0001) corrected=delta+ray*min(min(travel.x,travel.z),max(.1,site.y)/-ray.y);
    bool roofLight=type==S_skylight;
    float local=(1.-smoothstep(46.,86.,length(site.xz-origin.xz)))*smoothstep(-.1,.26,dot(faceW,normalize(origin-site+.01)));
    local*=1.-smoothstep(22.,47.,abs(site.y-origin.y));
    vec3 viewRay=mix(ray,normalize(corrected),local);
    vec3 reflected=textureLod(courtyard,viewRay,roofLight?2.2:.62).rgb;
    if(probeMix<1.)reflected=mix(textureLod(previousProbe,ray,1.2).rgb,reflected,probeMix);
    reflected=mix(reflected,vec3(dot(reflected,vec3(.22,.65,.13))),.12);
    vec3 tint=type==S_curtain?vec3(.48,.79,.84):vec3(.74,.89,.97);
    float glazing=type==S_curtain?.36:.28;
    float panel=randCell(floor(plane*(roofLight?vec2(.362,.366):vec2(.436,.61))));
    outgoingLight+=reflected*tint*(glazing+.48*graze)*(.84+.24*panel)*(.46+.54*ao);
    if(roofLight){
      outgoingLight+=vec3(.058,.073,.078)*(.67+.68*panel);
      diffuseColor.a=.74;
    } else diffuseColor.a=(type==S_curtain?.79:.58)+.16*graze;
  }
`

export function terrain(probe, ground, load, low, wind = { value: 0 }) {
  const suffix = low ? '-1k' : ''
  const maps = {
    stoneBase: ['granite' + suffix + '.webp', true],
    stoneRelief: ['granite-nr' + suffix + '.jpg', false],
    townBase: ['town' + suffix + '.webp', true],
    townRelief: ['town-nr' + suffix + '.jpg', false],
    turfMap: ['grass' + suffix + '.webp', true],
    flagMap: ['flag.png', true, 4],
    veinsMap: ['leaf.png', false, 2],
    hallAO: ['hall-ao.png', false, 4],
    repairMap: ['repairs.webp', true, 4],
  }
  const uniforms = {
    courtyard: probe,
    captured: { value: false },
    roots: { value: ground },
    gust: wind,
    shadowEnd: { value: 0 },
  }
  uniforms.previousProbe = { value: null }
  uniforms.probeMix = { value: 1 }
  uniforms.captureSite = { value: new T.Vector3(0, 9, -76) }
  let seed = 201905
  const weather = new T.DataTexture(
    Uint8Array.from(
      { length: 128 * 128 },
      () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) >>> 24,
    ),
    128,
    128,
    T.RedFormat,
  )
  weather.wrapS = weather.wrapT = T.RepeatWrapping
  weather.magFilter = weather.minFilter = T.LinearFilter
  weather.needsUpdate = true
  uniforms.weatherMap = { value: weather }
  for (const [name, args] of Object.entries(maps)) uniforms[name] = { value: load(...args) }
  function make(transparent) {
    const mat = new T.MeshStandardMaterial({
      side: T.DoubleSide,
      shadowSide: T.BackSide,
      vertexColors: true,
      transparent,
      forceSinglePass: true,
      depthWrite: !transparent,
    })
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader =
        variables +
        '#include <colorspace_pars_fragment>\nattribute vec2 surface; uniform float gust;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        kind=vec3(mod(surface.x,32.),surface.y/255.,floor(surface.x/32.)/7.);
        if(int(kind.x)==${surface.flag}){
          float u=smoothstep(.1,2.84,position.x);
          float phase=position.x*4.2-gust*3.95+position.y*.96;
          transformed.z+=u*(.116*sin(phase)+.05*sin(phase*1.73));
          transformed.y+=u*.041*cos(phase*.83);
        }
        site=position;
        #ifdef USE_INSTANCING
          site=(instanceMatrix*vec4(position,1.)).xyz;
        #endif
        st=uv;
        vColor.rgb=sRGBTransferEOTF(vColor).rgb;
      `,
        )
      s.fragmentShader =
        variables +
        functions +
        s.fragmentShader
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(.08,kind.y);')
          .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kind.z;')
          .replace('#include <normal_fragment_maps>', finish)
          .replace(
            '#include <aomap_fragment>',
            `
              #include <aomap_fragment>
              // Blend the static, sun-facing shadow outside the last cascade.
              // Near the bird the live shadow remains authoritative.
              float beyond=shadowEnd==0.?1.:smoothstep(.88*shadowEnd,shadowEnd,max(0.,vViewPosition.z));
              float sunVisibility=mix(1.,.16+.84*reception.y,beyond);
              reflectedLight.directDiffuse*=sunVisibility;
              reflectedLight.directSpecular*=sunVisibility;
              reflectedLight.indirectDiffuse*=ao;
              reflectedLight.indirectSpecular*=mix(.35,1.,ao);
          `,
          )
          .replace('#include <opaque_fragment>', glazing + '\n#include <opaque_fragment>')
    }
    return mat
  }
  const inlay = make(false)
  inlay.polygonOffset = true
  inlay.polygonOffsetFactor = -1
  inlay.polygonOffsetUnits = -3
  return {
    solid: make(false),
    glass: make(true),
    distant: distant(uniforms),
    inlay,
    captured: uniforms.captured,
    previous: uniforms.previousProbe,
    transition: uniforms.probeMix,
    shadowEnd: uniforms.shadowEnd,
    station: uniforms.captureSite,
  }
}

// At 90 m a one-pixel stone joint projects to less than a tenth of a pixel.
// Use the existing surfaces, baked colour and fog. Skip normal decoding,
// high-frequency wear, contact and microfacet evaluation on distant blocks.
function distant(uniforms) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, shadowSide: T.BackSide })
  mat.name = '海淀 • 远处楼群'
  mat.onBeforeCompile = (s) => {
    s.uniforms.courtyard = uniforms.courtyard
    s.uniforms.captured = uniforms.captured
    s.uniforms.weatherMap = uniforms.weatherMap
    s.vertexShader =
      'attribute vec2 surface; varying float pane; varying vec3 townPoint;\n#include <colorspace_pars_fragment>\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        townPoint=position;
        #ifdef USE_INSTANCING
          townPoint=(instanceMatrix*vec4(position,1.)).xyz;
        #endif
        int id=int(mod(surface.x,32.));
        pane=id==${surface.glass}||id==${surface.curtain}?1.:0.;
        vColor.rgb=sRGBTransferEOTF(vColor).rgb;
        if(id==${surface.roof})vColor.rgb*=.76;
        if(id==${surface.paving})vColor.rgb*=.86;
        if(id==${surface.trim})vColor.rgb*=.76;
        if(id==${surface.asphalt})vColor.rgb=vec3(.066,.069,.077);
        if(id==${surface.turf})vColor.rgb=vec3(.132,.207,.05);
        if(id==${surface.granite})vColor.rgb*=vec3(.82,.79,.75);
        if(id==${surface.wall})vColor.rgb*=vec3(.91,.885,.85);
        vColor.rgb*=mix(1.,.125,pane);
      `,
      )
    s.fragmentShader =
      'uniform samplerCube courtyard;uniform sampler2D weatherMap;uniform bool captured; varying float pane; varying vec3 townPoint;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 wn=transpose(mat3(viewMatrix))*normal;
        vec2 plane=abs(wn.y)>.7?townPoint.xz:vec2(abs(wn.x)>abs(wn.z)?townPoint.z:townPoint.x,townPoint.y);
        float variation=texture2D(weatherMap,plane*.004).r;
        outgoingLight+=diffuseColor.rgb*vec3(.167,.188,.22);
        outgoingLight*=.89+.148*variation;
        if(captured && pane>.5){
          vec3 r=reflect(normalize(townPoint-cameraPosition),wn);
          outgoingLight+=textureLod(courtyard,r,2.).rgb*vec3(.204,.254,.275);
        }
        #include <opaque_fragment>
      `,
      )
  }
  return mat
}

// Stamp the existing trees' root zones in a ground mask. No per-fragment
// tree list or independent meshes for thousands of contact patches.
export function rootMap() {
  const n = 1024
  const bytes = new Uint8Array(n * n * 2)
  const texture = new T.DataTexture(bytes, n, n, T.RGFormat)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  function mark(x, z) {
    const u = (x + 128) * 4,
      v = (z + 176) * 4
    if (u < 19 || v < 19 || u > n - 20 || v > n - 20) return
    for (let j = Math.floor(v) - 18; j <= v + 18; j++)
      for (let i = Math.floor(u) - 18; i <= u + 18; i++) {
        const d = Math.hypot(i + 0.5 - u, j + 0.5 - v)
        const shade = Math.min(1, Math.exp(-d * d * 0.24) + 0.31 * Math.exp(-d * d * 0.043))
        const id = (j * n + i) * 2
        bytes[id] = Math.max(bytes[id], Math.round(255 * shade))
        bytes[id + 1] = Math.max(bytes[id + 1], Math.round(255 * Math.exp(-d * d * 0.014)))
      }
  }
  // Compute exposed lawn edges from the union of actual grass triangles.
  // Using edges of individual faces would leave a bare diagonal in each quad.
  function lawn(g) {
    const a = g.attributes,
      paint = new Uint8Array(n * n)
    const x = (i) => (a.position.getX(i) + 128) * 4 - 0.5
    const z = (i) => (a.position.getZ(i) + 176) * 4 - 0.5
    for (let k = 0; k < g.index.count; k += 3) {
      const i = g.index.getX(k),
        j = g.index.getX(k + 1),
        l = g.index.getX(k + 2)
      if ((a.surface.getX(i) & 31) !== surface.turf || a.position.getY(i) < 0) continue
      const ax = x(i),
        az = z(i),
        bx = x(j),
        bz = z(j),
        cx = x(l),
        cz = z(l)
      const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      if (Math.abs(det) < 0.01) continue
      const x0 = Math.max(1, Math.ceil(Math.min(ax, bx, cx))),
        x1 = Math.min(n - 2, Math.max(ax, bx, cx))
      const y0 = Math.max(1, Math.ceil(Math.min(az, bz, cz))),
        y1 = Math.min(n - 2, Math.max(az, bz, cz))
      for (let y = y0; y <= y1; y++)
        for (let u = x0; u <= x1; u++) {
          const r = ((bz - cz) * (u - cx) + (cx - bx) * (y - cz)) / det
          const s = ((cz - az) * (u - cx) + (ax - cx) * (y - cz)) / det
          if (r >= -0.00001 && s >= -0.00001 && r + s <= 1.00001) paint[y * n + u] = 1
        }
    }
    for (let i = n; i < n * n - n; i++) {
      if (!paint[i] || (paint[i - 1] && paint[i + 1] && paint[i - n] && paint[i + n])) continue
      const wear =
        0.5 +
        0.21 * Math.sin((i % n) * 0.39) +
        0.16 * Math.sin(Math.floor(i / n) * 0.41) +
        0.13 * Math.cos(i * 2.39)
      bytes[i * 2] = Math.max(bytes[i * 2], 66 + 83 * wear)
      bytes[i * 2 + 1] = Math.max(bytes[i * 2 + 1], 57 + 61 * wear)
    }
    texture.needsUpdate = true
  }
  return { texture, mark, lawn }
}

export function reflectPlaza(world, renderer) {
  const target = new T.WebGLCubeRenderTarget(256, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const camera = new T.CubeCamera(0.4, 240, target)
  camera.position.set(0, 9, -76)
  world.update(camera.position, 0.67)
  // A large-radius box probe would project the nearby flag across several panes.
  // Capture the permanent skyline and leave this moving foreground detail out.
  const flag = world.parts.find((p) => p.layer === 'square' && p.name.includes('旗绸'))?.mesh
  const visible = flag?.visible
  if (flag) flag.visible = false
  const enabled = renderer.shadowMap.enabled
  renderer.shadowMap.enabled = false
  try {
    camera.update(renderer, world.scene)
  } finally {
    renderer.shadowMap.enabled = enabled
    if (flag) flag.visible = visible
  }
  world.probe.value = target.texture
  world.materials.previous.value = target.texture
  world.materials.captured.value = true
}
