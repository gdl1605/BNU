"""The Thirteenth Seat — Zhao's demonstration lesson, an imagined 1955 interior.

The reference photograph of an older drafting room guides the trestles, desk
slopes, document lockers and high side windows, not the identity or layout
of a specific school. Units are metres. Local z=0 is the slate and +z points
towards the back row. The two front seats share one continuous bench desk.
The window centres and the plane of the slate also drive the optical puzzle.
"""
import math
import numpy as np
from landmarks import Parts
from seat_props import _bar, _seat, _turn

ORIGIN = (500, 0, -200)
SLATE, WOOD, PANE, PLASTER, OBJECT, FLOOR = range(10, 16)
WALNUT = (91, 57, 39)
OAK = (129, 84, 49)
HONEY = (157, 106, 62)
WEAR = (185, 135, 83)
SHADOW = (49, 36, 29)
IRON = (47, 49, 44)
BRASS = (189, 151, 86)
BONE = (221, 211, 181)
WASH = (221, 214, 192)
DADO = (137, 151, 132)
INK = (50, 60, 62)
PAPER = (242, 234, 210)


def _sheet(m, points, color, tag=OBJECT):
    m.put(points, [(0,1,2), (2,3,0)], color, tag)


def _box(m, center, size, color, tag=WOOD):
    """Square cuts for hidden joints and small elements."""
    p = np.array([[-1,-1,1], [1,-1,1], [1,-1,-1], [-1,-1,-1],
                  [-1,1,1], [1,1,1], [1,1,-1], [-1,1,-1]]) * (.5*np.array(size)) + center
    m.put(p, [(0,1,5),(0,5,4), (1,2,6),(1,6,5), (2,3,7),(2,7,6),
              (3,0,4),(3,4,7), (0,2,1),(0,3,2), (4,5,6),(4,6,7)], color, tag)


def _window(m, z):
    # Two tall casements with a four-pane transom. The glass occupies one
    # plane. Rebates, stiles, lintel and deep stool all cast their own shadows.
    _sheet(m, [(4.38,.96,z-.85),(4.38,.96,z+.85),(4.38,3.65,z+.85),(4.38,3.65,z-.85)],
           (253,249,236), PANE)
    for y,d in ((.96,1),(3.65,-1)):
        _box(m, (4.32,y+.022*d,z), (.2,.074,1.74), WALNUT)
        _box(m, (4.247,y-.041*d,z), (.082,.083,1.87), OAK)
    m.box((4.20,.925,z), (.405,.071,1.946), HONEY, .011)
    m.box((4.145,.884,z), (.234,.034,1.870), OAK, .007)
    for side in (-1,1):
        _box(m,(4.33,2.305,z+.82*side),(.18,2.69,.073), WALNUT)
        _box(m,(4.24,2.305,z+.885*side),(.073,2.69,.081), OAK)
        _box(m,(4.190,2.305,z+.843*side),(.039,2.69,.023), HONEY)
        _box(m,(4.325,2.305,z+.410*side),(.055,2.66,.032), OAK)
        _box(m,(4.275,1.997,z+.043*side),(.098,1.980,.023), HONEY)
        for y in (1.245,2.725):
            m.pipe([(4.215,y,z+.801*side),(4.215,y+.089,z+.801*side)],.012, IRON, 6, OBJECT)
    _box(m,(4.309,2.305,z),(.131,2.68,.078), WALNUT)
    for y,t in ((1.658,.034),(2.316,.034),(2.977,.096)):
        _box(m, (4.321,y,z), (.089,t,1.64), OAK)
        _box(m, (4.266,y-.5*t,z), (.033,.015,1.64), HONEY)
    _box(m,(4.216,1.776,z),(.045,.095,.078),IRON,OBJECT)
    m.pipe([(4.191,1.78,z),(4.145,1.78,z),(4.142,1.738,z+.12)],.011,BRASS,7,OBJECT)


