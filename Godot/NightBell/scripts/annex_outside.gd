extends Node3D
## Rainy establishing shot for the teaching wing. The four meshes of the shell
## are from campus/v2/district.glb. The entrance, lamps and yard are original.
const Builder := preload("res://scripts/campus_mesh.gd")
const Plates := preload("res://scripts/plates.gd")
const BUILDING := preload("res://assets/annex.res")
const FACADE := preload("res://assets/annex_facade.gdshader")
const RAIN := preload("res://assets/annex_rain.gdshader")
const ROAD := preload("res://assets/annex_paving.gdshader")
const STONE := "888879"
const TRIM := "a19b85"
const FASCIA := "4f534c"
const DARK := "162022"
const BRASS := "9b7b44"
const PAINT := "36423d"
const OAK := "522d21"
const LEAVES := ["433e26","65552d","a38136","665231","514f33","75632a"]
var environment := Environment.new()
var _clock := 0.0
var _windows: Array[ShaderMaterial] = []
var _road := ShaderMaterial.new()
var _rain := ShaderMaterial.new()
var _rng := RandomNumberGenerator.new()
var _moon := DirectionalLight3D.new()
var _lamp: SpotLight3D
var _tube: MeshInstance3D
var _g: Builder
var _flashes := true

func build() -> void:
	name="TeachingBuilding2"
	_rng.seed=1956
	_g=Builder.new(self)
	_night()
	_shell()
	_gate()
	_yard()
	_g.finish()
	_rainfall()

func _night() -> void:
	environment.background_mode=Environment.BG_COLOR
	environment.background_color=Color("172b31")
	environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color=Color("86a6a9")
	environment.ambient_light_energy=0.24
	environment.tonemap_mode=Environment.TONE_MAPPER_ACES
	environment.tonemap_exposure=1.14
	environment.tonemap_white=6.0
	environment.fog_enabled=true
	environment.fog_light_color=Color("284559")
	environment.fog_light_energy=0.36
	environment.fog_density=0.019
	environment.volumetric_fog_density=0.019
	environment.volumetric_fog_length=42.0
	environment.volumetric_fog_albedo=Color("8ea4a8")
	environment.volumetric_fog_ambient_inject=0.36
	environment.volumetric_fog_anisotropy=0.27
	environment.glow_blend_mode=Environment.GLOW_BLEND_MODE_ADDITIVE
	environment.glow_intensity=0.83
	environment.glow_bloom=0.017
	environment.glow_hdr_threshold=0.85
	environment.ssao_radius=0.83
	environment.ssao_intensity=3.3
	environment.ssao_power=2.5
	_moon.rotation_degrees=Vector3(-39,53,0)
	_moon.light_color=Color("8dbdcf")
	_moon.light_energy=0.43
	_moon.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	_moon.directional_shadow_max_distance=33.5
	_moon.light_volumetric_fog_energy=0.24
	_moon.shadow_enabled=true
	add_child(_moon)

func quality(level: int, flashes: bool) -> void:
	var modern := RenderingServer.get_current_rendering_method()=="forward_plus"
	environment.volumetric_fog_enabled=modern and level>0
	environment.glow_enabled=level>0
	environment.ssao_enabled=level>0 and modern
	_moon.shadow_enabled=level>0
	_flashes=flashes

func _shell() -> void:
	var building := MeshInstance3D.new()
	building.mesh=BUILDING
	building.layers=1|8
	building.name="教二楼"
	add_child(building)
	for i in BUILDING.get_surface_count():
		var source: StandardMaterial3D = BUILDING.surface_get_material(i)
		var label := BUILDING.surface_get_name(i)
		var mat := ShaderMaterial.new()
		mat.shader=FACADE
		mat.set_shader_parameter("texture_noise",_g.pane.get_shader_parameter("speckle"))
		mat.set_shader_parameter("pigment",source.albedo_color)
		if "中空玻璃" in label or "馆玻" in label or "布帘" in label or "室内" in label:
			mat.set_shader_parameter("category",1.0)
			_windows.append(mat)
		elif "水刷石" in label or "浅米涂料" in label:
			mat.set_shader_parameter("category",0.0)
		else:
			mat.set_shader_parameter("category",2.0)
		building.set_surface_override_material(i,mat)

