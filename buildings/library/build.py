"""红砖阅读楼示例。正面朝南，楼座中心为局部原点。"""
from math import pi
from shared.kit import Kit


def build():
    k = Kit()
    b = k.box
    b('concrete', 0, 0, .35, 33, 17, .7)
    b('brick', 0, 0, 6.35, 32, 16, 11.3)
    for z in [.9, 4.45, 8.15, 11.9]:
        b('stone', 0, 0, z, 32.5, 16.5, .22)
    for i in range(3):
        z = 2.8 + 3.7*i
        for j in range(-4, 5):
            if abs(j) > 1:
                k.window(j*3.5, -8, z, glass='sky' if (i+j) % 4 == 1 else 'pane')
            k.window(j*3.5, 8, z, angle=pi)
        for side in [-1, 1]:
            for y in [-5.7, -1.9, 1.9, 5.7]:
                k.window(16*side, y, z, angle=pi/2*side)
    for x in [-15.6, -12.25, -8.75, -5.25, 5.25, 8.75, 12.25, 15.6]:
        b('brick_dark', x, -8.12, 6.32, .43, .4, 10.9)
    for z, w, d, h, mat in [(12.2, 33.2, 17.2, .42, 'cream'), (12.73, 32.6, 16.6, .65, 'brick'),
                           (13.1, 33, 17, .18, 'stone'), (13.21, 31.6, 15.6, .12, 'roof')]:
        b(mat, 0, 0, z, w, d, h)
    # 入口门廊、檐口与采光顶。
    b('pane', 0, -8.08, 6.5, 10.2, .2, 11.25)
    for x in range(-4, 5):
        b('brass', x, -8.23, 6.5, .075, .13, 11.2)
    for z in [3.95, 7.8, 11.45]:
        b('metal', 0, -8.21, z, 10.2, .16, .16)
    b('door', 0, -8.4, 2.23, 5.8, .48, 3.1)
    for x in [-2.75, -1.38, 0, 1.38, 2.75]:
        b('brass', x, -8.7, 2.2, .085, .1, 3.1)
    for i in range(5):
        b('stone', 0, -11.9+i*.46, .07*(i+1), 11.7, .47, .14*(i+1))
    b('stone', 0, -9.15, .35, 11.7, 2.25, .7)
    for x in [-5, -3, -1, 1, 3, 5]:
        k.column('cream', x, -9.58, 6.45, .31, 11.5, top=.25)
        for z in [.99, 11.92]:
            b('stone', x, -9.58, z, .86, .86, .55)
    b('stone', 0, -9.15, 12.55, 11.9, 3.2, .85)
    b('brick_dark', 0, -9.15, 13.34, 11.2, 2.8, .76)
    b('cream', 0, -9.15, 13.87, 12.1, 3.3, .32)
    b('metal', 0, .4, 13.75, 13, 6, 1)
    b('sky', 0, .4, 14.32, 12.6, 5.7, .2)
    for x in range(-6, 7):
        b('metal', x, .4, 14.47, .08, 5.85, .1)
    k.finish()
