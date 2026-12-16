"""Blender worker. Inputs are trusted local scripts or code on an isolated CI runner."""
from math import radians
from pathlib import Path
import json
import runpy
import sys

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tools.render_device import configure_cycles


def empty():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.use_scripts_auto_execute = False
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1
    return scene


def bounds(objects):
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    points, triangles = [], 0
    for obj in objects:
        if obj.type != 'MESH':
            continue
        mesh = obj.evaluated_get(graph)
        points.extend(mesh.matrix_world @ Vector(corner) for corner in mesh.bound_box)
        triangles += len(mesh.data.loop_triangles)
    if not triangles:
        raise ValueError('场景需要可导出的网格，请检查 build() 的输出')
    return [Vector(f(axis) for axis in zip(*points)) for f in (min, max)], triangles


def export(name, folder):
    scene = empty()
    script = ROOT / name / 'build.py'
    sys.path.insert(0, str(script.parent))
    try:
        runpy.run_path(str(script))['build']()
    finally:
        sys.path.pop(0)
    limits, faces = bounds(scene.objects)
    sizes = [list(i.size) for i in bpy.data.images if i.type == 'IMAGE' and i.users]
    info = dict(bounds=[[round(v, 4) for v in vec] for vec in limits],
                triangles=faces, textures=sizes)
    # 将内部贴图打包到离线副本，供总场景和审查图复用。
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / 'module.blend'), copy=True, compress=True)
    bpy.ops.export_scene.gltf(filepath=str(folder / 'raw.glb'), export_format='GLB',
                              export_yup=True, export_apply=True, export_animations=False,
                              export_cameras=False, export_lights=False)
    (folder / 'metrics.json').write_text(json.dumps(info), encoding='utf-8')


def append_module(folder, key, position, rotation_z):
    with bpy.data.libraries.load(str(folder / 'module.blend'), link=False) as (src, dest):
        dest.objects = src.objects
    collection = bpy.data.collections.new(key)
    bpy.context.scene.collection.children.link(collection)
    transform = Matrix.Translation(Vector(position)) @ Matrix.Rotation(radians(rotation_z), 4, 'Z')
    for obj in dest.objects:
        collection.objects.link(obj)
        if obj.parent is None:
            obj.matrix_world = transform @ obj.matrix_world
    return collection


def render(path, direction, plan=False, blend_path=None):
    scene = bpy.context.scene
    (lo, hi), _ = bounds(scene.objects)
    center = (hi + lo) * .5
    radius = (hi - lo).length
    camera = bpy.data.objects.new('Review', bpy.data.cameras.new('Review'))
    scene.collection.objects.link(camera)
    scene.camera = camera
    direction = Vector(direction).normalized()
    camera.location = center + direction * (radius * 1.5 + 2)
    camera.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler() if not plan else (0, 0, 0)
    camera.data.type = 'ORTHO'
    camera.data.clip_end = radius*4 + 100
    inv = camera.rotation_euler.to_matrix().transposed()
    corners = [inv @ Vector((x, y, z)) for x in (lo.x, hi.x) for y in (lo.y, hi.y) for z in (lo.z, hi.z)]
    width, height, _ = [max(v)-min(v) for v in zip(*corners)]
    camera.data.ortho_scale = 1.1 * max(width, height*1.5)

    light = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', type='SUN'))
    scene.collection.objects.link(light)
    light.data.energy = 2.6
    light.data.angle = .13
    light.rotation_euler = Vector((.55, .48, -1)).to_track_quat('-Z', 'Y').to_euler()
    scene.world = bpy.data.worlds.new('Day')
    scene.world.color = (.79, .83, .87)
    configure_cycles(scene)
    scene.cycles.samples = 6
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = True
    scene.render.resolution_percentage = 100
    scene.render.resolution_x, scene.render.resolution_y = (1200, 800) if plan else (900, 600)
    scene.render.image_settings.file_format = 'PNG'
    if blend_path:
        scene.render.filepath = '//campus.png'
        bpy.ops.wm.save_as_mainfile(filepath=str(blend_path), compress=True, copy=True)
    if path:
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
    for obj in (camera, light):
        bpy.data.objects.remove(obj, do_unlink=True)


def assemble(modules, folders, output, preview, blend):
    empty()
    for m in modules:
        append_module(folders[m['id']], m['id'], m['position'], m['rotation_z'])
    bpy.context.view_layer.update()
    if preview:
        render(output / 'review' / 'campus-top.png', (0, 0, 1), plan=True)
    render(output / 'review' / 'campus.png' if preview else None, (.52, -1, .78),
           blend_path=output / 'campus.blend' if blend else None)


def preview_one(folder, key, dest):
    empty()
    append_module(folder, key, [0, 0, 0], 0)
    name = key.replace('/', '-')
    render(dest / (name + '-front.png'), (0, -1, .10))
    render(dest / (name + '-angle.png'), (.65, -1, .52))


if __name__ == '__main__':
    export(sys.argv[1], Path(sys.argv[2]).resolve())
