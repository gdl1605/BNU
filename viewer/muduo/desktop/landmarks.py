"""Four local-space narrative landmarks, hand modelled for Nightwalk.

All parts use metres and face +Z. The sculptures are interpretive meshes for
gameplay, not scans or claims to duplicate real artworks. Lettering uses Noto
Serif CJK, Ma Shan Zheng and LXGW WenKai outlines (SIL Open Font License).
"""
import math,os,functools
from pathlib import Path
from collections import defaultdict
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from vtkmodules.vtkCommonCore import vtkPoints
from vtkmodules.vtkCommonDataModel import vtkPolyData,vtkCellArray,vtkImageData
from vtkmodules.vtkFiltersGeneral import vtkContourTriangulator
from vtkmodules.vtkFiltersCore import vtkFlyingEdges3D,vtkQuadricDecimation
from vtkmodules.util.numpy_support import numpy_to_vtk,vtk_to_numpy
pi=math.pi

def normalize(a):
    return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-14)
def profile(f,n):
    """Sweep between circular sections."""
    a=np.arange((f-1)*n,dtype=int);b=a+1-(a%n==n-1)*n
    return np.r_[np.c_[a,b,a+n],np.c_[b,b+n,a+n]]
def tfaces(polys):
    if not polys.GetNumberOfCells():return np.zeros((0,3),dtype=int)
    return vtk_to_numpy(polys.GetConnectivityArray()).copy().reshape(-1,3)

class Parts:
    def __init__(self,tag):
        self.parts=defaultdict(list);self.tag=tag
    def put(self,p,f,c,tag=None,smooth=False):
        p=np.asarray(p,float).reshape(-1,3);f=np.asarray(f,int).reshape(-1,3)
        if not len(f):return
        self.parts[(tuple(c),tag or self.tag,smooth)].append((p,f))
    def meshes(self):
        for (c,tag,smooth),rows in self.parts.items():
            offset=0;faces=[]
            for v,f in rows:
                faces.append(f+offset);offset+=len(v)
            p=np.concatenate([r[0] for r in rows])
            f=np.concatenate(faces)
            cross=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
            keep=np.einsum('ij,ij->i',cross,cross)>1.e-22
            f=f[keep]
            if not len(f):continue
            if smooth:
                norms=np.zeros_like(p)
                for a in f.T:np.add.at(norms,a,cross[keep])
                norms=normalize(norms)
                norms[np.linalg.norm(norms,axis=1)<0.1]=(0,1,0)
                normals=norms.astype(np.float32)
            else:
                p=p[f].reshape(-1,3)
                normals=np.repeat(normalize(cross[keep]),3,axis=0).astype(np.float32)
                f=np.arange(len(p)).reshape(-1,3)
            yield p.astype(np.float32),normals,f.astype(np.uint32),c,tag
    def box(self,center,size,color,b=.01,tag=None):
        w,h,d=np.asarray(size)/2
        b=min(b,.82*min(w,h,d))
        def ring(y,dx):
            x=w-dx;z=d-dx;a=min(b,x*.62,z*.62)
            return [(-x+a,y,z),(x-a,y,z),(x,y,z-a),(x,y,-z+a),
                    (x-a,y,-z),(-x+a,y,-z),(-x,y,-z+a),(-x,y,z-a)]
        p=np.asarray(ring(-h,b)+ring(-h+b,0)+ring(h-b,0)+ring(h,b))+center
        caps=np.array([(0,i,i+1) for i in range(1,7)])
        self.put(p,np.r_[profile(4,8),caps[:,::-1],caps+24],color,tag)
    def pipe(self,centers,radii,color,res=8,tag=None,taper=1.,smooth=True):
        p=np.asarray(centers,float);r=np.asarray(radii,float)
        if r.ndim==0:r=np.full(len(p),r)
        tangent=normalize(np.gradient(p,axis=0))
        init=np.array([1.,0.,0.]) if abs(tangent[0,0])<.9 else np.array([0.,1.,0.])
        axes=[]
        for a in tangent:
            init=normalize(init-np.dot(init,a)*a);axes.append(init)
        u=np.asarray(axes);v=np.cross(tangent,u)
        t=np.arange(res)*2*pi/res
        V=p[:,None]+r[:,None,None]*(np.cos(t)[None,:,None]*u[:,None]+taper*np.sin(t)[None,:,None]*v[:,None])
        self.put(V,profile(len(p),res),color,tag,smooth)
    def ball(self,c,r,color,seg=14,bands=10,tag=None):
        a=np.linspace(-pi*.5,pi*.5,bands+1)[:,None];b=np.arange(seg)*2*pi/seg
        v=np.stack([np.cos(a)*np.sin(b),np.sin(a)+b*0,np.cos(a)*np.cos(b)],axis=2)
        self.put(v*r+c,profile(bands+1,seg),color,tag,True)
    def loft(self,rows,c,res=24,wrinkle=None,tag=None):
        # (y, radius X, radius Z, center Z [, center X])
        t=np.arange(res)*2*pi/res
        out=[]
        for i,row in enumerate(rows):
            y,w,d,z=row[:4];x=row[4] if len(row)>4 else 0
            k=1. if wrinkle is None else wrinkle(t,y)
            out.append(np.c_[x+w*k*np.sin(t),y+t*0,z+d*k*np.cos(t)])
        self.put(np.asarray(out),profile(len(out),res),c,tag,True)
    def glyphs(self,txt,x,y,z,sz,color,step=1.05,vertical=False,slant=0.,tag='inscription',brush=False):
        dx,dy=(0,-step*sz) if vertical else (sz*step,0)
        for i,ch in enumerate(txt):
            if ch.isspace():continue
            v,f=glyph(ch,brush)
            V=v.copy()*sz
            V[:,0]+=slant*V[:,1];V[:,0]+=x+(i-(len(txt)-1)*.5)*dx
            V[:,1]+=y+(i-(len(txt)-1)*.5)*dy;V[:,2]+=z
            self.put(V,f,color,tag)

