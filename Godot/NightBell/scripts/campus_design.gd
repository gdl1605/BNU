extends RefCounted
## Closed teaching wing. Local -Z always faces the classroom windows.
## The physical plan stays in campus.gd so it can run without a renderer.

const MeshBuilder := preload("res://scripts/campus_mesh.gd")
const CloisterSigns := preload("res://scripts/plates.gd")
const Furniture := preload("res://scripts/campus_furniture.gd")
const Effects := preload("res://scripts/campus_effects.gd")
const Trace := preload("res://assets/campus_trace.gdshader")
const Water := preload("res://assets/campus_water.gdshader")
const Curtain := preload("res://assets/campus_curtain.gdshader")
const METAL := "536062"
const PIPE := "778381"
const JADE := "325b58"
const TRIM := "354d4c"
const WHITE := "ddd9c9"
const FRAME := "373b38"
const WALL := "c4beb0"
const BRONZE := "b5945f"
const DANGER := "a0392a"
const DARK := "172123"
const HEIGHT := 3.6
const LIGHT_TINT := ["d9e6c2", "b1d8ec", "f58c57", "c6c894", "a1b1da", "f6c37e"]
const OVERHEAD := [0.76,1.17,0.08,0.18,0.36,0.0]

var environment := Environment.new()
var g: MeshBuilder
var _fixtures: Array[Dictionary] = []
var _trace: MeshInstance3D
var _ink := ShaderMaterial.new()
var _clock := 0.0
var _lightning := 0.0
var _quality := 1
var _flashes := true
var _uv := false
var _sampling := false
var _subjects: Array[Transform3D] = []
var _random := RandomNumberGenerator.new()
var _motion := Effects.new()
var _shadow_light: Light3D
var _blackout := 0.0
var _pool: ShaderMaterial
var _drapes: Array[ShaderMaterial] = []
var _front_board := false


func build(campus: Node3D) -> void:
	var model := Node3D.new()
	model.name = "TeachingWing"
	campus.add_child(model)
	g = MeshBuilder.new(model)
	_random.seed = 1931
	_world()
	_hall()
	_courtyard()
	var furniture := Furniture.new(g, _motion)
	for room in campus.rooms:
		g.push(Vector3(room.center.x, 0, room.center.y), room.hide_yaw)
		_front_board = room.id == 0 and not room.get("annex",false)
		g.zone(0)
		_door(room)
		g.zone(room.id + 1)
		_room(room.id)
		furniture.furnish(room, campus.furniture[room.id])
		# The inspection seal slopes towards the aisle on the front of each desk.
		_subjects.append(g._transform * _subject_transform(room))
		g.pop()
	g.zone(0)
	_ink.shader = Trace
	_ink.set_shader_parameter("speckle", g.pane.get_shader_parameter("speckle"))
	_trace = g.sheet(Vector3.ZERO, Vector2(0.238, 0.238), _ink)
	_trace.visible = false
	g.finish()
	set_quality(1, true)
	update_atmosphere(0.0, campus.spawn, 0.0, "quiet", -1)


func _subject_transform(_room: Dictionary) -> Transform3D:
	return Transform3D(Basis(Vector3.RIGHT,-0.84),Vector3(0.508,0.997,-2.171))


func _world() -> void:
	var world := WorldEnvironment.new()
	g.root.add_child(world)
	world.environment = environment
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("192c37")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("7c969e")
	environment.ambient_light_energy = 0.188
	environment.tonemap_mode = Environment.TONE_MAPPER_ACES
	environment.tonemap_exposure = 0.98
	environment.tonemap_white = 5.6
	environment.fog_enabled = true
	environment.fog_light_color = Color("30484d")
	environment.fog_light_energy = 0.29
	environment.fog_density = 0.019
	environment.volumetric_fog_density = 0.018
	environment.volumetric_fog_length = 24.0
	environment.volumetric_fog_albedo = Color("88979d")
	environment.volumetric_fog_ambient_inject = 0.22
	environment.volumetric_fog_anisotropy = 0.55
	environment.volumetric_fog_temporal_reprojection_amount = 0.71
	environment.glow_intensity = 0.66
	environment.glow_strength = 0.91
	environment.glow_bloom = 0.026
	environment.glow_hdr_threshold = 0.9
	environment.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	environment.ssao_radius = 0.89
	environment.ssao_intensity = 3.3
	environment.ssao_power = 2.2
	environment.ssao_light_affect = 0.56
	environment.ssao_detail = 0.55
	environment.ssr_max_steps = 36
	environment.ssr_fade_in = 0.35
	environment.ssr_fade_out = 2.1


func set_quality(level: int, flashes := true) -> void:
	_quality = level
	_flashes = flashes
	var forward := RenderingServer.get_current_rendering_method() == "forward_plus"
	environment.ssao_enabled = forward and level > 0
	environment.volumetric_fog_enabled = forward and level > 0
	environment.ssr_enabled = forward and level >= 2
	environment.glow_enabled = level > 0


func illuminate(room_id: int, uv_active: bool, sampling: bool) -> void:
	_uv = uv_active and room_id >= 0 and room_id < _subjects.size()
	_sampling = sampling
	_trace.visible = _uv
	if _uv:
		_trace.transform = _subjects[room_id]
		_ink.set_shader_parameter("variation",float(room_id))


func _track(light: Light3D, room: int, housing: MeshInstance3D, watts: float, emergency := false) -> void:
	_fixtures.append({
		"light": light, "room": room, "housing": housing, "watts": watts,
		"base": light.light_energy, "emergency": emergency, "shift": _random.randf_range(0.0, 40.0),
		"at": Vector2(light.position.x, light.position.z)
	})


func update_atmosphere(dt: float, p: Vector2, threat: float, phase: String, haunted: int) -> void:
	_clock += dt
	var alert := phase == "warning"
	var chase := phase == "hunt"
	var t := _clock
	_motion.update(dt,t,haunted,alert,chase,threat,_flashes)
	var flash := fmod(t + 17.0, 31.73)
	_lightning = (exp(-flash * 3.2) * (0.4 + 0.6 * pow(cos(flash * 8.0), 4))) if _flashes else 0.0
	_blackout = move_toward(_blackout,1.0 if chase else (0.52 if alert else 0.0),3.7*dt)
	g.weather(t,_blackout,_lightning)
	if _pool:
		_pool.set_shader_parameter("clock",t)
	for cloth in _drapes:
		cloth.set_shader_parameter("clock",t)
		cloth.set_shader_parameter("draught",_blackout)
	if _uv:
		_ink.set_shader_parameter("strength", (1.17 if _sampling else 0.93) + sin(t * 2.2) * 0.066)
	var closest := INF
	var shadow_light: Light3D
	for fixture in _fixtures:
		var light: Light3D = fixture.light
		var id: int = fixture.room
		var seed_time: float = fixture.shift
		var strength := 0.957 + 0.043 * sin(t * 1.78 + seed_time)
		var in_range := p.distance_to(fixture.at)
		if fixture.emergency:
			strength = (1.65 + 0.36 * sin(t * 4.5)) if chase else (1.18 if alert else 0.52)
		else:
			var haunted_lamp := id == haunted and id >= 0
			var failure := 0.0
			if chase:
				failure = 0.92 if id < 0 or haunted_lamp else 0.64
			elif alert:
				failure = 0.79 if haunted_lamp else 0.45
			elif haunted_lamp:
				failure = 0.10 + 0.34 * threat
			if _flashes:
				var spark := fmod(t + seed_time, 13.0 if haunted_lamp else 27.0)
				if spark < 0.46 and (haunted_lamp or alert or chase or id < 0):
					failure = maxf(failure, (0.41 + 0.36 * sin(spark * 23.5)) if not chase else 0.98)
			strength *= 1.0 - failure
			if _quality > 0 and in_range < closest and in_range < 5.3 and light is SpotLight3D:
				shadow_light = light
				closest = in_range
		light.light_energy = fixture.base * strength
		if fixture.housing:
			fixture.housing.material_override.emission_energy_multiplier = fixture.watts * strength
	if shadow_light != _shadow_light:
		if _shadow_light:
			_shadow_light.shadow_enabled = false
		_shadow_light = shadow_light
		if _shadow_light:
			_shadow_light.shadow_enabled = true
	environment.ambient_light_energy = lerpf(0.188,0.104,_blackout) + _lightning * 0.24


