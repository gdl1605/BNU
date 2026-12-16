"""Select the Cycles device for this render process only."""
import os

import bpy


def configure_cycles(scene, *, cpu=False):
    scene.render.engine = 'CYCLES'
    if cpu or os.environ.get('BNU_RENDER_DEVICE', '').upper() == 'CPU':
        scene.cycles.device = 'CPU'
        print('Cycles CPU · 手动指定', flush=True)
        return

    prefs = bpy.context.preferences.addons['cycles'].preferences
    # Query devices per backend: a Blender build can include a backend
    # even when the machine has no usable card for it.
    for backend, *_ in prefs.get_device_types(bpy.context):
        if backend == 'NONE':
            continue
        devices = prefs.get_devices_for_type(backend)
        names = []
        for device in devices:
            device.use = device.type == backend and getattr(device, 'meets_driver_requirement', True)
            if device.use:
                names.append(device.name)
        if names:
            prefs.compute_device_type = backend
            scene.cycles.device = 'GPU'
            print(f'Cycles GPU · {backend} · {", ".join(names)}', flush=True)
            return

    # Hosted preview runners can be CPU-only.
    scene.cycles.device = 'CPU'
    print('Cycles CPU · 可用 GPU 数为 0', flush=True)
