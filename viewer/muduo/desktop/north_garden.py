"""Small, camera-readable details for the two northern route drawings.

All dimensions are metres. The moon gate shares the coordinate system of
landmarks.moon. The lintel, window reveals and door are fitted to north.glb
on its existing south elevation. These are interpretive details for the game.
"""
import math

import numpy as np

from landmarks import Parts, normalize
from seat_props import _bar, _meshes

GARDEN = (-111., 0., -271.)
HALL = (-158.3125, 0., -244.)
LEAF = ((47, 87, 62), (59, 99, 66), (68, 111, 66), (93, 128, 72),
        (120, 144, 77), (91, 118, 58))
RIND = ((66, 84, 44), (88, 102, 56), (96, 111, 72))
BARK = ((67, 58, 43), (81, 64, 45), (99, 78, 50))


def _blade(m, p, tip, w, colour):
    """Fold two sides over a raised rib so light can strike the halves separately."""
    d = tip-p
    side = w*normalize(np.cross(d, (.22, .93, .64)))
    mid = p+.44*d + (0., w*1.2, 0.)
    m.put((p, mid-side, mid+(0, .52*w, 0), mid+side, tip),
          [(0,1,2), (1,4,2), (0,2,3), (2,4,3)], colour)


def _fan(m, rng, root, angle, scale):
    # Branches lift first, then sag under the weight of the leaf fans.
    t = np.array((math.cos(angle), 0., math.sin(angle)))
    cross = np.array((-t[2], 0., t[0]))
    centre = root + scale*(.28*t + (0., .152, 0.))
    end = root + scale*(.591*t + (0., rng.uniform(.03, .18), 0.))
    m.pipe([root, centre, end], [.008, .005, .001], RIND[0], 3)
    for i in (-1, 0, 1):
        origin = centre if i else end
        axis = normalize(t + i*cross*rng.uniform(.78, 1.84))
        twig = scale*(axis*.31 + (0., rng.uniform(-.135, .035), 0.))
        m.pipe([origin, origin+twig], [.004, .001], RIND[1], 3)
        for j in range(8):
            u = j/7
            p = origin + u*twig
            q = normalize(axis + (-1)**j*cross*rng.uniform(.25, 1.)
                          + (0., rng.uniform(-1.4, -.45)+.30*u, 0.))
            length = scale*rng.uniform(.19, .35)*(1.-u*.19)
            _blade(m, p, p+q*length, .084*length, LEAF[rng.integers(0, 6)])


