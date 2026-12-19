"""Blender 4.5 LTS. Author the falling body, splash reliefs and shed bead.

Run from the repository root. No add-ons, images or network access required.
The runtime streams are exported separately so the art can be reviewed before
integration. Coordinates here are in metres, Z up.
"""
from pathlib import Path
from math import sin, cos, pi, exp, sqrt, atan2, hypot
from random import Random
import bpy
from mathutils import Vector
import base64, json, struct, sys

ROOT = Path.cwd()
OUT = ROOT / "output/crow-ink/model"
OUT.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
TAU = 2*pi


def folder(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def saturate(t):
    return min(1., max(0., t))


def smooth(t):
    t = saturate(t)
    return t*t*(3.-2.*t)


def swash(a, mid, width):
    t = atan2(sin(a-mid), cos(a-mid))/width
    return exp(-t*t)


def bell(x, y, a, b, u, v):
    return exp(-((x-a)/u)**2-((y-b)/v)**2)


def ripple(x, y, z=0):
    return (.39*sin(4*x+1.3*y-5*z)*cos(2*x-3.9*y+z)
            + .23*cos(7*y-3*z)*sin(7.8*x+4*z)
            + .13*sin(15.2*x+2*y-6*z)*cos(14.1*y+13*z)
            + .051*sin(26*x+35*z+3*y)*cos(22*y-6*x))


# Black and white stay clearly separated under the neutral studio lights
# and under the warmer in-game sun. No metallic reflections.
tones = [(0.012,0.0135,0.015), (.863,.849,.784)]
rough = (.354, .424)


def material(idx):
    mat = bpy.data.materials.new(('Carbon • 炭黑湿面','Chalk • 暖白流痕')[idx])
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get('Principled BSDF')
    mat.diffuse_color = (*tones[idx], 1)
    bs.inputs['Base Color'].default_value = mat.diffuse_color
    bs.inputs['Roughness'].default_value = rough[idx]
    bs.inputs['Specular IOR Level'].default_value = (.265,.31)[idx]
    bs.inputs['Coat Weight'].default_value = (.056,.045)[idx]
    bs.inputs['Coat Roughness'].default_value = (.21,.27)[idx]
    # Fine surface relief in the editable studio material.
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    coords = nodes.new('ShaderNodeTexCoord')
    noise = nodes.new('ShaderNodeTexNoise')
    bump = nodes.new('ShaderNodeBump')
    coords.location = (-930,-280)
    noise.location = (-725,-240)
    bump.location = (-430,-220)
    noise.inputs['Scale'].default_value = 228 if idx else 172
    noise.inputs['Detail'].default_value = 2.75
    bump.inputs['Strength'].default_value = .23 if idx else .17
    bump.inputs['Distance'].default_value = .00029 if idx else .00023
    links.new(coords.outputs['Object'],noise.inputs['Vector'])
    links.new(noise.outputs['Fac'],bump.inputs['Height'])
    links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return mat


mats = [material(i) for i in range(2)]
models = folder('01 • Sculpt / 黑白混色')
studio = folder('02 • Studio / 预览灯光')
low = folder('03 • Runtime / 游戏网格')


class Volume:
    def __init__(self):
        self.points, self.values = [], []
        self.faces, self.pigments = [], []
        self.seams = {}

    def vertex(self, pos, value):
        self.points.append(Vector(pos))
        self.values.append(value)
        return len(self.points)-1

    def edge(self, i, j):
        key = min(i,j),max(i,j)
        if key not in self.seams:
            a, b = self.values[i], self.values[j]
            # Adjacent faces share the exact same vertices on the boundary.
            # Leave a few quantization steps before an endpoint. A very
            # short cut otherwise collapses when stored in signed 16 bits.
            length = (self.points[i]-self.points[j]).length
            margin = min(.2, max(.023, .000035/max(length,1e-8)))
            f = max(margin, min(1.-margin, a/(a-b)))
            self.seams[key] = self.vertex(self.points[i].lerp(self.points[j], f), 0.)
        return self.seams[key]

    def tri(self, i, j, k):
        ids = (i,j,k)
        sides = tuple(self.values[v] >= 0 for v in ids)
        if sides[0] == sides[1] == sides[2]:
            self.faces.append(ids)
            self.pigments.append(int(sides[0]))
            return
        # Cut through the triangle at the pigment boundary. Never float an
        # overlapping shell above the base. The two materials share normals.
        for n in (0,1):
            poly = []
            for e, v in enumerate(ids):
                if sides[e] == n:
                    poly.append(v)
                if sides[e] != sides[(e+1)%3]:
                    poly.append(self.edge(v,ids[(e+1)%3]))
            for q in range(1,len(poly)-1):
                self.faces.append((poly[0],poly[q],poly[q+1]))
                self.pigments.append(n)

    def skin(self, fn, cols, rows, reverse=False):
        # Collapsed first and last rings, with a closed longitudinal seam.
        prev = None
        for j in range(rows+1):
            ids = [self.vertex(*fn(TAU*i/cols,j/rows)) for i in range(1 if j in (0,rows) else cols)]
            if len(ids)==1:
                ids *= cols
            if prev is not None:
                for i in range(cols):
                    a,b,c,d = prev[i-1],prev[i],ids[i],ids[i-1]
                    if a!=b: self.tri(a,c,b) if reverse else self.tri(a,b,c)
                    if c!=d: self.tri(a,d,c) if reverse else self.tri(a,c,d)
            prev = ids

    def mesh(self, name, collection):
        geo = bpy.data.meshes.new(name)
        geo.from_pydata(self.points,[],self.faces)
        geo.update()
        assert not geo.validate(verbose=False), name
        for m in mats:
            geo.materials.append(m)
        geo.polygons.foreach_set('material_index',self.pigments)
        geo.polygons.foreach_set('use_smooth',[True]*len(self.faces))
        ob = bpy.data.objects.new(name,geo)
        collection.objects.link(ob)
        return ob


def falling(a, u):
    # Rounded lower mass and a slightly hooked, pulled upper end. The
    # narrow tip is displaced, so even its shadow is asymmetrical.
    t = .5-.5*cos(pi*u)
    base = 2*sqrt(max(t*(1.-t),0.))*(1.19-.94*t+.125*sin(1.55*pi*t))
    x,y = base*cos(a),base*sin(a)
    q = ripple(x,y,2*t)
    lip = swash(a,-1.28+.82*sin(t*6.1+.35), .53+.17*t)
    back = swash(a,1.42+.57*sin(t*7.-1.4),.62)
    thin = swash(a,-2.83+.38*cos(8*t),.27)
    tongue = swash(a,.16+.42*sin(8*t),.29)
    ridge = .116*sin(3*a+10*t)+.057*sin(5*a-4*t)+.03*cos(9*a+7*t)
    # Broad streaks and narrow fingers of white running over a dark core.
    pigment = t-.675+.53*lip+.42*back+.23*thin+.31*tongue+.15*q+.074*sin(3*a+t*11)
    pigment += .39*bell(x,t,.53,.187,.27,.106)*smooth(-y*3)
    pigment -= .34*bell(x,t,.21,.66,.23,.098)*smooth(-y*4)
    pigment -= .32*bell(x,t,-.35,.704,.115,.052)*smooth(-y*5)
    pigment -= .37*bell(x,t,.15,.47,.142,.05)*smooth(-y*4)
    pigment += .52*bell(x,t,-.29,.205,.14,.061)*smooth(-y*4)
    pigment += .31*bell(x,t,-.53,.327,.201,.053)*smooth(-y*4)
    pigment += .32*bell(x,t,-.54,.257,.125,.096)*smooth(y*5)
    if t < .065: pigment=min(pigment,-.01)
    if t > .864: pigment=max(pigment,.013)
    coat = smooth(.5+8*pigment)
    r=.053*base*(1+ridge*.63+.107*q+.071*coat)
    lobe=sin(pi*t)
    cx=.0055*sin(t*7+.25)+.028*t**4-.005
    cy=.006*cos(7*t+.25)-.011*t*t
    z=-.061+.148*t+(.0036*sin(3*a+9*t)+.0026*q+.0024*coat)*lobe
    return (cx+r*cos(a),cy+r*sin(a)*(.923+.045*sin(a+2*t)),z),pigment


def bead(a,u):
    z=.5-.5*cos(pi*u)
    r=.0114*sin(pi*u)*(1.33-.78*z)
    return (r*cos(a)+.003*z*z,r*sin(a)*.89,(z-.5)*.033), z-.647+.21*cos(2*a+z*4)*sin(pi*z)


def in_flight(fine):
    shape=Volume()
    shape.skin(falling,128 if fine else 72,92 if fine else 52)
    return shape


def part_spray(fine):
    shape=Volume()
    shape.skin(bead,36 if fine else 14,22 if fine else 9)
    return shape


def residue(fine,variant):
    rng=Random(4186+variant*2203)
    shift=variant*.52
    # Each arm starts wider at its root. The impact breaks into rounded,
    # detached satellite beads along only some of the original flow lines.
    arms=[(-2.91,.143,.53),(-2.47,.31,.28),(-1.78,.123,.29),
          (-1.49,.22,.27),(-.74,.12,.68),(-.30,.161,.28),
          (.11,.149,.33),(.57,.186,.22),(1.02,.16,.91),
          (1.37,.28,.32),(2.17,.144,.185),(2.64,.19,.25)]
    if variant:
        arms=[(a+rng.uniform(-.14,.14),w*rng.uniform(.94,1.18),s*rng.uniform(.66,1.27)) for a,w,s in arms]
    def radius(a):
        edge = 1.+.115*sin(4*a+.94+shift)+.061*sin(9*a-1.7)+.038*cos(17*a-.65)+.021*sin(29*a+shift)
        for angle,width,size in arms:
            q=atan2(sin(a-angle),cos(a-angle))/width
            edge+=size*(.51*exp(-q*q)+.49*exp(-q**4))
        return .093*edge
    def location(a,r):
        d=r*radius(a)
        # Curl a few longer lobes off the radial direction.
        x=d*cos(a)
        y=d*sin(a)
        return 1.12*x+y*(.19+1.09*y), y*.91-.39*x*x
    shape=Volume()
    n=192 if fine else 132
    rows=42 if fine else 16
    rings=[[shape.vertex((-.005,.003,.01615),-.64)]*n]
    for ring in range(1,rows+1):
        r=ring/rows
        ids=[]
        for i in range(n):
            a=TAU*i/n
            x,y=location(a,r)
            x-=.005*(1-r)
            y+=.003*(1-r)
            u,v=x/.084,y/.084
            noise=ripple(u*1.34,v*1.34,variant*.41)
            # A lobed dark clot, crooked tears and a thin white intrusion.
            angle=atan2(v,u)+shift
            core=.687+.081*sin(3*angle+.91)+.065*cos(5*angle-.65)+.029*sin(9*angle)+.156*noise
            core+=.42*swash(angle,-.69,.18)+.39*swash(angle,2.14,.19)
            p=hypot(u+.086,v-.017)-core
            p+=.68*bell(u,v,.28-.11*variant,.14,.18,.255)+.46*bell(u,v,-.51,-.04,.19,.095)
            p+=.67*bell(u,v,-.18,-.36,.14,.11)+.58*bell(u,v,.11,-.58,.21,.081)
            p-=.63*bell(u,v,.81,.325,.19,.117)+.47*bell(u,v,-.73,-.34,.16,.071)
            p-=.5*bell(u,v,-.115,-.82,.156,.073)
            p+=smooth((r-.83)/.14)*.36
            coat=smooth(.5-p*5.)
            taper=smooth((1.-r)*7.5)
            z=.00046+taper*(.0026+.0093*exp(-3.1*(u*u+v*v))+.004*coat+.00225*noise)
            z+=.0006*sin(11*a+2*r)*r*r*taper
            z+=.0013*exp(-((r-.87)/.091)**2)
            z=.01615+(z-.01615)*smooth(r/.21)
            ids.append(shape.vertex((x,y,max(.00036,z)),p))
        rings.append(ids)
    for outer,inner in zip(rings[1:],rings):
        for i in range(n):
            a,b,c,d=inner[i-1],outer[i-1],outer[i],inner[i]
            shape.tri(a,b,c)
            if a!=d:shape.tri(a,c,d)
    center=shape.vertex((0.,0.,-.00013),1.)
    for i in range(n):shape.tri(center,rings[-1][i],rings[-1][i-1])
    seeds=[]
    for i,(angle,w,s) in enumerate(arms):
        for j in range(1+(i%3!=1)):
            a=angle+rng.uniform(-.08,.08)
            x,y=location(a,1.+rng.uniform(.122,.28)+j*.22)
            length=rng.uniform(.006,.016)*(.56 if j else 1.)
            if hypot(x,y)+length>.245: continue
            width=rng.uniform(.46,.88)
            if all(hypot(xx-x,yy-y)>l+length for xx,yy,_,l,_,_ in seeds):
                seeds.append((x,y,a,length,width,-1 if i in (1,6,8,11) and not j else 1))
    for _ in range(13):
        a=rng.random()*TAU
        x,y=location(a,1.)
        off=rng.uniform(.016,.063)
        x+=off*cos(a)
        y+=off*sin(a)
        if all(hypot(xx-x,yy-y)>l+.008 for xx,yy,_,l,_,_ in seeds):
            seeds.append((x,y,a,rng.uniform(.003,.008),.85,-1 if rng.random()<.31 else 1))
    for x,y,angle,length,width,color in seeds:
        def oval(a,t):
            r=sin(t*pi)
            du=r*cos(a)*length*(1.+.15*sin(a))
            dv=r*sin(a)*width*length
            return (x+du*cos(angle)-dv*sin(angle), y+du*sin(angle)+dv*cos(angle),
                    .00023+.29*length*(1-cos(t*pi))*.5),color
        shape.skin(oval,18 if fine else 10,8 if fine else 3)
    return shape

# Authoring and delivery meshes use the same surface definitions. Each
# incident boundary vertex is split only for the compact game colour channel.
def export_piece(obj, key):
    mesh=obj.data
    verts,ix,lookup=[],[],{}
    for f in mesh.polygons:
        assert len(f.vertices)==3
        for i in f.vertices:
            unique=(i,f.material_index)
            if unique not in lookup:
                vertex=mesh.vertices[i]
                p=vertex.co
                n=vertex.normal
                variation = ripple(p.x*32, p.y*32, p.z*42)
                tone = saturate(.5+variation*.66)
                if key.startswith('print'):
                    tone*=.78+.22*smooth(p.z/.007)
                lookup[unique]=len(verts)
                verts.append((p.x,p.z,-p.y,n.x,n.z,-n.y, int(f.material_index)*128+int(tone*127)))
            ix.append(lookup[unique])
    assert len(verts)<65535
    scale=max(abs(k) for v in verts for k in v[:3])/32767.
    body=b''.join(struct.pack('<3h3bB',*(round(k/scale) for k in v[:3]),
                              *(round(k*127) for k in v[3:6]),v[6]) for v in verts)
    data=body+struct.pack('<%dH'%len(ix),*ix)
    print(key,len(verts),'vertices',len(ix)//3,'triangles',len(data),'bytes',flush=True)
    return dict(count=len(verts),scale=scale,bytes=base64.b64encode(data).decode('ascii'))


alternates=[('fall',in_flight),('printA',lambda fine:residue(fine,0)),
            ('printB',lambda fine:residue(fine,1)),('bead',part_spray)]
assets={}
sculpt={}
runtime={}
for name,fn in alternates:
    sculpt[name]=fn(True).mesh('HQ • '+name,models)
    runtime[name]=fn(False).mesh(name,low)
    assets[name]=export_piece(runtime[name],name)
(OUT/'droppings.json').write_text(json.dumps(assets,indent=2)+'\n',encoding='utf8')
# Separate the parts in asset viewers. Positions relative to each node
# remain identical to the game mesh, including the contact plane at zero.
runtime['fall'].location=(-.348,0,.104)
runtime['bead'].location=(-.319,.004,.224)
runtime['printA'].location=(-.035,0,.0002)
runtime['printB'].location=(.483,0,.0002)
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in runtime.values():
    o.select_set(True)
bpy.context.view_layer.objects.active=runtime['fall']
bpy.ops.export_scene.gltf(filepath=str(OUT/'Crow-droppings.glb'),export_format='GLB',
                          use_selection=True,export_materials='EXPORT',export_normals=True,
                          export_texcoords=False,export_yup=True,export_animations=False,
                          export_cameras=False,export_lights=False)
low.hide_render=True
low.hide_viewport=True

def face(o,p):
    o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()


def softbox(name,location,power,size,tone):
    a=bpy.data.lights.new(name,type='AREA')
    a.energy=power
    a.shape='DISK'
    a.color=tone
    a.size=size
    obj=bpy.data.objects.new(name,a)
    studio.objects.link(obj)
    obj.location=location
    face(obj,(0,0,.04))


softbox('Key',(-.42,-.59,.77),12,.52,(1.,.921,.808))
softbox('Broad fill',(.61,-.16,.58),5.2,.62,(.73,.842,1.))
softbox('Rim',(-.46,.58,.51),5.6,.37,(1.,.96,.9))
scene.world=bpy.data.worlds.new('Neutral studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.34,.365,.402,1.)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.42

plane=bpy.data.meshes.new('Stage')
plane.from_pydata([(-4,-4,-.0001),(4,-4,-.0001),(4,4,-.0001),(-4,4,-.0001)],[],[(0,1,2,3)])
ground=bpy.data.objects.new('Studio floor',plane)
studio.objects.link(ground)
stone=bpy.data.materials.new('Warm slate')
stone.use_nodes=True
nodes, links=stone.node_tree.nodes,stone.node_tree.links
bs=nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.83
coords=nodes.new('ShaderNodeTexCoord')
tex=nodes.new('ShaderNodeTexNoise')
mix=nodes.new('ShaderNodeMixRGB')
bump=nodes.new('ShaderNodeBump')
coords.location=(-1000,-20)
tex.location=(-760,-20)
mix.location=(-450,90)
bump.location=(-400,-170)
tex.inputs['Scale'].default_value=198
tex.inputs['Detail'].default_value=3
mix.inputs[1].default_value=(.122,.134,.138,1)
mix.inputs[2].default_value=(.225,.243,.249,1)
bump.inputs['Distance'].default_value=.00043
bump.inputs['Strength'].default_value=.38
links.new(coords.outputs['Object'],tex.inputs['Vector'])
links.new(tex.outputs['Fac'],mix.inputs[0])
links.new(mix.outputs[0],bs.inputs['Base Color'])
links.new(tex.outputs['Fac'],bump.inputs['Height'])
links.new(bump.outputs[0],bs.inputs['Normal'])
plane.materials.append(stone)
cam=bpy.data.objects.new('Model inspection',bpy.data.cameras.new('Studio lens'))
studio.objects.link(cam)
scene.camera=cam
cam.data.clip_start=.002
cam.data.clip_end=10
cam.data.type='ORTHO'
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=4
scene.render.threads_mode='FIXED'
scene.render.threads=5
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.18
scene.render.film_transparent=False

def pose(which):
    for key,ob in sculpt.items():
        ob.hide_render=ob.hide_viewport=False
        ob.location=(0.,0.,0.)
        ob.rotation_euler=(0,0,0)
        ob.scale=(1,1,1)
    scene.render.resolution_x,scene.render.resolution_y=1200,840
    cam.location=(.16,-.59,.392)
    face(cam,(0.,0.,.046))
    cam.data.ortho_scale=.663
    if which=='plate':
        sculpt['fall'].location=(-.169,-.004,.101)
        sculpt['fall'].rotation_euler=(.05,.071,.27)
        sculpt['bead'].location=(-.141,.001,.218)
        sculpt['bead'].scale=(.75,.75,.75)
        sculpt['printA'].location=(.080,.051,.0002)
        sculpt['printB'].location=(.586,.051,.0002)
        sculpt['printB'].hide_render=sculpt['printB'].hide_viewport=True
    elif which=='air':
        cam.location=(.18,-.63,.275)
        face(cam,(0,0,.131))
        cam.data.ortho_scale=.267
        sculpt['fall'].location=(0,0,.124)
        sculpt['bead'].location=(.036,.012,.207)
        sculpt['bead'].scale=(.48,.48,.48)
        for name in ['printA','printB']:
            sculpt[name].hide_render=sculpt[name].hide_viewport=True
    elif which=='marks':
        cam.location=(0,-.17,.76)
        face(cam,(0,0,0))
        cam.data.ortho_scale=.988
        scene.render.resolution_y=650
        sculpt['printA'].location=(-.223,-.021,.00025)
        sculpt['printB'].location=(.223,.02,.00025)
        sculpt['printB'].rotation_euler[2]=3.75
        for name in ['bead','fall']:
            sculpt[name].hide_render=sculpt[name].hide_viewport=True


pose('plate')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active.region_3d
        view.view_perspective='CAMERA'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.clip_start=.001
        area.spaces.active.clip_end=100
scene['project']='模拟乌鸦 · BNU'
scene['units']='m; exported meshes centered at their own origin'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Crow-droppings.blend'),compress=True)
if '--no-render' not in sys.argv:
    for mode in ['plate','marks','air']:
        pose(mode)
        scene.render.filepath=str(OUT/(mode+'.png'))
        bpy.ops.render.render(write_still=True)