func _tube(at: Vector3, turn: float, id: int, intensity: float, tint: String) -> void:
	g.push(at, turn)
	for side in [-1,1]:
		g.rod(Vector3(side * 0.46,0.01,0),Vector3(side * 0.46,3.58 - at.y,0),0.008,PIPE)
	g.block(Vector3.ZERO, Vector3(1.29,0.066,0.232), "aab4b3", g.METAL)
	for s in [-1,1]:
		g.block(Vector3(0.60 * s,-0.051,0),Vector3(0.049,0.061,0.21),FRAME,g.METAL)
		g.block(Vector3(0,-0.058,0.075*s),Vector3(1.16,0.025,0.03),"9dabae")
	if intensity > 0.0:
		var tube := g.fixture(Vector3(0,-0.061,0),Vector3(1.14,0.036,0.124),tint)
		var light := g.spot(Vector3(0,-0.113,0),Vector3(0,-2,0),tint,intensity,4.9,57)
		light.light_volumetric_fog_energy = 1.62
		_track(light,id,tube,clampf(intensity*2.1,0.32,3.1))
	else:
		g.block(Vector3(0,-0.06,0),Vector3(1.14,0.035,0.124),"717b7a")
	g.pop()


func _baseboard(width: float) -> void:
	g.block(Vector3(0,0.095,0.018),Vector3(width,0.19,0.036),TRIM,g.STONE)
	g.block(Vector3(0,0.194,0.022),Vector3(width,0.014,0.046),"71847d",g.METAL)
	g.block(Vector3(0,1.194,0.008),Vector3(width,0.027,0.021),JADE)
	g.block(Vector3(0,3.525,0.036),Vector3(width,0.15,0.088),"bbb8ab")


func _hall() -> void:
	g.block(Vector3(0,-0.07,0),Vector3(8.12,0.14,24),"82837a",g.HALL_FLOOR)
	for s in [-1.0, 1.0]:
		g.block(Vector3(2.76*s,3.665,0),Vector3(2.57,0.13,24),"c0c3b7",g.CEILING)
		g.block(Vector3(0,3.665,9.15*s),Vector3(3.0,0.13,5.71),"c0c3b7",g.CEILING)
		for x in [1.71,3.61]:
			var span := 13.1 if x < 2.0 else 24.0
			g.block(Vector3(x*s,0.001,0),Vector3(0.134,0.002,span),JADE,g.STONE)
			g.block(Vector3((x+0.115)*s,0.001,0),Vector3(0.024,0.002,span),BRONZE,g.METAL)
		for z in [6.48,11.58]:
			g.block(Vector3(0,0.001,z*s),Vector3(3.54 if z < 8 else 7.2,0.002,0.13),JADE,g.STONE)
		for z in [-8.0,-4.0,0.0,4.0,8.0]:
			g.block(Vector3(2.76*s,3.476,z),Vector3(2.63,0.248,0.31),"9a9e91",g.PLASTER)
		for x in [3.47,3.58]:
			g.rod(Vector3(s*x,3.17,-11.84),Vector3(s*x,3.17,11.84),0.034 if x<3.5 else 0.023,DANGER if x<3.5 else PIPE)
		for i in 12:
			var z := -11.0 + i*2
			g.block(Vector3(3.54*s,3.138,z), Vector3(0.294,0.019,0.04),METAL,g.METAL)
			g.rod(Vector3(3.41*s,3.13,z),Vector3(3.41*s,3.58,z),0.007,PIPE)
		for i in 5:
			var z: float = [-9.0,-4.3,0.0,4.3,9.0][i]
			if i==3 and s<0:
				_broken_fixture()
				continue
			var power: float = [0.0,2.08,0.0,0.0,0.47][i] if s<0 else [1.12,0.0,0.69,0.0,0.0][i]
			_tube(Vector3(2.66*s,3.05,z),PI/2,-1,power,"c8e7d9" if s<0 else "b2d4df")
		g.push(Vector3(3.91*s,0,-4), -s*PI/2)
		_bench(s<0)
		g.pop()
		g.push(Vector3(3.91*s,0,4), -s*PI/2)
		_hydrant(s>0)
		g.pop()
	g.push(Vector3(0,0,11.9),PI)
	_end_wall(true)
	g.pop()
	g.push(Vector3(0,0,-11.9))
	_end_wall(false)
	g.pop()
	_corridor_details()


func _bench(abandoned := false) -> void:
	for x in [-0.81,0.81]:
		for z in [0.16,0.55]:
			g.block(Vector3(x,0.222,z),Vector3(0.055,0.444,0.061),FRAME,g.METAL)
		g.block(Vector3(x,0.418,0.35),Vector3(0.07,0.065,0.537),METAL,g.METAL)
		g.block(Vector3(x,0.665,0.141),Vector3(0.05,0.49,0.053),FRAME,g.METAL,Vector3(0.14,0,0))
	for j in 4:
		g.block(Vector3(0,0.46,0.197+0.122*j),Vector3(2.04,0.047,0.112),"744c2e",g.WOOD)
	for j in 3:
		g.block(Vector3(0,0.566+j*0.133,0.182-j*0.015),Vector3(2.04,0.106,0.03),"70492d",g.WOOD,Vector3(-0.12,0,0))
	if abandoned:
		# A folded umbrella left on the wooden slats.
		g.push(Vector3(0.055,0.548,0.41),0.14)
		g.rod(Vector3(-0.46,0,0),Vector3(0.489,0,0),0.009,PIPE,g.METAL)
		for i in 8:
			var a := i*PI/4
			var end := Vector3(0.275,0.047*cos(a),0.047*sin(a))
			g.rod(Vector3(-0.386,0,0),end,0.025,"314046" if i%2 else "274354",g.CLOTH)
		g.rod(Vector3(0.052,0,0),Vector3(0.094,0,0),0.062,"413c2d",g.CLOTH)
		for i in 10:
			var first := i*PI/10
			var last := (i+1)*PI/10
			var p := Vector3(0.434,0,0.043)
			g.rod(p+Vector3(sin(first),0,-cos(first))*0.046,p+Vector3(sin(last),0,-cos(last))*0.046,0.014,"683f24",g.WOOD)
		g.pop()
	else:
		g.push(Vector3(-0.457,0.488,0.349),-0.318)
		g.block(Vector3(0,0.047,0),Vector3(0.345,0.094,0.254),"875736",g.CLOTH)
		g.block(Vector3(0,0.047,0.01),Vector3(0.341,0.076,0.244),"b8ac89",g.PAPER)
		g.block(Vector3(0.018,0.101,0.015),Vector3(0.297,0.008,0.192),"c7baa1",g.PAPER,Vector3(0,-0.164,0))
		g.pop()