def _pendant(m,x,z):
    _box(m,(x,4.045,z),(.128,.079,.128),IRON,OBJECT)
    m.pipe([(x,4.,z),(x,3.23,z)],.006,SHADOW,5,OBJECT)
    m.loft([(y,r,r,z,x) for y,r in [(3.08,.029),(3.13,.043),(3.22,.032),(3.25,.016)]],
           IRON,12,tag=OBJECT)
    m.loft([(y,r,r,z,x) for y,r in [(3.009,.226),(3.019,.222),(3.105,.079),
                                     (3.145,.066),(3.15,.025)]],(42,73,65),24,tag=OBJECT)
    m.loft([(y,r,r,z,x) for y,r in [(3.101,.051),(3.012,.218),(3.008,.226)]], BONE,24,tag=OBJECT)
    m.ball((x,3.01,z),(.052,.071,.052),(252,239,204),12,6,OBJECT)


def _room(m,rng):
    # Plaster above the oil-painted dado. Break the window wall into piers.
    _box(m,(0,4.19,4.33),(8.66,.18,8.9),WASH,PLASTER)
    for x,z,w,d in [(0,-.168,8.6,.16),(0,8.87,8.6,.16),(-4.33,4.35,.16,8.9),
                     (4.33,.53,.16,1.24),(4.33,3.225,.16,.75),
                     (4.33,5.7,.16,.80),(4.33,8.33,.16,1.06)]:
        _box(m,(x,.535,z),(w,1.07,d),DADO,PLASTER)
        _box(m,(x,2.585,z),(w,3.03,d),WASH,PLASTER)
        _box(m,(x,1.074,z),(w+.021,.026,d+.021),(73,98,89),OBJECT)
    for z in (2.,4.45,6.95):
        _box(m,(4.33,.48,z),(.16,.96,1.70),DADO,PLASTER)
        _box(m,(4.33,3.875,z),(.16,.45,1.70),WASH,PLASTER)
        _window(m,z)
    for x,z,w,d in [(0,-.085,8.52,.08),(0,8.79,8.52,.08),
                     (-4.25,4.35,.08,8.94),(4.25,4.35,.08,8.94)]:
        _box(m,(x,.085,z),(w,.17,d),WALNUT)
        _box(m,(x,.165,z),(w+.014,.021,d+.014),OAK)
        _box(m,(x,4.055,z),(w+.12,.092,d+.12),(188,179,159),PLASTER)
    _box(m,(0,-.085,4.35),(8.56,.15,8.98),SHADOW,FLOOR)
    for i in range(53):
        z = i*.168
        joint=rng.uniform(-3.4,-.3)
        joins=[-4.25,joint,joint+3.87,4.25]
        for a,b in zip(joins[:-1],joins[1:]):
            c=[(125,92,67),(116,82,58),(135,97,68),(128,89,60)][rng.integers(4)]
            _box(m,((a+b)*.5,-.024,z),(b-a-.002,.048,.166),c,FLOOR)
    for z in (2.,4.45,6.95):
        _box(m,(0,4.04,z),(8.51,.169,.12),BONE,PLASTER)
        for x in (-1.63,1.63):
            _pendant(m,x,z)
    # Painted timber panel door and an old brass latch at the front.
    x=-3.396
    _box(m,(x,1.406,-.047),(1.346,2.812,.086),SHADOW)
    for u in (-.608,.608):
        m.box((x+u,1.413,.024),(.106,2.826,.126),OAK,.01)
        _box(m,(x+u*.826,1.10,.018),(.113,2.192,.055),WALNUT)
    for y in (2.224,2.778):
        m.box((x,y,.027),(1.304,.105,.127),OAK,.008)
    _box(m,(x,2.50,-.019),(1.121,.468,.049),(165,170,150),OBJECT)
    for u in (-.28,0,.28):
        _box(m,(x+u,2.50,.025),(.037,.485,.077),WALNUT)
    for y in (.09,.92,2.103):
        _box(m,(x,y,.019),(1.056,.155,.057),WALNUT)
    _box(m,(x,1.1,.023),(.087,2.108,.058),WALNUT)
    for u in (-.247,.247):
        for y,h in ((.508,.645),(1.507,.967)):
            m.box((x+u,y,.016),(.394,h,.044),OAK,.009)
    _box(m,(x+.49,1.02,.056),(.076,.19,.019),IRON,OBJECT)
    m.ball((x+.49,1.043,.104),(.045,.045,.047),BRASS,9,5,OBJECT)


