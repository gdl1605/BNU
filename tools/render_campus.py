"""Render original Cycles views and record real camera and daylight transforms in Blender 5.3.1."""
import json
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'campus/v2/views'
# Representative frames and sample counts from the author's v2 shot list and Rebuild.txt.
SHOTS = [
    ('木铎', 66, 16), ('京师学堂', 198, 14), ('四合院', 336, 14), ('图书馆', 443, 18),
    ('牡丹园', 576, 16), ('生物园', 684, 20), ('东操场', 786, 16), ('双场', 894, 12),
    ('升旗台', 1008, 18), ('前主楼', 1128, 14), ('京师广场', 1272, 16), ('海淀全景', 1386, 14)
]
WEB = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))


def setup(scene):
    prefs = bpy.context.preferences.addons['cycles'].preferences
    if '--cpu' in sys.argv:
        scene.cycles.device = 'CPU'
    elif sys.platform == 'darwin':
        prefs.compute_device_type = 'METAL'
        prefs.refresh_devices()
        for device in prefs.devices:
            device.use = device.type == 'METAL'
            print('Device', device.name, device.use, flush=True)
        scene.cycles.device = 'GPU'
    scene.render.engine = 'CYCLES'
    scene.render.use_sequencer = False
    scene.render.resolution_percentage = 50
    scene.render.resolution_x = 3840
    scene.render.resolution_y = 2160
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.quality = 96
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4


def pose(s, name, frame):
    s.frame_set(frame)
    obj = s.camera
    camera = obj.data
    lights = []
    for light in s.objects:
        if light.type == 'LIGHT' and not light.hide_render and light.data.energy > 0:
            lights.append(dict(name=light.name, type=light.data.type, energy=light.data.energy,
                               width=getattr(light.data,'size',0), height=getattr(light.data,'size_y',0),
                               up=list((WEB @ light.matrix_world).to_quaternion() @ Vector((0,1,0))),
                               color=list(light.data.color), location=list(WEB @ light.matrix_world.translation),
                               direction=list((WEB @ light.matrix_world).to_quaternion() @ Vector((0,0,-1)))))
    transform = WEB @ obj.matrix_world
    return dict(name=name, frame=frame, camera=obj.name, matrix=list(v for row in transform.transposed() for v in row),
                lens=camera.lens, sensor=camera.sensor_width, shift=[camera.shift_x, camera.shift_y],
                focus=camera.dof.focus_distance, aperture=camera.dof.aperture_fstop,
                exposure=s.view_settings.exposure, lights=lights)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    s = bpy.context.scene
    setup(s)
    shots = [pose(s, name, frame) for name,frame,_ in SHOTS]
    (OUT/'shots.json').write_text(json.dumps(shots, ensure_ascii=False, indent=2)+'\n')
    args = [arg for arg in sys.argv[sys.argv.index('--')+1:] if arg != '--cpu'] if '--' in sys.argv else []
    for i in (map(int, args) if args else range(1,13)):
        name, frame, samples = SHOTS[i-1]
        s.frame_set(frame)
        s.cycles.samples = samples
        s.render.filepath = str(OUT / f'{i:02}.jpg')
        print('Rendering', i, frame, s.camera.name, s.view_settings.view_transform, s.view_settings.look, flush=True)
        bpy.ops.render.render(write_still=True)
