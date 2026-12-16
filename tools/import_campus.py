"""Extract the static meshes of BNU_Campus.blend v2 at the Jingshi Square hero frame, once per prototype."""
from collections import defaultdict
import json
from pathlib import Path
import subprocess
import sys

import bpy
import numpy as np
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.cache/v2/geometry'
# Rotate the complete scene from Blender Z-up into glTF Y-up, including instance transforms.
WEB = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
NAMES = {
    'ground': '校园路网', 'roads': '街道细部', 'hall': '前主楼', 'library': '图书馆与后主楼',
    'square': '京师广场', 'bell': '木铎', 'academy': '京师学堂', 'court': '四合院',
    'science': '科技楼', 'stadium': '体育场馆', 'peony': '牡丹园', 'garden': '生物园',
    'district': '教学区', 'north': '北区', 'south': '南院', 'homes': '生活区',
    'city': '周边街区', 'gate': '校门', 'street': '街景', 'trees': '校园林木',
    'canopy': '近景林木', 'plants': '花木与草坪', 'life': '人车与设施', 'grove': '远景林木',
    'botany': '生物园微景', 'hedge': '灌木', 'details': '校园小品'
}


def section(c):
    if c.startswith('01.'): return 'bell'
    if c.startswith('H'): return 'hall'
    if c[:2].isdigit() and c[2:4] == '  ': return 'library'
    if c.startswith(('03', '04 |', '06a')): return 'square'
    if c.startswith('05 |'): return 'district'
    if c.startswith(('08 |', '南门', '新街口', '次入口')): return 'gate'
    if c.startswith(('10 |', '12 |')): return 'homes'
    if c.startswith('11 |'): return 'north'
    if c.startswith(('13 | 南院', '15b')): return 'south'
    if c.startswith(('13 | 科技', '11F')): return 'science'
    if c.startswith('14 | 京师'): return 'academy'
    if c.startswith('14 | 电子'): return 'district'
    if c.startswith('15 | 四合'): return 'court'
    if c.startswith(('体 ', '16b')): return 'stadium'
    if c.startswith(('17 |', '19 | 学院')): return 'ground'
    if c.startswith('道路'): return 'roads'
    if c.startswith(('牡丹园', '莲池', '阅读区', '古树')): return 'peony'
    if c.startswith('生物园'): return 'garden'
    if c.startswith('Bio |'): return 'botany'
    if c.startswith(('住宅', '北城', '外部', '学院南路', '远林')): return 'city'
    if c.startswith(('Cars', 'Campus', 'BNU • Walker', 'BNU • Bicycle', 'Peony')): return 'life'
    if c.startswith('BNU •'):
        if 'far' in c: return 'grove'
        if 'near' in c or 'court_maple' in c or 'west' in c: return 'canopy'
        if 'shrub' in c or 'hedge' in c: return 'hedge'
        return 'trees'
    if c.startswith(('Paeonia', 'Acer', 'Bent grass', '树池', '宿根', '19 | 树下')): return 'plants'
    if c.startswith(('临街', '06b')): return 'street'
    return 'details'


def field(seq, name, width, dtype=np.int32):
    values = np.empty(len(seq)*width, dtype=dtype)
    seq.foreach_get(name, values)
    return values.reshape(-1, width)


def shader(m):
    # Keep the material slots and the actual Principled inputs, including simple image maps.
    if not m:
        return dict(name='Default', color=[.5,.5,.5,1], metal=0, rough=.5, emission=[0,0,0])
    nodes = list(m.node_tree.nodes) if m.node_tree else []
    bsdf = next((n for n in nodes if n.type=='BSDF_PRINCIPLED'), None)
    def value(name, fallback):
        if not bsdf or name not in bsdf.inputs:
            return fallback
        p = bsdf.inputs[name]
        if p.is_linked:
            node = p.links[0].from_node
            if node.type == 'VALUE':
                return node.outputs[0].default_value
            if node.type == 'RGB':
                return list(node.outputs[0].default_value)
            return fallback
        return list(p.default_value) if p.type == 'RGBA' else p.default_value
    rgba = value('Base Color', list(m.diffuse_color))
    rgba[3] = value('Alpha', rgba[3])
    emissive = value('Emission Color',[0,0,0,1])
    strength = value('Emission Strength',0)
    props = dict(name=m.name, color=rgba, metal=value('Metallic',m.metallic),
                 rough=value('Roughness',m.roughness), emission=[min(1,x*strength) for x in emissive[:3]],
                 transmission=value('Transmission Weight',0), ior=value('IOR',1.5),
                 images=[n.image.name for n in nodes if n.type=='TEX_IMAGE' and n.image],
                 nodes=[n.type for n in nodes])
    return props


