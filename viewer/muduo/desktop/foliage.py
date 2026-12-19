"""Runtime-oriented vegetation from Xiang-Sanshan's BNU v2 mesh prototypes.

Retains the placement transforms, cleans up trunk meshes, and samples a
stratified density of leafy sprays directly from the original foliage. Leaf
cards have fixed physical orientations, not camera-facing billboards.
"""
import numpy as np
from decode import GLB, simplify

def _unit(v):
    return v / np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-7)

def mask():
    """Single-channel shader cutout of a compound, ramified spray (R8)."""
    rng=np.random.default_rng(7134)
    y,x=np.mgrid[-1:1:256j,-1:1:256j]
    a=np.zeros(x.shape,np.float32)
    def stroke(start,end,w,blade=False):
        d=end-start
        norm=float(np.linalg.norm(d))
        u=(x-start[0])*(d[0]/norm)+(y-start[1])*(d[1]/norm)
        v=(y-start[1])*(d[0]/norm)-(x-start[0])*(d[1]/norm)
        t=np.clip(u/norm,0,1)
        if blade:
            # Slightly curved, tapered blades with serrated edges.
            profile=np.sin(np.pi*t)
            r=(.93+.07*np.sin(66*t))*np.power(profile.clip(0),.79)
            offset=profile*w*rng.uniform(-.41,.41)
            value=np.minimum(np.minimum(u,norm-u),w*r-np.abs(v-offset))
        else:
            value=np.minimum(np.minimum(u+w,norm+w-u),w*(1-.27*t)-np.abs(v))
        np.maximum(np.clip(.5+value*97,0,1),a,out=a)
    base=np.array([.0,-.89])
    tip=np.array([.07,.71])
    stroke(base,tip,.024)
    def spray(st,en,l):
        d=en-st; tangent=np.arctan2(d[1],d[0])
        stroke(st,en,.014)
        for sign in (-1,1):
            for i in range(5):
                t=.07+i*.195+rng.uniform(-.05,.05)
                b=st+t*d
                theta=tangent+sign*rng.uniform(.56,1.46)
                axis=np.array([np.cos(theta),np.sin(theta)])
                rad=l*rng.uniform(.73,1.19)*(1.-.16*t)
                stroke(b,b+axis*rad,rad*rng.uniform(.17,.28),True)
        stroke(st+.82*d,en+_unit(d)*l*.65,l*.21,True)
    for i in range(5):
        for s in (-1,1):
            b=base+(.035+i*.171+(s+1)*.022)*(tip-base)
            top=-.65+i*.33+rng.uniform(-.07,.07)
            p=np.array([s*(.72-.72*(top**2))+.025,top])
            spray(b,p,.335)
    spray(base+(tip-base)*.62,tip,.335)
    a*=np.clip((1-np.maximum(abs(x),abs(y)))*25,0,1)
    return np.ascontiguousarray(a*255,dtype='u1')

def _source(g,node):
    prims=g.g['meshes'][node['mesh']]['primitives']
    # Every botany submesh uses a single shared P,N vertex stream.
    stream=prims[0]['attributes']
    assert all(q['attributes']['POSITION']==stream['POSITION'] for q in prims)
    p,n=(g.acc(stream[k]) for k in ('POSITION','NORMAL'))
    fs=[];cs=[]
    for q in prims:
        faces=g.acc(q['indices']).reshape(-1,3)
        fs.append(faces)
        lin=g.g['materials'][q['material']]['pbrMetallicRoughness']['baseColorFactor'][:3]
        cs.append(np.broadcast_to(255*np.power(lin,1/2.2),(len(faces),3)))
    return p,n,np.vstack(fs).astype('u4'),np.vstack(cs)

def _wood(p,n,f,c,name,rng):
    target=580 if 'far' in name else 1170
    if 'shrub' in name or 'hedge' in name:target=198
    col=np.zeros_like(p)
    col[f.ravel()]=np.repeat(c,3,axis=0)
    decimated=simplify(p,f,min(1,target/len(f)))
    if len(decimated)<target*.37:
        decimated=simplify(p,f,min(1,1.8*target/len(f)))
    used,ix=np.unique(decimated.ravel(),return_inverse=True)
    col=col[used]
    # Darken bark around the root and inner crown, retain painted lime.
    light=.87+np.clip(p[used,2:3],0,.70)*.16
    col=col*light*rng.uniform(.92,1.05,size=light.shape)
    return p[used],n[used],ix.reshape(-1,3).astype('u4'),np.clip(col,0,255).astype('u1'),np.zeros((len(used),2),'f4')

