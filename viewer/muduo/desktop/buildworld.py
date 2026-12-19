"""Assemble BNU v2 campus into spatial batches for a first-person desktop game."""
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
from collections import defaultdict
from pathlib import Path
import numpy as np, json, subprocess as sp, struct, sys, math
import decode
from stations import *
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
Path('cache').mkdir(exist_ok=True)
D=np.dtype([('xyz','<f4',3),('n','i1',3),('m','u1'),('col','u1',3),('ao','u1'),('uv','<u2',2)])
ident=np.eye(4,dtype='f4')[:3]
def vertices(p,n,c,kind,uv=None):
 a=np.empty(len(p),D)
 a['xyz']=p;a['n']=np.rint(np.clip(n,-1,1)*127);a['m']=kind;a['col']=np.clip(c,0,255);a['ao']=255
 if uv is None:a['uv']=0
 else:a['uv']=np.rint(np.clip(uv,0,1)*65535)
 return a

def color(material,name):
 pb=material.get('pbrMetallicRoughness',{})
 base=pb.get('baseColorFactor',[.46,.44,.38])[:3]
 c=255*np.power(base,1/2.2)
 tag=material['name'];m=0
 if '旗面' in tag:m=5
 elif any(v in tag for v in ['草地','草坪','草茬','地被草']):m=2
 elif any(v in tag for v in ['沥青','车道','街道铺地','青灰细砾','道路 | 补口','砂砾']):m=3
 elif '窗玻' in tag or '馆玻' in tag or '玻璃' in tag or 'Glazing' in tag or 'glass' in tag.lower() or material.get('extras',{}).get('transmission',0)>.1:m=4
 elif ('铜' in tag or '金箔' in tag or '不锈钢' in tag or pb.get('metallicFactor',0)>.65):m=7
 elif any(v in tag for v in ['通铺','大阶','路缘','地砖','石材','花岗','混凝土','广场','芝麻','麻石','斧剁','铺地','砂岩','水刷','灰浆','墙身','荔枝面','花钢','火烧','石英','挂板','饰面','散水','磨石','台面','预制','广场横道']):m=1
 elif '砖' in tag or '瓷片' in tag:m=8
 if '白色' in tag and '灯' in tag:m=9
 if '铜' in tag and '紫铜' in tag:c*=np.array([1.,1.03,1.08])
 if '铎背' in name:c*=1.31
 return c,m

def ratio(name,m,n):
 if '锤揲篆书'in name:return .13
 if '铎乳'in name or '贯杆'in name:return .13
 if '回纹'in name or '碑记'in name:return .38
 if '格栅'in name or '路缘'in name:return .25
 if '字'in name or '木铎'in name or '门牌'in name:return .69
 if '屋面'in m['name'] or '配件'in m['name']:return .14
 return .38 if n>1800 else .75

def static(layer):
 batches=defaultdict(list)
 for a in decode.iterload(layer,(-430,-510,278,168),ratio=ratio):
  name=a['name'];mat=a['mat'];p=a['p'];f=a['f'];n=a['n'];uv=a['uv']
  if layer=='ground' and a['node'] in [3,4] and len(f)>2500: pass
  if layer=='roads' and a['node']==3:continue
  if layer=='peony' and '植物'in name:continue
  c,m=color(mat,name)
  if layer=='bell'and '篆书'in name:
   c=np.broadcast_to(c,(len(p),3)).copy()
  # Keep each architectural component coherent; split widely spread details into tiles.
  span=np.ptp(p,axis=0)
  group=34.0
  if max(span[0],span[2])>55 and len(f)>260:
   center=p[f].mean(axis=1)
   ids=np.floor(center[:,0]/group).astype(int)*2048+np.floor(center[:,2]/group).astype(int)
   ids[np.ptp(p[f],axis=1).max(axis=1)>95]=-999999
   ix=np.argsort(ids);tags=ids[ix];bounds=np.flatnonzero(np.diff(tags))+1
   for chunk in np.split(ix,bounds):
    code=ids[chunk[0]]
    if code!=-999999:
     x,z=center[chunk[0]][[0,2]]
     if not (-440<x<310 and -545<z<178): continue
    used,fac=np.unique(f[chunk].ravel(),return_inverse=True)
    batches[code].append((vertices(p[used],n[used],c[used] if c.ndim==2 else c,m,uv[used] if uv is not None else None),fac.reshape(-1,3)))
  else:
   loc=(p.min(0)+p.max(0))*.5;code=round(loc[0]/group)*2048+round(loc[2]/group)
   batches[code].append((vertices(p,n,c,m,uv),f))
 for key,items in batches.items():
  points,tri=merge(items)
  yield points,tri,ident[None],380

def merge(items):
 off=0;vs=[];fs=[]
 for v,f in items:
  vs.append(v);fs.append(f+off);off+=len(v)
 return np.concatenate(vs),np.concatenate(fs).astype('<u4')

