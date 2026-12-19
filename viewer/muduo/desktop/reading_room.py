"""The fictional reading room of 拾铎社. Dimensions in metres.

Reuse the exhibition classroom shell and its three window apertures; furniture,
records, lamp and stationery are separate geometry. The lamp's pivot coincides
with the small warm source in roomLight(), with the daylight key on the right.
"""
import math
import numpy as np

from classroom import (_room, _box, _sheet, _plant, WOOD, PANE, OBJECT, OAK,
                       HONEY, WALNUT, BONE, PAPER, SHADOW)
from seat_props import _turn, _seat
from landmarks import Parts

ORIGIN = (500, 0, -250)
PATINA = (131, 87, 37)
BRASS = (198, 149, 80)
EDGE = (229, 191, 112)
CLOTH = [(41, 71, 62), (122, 48, 34), (36, 56, 68),
         (106, 86, 60), (150, 111, 68), (62, 86, 76)]
INK = (43, 50, 49)
TEAL = (36, 77, 67)
MAHOGANY = (97, 51, 28)
RUST = (161, 55, 39)
STRAW = (206, 174, 119)
DESK = .777


def _solid(m, center, size, color):
    _box(m, center, size, color, OBJECT)


def _flat(m, x, y, z, w, d, color):
    _sheet(m, [(x-w/2,y,z+d/2),(x+w/2,y,z+d/2),
               (x+w/2,y,z-d/2),(x-w/2,y,z-d/2)], color)


def _line(m, points, w, color):
    # A pen stroke has its thickness in the paper plane, even at a grazing angle.
    for a,b in zip(points,points[1:]):
        u=np.asarray(a)
        v=np.asarray(b)
        dx,_,dz=v-u
        perp=np.array([-dz,0,dx])*(.5*w/math.hypot(dx,dz))
        _sheet(m,[u+perp,v+perp,v-perp,u-perp],color)


def _turned(m, x, y, z, profile, color, n=24):
    m.loft([(y+h,r,r,z,x) for h,r in profile],color,n,tag=OBJECT)


def _folios(m, rng, x, y, z, count, width=.33):
    for i in range(count):
        b=Parts(OBJECT)
        shade=CLOTH[rng.integers(len(CLOTH))]
        h=rng.uniform(.021,.055)
        _solid(b,(0,h*.5,0),(width-.01,h-.004,width*.68-.01),BONE)
        _solid(b,(0,h*.5,width*.34-.004),(width,h,.01),shade)
        for t in (.002,h-.002):
            _solid(b,(0,t,0),(width,.004,width*.68),shade)
        for u in (-.4,-.37,.38):
            _solid(b,(width*u,h*.5,.34*width+.0015),(.002,h*.90,.0017),BRASS)
        _solid(b,(-.065,h*.5,.34*width+.002),(.052,.013,.002),STRAW)
        _turn(m,b,rng.uniform(-.136,.136),(x+rng.uniform(-.013,.013),y,z))
        y+=h