@functools.lru_cache(None)
def font():
    return TTFont(Path(os.getenv('NIGHTWALK_FONTS','/usr/share/fonts/opentype/noto'))/'NotoSerifCJK-Bold.ttc',fontNumber=2,lazy=True)
class Trace(BasePen):
    def __init__(self,gs):
        super().__init__(gs);self.groups=[]
    def _moveTo(self,a):
        self.groups.append([a])
    def _lineTo(self,a):
        self.groups[-1].append(a)
    def _curveToOne(self,b,c,d):
        a=self.groups[-1][-1]
        for t in (.35,.68,1):
            self._lineTo(tuple((1-t)**3*i+3*t*(1-t)**2*j+3*t*t*(1-t)*k+t**3*l for i,j,k,l in zip(a,b,c,d)))
    def _qCurveToOne(self,b,c):
        a=self.groups[-1][-1]
        for t in (.5,1):
            self._lineTo(tuple((1-t)**2*i+2*t*(1-t)*j+t*t*k for i,j,k in zip(a,b,c)))

@functools.lru_cache(None)
def brush_fonts():
    paths=[Path(__file__).with_name(name) for name in ('ink.ttf','hand.ttf')]
    return [TTFont(p,lazy=True) for p in paths if p.is_file()]

@functools.lru_cache(None)
def glyph(ch,brush=False):
    ft=font()
    if brush:
        # The ink font only covers the simplified form of 園.
        ft=next((f for f in brush_fonts() if ord(ch) in f.getBestCmap()),ft)
    gs=ft.getGlyphSet()
    pen=Trace(gs);gs[ft.getBestCmap()[ord(ch)]].draw(pen)
    pts=vtkPoints();lines=vtkCellArray()
    for contour in pen.groups:
        v=np.array(contour,float)
        v=v[np.linalg.norm(v-np.roll(v,1,axis=0),axis=1)>.01]
        if len(v)<3:continue
        ids=[pts.InsertNextPoint(float(x),float(y),0.) for x,y in v]
        for a,b in zip(ids,ids[1:]+ids[:1]):
            lines.InsertNextCell(2,(a,b))
    data=vtkPolyData();data.SetPoints(pts);data.SetLines(lines)
    tri=vtkContourTriangulator();tri.SetInputData(data);tri.Update()
    faces=tfaces(tri.GetOutput().GetPolys())
    p=np.array(vtk_to_numpy(tri.GetOutput().GetPoints().GetData()),float)
    p=(p-(p.min(axis=0)+p.max(axis=0))*.5)/float(ft['head'].unitsPerEm)
    z=np.cross(p[faces[:,1]]-p[faces[:,0]],p[faces[:,2]]-p[faces[:,0]])[:,2]
    faces[z<0]=faces[z<0,::-1]
    return p,faces

def stonebase(m,rows,y=0):
    for w,d,h,b,c in rows:
        m.box((0,y+h/2,0),(w,h,d),c,b)
        y+=h
    return y

def stele(m):
    a=(207,202,190);b=(172,167,157);c=(226,223,214);d=(126,126,119);e=(54,53,49)
    stonebase(m,[(3.5,2.,.14,.019,b),(3.13,1.68,.14,.017,a),(2.18,.97,.14,.016,b),
                 (1.93,.81,.06,.008,d),(1.8,.74,.16,.021,a),(1.98,.89,.08,.014,c),
                 (1.49,.46,2.17,.018,a),(1.59,.61,.06,.009,d),(1.68,.68,.06,.012,c),
                 (1.8,.76,.12,.022,b),(1.66,.64,.07,.018,c)])
    m.box((0,1.53,.235),(1.235,1.449,.023),b,.008)
    m.box((0,1.53,.246),(1.197,1.410,.018),c,.006)
    for side in (-1,1):
        m.box((side*.666,1.535,.235),(.044,1.52,.032),c,.009)
        m.box((side*.67,2.59,.233),(.032,.51,.027),b,.008)
    for y in (.78,2.282,2.837):
        m.box((0,y,.234),(1.375,.036,.028),c,.005)
    m.glyphs('浩然正气',0,2.572,.245,.284,e,1.125,slant=.065)
    m.glyphs('五四纪念碑',0,2.058,.263,.127,(82,82,75),1.25)
    # Short chronological inscriptions identify the in-game landmark.
    for j,s in enumerate(('一九一九年五月四日','一九八四年建亭','一九九二年立碑','二〇〇四年复建')):
        m.glyphs(s,0,1.795-.208*j,.262,.076,e,1.22)
    m.glyphs('北京师范大学',0,.981,.263,.053,e,1.32)
    m.box((0,1.907,.265),(.815,.006,.003),d,.0008)

