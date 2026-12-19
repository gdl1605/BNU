"""The Thirteenth Seat / 3D set pieces, modelled in metres.

The BNU alumni magazine, campus history and v2 road plan inform locations,
materials and proportions. Dial lettering and abbreviated inscriptions are
typeset study aids, not facsimiles. The classroom is a fictional exhibition
on the paved apron south of Jingwen Hall. The centre chair owns a separate
instance with its pivot at the foot of the chair, in local coordinates.

https://xyh.bnu.edu.cn/docs/2022-03/950f113ea8204ff0bbe913ee2503b40b.pdf#page=15
https://sdxs.bnu.edu.cn/xsyj/03ee2008502148adb598398ca67e83da.html
https://fe.bnu.edu.cn/djgz/gzdt/dd43f15d924a4b45bf2df2502a49b030.htm
"""
import math
import numpy as np
from landmarks import Parts, stonebase
from stations import _print

CLOCK=(-85,0,-270)
MEMORIAL=(-71,0,-254)
LECTURE=(-166.5,0,-242.38)
SWIVEL=(-166.5,.18,-242.38)
PIVOT_RANGE=139.25
TAU=math.tau
IRON=(49,61,59)
BLACK=(28,36,38)
BRASS=(186,145,76)
SUN=(234,197,124)
RUST=(125,92,51)
DARK_WOOD=(95,52,34)
CHALK=(221,224,206)

def _bar(m,start,end,w,d,tint,tag=None):
    """Small square-stock bar with square ends, no excess bevel cuts."""
    a=np.array(start,float);b=np.array(end,float)
    v=b-a;v/=np.linalg.norm(v)
    h=np.cross(v,(0,0,1) if abs(v[2])<.9 else (0,1,0))
    h/=np.linalg.norm(h)
    z=np.cross(v,h)*d*.5
    h*=.5*w
    p=np.array([-h-z,h-z,h+z,-h+z])
    f=[]
    for i in range(4):
        j=(i+1)%4
        f.extend([(i,j,i+4),(i+4,j,j+4)])
    f.extend([(0,2,1),(2,0,3),(4,5,6),(6,7,4)])
    m.put(np.vstack([a+p,b+p]),f,tint,tag)