def _leaf(p,n,f,c,name,rng):
    auburn='maple' in name
    narrow='pine' in name or 'cedar' in name or 'cypress'in name
    low='shrub' in name or 'hedge' in name
    if 'grass' in name:
        # Blades are tiny; reduce them to six actual V-shaped grass tufts.
        heads=rng.uniform(-.116,.116,(6,3))
        heads[:,2]=0
        phi=rng.uniform(-np.pi,np.pi,6)
        off=np.column_stack((np.cos(phi),np.sin(phi),np.zeros(6)))*.036
        top=heads+.4*off
        top[:,2]=rng.uniform(.057,.141,6)
        cp=np.stack((heads-off,heads+off,top),axis=1).reshape(-1,3)
        cn=np.broadcast_to(np.array([0,0,1]),cp.shape)
        cc=np.tile([[61,76,38],[66,80,37],[121,137,60]],(6,1))
        return cp,cn,np.arange(18).reshape(-1,3),cc,np.zeros((18,2))
    count=692 if 'far' in name else 1480
    if 'cypress' in name:count=1000
    if low:count=298 if 'shrub' in name else 392
    lo,hi=np.min(p,axis=0),np.max(p,axis=0)
    spread=hi-lo
    # Stratify over the original leaf stream while retaining seasonal variety.
    choose=(rng.uniform(size=count)+np.arange(count))*(len(f)/count)
    index=choose.astype(int)
    triangles=f[index]
    center=p[triangles].mean(1)
    rel=(center-(lo+hi)/2)/spread*2
    angle=rng.uniform(0,np.pi*2,size=(count,1))
    normal=_unit(.40*n[triangles].mean(1)+rng.normal(0,.64,(count,3)))
    start=_unit(np.cross(normal,np.array([0,0,1.])))
    tangent=np.cross(normal,start)
    right=np.cos(angle)*start+np.sin(angle)*tangent
    up=np.cross(normal,right)
    # Preserve volume across the original crown. Finer cards in denser zones.
    length=(1.10 if low else 1.19)*np.sqrt((spread[0]*spread[1]+
              (spread[0]+spread[1])*spread[2])*(3.72/count))
    if narrow:length*=.83
    half=length*.5*rng.uniform(.70,1.25,(count,1))
    right*=half*rng.uniform(.76,1.14,(count,1))
    up*=half*rng.uniform(.83,1.21,(count,1))
    # Keep the silhouette and avoid detached, uniformly lit fringe polygons.
    center=center*.96+(hi+lo)[None,:]*.02
    cp=np.stack([center-right-up,center+right-up,center+right+up,center-right+up],1)
    basec=c[index].copy()
    if auburn:
        basec=basec*np.array([1.46,1.13,.88])+[19,10,3]
    else:
        basec=basec*np.array([1.12,1.03,1.03])+[5,7,3]
    # A simplified hemispherical light field prevents the hard split leaflet look.
    radius=np.linalg.norm(rel,axis=1,keepdims=True)
    ao=np.clip(.85+.20*rel[:,2:]+.18*(radius-.68),.57,1.10)
    basec*=ao*rng.uniform(.91,1.12,(count,1))
    cn=_unit(.70*rel+np.array([0.,0.,.67])+.29*normal)
    cn=_unit(cn[:,None,:]+.33*(cp-center[:,None,:])/half[:,None])
    # Taper inward and slightly warm the top of each spray.
    cc=(basec[:,None,:]*np.array([[[.86,.89,.89],[.9,.92,.9],[1.12,1.1,1.05],[1.07,1.06,1.02]]]))
    cf=((4*np.arange(count)[:,None])+np.array([[0,1,2,0,2,3]])).reshape(-1,3)
    uv=np.tile([[0,0],[1,0],[1,1],[0,1]],(count,1))
    return cp.reshape(-1,3),cn.reshape(-1,3),cf,np.clip(cc.reshape(-1,3),0,255),uv

def clear_sightlines(mats):
    """Only clear small viewing aprons of the newly introduced case objects."""
    keep=np.ones(len(mats),dtype=bool)
    x,z=mats[:,0,3],mats[:,2,3]
    # Front faces point south (+Z). Preserve the framing rows behind each prop.
    for cx,cz,left,right in [(156,-45,5.,5.),(112,-131,5.,5.),(-111,-271,6.2,5.)]:
        keep &= ~((x>=cx-left)&(x<=cx+right)&(z>=cz-3.5)&(z<=cz+15.))
    return keep

def batches():
    for layer in ('grove','hedge','trees','canopy'):
        g=GLB(layer)
        for idx,node,m in g.nodes():
            name=node['name']
            if any(s in name for s in ['flower','cosmos','salvia']):continue
            mats=np.array([world[:3] for _,world in g.instances(node,m)],dtype='f4')
            keep=np.all((mats[:,[0,2],3]>[-370,-470]) &
                        (mats[:,[0,2],3]<[240,120]),axis=1)
            if 'grass' not in name:keep&=clear_sightlines(mats)
            mats=mats[keep]
            if len(mats)==0:continue
            rng=np.random.default_rng(79553+idx*19+len(layer))
            wood='Wood' in name
            p,n,f,c,uv=(_wood if wood else _leaf)(*_source(g,node),name,rng)
            kind=0 if wood or 'grass' in name else 6
            yield (np.ascontiguousarray(p,'f4'),np.ascontiguousarray(n,'f4'),
                   np.ascontiguousarray(f,'u4'),np.ascontiguousarray(c,'u1'),kind,
                   np.ascontiguousarray(mats,'f4'),np.ascontiguousarray(uv,'f4'))

if __name__=='__main__':
    radii=np.array([(-44,-11),(-222,-210),(-110,-273),(157,-20),(0,-310),(113,-132)])
    nearby=np.zeros(len(radii),int);total=0;prototypes=0
    m=mask()
    print('cutout',m.shape,m.mean()/255)
    for i,(p,n,f,r,k,t,u) in enumerate(batches()):
        assert len(p)==len(n)==len(r)==len(u) and f.max()<len(p)
        assert np.isfinite(p).all() and np.isfinite(n).all()
        assert t.shape[1:]==(3,4)
        row=(((t[:,None,[0,2],3]-radii[None])**2).sum(-1)<110**2).sum(0)*len(f)
        nearby+=row;total+=len(t)*len(f);prototypes+=len(f)
        print(i,len(f),len(t),k,'input',p.min(0).round(1),p.max(0).round(1),'rgb',r.mean(0).round(0))
    print(prototypes,'unique faces;',total,'total;',nearby,'in 110m')