func _gate() -> void:
	_g.push(Vector3(0,0,8.32))
	# Granite stair nosings, stone door jambs and low side returns.
	for i in 5:
		var depth := 4.51-i*0.366
		var y := i*0.144
		_g.block(Vector3(0,y+0.068,depth*0.5),Vector3(8.2,0.14,depth),STONE,_g.STONE)
		_g.block(Vector3(0,y+0.138,depth),Vector3(8.29,0.032,0.084),TRIM,_g.STONE)
		for x in [-2.88,-1.44,0,1.44,2.88]:
			_g.block(Vector3(x,y+0.14,depth-0.17),Vector3(0.009,0.007,0.31),FASCIA)
	for s in [-1,1]:
		_g.block(Vector3(s*3.82,0.67,1.51),Vector3(0.57,1.34,3.11),FASCIA,_g.BRICK)
		_g.block(Vector3(s*3.82,1.367,1.55),Vector3(0.65,0.091,3.21),TRIM,_g.STONE)
		_g.block(Vector3(s*3.82,0.59,3.68),Vector3(0.55,0.73,1.57),FASCIA,_g.STONE,Vector3(0.36,0,0))
		_g.block(Vector3(s*3.82,0.98,3.68),Vector3(0.61,0.10,1.66),TRIM,_g.STONE,Vector3(0.36,0,0))
		for t in [0.0,0.5,1.0]:
			var base := Vector3(s*2.34,0.75-0.56*t,2.85+1.48*t)
			_g.rod(base,base+Vector3(0,0.81,0),0.025,"74736c")
		for rise in [0.49,0.81]:
			_g.rod(Vector3(s*2.34,0.75+rise,2.79),Vector3(s*2.34,0.19+rise,4.39),0.026,"959288")
	# Frame a central entrance on the original facade. All elevations follow its storeys.
	_g.block(Vector3(0,2.858,0.051),Vector3(6.41,5.656,0.83),FASCIA,_g.BRICK)
	_g.block(Vector3(0,2.403,0.494),Vector3(4.47,3.486,0.21),DARK,_g.METAL)
	for side in [-1,1]:
		_g.block(Vector3(2.803*side,2.533,0.485),Vector3(1.18,4.271,0.42),STONE,_g.STONE)
		for i in 8:
			_g.block(Vector3(2.811*side,0.98+0.474*i,0.753),Vector3(1.165,0.462,0.158),TRIM if i%4==2 else STONE,_g.STONE)
		for x in [2.205,3.405]:
			_g.block(Vector3(side*x,2.819,0.824),Vector3(0.135,4.21,0.25),TRIM,_g.STONE)
			_g.block(Vector3(side*x,0.898,0.83),Vector3(0.202,0.354,0.307),FASCIA,_g.STONE)
	for i in 4:
		var x := (i-1.5)*1.043
		_g.push(Vector3(x,0.704,0.641),0.0 if i!=2 else -0.122)
		_g.block(Vector3(0,1.338,0.0),Vector3(1.018,2.672,0.069),OAK,_g.WOOD)
		_g.block(Vector3(0,0.504,0.045),Vector3(0.834,0.787,0.044),"382720",_g.WOOD)
		_g.block(Vector3(0,0.506,0.072),Vector3(0.738,0.688,0.047),"613828",_g.WOOD)
		_g.block(Vector3(0,1.798,0.04),Vector3(0.814,1.48,0.023),"172322",_g.GLASS)
		_g.sheet(Vector3(0,1.807,0.068),Vector2(0.797,1.472),_g.pane)
		_g.block(Vector3(0,1.807,0.084),Vector3(0.033,1.485,0.033),OAK,_g.WOOD)
		for y in [1.05,1.81,2.554]:
			_g.block(Vector3(0,y,0.083),Vector3(0.81,0.047,0.047),OAK,_g.WOOD)
		var sign_x := 1.0 if i%2==0 else -1.0
		_g.rod(Vector3(sign_x*0.421,0.89,0.161),Vector3(sign_x*0.421,1.409,0.161),0.031,BRASS)
		for y in [0.91,1.38]:
			_g.rod(Vector3(sign_x*0.421,y,0.035),Vector3(sign_x*0.421,y,0.167),0.027,BRASS)
		_g.block(Vector3(0,3.022,0),Vector3(1.039,0.583,0.067),"263735",_g.GLASS)
		for u in 5:
			_g.block(Vector3((u-2)*0.247,3.013,0.071),Vector3(0.018,0.614,0.021),DARK,_g.METAL)
		_g.pop()
	_g.block(Vector3(0,4.374,0.65),Vector3(6.76,0.722,0.53),TRIM,_g.STONE)
	for i in 3:
		_g.block(Vector3(0,4.66+0.1*i,0.535),Vector3(7.04+0.23*i,0.119,1.17+0.27*i),STONE if i==1 else TRIM,_g.STONE)
	_g.block(Vector3(0,5.282,0.52),Vector3(6.526,0.84,0.409),FASCIA,_g.BRICK)
	_g.block(Vector3(0,5.756,0.52),Vector3(6.876,0.206,0.771),TRIM,_g.STONE)
	_g.block(Vector3(0,5.305,0.985),Vector3(3.029,1.172,0.696),FASCIA,_g.STONE)
	Plates.mount(_g,Vector3(0,5.313,1.369),2.87,10,false,false)
	_g.block(Vector3(0,3.973,1.56),Vector3(5.37,0.106,2.019),PAINT,_g.RUST)
	_g.block(Vector3(0,3.864,2.55),Vector3(5.49,0.258,0.087),DARK,_g.RUST)
	for s in [-1,1]:
		_g.rod(Vector3(s*2.64,3.954,2.521),Vector3(s*2.64,4.684,0.868),0.047,"393e37")
		_g.block(Vector3(s*2.62,2.356,0.846),Vector3(0.474,0.97,0.051),"624b31",_g.METAL)
		_g.block(Vector3(s*2.62,2.356,0.878),Vector3(0.414,0.916,0.018),"272e2d",_g.METAL)
		_g.text(Vector3(s*2.62,2.36,0.891),"教\n二\n楼" if s<0 else "值\n班\n室",0.185,"ba9a69",0,2)
		_g.rod(Vector3(s*2.802,3.387,0.816),Vector3(s*2.802,3.387,1.089),0.056,DARK)
		_g.fixture(Vector3(s*2.802,3.19,1.063),Vector3(0.162,0.327,0.184),"eca65d").material_override.emission_energy_multiplier=1.71
		_g.omni(Vector3(s*2.802,3.109,1.273),"fb9844",2.68,4.39)
	_tube=_g.fixture(Vector3(0,3.854,1.246),Vector3(1.64,0.032,0.137),"ffbe76")
	_lamp=_g.spot(Vector3(0,3.78,1.512),Vector3(0,0,3.4),"f1b578",4.4,7.2,63.0)
	_lamp.light_volumetric_fog_energy=1.25
	_g.spot(Vector3(0,5.972,3.015),Vector3(0,5.287,1.363),"f0c78c",3.91,4.07,53)
	_g.pop()