func _hydrant(locked := false) -> void:
	# Old indoor hose cabinet: the coil is visible through the recessed opening.
	var enamel := "aa3323" if not locked else "6b756e"
	g.block(Vector3(0,0.033,0.262),Vector3(0.949,0.066,0.49),FRAME,g.RUST)
	g.block(Vector3(0,0.912,0.223),Vector3(0.975,1.754,0.432),enamel,g.RUST)
	g.block(Vector3(0,1.174,0.445),Vector3(0.882,1.069,0.029),DARK,g.GLASS)
	if not locked:
		# Flat ribbon wound into a spiral; the coupling and valve sit below it.
		var hose := Vector3(0.0,1.308,0.469)
		g.rod(hose,hose+Vector3(0,0,0.013),0.354,"5f4d39",g.CLOTH)
		var previous := hose+Vector3(-0.332,0,0.028)
		for i in range(1,145):
			var r := 0.332-i*0.001776
			var point := hose+Vector3(-cos(i*TAU/24)*r,sin(i*TAU/24)*r,0.028)
			g.rod(previous,point,0.0215,"ab9871" if i%7 else "a49069",g.CLOTH)
			previous = point
		g.rod(hose+Vector3(-0.332,0.009,0.027),hose+Vector3(-0.296,-0.312,0.022),0.0215,"ad9876",g.CLOTH)
		g.rod(hose+Vector3(0,0,0.043),hose+Vector3(0,0,0.06),0.079,"934025")
		g.rod(Vector3(-0.296,0.74,0.477),Vector3(-0.296,1.12,0.477),0.044,BRONZE,g.RUST)
		g.rod(Vector3(-0.296,0.774,0.477),Vector3(-0.199,0.774,0.477),0.052,PIPE)
		g.rod(Vector3(-0.214,0.774,0.477),Vector3(-0.151,0.774,0.477),0.069,BRONZE)
		g.rod(Vector3(-0.297,0.971,0.473),Vector3(-0.297,0.992,0.473),0.093,DANGER)
		g.rod(Vector3(0.328,0.731,0.479),Vector3(0.397,1.562,0.479),0.023,METAL)
		g.rod(Vector3(0.328,0.718,0.479),Vector3(0.343,0.879,0.479),0.041,PIPE)
		g.rod(Vector3(-0.427,1.627,0.13),Vector3(-0.427,3.205,0.13),0.052,DANGER,g.RUST)
		g.rod(Vector3(-0.427,3.19,0.131),Vector3(-0.427,3.19,0.496),0.052,DANGER,g.RUST)
		for y in [1.889,2.662,3.139]:
			g.rod(Vector3(-0.427,y,0.13),Vector3(-0.427,y+0.049,0.13),0.069,"822821",g.RUST)
	else:
		g.block(Vector3(0,1.128,0.456),Vector3(0.834,1.21,0.04),enamel,g.METAL)
		g.block(Vector3(0,1.372,0.483),Vector3(0.664,0.243,0.017),TRIM,g.METAL)
		for i in 6:
			g.block(Vector3(-0.245+i*0.1,1.386,0.5),Vector3(0.066,0.146,0.041),PIPE,g.RUST)
			g.block(Vector3(-0.245+i*0.1,1.405 if i!=3 else 1.33,0.524),Vector3(0.048,0.038,0.016),DANGER if i==3 else DARK)
			g.block(Vector3(0,0.79+i*0.059,0.482),Vector3(0.697,0.024,0.021),TRIM,g.METAL)
	g.block(Vector3(0,0.319,0.46),Vector3(0.901,0.402,0.044),enamel,g.RUST)
	g.block(Vector3(0.428,1.141,0.541),Vector3(0.037,0.186,0.031),PIPE,g.RUST)
	for s in [-1,1]:
		g.block(Vector3(0.447*s,1.168,0.485),Vector3(0.07,1.234,0.089),enamel,g.RUST)
		g.block(Vector3(0,1.167+0.577*s,0.487),Vector3(0.972,0.069,0.081),enamel,g.RUST)
		g.push(Vector3(s*0.494,1.237,0.247),s*PI/2)
		g.block(Vector3.ZERO,Vector3(0.244,0.786,0.008),"cab492",g.RUST)
		g.block(Vector3(0,0,0.009),Vector3(0.211,0.751,0.008),enamel,g.RUST)
		g.text(Vector3(0,0,0.021),"配\n电\n箱" if locked else "消\n火\n栓",0.14,"ddcdb2",0,4)
		g.pop()
	g.block(Vector3(0,0.695,0.517),Vector3(0.873,0.182,0.028),enamel,g.RUST)
	g.text(Vector3(0,0.701,0.538),"非 专 业 勿 动" if locked else "消  火  栓",0.103,"dbc9a9",0,4)
	g.text(Vector3(0.0,0.292,0.493),"DP - III - B" if locked else "火 警   1 1 9",0.064,"d9c39e",0,4)
	var bulb := g.fixture(Vector3(0,1.815,0.321),Vector3(0.098,0.068,0.113),"ff3d16")
	_track(g.omni(Vector3(0,1.912,0.431),"ff3518",0.176 if locked else 0.47,2.77),-1,bulb,1.7 if locked else 3.58,true)
	if locked:
		for i in 3:
			g.rod(Vector3(-0.23+0.107*i,1.783,0.089),Vector3(-0.23+0.107*i,3.183,0.089),0.028,METAL,g.RUST)
	else:
		g.push(Vector3(0.234,2.186,0.035))
		g.block(Vector3.ZERO,Vector3(0.306,0.325,0.055),DANGER,g.RUST)
		g.rod(Vector3(0,0,0.031),Vector3(0,0,0.08),0.103,FRAME,g.METAL)
		g.rod(Vector3(0,0,0.08),Vector3(0,0,0.108),0.082,DANGER,g.METAL)
		g.pop()