def geometry(mesh, stem, materials):
    # A single indexed vertex stream supports many material primitives. The key contains
    # the split normal and UV corner as well as the source vertex, preserving sharp edges.
    tri = field(mesh.loop_triangles, 'loops', 3)
    slot = field(mesh.loop_triangles, 'material_index', 1).ravel()
    order = np.argsort(slot, kind='stable')
    vi = field(mesh.loops, 'vertex_index', 1).ravel()
    normals = np.rint(field(mesh.corner_normals, 'vector', 3, np.float32)*127).astype(np.int8)
    key = vi.astype(np.int64) << 24
    for axis in range(3):
        key |= normals[:,axis].view(np.uint8).astype(np.int64) << (axis*8)
    uv = None
    if mesh.uv_layers.active and any(m and materials[m.name].get('images') for m in mesh.materials):
        uv = field(mesh.uv_layers.active.uv, 'vector', 2, np.float32)
        uv[:,1] = 1-uv[:,1]
        key = np.column_stack((key,uv.view(np.int64))).view('V16').ravel()
    _, first, indices = np.unique(key, return_index=True, return_inverse=True)
    vertices = field(mesh.vertices, 'co', 3, np.float32)[vi[first]]
    with (CACHE / stem).open('wb') as f:
        vertices.tofile(f)
        np.pad(normals[first], ((0,0),(0,1))).tofile(f)
        if uv is not None:
            uv[first].tofile(f)
        indices[tri[order]].astype(np.uint32).tofile(f)
    groups = []
    for i, size in enumerate(np.bincount(slot)):
        if size:
            mat = mesh.materials[i] if mesh.materials else None
            groups.append([mat.name if mat else 'Default', int(size)])
    return len(vertices), len(tri), groups, uv is not None


def extract_textures():
    views = ROOT/'campus/v2/views'
    views.mkdir(exist_ok=True, parents=True)
    settings = bpy.context.scene.render.image_settings
    # Export only the images used by the model and the two skies in the shot sequence.
    for image in list(bpy.data.images):
        if not image.packed_file:
            continue
        print('IMAGE',image.name, list(image.size), flush=True)
        if image.name in ('amber.hdr','sky48.hdr'):
            image.scale(2048,1024)
            settings.file_format = 'HDR'
            image.save_render(str(views/image.name))
        elif image.name.endswith('.jpg'):
            (views/image.name).write_bytes(image.packed_file.data)
        elif image.name in ('五星旗 • 织标与边缝','Botany • Venation'):
            (CACHE/(image.name+'.png')).write_bytes(image.packed_file.data)


def main():
    CACHE.mkdir(exist_ok=True, parents=True)
    if '--' not in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(Path(sys.argv[1]).resolve()), load_ui=False, use_scripts=False)
    materials = {m.name: shader(m) for m in bpy.data.materials}
    materials['Default'] = shader(None)
    (CACHE/'materials.json').write_text(json.dumps(materials, ensure_ascii=False))
    extract_textures()
    bpy.context.scene.frame_set(1272)
    graph = bpy.context.evaluated_depsgraph_get()
    placements = defaultdict(list)
    for inst in graph.object_instances:
        obj = inst.object
        if obj.type == 'MESH' and not obj.hide_render and inst.show_self:
            placements[obj.original].append(inst.matrix_world.copy())
    layers = defaultdict(list)
    for index, (source, transforms) in enumerate(placements.items()):
        obj = source.evaluated_get(graph)
        mesh = obj.data
        if not mesh.loop_triangles:
            continue
        group = source.users_collection[0].name
        layer = section(group)
        stem = str(index) + '.bin'
        count, faces, groups, uv = geometry(mesh, stem, materials)
        corners = np.array(obj.bound_box)
        center = (corners.min(axis=0) + corners.max(axis=0))/2
        half = (corners.max(axis=0) - corners.min(axis=0))/2
        matrices = np.array(transforms)
        centers = matrices[:, :3, :3] @ center + matrices[:, :3, 3]
        radii = abs(matrices[:, :3, :3]) @ half
        bounds = [(centers-radii).min(axis=0).tolist(), (centers+radii).max(axis=0).tolist()]
        poses = []
        for transform in transforms:
            loc, rot, scale = (WEB @ transform).decompose()
            poses.append([*loc, rot.x, rot.y, rot.z, rot.w, *scale])
        layers[layer].append(dict(name=source.name, group=group, file=stem, count=count,
                                  faces=faces, poses=poses, bounds=bounds, groups=groups, uv=uv))
    catalog = {}
    for key, entries in layers.items():
        bounds = np.array([e['bounds'] for e in entries])
        lo, hi = bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)
        faces = sum(e['faces']*len(e['poses']) for e in entries)
        print(key, len(entries), faces, lo.round(1), hi.round(1), flush=True)
        catalog[key] = dict(name=NAMES[key], bounds=[lo.tolist(), hi.tolist()], triangles=faces,
                            sourceTriangles=sum(e['faces'] for e in entries), entries=entries)
    (CACHE/'layers.json').write_text(json.dumps(catalog, ensure_ascii=False))
    if '--' not in sys.argv:
        subprocess.run(['node', 'tools/pack_campus.mjs'], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