def _dial(m):
    """A double-faced clock. Axis along the local Z direction."""
    def ring(profile,colour):
        a=np.arange(64)*TAU/64
        points=[]
        for r,z in profile:
            points.extend(np.stack((np.sin(a)*r,3.55+np.cos(a)*r,np.full(64,z)),axis=1))
        from landmarks import profile as join
        m.put(points,join(len(profile),64),colour,'iron',True)
    ring([(.589,-.175),(.607,-.16),(.607,-.139),(.578,-.112),(.578,.11),
          (.608,.135),(.609,.155),(.599,.172),(.555,.188),(.532,.184),
          (.522,.161),(.52,.148)],IRON)
    ring([(.52,.15),(.522,.162),(.51,.173),(.497,.166),(.49,.149)],BRASS)
    ring([(.572,.182),(.577,.184),(.58,.179)],BRASS)
    ring([(.5,.152),(0,.152)],(242,231,195))
    ring([(.337,.154),(.342,.154)],RUST)
    ring([(.446,.154),(.449,.154)],BLACK)
    for i in range(60):
        a=i*TAU/60
        t=np.array([np.sin(a),np.cos(a),0])
        c=np.array([0,3.55,.154])
        _bar(m,c+t*(.451 if i%5 else .43),c+t*.48,.007 if i%5 else .015,.004,BLACK)
        if i%5==0:
            label=str(i//5 or 12)
            m.glyphs(label,.388*t[0],3.55+.388*t[1],.157,.088,BLACK,.62)
    # The clock shows the time of the visit in this chapter, 14:45.
    for i,length,w,z in [(2.75,.282,.035,.166),(9,.404,.021,.171)]:
        a=i*TAU/12
        u=np.array([np.sin(a),np.cos(a),0]);c=np.array([0,3.55,z])
        _bar(m,c-u*.089,c+length*u,w,.009,BLACK)
        m.ball(c+length*.68*u,(w*.8,w*.8,.007),BLACK,10,5)
    m.ball((0,3.55,.181),(.03,.03,.017),RUST,12,6)
    m.glyphs('一九〇六',0,3.401,.159,.052,BLACK,1.15)

def _turn(m,src,angle,offset=(0,0,0)):
    cs,sn=math.cos(angle),math.sin(angle)
    mat=np.array([[cs,0,-sn],[0,1,0],[sn,0,cs]])
    for (col,tag,smooth),parts in src.parts.items():
        for p,f in parts:m.put(p@mat+offset,f,col,tag,smooth)

def _plant(m,centre,spread,rng):
    """Clusters of crabapple blossoms on the outer edge of a planting bed."""
    for _ in range(48):
        x,y,z=centre + rng.uniform(-.5,.5,3)*spread
        tint=[(66,96,53),(98,127,69),(121,129,56),(81,104,52)][rng.integers(4)]
        m.ball((x,y,z),(.228,.183,.198),tint,6,3,'plant')
        if rng.random()>.42:
            col=[(220,114,114),(246,185,168),(223,148,137)][rng.integers(3)]
            for ox,oz in [(-.032,.005),(.027,.013)]:
                m.ball((x+ox,y+.172,z+oz),(.054,.038,.052),col,5,3,'plant')

def _clock(m):
    paver=(153,150,134)
    stonebase(m,[(2.92,2.92,.133,.014,paver),(2.70,2.70,.053,.006,(100,115,64))],-.075)
    stonebase(m,[(1.24,1.24,.144,.028,(142,144,131)),(1.06,1.06,.077,.016,(95,100,91)),
                 (.975,.975,.059,.013,(116,117,103)),(.883,.883,.756,.027,(88,91,83)),
                 (.937,.937,.057,.009,(131,135,123)),(1.,1.,.073,.015,(153,145,124))],.08)
    m.box((0,.734,.448),(.72,.48,.035),BRASS,.005,'iron')
    m.box((0,.734,.465),(.689,.448,.015),IRON,.005,'iron')
    m.glyphs('老校钟',0,.886,.479,.104,SUN,1.22)
    for j,label in enumerate(['一九〇六年始建','二〇〇二年重建']):
        m.glyphs(label,0,.738-.103*j,.478,.07,SUN,1.12)
    for x in [-.308,.308]:
        for y in [.541,.916]:
            m.ball((x,y,.47),(.013,.011,.009),SUN,8,4,'iron')
    column=[(1.24,.324),(1.291,.326),(1.313,.299),(1.377,.251),(1.412,.246),
            (1.444,.265),(1.477,.242),(1.549,.189),(1.627,.176),
            (1.656,.192),(1.694,.168),(1.722,.124),(2.548,.123),
            (2.579,.159),(2.63,.141),(2.676,.182),(2.75,.181),
            (2.78,.141),(2.883,.179),(2.917,.241),(2.947,.246),(2.975,.199),(3.01,.141)]
    m.loft([(y,r,r,0) for y,r in column],IRON,32,tag='iron')
    for y,r in [(1.406,.25),(1.666,.185),(2.57,.161),(2.739,.188),(2.891,.196)]:
        m.loft([(y-.011,r,r,0),(y,r+.008,r+.008,0),(y+.011,r,r,0)],BRASS,32,tag='iron')
    for a in np.arange(12)*TAU/12:
        x,z=np.sin(a)*.124,np.cos(a)*.124
        m.pipe([(x,1.70,z),(x,1.745,z),(x,2.532,z),(x,2.573,z)],
               [.004,.011,.011,.005],(79,82,66),6,'iron')
    for s in [-1,1]:
        pts=[(.13*s,2.69,0),(.201*s,2.79,0),(.352*s,2.87,0),(.501*s,3.01,0),
             (.54*s,3.121,0),(.62*s,3.188,0),(.66*s,3.183,0),(.684*s,3.143,0),
             (.675*s,3.095,0),(.633*s,3.078,0),(.599*s,3.11,0)]
        m.pipe(pts,.03,IRON,8,'iron')
    dial=Parts('iron')
    _dial(dial);_turn(m,dial,0);_turn(m,dial,math.pi)
    m.loft([(4.128,.103,.087,0),(4.185,.125,.093,0),(4.23,.063,.061,0),
            (4.316,.071,.061,0),(4.366,.006,.006,0)],IRON,18,tag='iron')
    m.ball((0,4.293,0),(.072,.077,.072),BRASS,12,6,'iron')
    rail=Parts('iron')
    for y in [.229,.69,.739]:
        _bar(rail,(-1.33,y,1.33),(1.33,y,1.33),.028,.035,IRON)
    for i in range(13):
        x=-1.33+i*2.66/13
        w=.064 if i==0 else .021
        _bar(rail,(x,.064 if i==0 else .218,1.33),(x,.822 if i==0 else .746,1.33),w,w,IRON)
        if i==0:rail.ball((x,.854,1.33),(.064,.065,.064),BRASS,10,5)
        else:rail.ball((x,.773,1.33),(.024,.047,.024),IRON,7,4)
    for i in range(4):_turn(m,rail,i*TAU/4)
    random=np.random.default_rng(1906)
    for s in [-1,1]:
        _plant(m,np.array([.881*s,.223,0.]),[.31,.143,2.074],random)
        _plant(m,np.array([2.69*s,.128,-.72]),[1.4,.34,1.055],random)
        m.box((2.69*s,.035,-.72),(1.99,.15,1.64),paver,.038)
        m.box((2.69*s,.112,-.72),(1.81,.04,1.48),(92,81,64),.01)

def _memorial(m):
    """The inscribed slab faces east, with Building 7 behind it."""
    p=Parts('stone')
    white=(220,218,207)
    stonebase(p,[(3.12,1.426,.118,.015,(166,161,152)),(2.86,1.04,.074,.008,(119,98,87)),
                 (2.74,.949,.208,.016,(145,94,83)),(2.5,.418,1.6,.016,white)],-.10)
    p.box((0,1.045,.209),(2.206,1.078,.008),(174,164,146),.002)
    p.box((0,1.045,.215),(2.175,1.052,.011),white,.002)
    p.glyphs('时代先声',0,1.718,.227,.215,(65,57,52),1.47,slant=.112)
    p.glyphs('一二·九运动纪念碑',0,1.433,.225,.102,(88,74,62),1.19)
    # A dated study panel in place of the lengthy historical text. All
    # lettering is newly typeset and explicitly identified as an abridgment.
    bronze=(104,81,55)
    for xpos in (-.73,.73):
        _bar(p,(xpos-.134,1.422,.227),(xpos+.134,1.422,.227),.007,.003,bronze,'etch')
    for i,(date,description) in enumerate((
            ('一九三五','北平学生抗日救亡'),
            ('一九九二','纪念碑刻成'),
            ('二〇〇二','因主楼修缮暂拆'),
            ('二〇〇五','教七楼东侧复建'))):
        y=1.24-i*.155
        p.glyphs(date,-.619,y,.225,.076,bronze,1.29)
        p.glyphs(description,.302,y,.225,.072,bronze,1.24)
    _bar(p,(-.21,.731,.226),(-.21,1.289,.226),.006,.005,(152,130,92),'etch')
    p.glyphs('碑史简记',.856,.601,.225,.05,bronze,1.18)
    p.box((0,.154,.479),(1.217,.193,.019),(89,72,60),.002,'iron')
    p.glyphs('一九九二年刻   二〇〇五年复建',0,.152,.494,.069,SUN,1.12)
    rng=np.random.default_rng(1935)
    for side in [-1,1]:
        _plant(p,np.array([2.21*side,.28,-.113]),[1.,.34,.974],rng)
        p.box((2.175*side,.056,-.105),(1.28,.174,1.44),(140,135,117),.022)
    _turn(m,p,math.pi/2)

def _seat(m,teacher=False):
    # Solid beech slats, tapered back, simple timber mortises.
    oak=(154,86,48) if teacher else (130,79,52)
    edge=(197,118,69) if teacher else (155,99,64)
    for s in (-1,1):
        x=.208*s
        _bar(m,(x*1.056,.0,.189),(x,.455,.183),.044,.044,oak)
        _bar(m,(x*1.069,.0,-.207),(x,.436,-.191),.044,.044,oak)
        _bar(m,(x,.41,-.191),(x,.911,-.25),.043,.042,oak)
        _bar(m,(x,.192,-.198),(x,.192,.186),.025,.033,DARK_WOOD)
        _bar(m,(x,.386,-.198),(x,.386,.186),.061,.031,DARK_WOOD)
        _bar(m,(-.208,.388,.184*s),(.208,.388,.184*s),.059,.032,oak)
        _bar(m,(-.20,.174,.19*s),(.20,.174,.19*s),.025,.025,oak)
    for x in (-.114,0,.114):
        _bar(m,(x,.552,-.204),(x,.852,-.232),.046,.019,edge)
    m.box((0,.865,-.237),(.497,.114,.052),edge,.008)
    m.box((0,.576,-.206),(.443,.051,.036),oak,.006)
    for i in range(3):
        m.box((0,.438,-.119+i*.146),(.493,.044,.142),edge if i!=1 else oak,.006)
    for x in (-.207,.207):
        m.ball((x,.868,-.209),(.012,.013,.005),BRASS,7,4)
    if teacher:
        m.box((0,.723,-.229),(.357,.099,.026),oak,.006)
        m.box((0,.722,-.211),(.173,.066,.012),BRASS,.002)
        m.glyphs('十三',0,.722,-.201,.047,BLACK,1.3)
        m.box((-.016,.464,.024),(.217,.008,.266),(243,224,184),.002)
        _print(m,'研习班',-.016,.471,-.044,.042)

def _classroom(m):
    dark=(83,55,43)
    m.box((0,.04,.86),(6.32,.22,4.21),dark,.023)
    for i in range(24):
        tint=[(141,102,69),(136,91,61),(149,106,76),(144,98,67)][i%4]
        m.box((0,.165,-1.16+i*.175),(6.34,.03,.173),tint,.004)
    m.box((0,.119,2.979),(6.34,.036,.022),BRASS,.003)
    for side in (-1,1):
        for x in (.81,1.61,2.41):
            for z in (1.47,2.48):
                q=Parts('wood')
                _seat(q)
                _turn(m,q,math.pi,(x*side,.18,z))
        for x in (1.52,):
            m.box((x*side,1.29,-1.08),(.080,2.25,.073),dark)
            m.box((x*side,.233,-.96),(.113,.093,.5),dark)
        m.box((1.78*side,1.55,-1.026),(.062,1.679,.118),(126,77,37))
    m.box((0,1.553,-1.031),(3.526,1.571,.080),(35,68,62))
    for y in (.767,2.333):
        m.box((0,y,-1.022),(3.607,.084,.125),(147,94,51),.008)
    m.box((0,.893,-.931),(3.46,.05,.154),(139,82,45))
    m.box((.86,.955,-.932),(.187,.076,.078),(183,121,65))
    m.box((.86,.982,-.931),(.192,.035,.077),(140,61,41))
    for x in (.58,-.611,-.49):
        m.pipe([(x,.932,-.9),(x+.081,.932,-.907)],.012,CHALK,7)
    m.glyphs('最后一课',-.041,1.728,-.98,.266,CHALK,1.43,slant=.104)
    _bar(m,(.035,1.728,-.977),(.263,1.736,-.977),.016,.005,CHALK)
    m.glyphs('一九五五',-.047,1.328,-.98,.099,(182,203,176),1.3)
    _bar(m,(-.918,1.346,-.982),(-.399,1.346,-.982),.008,.008,CHALK)
    _bar(m,(.341,1.346,-.982),(.859,1.346,-.982),.008,.008,CHALK)
    # The chalk crescent is solid on both sides of the blackboard grain.
    a=np.linspace(-1.12,1.12,19)
    p=[(.995-.122*math.cos(t),1.74+.153*math.sin(t),-.960) for t in a]
    q=[(.995-.122*math.cos(t)+.039*(1-(t/1.12)**2),1.74+.153*math.sin(t),-.960) for t in a]
    m.put(p+q,[(i,i+1,i+19)for i in range(18)]+[(i+19,i+1,i+20)for i in range(18)],(254,226,148))
    # Hall-side noticeboard and an exhibition sign.
    for side in (-1,1):
        x=2.396*side
        for h in (-.33,.33):
            _bar(m,(x+h,.18,-1.034),(x+h,2.46,-1.034),.039,.04,dark)
        m.box((x,1.552,-1.024),(.892,1.92,.063),dark)
        m.box((x,1.55,-.981),(.838,1.864,.032),(220,202,165) if side<0 else (110,42,27))
        label='敬文讲堂' if side<0 else '教学法研习班'
        m.glyphs(label,x,1.58,-.958,.208 if side<0 else .163,dark if side<0 else CHALK,1.31,vertical=True)
        for y in (.788,2.32):
            m.box((x,y,-.958),(.427,.008,.006),BRASS,.001)
        # Books on the side tables frame the central pivot without obscuring it.
        x=.961*side
        m.box((x,.893,-.261),(.79,.059,.502),(158,99,61),.01)
        m.box((x,.765,-.094),(.722,.201,.052),(119,72,43),.005)
        for dx in (-.30,.30):
            for dz in [-.425,-.09]:
                _bar(m,(x+dx,.18,dz),(x+dx,.898,dz),.053,.055,DARK_WOOD)
        for k in range(3):
            m.box((x+.026*k,.949+.055*k,-.229),(.251,.05,.334),(208,196,162),.007)
            m.box((x+.026*k,.976+.055*k,-.23),(.261,.008,.338),
                  [(113,43,32),(65,89,103),(146,88,56)][(k+(side==1))%3],.003)

def _meshes(m,loc,far,moving=False):
    groups={}
    for p,n,f,c,tag in m.meshes():
        kind=0 if moving else {'iron':7,'stone':1}.get(tag,0)
        groups.setdefault(kind,[]).append((p,n,f,np.broadcast_to(c,p.shape)))
    for kind,rows in groups.items():
        off=0
        faces=[]
        for p,n,f,c in rows:
            faces.append(f+off);off+=len(p)
        p,n,_,c=zip(*rows)
        p=np.concatenate(p)
        n=np.concatenate(n)
        f=np.concatenate(faces)
        c=np.concatenate(c)
        # Weld equal vertices, retaining the hard edges of the chair backs.
        v=np.c_[p,np.rint(n*127),c]
        _,keep,index=np.unique(v,axis=0,return_index=True,return_inverse=True)
        yield p[keep],n[keep],index.reshape(-1)[f],c[keep],kind,loc,far

def story_props():
    """Each row is p,n,faces,vertex colours,kind,instance origin,cull limit."""
    for fn,where in ((_clock,CLOCK),(_memorial,MEMORIAL),(_classroom,LECTURE)):
        m=Parts('stone' if fn==_clock else 'wood')
        fn(m)
        yield from _meshes(m,where,140)
    m=Parts('wood')
    _seat(m,True)
    yield from _meshes(m,SWIVEL,PIVOT_RANGE,True)

if __name__=='__main__':
    pivot_count=0
    for p,n,f,c,kind,origin,far in story_props():
        assert p.shape==n.shape==c.shape and f.max()<len(p)
        assert np.isfinite(p).all() and np.isfinite(n).all()
        assert abs(np.linalg.norm(n,axis=1)-1).max()<.002
        pivot_count+=far==PIVOT_RANGE
        print(origin,far,len(f),'triangles',p.min(0).round(2),p.max(0).round(2))
    assert pivot_count==1