def _stacks(m, rng, x):
    """Open stacks with bound journals, board-backed portfolios and box files."""
    _box(m,(x,1.39,.025),(1.52,2.72,.084),SHADOW)
    for i in (-1,0,1):
        _box(m,(x+i*.743,1.35,.235),(.051,2.70,.45),WALNUT)
        _box(m,(x+i*.743,1.39,.456),(.057,2.66,.021),OAK)
    for i in range(7):
        y=.139+i*.425
        _box(m,(x,y,.218),(1.52,.034,.483),OAK)
        _box(m,(x,y+.014,.455),(1.52,.013,.016),HONEY)
        if i==6:break
        for s in (-1,1):
            u=x+s*.371
            if (s==-1 and i in (2,5)) or (s==1 and i==1):
                _folios(m,rng,u,y+.017,.28,6,.455)
                continue
            x0=u-.341
            if i==0 or (s==1 and i==4):
                for j in range(6):
                    xx=x0+.058+.112*j
                    h=.326+rng.uniform(-.005,.007)
                    _solid(m,(xx,y+.017+.5*h,.245),(.106,h,.31),
                           rng.choice([(163,132,89),(181,151,105),(200,168,125)]))
                    _solid(m,(xx,y+.236,.402),(.08,.164,.005),BONE)
                    for v in range(5):
                        _solid(m,(xx,y+.189+.025*v,.406),(.065,.003,.004),PATINA)
                    _solid(m,(xx,y+.098,.401),(.035,.014,.005),SHADOW)
                continue
            for j in range(rng.integers(10,17)):
                w=rng.uniform(.027,.062)
                if x0+w>u+.343:break
                h=rng.uniform(.235,.364)
                thick=x0+w*.5
                z=.382+rng.uniform(-.025,.033)
                shade=CLOTH[rng.integers(len(CLOTH))]
                _solid(m,(thick,y+.017+.5*h,z-.128),(w-.002,h,.255),shade)
                _solid(m,(thick,y+.061,z),(.77*w,.027,.002),BONE)
                for v in (.83,.91):
                    _solid(m,(thick,y+v*h,z),(.89*w,.003,.002),BRASS)
                x0+=w
    _box(m,(x,2.727,.235),(1.55,.081,.496),MAHOGANY)
    _box(m,(x,2.774,.235),(1.58,.035,.516),OAK)
    _box(m,(x,.064,.225),(1.462,.126,.391),WALNUT)


def _catalog(m, x, nx, ny):
    w=nx*.221+.068
    h=.178+ny*.146
    _box(m,(x,h*.5,.233),(w,h,.539),SHADOW)
    for s in (-1,1):
        _box(m,(x+s*(.5*w-.014),h*.5,.253),(.028,h,.578),WALNUT)
        _box(m,(x+s*(.5*w-.014),h*.5,.554),(.019,h,.009),HONEY)
    _box(m,(x,.103,.251),(w+.015,.094,.594),MAHOGANY)
    _box(m,(x,h,.248),(w+.054,.052,.623),OAK)
    _box(m,(x,h-.045,.248),(w+.021,.04,.584),WALNUT)
    for j in range(nx):
        u=x+(j-(nx-1)*.5)*.221
        for i in range(ny):
            y=.224+i*.146
            z=.506+(.105 if i==ny-2 and j==1 else .0)
            _box(m,(u,y,z-.064),(.214,.138,.19),[OAK,MAHOGANY,WALNUT][(j+i*7)%3])
            _box(m,(u,y,z+.032),(.205,.128,.007),[OAK,WALNUT,HONEY][(2*j+i*5)%3])
            _solid(m,(u,y+.016,z+.039),(.107,.052,.011),PATINA)
            _solid(m,(u,y+.017,z+.045),(.094,.039,.005),BONE)
            for v in (-.008,.003):
                _solid(m,(u,y+.017+v,z+.048),(.053 if v>0 else .042,.002,.003),INK)
            _solid(m,(u,y+.041,z+.045),(.111,.006,.008),BRASS)
            _solid(m,(u,y-.009,z+.047),(.111,.008,.009),BRASS)
            _solid(m,(u,y-.018,z+.056),(.074,.013,.022),BRASS)
            _solid(m,(u,y-.012,z+.065),(.070,.003,.004),EDGE)


def _plaque(m):
    # Three separate raised brush characters on a mortised, brass-edged board.
    x,y=2.363,2.292
    m.box((x,y,.012),(1.66,.608,.131),WALNUT,.021)
    _solid(m,(x,y,.081),(1.573,.516,.011),TEAL)
    for s in (-1,1):
        _solid(m,(x+s*.764,y,.088),(.007,.474,.005),BRASS)
        _solid(m,(x,y+s*.234,.088),(1.529,.007,.005),BRASS)
        for t in (-1,1):
            m.ball((x+.797*s,y+.26*t,.080),(.012,.012,.007),EDGE,8,4,OBJECT)
    m.glyphs('拾铎社',x,y+.011,.096,.322,EDGE,1.36,tag=OBJECT,brush=True)
    _solid(m,(x+.652,y-.126,.089),(.072,.075,.006),RUST)
    for s in (-1,1):
        _solid(m,(x+.652+s*.024,y-.126,.093),(.005,.053,.003),STRAW)
        _solid(m,(x+.652,y-.126+s*.024,.093),(.045,.004,.003),STRAW)