def _bamboo(m, rng):
    # Root the sprays amongst the existing culms, leaving bare internodes
    # around the field-inspection target. Keep woody growth out of the path.
    for side, count in ((1, 10), (-1, 5)):
        for i in range(count):
            if side == 1:
                x, z = rng.uniform(1.96, 3.44), rng.uniform(-1.52, -.07)
            else:
                x, z = rng.uniform(-5.31, -4.39), rng.uniform(-1.83, -1.58)
            angle = rng.uniform(-.1, .1)
            h = rng.uniform(2.8, 4.6)
            b = rng.uniform(-.39, .44)
            base = np.array((x, -.012, z))
            points = [base + (angle*y, y, b*(y/h)**2) for y in np.linspace(0,h,11)]
            m.pipe(points, np.linspace(.025, .007, len(points)), RIND[i%3], 5)
            for j in (2, 4, 6, 8, 10):
                a = rng.uniform(-.55, .74) + (math.pi if (j//2+i)%2 else 0.)
                _fan(m, rng, points[j], a, rng.uniform(.70, 1.23))
    # The path seen through the opening veers to the left. A few fine
    # blades behind the wall frame that sightline without closing the hole.
    for side in (-1,1):
        for i in range(5):
            x = -2.75 + side*(1.69+.11*i)
            root = np.array((x, .18, -1.72-.38*i))
            top = root + (.15*side, rng.uniform(1.76, 3.), -.19)
            m.pipe([root-(0,.24,0), top], [.021,.004], RIND[i%3], 5)
            for k in (.45, .74, 1):
                _fan(m, rng, root+(top-root)*k,
                     (math.pi if side>0 else 0.) + rng.uniform(-.8,.8), rng.uniform(.78,1.28))


def _frame(m, rng):
    # Dressing on the raised stone surround. Thin shadow joints separate the
    # segments and stay locked to the curve as the camera approaches.
    cx, cy, cz = -2.75, 1.30, -1.35
    palette = [(217,211,186),(211,203,180),(232,225,204),(236,226,203)]
    def polar(a, radius, depth):
        return (cx+math.cos(a)*radius, cy+math.sin(a)*radius, cz+depth)
    edges = np.linspace(-.724, math.pi+.724,26)
    for a0,a1 in zip(edges,edges[1:]):
        col = palette[rng.integers(4)]
        depth = .199+rng.uniform(.001, .005)
        for k in range(4):
            a = a0+(a1-a0)*k/4
            b = a+(a1-a0)/4
            p = [polar(a,1.388,depth),polar(b,1.388,depth),
                 polar(b,1.478,depth),polar(a,1.478,depth)]
            m.put(p,[(0,1,2),(2,3,0)],col,'stone')
        m.put([polar(a0+t,rad,.207) for rad in (1.385,1.481) for t in (-.002,.002)],
              [(0,1,2),(2,1,3)],(130,122,104),'stone')

    # Two woody stems climb from the garden side. Thin forked shoots drape
    # across the cap, clear of both inscription characters.
    for side in (-1,1):
        stem = [np.array((cx+side*x,y,cz+z)) for x,y,z in [
            (1.65, .025, .21),(1.73,.65,.24),(1.86,1.02,.24),(1.79,1.25,.235),
            (1.88,1.62,.27),(1.90,1.86,.265)]]
        for j in range(34):
            t = j/33
            x = max(.01, 1.95-2.02*t+.054*math.sin(27*t))
            y = 3.07+.39*math.cos(min(1.6,x)*math.pi/3.2)**2
            stem.append(np.array((cx+side*x,y+.22-(max(.22-t,0)*6)+.045*math.sin(18*t),
                                  cz+.275+.036*math.sin(21*t))))
        m.pipe(stem,np.linspace(.037,.009,len(stem)),BARK[0],6)
        for vine in range(2):
            path = [p+np.array((.061*math.cos(k*.73+vine*3),.035*math.sin(k),.034*math.sin(k*.73+vine*3)))
                    for k,p in enumerate(stem)]
            m.pipe(path,np.linspace(.021,.003,len(path)),BARK[vine+1],5)
        for k in (7, 11, 17, 21):
            branch = [stem[k]]
            for j in range(7):
                start = branch[-1]
                end = start + (rng.uniform(-.081,.081),-.135,rng.uniform(-.007,.023))
                branch.append(end)
                for hand in (-1,1):
                    tip = end + (hand*rng.uniform(.08,.185), rng.uniform(-.22,.04), .033)
                    _blade(m,end,tip,rng.uniform(.032,.055),LEAF[rng.integers(0,5)])
            m.pipe(branch,np.linspace(.009,.002,len(branch)),BARK[0],3)
        for j in range(7,39,3):
            origin = stem[j]
            radius = rng.uniform(.18,.41)
            dropping = j < 27
            offset = -radius if dropping else rng.uniform(.055,.17)
            run = rng.uniform(.08,.34)*side
            branch = []
            for k in range(8):
                u = k/7
                branch.append(origin+(run*u+.025*math.sin(7*u),
                                      offset*u*u+.028*math.sin(9*u),u*.113))
            m.pipe(branch,np.linspace(.013,.002,8),BARK[j%3],4)
            for k in (2,4,6):
                p = branch[k]
                d = np.array((side*rng.uniform(-.18,.19),offset*.54,.035))
                m.pipe([p,p+.37*d+(.028,0,0),p+d],[.008,.004,.001],BARK[1],3)
                if j<26 or rng.random()<.45:
                    _blade(m,p+d,p+d+(side*.098,.046,.02),.054,LEAF[j%6])

    # Spring grass, pressed leaves and a few uneven tufts along the stone.
    for x0,x1,z in [(-5.39,-3.99,-1.06),(-1.6,-.7,-1.05),(.99,3.41,.53)]:
        for x in np.linspace(x0,x1,18):
            p = np.array([x, .022, z+rng.uniform(-.085,.06)])
            for k in range(9):
                t = rng.uniform(0,math.tau)
                tip = p+np.array((math.cos(t)*.153,rng.uniform(.064,.251),math.sin(t)*.113))
                _blade(m,p,tip,rng.uniform(.016,.033),LEAF[k%6])
    for i in range(61):
        x = rng.uniform(-5.2,3.)
        p = np.array((x, .018, rng.uniform(-.91, 1.12)))
        angle = rng.uniform(0.,math.tau)
        if x > -.4 and x < 1.45:
            continue
        _blade(m,p,p+(.135*math.cos(angle),.001,.135*math.sin(angle)),
               .019, [(173,135,66),(158,114,53),(130,119,68)][i%3])


def _hall(m,glass):
    """Rebuild missing trim in the reduced LOD using original opening centres."""
    frame, dark = (64,66,60),(42,49,48)
    sand, trim = (169,164,147),(205,196,173)
    def beam(x,y,z,w,h,d,c,tag='stone'):
        _bar(glass if tag=='glass' else m,(x-w*.5,y,z),(x+w*.5,y,z),h,d,c,tag)
    for row in range(2):
        cy = 1.99+3.514*row
        for col in range(-4,4):
            if not row and col==0:
                continue
            x = 3.375*col
            # Matching stone headers and sills. The old model places some
            # glass a few millimetres behind the facade in this LOD.
            beam(x,cy-.968,.102,2.42,.11,.184,sand)
            beam(x,cy+.966,.097,2.39,.097,.173,trim)
            for dx in (-1.12,1.12):
                beam(x+dx,cy,.076,.123,1.86,.148,sand)
            beam(x,cy,.083,2.17,1.87,.024,dark,'panel')
            for dx in (-.529,.529):
                for dy,yspan in ((-.24,1.31),(.69,.41)):
                    tone = (49,68,72) if dy<0 else (74,90,90)
                    tone = (tone[0]+col, tone[1]+row, tone[2])
                    beam(x+dx,cy+dy,.102,.976,yspan,.009,tone,'glass')
            for dx in (-1.045,0.,1.045):
                beam(x+dx,cy,.124,.056,1.856,.051,frame,'iron')
            beam(x,cy+.45,.124,2.107,.052,.054,frame,'iron')
            beam(x,cy-.925,.142,2.149,.023,.102,trim)
            beam(x,cy+.903,.108,2.143,.056,.082,frame,'iron')
            if (col+row)%3==0:
                for side in (-1,1):
                    beam(x+side*.877,cy-.228,.112,.29,1.288,.005,(112,111,98),'panel')
                    for dx in (.758,.814,.87,.926,.982):
                        beam(x+side*dx,cy-.228,.117,.012,1.275,.007,(92,95,83),'panel')
    # Dark painted steel and weatherproof kickplates on the double door.
    for side in (-1,1):
        x = side*.531
        beam(x,1.62,.642,1.053,2.73,.025,(42,56,54),'panel')
        for cy,h in ((.659,.655),(1.702,1.285),(2.67,.499)):
            beam(x,cy,.664,.938,h,.019,(54,76,78),'glass')
        for dx in (-.496,.496):
            beam(x+dx,1.62,.674,.044,2.739,.086,frame,'iron')
        for cy,h in ((.33,.128),(1.03,.082),(2.38,.063),(2.967,.069)):
            beam(x,cy,.702,1.02,h,.056,frame,'iron')
        m.pipe([(side*.147,1.23,.708),(side*.147,1.23,.793),
                (side*.147,1.76,.793),(side*.147,1.76,.708)],.019,(191,167,119),7,'iron')
    beam(0,3.344,2.158,3.072,.491,.066,(63,67,58),'iron')
    beam(0,3.344,2.194,3.022,.451,.015,(178,149,96),'iron')
    beam(0,3.344,2.207,2.997,.426,.018,(47,66,63),'panel')
    m.glyphs('敬文讲堂',0,3.344,2.222,.337,(234,205,141),1.66,brush=True)


def garden_details():
    rng = np.random.default_rng(6271)
    garden = Parts('plant')
    _bamboo(garden,rng)
    _frame(garden,rng)
    yield from _meshes(garden,GARDEN,80)
    hall = Parts('stone')
    glass = Parts('glass')
    _hall(hall,glass)
    yield from _meshes(hall,HALL,100)
    for p,n,f,c,_,place,far in _meshes(glass,HALL,100):
        yield p,n,f,c,4,place,far
