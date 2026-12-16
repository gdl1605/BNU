"""Blender 5.3.1 worker. Keep detail in native campus world coordinates throughout."""
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from regions import REGIONS, regions
from render_campus import SHOTS
from render_device import configure_cycles


def start(base, folder, *names):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    detail = bpy.data.collections.new('Detail')
    scene.collection.children.link(detail)
    bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children['Detail']
    if names:
        # Load only the owned objects and dependencies, even on a member's laptop.
        with bpy.data.libraries.load(base, link=False) as (_, dest):
            dest.objects = list(names)
        for name, obj in zip(names, dest.objects):
            if obj is None:
                raise ValueError(f'{base} 缺少 {name}')
            detail.objects.link(obj)
        bpy.context.view_layer.update()
        corners = [obj.matrix_world @ Vector(p) for obj in detail.objects for p in obj.bound_box]
        lo, hi = (Vector(fn(axis) for axis in zip(*corners)) for fn in (min, max))
        scene.cursor.location = (lo + hi) / 2
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active.region_3d
                view.view_location = scene.cursor.location
                view.view_distance = (hi - lo).length
    bpy.data.use_autopack = True
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(folder)/'detail.blend'), compress=True)


def preview(source, raw):
    bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    scene.frame_set(1272)
    collection = scene.collection.children.get('Preview') or scene.collection.children['Detail']
    # Apply modifiers and drop image maps in this export only. No changes are saved to the master.
    bpy.ops.export_scene.gltf(filepath=raw, export_format='GLB', collection=collection.name,
                              export_image_format='NONE', export_apply=True, export_animations=False,
                              export_cameras=False, export_lights=False, export_yup=True,
                              export_current_frame=True, export_skins=False)


def apply_regions(scene):
    areas = list(regions())
    # Free original names before appending. An incoming object may itself have the original name.
    for area in areas:
        for name in area['replaces']:
            bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)
    for area in areas:
        path = REGIONS / area['id'] / 'detail.blend'
        with bpy.data.libraries.load(str(path), link=False) as (_, dest):
            dest.collections = ['Detail']
        detail, = dest.collections
        detail.name = 'BNU / ' + area['id']
        scene.collection.children.link(detail)
        print(detail.name, len(detail.all_objects), '个精模对象', flush=True)


def assemble(base, output, shot=None):
    bpy.ops.wm.open_mainfile(filepath=base, load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    apply_regions(scene)
    name, frame, samples = SHOTS[int(shot or 11)-1]
    scene.frame_set(frame)
    configure_cycles(scene)
    scene.render.use_sequencer = False
    scene.render.resolution_x, scene.render.resolution_y = 3840, 2160
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_depth = '16'
    scene.render.filepath = '//campus-####'
    bpy.ops.wm.save_as_mainfile(filepath=output, copy=True, compress=True, relative_remap=False)
    if shot:
        # Use the film's sampling for the still. The saved master keeps its own Cycles settings.
        scene.cycles.samples = samples
        scene.cycles.use_denoising = True
        scene.render.filepath = str(Path(output).parent / f'campus-{frame:04}.png')
        print(name, frame, samples, 'samples', scene.render.filepath, flush=True)
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    action, *args = sys.argv[sys.argv.index('--')+1:]
    {'start': start, 'preview': preview, 'assemble': assemble}[action](*args)