def _cabinet(m):
    # Two stacks of drawing lockers, one door left slightly ajar.
    x=3.4
    _box(m,(x,1.129,.208),(1.222,2.112,.55),SHADOW)
    for s in (-1,1):
        _box(m,(x+s*.608,1.126,.223),(.055,2.162,.593),WALNUT)
        for z in (.071,.473):
            _box(m,(x+s*.564,.092,z),(.093,.184,.093),WALNUT)
    for i in range(6):
        y=.158+i*.418
        m.box((x,y,.251),(1.298,.045,.661),OAK,.006)
        if i==5:break
        for s in (-1,1):
            d=Parts(WOOD)
            _box(d,(.285*s,0,0),(.566,.366,.033),WALNUT)
            d.box((.285*s,0,.017),(.459,.273,.031),OAK,.008)
            for u in (.034,.536):
                _box(d,(u*s,0,.015),(.055,.366,.039),WALNUT)
            for v in (-.154,.154):
                _box(d,(.285*s,v,.015),(.511,.056,.039),WALNUT)
            for v in (-.104,.104):
                _box(d,(.023*s,v,.041),(.055,.056,.015),IRON,OBJECT)
            _box(d,(.289*s,.071,.040),(.128,.057,.013),BRASS,OBJECT)
            _box(d,(.289*s,.071,.05),(.106,.042,.009),BONE,OBJECT)
            d.ball((.489*s,-.041,.069),(.023,.023,.031),BRASS,8,4,OBJECT)
            _turn(m,d,.24 if i==2 and s==1 else 0,(x-s*.575,y+.209,.524))
    m.box((x,2.287,.257),(1.342,.052,.689),OAK,.008)
    for i in range(3):
        m.box((x-.119+i*.05,2.338+.047*i,.234),(.679,.043,.411),
              [(102,68,37),(57,83,75),BONE][i],.004,OBJECT)


def _chalk(m,rng):
    # A hand-drawn crescent, its two cuts and stray chalk dust all share the
    # slate material, so the same camera-dependent glare washes over them.
    _box(m,(0,1.825,-.039),(5.,1.75,.078),(43,58,54),SLATE)
    for x in (-2.533,2.533):
        m.box((x,1.825,-.021),(.081,1.881,.133),OAK,.009)
        _box(m,(x*.982,1.825,.022),(.029,1.764,.026),HONEY)
    for y in (.919,2.731):
        m.box((0,y,-.015),(5.184,.079,.145),OAK,.009)
        _box(m,(0,y+.037*(1 if y<1 else -1),.027),(5.061,.027,.043),HONEY)
    m.box((0,.93,.091),(5.013,.044,.195),WALNUT,.006)
    _box(m,(0,.956,.18),(5.014,.042,.023),OAK)
    m.box((-.363,.978,.09),(.214,.052,.083),(121,54,34),.004,OBJECT)
    m.box((-.363,1.005,.09),(.218,.021,.094),(159,128,83),.004,OBJECT)
    for x in (-1.14,-1.02,.674,.753,.856,1.427):
        m.pipe([(x,.964,.121),(x+rng.uniform(.023,.071),.964,rng.uniform(.068,.151))],
               .009,BONE,7,OBJECT)
    def point(a,r,z):
        return [.65+r*math.cos(a),1.88+r*math.sin(a),z]
    angles=np.linspace(1.114,5.145,58)
    outer=np.array([point(a,.240+rng.uniform(-.003,.003),.006) for a in angles])
    u=np.linspace(0,1,len(angles))
    inner=outer.copy()
    inner[:,0]+=.142*np.sin(u*math.pi)+rng.uniform(-.002,.002,len(u))
    for i in range(len(u)-1):
        shade=rng.integers(0,13)
        _sheet(m,[outer[i],outer[i+1],inner[i+1],inner[i]],(248-shade,229-shade,173-shade),SLATE)
    for a in np.linspace(-.76, .76, 5):
        pts=[point(a,r,.006) for r in (.276+rng.uniform(0,.018),.324+rng.uniform(-.018,.021))]
        _bar(m,*pts,.011,.003,(211,203,166),SLATE)
    # Soft remnants of a lesson: a chalk horizon, distant rooftops, a few stars.
    def chalk(points,tint=(161,178,157),width=.008):
        for a,b in zip(points,points[1:]):
            _bar(m,(*a,.004),(*b,.004),width,.002,tint,SLATE)
    for x,y,r in [(-1.77,2.25,.052),(-1.562,2.04,.03),(-1.112,2.36,.045),(-.67,2.15,.027),
                  (-.496,1.84,.051),(-.205,2.336,.024),(.01,2.062,.036),(1.453,2.097,.033),
                  (1.815,2.317,.051),(1.717,1.95,.027)]:
        chalk([(x-r,y-.06*r),(x+r,y+.06*r)],(212,219,187),r*.24)
        chalk([(x-.12*r,y+r),(x+.12*r,y-r)],(222,219,187),r*.27)
    chalk([(-2.13,1.45),(-1.82,1.53),(-1.45,1.39),(-.99,1.429),(-.74,1.388),
           (-.36,1.427),(-.134,1.322),(.17,1.358)],(134,151,134))
    for x,y in [(-1.42,1.393),(-.98,1.416)]:
        chalk([(x-.185,y+.153),(x+.02,y+.285),(x+.175,y+.14)])
        chalk([(x-.128,y+.171),(x-.13,y),(x+.131,y+.006),(x+.126,y+.181)])
        chalk([(x-.071,y+.003),(x-.071,y+.115),(x-.009,y+.112),(x-.009,y)])
    chalk([(.846,1.427),(1.127,1.457),(1.343,1.478),(1.566,1.443),(1.724,1.489),(2.083,1.36)],
          (127,144,127))