def _banker(m,x,z):
    """An emerald pressed-glass shade with a white inner liner and a brass harp."""
    y=DESK
    _turned(m,x,y,z,[(0,.095),(.006,.104),(.017,.103),(.021,.094),(.025,.092),
                     (.030,.081),(.034,.081),(.048,.045),(.05,.03),(.065,.025),
                     (.067,.02),(.08,.013),(.316,.013),(.331,.021),(.340,.011)],PATINA,32)
    for h,r in [(.016,.104),(.027,.092),(.061,.029),(.092,.017),(.268,.017),(.301,.018)]:
        _turned(m,x,y+h,z,[(0,r),(.004,r+.002),(.007,r)],BRASS)
    _turned(m,x,y+.097,z,[(0,.0135),(.17,.0135)],BRASS)
    for s in (-1,1):
        m.pipe([(x,y+.306,z),(x+s*.011,y+.292,z),(x+s*.054,y+.262,z),
                (x+s*.096,y+.263,z),(x+s*.139,y+.296,z),(x+s*.15,y+.323,z),
                (x+s*.15,y+.371,z),(x+s*.131,y+.377,z)],.0055,BRASS,10,OBJECT)
        m.ball((x+s*.151,y+.376,z),(.012,.013,.013),EDGE,10,5,OBJECT)
        m.ball((x+s*.163,y+.376,z),(.006,.009,.009),PATINA,10,5,OBJECT)
    # Closed hood formed from nested half-elliptical skins, rolled lower edge.
    angles=np.linspace(-.16,math.pi+.16,26)
    rim=[(.136,.058),(.132,.074),(.115,.080),(.092,.082),(0,.082)]
    sections=[(-u,r) for u,r in rim]+rim[-2::-1]
    def arc(u,r,t):
        return (x+u,y+.364+.895*r*math.sin(t),z+.012+r*math.cos(t))
    for inside in (0,.005):
        layers=[]
        for u,r in sections:
            layers.extend(arc(u,r-inside,t) for t in angles)
        index=np.arange(len(angles)-1)
        j=np.concatenate([index+k*len(angles) for k in range(len(sections)-1)])
        tris=np.r_[np.c_[j,j+len(angles),j+1],np.c_[j+1,j+len(angles),j+1+len(angles)]]
        m.put(layers,tris,(228,218,168) if inside else (17,102,73),OBJECT,True)
    for s in (-1,1):
        cap=[arc(s*.136,.058,t) for t in angles]
        m.put(cap,[(0,k,k+1) for k in range(1,len(cap)-1)],TEAL,OBJECT)
    for a in (angles[0],angles[-1]):
        m.pipe([arc(u,r,a) for u,r in sections],.0033,(38,126,88),8,OBJECT)
    m.ball((x,y+.363,z+.028),(.075,.025,.027),PAPER,12,5,PANE)
    for i in range(17):
        m.ball((x+.082,y+.345-i*.0054,z+.044),(.0024,.0028,.0024),BRASS,6,3,OBJECT)
    m.ball((x+.082,y+.253,z+.044),(.004,.007,.004),PATINA,9,5,OBJECT)
    m.pipe([(x+.080,y+.012,z-.032),(x+.128,y+.004,z-.065),
            (x+.201,y+.004,z-.135),(x+.338,y+.004,z-.323),
            (x+.343,y-.037,z-.366),(x+.326,.05,z-.473)],.0034,INK,6,OBJECT)