func _end_wall(exit_side: bool) -> void:
	g.block(Vector3(0,1.8,-0.10),Vector3(8.05,3.6,0.20),WALL,g.PLASTER)
	_baseboard(7.97)
	g.block(Vector3(0,1.245,0.068),Vector3(2.50,2.49,0.09),FRAME,g.RUST)
	for side in [-1,1]:
		var x: float = side * 0.567
		g.block(Vector3(x,1.174,0.121),Vector3(1.117,2.347,0.064),"395952" if exit_side else "484c49",g.RUST)
		g.block(Vector3(x,1.654,0.164),Vector3(0.735,0.819,0.043),FRAME,g.RUST)
		g.block(Vector3(x,1.654,0.189),Vector3(0.658,0.745,0.011),"1b3734" if exit_side else "12191b",g.GLASS)
		for k in [-1,1]:
			g.block(Vector3(x+k*0.225,1.654,0.202),Vector3(0.016,0.74,0.016),FRAME,g.RUST)
		g.block(Vector3(x,1.858,0.202),Vector3(0.671,0.016,0.016),FRAME,g.RUST)
		g.block(Vector3(x,0.942,0.189),Vector3(0.909,0.094,0.058),FRAME,g.RUST)
		g.block(Vector3(x,0.949,0.226),Vector3(0.747,0.032,0.027),PIPE,g.METAL)
		g.block(Vector3(x,0.157,0.166),Vector3(1.066,0.234,0.019),"6d726b",g.RUST)
		g.block(Vector3(side*0.108,1.061,0.174),Vector3(0.074,0.448,0.054),METAL,g.RUST)
		g.rod(Vector3(side*0.108,1.189,0.187),Vector3(side*0.108,1.189,0.259),0.02,BRONZE,g.RUST)
		g.rod(Vector3(side*0.108,1.189,0.259),Vector3(side*0.311,1.189,0.259),0.018,BRONZE,g.RUST)
		g.block(Vector3(side*0.756,2.244,0.192),Vector3(0.335,0.091,0.061),PIPE,g.RUST)
		g.rod(Vector3(side*0.703,2.284,0.216),Vector3(side*0.934,2.365,0.256),0.012,PIPE,g.RUST)
		g.rod(Vector3(side*0.934,2.365,0.256),Vector3(side*1.017,2.423,0.112),0.013,PIPE,g.RUST)
		for y in [0.206,1.201,2.193]:
			g.rod(Vector3(side*1.128,y-0.064,0.161),Vector3(side*1.128,y+0.064,0.161),0.014,BRONZE,g.RUST)
	g.block(Vector3(0,2.749,0.062),Vector3(1.284,0.344,0.104),DARK,g.RUST)
	g.block(Vector3(0,0.011,0.21),Vector3(2.273,0.022,0.221),PIPE,g.RUST)
	if exit_side:
		g.block(Vector3(0,2.749,0.118),Vector3(1.213,0.282,0.018),"0f4836",g.GLOW)
		g.text(Vector3(-0.186,2.75,0.135),"安全出口",0.15,"8dc8a0",0,4,true)
		g.text(Vector3(0.36,2.757,0.135),"EXIT",0.127,"96cda4",0,7,true)
		# A crooked, taped note replaces the floating extraction objective.
		g.push(Vector3(0.547,1.623,0.218),0.0,0.0,0.059)
		g.block(Vector3.ZERO,Vector3(0.436,0.556,0.008),"c7b688",g.PAPER)
		g.text(Vector3(0,0.157,0.008),"夜间离楼",0.071,"6e2c1c",0,4)
		g.block(Vector3(0,0.092,0.008),Vector3(0.369,0.004,0.003),"8c3525")
		g.text(Vector3(0,-0.044,0.008),"请走南梯",0.082,"392b21",0,2)
		g.text(Vector3(0.068,-0.197,0.008),"值班室",0.042,"493225",0,5)
		for s in [-1,1]:
			g.block(Vector3(s*0.188,0.246,0.011),Vector3(0.142,0.035,0.006),"8b784a",g.PAPER,Vector3(0,0,-s*0.66))
		g.pop()
		g.block(Vector3(-1.466,1.219,0.055),Vector3(0.143,0.249,0.098),JADE,g.RUST)
		g.block(Vector3(-1.466,1.262,0.109),Vector3(0.064,0.039,0.018),"68bd86",g.GLOW)
		g.rod(Vector3(-1.466,1.337,0.043),Vector3(-1.466,2.89,0.043),0.012,METAL,g.RUST)
		g.rod(Vector3(-1.466,2.89,0.043),Vector3(-0.633,2.89,0.043),0.012,METAL,g.RUST)
		g.omni(Vector3(0,2.738,0.49),"79ffb6",0.42,2.89)
		g.omni(Vector3(0,1.32,1.52),"c6d7b6",0.28,3.21)
		g.push(Vector3(-2.613,1.868,0.07))
		_floor_map()
		g.pop()
		g.push(Vector3(2.586,1.883,0.07))
		_notice_wall(false)
		g.pop()
		g.omni(Vector3(-2.413,2.309,0.776),"b8ccb1",0.29,1.97)
	else:
		CloisterSigns.print_ink(g,Vector3(0,2.747,0.123),12,0.144,"c09a63",0,0.105)
		for s in [-1,1]:
			g.block(Vector3(0,1.27,0.281+s*0.007),Vector3(2.6,0.093,0.01),"b68c43",g.CLOTH,Vector3(0,0,0.39*s))
			for i in range(-6,7):
				g.block(Vector3(i*0.177,1.27+i*0.073*s,0.288+s*0.007),Vector3(0.068,0.094,0.002),DARK,g.CLOTH,Vector3(0,0,0.39*s))
		for side in [-1,1]:
			g.block(Vector3(side*2.512,1.865,0.026),Vector3(1.653,1.13,0.052),"755039",g.WOOD)
			g.block(Vector3(side*2.512,1.865,0.061),Vector3(1.54,1.01,0.018),"535a4d",g.CLOTH)
			for k in 3:
				g.push(Vector3(side*2.512+(k-1)*0.404,1.875+0.063*k,0.083),0,0,k*0.087-0.134)
				_printout(["封 楼 公 告","维 修 通 知","停电通知"][k],k)
				g.pop()
		_motion.clock(g,-1,Vector3(-2.468,2.907,0.109),0.311)
		g.omni(Vector3(0,2.872,0.77),"e7854e",0.54,3.61)
		_track(g.omni(Vector3(-2.52,2.694,0.731),"dc8436",0.41,2.66),-1,null,0.0)


func _floor_map() -> void:
	g.block(Vector3.ZERO,Vector3(1.597,1.324,0.089),"654531",g.WOOD)
	g.block(Vector3(0,0,0.049),Vector3(1.492,1.226,0.018),"c6b897",g.PAPER)
	g.text(Vector3(0,0.47,0.063),"三 层 疏 散 示 意 图",0.104,"652c22",0,4)
	g.block(Vector3(0,0.353,0.063),Vector3(1.362,0.011,0.005),"833d26")
	g.block(Vector3(0,-0.063,0.063),Vector3(0.287,0.459,0.005),"56674f")
	g.text(Vector3(0,-0.058,0.068),"天\n井",0.073,"bfb995",0,5)
	for side in [-1,1]:
		var x: float = side*0.496
		for j in 3:
			var y := 0.192-j*0.242
			g.block(Vector3(x,y,0.063),Vector3(0.356,0.191,0.009),"766b4f")
			g.block(Vector3(x,y,0.07),Vector3(0.327,0.168,0.006),"b2ae8f")
			g.text(Vector3(x,y,0.076),str(305+int(side>0)-j*2),0.101,"242a20",0,7)
		g.block(Vector3(side*0.23,-0.086,0.065),Vector3(0.025,0.584,0.004),JADE)
		g.block(Vector3(side*0.15,-0.374,0.067),Vector3(0.18,0.022,0.004),JADE)
	g.rod(Vector3(0,-0.372,0.064),Vector3(0,-0.372,0.076),0.041,DANGER)
	g.text(Vector3(0,-0.511,0.077),"所在位置   ·   南梯",0.072,"6b2a21",0,4)


