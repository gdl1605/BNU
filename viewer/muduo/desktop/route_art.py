"""Original pen-and-wash views on the four paper folds, in their narrative order.

All coordinates are strokes in the artist's 600 x 330 sketchbook.  A private
seed keeps paper and hatching repeatable between native and browser builds.
No dependence on system fonts, project file paths or external image assets.
"""
from math import cos, sin, pi, hypot
from random import Random

import numpy as np
from PIL import Image, ImageDraw


PAPER = '#f1e4c7'
LIGHT = '#fff4d7'
INK = '#423d32'
PEN = '#675340'
MIST = '#a6aba0'
TEAL = '#49716c'
DARK = '#254848'
AMBER = '#c38a49'
FAWN = '#d2af7d'
GREY = '#898672'
SCALE = 4


class Journal:
    def __init__(self, seed):
        self.seed = seed
        self.rand = Random(seed)
        self.r = self.rand.uniform
        self.pick = self.rand.choice
        self.image = Image.new('RGB', (600*SCALE, 330*SCALE), PAPER)
        self.draw = ImageDraw.Draw(self.image, 'RGBA')
        self.sky()

    def line(self, pts, ink=INK, w=.8, opacity=215, wobble=.44):
        path = []
        offset = lambda: self.r(-wobble, wobble)
        for (x, y), (a, b) in zip(pts, pts[1:]):
            n = 1 + int(hypot(a-x, b-y) / 10)
            for i in range(n):
                u = i/n
                path.append(((x+(a-x)*u+offset())*SCALE, (y+(b-y)*u+offset())*SCALE))
        x, y = pts[-1]
        path.append(((x+offset())*SCALE, (y+offset())*SCALE))
        self.draw.line(path, ink+'%02x'%opacity, max(1, round(SCALE*w)), joint='curve')

    def stroke(self, x, y, u, v, *style):
        self.line([(x,y),(u,v)], *style)

    def poly(self, pts, wash, pen=None, w=.7, opacity=255):
        self.draw.polygon([(x*SCALE,y*SCALE) for x,y in pts], wash+'%02x'%opacity)
        if pen:
            self.line(pts+[pts[0]], pen, w)

    def rect(self, x, y, u, v, *style):
        self.poly([(x,y),(u,y),(u,v),(x,v)], *style)

    def spot(self, x, y, rx, ry, color, alpha=155, crinkle=.24, n=12):
        angles = [i*2*pi/n for i in range(n)]
        points = [(x+rx*cos(t)*self.r(1-crinkle,1+crinkle),
                   y+ry*sin(t)*self.r(1-crinkle,1+crinkle)) for t in angles]
        self.poly(points, color, None, 0, alpha)

    def hatch(self, x, y, width, height, pen=PEN, step=3, slant=.52, alpha=130):
        # Parallel hatch lines, clipped to a rectangle.
        i = -height*slant
        while i < width:
            lo, hi = max(0, -i/slant), min(height, (width-i)/slant)
            self.stroke(x+i+lo*slant,y+lo,x+i+hi*slant,y+hi,pen,self.r(.28,.82),alpha)
            i += step*self.r(.78,1.23)

    def sky(self):
        for i in range(110):
            k = self.r(0,pi)
            self.spot(self.r(40,560), 40+100*sin(k), self.r(20,110),
                      self.r(7,35), self.pick(('#87aead','#8ab5b8','#c0c4ae')), self.rand.randint(9,32))
        for i in range(55):
            x,y = self.r(40,535),self.r(45,130)
            self.stroke(x,y,x+self.r(8,46),y+self.r(-1,2),LIGHT,self.r(.3,1.4),132)
        for x,y,k in [(140,49,1),(162,39,.68),(186,56,.54)]:
            self.line([(x-6*k,y-2*k),(x-2*k,y-k),(x,y+1.6*k),(x+4*k,y-k),
                       (x+7*k,y-k)], PEN,.9,188,.25)

    def finish(self):
        rng = np.random.default_rng(self.seed)
        out = np.asarray(self.image.resize((600,330), Image.Resampling.LANCZOS),dtype='f')
        def noise(scale):
            source = Image.fromarray(rng.standard_normal((330//scale,600//scale)).astype('f'))
            return np.asarray(source.resize((600,330), Image.Resampling.BICUBIC))
        y, x = np.mgrid[:330,:600]
        grain = noise(1)
        brush = .8*noise(29)+.6*noise(6)+.32*grain
        d = np.minimum.reduce([x*.60, y*1.27, (600-x)*.60, 330-y])
        fog = np.clip((d+brush*3-5)/25,0,1)
        pigment = (fog * np.clip(.998 + .063*grain + .037*brush, .68,1.12))[:,:,None]
        paper = np.array([241,228,199],dtype='f')
        rgb = paper + pigment*(out-paper) + (grain*3+brush*2)[:,:,None]
        return Image.fromarray(np.clip(rgb,0,255).astype('uint8'))

    def tree(self, x, y, h, autumn=False, pale=False):
        palette = ('#997237','#a46727','#e2aa50','#dfa34c','#b87332','#edc371') if autumn else (
            '#38564b','#48695d','#618170','#597264','#8e9c6f','#acb181')
        if pale:
            palette = ('#91a088','#afae83','#bdc29e','#87a297')
        r = self.r
        crown = []
        # A trunk, split boughs and a broken silhouette.
        a = x+r(-.03,.03)*h
        self.poly([(x-h*.021,y),(a-h*.008,y-.61*h),
                   (a+h*.009,y-.61*h),(x+h*.02,y)],GREY if pale else PEN,INK,.65)
        self.stroke(x+h*.01,y,a,y-.54*h,FAWN,.88)
        for j in range(11):
            u = r(-.29,.29)
            m = x+h*u
            n = y+h*(r(-1,-.62)+u*u)
            b,c = x+u*h*.7, n+r(.03,.11)*h
            self.line([(x,y-r(.29,.58)*h),(b,c),(m,n)],PEN,h*.009,208)
            self.stroke(b,c,m+r(-.09,.09)*h,n,PEN,.76)
            crown.append((m,n))
        for m,n in crown:
            self.spot(m,n,h*.119,h*.099,self.pick(palette),99,.4)
            for i in range(14):
                u,v = m+r(-.127,.127)*h, n+r(-.095,.095)*h
                self.spot(u,v,r(.019,.075)*h,r(.018,.052)*h,self.pick(palette),self.rand.randint(74,179),.57,9)
                if h>65:
                    for _ in range(2):
                        xx,yy = u+r(-.06,.06)*h, v+r(-.05,.05)*h
                        self.line([(xx,yy),(xx+3,yy-2),(xx+5,yy-1),(xx+6,yy-3)],
                                  self.pick((DARK,INK,PEN,LIGHT)),r(.4,1),112,1.25)
        self.spot(x-5,y,h*.19,h*.016,PEN,61)

    def pavement(self, y, vp, level):
        for _ in range(80):
            u,v = self.r(0,600), self.r(y,313)
            self.spot(u,v,self.r(12,81),self.r(1,10),self.pick((FAWN,TEAL,AMBER,GREY)),self.rand.randint(6,25))
        for i in range(-800,1401,90):
            x = vp+(i-vp)*(y-level)/(335-level)
            self.stroke(x,y,i,335,PEN,.73,102)
        for i in range(8):
            yy = y+(i**1.68)*2.7
            self.stroke(8,yy,592,yy,PEN,.64,116)
        for _ in range(165):
            x,z = self.r(32,568),self.r(y,313)
            self.stroke(x,z,x+self.r(2,25),z+self.r(-1,1),self.pick((PEN,LIGHT,AMBER)),.73,110)
        for _ in range(45):
            x,z = self.r(37,563),self.r(y+8,311)
            self.spot(x,z,self.r(1.4,4.2),self.r(.52,1.6),self.pick((PEN,AMBER,TEAL)),174,.45,6)

    def leaf(self, x, y, angle, length, width, color, alpha=206):
        u,v = length*cos(angle),length*sin(angle)
        w,h = -width*sin(angle),width*cos(angle)
        self.poly([(x,y),(x+.46*u+w,y+.46*v+h),(x+u,y+v+2),
                   (x+.42*u-w,y+.42*v-h)],color,None,0,alpha)

    def bamboo(self, x, y, height, lean):
        r = self.r
        for j in range(7):
            u,v=x+lean*j/7,y-height*j/7
            m,n=u+lean/7,v-height/7
            self.stroke(u,v,m,n,TEAL,2.9)
            self.stroke(u+1,v,m+1,n,LIGHT,.64,120)
            self.stroke(u-2,v,u+2,v,INK,1.3)
            if not j:
                continue
            sign = self.pick([-1,1])
            a,b = m+sign*r(13,26), n-r(3,13)
            self.line([(u,v),(a,b)],PEN,.91)
            for _ in range(14):
                t = r(.47,1.18)
                self.leaf(u+t*(a-u),v+t*(b-v),r(-.57,1.29)+(pi/2 if sign<0 else 0),
                          r(6,25), r(.73,2.17), self.pick((DARK,TEAL,GREY,'#819165','#6e8059')))

    def garden(self):
        self.pavement(243,213,193)
        for i in range(10):
            self.tree(self.r(25,577),238,self.r(90,189),pale=True)
        for x in [62,524]:
            self.tree(x,243,215,x==62)
        self.rect(177,210,272,237,'#d8cbae')
        # Teaching block beyond the path. Let it fall away into sky wash.
        for j in range(7):
            u=104+41*j
            self.rect(u,96,u+41,212,'#c7bca5',None,0,203)
            self.stroke(u,104,u,209,GREY,.8,116)
            for k in range(4):
                t=111+23*k
                self.rect(u+3,t,u+39,t+17,MIST,None,0,165)
                self.stroke(u+3,t,u+39,t,GREY,.75)
                self.stroke(u+19,t,u+19,t+16,PAPER,1.8)
        self.rect(196,155,235,211,'#7b8a7b',GREY)
        self.hatch(196,155,39,56,GREY)
        for d in range(4):
            self.stroke(190-3*d,212+2*d,242+3*d,212+2*d,GREY)
        self.tree(313,227,100)
        # Slim, irregular paving and shadows through the door.
        self.poly([(199,221),(232,221),(386,317),(65,317)],'#e5d9be',PEN)
        for i in range(10):
            t=(i/10)**2
            x=199-134*t
            y=221+96*t
            xx=232+154*t
            self.stroke(x,y,xx,y,PEN,.86,134)
            self.stroke((x+xx)/2,y,(x+xx)/2,221+96*((i+1)/10)**2,PEN,.78)
        for _ in range(38):
            self.spot(self.r(81,442),self.r(244,275),self.r(15,75),self.r(1,4),DARK,32)
        for x in (53,310):
            self.rect(x,95,x+82,260,LIGHT,INK)
            self.rect(x,102,x+82,116,FAWN)
            self.rect(x-3,90,x+83,98,GREY,INK)
            self.rect(x,218,x+82,260,FAWN,PEN)
            for j in range(6):
                self.stroke(x,218+j*7,x+83,218+j*7,PEN,.65)
                for k in range(4):
                    a=x+k*20+10*(j%2)
                    self.stroke(a,218+j*7,a,225+j*7,PEN,.65)
            self.rect(x+9,117,x+73,209,TEAL,INK)
            for j in range(4):
                for k in range(5):
                    cx,cy=x+17+j*16,126+k*18
                    self.line([(cx,cy-9),(cx-8,cy),(cx,cy+9),(cx+8,cy),(cx,cy-9)],PAPER,1.6)
                    self.rect(cx-4,cy-4,cx+4,cy+4,DARK,PAPER)
        # Moon gate with deep splayed reveal and curved stair-stepped coping.
        rim=lambda r,a,b:[(219+r*cos(a+(b-a)*i/70),174+r*sin(a+(b-a)*i/70)) for i in range(71)]
        arch=[(114+i*3,81-28*sin(i*pi/70)**2) for i in range(71)]
        self.poly(arch+[(324,260)]+rim(84,pi*.5,-1.5*pi)+[(114,260)],'#eadaba',INK,1.1)
        self.poly(rim(84,1.44,4.38)+rim(90,4.38,1.44),GREY)
        self.poly(rim(90,1.30,1.5*pi)+rim(95,1.5*pi,1.30),LIGHT)
        for rad in (84,90,95,97):
            self.line(rim(rad,1.57,7.854),INK if rad==84 else PEN,1.2 if rad==84 else .63)
        for i in range(29):
            a=pi*(i+1)/30
            self.stroke(219-90*cos(a),174-90*sin(a),219-97*cos(a),174-97*sin(a),PEN,.55,133)
        for d,c,w in [(6,INK,.8),(2,FAWN,7),(0,INK,1),(-5,GREY,9),(-9,INK,2),(-11,LIGHT,1)]:
            self.line([(x,y+d) for x,y in arch],c,w)
        for x,y in arch[::2]:
            self.stroke(x,y-9,x+1,y-1,PEN,.8)
        for x in (117,321):
            self.rect(x-4,81,x+4,258,'#d3bf9d',PEN)
        self.hatch(126,87,17,23,step=3)
        for i in range(30):
            x=self.pick((self.r(66,159),self.r(283,385)))
            y=87 if x<112 or x>326 else 65
            dx=self.r(-12,12)
            h=self.r(18,78)
            self.stroke(x,y,x+dx,y+h,DARK,.6)
            for j in range(13):
                u=self.r(0,1)
                self.leaf(x+u*dx,y+h*u,self.r(-.2,3.2),self.r(4,13),self.r(1.8,5.4),
                          self.pick((TEAL,DARK,'#677949','#778659')),193)
        for i in range(11):
            self.bamboo(self.r(398,555),265,self.r(163,265),self.r(-43,36))
        # Taihu stone. Distinctive negative spaces make the route legible.
        stone=[(305,268),(300,249),(315,222),(325,202),(340,197),(344,171),(335,160),
               (348,139),(330,127),(326,104),(338,89),(360,88),(374,71),(394,79),(412,97),
               (404,122),(388,132),(401,152),(407,174),(414,204),(405,217),(420,245),(415,260)]
        self.poly(stone,'#898877',INK,1.26)
        self.poly(stone[:13]+[(379,86),(353,116),(367,130),(358,156),(359,188),
                             (348,207),(358,218),(328,245)],'#bdb295',PEN)
        self.poly([(334,116),(346,90),(370,86),(375,76),(393,84),(376,85),(362,95)],PAPER)
        for _ in range(78):
            x,y=self.r(351,394),self.r(102,247)
            self.line([(x,y),(x-7,y+4),(x-10,y+8)],self.pick((INK,LIGHT,FAWN)),.66,155,1.5)
        for x,y,w,h in [(365,172,13,21),(390,203,7,10),(363,114,9,7),(387,138,5,8)]:
            self.spot(x,y,w+4,h+3,INK,230)
            self.spot(x-2,y+3,w,h,TEAL,248)
            self.stroke(x-1,y-h+4,x+1,y+h,GREY,1.3)
        for _ in range(130):
            x,y=self.r(287,562),self.r(253,278)
            self.spot(x,y,self.r(2,15),self.r(2,8),self.pick((TEAL,GREY,DARK)),173,.48)
            self.stroke(x,y,x+self.r(-11,11),y-10,self.pick((DARK,FAWN)),.65)
        self.rect(325,248,404,274,'#bdae90',INK)
        self.hatch(325,248,79,26,step=4,alpha=76)

    def hall(self):
        self.pavement(244,314,191)
        self.tree(514,241,218,pale=True)
        self.tree(66,242,168,True)
        self.rect(56,92,542,238,'#e7cda1',INK,1.2)
        self.rect(56,101,542,123,FAWN)
        self.rect(56,220,542,238,GREY,PEN)
        self.rect(356,96,542,220,'#dcc59e',PEN)
        for i in range(32):
            self.stroke(57,104+i*3.8,540,104+i*3.8,PEN,.41,62)
        self.rect(54,86,545,97,LIGHT,PEN)
        self.rect(51,93,547,99,FAWN,PEN)
        self.hatch(56,101,486,10,step=2.8)
        for x in (362,416):
            self.rect(x,119,x+35,152,DARK,INK)
            self.hatch(x+3,122,29,27,LIGHT,5,.6,72)
            self.stroke(x+17,119,x+17,152,PEN,.84)
            self.stroke(x,136,x+35,136,PEN,.84)
        self.poly([(474,120),(474,152),(509,152)],GREY,PEN)
        self.rect(52,163,548,169,LIGHT,INK)
        self.hatch(57,169,482,5,step=3.5)
        self.rect(495,186,530,220,GREY,PEN)
        self.rect(352,176,407,232,DARK,INK)
        self.hatch(353,182,52,42,LIGHT,6,.6,75)
        self.rect(350,217,408,220,PAPER,PEN)
        self.poly([(342,174),(342,238),(293,238)],GREY,INK,.7,158)
        self.hatch(322,207,19,30)
        self.rect(338,168,417,177,LIGHT,INK)
        for i in range(3):
            self.rect(348-i*4,233+i*4,410+i*4,237+i*4,'#c1af8d',PEN)
        self.rect(124,181,277,238,'#794b30',INK,1.1)
        self.rect(126,183,146,235,PAPER,PEN)
        self.rect(151,184,250,218,DARK,PEN)
        self.rect(254,182,275,237,'#9e4a2a',PEN)
        self.stroke(149,218,250,218,FAWN,2.2)
        self.poly([(114,230),(270,230),(259,256),(77,256)],FAWN,PEN)
        self.rect(76,254,261,259,PEN,INK)
        for j in range(2):
            for i in range(6):
                x,y = 112+24*i+16*(i//3)-15*j,212+10*j
                self.rect(x,y,x+16,y+13,'#bb834c',INK,.91)
                self.rect(x,y+13,x+17,y+16,FAWN,PEN)
                for k in range(4):
                    self.stroke(x+3+3*k,y+3,x+3+3*k,y+12,PEN,1.1)
                for d in (0,14):
                    self.stroke(x+d,y,x+d,y+25,INK,1.68)
                    self.stroke(x+d,y,x+d,y+25,AMBER,.79)
        self.tree(61,258,280)
        self.tree(559,246,176)
        for i in range(37):
            self.spot(self.r(333,585),self.r(262,291),self.r(9,72),self.r(1,8),DARK,38)
        for i in range(43):
            # Afternoon light catches the backs of chairs.
            x=self.r(81,228)
            self.stroke(x,253,x-11,258,PEN,.56,113)
        for j in range(2):
            for i in range(6):
                x,y=112+24*i+16*(i//3)-15*j,212+10*j
                self.stroke(x,y,x+14,y,LIGHT,.62)
        self.line([(352,177),(352,217),(409,217)],PEN,1.8)
        self.stroke(380,178,380,231,FAWN,1.25)
        self.stroke(384,203,384,213,LIGHT,1.6)
        self.stroke(375,203,375,213,LIGHT,1.6)
        self.stroke(25,264,576,264,PEN)
        self.stroke(25,296,576,296,PEN)

    def main_block(self, x, y):
        # Local x = 0 is the recessed entry, not the centre of the roof.
        def p(u,v):
            k=1-.00095*u
            return x+u, y+(v-102)*k+102
        def panel(l,t,r,b,color,pen=PEN,w=.74):
            self.poly([p(l,t),p(r,t),p(r,b),p(l,b)],color,pen,w)
        def rule(l,t,r,b,*style):
            self.line([p(l,t),p(r,b)],*style)
        for u,v in [(-141,-30),(-117,-16),(-70,-23),(-35,-18),(105,-28)]:
            panel(u,v,u+18,3,'#d7c3a2')
            panel(u+14,v,u+18,3,GREY)
            for j in range(3):
                rule(u,v+6*j,u+14,v+6*j,PEN,.48)
        panel(-141,0,137,128,'#e5d3b1')
        panel(-101,31,99,128,'#b1ab94')
        for a in (1,-1):
            self.poly([p(a*101,17),p(a*101,128),p(a*61,125),p(a*61,39)],
                      '#bda984' if a==-1 else '#838982',PEN)
            panel(a*141,12,a*101,128,('#dac49f' if a==1 else '#ddcca9'))
            panel(a*134,19,a*125,126,TEAL)
            for i in range(8):
                v=43+10*i
                rule(a*141,v-6,a*100,v-6,PEN,.48,132)
                rule(a*100,v-6,a*61,v,PEN,.48,154)
                rule(a*134,v-6,a*125,v-6,PAPER,.8,141)
                panel(a*113,v-12,a*106,v-7,GREY,None)
                for j in range(4):
                    u=a*(69+9*j)
                    panel(u,v-6-j*1.2,u+4,v-2-j*1.2,TEAL,None)
        for i in range(7):
            for j in range(-5,6):
                if i>=2 and abs(j)<=1:continue
                u,v=j*11,49+i*11
                panel(u-2.8,v,u+2.8,v+6,self.pick((GREY,TEAL,DARK)),None)
                rule(u-2.8,v,u+2.8,v,INK,.72)
                rule(u,v,u,v+6,PAPER,.54)
            rule(-61,57+i*11,61,57+i*11,PEN,.57,149)
        panel(-19,68,19,126,TEAL,INK)
        panel(-16,71,16,125,DARK)
        for u in range(-14,16,5):
            rule(u,72,u,125,FAWN,.72)
        for v in range(72,125,8):
            rule(-17,v,17,v,GREY,.87)
        panel(-22,63,22,68,LIGHT)
        self.poly([p(-170,10),p(170,10),p(100,45),p(-101,45)],GREY,PEN)
        for i in range(-15,16):
            rule(i*11,10,i*6,45,PEN,.59,204)
        for v in range(5):
            r=142-v*10
            rule(-r,16+v*6,r,16+v*6,LIGHT,.67)
        panel(-169,-1,169,11,'#f5e7c4',INK,1.06)
        panel(-171,-4,171,-1,'#b1a080')
        rule(-165,8,165,8,PEN,.9)
        for u in range(-166,165,6):
            rule(u,-4,u,0,INK,.82)
        for j in range(5):
            rule(-25-2*j,126+j,25+2*j,126+j,PEN,.73)
        for u in range(-155,155,19):
            self.stroke(*p(u,14),*p(u*.65,44),DARK,.74,185)
        for u in (-141,101):
            self.poly([p(u,13),p(u+40,13),p(u+40,30),p(u+16,54),p(u,54)],PEN,None,0,78)
        self.stroke(x-163,y+132,x+168,y+132,PEN,.92)

    def bell(self, x, y):
        bronze='#976837'
        def plate(u,v,w,h,color,pen=INK):
            self.rect(x-u,y-v,x+w,y-h,color,pen,.8)
        self.poly([(x-114,y+14),(x-54,y-12),(x+64,y-14),(x+95,y+2),(x+39,y+12)],DARK,None,0,49)
        self.spot(x-35,y+3,84,6,DARK,75)
        self.poly([(x-24,y-24),(x-14,y-164),(x+13,y-164),(x+25,y-24),
                   (x+19,y-24),(x+17,y-45),(x+8,y-55),(x,y-58),
                   (x-8,y-55),(x-17,y-45),(x-19,y-24)],'#896842',INK,1.3)
        self.hatch(x-14,y-162,29,96,INK,2.7,.39,154)
        for sign in (-1,1):
            self.stroke(x+13*sign,y-161,x+23*sign,y-27,INK,3)
            self.stroke(x+12*sign,y-161,x+22*sign,y-27,FAWN,1.5)
        self.line([(x-18,y-42),(x-13,y-53),(x,y-60),(x+12,y-53),(x+18,y-42)],INK,2)
        plate(5,170,5,165,DARK)
        for j in range(4):
            u,v=14+j*2,166-j*32
            plate(u,v,u,v-5,FAWN)
            self.stroke(x-u+1,y-v+1,x+u,y-v+1,LIGHT,.82)
            if j==3:continue
            for k in (-1,1):
                for m in range(2):
                    for n in range(3):
                        a,b=x+(7.5+4*m)*k,y-v+11+7*n
                        self.spot(a,b,2.65,2.65,INK,230)
                        self.spot(a+.6,b-1,1.7,1.7,FAWN,255)
        plate(4,163,4,71,'#664629')
        for i in range(21):
            self.spot(x+self.r(-3,3),y-self.r(75,162),1.3,1.5,FAWN,187)
        for j in range(5):
            w=32+j*4
            plate(w,27-j*5,w,22-j*5,'#c1ad86')
            self.hatch(x-w,y-27+j*5,w*2,5,PEN,2,.68)
        self.stroke(x-16,y-66,x-8,y-161,PAPER,.79)
        self.stroke(x+12,y-66,x+9,y-161,INK,1.24)
        for i in range(-73,74,5):
            self.stroke(x+i,y-10,x+i,y+2,PEN,1.36)
            self.stroke(x+i+1,y-10,x+i+1,y+2,PAPER,.74)
        self.stroke(x-73,y-11,x+73,y-11,INK,1.58)
        self.stroke(x-73,y-12,x+73,y-12,LIGHT,.92)

    def parked(self, x, y, k):
        # Three-quarter rear view. The row of stationary cars belongs to the
        # side road; the wide path across the plaza has a bench instead.
        def shape(points, c, pen=INK, w=.7):
            self.poly([(x+a*k,y+b*k) for a,b in points],c,pen,w)
        self.spot(x-2*k,y+2*k,51*k,4*k,DARK,105)
        for z in (-33,4,32):
            self.spot(x+z*k,y-4*k,5*k,7*k,INK,255,.01)
            self.spot(x+z*k,y-4*k,3*k,4*k,GREY,255,.01)
        shape([(-43,-6),(-44,-15),(-34,-18),(-22,-28),(-17,-31),(8,-31),(14,-30),(28,-21),
               (39,-18),(42,-15),(46,-9),(45,-5),(37,-5),(36,-9),(33,-11),(29,-11),(27,-5),
               (-25,-5),(-28,-11),(-35,-11),(-39,-5)],LIGHT)
        shape([(-42,-6),(-43,-17),(-5,-17),(-5,-5)],'#c4c4af',PEN)
        shape([(-34,-18),(-19,-29),(6,-29),(-5,-18)],TEAL)
        shape([(-1,-19),(8,-29),(12,-29),(28,-20)],DARK)
        shape([(-42,-12),(-43,-17),(-33,-16),(-33,-13)],'#a85332',None)
        shape([(-14,-13),(-15,-16),(-4,-17),(-4,-12)],'#a85332',None)
        self.stroke(x-27*k,y-10*k,x-19*k,y-10*k,DARK,2.2)
        self.stroke(x-5*k,y-17*k,x+39*k,y-17*k,GREY,.63)
        self.stroke(x+10*k,y-28*k,x+8*k,y-6*k,PEN,.55)
        self.stroke(x+1*k,y-15*k,x+5*k,y-15*k,PEN,.78)

    def plaza(self, reverse):
        self.pavement(222,236 if reverse else 351,190)
        self.tree(103,212,149,pale=True)
        self.tree(525,212,162,pale=True)
        self.main_block(267 if reverse else 344,90)
        if reverse:
            self.poly([(15,320),(168,213),(217,213),(545,320)],'#8b8a7c',PEN,.9,193)
            for j in range(5):
                k=(j/5)**2
                self.stroke(216+124*k,218+102*k,233+251*k,218+102*k,LIGHT,1.25)
        else:
            self.poly([(11,242),(280,238),(386,254),(433,271),(219,330),(20,330)],
                      '#a7ab7c',PEN,.79,168)
            for i in range(46):
                self.spot(self.r(70,356),self.r(253,280),self.r(9,46),self.r(1,4),TEAL,26)
        for k in (126,424,493,523):
            self.tree(k,219,self.r(59,115),k in (126,523))
        for k in (273,503):
            self.stroke(k,158,k,226,PEN,1.7)
            self.line([(k-9,151),(k,158),(k+9,151)],PEN,2)
            for i in (-1,1):
                self.spot(k+i*8,151,5,2,LIGHT,241)
        self.stroke(482,90,482,214,INK,.9)
        self.poly([(482,90),(504,96),(502,107),(482,102)],'#a64d34',PEN)
        if reverse:
            self.tree(87,256,212,True)
            self.tree(142,230,134)
            self.tree(479,239,218)
            self.bell(384,235)
            for j in range(4):
                t=(j/3)**1.9
                self.parked(255+154*t,226+51*t,.4+.92*t)
        else:
            self.tree(419,224,100)
            self.tree(82,250,213)
            self.tree(552,211,154)
            self.bell(195,238)
            self.parked(43,227,.4)
            for j in range(4):
                self.rect(380,217+3*j,414,219+3*j,AMBER,PEN)
            for x in (384,410):self.stroke(x,218,x,237,INK,1.8)


def cards():
    """Yield four fixed-size RGB surfaces for the asset packer."""
    for i in range(4):
        art=Journal(1710+i)
        if i<2:
            art.plaza(i==1)
        elif i==2:
            art.garden()
        else:
            art.hall()
        # The matching half-marks are printed in the card stock. A split wheel,
        # a bamboo leaf and a stub of chalk make the seams legible at small size.
        for side in (0, 1):
            mark = i + side
            x = 599 * side
            inward = 1 - 2 * side
            shade = "#8c382a"
            if mark == 1:
                for r in (27, 23, 5):
                    for k in range(24):
                        t = pi * k / 24
                        u = t + pi / 24
                        art.stroke(x+inward*r*sin(t), 248+r*cos(t),
                                   x+inward*r*sin(u), 248+r*cos(u), shade, 2)
                for k in range(5):
                    art.stroke(x,248,x+inward*23*sin(pi*k/4),248+23*cos(pi*k/4),shade,2)
            elif mark == 2:
                for k in range(18):
                    art.stroke(x, 70, x + inward * (k+1), 103+k, "#275546", 1.6)
                    art.stroke(x, 148, x + inward * (k+1), 103+k, "#275546", 1.6)
                art.stroke(x+inward*2, 100, x+inward*2, 140, PAPER, 1.6)
            elif mark == 3:
                art.rect(x-34, 162, x+34, 184, "#477570", PEN, 1.8)
                art.rect(x-28, 169, x+28, 178, "#eee3be", "#eee3be")
        if i in (0,3):
            x, y = ((432,270) if not i else (197,246))
            for n in range(5):
                a,b = 2*pi*n/5,2*pi*(n+2)/5
                art.stroke(x+17*sin(a),y-17*cos(a),x+17*sin(b),y-17*cos(b),"#96372c",3)
            if i:
                for n in range(10):
                    art.stroke(x-7, y+n-5, x+7, y+n-5, "#96372c", 1.7)
        yield art.finish()
