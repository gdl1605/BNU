import * as T from 'three';

// Opaque layers share the depth buffer. Camera movement starts a new frame,
// then the stationary view accumulates the original instance geometry in batches.
export function progressive(renderer, world, camera, items, light) {
  const sphere = new T.Sphere(), matrix = new T.Matrix4();
  let work = [], frame;
  renderer.autoClear = false;

  function enqueue(mesh, frustum) {
    const cost = mesh.geometry.index.count/3;
    if (!mesh.isInstancedMesh) {
      if (frustum.intersectsObject(mesh)) work.push({mesh,cost});
      return;
    }
    const poses = mesh.userData.poses, visible = [];
    for (let offset=0;offset<poses.length;offset+=16) {
      matrix.fromArray(poses,offset).premultiply(mesh.matrixWorld);
      sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(matrix);
      if (light() && sphere.center.distanceTo(camera().position)>Math.max(125,camera().position.y*2)+sphere.radius) continue;
      if (frustum.intersectsSphere(sphere)) visible.push(offset);
    }
    const batch = Math.max(1,Math.floor(800000/cost));
    for (let start=0;start<visible.length;start+=batch) {
      const offsets = visible.slice(start,start+batch);
      work.push({mesh,offsets,cost:cost*offsets.length});
    }
  }

  function next() {
    const batch = [];
    let cost = 0;
    while (work.length && cost<850000) {
      const {mesh,offsets,cost:amount} = work[0];
      if (mesh.visible) break;
      work.shift();
      if (offsets) {
        const poses = mesh.userData.poses;
        offsets.forEach((offset,i)=>mesh.instanceMatrix.array.set(poses.subarray(offset,offset+16),16*i));
        mesh.count = offsets.length;
        mesh.instanceMatrix.needsUpdate = true;
      }
      mesh.visible = true;
      batch.push(mesh);
      cost += amount;
    }
    // The Three.js sky pass has depthTest=false. Paint it only with the base frame.
    if (batch.length) {
      const sky = world.background;
      world.background = null;
      renderer.render(world,camera());
      world.background = sky;
    }
    for (const mesh of batch) mesh.visible = false;
    frame = work.length ? requestAnimationFrame(next) : 0;
    if (!frame && items.every(i=>!i.loading && !i.error)) {
      document.getElementById('notice').hidden = true;
    }
  }

  const render = (frustum,reset)=>{
    if (reset) {
      cancelAnimationFrame(frame);
      frame = 0;
      work = [];
      for (const item of items) {
        item.queued = false;
        for (const m of item.meshes) m.visible = item.base;
      }
      renderer.clear();
      renderer.render(world,camera());
      for (const item of items) for (const m of item.meshes) m.visible = false;
    }
    for (const item of items) {
      if (!item.group.visible || item.base || item.queued || !item.ready || !frustum.intersectsBox(item.box)) continue;
      item.queued = true;
      for (const mesh of item.meshes) enqueue(mesh,frustum);
    }
    if (work.length && !frame) frame = requestAnimationFrame(next);
    return work.length;
  };
  render.cancel = () => { cancelAnimationFrame(frame); frame = 0; work = []; };
  return render;
}

export const baseLayers = ['ground','hall','square','bell','district','library','homes','north','stadium','academy','science','south','gate','garden','street'];
export const landmarks = ['square','hall','bell','library','academy','court','science','stadium','peony','garden','gate'];
export const focus = {
  square:[[-61,-19,0],[61,153,32]],
  stadium:[[-622,216,0],[-364,470,22]],
  gate:[[-10,-51,0],[10,-40,3]]
};
