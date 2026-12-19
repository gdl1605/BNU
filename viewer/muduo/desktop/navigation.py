"""Bake the pedestrian surface for Nightwalk from BNU v2 model triangles.

nav.bin stores 1920 rows of 2000 little-endian int16 samples. World metres
use glTF (+X east, +Y height, +Z south). Index [int((z+409)*4),int((x+310)*4)].
Surface values are centimetres. -32768 denotes solid or unreachable cells.
"""
from pathlib import Path
import ctypes as ct
import subprocess, os
import numpy as np
import scipy.ndimage as ndi
import decode

ROOT=Path(__file__).resolve().parent
CACHE=ROOT/'cache'
WIDTH,HEIGHT=2000,1920
BOUNDS=(-310.,-409.,190.,71.)
NO=-32768
LAYERS=('bell','square','street','gate','ground','roads','hall','academy','library',
        'district','details','science','homes','north')
def cell(x,z):return int((z+409)*4),int((x+310)*4)
def bake(layers=LAYERS):
    CACHE.mkdir(exist_ok=True)
    helper=CACHE/'navhelper.so'
    source=ROOT/'navhelper.cpp'
    if not helper.exists() or helper.stat().st_mtime<source.stat().st_mtime:
        subprocess.run(['g++','-std=c++17','-O3','-shared','-fPIC',str(source),'-o',str(helper)],check=True)
    api=ct.CDLL(str(helper));p=ct.c_void_p
    api.groundPass.argtypes=[p,ct.c_int,p,ct.c_float]
    api.bodyPass.argtypes=[p,ct.c_int,p,p]
    api.connect.argtypes=[p,ct.c_int,ct.c_int]
    for fn in [api.groundPass,api.bodyPass,api.connect]:fn.restype=None
    surf=np.full((HEIGHT,WIDTH),-999.,np.float32)
    block=np.zeros((HEIGHT,WIDTH),np.uint8)
    bodies=[]
    for layer in layers:
        if not (ROOT/'models'/(layer+'.glb')).exists():
            if layer in ('science','homes','north'):continue
            raise FileNotFoundError(layer+'.glb')
        n=0
        for chunk in decode.iterload(layer,bounds=BOUNDS):
            pos=chunk['p']
            if pos[:,1].min()>3.2 or pos[:,1].max()<-.15:continue
            t=pos[chunk['f']]
            close=(np.min(t[:,:,1],1)<3.2)&(np.max(t[:,:,1],1)>-.15)
            close &= (np.min(t[:,:,0],1)<190.5)&(np.max(t[:,:,0],1)>-310.5)
            close &= (np.min(t[:,:,2],1)<71.5)&(np.max(t[:,:,2],1)>-409.5)
            t=np.ascontiguousarray(t[close],np.float32)
            if not len(t):continue
            n+=len(t)
            # Ground surfaces are chosen by model role, not height alone. This
            # keeps wall ledges and bollards from being mistaken for steps.
            node=chunk['node'];material=chunk['mat']['name']
            cap=None
            if layer in ('ground','roads'):cap=.20
            if layer=='square' and node in (3,4,5,6,8,9):cap=.20
            if layer=='hall' and node in (165,166,167,168):cap=.37
            if layer=='academy' and node==2 and material.endswith(('白麻石','墙裙','水泥线脚')):cap=1.16
            if layer=='library' and node in (20,26,37,44) and ('广场' in material or '道边石' in material or '坡地' in material or '洞口压边' in material or '拉丝钢' in material):cap=.39
            if cap is not None:api.groundPass(t.ctypes.data,len(t),surf.ctypes.data,cap)
            if t[:,:,1].max()>.16:bodies.append(t[t[:,:,1].max(axis=1)>.16])
        print('processed',layer,n,'low triangles',flush=True)
    surf[surf<-.15]=0
    for t in bodies:
        api.bodyPass(t.ctypes.data,len(t),surf.ctypes.data,block.ctypes.data)
    # Do not enter the fenced monument, the raised flower bed or the flag base.
    def obstacle(x0,z0,x1,z1):
        j,i=cell(x0,z0);b,a=cell(x1,z1);block[j:b+1,i:a+1]=1
    obstacle(-49.83,-18.44,-38.96,-4.76)
    obstacle(-3.3,-32.72,3.3,-26.18)
    # A 25cm skin prevents an eye-level camera from grazing walls at corners.
    solid=ndi.maximum_filter(block,size=3,mode='constant',cval=1)
    nav=np.rint(surf*100).astype('<i2')
    nav[solid.astype(bool)]=NO
    nav[[0,-1],:]=NO;nav[:,[0,-1]]=NO
    r,c=cell(-35.,-12.)
    if nav[r,c]==NO:raise RuntimeError('Flood seed blocked')
    api.connect(nav.ctypes.data,r*WIDTH+c,30)
    return nav

def stats(nav):
    ok=nav!=NO
    print('reachable',ok.sum(), 'of',nav.size, '%.1f%%'%(100*ok.mean()),'Y cm',nav[ok].min(),nav[ok].max())
    points=[(-35,-12),(-38,-12),(-51,-12),(-44,-4),(-44,-19),(-44,-11.6),(0,0),
      (0,-124),(0,-126.5),(0,-127.5),(0,-141),(0,-315),(-18,-331),(0,-301),
      (0,-300),(0,-299),(0,-294),(0,-230),(0,-239),(0,-240),(0,-241),(0,-286),
      (-240,-216),(-240,-221.25),(-240,-222.5),(-240,-224),(-240,-226),(-240,-228),(-240,-231),
      (113,-131),(-116,-270),(163,33)]
    print('metres (east, south): centimetres above datum, X=blocked')
    for x,z in points:
        y=int(nav[cell(x,z)])
        print((x,z),y if y!=NO else 'X')
    for x,z0,z1 in [(0,-313,-289),(0,-245,-225),(-240,-233,-214),(0,-136,-121),(-36,-23,-2)]:
        row=nav[cell(x,z0)[0]:cell(x,z1)[0],cell(x,z0)[1]]
        runs=np.r_[0,np.flatnonzero(np.diff(row))+1]
        print('transect x=',x,[(z0+t*.25,'X' if row[t]==NO else int(row[t])) for t in runs])
    # Wall integrity and reachability tests on both sides of the bell, plus the
    # two library approaches and the step-free approach to Jingshi Academy.
    for x,z in [(-36,-12),(-51,-12),(-44,-4),(-44,-19),(0,-315),(0,-230),(-240,-216)]:
        assert nav[cell(x,z)]!=NO,(x,z)
    assert nav[cell(-44,-12)]==NO
    return int(ok.sum())
if __name__=='__main__':
    out=bake()
    stats(out)
    temp=CACHE/'nav.tmp';out.tofile(temp);os.replace(temp,ROOT/'nav.bin')