def _leaf(m,p,d,width,tint):
    """Fold a leaf along its midrib. The scene shader draws both sides."""
    u=normalize(np.cross(d,[0.,.56,1.]))*width
    a=p+.39*d
    ridge=a+(0,width*.47,width*.23)
    m.put([p,a-u,ridge,a+u,p+d],[(0,1,2),(2,1,4),(0,2,3),(3,2,4)],tint,'leaf')

def _shrubs(m,rng,center,radii,count):
    # Low clipped boxwood. The darker core fills gaps between sprays of leaves.
    palette=[(44,70,42),(56,84,44),(73,100,46),(91,115,57),(113,136,66)]
    rx,ry,rz=radii
    for t in (-.57,0,.57):
        m.ball(np.add(center,(t*rx,0,0)),(.46*rx,ry,rz),palette[0],8,4,'leaf')
    for i in range(count):
        a=rng.uniform(-pi,pi);b=rng.uniform(-.38,1.44)
        x=rng.uniform(-.64,.64)+.41*math.cos(a)*math.cos(b)
        p=np.add(center,(rx*x,ry*math.sin(b),rz*math.sin(a)*math.cos(b)))
        for j in (-1,1):
            d=np.array([.12*j,.08+.06*math.sin(b),.06*math.sin(a)])+rng.uniform(-.045,.045,3)
            _leaf(m,p,d,rng.uniform(.028,.054),palette[rng.integers(1,5 if b>.3 else 3)])

def motto(m):
    black=(34,37,39);rim=(61,65,64);granite=(106,101,94)
    stonebase(m,[(3.37,1.59,.103,.011,granite),(3.13,1.33,.094,.012,rim),
                 (2.92,1.09,.153,.017,black),(2.68,.88,.066,.008,rim)])
    m.box((0,1.95,0),(2.49,3.10,.598),black,.026,'bronze_polished')
    for x,s in ((.55,'学为人师'),(-.55,'行为世范')):
        m.glyphs(s,x,1.95,.304,.675,(255,197,75),1.04,vertical=True,tag='bronze_gold',brush=True)
    rng=np.random.default_rng(1996)
    for side in (-1,1):
        x=side*2.452
        m.box((x,.046,0),(1.78,.128,1.36),granite,.018)
        m.box((x,.125,0),(1.66,.036,1.238),(67,55,43),.006)
        _shrubs(m,rng,(x,.343,-.008),(.86,.289,.538),185)
        m.box((side*1.23,.167,.712),(.196,.143,.152),(42,47,43),.015)
        m.box((side*1.23,.234,.712),(.155,.032,.117),(213,190,118),.008)

def _creepers(m,rng,origin,length):
    # Vines come from behind the coping, spill over it, then trail down the face.
    colors=((39,71,44),(47,83,45),(67,104,50),(86,122,53),(111,137,63))
    n=round(length/.09)
    points=[np.add(origin,(0,-.04,-.32)),np.add(origin,(0,.103,-.14))]
    for i in range(n+1):
        t=i/n
        points.append(np.add(origin,(.084*math.sin(t*6)+.034*math.sin(t*18),
                                     .061-length*t,.031*math.cos(t*9)-.079*t)))
    m.pipe(points,np.linspace(.014,.003,len(points)),(82,79,45),4,tag='twig')
    for p in points[1:]:
        for side in (-1,1):
            d=rng.uniform(.115,.207)*np.array([side*rng.uniform(.52,1),rng.uniform(-1.24,.18),rng.uniform(-.2,.71)])
            _leaf(m,p,d,rng.uniform(.039,.073),colors[rng.integers(5)])

