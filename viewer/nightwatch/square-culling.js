import * as T from 'three';

// Keep the scene's original static transforms. Before each real camera pass,
// compact only the instances whose complete, padded metre bounds intersect
// that camera. There is no distance cut-off or change of silhouette.
export function cullCampus(scene,objects){
 const known=new Set(Object.entries(objects).filter(([k,o])=>o.geometry&&k!=='bell').map(([,o])=>o.geometry));
 const frustum=new T.Frustum(),pv=new T.Matrix4(),saved=new T.Matrix4().makeScale(0,0,0),xf=new T.Matrix4();
 const meshes=[],batches=[];
 for(const o of scene.children){
  if(!known.has(o.geometry)||!o.visible)continue;
  const g=o.geometry;
  // Quantized geometry already has the correct world-scale box from the
  // decoder. Only the float surfaces need a new bounding box.
  if(!g.boundingBox)g.computeBoundingBox();
  if(!o.isInstancedMesh){
   o.updateMatrixWorld(true);
   const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.26);
   meshes.push({o,box});o.frustumCulled=false;continue
  }
  if(o.instanceColor||o.count<2)continue;
  if(!o.boundingSphere)o.computeBoundingSphere();
  const boxes=[];
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,xf);
   boxes.push(g.boundingBox.clone().applyMatrix4(xf).expandByScalar(.35))
  }
  o.frustumCulled=false;
  const slot=Uint16Array.from(boxes,(_,i)=>i);
  const original=o.instanceMatrix.array.slice();
  // Chapter IV may be opened after a different camera has culled the
  // square. Its deck overlay must inspect all of the original placements.
  o.userData.campusMatrices=original;
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batches.push({o,boxes,slot,original})
 }
 const original=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,root,camera,...args){
  original.call(this,renderer,root,camera,...args);
  pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(saved.equals(pv))return;
  saved.copy(pv);
  frustum.setFromProjectionMatrix(pv,renderer.coordinateSystem,camera.reversedDepth);
  for(const {o,box}of meshes)o.visible=frustum.intersectsBox(box);
  for(const {o,boxes,slot,original} of batches){
   let n=0,dirty=false;
   const matrix=o.instanceMatrix;
   for(let i=0;i<boxes.length;i++){
    if(!frustum.intersectsBox(boxes[i]))continue;
    if(slot[n]!==i){
     slot[n]=i;matrix.array.set(original.subarray(i*16,i*16+16),n*16);dirty=true
    }
    n++
   }
   if(dirty)matrix.needsUpdate=true;
   o.count=n;o.visible=n>0
  }
 }
}