func _yard() -> void:
	var ground := PlaneMesh.new()
	ground.size = Vector2(110,52)
	_road.shader=ROAD
	_road.set_shader_parameter("noise_map",_g.pane.get_shader_parameter("speckle"))
	_g.place(Vector3(0,0.014,18),ground,_road)
	for side in [-1,1]:
		_g.block(Vector3(side*24.2,0.12,12.45),Vector3(35,0.22,5.43),"373529",_g.STONE)
		for i in 25:
			_g.block(Vector3((7.5+1.42*i)*side,0.185,15.21),Vector3(1.397,0.354,0.238),"555c54",_g.STONE)
		for x in [6.9,16.7,25.4]:
			_tree(Vector3(side*x,0.12,13.86),_rng.randf_range(0.89,1.33))
		for i in 95:
			var shrub := Vector3(_rng.randf_range(7.0,26.0)*side,0.24,_rng.randf_range(13.75,14.95))
			var tip := Vector3(_rng.randf_range(-0.22,0.22),_rng.randf_range(0.36,1.15),_rng.randf_range(-0.2,0.2))
			_g.blade(shrub,shrub+tip,0.157,"414c2a",_rng.randf_range(-1.57,1.57))
		for x in range(5):
			var at := Vector3((7.3+x*1.2)*side,0.01,16.75+_rng.randf_range(-0.66,0.56))
			_g.push(at,side*_rng.randf_range(0.47,1.34),0,-0.11)
			_bicycle(x)
			_g.pop()
		_lamppost(Vector3(5.5*side,0,15.96),side<0)
	for i in 213:
		var p := Vector3(_rng.randf_range(-12.0,13.6),0.04,_rng.randf_range(12.97,29.68))
		if absf(p.x)<4.21 and _rng.randf()<0.59:
			continue
		_g.leaf(p,_rng.randf_range(-PI,PI),_rng.randf_range(0.08,0.156),LEAVES[i%LEAVES.size()])
	_tree(Vector3(-10.14,0,23.33),1.09)
	_tree(Vector3(11.44,0,21.13),1.15)

