"""Apply a browser camera to a private copy of the original Blender scene (Blender 5.3)."""
import json
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_device import configure_cycles

source, dest, *region_tools = sys.argv[sys.argv.index('--')+1:]
job = json.loads(Path(source).read_text())
scene = bpy.context.scene
if region_tools:
    sys.path.insert(0, region_tools[0])
    from region_blender import apply_regions
    apply_regions(scene)
scene.frame_set(job['frame'])
# Blender looks down -Z with camera-local Y up, as does the existing glTF viewer.
web_to_world = Matrix(((1,0,0,0), (0,0,-1,0), (0,1,0,0), (0,0,0,1)))
pose = web_to_world @ Matrix([job['matrix'][i:i+4] for i in range(0,16,4)]).transposed()
original = scene.camera
cam = original.data.copy()
cam.animation_data_clear()
obj = bpy.data.objects.new('BNU single view',cam)
scene.collection.objects.link(obj)
obj.matrix_world = pose
scene.camera = obj
# A timeline marker can reselect the animated film camera when Cycles evaluates the frame.
for marker in list(scene.timeline_markers):
    if marker.camera:
        scene.timeline_markers.remove(marker)
width, height = job['size']
ratio = width / height
cam.sensor_fit = 'HORIZONTAL'
cam.sensor_width = 36
cam.clip_end = 12000
cam.clip_start = .01 if job['type']=='perspective' else 1
cam.dof.use_dof = False
if job['type']=='perspective':
    cam.type = 'PERSP'
    cam.lens = cam.sensor_width * job['projection'][0] / 2
else:
    cam.type = 'ORTHO'
    cam.ortho_scale = 2 / job['projection'][0]
cam.shift_x = job['projection'][1]/2
cam.shift_y = job['projection'][2]/(2*ratio)
configure_cycles(scene)
scene.cycles.use_denoising = True
scene.cycles.samples = 32 if job['edge']==1920 else 64
scene.render.use_sequencer = False
scene.render.use_motion_blur = False
scene.render.resolution_percentage = 100
scene.render.resolution_x = width
scene.render.resolution_y = height
scene.render.pixel_aspect_x = scene.render.pixel_aspect_y = 1
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '16'
scene.render.filepath = dest
print('Cycles',job['frame'],width,height,cam.type,tuple(obj.location),flush=True)
bpy.ops.render.render(write_still=True)
