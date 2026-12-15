"""米制构件。将静态几何按材质合批，保留可读的 Blender 对象名。"""
from collections import defaultdict
from math import cos, pi, sin

import bpy

PALETTE = {
    'brick': 'AE5943', 'brick_light': 'CA7658', 'brick_dark': '873D32',
    'stone': 'E3D6BB', 'cream': 'F8EBD2', 'concrete': 'B5AC9D', 'sand': 'D0B78E',
    'roof': '555E62', 'metal': '394751', 'pane': '446474', 'sky': '73929A',
    'wood': 'A3613E', 'door': '424E54', 'paving': 'D9D1C1', 'joint': 'BCB5A6',
    'grass': '96AD70', 'lawn': 'A6BC7F', 'trunk': '765340', 'hedge': '577555',
    'elm': '6D9254', 'pine': '456C55', 'lime': '8CA95C', 'gold': 'C9A648',
    'white': 'FFF0D1', 'brass': 'C29854', 'red': '8D252A',
}


class Kit:
    def __init__(self):
        self.parts = defaultdict(lambda: ([], []))

    def mesh(self, color, vertices, faces):
        points, polygons = self.parts[color]
        offset = len(points)
        points.extend(vertices)
        polygons.extend(tuple(i + offset for i in face) for face in faces)

    def box(self, color, x, y, z, w, d, h, yaw=0):
        """中心坐标、宽深高、绕 Z 轴旋转的弧度。"""
        c, s = cos(yaw), sin(yaw)
        corners = [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]
        vertices = [(x + a*c - b*s, y + a*s + b*c, z + dz)
                    for dz in (-h/2, h/2) for a, b in corners]
        self.mesh(color, vertices, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                                    (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])

    def column(self, color, x, y, z, radius, height, sides=12, top=None):
        top = radius if top is None else top
        verts = [(x + r*cos(2*pi*i/sides), y + r*sin(2*pi*i/sides), z + dz)
                 for r, dz in [(radius, -height/2), (top, height/2)] for i in range(sides)]
        faces = [(i, (i+1) % sides, (i+1) % sides + sides, i+sides) for i in range(sides)]
        self.mesh(color, verts, faces + [tuple(reversed(range(sides))), tuple(range(sides, sides*2))])

    def window(self, x, y, z, w=2.2, h=2.25, angle=0, glass='pane'):
        """局部 -Y 为朝外方向。"""
        def strip(mat, dx, depth, dz, width, thick, height):
            self.box(mat, x+dx*cos(angle)+depth*sin(angle), y+dx*sin(angle)-depth*cos(angle),
                     z+dz, width, thick, height, angle)
        strip('metal', 0, .035, 0, w+.15, .12, h+.15)
        strip(glass, 0, .11, 0, w, .05, h)
        for dx in (-w/4, w/4):
            strip('cream', dx, .15, 0, .055, .06, h)
        strip('cream', 0, .16, .22*h, w, .06, .06)
        strip('stone', 0, .14, -h/2-.08, w+.35, .42, .16)

    def finish(self):
        for color, (points, polys) in self.parts.items():
            rgb = bytes.fromhex(PALETTE.get(color, color))
            mat = bpy.data.materials.new(color)
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get('Principled BSDF')
            bsdf.inputs['Base Color'].default_value = [*(pow(v / 255, 2.2) for v in rgb), 1]
            bsdf.inputs['Roughness'].default_value = .26 if color in ('pane', 'sky') else .8
            mesh = bpy.data.meshes.new(color)
            mesh.from_pydata(points, [], polys)
            mesh.materials.append(mat)
            mesh.update()
            obj = bpy.data.objects.new(color, mesh)
            bpy.context.collection.objects.link(obj)