def _bottle(m,x,y,z):
    m.loft([(h+y,r,r,z,x) for h,r in [(0,.024),(.008,.034),(.059,.034),(.064,.020),
                                        (.071,.019),(.073,.022),(.082,.022),(.082,.014)]],
           (37,50,45),9,tag=OBJECT)
    m.loft([(y+.015,.035,.035,z,x),(y+.053,.035,.035,z,x)],BONE,9,tag=OBJECT)
    m.loft([(y+.082,.018,.018,z,x),(y+.091,.017,.017,z,x),(y+.092,0,0,z,x)],WALNUT,9,tag=OBJECT)


def _draft(m,rng,sample):
    # The drawing is geometry laid flat on the tilted board. Slight variation
    # in pencil position and the stages of the drawings keep the rows distinct.
    paper = Parts(OBJECT)
    _box(paper,(0,.002,0),(.532,.003,.365),PAPER,OBJECT)
    for side in (-1,1):
        _box(paper,(side*.248,.004,0),(.001,.0005,.326),BONE,OBJECT)
        _box(paper,(0,.004,side*.163),(.496,.0005,.001),BONE,OBJECT)
    def pencilLine(x,z,xx,zz):
        _bar(paper,(x,.0048,z),(xx,.0048,zz),.0019,.0019,(143,137,116),OBJECT)
    if sample%4!=1:
        pencilLine(-.211,.053,.165,.053)
        for j in range(4+sample%3):
            x=-.184+j*.059
            pencilLine(x,.053,x,.026)
            pencilLine(x,.026,x+.028,.008)
            pencilLine(x+.028,.008,x+.052,.026)
            pencilLine(x+.052,.026,x+.052,.053)
    if sample%3!=2:
        for u in np.linspace(1.25,5.055,16)[:-1]:
            a,b=u,u+.254
            pencilLine(.068+.054*math.cos(a),-.076+.054*math.sin(a),
                       .068+.054*math.cos(b),-.076+.054*math.sin(b))
    if sample%3==0:
        _box(paper,(0,.009,.111),(.391,.007,.041),WEAR,WOOD)
        _box(paper,(-.192,.008,.111),(.021,.008,.219),HONEY,WOOD)
        for i in range(31):
            _box(paper,(-.155+.01*i,.013,.094),(.001,.001,.013 if i%5==0 else .006),SHADOW,OBJECT)
    x=rng.uniform(.139,.224)
    for a,b,r,color in [(-.12,.021,.0053,(151,81,39)),(.021,.034,[.0053,.0019],BONE),
                         (.034,.039,[.0019,.0001],INK)]:
        paper.pipe([(x+.33*a,.010,a),(x+.33*b,.010,b)],r,color,6,OBJECT)
    _turn(m,paper,rng.uniform(-.066,.066),(rng.uniform(-.017,.017),0,rng.uniform(-.017,.017)))


