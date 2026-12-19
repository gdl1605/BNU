import * as T from 'three'
import { group, mesh } from '../model.js'
import { surface } from './surface.js'

// One shared set of mesh sections. Pivot positions match the walking, cycling,
// shielding and chase poses. Instance colour supplies the individual garment dye.
function fabric() {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.name = '行人 • 布料与皮肤'
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec2 surface; varying float weave; varying vec3 localPoint;\n#include <colorspace_pars_fragment>\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `
        #include <color_vertex>
        int type=int(mod(surface.x,32.));
        vec3 tint=vec3(1.);
        #ifdef USE_INSTANCING_COLOR
          tint=instanceColor;
        #endif
        float seed=fract(dot(tint,vec3(37.6,119.8,79.2)));
        vColor.rgb=sRGBTransferEOTF(vec4(color,1.)).rgb;
        if(type==${surface.shirt})vColor.rgb*=tint;
        if(type==${surface.denim})vColor.rgb*=.44+1.25*seed;
        if(type==${surface.helmet})vColor.rgb=seed>.53?vec3(.72,.687,.58):vec3(.87,.26,.018);
        if(type==${surface.shoe})vColor.rgb*=.13+seed*.96;
        if(type==${surface.skin})vColor.rgb*=.79+.35*seed;
        weave=type==${surface.shirt}||type==${surface.denim}?1.:0.;
        localPoint=position;
      `,
      )
    s.fragmentShader =
      'varying float weave; varying vec3 localPoint;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float nearFade=1.-smoothstep(1.4,5.,length(vViewPosition));
      if(weave>.5 && nearFade>0.){
        float seam=sin(dot(localPoint,vec3(380.,812.,-470.)))*sin(dot(localPoint,vec3(-452.,614.,201.)));
        outgoingLight*=1.+.046*seam*nearFade;
      }
      outgoingLight+=.16*diffuseColor.rgb;
      #include <opaque_fragment>
    `,
      )
  }
  return m
}

export function uniform(game, idx, role, x, z, top) {
  const world = game.world
  world.cloth ??= fabric()
  const tint = new T.Color(top)
  const surfaces = []
  function piece(parent, id) {
    const g = world.templates.get('student_' + id)
    if (!g) throw new Error('缺少行人网格 ' + id)
    const o = mesh(parent, g, world.cloth)
    o.name = '行人 • ' + id
    o.userData.dye = tint
    if (id !== 'tail' && id !== 'specs') surfaces.push(o)
    return o
  }
  const ride = role === 'ride' || role === 'special'
  const root = group(game.scene, x, 0, z)
  const hip = group(root, 0, ride ? 0.94 : 0.88, 0),
    torso = group(hip),
    head = group(torso, 0, 0.598, 0)
  const arms = [],
    legs = []
  piece(torso, 'torso')
  piece(torso, role === 'special' ? 'courier' : 'pack')
  const hair = piece(head, 'head')
  const crown = ride ? piece(head, 'helmet') : hair
  if (!ride && (idx % 3 === 1 || idx % 5 === 0)) piece(head, 'tail')
  if (idx % 4 === 1 && !ride) piece(head, 'specs')
  for (const side of [-1, 1]) {
    const thigh = group(hip, 0.082 * side, 0, 0),
      shin = group(thigh, 0, -0.404, 0)
    const arm = group(torso, 0.207 * side, 0.454, 0),
      fore = group(arm, 0, -0.263, 0)
    piece(thigh, 'thigh')
    piece(shin, 'shin')
    piece(arm, 'arm')
    piece(fore, 'fore')
    legs.push({ thigh, shin })
    arms.push({ arm, fore })
  }
  return { root, ride, hip, torso, head, crown, surfaces, arms, legs }
}