def _map(m, rng, x, z, y):
    """A concertina in four segments. Each panel, including its graphite drawing,
    rotates on the crease; loose ends stand just clear of the desk blotter.
    """
    x0=x-.294
    for i,tilt in enumerate((.122,-.121,.164,-.159)):
        leaf=Parts(OBJECT)
        width=.147
        _solid(leaf,(width/2,0,0),(width,.0018,.237),
               [(193,175,139),(206,188,152),(184,171,141),(214,194,160)][i])
        _flat(leaf,.002,.0011,0,.003,.236,STRAW)
        _flat(leaf,.073,.0011,-.103,.124,.0012,PATINA)
        _flat(leaf,.073,.0011,.104,.124,.0012,PATINA)
        _flat(leaf,.025,.0011,-.096,.031,.0055,TEAL)
        for k in range(7):
            _flat(leaf,.050+.011*k,.0011,-.096,.007,.0025,WALNUT)
        for k in range(3):
            w=rng.uniform(.052,.100)
            _flat(leaf,.011+w*.5,.0011,.086+k*.006,w,.0013,(136,111,81))
        # Road shoulders, a row of trees and a child's route in red chalk.
        for a in (-1,1):
            u=.059+.009*a
            v=.026+.008*a
            _line(leaf,[(.011,.0012,v),(.038,.0012,v),
                        (u,.0012,v-.021),(u,.0012,-.084)],.0014,(115,103,85))
            _line(leaf,[(u,.0012,-.022+.009*a),(.133,.0012,-.022+.009*a)],.0014,(115,103,85))
        for k in range(5):
            xx=.018+.026*k
            zz=.05+rng.uniform(-.006,.007)
            points=[(xx+.006*math.cos(t),.0014,zz+.006*math.sin(t))
                    for t in np.linspace(0,math.tau,9)]
            _line(leaf,points,.0018,(92,106,75))
        lots=[(.028,-.041,.029,.059),(.105,-.064,.058,.032),(.106,.011,.043,.028)]
        if i==1:lots=[(.029,-.011,.033,.036),(.105,-.064,.058,.032),(.094,.007,.027,.039)]
        if i==3:lots=[(.026,-.049,.031,.060),(.109,-.056,.031,.044)]
        for u,v,w,d in lots:
            _flat(leaf,u,.0012,v,w,d,(156,143,115))
            _flat(leaf,u,.0013,v,w-.005,d-.005,(203,188,152))
            for t in (-.21,.21):
                _flat(leaf,u+w*t,.0014,v,.0013,d,(137,122,98))
        route=[
            [(.011,.026),(.038,.026),(.059,.005),(.059,-.022),(.126,-.022)],
            [(.059,.005),(.059,-.022),(.059,-.064),(.081,-.064)],
            [(.011,.026),(.038,.026),(.059,.005),(.059,-.022),(.098,-.022)],
            [(.059,-.085),(.059,-.022),(.095,-.022),(.095,.014),(.124,.014)]][i]
        _line(leaf,[(a,.0018,b) for a,b in route],.0034,RUST)
        ex,ez=route[-1]
        _line(leaf,[(ex-.012,.0018,ez-.007),(ex,.0018,ez),(ex-.012,.0018,ez+.007)],.0034,RUST)
        if i==1:
            arch=[(.027+.017*math.cos(t),.0018,-.062+.017*math.sin(t))
                  for t in np.linspace(.0,math.tau,20)]
            _line(leaf,arch,.004,TEAL)
        points=[(.106+.028*math.cos(t),.0018,.010+.020*math.sin(t))
                for t in np.linspace(-.4,math.tau,20)]
        if i in (0,2):_line(leaf,points,.002,RUST)
        if i==3:_flat(leaf,.118,.0021,.089,.022,.022,RUST)
        a,b=math.cos(tilt),math.sin(tilt)
        rot=np.array([[a,b,0.],[-b,a,0.],[0.,0.,1.]])
        for (color,tag,smooth),parts in leaf.parts.items():
            for p,f in parts:
                m.put(p@rot+(x0,y,z),f,color,tag,smooth)
        x0+=width*a
        y+=width*b