def moon(m):
    # Keep the open passage aligned with the two wall segments in field.h.
    x0,y0,z0=-2.75,1.30,-1.35
    cream=(220,206,174);pale=(245,239,218);shadow=(155,143,122)
    clay=((147,117,91),(138,111,91),(158,126,102),(164,133,107),(144,123,104))
    rng=np.random.default_rng(2305)
    def block(x,y,z,w,h,d,c,b=0):
        m.box((x0+x,y,z0+z),(w,h,d),c,b,'masonry')

    # Arched wall, splayed reveals and the dressed stone surround.
    corner=[np.arctan2(y,x)%(2*pi) for x in [-1.6,1.6] for y in [-1.34,1.62]]
    a=np.sort(np.r_[np.linspace(0,2*pi,80,endpoint=False),corner]);cs=np.cos(a);sn=np.sin(a)
    r=np.minimum(1.6/np.maximum(1.e-8,abs(cs)),np.where(sn>0,1.62,1.34)/np.maximum(1e-8,abs(sn)))
    def strip(r1,d1,r2,d2,c):
        def ring(r,d):return np.c_[x0+r*cs,y0+r*sn,z0+d+0*sn]
        m.put(np.r_[ring(r1,d1),ring(r2,d2)],profile(2,len(a))[:,::-1],c,'masonry')
    strip(1.51,.155,r,.155,cream);strip(r,-.155,1.51,-.155,cream)
    strip(r,.155,r,-.155,shadow)
    for side in (-1,1):
        strip(1.48,side*.195,1.51,side*.155,shadow)
        strip(1.386,side*.195,1.48,side*.195,pale)
        strip(1.343,side*.155,1.386,side*.195,(220,215,197))
    strip(1.343,-.155,1.343,.155,(201,194,176))

    # Curved lintel and stepped brick courses, with a slight overhang at the eaves.
    def roof(x):
        return 3.07+.39*math.cos(x*pi/3.2)**2
    def cornice(x1,x2,base,top,n):
        for i in range(n):
            x=x1+(x2-x1)*i/n;v=x+(x2-x1)/n
            def rail(dy,depth):
                return [(x0+t,base if dy is None else top(t)+dy,z0+depth) for t in (x,v)]
            def band(low,high,c):
                m.put(low+high,[(0,1,2),(2,1,3)],c,'masonry')
            for side in (-1,1):
                band(rail(None,side*.155),rail(0,side*.155),cream)
                band(rail(0,side*.155),rail(.028,side*.203),shadow)
                band(rail(.028,side*.203),rail(.12,side*.203),clay[rng.integers(5)])
                band(rail(.12,side*.203),rail(.144,side*.23),(90,85,78))
                band(rail(.144,side*.23),rail(.183,side*.23),(130,124,108))
            band(rail(.183,.23),rail(.183,-.23),(149,143,127))
        for x in (x1,x2):
            block(x,base+(top(x)-base)/2,0,.014,top(x)-base,.31,cream)
            block(x,top(x)+.091,0,.035,.182,.45,clay[0])
    cornice(-1.6,1.6,2.92,roof,24)
    m.glyphs('曦園',x0,3.103,z0+.165,.428,(26,70,50),1.12,brush=True)

    # The left wing has a real opening with a recessed wooden fretwork screen.
    for side in (-1,1):
        x=side*2.2
        cornice(x-.6,x+.6,2.33,lambda t:2.625,6)
        block(x,.407,0,1.20,.894,.31,cream)
        for dx in (-.538,.538):block(x+dx,1.592,0,.124,1.476,.31,cream)
        for y in (.854,2.33):block(x,y,0,1.07,.094,.375,shadow,.01)
        for j in range(6):
            block(x, .045+j*.089,.159,1.202,.091,.012,shadow)
            for k in range(5):
                a=max(-.6,-.6+k*.3-(j%2)*.15);b=min(.6,-.3+k*.3-(j%2)*.15)
                if a<b:block(x+(a+b)*.5,.045+j*.089,.176,b-a-.009,.082,.034,clay[rng.integers(5)])
        block(x,.566,0,1.211,.058,.392,(157,147,126),.008)
    wood=(91,77,58)
    for u in (-.448,-.226,.226,.448):block(-2.2+u,1.592,.019,.047,1.40,.065,wood)
    for v in (-.67,-.448,0,.448,.67):block(-2.2,1.592+v,.019,.952,.046,.072,wood)
    for v in (-.224,.224):
        for s in (-1,1):
            block(-2.2+s*.119,1.592+v,.021,.03,.27,.047,wood)
            block(-2.2,1.592+v+s*.119,.021,.232,.03,.042,wood)
            block(-2.2+s*.172,1.592+v,.021,.092,.032,.043,wood)
            block(-2.2,1.592+v+s*.172,.021,.032,.092,.043,wood)
    block(2.2,1.592,0,.954,1.474,.31,cream)
    block(2.2,1.592,.178,.852,1.261,.066,pale,.018)
    for side in (-1,1):
        block(side*1.618,1.525,0,.125,3.09,.37,(206,187,151),.008)
        block(side*2.76,1.292,0,.122,2.655,.366,(198,180,149),.009)
        block(side*1.343,.12,0,.522,.32,.384,shadow,.009)
        block(side*1.343,.29,0,.551,.044,.436,(182,167,139),.007)
        for u in (.83,1.02,1.16,1.28,1.48,1.56,1.62,1.78,2.37,2.59,2.75):
            h=roof(u) if u<1.65 else 2.625
            length=rng.uniform(.65,1.78) if u>1.24 else rng.uniform(.29,.56)
            _creepers(m,rng,(x0+side*u,h+.182,z0+.268),length)

    # A flush path of irregularly jointed stones continues through the opening.
    block(0,.006,0,1.99,.113,.733,(180,171,153),.012)
    def path(i,dx):
        return np.array((x0+dx-.013*i*i,.025,z0-.37-.575*i))
    for i in range(10):
        split=rng.uniform(-.47,.47)
        for a,b in [(-.86,split),(split,.86)]:
            c=rng.choice([(154,151,139),(165,160,145),(160,155,144)])
            top=np.array([path(i+.01,a+.006),path(i+.01,b-.006),
                          path(i+.99,b-.006),path(i+.99,a+.006)])
            m.put(np.vstack((top,top-(0,.059,0))),np.vstack(([[0,1,2],[0,2,3]],profile(2,4))),c)
        if i%2==0:
            for side in (-1,1):
                # Shallow ground cover borders the path, below the walkable step height.
                p=path(i+.54,1.30*side)
                _shrubs(m,rng,p,(.375,.10,.551),24)
    for x in (-2.23,1.6):
        _shrubs(m,rng,(x0+x,.141,z0-.37),(.58,.232,.31),47)