func _tree(at: Vector3,k: float) -> void:
	var trunk := at
	var swing := Vector3(_rng.randf_range(-0.15,0.15),0,_rng.randf_range(-0.1,0.11))
	for i in 5:
		var point := trunk+(Vector3.UP+swing)*0.69*k
		_g.rod(trunk,point,0.204*k-0.011*i,"574739" if i>1 else "887c66",_g.RUST)
		trunk=point
	for i in 7:
		var dir := Vector3(cos(2.41*i),_rng.randf_range(0.49,1.5),sin(2.41*i)).normalized()
		_twigs(trunk,dir,2.93*k,0.113*k,3)

func _twigs(at: Vector3,axis: Vector3,span: float,radius: float,depth: int) -> void:
	var end := at+axis*span
	_g.rod(at,end,radius,"342f28",_g.WOOD)
	if depth>0:
		for sign_x in [-1,1]:
			var a := axis.rotated(Vector3.UP,sign_x*_rng.randf_range(0.34,1.04))
			a.y += _rng.randf_range(-0.54,0.28)
			_twigs(end,a.normalized(),span*_rng.randf_range(0.52,0.83),radius*_rng.randf_range(0.50,0.68),depth-1)
	else:
		for i in 5:
			var direction := Vector3(_rng.randf_range(-0.72,0.72),_rng.randf_range(-0.31,0.56),_rng.randf_range(-0.62,0.62))
			_g.blade(end,end+direction,0.17,LEAVES[_rng.randi_range(0,5)],_rng.randf_range(-PI,PI))

func _bicycle(i: int) -> void:
	var paint: String = ["292c25","6a4326","525e68","26372d","6d2f21"][i%5]
	for s in [-1,1]:
		var center := Vector3(s*0.546,0.354,0)
		var rim := center+Vector3.UP*0.344
		for j in 24:
			var angle := (j+1)*TAU/24.0
			var next := center+Vector3(sin(angle),cos(angle),0)*0.344
			_g.rod(rim,next,0.022,"121a1d",_g.CLOTH)
			if j%2==0:
				_g.rod(center,rim,0.0037,"697066")
			rim=next
		_g.rod(center,Vector3(-0.2 if s<0 else 0.428,0.875,0),0.022,paint)
		_g.rod(Vector3(-0.546,0.354,0),Vector3(-0.112,0.311,0),0.015,paint)
	_g.rod(Vector3(-0.24,0.977,0),Vector3(-0.112,0.311,0),0.024,paint)
	_g.rod(Vector3(-0.112,0.311,0),Vector3(0.438,0.753,0),0.024,paint)
	_g.rod(Vector3(-0.191,0.854,0),Vector3(0.427,0.791,0),0.021,paint)
	_g.rod(Vector3(0.43,0.80,0),Vector3(0.391,1.107,0),0.017,"a8aaa6")
	_g.rod(Vector3(0.39,1.107,-0.26),Vector3(0.39,1.107,0.26),0.019,"818a88")
	_g.oval(Vector3(-0.228,0.978,0),Vector3(0.32,0.088,0.21),DARK,_g.CLOTH)
	_g.block(Vector3(0.604,0.86,0),Vector3(0.26,0.226,0.36),DARK,_g.RUST)
	_g.block(Vector3(0.604,0.972,0),Vector3(0.29,0.019,0.38),PAINT,_g.RUST)