def _photo(m,x,y,z):
    """Miniature silver-print study, two rows in front of a stone portico."""
    b=Parts(OBJECT)
    _solid(b,(0,.001,.0),(.204,.002,.144),PAPER)
    _flat(b,0,.0024,-.004,.190,.122,(142,136,116))
    _flat(b,0,.0027,-.036,.184,.047,(76,76,69))
    for j in range(7):
        _flat(b,(j-3)*.029,.003,-.036,.005,.048,(174,167,142))
    for i in range(2):
        for j in range(6):
            u=(j-2.5)*.028+.006*i
            v=.006+i*.024
            h=.0031+i*.0006
            tint=[(60,62,60),(108,104,93),(181,171,149)][(i+j)%3]
            shoulder=[(-.012,.015),(-.010,-.008),(-.004,-.012),
                      (.004,-.012),(.011,-.008),(.012,.015)]
            b.put([(u+a,h,v+d) for a,d in shoulder],[(0,k,k+1) for k in range(1,5)],tint,OBJECT)
            for radius,cy,tint in [(.007,-.017,(58,59,52)),(.0053,-.014,(189,178,151))]:
                arc=[(u+radius*math.cos(t),h+.0002+(cy+.017)*.1,v+cy+1.13*radius*math.sin(t))
                     for t in np.linspace(0.,math.tau,10)]
                b.put(arc,[(0,k,k+1) for k in range(1,8)],tint,OBJECT)
            _line(b,[(u-.004,h+.0006,v-.009),(u,h+.0006,v-.002),(u+.004,h+.0006,v-.009)],
                  .0015,BONE)
    for j in range(4):
        _flat(b,.014+.018*j,.0023,.064,.012,.002,INK)
    _turn(m,b,.162,(x,y,z))


def _tape(m,x,y,z):
    b=Parts(OBJECT)
    b.box((0,.006,0),(.103,.012,.064),INK,.002,OBJECT)
    _flat(b,0,.0122,-.006,.095,.045,(208,179,128))
    _flat(b,0,.0124,-.019,.094,.005,RUST)
    _flat(b,0,.0126,-.001,.073,.019,INK)
    _flat(b,0,.0128,-.001,.021,.011,(95,86,66))
    for s in (-1,1):
        for t in (-1,1):
            _turned(b,.047*s,.0122,t*.028,[(0,.0013),(.0005,.0013),(.0006,0)],BONE,8)
        _turned(b,.022*s,.0127,-.001,[(0,.008),(.0003,.008),(.0004,0)],BONE,16)
        _turned(b,.022*s,.0131,-.001,[(0,.005),(.0003,.005),(.0004,0)],INK,10)
    _solid(b,(0,.013,.026),(.067,.003,.012),(52,58,55))
    _turn(m,b,-.16,(x,y,z))