func _door(room: Dictionary) -> void:
	var id: int = room.id
	var wood: String = ["68422b","4b5750","5c3026","544636","755336","5e3928"][id]
	for s in [-1.0,1.0]:
		g.block(Vector3(s*2.525,1.8,3.8),Vector3(2.95,HEIGHT,0.20),WALL,g.PLASTER)
		g.push(Vector3(s*2.525,0,3.901))
		_baseboard(2.95)
		g.pop()
		g.block(Vector3(s*1.10,1.26,3.815),Vector3(0.106,2.52,0.289),FRAME,g.WOOD)
		g.block(Vector3(s*1.088,1.26,3.966),Vector3(0.019,2.52,0.020),"7d683c",g.RUST)
		# Both leaves fold flat against the wall, preserving the clear opening.
		g.push(Vector3(1.625*s,0,3.982),-0.057*s if id in [2,5] else 0.0)
		g.block(Vector3(0,1.203,0),Vector3(0.984,2.335,0.065),wood,g.WOOD)
		for j in [-1,1]:
			g.block(Vector3(j*0.424,1.206,0.039),Vector3(0.112,2.296,0.022),wood,g.WOOD)
			g.block(Vector3(j*0.356,0.598,0.044),Vector3(0.018,0.779,0.024),FRAME,g.WOOD)
		for y in [0.15,1.078,2.309]:
			g.block(Vector3(0,y,0.043),Vector3(0.779,0.119,0.033),wood,g.WOOD)
		g.block(Vector3(0,1.73,0.036),Vector3(0.731,1.047,0.015),"243337",g.GLASS)
		for k in 3:
			g.block(Vector3(0,1.225+0.505*k,0.057),Vector3(0.732,0.035,0.029),wood,g.WOOD)
		g.block(Vector3(0,1.72,0.058),Vector3(0.042,1.07,0.027),wood,g.WOOD)
		for y in [0.233,1.162,2.172]:
			g.block(Vector3(-s*0.471,y,0.048),Vector3(0.082,0.145,0.023),METAL,g.RUST)
			g.rod(Vector3(-s*0.493,y-0.076,0.067),Vector3(-s*0.493,y+0.076,0.067),0.014,BRONZE,g.RUST)
		g.block(Vector3(s*0.401,1.058,0.069),Vector3(0.081,0.214,0.035),"94805b",g.RUST)
		g.rod(Vector3(s*0.398,1.119,0.08),Vector3(s*0.398,1.119,0.145),0.021,BRONZE,g.RUST)
		g.rod(Vector3(s*0.398,1.119,0.145),Vector3(s*0.241,1.119,0.145),0.019,BRONZE,g.RUST)
		g.block(Vector3(0,0.1,0.055),Vector3(0.902,0.091,0.018),METAL,g.RUST)
		if s < 0:
			g.push(Vector3(0,1.633,0.084),0.0,0.0,-0.061+id*0.014)
			_printout(["课 程 表","实验须知","节目预告","请 勿 入 内","美术习作","借阅规则"][id],id)
			g.pop()
		g.pop()
	g.block(Vector3(0,3.03,3.8),Vector3(2.10,1.14,0.20),WALL,g.PLASTER)
	g.block(Vector3(0,2.456,3.817),Vector3(2.283,0.127,0.292),wood,g.WOOD)
	g.block(Vector3(0,2.787,3.91),Vector3(2.294,0.587,0.067),FRAME,g.WOOD)
	for i in 4:
		g.block(Vector3((i-1.5)*0.552,2.784,3.949),Vector3(0.513,0.481,0.024),"293932" if id!=2 else "4b302d",g.GLASS)
	g.block(Vector3(0,2.47,3.989),Vector3(1.237,0.268,0.042),"69563b",g.RUST)
	g.block(Vector3(0,2.47,4.016),Vector3(1.195,0.226,0.015),"1c302d")
	CloisterSigns.print_ink(g,Vector3(0,2.469,4.028),6+id,0.157,"e1c58e",0,0.19)
	for pin in [-1,1]:
		g.rod(Vector3(0.557*pin,2.469,4.018),Vector3(0.557*pin,2.469,4.038),0.012,BRONZE,g.RUST)
	g.block(Vector3(0,0.005,3.79),Vector3(2.086,0.01,0.374),METAL,g.RUST)
	g.block(Vector3(0,0.012,3.928),Vector3(2.06,0.006,0.014),BRONZE,g.RUST)
	# A single enamel blade on each jamb, readable from both ends of the hall.
	g.push(Vector3(1.135,2.416,3.97),0.0,0.084 if id==4 else 0.0)
	g.block(Vector3(0,0,0),Vector3(0.073,0.284,0.098),METAL,g.RUST)
	g.block(Vector3(0,-0.032,0.296),Vector3(0.052,0.276,0.462),"aba17c",g.RUST)
	for side in [-1,1]:
		g.block(Vector3(0.028*side,-0.032,0.296),Vector3(0.013,0.237,0.429),"254143")
		CloisterSigns.print_ink(g,Vector3(0.039*side,-0.033,0.296),id,0.19,"d2ae70",side*PI/2,0.22)
		for y in [-0.127,0.063]:
			g.block(Vector3(0.035*side,y,0.296),Vector3(0.002,0.006,0.39),"9b865a",g.RUST)
	g.pop()
	var sgn := 1.0 if id%2==0 else -1.0
	g.push(Vector3(sgn*2.336,0,3.926))
	g.block(Vector3(0,1.22,0.02),Vector3(0.114,0.158,0.053),"aea48f")
	g.block(Vector3(0,1.226,0.058),Vector3(0.058,0.082,0.033),"c6b791")
	g.rod(Vector3(0,1.291,0.009),Vector3(0,3.42,0.009),0.014,"82816b",g.RUST)
	for y in [1.461,2.164,3.099]:
		g.block(Vector3(0,y,0.023),Vector3(0.082,0.023,0.017),PIPE,g.RUST)
	g.pop()
	_track(g.omni(Vector3(-0.69,2.455,4.25),LIGHT_TINT[id],[0.036,0.079,0.15,0.02,0.126,0.039][id],2.41),id,null,0.0)


func _printout(title: String, variant: int) -> void:
	g.block(Vector3.ZERO,Vector3(0.327,0.456,0.007),"d4c9aa",g.PAPER)
	g.block(Vector3(0,0.145,0.005),Vector3(0.282,0.007,0.002),"813120")
	g.text(Vector3(0,0.181,0.007),title,0.036,"702817",0,4)
	for k in 9:
		var width := _random.randf_range(0.157,0.269)
		g.block(Vector3(-0.131+width*0.5,0.105-k*0.031,0.005),Vector3(width,0.005,0.002),"45473c")
	if variant%2 == 0:
		g.rod(Vector3(0.084,-0.117,0.007),Vector3(0.084,-0.117,0.009),0.038,"913826",g.PAPER)
		g.rod(Vector3(0.084,-0.117,0.009),Vector3(0.084,-0.117,0.011),0.029,"d4c9aa",g.PAPER)
		g.block(Vector3(0.084,-0.117,0.012),Vector3(0.038,0.015,0.002),"913826",g.PAPER)
	for side in [-1,1]:
		g.block(Vector3(0.14*side,0.206,0.011),Vector3(0.087,0.029,0.005),"a69064",g.PAPER,Vector3(0,0,-0.65*side))