def rock(m):
    # Signed field, undercuts and arched openings run through the stone.
    N=(68,95,56)
    x,y,z=np.mgrid[-1.24:1.24:68j,-.3:3.2:95j,-.96:.96:56j]
    def e(a,b,c,i,j,k):return np.sqrt(((x-a)/i)**2+((y-b)/j)**2+((z-c)/k)**2)-1
    def join(a,b,k=.28):
        return np.minimum(a,b)-np.maximum(k-np.abs(a-b),0.)**2/(4*k)
    field=e(-.05,.181,0,.87,.331,.58)
    for params in [(-.253,.642,.03,.523,.592,.427),(.26,.993,-.08,.514,.776,.467),
                   (-.35,1.45,-.146,.357,.623,.339),(.019,1.886,-.043,.54,.701,.356),
                   (-.246,2.39,-.045,.579,.401,.389),(.006,2.739,-.081,.366,.219,.319),
                   (.51,.378,.026,.329,.485,.424),(-.76,.419,.068,.228,.363,.31),
                   (-.669,2.196,.08,.196,.255,.304),(.37,2.341,.08,.216,.368,.368),
                   (.141,1.466,.18,.312,.433,.335),(-.247,2.313,.176,.318,.341,.375)]:
        field=join(field,e(*params))
    for params in [(-.147,1.381,-.15,.244,.372,1.545),(.337,.733,.04,.121,.17,1.437),
                   (-.327,2.285,.141,.159,.166,1.526),(.197,1.961,.19,.092,.185,1.211),
                   (-.864,1.204,.15,.36,.463,.36),(.66,2.01,.004,.289,.286,.529)]:
        field=-join(-field,e(*params),.12)
    field+=.065*np.sin(13*x-4*y)*np.cos(z*9+x)+.047*np.sin(13*z-3*x)*np.cos(9*y)+.036*np.sin(29*x-9*y)*np.cos(18*z)+.019*np.sin(x*24+z*23)*np.cos(y*31+3*z)
    image=vtkImageData();image.SetDimensions(*N)
    image.SetOrigin(-1.24,-.3,-.96);image.SetSpacing(2.48/67,3.5/94,1.92/55)
    image.GetPointData().SetScalars(numpy_to_vtk(field.flatten('F').astype('f'),deep=True))
    iso=vtkFlyingEdges3D();iso.SetInputData(image);iso.SetValue(0,0);iso.ComputeNormalsOff()
    red=vtkQuadricDecimation();red.SetInputConnection(iso.GetOutputPort());red.SetTargetReduction(.88);red.Update()
    obj=red.GetOutput();p=vtk_to_numpy(obj.GetPoints().GetData()).astype(float);f=tfaces(obj.GetPolys())
    if np.einsum('ij,ij->',p[f[:,0]],np.cross(p[f[:,1]],p[f[:,2]]))<0:f=f[:,::-1]
    p[:,1]=np.maximum(p[:,1],.0)
    m.put(p+(.45,0,0),f,(132,127,118),'rock',True)
    m.box((.55,.142,.72),(1.27,.285,.264),(161,149,126),.031)
    m.glyphs('奇峰高节',.55,.149,.865,.202,(56,54,40),1.35,brush=True)

