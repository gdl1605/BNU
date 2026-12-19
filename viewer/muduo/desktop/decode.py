"""BNU v2 meshopt GLB import. World axes: +X east, +Y up, +Z south.

load(layer, bounds=None, ratio=1.0) produces a list of world-space primitives.
iterload() yields them instead. bounds=(xmin,zmin,xmax,zmax) culls whole
instances. ratio may be a number or function (node_name,material,nfaces)->ratio.
Array shapes: p,n are Nx3 float32, uv is Nx2 float32 or None; f is Mx3 uint32.
Instances can share f, uv and material objects; treat these fields as read-only.
"""
from pathlib import Path
import ctypes as C
import json, os, struct, subprocess
import numpy as np

ROOT=Path(__file__).resolve().parent
MESH=ROOT/'meshopt'
LIB=MESH/'libmesh.so'

def build():
    inputs=['allocator','vertexcodec','indexcodec','vertexfilter','simplifier','indexgenerator','vfetchoptimizer']
    out=LIB.with_suffix('.tmp'+str(os.getpid()))
    subprocess.run(['g++','-std=c++17','-O3','-fPIC','-DNDEBUG','-shared',
                    '-Wl,--no-undefined',*[i+'.cpp' for i in inputs],'-o',str(out)],cwd=MESH,check=True)
    out.replace(LIB)

if not LIB.exists():
    build()

_lib=C.CDLL(str(LIB))
_ptr=C.c_void_p
_sz=C.c_size_t
def bind(symbol,args,ret):
    func=getattr(_lib,'meshopt_'+symbol)
    func.argtypes=args
    func.restype=ret
    return func

_decoders={k:bind('decode'+s,[_ptr,_sz,_sz,C.c_char_p,_sz],C.c_int) for k,s in
           [('TRIANGLES','IndexBuffer'),('ATTRIBUTES','VertexBuffer'),('INDICES','IndexSequence')]}
_filters={k:bind('decodeFilter'+s,[_ptr,_sz,_sz],None) for k,s in
          [('OCTAHEDRAL','Oct'),('QUATERNION','Quat'),('EXPONENTIAL','Exp')]}
_simple=bind('simplify',[_ptr,_ptr,_sz,_ptr,_sz,_sz,_sz,C.c_float,C.c_uint,_ptr],_sz)
_dtypes={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
_dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}