func _room(id: int) -> void:
	g.block(Vector3(0,-0.064,0),Vector3(8.0,0.128,7.59),"8b9091" if id not in [4,5] else "815c41",g.PARQUET if id in [4,5] else g.TILE)
	g.block(Vector3(0,3.671,0),Vector3(8,0.142,7.58),"c7c3b6",g.CEILING)
	for s in [-1.0,1.0]:
		g.push(Vector3(s*3.9,0,0),-s*PI/2)
		g.block(Vector3(0,1.8,-0.05),Vector3(7.6,HEIGHT,0.1),WALL,g.PLASTER)
		_baseboard(7.4)
		g.pop()
		g.push(Vector3(s*2.477,0,3.691),PI)
		g.block(Vector3(0,1.8,-0.005),Vector3(2.845,HEIGHT,0.014),WALL,g.PLASTER)
		_baseboard(2.825)
		g.pop()
		g.block(Vector3(s*1.113,1.275,3.645),Vector3(0.115,2.55,0.073),FRAME,g.WOOD)
	g.block(Vector3(0,2.463,3.647),Vector3(2.34,0.14,0.074),FRAME,g.WOOD)
	g.block(Vector3(0,3.032,3.691),Vector3(2.12,1.136,0.016),WALL,g.PLASTER)
	g.block(Vector3(0,2.691,3.642),Vector3(0.917,0.229,0.064),FRAME,g.RUST)
	g.block(Vector3(0,2.691,3.606),Vector3(0.879,0.196,0.013),"21433c",g.GLOW)
	g.text(Vector3(0,2.694,3.588),"安 全 出 口",0.117,"94c7a0",PI,4,true)
	_windows(id)
	_tube(Vector3(-1.65,3.113,0.52),PI/2,id,OVERHEAD[id],LIGHT_TINT[id])
	_tube(Vector3(1.65,3.113,0.52),PI/2,id,0.0,LIGHT_TINT[id])
	for s in [-1,1]:
		if id == 0 and s < 0:
			_track(g.spot(Vector3(-1.38,2.95,-2.5),Vector3(-1.36,1.6,-3.2),"c5dd9b",1.1,3.91,54),id,null,0.0)
			continue
		_track(g.omni(Vector3(s*1.79,2.2,-3.13),"7faec6",0.28 if s<0 else 0.12,4.45),id,null,0.0)
	_track(g.omni(Vector3(2.42,2.34,2.06),"8fd8ab",0.285,2.26),id,null,0.0)
	_track(g.spot(Vector3(-0.54,1.24,-2.55),Vector3(0.07,0.88,-2.35),"ffc787",0.38,2.28,69),id,null,0.0)
	_track(g.omni(Vector3(-0.36,1.27,-2.36),"ffcf8b",0.105,1.73),id,null,0.0)
	_track(g.omni(Vector3(0.45,1.46,-1.65),"ffc583",0.155,1.87),id,null,0.0)
	match id:
		1:
			_track(g.omni(Vector3(-2.73,1.675,-0.37),"94d5e5",0.286,2.5),id,null,0.0)
		2:
			_track(g.omni(Vector3(-2.738,1.746,-1.85),"e1462f",0.386,3.7),id,null,0.0)
		4:
			_track(g.spot(Vector3(2.1,3.313,-0.1),Vector3(1.3,1.1,1.54),"f7af6a",0.62,4.1,43),id,null,0.0)
		5:
			for point in [Vector3(1.436,1.08,-0.764),Vector3(-1.437,1.08,0.844)]:
				_track(g.omni(point,"ffbd72",0.19,2.73),id,null,0.0)


func _windows(id: int) -> void:
	for x in [-3.34,0.0,3.34]:
		g.block(Vector3(x,1.8,-3.757),Vector3(1.12,3.6,0.119),WALL,g.PLASTER)
	for s in [-1,1]:
		var x: float = 1.672*s
		g.block(Vector3(x,0.536,-3.763),Vector3(2.24,1.072,0.132),WALL,g.PLASTER)
		g.block(Vector3(x,3.309,-3.763),Vector3(2.24,0.582,0.132),WALL,g.PLASTER)
		g.block(Vector3(x,1.066,-3.626),Vector3(2.33,0.067,0.294),"a2a396",g.STONE)
		g.sheet(Vector3(x,2.037,-3.728),Vector2(2.244,1.967),g.rain)
		for off in [-1.131,0,1.131]:
			g.block(Vector3(x+off,2.043,-3.675),Vector3(0.052,2.03,0.109),FRAME,g.METAL)
		for y in [1.11,2.597,3.0]:
			g.block(Vector3(x,y,-3.668),Vector3(2.273,0.043,0.114),FRAME,g.METAL)
		for off in [-0.053,0.053]:
			g.block(Vector3(x+off,1.759,-3.607),Vector3(0.058,0.146,0.019),"726042",g.RUST)
			g.rod(Vector3(x+off,1.796,-3.598),Vector3(x+off,1.796,-3.55),0.008,BRONZE,g.RUST)
			g.rod(Vector3(x+off,1.796,-3.55),Vector3(x+off*2.8,1.785,-3.55),0.011,BRONZE,g.RUST)
		if id in [1,3]:
			g.block(Vector3(x,3.059,-3.569),Vector3(2.363,0.106,0.098),METAL,g.METAL)
			var count := 7 if id==1 else 13
			for k in range(count+(s+1)*2):
				var angle := -0.45 if k!=count-2 else -0.12
				g.block(Vector3(x,2.987-k*0.059,-3.561),Vector3(2.284,0.021,0.071),"929586",g.METAL,Vector3(angle,0,0))
			g.rod(Vector3(x+s,3.01,-3.51),Vector3(x+s,1.822,-3.51),0.004,"a6b0a2")
		elif not (_front_board and s<0):
			g.rod(Vector3(x-1.234,3.142,-3.442),Vector3(x+1.234,3.142,-3.442),0.023,METAL,g.RUST)
			for k in [-1.127,1.127]:
				g.rod(Vector3(x+k,3.142,-3.706),Vector3(x+k,3.142,-3.442),0.017,BRONZE,g.RUST)
			var dye: String = ["5c7378","627b78","623e34","654f36","867858","416152"][id]
			_drape(Vector3(x+s*0.913,3.109,-3.444),s,dye,0.43+0.043*(id%3),2.156,id*1.435+s)
			if id in [2,5]:
				_drape(Vector3(x-s*0.937,3.109,-3.44),-s,dye,0.316,2.088,id*1.75-s)
	g.push(Vector3(0,0,-3.691))
	_baseboard(7.79)
	g.pop()


