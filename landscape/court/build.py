"""独立场地。道路、树木与室外家具和楼体分开维护。"""
from math import cos, sin, pi
from random import Random

from shared.kit import Kit


def build():
    k = Kit()
    b = k.box
    rng = Random(11)

    def tree(x, y, h):
        # 低多边形树冠。固定布局使相邻版本的对照图可比。
        k.column('trunk', x, y, .23*h, .15, .46*h, 7, .095)
        col = rng.choice(['pine', 'elm', 'lime', 'elm', 'gold'])
        n = 9
        verts = []
        for layer, (radius, z) in enumerate([(.1, .33), (.27, .52), (.24, .79), (.1, .97)]):
            for i in range(n):
                a = 2*pi*i/n + layer*.25
                r = h*radius*rng.uniform(.8, 1.22)
                verts.append((x + r*cos(a), y + r*sin(a), h*(z + rng.uniform(-.045, .045))))
        faces = [tuple(range(n-1, -1, -1)), tuple(range(3*n, 4*n))]
        for j in range(3):
            for i in range(n):
                a, t = j*n+i, j*n+(i+1) % n
                faces.extend([(a, t, a+n), (t, t+n, a+n)])
        k.mesh(col, verts, faces)

    def bed(x, y, w, d):
        b('stone', x, y, .115, w+.52, d+.52, .23)
        b('lawn', x, y, .24, w, d, .11)

    b('sand', 0, 0, -1.08, 101, 65, 1)
    b('cream', 0, 0, -.38, 101, 65, .48)
    b('paving', 0, 0, -.07, 100, 64, .14)
    for i in range(-16, 17):
        b('joint', i*3, 0, .003, .025, 64, .005)
    for i in range(-10, 11):
        b('joint', 0, i*3, .003, 100, .025, .005)
    # 林带、步道、建筑间的绿地。
    for s in (-1, 1):
        bed(44*s, 0, 7, 57)
        for y in range(-26, 27, 6):
            tree(s*(44+rng.uniform(-1, 1)), y, rng.uniform(6, 10))
        for y in (-19, -10, 0, 11, 22):
            b('hedge', s*41.4, y, .55, .85, 7, .78)
    bed(0, 26, 74, 6.3)
    for x in range(-34, 35, 5):
        tree(x, 26+rng.uniform(-1, 1), rng.uniform(7, 10))
    bed(1.3, 10, 4.8, 17)
    for y in (3.7, 9.5, 15.4):
        tree(1.2, y, rng.uniform(5, 7))
    for x, w in [(-31, 13), (-8.3, 11.5), (8, 10.5), (30.2, 13.7)]:
        bed(x, -18, w, 17)
        b('grass', x, -18, .3, w-1.6, 15.4, .04)
        for dx in (-1, 1):
            for y in (-24.4, -18.2, -11.8):
                tree(x+dx*(w/2-1.7), y, rng.uniform(4.4, 6.5))
        for y in (-27.5, -8.5):
            for dx in (-2.6, 2.6):
                b('metal', x+dx, y, .21, 2.4, .45, .42)
                b('wood', x+dx, y, .47, 2.52, .55, .13)
    for x in (-38, -24, -14, -2, 3, 14, 23, 38):
        for y in (-28, -7):
            k.column('metal', x, y, 1.55, .065, 3.1, 8)
            k.column('white', x, y, 3.21, .18, .45, 8, .23)
            k.column('roof', x, y, 3.5, .29, .15, 8, .08)
    for y in (-30, -5.5, 21):
        b('concrete', 0, y, .01, 80, .35, .02)
    k.finish()