def life():
 # Retain authored bike racks, benches and vehicles. Characters belong to the case file.
 g=decode.GLB('life')
 for index,node,t in g.nodes():
  if 'Walker' in node['name']:continue
  ext=node.get('extensions')
  lim=58 if 'Parked' in node['name'] else 124
  mats=np.asarray([m[:3] for _,m in g.instances(node,t) if -320<m[0,3]<200 and -402<m[2,3]<90])
  if not len(mats): continue
  items=[]
  for prim in g.g['meshes'][node['mesh']]['primitives']:
   att=prim['attributes'];p=g.acc(att['POSITION']);n=g.acc(att['NORMAL'])
   f=g.acc(prim['indices']).reshape(-1,3);f=decode.simplify(p,f,.32)
   used,fac=np.unique(f.ravel(),return_inverse=True)
   c,m=color(g.g['materials'][prim['material']],node['name'])
   items.append((vertices(p[used],n[used],c,m),fac.reshape(-1,3)))
  a,b=merge(items)
  yield a,b,mats,lim

def extras():
 import landmarks
 for k in [1,2,3,5]:
  obj=[]
  for p,n,f,c,t in landmarks.build(k):
   if n is None:
    tri=p[f];n=decode.normalize(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]));p=tri.reshape(-1,3);n=np.repeat(n,3,axis=0);f=np.arange(len(p)).reshape(-1,3)
   obj.append((vertices(p,n,c,7 if 'bronze'in t else 1 if t in ('stone','masonry','rock') else 0),f))
  mat=ident.copy();mat[:,3]=sites[k]
  a,b=merge(obj)
  yield a,b,mat[None],180
 for p,n,f,c,kind in props():
  yield vertices(p,n,c,kind),f,ident[None],60

 # The lectern, bell and memorial are separate from the campus layers.
 from seat_props import story_props
 from classroom import memory_room
 from reading_room import archive_room
 from north_garden import garden_details
 from itertools import chain
 for p,n,f,c,kind,xyz,far in chain(story_props(), memory_room(), archive_room(), garden_details()):
  mat=ident.copy();mat[:,3]=xyz
  yield vertices(p,n,c,kind),f,mat[None],far

def leaves():
 import foliage
 for p,n,f,c,kind,mats,uv in foliage.batches():
  a=vertices(p,n,c,kind,uv)
  yield a,f,mats,192 if np.ptp(p,axis=0).max()>3 else 79
def stage(layer,batches):
 nv=nf=ni=nb=0
 path=Path('cache',layer+'.mesh')
 with open(path.with_suffix('.partial'),'wb') as out:
  for v,f,mats,far in batches:
   if not len(v) or not len(f) or not len(mats):continue
   mn=v['xyz'].min(0);mx=v['xyz'].max(0)
   mid=(mn+mx)*.5;half=(mx-mn)*.5
   mats=np.array(mats,dtype='<f4').reshape(-1,3,4)
   origin=mats[:,:,:3]@mid+mats[:,:,3]
   radius=np.linalg.norm(abs(mats[:,:,:3])@half,axis=1)
   data=np.concatenate([origin,radius[:,None],mats.reshape(-1,12)],axis=1).astype('<f4')
   assert np.isfinite(data).all() and f.max()<len(v)
   out.write(struct.pack('<IIIf',len(v),f.size,len(data),far));out.write(v.tobytes());out.write(f.astype('<u4').tobytes());out.write(data.tobytes())
   nv+=len(v);nf+=len(f);ni+=len(data);nb+=1
 path.with_suffix('.partial').replace(path)
 print(layer,nb,'batches',ni,'instances',nv,'vertices',nf,'faces',round(path.stat().st_size/1e6,2),'MB',flush=True)

layers='bell hall library academy district square ground roads gate street details life science homes north peony extras leaves'.split()
def rebuild(sub):
 for k in sub:
  if k=='leaves':stage(k,leaves())
  elif k=='extras':stage(k,extras())
  elif k=='life':stage(k,life())
  else:stage(k,static(k))
def join():
 vs=[];fs=[];ins=[];cmds=[];vo=io=fo=0
 for k in layers:
  path=Path('cache',k+'.mesh')
  if not path.exists():print('missing',k);continue
  with open(path,'rb') as fp:
   while header:=fp.read(16):
    nv,idx,ni,far=struct.unpack('<IIIf',header)
    vs.append(fp.read(nv*24))
    fs.append((np.frombuffer(fp.read(idx*4),'<u4')+vo).tobytes())
    ins.append(fp.read(ni*64))
    cmds.append(struct.pack('<IIIf',fo,idx,io,far))
    fo+=idx;io+=ni;vo+=nv
 with open('cache/world.bin','wb') as out:
  out.write(struct.pack('<4I',vo,fo,io,len(cmds)))
  for arr in [vs,fs,ins,cmds]:out.writelines(arr)
 print('assembled',vo,fo//3,io,len(cmds),flush=True)
if __name__=='__main__':
 args=sys.argv[1:]
 if not args:rebuild(layers);join()
 elif args==['join']:join()
 else:rebuild(args)