func _drape(top: Vector3, side: float, dye: String, w: float, h: float, seed_offset: float) -> void:
	var cloth := ShaderMaterial.new()
	cloth.shader = Curtain
	cloth.set_shader_parameter("speckle",g.pane.get_shader_parameter("speckle"))
	cloth.set_shader_parameter("dye",Color(dye))
	cloth.set_shader_parameter("phase",seed_offset)
	cloth.set_shader_parameter("side",side)
	cloth.set_shader_parameter("width",w)
	cloth.set_shader_parameter("length_m",h)
	_drapes.append(cloth)
	var curtain := QuadMesh.new()
	curtain.size = Vector2(w,h)
	curtain.subdivide_width = 26
	curtain.subdivide_depth = 12
	var mesh := g.place(top-Vector3(0,h*0.5,0),curtain,cloth)
	mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED
	mesh.extra_cull_margin = 0.33
	for j in 5:
		var p := top + Vector3((j-2)*w*0.21,0,0)
		g.rod(p-Vector3(0,0.021,0),p+Vector3(0,0.059,0),0.009,BRONZE,g.RUST)


func _courtyard() -> void:
	# This narrow rain court is unique to the fictional cloister. The southern
	# display bay is kept open for the wood clapper mounted by the main scene.
	g.block(Vector3(0,0.046,-1.46),Vector3(2.84,0.092,8.92),"4b5050",g.STONE)
	for s in [-1.0,1.0]:
		g.push(Vector3(s*1.468,0,0),s*PI/2)
		_glass_wall(12.562,6,s<0)
		g.pop()
		g.push(Vector3(0,0,s*6.244),0.0 if s>0 else PI)
		_glass_wall(2.996,1,false)
		g.pop()
		g.block(Vector3(s*1.5,5.97,0),Vector3(0.157,4.88,12.65),"696962",g.BRICK)
		g.block(Vector3(0,5.97,s*6.32),Vector3(3.14,4.88,0.15),"74746c",g.BRICK)
		g.block(Vector3(s*1.326,7.966,0),Vector3(0.064,0.064,12.6),PIPE,g.RUST)
		for z in [-5.25,-3.175,-1.064,1.064,3.175,5.25]:
			g.block(Vector3(s*1.414,5.659,z),Vector3(0.032,1.93,1.72),DARK)
			g.block(Vector3(s*1.389,5.659,z),Vector3(0.032,1.79,1.56),"364953" if z<0 else "1f2b32",g.GLOW)
			g.block(Vector3(s*1.36,5.659,z),Vector3(0.046,1.86,0.052),METAL,g.RUST)
			g.block(Vector3(s*1.36,6.04,z),Vector3(0.053,0.063,1.63),METAL,g.RUST)
		g.block(Vector3(s*1.084,0.235,-1.409),Vector3(0.556,0.43,8.236),"504936",g.BRICK)
		g.block(Vector3(s*1.082,0.459,-1.404),Vector3(0.591,0.067,8.268),"617270",g.STONE)
		g.block(Vector3(s*1.084,0.496,-1.416),Vector3(0.498,0.031,8.113),"35271b",g.STONE)
		for z in [-4.75,-3.46,-0.764,1.738]:
			_bamboo(Vector3(s*_random.randf_range(0.91,1.21),0.486,z+_random.randf_range(-0.29,0.29)))
		g.rod(Vector3(s*1.273,0.17,-5.841),Vector3(s*1.273,7.9,-5.841),0.062,PIPE,g.RUST)
		for i in 7:
			g.rod(Vector3(s*1.273,0.642+i,-5.841),Vector3(s*1.273,0.705+i,-5.841),0.083,FRAME,g.RUST)
	g.block(Vector3(0,0.169,2.822),Vector3(2.77,0.175,0.191),"596465",g.STONE)
	g.block(Vector3(0,0.179,-5.638),Vector3(2.77,0.175,0.185),"596465",g.STONE)
	_pool = ShaderMaterial.new()
	_pool.shader = Water
	_pool.set_shader_parameter("speckle",g.pane.get_shader_parameter("speckle"))
	g.sheet(Vector3(0,0.192,-1.415),Vector2(1.623,8.333),_pool,Vector3(-PI/2,0,0))
	for j in 15:
		var rock := Vector3(_random.randf_range(-0.696,0.693),0.188,_random.randf_range(-5.2,2.5))
		g.oval(rock,Vector3(0.169,0.093,0.264),"4e5350",g.STONE,Vector3(0,j,0))
	for j in 78:
		var pos := Vector3(_random.randf_range(-0.74,0.74),0.196,_random.randf_range(-5.34,2.64))
		g.leaf(pos,_random.randf_range(-PI,PI),_random.randf_range(0.038,0.079),"ab873e" if j%3 else "574e25")
	for z in [-4,0,4]:
		var light := g.spot(Vector3(0,5.15,z),Vector3(0,0,z),"88b8c8",0.82,6.89,44)
		light.light_volumetric_fog_energy = 1.48
	g.omni(Vector3(-0.15,2.75,1.42),"84c3ca",0.57,3.82)
	g.omni(Vector3(-0.23,1.69,-4.12),"5e887c",0.69,3.2)


func _bamboo(base: Vector3) -> void:
	for i in 4:
		var origin := base+Vector3(_random.randf_range(-0.114,0.114),0,_random.randf_range(-0.321,0.321))
		var lean := Vector3(-signf(origin.x)*_random.randf_range(0.025,0.28),1.0,_random.randf_range(-0.17,0.17))
		var stalk_h := _random.randf_range(1.42,4.98)
		var r := _random.randf_range(0.011,0.029)
		var shade: String = ["466548","45583c","716934","5b7043"][i]
		g.rod(origin,origin+lean*stalk_h,r,shade,g.WOOD)
		for j in range(1,ceili(stalk_h / 0.366)):
			var joint := origin + lean*(0.366*j)
			g.rod(joint,joint+lean*0.015,r*1.27,"8c8751",g.WOOD)
			if j%2 != i%2:
				continue
			var direction := Vector3(_random.randf_range(-0.16,0.16),_random.randf_range(0.15,0.439),_random.randf_range(-0.55,0.55))
			if absf(joint.x+direction.x) > 1.29:
				direction.x = -0.16*signf(joint.x)
			g.rod(joint,joint+direction,r*0.23,shade,g.WOOD)
			for k in 8:
				var attach := joint + direction*(0.26 + k*0.103)
				var tip := attach + Vector3(_random.randf_range(-0.161,0.161),_random.randf_range(-0.259,0.108),_random.randf_range(-0.37,0.37))
				tip.x = clampf(tip.x,-1.349,1.349)
				g.blade(attach,tip,_random.randf_range(0.031,0.052),"68824a" if k%2 else "375841",k*1.87+j)