def bamboo(m):
    rng=np.random.default_rng(225)
    positions=[(rng.uniform(1.89,3.525),rng.uniform(-1.79,.42)) for _ in range(18)]
    positions+=[(rng.uniform(-1.1,1.7),rng.uniform(-2.43,-1.53)) for _ in range(9)]
    positions+=[(rng.uniform(-5.38,-4.15),rng.uniform(-1.8,-1.64)) for _ in range(9)]
    greens=[(81,108,58),(61,95,53),(105,121,68),(78,99,48)]
    leaves=[(65,91,49),(81,112,53),(103,126,66),(115,134,74)]
    for ix,(x,z) in enumerate(positions):
        h=rng.uniform(3.627,5.618);bend=rng.uniform(-.11,.11)
        if x< -4:h*=.87
        n=round(h/.38);r=rng.uniform(.026,.039)
        def axis(y):return np.asarray((x+y*bend+.032*math.sin(y*1.9),y,z+(.018 if x<0 else .052)*y))
        stem=[axis(y) for y in np.linspace(-.035,h,n+1)]
        m.pipe(stem,np.linspace(r,.006,n+1),greens[ix%4],res=6,tag='bamboo')
        for k,b in enumerate(stem[1:]):
            rj=(r+.007)-(r-.004)*(k+1)/n
            if k<7:m.pipe([b-(0,.012,0),b+(0,.016,0)],[rj,rj*.97],(155,155,93),res=6,tag='node')
            if k<2 or (k%2==0 and k<6):continue
            a=rng.uniform(0,2*pi);fwd=np.array([np.cos(a),0,np.sin(a)])
            side=np.array([-np.sin(a),0,np.cos(a)])
            branch=[b,b+fwd*.187+(0,.159,0),b+fwd*.559+(0,.226,0)]
            m.pipe(branch,[.009,.006,.001],(94,104,59),res=3,tag='twig')
            for j in range(9):
                s=branch[1]+(branch[2]-branch[1])*(j/9.)
                d=normalize(fwd*.61+side*((-1)**j)*rng.uniform(.1,.868)+(0,rng.uniform(-.34,.32),0))
                u=normalize(np.cross(d,[0,.8,-1.]))
                v=s+rng.uniform(.17,.39)*d
                mid=s+(v-s)*.39+(0,.034,0);w=rng.uniform(.017,.041)
                m.put([s,mid-u*w,mid+u*w,v-(0,.097,0)],[(0,1,2),(1,3,2)],leaves[(ix+j)%4],'bamboo_leaf')
    m.box((1.53,-.006,-.226),(4.354,.117,1.477),(83,75,56),.037,'soil')
    for x in (-.40,1.58,2.36,3.18):
        _shrubs(m,rng,(x,.111,.182),(.413,.149,.374),60)
    for i in range(29):
        x=rng.uniform(-.65,3.78);z=rng.uniform(-.58,.78)
        if x<1.3 and z>.34:continue
        n=rng.uniform(.045,.144)
        m.ball((x,.045,z),(n*1.34,n*.877,n),(102,100,84),7,4,'rock')

def garden(m):
    moon(m);rock(m);bamboo(m)

