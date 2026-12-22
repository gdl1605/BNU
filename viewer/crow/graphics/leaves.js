import * as T from 'three'

// Each original Blender crown has its own branch disposition. These cutouts
// are the last 30–70 cm of a shoot, never a billboard for the whole tree.
const breeze = `
  #include <begin_vertex>
  vec3 wp=position;
  #ifdef USE_INSTANCING
    wp=(instanceMatrix*vec4(position,1.)).xyz;
  #endif
  float phase=dot(wp,vec3(.38,.15,.29));
  float gust=sin(phase+windTime*1.58)+.34*sin(phase*1.55+windTime*2.25);
  float flick=sin(dot(wp,vec3(2.85,1.51,2.03))+windTime*3.35);
  vec3 motion=vec3(.038,.004,.016)*gust*smoothstep(1.9,9.,wp.y);
  motion+=vec3(.014,.009,.006)*flick*uv.y;
  #ifdef USE_INSTANCING
    transformed+=transpose(mat3(instanceMatrix))*motion;
  #else
    transformed+=motion;
  #endif
`

function sprig(map, species, time, bird) {
  const needle = species === 'needles'
  const mat = new T.MeshLambertMaterial({
    name: '京师 · ' + species,
    map,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: needle ? 0.26 : 0.29,
    alphaToCoverage: true,
  })
  const depth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map,
    alphaTest: mat.alphaTest,
    side: T.DoubleSide,
  })
  depth.onBeforeCompile = (s) => {
    s.uniforms.windTime = time
    s.vertexShader = 'uniform float windTime;\n' + s.vertexShader.replace('#include <begin_vertex>', breeze)
  }
  const variation = {
    sophora: [0.58, 0.68, 0.46],
    plane: [0.34, 0.39, 0.52],
    ginkgo: [0.52, 0.6, 0.55],
    needles: [0.36, 0.41, 0.42],
  }
  mat.onBeforeCompile = (s) => {
    s.uniforms.windTime = time
    s.uniforms.toneLeaf = { value: new T.Vector3(...variation[species]) }
    s.uniforms.flightPoint = bird
    s.vertexShader =
      'uniform float windTime; uniform vec3 toneLeaf; varying float leafLight; varying vec3 leafPoint;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        breeze +
          `
        leafPoint=wp;
        // Small clusters share a hue. A continuous height term keeps a broad
        // tree's shaded lower branches cooler than the newly lit upper shoots.
        float variety=sin(dot(wp.xz,vec2(.73,.42)))*.55+sin(dot(wp.xz,vec2(.42,-.38)))*.45;
        leafLight=clamp(pow(vColor.g*2.15,2.2),.18,1.36);
        float young=smoothstep(2.,11.,wp.y+.73*variety);
        vec3 pigment=mix(vec3(.81,.93,1.03),vec3(1.23,1.07,.79),young);
        vColor.rgb=pigment*vec3(1.+.18*variety,1.+.038*variety,1.-.11*variety)*toneLeaf*leafLight;
      `,
      )
    s.fragmentShader =
      'uniform vec3 flightPoint; varying float leafLight; varying vec3 leafPoint;\n' +
      s.fragmentShader
        .replace(
          '#include <alphatest_fragment>',
          `
        // Open just the line of sight between the chase camera and the crow.
        if(dot(vViewPosition,vViewPosition)<13.){
          vec3 center=flightPoint+vec3(0.,.225,0.);
          vec3 sight=center-cameraPosition;
          float h=clamp(dot(leafPoint-cameraPosition,sight)/max(.001,dot(sight,sight)),0.,1.);
          float d=distance(leafPoint,cameraPosition+h*sight);
          diffuseColor.a*=smoothstep(.15,.42,d)*smoothstep(.07,.52,length(vViewPosition));
        }
        #include <alphatest_fragment>
      `,
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
        #include <normal_fragment_begin>
        normal*=faceDirection;
        float gray=dot(diffuseColor.rgb,vec3(.27,.62,.11));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gray),.22);
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        // Thin lamina. Warm transmission follows the light direction and is
        // attenuated by the baked crown visibility. Waxy surfaces have a broad lobe.
        #if NUM_SUN_LIGHTS > 0
          vec3 dir=sunLights[0].direction;
          vec3 eye=normalize(vViewPosition);
          float through=pow(max(0.,dot(-eye,dir)),3.4);
          float spec=pow(max(dot(normal,normalize(eye+dir)),0.),12.);
          float lit=clamp(dot(reflectedLight.directDiffuse,vec3(2.8,4.,1.7)),.0,1.);
          outgoingLight+=diffuseColor.rgb*(.12+(.12+.62*through)*leafLight)*vec3(1.13,1.,.69);
          outgoingLight+=vec3(.045,.054,.033)*spec*lit;
        #endif
        #include <opaque_fragment>
      `,
        )
  }
  // The outermost level still draws complete sprays. Bake the slowly varying
  // daylight term into vertices instead of sampling a shadow atlas for every
  // covered pixel of a distant canopy.
  const far = new T.MeshBasicMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: mat.alphaTest,
    alphaToCoverage: true,
  })
  far.onBeforeCompile = (s) => {
    s.uniforms.toneLeaf = { value: new T.Vector3(...variation[species]) }
    s.vertexShader =
      'uniform vec3 toneLeaf;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 n=normal;
      #ifdef USE_INSTANCING
        n=normalize(mat3(instanceMatrix)*n);
      #endif
      float light=.36+.88*max(0.,dot(n,normalize(vec3(-.78,1.,.453))));
      float tone=clamp(pow(vColor.g*2.15,2.2),.18,1.36);
      vColor.rgb=vec3(1.03,.97,.84)*toneLeaf*tone*light;
    `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.27,.62,.11))),.22);
    `,
    )
  }
  return { mat, depth, far }
}

function bark(diffuse, relief, time) {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.87 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.windTime = time
    s.uniforms.barkBase = { value: diffuse }
    s.uniforms.barkRelief = { value: relief }
    const frame = 'varying vec3 woodPt, grainPt; varying vec2 woodWeight; varying vec3 along, across;\n'
    s.vertexShader =
      'uniform float windTime; ' +
      frame +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 axis=vec3(cos(uv.x)*cos(uv.y),sin(uv.x)*cos(uv.y),sin(uv.y));
      vec3 a=vec3(-sin(uv.x),cos(uv.x),0.);
      vec3 b=cross(axis,a);
      grainPt=vec3(dot(a,position),dot(b,position),dot(axis,position));
      woodWeight=abs(vec2(dot(a,normal),dot(b,normal)));
      along=axis;
      across=a;
      woodPt=position;
      #ifdef USE_INSTANCING
        woodPt=(instanceMatrix*vec4(position,1.)).xyz;
        along=normalize(mat3(instanceMatrix)*axis);
        across=normalize(mat3(instanceMatrix)*a);
      #endif
      float amp=smoothstep(3.,10.,woodPt.y)*.019;
      vec3 sway=vec3(1.,.1,.4)*amp*sin(dot(woodPt,vec3(.38,.15,.29))+windTime*1.58);
      #ifdef USE_INSTANCING
        transformed+=transpose(mat3(instanceMatrix))*sway;
      #else
        transformed+=sway;
      #endif
    `,
      )
    s.fragmentShader =
      'uniform sampler2D barkBase, barkRelief; ' +
      frame +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
      vec3 wn=normalize(transpose(mat3(viewMatrix))*normal);
      vec2 blend=pow(woodWeight+.02,vec2(4.));
      float x=blend.x/(blend.x+blend.y);
      vec2 uv0=vec2(grainPt.y,grainPt.z+.17*grainPt.x);
      vec2 uv1=vec2(grainPt.x,grainPt.z+.17*grainPt.y);
      vec3 colour=mix(texture2D(barkBase,uv1).rgb,texture2D(barkBase,uv0).rgb,x);
      vec3 n=mix(texture2D(barkRelief,uv1).rgb,texture2D(barkRelief,uv0).rgb,x);
      vec3 grain=mix(across,cross(along,across),x)*(n.x-.5)+along*(n.y-.5);
      normal=mat3(viewMatrix)*normalize(wn+1.88*(grain-dot(grain,wn)*wn));
      float wash=step(.60,vColor.r)*smoothstep(.02,.42,woodPt.y)*smoothstep(.09,.52,vColor.r-.41+colour.r*.82);
      float crevice=smoothstep(.015,.76,woodPt.y);
      vec3 wood=colour*vec3(1.44,1.56,1.87);
      float sheltered=smoothstep(.22,.86,n.b)*(1.-smoothstep(.1,.96,woodPt.y));
      wood=mix(wood,wood*vec3(.77,1.19,.61),sheltered*.65);
      vec3 lime=vec3(.54,.51,.45)*(.62+2.1*colour.g);
      diffuseColor.rgb=mix(wood,lime,wash)*(.44+.56*crevice);
      roughnessFactor=clamp(.38+.63*n.b,.58,.99);`,
      )
  }
  return mat
}

export function treeLibrary(load, time, bird, low) {
  const species = {}
  for (const key of ['needles', 'sophora', 'plane', 'ginkgo']) {
    const map = load(key + '.webp', true, 2)
    map.wrapS = map.wrapT = T.ClampToEdgeWrapping
    species[key] = sprig(map, key, time, bird)
  }
  const stems = {}
  for (const id of ['bark', 'pine']) {
    const suffix = id === 'bark' && low ? '-1k' : ''
    stems[id] = bark(load(id + suffix + '.webp', true), load(id + '-nr' + suffix + '.jpg', false), time)
  }
  const farWood = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, color: 0x806e60 })
  return { species, stems, farWood }
}

export function treeSpecies(name) {
  if (/pine|cedar|cypress/.test(name)) return 'needles'
  if (/ginkgo/.test(name)) return 'ginkgo'
  return /maple/.test(name) ? 'plane' : 'sophora'
}
