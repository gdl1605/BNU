import json,struct,glob,os
def read(p):
 with open(p,'rb')as f:
  hdr=f.read(20)
  if len(hdr)<20:return
  _,_,size,n,_=struct.unpack('<5I',hdr)
  if os.stat(p).st_size!=size:return
  return json.loads(f.read(n))
if __name__=='__main__':
 for p in sorted(glob.glob('models/*.glb')):
  d=read(p)
  if d:
   print(p,len(d['nodes']),len(d['materials']),list(v['name'] for v in d['nodes'])[:5])
   with open(p+'.txt','w')as o:
    for i,n in enumerate(d['nodes']):
     prim=d['meshes'][n['mesh']]['primitives'];tri=sum(d['accessors'][q['indices']]['count']for q in prim)//3
     if n.get('extensions'):cnt=d['accessors'][n['extensions']['EXT_mesh_gpu_instancing']['attributes']['TRANSLATION']]['count']
     else:cnt=1
     print(i,n['name'],cnt,tri,round(tri*cnt/1000),', '.join(d['materials'][q['material']]['name']for q in prim)[:150],file=o)