func _lamppost(at: Vector3,on: bool) -> void:
	_g.push(at)
	_g.rod(Vector3.ZERO,Vector3.UP*0.81,0.15,DARK,_g.RUST)
	_g.rod(Vector3.ZERO,Vector3.UP*4.9,0.072,PAINT,_g.RUST)
	for h in [0.07,0.79,4.32,4.66]:
		_g.rod(Vector3.UP*h,Vector3.UP*(h+0.065),0.162 if h<1 else 0.112,FASCIA)
	_g.rod(Vector3.UP*4.23,Vector3.UP*4.585+Vector3.BACK*0.5,0.03,PAINT)
	_g.rod(Vector3.UP*4.82,Vector3.UP*4.82+Vector3.BACK*0.94,0.046,PAINT)
	_g.rod(Vector3(0,4.74,0.94),Vector3(0,4.84,0.94),0.39,PAINT,_g.RUST)
	if on:
		_g.fixture(Vector3(0,4.65,0.94),Vector3(0.428,0.15,0.428),"9fdad7").material_override.emission_energy_multiplier=2.38
		var source := _g.spot(Vector3(0,4.551,0.94), Vector3(0,0,1.5),"9edfd1",5.61,9.75,56)
		source.light_volumetric_fog_energy = 2.72
		_g.omni(Vector3(0,4.34,0.94),"b0dfdb",1.4,3.4)
	else:
		_g.oval(Vector3(0,4.65,0.94),Vector3(0.52,0.225,0.52),"4e554e",_g.GLASS)
	_g.pop()

func _rainfall() -> void:
	var mesh := QuadMesh.new()
	mesh.size = Vector2(0.013,0.238)
	_rain.shader=RAIN
	mesh.material=_rain
	var scatter := MultiMesh.new()
	scatter.transform_format=MultiMesh.TRANSFORM_3D
	scatter.use_custom_data=true
	scatter.mesh=mesh
	scatter.instance_count=2750
	var drops := MultiMeshInstance3D.new()
	drops.multimesh=scatter
	drops.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for i in scatter.instance_count:
		var p := Vector3(_rng.randf_range(-21.0,18.0),_rng.randf_range(0.02,1.22),_rng.randf_range(10.3,31.0))
		scatter.set_instance_transform(i,Transform3D(Basis.IDENTITY,p))
		scatter.set_instance_custom_data(i,Color(_rng.randf(),_rng.randf(),_rng.randf()))
	drops.extra_cull_margin=18.0
	add_child(drops)

func frame(dt: float, camera: Camera3D, motion: float) -> void:
	_clock += dt
	var beat := fposmod(_clock+1.34,13.0)
	var flash := exp(-beat*3.1)*(0.55+0.45*sin(11.0*beat)) if _flashes else 0.0
	var fault := exp(-maxf(0.0,beat-0.5)*3.06)*smoothstep(0.1,0.41,beat)
	var pulse := fault*(0.45+0.53*cos(14.0*beat)) if _flashes else fault*0.24
	_lamp.light_energy=4.42-2.78*pulse
	_tube.material_override.emission_energy_multiplier=2.42-2.05*pulse
	environment.ambient_light_energy=0.23+0.21*flash
	_moon.light_energy=0.51+1.54*flash
	for mat in _windows:
		mat.set_shader_parameter("clock",_clock)
		mat.set_shader_parameter("brace",fault)
	_road.set_shader_parameter("clock",_clock)
	_road.set_shader_parameter("flash",flash)
	_rain.set_shader_parameter("clock",_clock)
	_rain.set_shader_parameter("flash",flash)
	_g.weather(_clock,0.0,flash)
	camera.environment=environment
	camera.fov=56.0
	camera.position=Vector3(5.7+0.47*sin(0.082*_clock)*motion,1.32+0.055*sin(0.154*_clock)*motion,29.43+0.83*cos(_clock*0.088)*motion)
	camera.look_at(Vector3(-8.2,6.41,8.47),Vector3.UP)
