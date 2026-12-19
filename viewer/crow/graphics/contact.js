import * as T from 'three'
import { crow } from '../model.js'
import { motionBuffers } from './distance.js'

// Diffuse light blocked by narrow footings is smaller than a distant CSM
// texel. One instanced pass anchors these to their actual support surfaces.
export function pavementContact({ scene, world, vehicle, bag, b }) {
  const geom = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    vertexShader: `varying vec2 q;
      void main(){
        q=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec2 q;
      void main(){
        vec2 edge=abs(q);
        float d=dot(edge,edge);
        float alpha=.26*exp(-d*3.7)+.16*exp(-dot(edge*edge,edge*edge)*22.);
        gl_FragColor=vec4(.033,.028,.019,alpha*(1.-smoothstep(.76,1.,d)));
      }`,
  })
  const ink = new T.InstancedMesh(geom, material, 512)
  ink.name = '设施脚部 • 接触阴影'
  ink.frustumCulled = false
  ink.instanceMatrix.setUsage(T.DynamicDrawUsage)
  ink.count = 0
  scene.add(ink)
  const m = new T.Matrix4(),
    local = new T.Matrix4()
  function stamp(transform, x, z, w, d, h = 0.005) {
    if (ink.count >= ink.instanceMatrix.count) return
    local.makeScale(w, 1, d).setPosition(x, h, z)
    ink.setMatrixAt(ink.count++, m.multiplyMatrices(transform, local))
  }
  const bases = {
    seat: [
      [0, 0, 3.25, 1.06],
      [-0.82, 0, 0.65, 1.14],
      [0.82, 0, 0.65, 1.14],
    ],
    lamp: [[0, 0, 0.62, 0.61]],
    bin: [[0, 0, 1.88, 1.12]],
    locker: [[0, 0, 4.41, 1.47]],
    board: [
      [-1.01, 0, 0.62, 0.56],
      [1.01, 0, 0.62, 0.56],
    ],
    sign: [[0, 0, 0.93, 0.87]],
    rack: Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.716, 0, 0.56, 1.58]),
  }
  const legs = world.parts.filter((p) => p.fixture && bases[p.name])
  const move = new T.Matrix4(),
    up = new T.Vector3(0, 1, 0)
  return () => {
    ink.count = 0
    for (const p of legs)
      for (const { matrix, pos } of p.instances) {
        if (pos.distanceToSquared(b.p) > 35 ** 2) continue
        for (const spec of bases[p.name]) stamp(matrix, ...spec)
      }
    for (const item of bag.items) {
      if (!item.asleep || item.timer || item === b.held || item.p.distanceToSquared(b.p) > 23 ** 2) continue
      move.makeRotationY(item.o.rotation.y).setPosition(item.p)
      if (item.fixed) {
        if (item.fall) stamp(move, -item.sign * 0.45, 0, 1.44, 2.76)
        else for (const z of [-0.52, 0.52]) stamp(move, 0, z, 0.44, 0.82)
      } else {
        const r = item.radius
        stamp(move, 0, 0, 4.4 * r, 3.7 * r, 0.003 - item.base)
      }
    }
    if (vehicle.p.distanceToSquared(b.p) < 37 ** 2) {
      move.makeRotationY(vehicle.root.rotation.y).setPosition(vehicle.p)
      stamp(move, 0, 0, 1.19, 2.88, 0.002)
      for (const z of [-0.57, 0.57]) stamp(move, 0, z, 0.49, 0.82, 0.002)
    }
    if (!b.air && !b.driving && !b.perched)
      stamp(move.makeRotationAxis(up, b.yaw).setPosition(b.p), 0, 0.02, 0.37, 0.53, 0.001)
    ink.visible = !!ink.count
    ink.instanceMatrix.clearUpdateRanges()
    ink.instanceMatrix.addUpdateRange(0, ink.count * 16)
    ink.instanceMatrix.needsUpdate = true
  }
}

// Use the existing lightweight skeleton only for the flying bird's silhouette.
// Close landings and the wardrobe continue to use full-detail self-shadowing.
export function flightShadow(game) {
  const { scene, model, b } = game
  const proxy = crow(scene, { lite: true })
  game.flightProxy = proxy.root
  proxy.root.traverse((o) => o.layers.set(1))
  proxy.root.visible = false
  const hidden = []
  return (dt, t, play) => {
    const flying = play && ((b.air && b.p.y > 1) || game.quality < 0.9)
    if (proxy.root.visible !== flying) {
      proxy.root.visible = flying
      if (flying)
        model.root.traverse((o) => {
          if (o.castShadow) {
            hidden.push(o)
            o.castShadow = false
          }
        })
      else {
        for (const o of hidden) o.castShadow = true
        hidden.length = 0
      }
    }
    if (flying) proxy.pose(b, dt, t)
  }
}

// People have many separate eyes, fingers, wheels and accessories. Render their
// larger volumes as a single shadow-only batch in both sun cascades.
export function crowdShadows({ actors, scene, sun, camera }) {
  const people = actors.map(({ root }) => {
    const parts = []
    root.traverse((o) => {
      if (!o.isMesh || !o.castShadow) return
      o.castShadow = false
      const g = o.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      const half = g.boundingBox.getSize(new T.Vector3()).multiplyScalar(0.5)
      if (half.clone().multiply(o.scale).length() < 0.08) return
      const local = new T.Matrix4().makeScale(half.x, half.y, half.z)
      local.setPosition(g.boundingBox.getCenter(new T.Vector3()))
      parts.push({ o, local })
    })
    return { root, parts }
  })
  const count = people.reduce((n, p) => n + p.parts.length, 0)
  const instances = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), count)
  instances.layers.set(1)
  sun.shadow.camera.layers.enable(1)
  instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
  instances.castShadow = true
  instances.frustumCulled = false
  scene.add(instances)
  const contact = new T.InstancedMesh(
    new T.PlaneGeometry(1.03, 0.78).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      vertexShader: `
        varying vec2 at;
        void main(){
          at=uv-.5;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 at;
        void main(){
          gl_FragColor=vec4(.042,.039,.032,.31*exp(-dot(at,at)*22.));
        }`,
    }),
    people.length,
  )
  contact.frustumCulled = false
  contact.count = instances.count = 0
  scene.add(contact)
  const clip = new T.Frustum(),
    bounds = new T.Sphere(new T.Vector3(), 3.4),
    matrix = new T.Matrix4()
  const beginContact = motionBuffers(contact)
  const beginShadow = motionBuffers(instances)
  return () => {
    beginContact()
    beginShadow()
    camera.updateMatrixWorld()
    clip.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      T.WebGLCoordinateSystem,
      camera.reversedDepth,
    )
    for (const { root, parts } of people) {
      bounds.center.copy(root.position)
      if (!root.visible || !clip.intersectsSphere(bounds)) continue
      root.updateMatrixWorld()
      matrix.copy(root.matrixWorld)
      matrix.elements[13] += 0.009
      contact.setMatrixAt(contact.count++, matrix)
      for (const { o, local } of parts) {
        if (!o.visible || !o.parent.visible) continue
        instances.setMatrixAt(instances.count++, matrix.multiplyMatrices(o.matrixWorld, local))
      }
    }
    instances.instanceMatrix.needsUpdate = true
    contact.instanceMatrix.needsUpdate = true
  }
}