def _desk(m,rng,x,z,row):
    for s in (-1,1):
        for t in (-1,1):
            _bar(m,(x+s*.952,0,z+t*.284),(x+s*.943,.696,z+t*.250),.071,.065,WALNUT,WOOD)
            _box(m,(x+s*.951,.036,z+t*.282),(.074,.055,.072),SHADOW)
        _box(m,(x+s*.947,.583,z),(.054,.16,.502),OAK)
        _box(m,(x+s*.953,.241,z),(.052,.072,.558),WALNUT)
        _box(m,(x,.581,z+s*.254),(1.91,.159,.051),OAK)
    _box(m,(x,.214,z-.172),(1.94,.075,.056),WALNUT)
    _box(m,(x,.681,z),(2.029,.056,.634),OAK)
    _box(m,(x,.765,z-.280),(2.029,.096,.124),WALNUT)
    _box(m,(x,.818,z-.303),(2.066,.027,.135),HONEY)
    # Each sloping leaf has its own book stop; the paper, pencil and ruler
    # rotate with it. The hinge lifts 91 mm across the 518 mm depth.
    tilt=.174
    rot=np.array([[1.,0.,0.],[0.,math.cos(tilt),math.sin(tilt)],
                  [0.,-math.sin(tilt),math.cos(tilt)]])
    for s in (-1,1):
        u=x+.515*s
        leaf=Parts(WOOD)
        leaf.box((0,-.024,0),(1.025,.048,.525),HONEY,.008)
        _box(leaf,(0,.006,.248),(.955,.015,.020),OAK)
        _draft(leaf,rng,row*2+(s==1))
        for (color,tag,smooth),pieces in leaf.parts.items():
            for points,faces in pieces:
                m.put(points@rot+(u,.797,z+.043),faces,color,tag,smooth)
        _box(m,(u,.586,z+.284),(.815,.121,.023),HONEY)
        _box(m,(u,.591,z+.304),(.106,.043,.021),WALNUT)
        _box(m,(u,.590,z+.320),(.123,.022,.025),BRASS,OBJECT)
        if (s<0) != (row%2==1):
            _bottle(m,u+.28,.8315,z-.300)
        chair=Parts(WOOD)
        _seat(chair)
        # Two back-row students have pushed their chairs back.
        back=.536 if row<2 else rng.uniform(.575,.747)
        _turn(m,chair,rng.uniform(-.034,.035)+math.pi,(u,0,z+back))


def _window_table(m,z):
    x=3.774
    for a in (-1,1):
        for b in (-1,1):
            _box(m,(x+.241*a,.466,z+.674*b),(.055,.932,.055),OAK)
        _box(m,(x+.241*a,.819,z),(.045,.151,1.383),OAK)
        _box(m,(x,.229,z+.674*a),(.502,.054,.048),WALNUT)
    m.box((x,.94,z),(.688,.062,1.53),HONEY,.006)
    _box(m,(x,.971,z+.239),(.401,.007,.569),PAPER,OBJECT)
    for i in range(3):
        y=1.016+i*.074
        m.pipe([(x-.254,y,z-.381),(x+.287,y,z-.36)],.041,
               [PAPER,BONE,PAPER][i],13,OBJECT)
        m.pipe([(x-.088,y,z-.375),(x-.044,y,z-.372)],.043,(139,88,44),10,OBJECT)
    _bottle(m,x+.219,.971,z+.622)


def _front(m):
    # The demonstration seat faces the class. Keep its back clear of the
    # chalk tray and the two front-row sight lines open.
    teacher=Parts(WOOD)
    _seat(teacher)
    _turn(m,teacher,.031,(0,0,.98))
    # Narrow teaching desk, copybook, black ink and chalk tin.
    x,z=-1.963,.648
    for s in (-1,1):
        for u in (-1,1):
            _box(m,(x+.588*s,.42,z+.221*u),(.059,.84,.061),WALNUT)
        _box(m,(x,.692,z+.221*s),(1.171,.208,.062),OAK)
        _box(m,(x+.588*s,.692,z),(.058,.216,.493),OAK)
    m.box((x,.857,z),(1.379,.063,.657),HONEY,.008)
    for i,tint in enumerate([(70,81,65),(143,78,39),WALNUT]):
        for off in (-.017,.017):
            _box(m,(x-.296,.908+.039*i+off,z),(.353,.005,.252),tint,OBJECT)
        _box(m,(x-.296,.908+.039*i,z),(.34,.030,.240),BONE,OBJECT)
    _box(m,(x+.206,.891,z),(.418,.005,.265),PAPER,OBJECT)
    _bottle(m,x+.442,.889,z+.202)