def _desk(m,rng):
    x,z=1.95,3.20
    for i in (-1,1):
        for j in (-1,1):
            u,v=x+i*1.102,z+j*.483
            _box(m,(u,.353,v),(.091,.706,.092),WALNUT)
            _box(m,(u,.075,v),(.104,.052,.105),MAHOGANY)
            _box(m,(u,.086,v),(.105,.006,.106),BRASS,OBJECT)
        _box(m,(x+1.096*i,.622,z),(.071,.164,1.016),WALNUT)
        _box(m,(x,.618,z+.481*i),(2.215,.176,.063),WALNUT)
    _box(m,(x,.218,z-.298),(2.184,.067,.06),WALNUT)
    m.box((x,.711,z),(2.36,.042,1.105),MAHOGANY,.005)
    m.box((x,.748,z),(2.433,.058,1.169),OAK,.011)
    _box(m,(x,.747,z+.585),(2.391,.005,.002),HONEY)
    for i in (-1,0,1):
        u=x+i*.706
        m.box((u,.622,z+.517),(.683,.14,.035),OAK,.006)
        _box(m,(u,.622,z+.538),(.59,.089,.013),WALNUT)
        _solid(m,(u,.622,z+.547),(.133,.051,.006),PATINA)
        m.pipe([(u-.056,.622,z+.547),(u-.052,.611,z+.579),
                (u+.052,.611,z+.579),(u+.056,.622,z+.547)],.006,BRASS,7,OBJECT)
    # Waxed blotter with a tooled brass border. The dossiers sit on the blotter.
    m.box((x,.780,z+.068),(1.548,.006,.878),(54,46,29),.002,OBJECT)

    for s in (-1,1):
        _flat(m,x+s*.748,.7837,z+.068,.0018,.829,BRASS)
        _flat(m,x,.7837,z+.068+s*.414,1.499,.0018,BRASS)
    _folios(m,rng,1.053,DESK,2.857,6,.397)
    _folios(m,rng,1.56,.784,3.009,2,.333)
    _photo(m,1.47,.784,3.397)
    _tape(m,1.825,.784,2.986)
    _banker(m,2.68,2.98)
    _solid(m,(2.015,.787,3.352),(.682,.007,.345),(138,88,44))
    _solid(m,(2.217,.789,3.167),(.172,.004,.025),STRAW)
    _flat(m,2.215,.792,3.167,.137,.006,RUST)
    _map(m,rng,2.016,3.364,.794)
    _solid(m,(2.501,.786,3.353),(.016,.005,.258),HONEY)
    for i in range(24):
        _flat(m,2.506,.789,3.238+i*.01,.006 if i%5 else .011,.001,INK)
    for i in range(2):
        u=2.400+i*.04
        m.pipe([(u,.79,3.423),(u+.019,.79,3.273),(u+.02,.79,3.26)],
               [.004,.004,.0004],RUST if i==0 else TEAL,6,OBJECT)
    # Porcelain brush pot and the incoming mail beneath the window.
    _turned(m,2.984,DESK,3.025,[(0,.03),(.007,.035),(.114,.042),(.119,.042),(.119,.036),
                                (.02,.031),(.02,0)],BONE)
    for h in (.012,.099,.104):
        _turned(m,2.984,DESK+h,3.025,[(0,.042),(.002,.042)],TEAL)
    for j in range(8):
        a=math.tau*j/8
        s,t=math.sin(a),math.cos(a)
        m.pipe([(2.984,DESK+.024,3.025),(2.984+.028*s,DESK+.114,3.025+.028*t),
                (2.984+.05*s,DESK+rng.uniform(.166,.217),3.025+.05*t)],
               [.003,.004,.004],CLOTH[j%6],7,OBJECT)
    for j in range(3):
        _solid(m,(2.93,.786+.021*j,3.463),(.313,.019,.241),STRAW if j%2 else BONE)
        _solid(m,(2.93,.796+.021*j,3.463),(.319,.003,.244),[MAHOGANY,TEAL,OAK][j])
    _solid(m,(2.93,.840,3.463),(.251,.002,.167),PAPER)
    _flat(m,3.004,.8415,3.419,.05,.046,RUST)
    for i in range(5):
        _flat(m,2.903,.8415,3.432+i*.019,rng.uniform(.102,.154),.0024,INK)