func _glass_wall(width: float, count: int, broken: bool) -> void:
	var sill := 0.762 if count>1 else 0.18
	var beam := "645d4d" if count>1 else TRIM
	g.block(Vector3(0,sill*0.5,0),Vector3(width,sill,0.139),"777b75",g.BRICK)
	g.block(Vector3(0,sill-0.024,0.018),Vector3(width,0.065,0.225),"8a8c82",g.STONE)
	g.block(Vector3(0,3.493,0),Vector3(width,0.237,0.132),METAL,g.RUST)
	for i in count+1:
		var x := width*(float(i)/count - 0.5)
		g.block(Vector3(x,1.8,0),Vector3(0.096,3.6,0.137),beam,g.RUST)
		g.block(Vector3(x,1.8,0.077),Vector3(0.027,3.6,0.022),PIPE,g.RUST)
		if count>1:
			g.block(Vector3(x,0.444,0.035),Vector3(0.173,0.856,0.157),"555949",g.STONE)
	for i in count:
		var x := width*((float(i)+0.5)/count - 0.5)
		var glass: ShaderMaterial = g.cracked if broken and i==5 else g.pane
		g.sheet(Vector3(x,(sill+3.377)*0.5,0),Vector2(width/count,3.377-sill),glass)
		if count>1:
			for k in [-1,1]:
				g.block(Vector3(x+k*0.355,2.07,0.032),Vector3(0.042,2.619,0.065),beam,g.RUST)
				g.block(Vector3(x+k*0.36,1.322,0.074),Vector3(0.04,0.118,0.021),BRONZE,g.RUST)
				g.rod(Vector3(x+k*0.36,1.323,0.082),Vector3(x+k*0.253,1.321,0.106),0.008,METAL)
	if count > 1:
		g.block(Vector3(0,2.691,0.019),Vector3(width,0.064,0.122),beam,g.RUST)
		g.block(Vector3(0,0.903,0.019),Vector3(width,0.032,0.117),beam,g.RUST)
		g.block(Vector3(0,0.155,0.054),Vector3(width,0.21,0.061),TRIM,g.STONE)



func _corridor_details() -> void:
	for point in [Vector3(-2.792,0.005,5.735),Vector3(-2.925,0.003,5.34),Vector3(-2.583,0.005,6.105),
			Vector3(2.726,0.003,-4.43),Vector3(0.25,0.004,-10.411),Vector3(-1.72,0.005,-9.319)]:
		_motion.add_paper(g,-1,point,_random.randf_range(-1.2,1.8))
	for s in [-1.0,1.0]:
		g.push(Vector3(3.897*s,1.894,-4),-s*PI/2)
		_notice_wall(s>0)
		g.pop()
		g.push(Vector3(3.9*s,0,10.988),-s*PI/2)
		g.block(Vector3(0,1.866,0.03),Vector3(0.856,1.044,0.084),TRIM,g.WOOD)
		g.block(Vector3(0,1.866,0.076),Vector3(0.734,0.921,0.022),"1c2f35")
		CloisterSigns.print_ink(g,Vector3(0,1.977,0.092),13,0.47,"b09e6a",0,0.082)
		g.text(Vector3(0,1.564,0.092),"教 学 区",0.101,"b7b49b",0,4)
		g.pop()
	_moonbeam(Vector3(-1.615,3.08,2.655),Vector3(-3.59,0.15,5.34),2.98)
	_moonbeam(Vector3(1.615,2.74,-3.86),Vector3(3.75,0.23,-1.37),2.35)
	_moonbeam(Vector3(-0.564,3.15,-6.393),Vector3(-1.31,0.08,-10.79),2.71)
	# Dry leaves blow in through the failed sash, remaining flat underfoot.
	for i in 63:
		var spread := _random.randf_range(0.0,1.0)
		var pos := Vector3(-1.71-spread*spread*1.314,0.007,4.575+_random.randfn(0.0,0.798))
		var hue: String = ["865128","9e773a","734e26","655529"][i%4]
		g.leaf(pos,_random.randf_range(-PI,PI),_random.randf_range(0.052,0.102),hue)
	for i in 9:
		g.leaf(Vector3(-1.533,0.778,4.511+0.139*i),i*0.792,0.079,"986849")


func _notice_wall(calendar: bool) -> void:
	g.block(Vector3.ZERO,Vector3(2.279,1.187,0.087),"62452b",g.WOOD)
	g.block(Vector3(0,0,0.047),Vector3(2.154,1.074,0.033),"4c5745",g.CLOTH)
	g.text(Vector3(0,0.372,0.073),"教 务 公 告" if calendar else "夜 间 值 班 记 录",0.127,"ddc896",0,2)
	g.block(Vector3(0,0.269,0.071),Vector3(1.984,0.012,0.008),BRONZE,g.METAL)
	for i in 5:
		var pos := Vector3((i-2)*0.399,-0.082+_random.randf_range(-0.081,0.032),0.081+0.003*i)
		g.push(pos,0,0,_random.randf_range(-0.082,0.112))
		_printout(["值班表","闭 楼 通 知","停水通知","寻物启事","调课通知"][i if calendar else (i+2)%5],i)
		g.pop()
	g.block(Vector3(0,-0.572,0.084),Vector3(2.28,0.041,0.135),"845a3e",g.WOOD)


func _moonbeam(pos: Vector3, target: Vector3, power: float) -> void:
	var light := g.spot(pos,target,"82b6cb",power,5.81,47)
	light.light_volumetric_fog_energy = 2.73
	light.spot_angle_attenuation = 0.78
	light.light_specular = 0.26
	_track(light,-1,null,0.0)


func _broken_fixture() -> void:
	var hook := Vector3(-2.774,3.515,4.417)
	var fixture := Vector3(-2.712,2.749,4.358)
	var frame := Basis.from_euler(Vector3(0.08,0.96,-0.407))
	for side in [-1,1]:
		var lamp_end := fixture + frame * Vector3(0.52*side,0.02,0)
		var anchor := hook + Vector3(0.0,0,-0.44*side)
		g.rod(anchor,lamp_end,0.006,"493a29",g.RUST)
		g.block(anchor,Vector3(0.083,0.072,0.079),METAL,g.RUST)
	g.push(fixture,0.96,0.08,-0.407)
	g.block(Vector3.ZERO,Vector3(1.264,0.077,0.203),"978d77",g.RUST)
	g.block(Vector3(0,-0.045,0),Vector3(1.206,0.019,0.184),FRAME,g.RUST)
	for side in [-1,1]:
		g.block(Vector3(side*0.594,-0.064,0),Vector3(0.047,0.057,0.187),METAL,g.RUST)
	g.rod(Vector3(-0.577,-0.078,0.066),Vector3(0.581,-0.078,0.066),0.015,"869595",g.GLASS)
	g.rod(Vector3(-0.577,-0.078,-0.066),Vector3(0.059,-0.078,-0.066),0.015,"707b75",g.METAL)
	var cap := g.fixture(Vector3(0.074,-0.078,-0.066),Vector3(0.028,0.016,0.019),"d85627")
	_track(g.omni(Vector3(0.04,-0.132,-0.066),"f5682d",0.035,0.75),-1,cap,0.74,true)
	g.pop()
	var start := Vector3(-3.433,3.192,4.966)
	var end := fixture + frame*Vector3(0.276,0.031,-0.052)
	var last := start
	for i in range(1,17):
		var f := i/16.0
		var next := start.lerp(end,f) + Vector3(0.063*sin(PI*2*f),-0.541*sin(PI*f),0.212*sin(PI*f))
		g.rod(last,next,0.009,"322e25",g.RUST)
		last = next