def _pinned_sketch(m,rng,x,y,sketch):
    """A curled-up bottom corner, brass pin and a pencil construction study."""
    page=Parts(OBJECT)
    corner=.136 if sketch in (2,5) else .210
    _sheet(page,[(-.21,-.15,0),(corner,-.15,0),(corner,.15,0),(-.21,.15,0)],PAPER)
    if corner<.21:
        _sheet(page,[(corner,-.15,0),(.21,-.085,.032),(.21,.15,0),(corner,.15,0)],PAPER)
        page.put([(corner,-.15,.001),(.21,-.085,.033),(corner,-.085,.006)],[(0,1,2)],BONE)
    def stroke(a,b,shade=(103,109,106),width=.0034):
        _bar(page,(*a,.002),(*b,.002),width,.001,shade,OBJECT)
    # Lines of construction, proportion axes and loose pencil marks.
    for i in range(2):
        stroke((-.178,-.117+i*.226),(.125,-.117+i*.226),(161,154,134),.0016)
        stroke((-.11+i*.20,-.129),(-.11+i*.20,.129),(163,158,144),.0016)
    if sketch%3==0:
        for h in (0.,.091):
            for dx,dy in ((-.131,-.057),(.052,-.057)):
                stroke((dx,dy+h),(dx+.059,dy+h+.055))
            stroke((-.131,-.057+h),(.052,-.057+h))
            stroke((-.072,-.002+h),(.111,-.002+h))
        for a,b in [(-.131,-.057),(.052,-.057),(.111,-.002),(-.072,-.002)]:
            stroke((a,b),(a,b+.091))
    elif sketch%3==1:
        for r in (.086,.058):
            a=np.arange(22)*math.tau/21
            ring=np.column_stack((r*np.cos(a),r*np.sin(a)))
            for u,v in zip(ring[:-1],ring[1:]):
                stroke(u,v)
        stroke((-.113,-.113),(.113,.113),INK,.0017)
        stroke((-.113,.113),(.113,-.113),INK,.0017)
    else:
        for i in range(4):
            u=i*.059-.126
            stroke((u,-.068),(u,.016))
            stroke((u,.016),(u+.028,.035))
            stroke((u+.028,.035),(u+.058,.016))
        stroke((-.147,-.068),(.136,-.068))
    page.ball((0,.13,.006),(.008,.008,.006),BRASS,6,3,OBJECT)
    a=rng.uniform(-.056,.056)
    rot=np.array([[math.cos(a),math.sin(a),0],[-math.sin(a),math.cos(a),0],[0,0,-1]])
    for (color,tag,smooth),pieces in page.parts.items():
        for points,faces in pieces:
            m.put(points@rot+(x,y,8.652),faces,color,tag,smooth)