def _contact(center, size, color, occluders, grain):
    """Bake sub-centimetre contact falloff into the receiving surface.
    Bias towards the dark side of the room. No alpha cards or shadow-ordering
    dependency, and no storage for a second texture.
    """
    x,y,z=center
    w,d=size
    nx,nz=round(w/grain),round(d/grain)
    v,u=np.meshgrid(np.linspace(z-d/2,z+d/2,nz),np.linspace(x-w/2,x+w/2,nx))
    p=np.c_[u.ravel(),np.full(u.size,y),v.ravel()].astype('f4')
    light=np.ones(u.shape)
    for xx,zz,rx,rz,range_,strength,angle in occluders:
        a,b=math.cos(angle),math.sin(angle)
        dx=u-xx+.088*range_
        dz=v-zz+.047*range_
        if rz==0:
            dist=np.maximum(0.,np.hypot(dx,dz)-rx)
        else:
            dist=np.hypot(np.maximum(0.,abs(a*dx-b*dz)-rx),
                          np.maximum(0.,abs(b*dx+a*dz)-rz))
        light*=1.-strength*np.exp(-dist/range_)
    colors=np.rint(light.reshape(-1,1)*np.array(color)).astype('u1')
    j=np.arange(nx*nz).reshape(nx,nz)[:-1,:-1].ravel()
    f=np.r_[np.c_[j,j+1,j+nz],np.c_[j+nz,j+1,j+nz+1]]
    normals=np.tile(np.array([[0,1,0]],'f4'),(len(p),1))
    return p,normals,f,colors


def archive_room():
    rng=np.random.default_rng(613)
    m=Parts(WOOD)
    _room(m,rng)
    _stacks(m,rng,-1.77)
    _stacks(m,rng,-.174)
    _catalog(m,1.52,7,11)
    _catalog(m,3.086,6,11)
    _plaque(m)
    _desk(m,rng)
    _folios(m,rng,3.501,1.81,.263,4)
    for z in (2.,4.45,6.95):
        _box(m,(3.949,.454,z),(.411,.909,1.647),WALNUT)
        _box(m,(3.949,.941,z),(.581,.066,1.733),OAK)
        _plant(m,3.952,z+.469,rng)
        _plant(m,3.827,z-.386,rng)
    for i in (-1,1):
        chair=Parts(WOOD)
        _seat(chair)
        _turn(m,chair,-.32*i+.07,(1.95+i*.653,0,2.39))
    # One draw call per material. Weld coplanar corners, keep hard joint normals.
    groups={}
    for p,n,f,c,tag in m.meshes():
        groups.setdefault(tag,[]).append((p,n,f,np.broadcast_to(c,p.shape).astype('u1')))
    groups[OBJECT].append(_contact((1.95,.7833,3.268),(1.526,.858),(38,65,52),[
        (1.56,3.009,.162,.109,.030,.68,-.068),
        (1.47,3.397,.100,.070,.009,.54,.162),
        (1.825,2.986,.05,.031,.008,.68,-.16),
        (2.68,2.98,.104,0,.034,.75,0),
        (2.015,3.352,.340,.172,.013,.69,0),
        (2.501,3.353,.008,.129,.006,.56,0),
        (2.407,3.344,.004,.08,.007,.49,-.132),
        (2.447,3.344,.004,.08,.007,.49,-.132)],.011))
    groups[WOOD].append(_contact((1.95,.7774,3.20),(2.40,1.14),OAK,[
        (1.95,3.268,.775,.44,.016,.66,0),
        (1.053,2.857,.187,.127,.052,.79,.04),
        (2.68,2.98,.104,0,.034,.75,0),
        (2.984,3.025,.034,0,.018,.74,0),
        (2.93,3.463,.156,.12,.039,.78,0)],.020))
    groups[OBJECT].append(_contact((2.015,.792,3.352),(.682,.345),(157,103,58),[
        (2.016,3.364,.289,.118,.010,.61,0)],.008))
    for kind,rows in groups.items():
        p,n,f,c=zip(*rows)
        starts=np.cumsum([0]+[len(v) for v in p[:-1]])
        f=np.concatenate([faces+first for faces,first in zip(f,starts)])
        p,n,c=map(np.concatenate,(p,n,c))
        ids=np.c_[p,np.rint(n*127),c]
        _,keep,remap=np.unique(ids,axis=0,return_index=True,return_inverse=True)
        yield p[keep],n[keep],remap.reshape(-1)[f],c[keep],kind,ORIGIN,30