def confucius(m):
    # A generic standing scholar, crossed collar and sleeves, lost-wax finish.
    dark=(80,80,73);stone=(146,138,124);cap=(169,162,148)
    stonebase(m,[(2.22,1.855,.118,.021,stone),(1.955,1.596,.121,.021,cap),
          (1.618,1.314,.078,.019,dark),(1.529,1.233,.088,.013,stone),
          (1.361,1.132,.565,.023,cap),(1.501,1.218,.055,.015,dark),
          (1.656,1.323,.096,.017,stone)])
    m.box((0,.691,.565),(.797,.387,.035),(83,78,64),.012)
    m.glyphs('孔子',0,.689,.59,.217,(200,174,115),1.3,slant=.097)
    q=Parts('bronze')
    body=(76,87,76);patina=(91,106,92);rim=(114,115,90);low=(48,55,49);hair=(62,74,65)
    skin=(112,109,84);face=(125,119,91)
    q.loft([(0,.603,.481,0),(.065,.582,.465,0),(.09,.55,.445,0),(.092,.02,.016,0)],low,40)
    for s in (-1,1):
        q.ball((s*.21,.151,.129),(.129,.084,.296),low,18,8)
        q.pipe([(s*.21,.157,.298),(s*.208,.17,.386),(s*.208,.211,.421),(s*.208,.215,.43)],[.102,.08,.043,.001],body,12,taper=.53)
    # Fold lines vary in phase as the heavy cloth falls and pools at the shoes.
    def hem(t,y):
        phase=t+.14*y-.065*np.cos(4*t+y*2)
        return 1+(.077*np.sin(12*phase)+.041*np.sin(17*t-.06*y)+.024*np.sin(9*t+.67))*min(1,.53+.82*(1.42-y))
    q.loft([(.114,.44,.324,-.033),(.154,.461,.348,-.024),(.221,.473,.333,-.036),(.348,.439,.326,-.047),(.718,.385,.308,-.035),(1.07,.339,.274,-.013),(1.41,.339,.265,-.004),(1.51,.348,.277,-.012),(1.562,.317,.279,-.016)],body,92,hem)
    q.loft([(.16,.464,.349,-.025),(.186,.473,.342,-.027),(.208,.475,.34,-.034)],patina,92,hem)
    q.loft([(1.36,.326,.274,-.013),(1.47,.35,.286,-.003),(1.62,.328,.28,-.025),(1.915,.363,.255,-.044),(2.031,.393,.225,-.045),(2.121,.386,.195,-.059),(2.191,.266,.167,-.045),(2.242,.132,.127,-.032),(2.258,.098,.09,-.024)],body,56,hem)
    q.loft([(1.39,.351,.294,-.008),(1.411,.358,.304,-.005),(1.501,.359,.307,-.006),(1.522,.353,.297,-.006)],hair,42)
    for y in (1.413,1.504):
        q.loft([(y-.008,.354,.302,-.007),(y,.36,.31,-.005),(y+.008,.355,.304,-.007)],rim,44)
    q.ball((-.061,1.463,.306),(.08,.065,.057),rim)
    for off in (.026,-.029):
        strand=[(-.068+off,1.464,.326),(-.041+off,1.362,.342),(.034+off,1.19,.317),(.074+off,.83,.303),(.105+off,.679,.318)]
        q.pipe(strand,[.029,.034,.036,.037,.032],patina,7,taper=.3)
    for s in (-1,1):
        q.pipe([(s*.24,1.405,.202),(s*.30,1.071,.119),(s*.36,.683,.174),(s*.469,.181,.105)],[.22,.21,.167,.138],body,17,taper=.38)
        q.pipe([(s*.179,2.203,-.01),(s*.181,2.167,.104),(s*.118,2.067,.184),(-s*.087,1.91,.231),(-s*.236,1.723,.169)], [.061,.067,.074,.063,.019],patina,10,taper=.34)
        q.pipe([(s*.149,2.21,.012),(s*.154,2.179,.103),(s*.1,2.079,.187),(-s*.106,1.921,.244),(-s*.217,1.727,.182)],[.009,.013,.015,.016,.005],rim,7)
        # The elbows sit behind the wrists. Wide sleeve openings collapse in long folds.
        def sleeve(t,y):
            return 1+.079*np.sin(t*8+1.27*y)+.045*np.cos(11*t-1.34*y)
        q.loft([(1.013,.016,.021,.243,s*.401),(1.055,.113,.086,.191,s*.405),
                (1.135,.135,.164,.17,s*.402),(1.31,.144,.214,.169,s*.403),
                (1.662,.177,.245,.152,s*.426),(1.737,.178,.248,.135,s*.443),
                (1.831,.159,.225,.094,s*.436),(2.022,.147,.179,-.019,s*.373),
                (2.14,.112,.154,-.048,s*.319),(2.187,.042,.06,-.038,s*.243)],body,50,sleeve)
        q.loft([(1.164,.017,.04,.367,s*.321),(1.208,.105,.085,.339,s*.309),
                (1.334,.129,.124,.329,s*.309),(1.523,.167,.143,.308,s*.321),
                (1.769,.189,.151,.304,s*.305),(1.887,.203,.131,.318,s*.284),
                (1.944,.168,.108,.352,s*.222),(1.955,.094,.064,.362,s*.196),
                (1.973,.017,.01,.366,s*.19)],patina,48,sleeve)
        q.pipe([(s*.185,1.962,.391),(s*.139,1.86,.452),(s*.159,1.684,.434),(s*.194,1.447,.426),
                (s*.224,1.272,.421),(s*.297,1.191,.398),(s*.393,1.223,.379)], [.04,.037,.034,.034,.031,.032,.018],rim,9,taper=.73)
        for j in range(3):
            dt=.051*j
            q.pipe([(s*(.292+dt),1.9-.03*j,.428),(s*(.307+dt),1.734,.459-dt*.31),
                    (s*(.34+dt),1.511,.437-dt*.65),(s*(.336+dt),1.348-.043*j,.421-dt*.65)],
                    [.005,.018,.015,.002],patina,7)
        q.pipe([(s*.196,1.837,.354),(s*.105,1.888,.411),(s*.029,1.922,.437)],[.062,.063,.058],skin,13,taper=.84)
    # The right fist rests in the supporting left palm.
    q.ball((.028,1.905,.426),(.122,.073,.069),skin,18,10)
    q.ball((-.084,1.914,.46),(.075,.068,.066),skin,18,10)
    for j in range(4):
        x=-.079+j*.034
        q.pipe([(x,1.956,.451),(x+.024,1.968,.479),(x+.044,1.945,.498),(x+.05,1.91,.502),(x+.051,1.898,.488)], [.016,.018,.019,.017,.013],face,8)
    q.pipe([(.114,1.91,.457),(.053,1.927,.506),(-.011,1.913,.517),(-.048,1.911,.506)],[.031,.028,.022,.007],face,10)
    # Neck, skull and hair are modelled as continuous radial sections.
    q.loft([(2.126,.12,.118,.02),(2.253,.104,.111,.028),(2.344,.112,.113,.033)],skin,26)
    q.loft([(2.279,.045,.043,.119),(2.302,.092,.091,.093),(2.361,.122,.135,.052),
            (2.398,.136,.138,.047),(2.446,.145,.15,.044),(2.483,.138,.148,.034),
            (2.518,.142,.162,.028),(2.594,.139,.159,.017),(2.628,.132,.142,.012),
            (2.665,.103,.116,.003),(2.685,.03,.047,-.008)],skin,32)
    q.ball((0,2.528,-.045),(.166,.183,.168),hair,26,15)
    q.loft([(2.549,.146,.159,.019),(2.608,.156,.163,.013),(2.657,.143,.153,-.016),(2.694,.119,.132,-.036),(2.728,.073,.089,-.056),(2.739,.016,.02,-.063)],hair,32)
    q.loft([(2.675,.073,.074,-.068),(2.729,.089,.081,-.079),(2.776,.071,.077,-.086),(2.799,.038,.04,-.078),(2.803,.002,.004,-.078)],body,24)
    q.pipe([(-.127,2.726,-.068),(.144,2.754,-.078)],.012,rim,10)
    q.ball((-.127,2.726,-.068),(.019,.017,.021),rim)
    for s in (-1,1):
        q.ball((s*.145,2.415,.022),(.029,.058,.045),skin,12,10)
        q.ball((s*.161,2.426,.033),(.014,.031,.023),body,10,7)
        q.ball((s*.083,2.424,.16),(.046,.034,.018),skin)
        q.pipe([(s*.008,2.475,.183),(s*.041,2.49,.188),(s*.077,2.498,.171),(s*.115,2.489,.137),(s*.138,2.464,.094)],[.012,.014,.016,.011,.003],hair,10)
        q.pipe([(s*.023,2.46,.185),(s*.048,2.454,.179),(s*.078,2.453,.166),(s*.094,2.463,.154)],[.002,.005,.004,.001],low,8)
        q.pipe([(s*.015,2.469,.181),(s*.058,2.47,.181),(s*.086,2.469,.165),(s*.106,2.473,.142)],[.005,.01,.008,.002],face,8)
        q.pipe([(s*.035,2.412,.208),(s*.056,2.392,.189),(s*.069,2.365,.179),(s*.084,2.35,.148)],[.002,.004,.004,.001],body,6)
        for j in range(5):
            f=j*.006
            q.pipe([(s*(.015+f),2.565,.177),(s*(.066+f),2.584,.164-f),(s*(.126+f),2.581,.109-f),(s*(.146+f*.4),2.542,.037-f)],
                   [.004,.004,.006,.001],body,6)
    q.loft([(2.382,.018,.012,.201),(2.399,.031,.028,.204),(2.415,.024,.032,.199),(2.477,.014,.02,.178),(2.502,.019,.014,.167)],face,15)
    for s in (-1,1):q.ball((s*.026,2.399,.202),(.016,.014,.017),skin,10,7)
    q.pipe([(-.049,2.353,.188),(0,2.349,.204),(.049,2.353,.188)],[.004,.008,.004],low,8)
    q.loft([(2.018,.012,.011,.277),(2.083,.046,.026,.24),(2.169,.079,.048,.209),
            (2.23,.106,.064,.171),(2.292,.116,.077,.143),(2.321,.119,.089,.115),
            (2.343,.088,.052,.131)],hair,32,lambda t,y:1+.036*np.sin(t*13+y*2))
    for s in (-1,1):
        q.pipe([(s*.004,2.383,.209),(s*.033,2.374,.207),(s*.061,2.362,.198),
                (s*.081,2.323,.202),(s*.098,2.253,.219),(s*.11,2.177,.264),(s*.093,2.16,.272)],
                [.008,.016,.019,.018,.013,.01,.001],hair,10,taper=.77)
        for j in range(6):
            a=j/5;dx=s*(.018+a*.107)
            q.pipe([(dx,2.345+.07*a,.181-.084*a),(dx*.96,2.293,.227-.035*a),(dx*.71,2.162,.259-.038*a),(dx*.33,2.046+.044*a,.281-.03*a),(dx*.41,2.024+.044*a,.291-.03*a)],
                [.006,.011,.009,.004,.001],body,6)
    for (col,tag,smooth),rows in q.parts.items():
        for p,f in rows:m.put(p+[0,1.121,0],f,col,tag,smooth)

def build(i):
    """Yield vertices, normals, triangles, sRGB 8-bit color tuple and material label."""
    parts=Parts('stone')
    {1:stele,2:garden,3:motto,5:confucius}[i](parts)
    yield from parts.meshes()

if __name__=='__main__':
    for index in (1,2,3,5):
        pieces=list(build(index));p=np.concatenate([r[0] for r in pieces])
        for v,n,f,c,t in pieces:
            assert f.max()<len(v) and np.isfinite(v).all() and np.isfinite(n).all()
            assert abs(np.linalg.norm(n,axis=1)-1).max()<.002
        print(index,sum(len(r[2]) for r in pieces),'triangles',p.min(0),p.max(0))