def simplify(p,f,ratio,error=1.0):
    """Return reduced uint32 triangle indices referring to p, preserving seams."""
    p=np.ascontiguousarray(p,dtype=np.float32).reshape(-1,3)
    f=np.ascontiguousarray(f,dtype=np.uint32).reshape(-1,3)
    if ratio>=1 or not len(f):return f
    if ratio<=0:return f[:0]
    if f.max()>=len(p):raise ValueError('Out of bounds triangle')
    out=np.empty_like(f)
    count=_simple(out.ctypes.data,f.ctypes.data,f.size,p.ctypes.data,len(p),12,
                  max(1,int(len(f)*ratio))*3,error,0,None)
    return out[:count//3].copy() if count else f[:1].copy()

def transform(t=(0,0,0),r=(0,0,0,1),s=(1,1,1)):
    x,y,z,w=map(float,r)
    f=2/(w*w+x*x+y*y+z*z)
    m=np.eye(4)
    m[:3,:3]=np.array([[1-f*(y*y+z*z),f*(x*y-z*w),f*(x*z+y*w)],
                      [f*(x*y+z*w),1-f*(x*x+z*z),f*(y*z-x*w)],
                      [f*(x*z-y*w),f*(y*z+x*w),1-f*(x*x+y*y)]])*s
    m[:3,3]=t
    return m

def normalize(v):
    norm=np.sqrt(np.einsum('ij,ij->i',v,v))
    v/=np.maximum(1e-28,norm[:,None])
    return v

class GLB:
    def __init__(self,layer):
        path=Path(layer)
        if not path.suffix:path=ROOT/'models'/(path.name+'.glb')
        with path.open('rb') as fh:
            head=fh.read(20)
            if len(head)!=20:raise ValueError('Incomplete GLB '+str(path))
            magic,ver,size,gl,kind=struct.unpack('<4sIII4s',head)
            if magic!=b'glTF' or ver!=2 or kind!=b'JSON' or os.fstat(fh.fileno()).st_size!=size:
                raise ValueError('Incomplete or unsupported GLB '+str(path))
            self.g=json.loads(fh.read(gl))
            length,kind=struct.unpack('<I4s',fh.read(8))
            if kind!=b'BIN\0' or length+gl+28!=size:raise ValueError('Invalid binary chunk')
            self.bin=fh.read(length)
        self.views={}
        self.arrays={}
    def view(self,idx):
        if idx not in self.views:
            v=self.g['bufferViews'][idx]
            m=v.get('extensions',{}).get('EXT_meshopt_compression')
            if not m:
                start=v.get('byteOffset',0)
                buf=self.bin[start:start+v['byteLength']]
            else:
                start=m.get('byteOffset',0)
                mode=m['mode'];count=m['count'];stride=m['byteStride']
                if count*stride!=v['byteLength'] or stride not in range(1,257) or count*stride>2**30:
                    raise ValueError('Invalid size')
                if mode=='ATTRIBUTES' and stride%4:raise ValueError('Bad attribute size')
                if mode!='ATTRIBUTES' and (stride not in (2,4) or (mode=='TRIANGLES' and count%3)):raise ValueError('Bad indices')
                raw=self.bin[start:start+m['byteLength']]
                buf=np.empty(count*stride,dtype=np.uint8)
                code=_decoders[mode](buf.ctypes.data,count,stride,raw,len(raw))
                if code:raise ValueError('meshopt decode failed: %d'%code)
                filt=m.get('filter','NONE')
                if filt!='NONE':_filters[filt](buf.ctypes.data,count,stride)
            self.views[idx]=buf
        return self.views[idx]
    def acc(self,idx):
        if idx not in self.arrays:
            a=self.g['accessors'][idx]
            v=a['bufferView'];dt=np.dtype(_dtypes[a['componentType']]);dims=_dims[a['type']]
            stride=self.g['bufferViews'][v].get('byteStride',dims*dt.itemsize)
            ar=np.ndarray((a['count'],dims),dt,self.view(v),offset=a.get('byteOffset',0),strides=(stride,dt.itemsize))
            if a.get('normalized'):
                ar=np.maximum(ar.astype(np.float32)/np.float32(np.iinfo(dt).max),np.float32(-1))
            self.arrays[idx]=ar
        return self.arrays[idx]
    def nodes(self):
        g=self.g
        def visit(idx,parent):
            node=g['nodes'][idx]
            local=(np.array(node['matrix']).reshape(4,4).T if 'matrix' in node else
                   transform(node.get('translation',(0,0,0)),node.get('rotation',(0,0,0,1)),node.get('scale',(1,1,1))))
            m=parent@local
            if 'mesh' in node:yield idx,node,m
            for child in node.get('children',[]):yield from visit(child,m)
        for idx in g['scenes'][g.get('scene',0)]['nodes']:yield from visit(idx,np.eye(4))
    def instances(self,node,m):
        ext=node.get('extensions',{}).get('EXT_mesh_gpu_instancing')
        if not ext:
            yield 0,m
            return
        a={k:self.acc(v) for k,v in ext['attributes'].items()}
        for i in range(len(next(iter(a.values())))):
            yield i,m@transform(a['TRANSLATION'][i] if 'TRANSLATION' in a else (0,0,0),
                               a['ROTATION'][i] if 'ROTATION' in a else (0,0,0,1),
                               a['SCALE'][i] if 'SCALE' in a else (1,1,1))
    def chunks(self,bounds=None,ratio=1.0):
        g=self.g
        for idx,node,m in self.nodes():
            mesh=g['meshes'][node['mesh']]
            name=node.get('name',mesh.get('name',''))
            local=[];extents=[];compact={}
            for j,a in enumerate(mesh['primitives']):
                if a.get('mode',4)!=4:raise ValueError('Expected triangles')
                attr=a['attributes']
                p=self.acc(attr['POSITION']);n=self.acc(attr['NORMAL'])
                f=np.ascontiguousarray(self.acc(a['indices']),dtype=np.uint32).reshape(-1,3)
                uv=self.acc(attr['TEXCOORD_0']) if 'TEXCOORD_0' in attr else None
                mat=g['materials'][a['material']] if 'material' in a else {'name':'default'}
                if len(f) and f.max()>=len(p):raise ValueError('Out of bounds triangle')
                scale=ratio(name,mat,len(f)) if callable(ratio) else ratio
                if not len(f) or scale<=0:continue
                # glTF material partitions often share one large position accessor.
                # Pack only a primitive's referenced vertices.
                if scale<1:f=simplify(p,f,scale)
                used,f=np.unique(f.ravel(),return_inverse=True)
                p=p[used];n=n[used];uv=uv[used] if uv is not None else None
                f=f.reshape(-1,3).astype(np.uint32)
                local.append((j,p,n,f,uv,mat))
                if bounds is not None:extents.append([p.min(axis=0),p.max(axis=0)])
            if not local:continue
            if bounds is not None:
                small,big=np.min(extents,axis=(0,1)),np.max(extents,axis=(0,1))
                center,half=(small+big)/2,(big-small)/2
            for instance,world in self.instances(node,m):
                r=world[:3,:3];t=world[:3,3]
                if bounds is not None:
                    c=r@center+t;d=abs(r)@half
                    if (c[0]+d[0]<bounds[0] or c[2]+d[2]<bounds[1] or c[0]-d[0]>bounds[2] or c[2]-d[2]>bounds[3]):continue
                det=np.linalg.det(r)
                if abs(det)<1e-18:continue
                nm=np.linalg.inv(r).astype('f4')
                rt=r.T.astype('f4');t=t.astype('f4')
                for j,p,n,f,uv,mat in local:
                    wp=p@rt+t
                    if bounds is not None and len(local)>1 and (wp[:,0].max()<bounds[0] or wp[:,0].min()>bounds[2] or wp[:,2].max()<bounds[1] or wp[:,2].min()>bounds[3]):continue
                    yield dict(name=name,mat=mat,p=wp,n=normalize(n@nm),f=f if det>0 else f[:,[0,2,1]].copy(),uv=uv,node=idx,primitive=j,instance=instance)

def iterload(layer,bounds=None,ratio=1.0):
    yield from GLB(layer).chunks(bounds,ratio)
def load(layer,bounds=None,ratio=1.0):
    return list(iterload(layer,bounds,ratio))

if __name__=="__main__":
    import sys
    for layer in sys.argv[1:]:
        lo=np.full(3,np.inf);hi=-lo
        total=0;cnt=0
        for a in iterload(layer):
            lo=np.minimum(lo,a['p'].min(axis=0));hi=np.maximum(hi,a['p'].max(axis=0))
            total+=len(a['f']);cnt+=1
            assert np.isfinite(a['p']).all() and np.isfinite(a['n']).all()
            assert a['f'].max()<len(a['p'])
        print(layer,cnt,total,'triangles',lo.round(3),hi.round(3),flush=True)