def _rear(m,rng):
    # Opposite the lesson is a class display of construction drawings.
    _box(m,(0,1.97,8.708),(3.42,1.37,.094),(105,108,79),OBJECT)
    for y in (1.272,2.668):
        m.box((0,y,8.675),(3.53,.083,.122),OAK,.008)
    for x in (-1.726,1.726):
        m.box((x,1.97,8.675),(.084,1.39,.122),OAK,.008)
    for i in range(12):
        _pinned_sketch(m,rng,(i%6-2.5)*.536,1.703+(i//6)*.514,i)
    # Open bookcase, cloth bindings, pencil rolls and unbound folios.
    x=-2.923
    _box(m,(x,1.246,8.65),(1.582,2.256,.134),SHADOW)
    for side in (-1,1):
        _box(m,(x+.792*side,1.175,8.448),(.081,2.35,.495),WALNUT)
    cloth=[(68,86,69),(135,86,51),(121,58,36),(94,76,51),(83,91,83),(56,78,80)]
    for i in range(6):
        y=.141+i*.446
        m.box((x,y,8.413),(1.742,.058,.566),OAK,.009)
        if i==5:break
        _box(m,(x,y+.225,8.42),(.037,.406,.493),WALNUT)
        for side in (-1,1):
            u=x+(.044 if side==1 else -.724)
            if i in (1,4) and side==1:
                for k in range(4):
                    dx=u+.295+rng.uniform(-.04,.04)
                    _box(m,(dx,y+.058+k*.060,8.412),(.534,.056,.364),BONE,OBJECT)
                    _box(m,(dx,y+.089+k*.060,8.412),(.548,.007,.382),cloth[k],OBJECT)
                continue
            for _ in range(rng.integers(7,12)):
                h=rng.uniform(.221,.375)
                w=rng.uniform(.031,.051)
                z=rng.uniform(8.216,8.245)
                tint=cloth[rng.integers(len(cloth))]
                _box(m,(u+w*.5,y+.029+h*.5,z+.151),(w-.002,h,.302),tint,OBJECT)
                _box(m,(u+w*.5,y+h*.81,z-.002),(w-.009,.028,.006),BONE,OBJECT)
                u+=w
    # A peg rack and a worn canvas satchel with two leather straps.
    _box(m,(2.968,1.794,8.726),(1.929,.141,.102),OAK)
    for i in range(5):
        x=2.194+i*.381
        m.pipe([(x,1.815,8.70),(x,1.801,8.563),(x,1.845,8.544)],.013,BRASS,7,OBJECT)
    x=2.575
    m.pipe([(x-.21,1.156,8.56),(x,1.844,8.581),(x+.21,1.156,8.56)],
           .019,(96,81,56),7,OBJECT,taper=.48)
    m.box((x,.963,8.588),(.497,.394,.178),(70,87,64),.047,OBJECT)
    m.box((x,1.068,8.501),(.491,.207,.046),(86,97,68),.018,OBJECT)
    for s in (-1,1):
        u=x+s*.146
        _box(m,(u,.996,8.474),(.035,.356,.023),WALNUT)
        _box(m,(u,.942,8.457),(.056,.046,.016),BRASS,OBJECT)
        _box(m,(u,.942,8.447),(.033,.026,.011),WALNUT)


def _plant(m,x,z,rng):
    # Small earthenware pot and lance-shaped leaves by the light.
    m.loft([(y,r,r,z,x) for y,r in [(.974,.081),(1.117,.123),(1.129,.137),
                                    (1.151,.137),(1.153,.115),(1.12,.107),(1.12,0)]],
            (142,79,48),18,tag=OBJECT)
    for i in range(28):
        a=i*2.4
        axis=np.array([math.cos(a),0.,math.sin(a)])
        ortho=np.array([-math.sin(a),0.,math.cos(a)])
        h=rng.uniform(.209,.551)
        extent=.478-.65*h
        leaf=[]
        for t in np.linspace(0.,1.,8):
            mid=np.array([x,1.124+h*t*(1.93-1.39*t),z])+axis*(t*extent+.026)
            half=.021*math.sin(t*math.pi)*ortho
            leaf.extend([mid+half,mid-half])
        faces=[(j,j+2,j+1) for j in range(14)]
        m.put(leaf,faces,[(51,82,47),(79,99,47),(110,124,63),(103,115,49)][i%4],OBJECT)


def memory_room():
    """Yield the same packed-mesh source rows as seat_props.story_props."""
    rng=np.random.default_rng(1955)
    m=Parts(WOOD)
    _room(m,rng)
    _chalk(m,rng)
    _cabinet(m)
    _front(m)
    for i,z in enumerate((2.114,3.769,5.424)):
        for x in (-.915,1.715):
            _desk(m,rng,x,z,i)
    for z in (2.,4.45,6.95):
        _window_table(m,z)
    _rear(m,rng)
    _plant(m,3.617,2.635,rng)
    _plant(m,3.648,6.319,rng)
    groups={}
    for p,n,f,c,tag in m.meshes():
        groups.setdefault(tag,[]).append((p,n,f,np.broadcast_to(c,p.shape).astype('u1')))
    for kind,rows in groups.items():
        p,n,f,c=zip(*rows)
        starts=np.cumsum([0]+[len(v) for v in p[:-1]])
        f=np.concatenate([faces+first for faces,first in zip(f,starts)])
        p,n,c=map(np.concatenate,(p,n,c))
        # Weld identical corners, keeping the normals at mouldings and joints.
        ids=np.c_[p,np.rint(n*127),c]
        _,keep,remap=np.unique(ids,axis=0,return_index=True,return_inverse=True)
        yield p[keep],n[keep],remap.reshape(-1)[f],c[keep],kind,ORIGIN,36
