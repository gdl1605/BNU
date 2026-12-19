extends "res://scripts/campus_design.gd"
## The No. 2 wing has its own double-loaded corridor and side-on classrooms.
## The old courtyard is a separate map. Neither the court nor its bell is here.

const Plaque := preload("res://scripts/plates.gd")
const Plan := preload("res://scripts/annex.gd")
const HallSurface := preload("res://assets/annex_floor.gdshader")
const WOOD := "503323"
const WAX := "755136"
const PLASTER := "c4bda6"
const CREAM := "c1bd9f"
const SKY := "7ca9ba"
const GREEN := "224944"
const EXIT := "68deae"
const LIGHTS := [1.22,0.29,0.08,0.49,0.0,0.77]
var _floor := ShaderMaterial.new()
var _sidelights: Array[Light3D] = []
var _ceiling: Array[MeshInstance3D] = []
var _power := 1.0

func _subject_transform(_room: Dictionary) -> Transform3D:
	var orientation := Basis(Vector3.UP,PI/2)
	return Transform3D(orientation * Basis(Vector3.RIGHT,-0.84),
		Vector3(-2.56,0,0) + orientation * Vector3(0.508,0.997,0.279))

func _courtyard() -> void:
	pass

func _world() -> void:
	super._world()
	environment.background_color = Color("071419")
	environment.fog_light_color = Color("304542")
	environment.fog_density = 0.024
	environment.fog_light_energy = 0.21
	environment.volumetric_fog_density = 0.026
	environment.volumetric_fog_length = 28.0
	environment.volumetric_fog_albedo = Color("819695")
	environment.glow_hdr_threshold = 0.91
	environment.glow_intensity = 0.68
	environment.glow_bloom = 0.021
	environment.tonemap_exposure = 0.9

func update_atmosphere(dt: float, p: Vector2, threat: float, phase: String, haunted: int) -> void:
	super.update_atmosphere(dt,p,threat,phase,haunted)
	environment.ambient_light_energy = lerpf(0.126,0.067,_blackout)+_lightning*0.22
	# One shared failing ballast. Its light and the wet reflection drop together.
	var envelope := fmod(_clock+7.8,17.83)
	var decay := 1.0-smoothstep(0.0,1.69,envelope)
	var bulb := 0.5+0.5*cos(_clock*14.25) if _flashes else 0.15
	_power = (1.0-_blackout*0.96)*(0.98-0.93*decay*bulb)
	var angle := sin(_clock*1.35)*0.035*(1.0+_blackout*2.8)
	for i in _ceiling.size():
		var tube := _ceiling[i]
		var level := _power if i==0 else 0.56*(1.0-_blackout*0.86)
		tube.material_override.emission_energy_multiplier = level*3.3
		_sidelights[i].light_energy = level*(1.84 if i==0 else 0.82)
		if i==0:
			tube.rotation.x = angle
	_floor.set_shader_parameter("clock",_clock)
	_floor.set_shader_parameter("power",_power)
	_floor.set_shader_parameter("blackout",_blackout)

func _hall() -> void:
	var span := Plan.HALL*2.0
	var floor_plane := PlaneMesh.new()
	floor_plane.size = Vector2(span,24.0)
	_floor.shader = HallSurface
	_floor.set_shader_parameter("grain_tex",g.pane.get_shader_parameter("speckle"))
	g.place(Vector3.ZERO,floor_plane,_floor)
	g.block(Vector3(0,3.668,0),Vector3(span,0.14,24.0),"bdb9a6",g.PLASTER)
	for s in [-1,1]:
		# Painted service pipes and cable trays with a missing cover at the far end.
		g.rod(Vector3(s*1.425,3.254,-11.9),Vector3(s*1.425,3.254,11.9),0.049,"744630" if s<0 else "787f74",g.RUST)
		g.rod(Vector3(s*1.534,3.246,-11.9),Vector3(s*1.534,3.246,11.9),0.025,"62584a",g.RUST)
		for i in 10:
			var z := -10.57+i*2.31
			g.block(Vector3(s*1.465,3.18,z),Vector3(0.30,0.025,0.036),PIPE,g.METAL)
			g.rod(Vector3(s*1.343,3.18,z),Vector3(s*1.343,3.6,z),0.009,PIPE)
			g.rod(Vector3(s*1.425,3.254,z-0.059),Vector3(s*1.425,3.254,z+0.061),0.061,"62584a",g.RUST)
		for i in 6:
			var z := -10.0+i*4.0
			g.block(Vector3(s*0.9,3.524,z),Vector3(0.162,0.105,3.98),TRIM,g.METAL)
			if not (s==-1 and i==1):
				g.block(Vector3(s*0.9,3.451,z),Vector3(0.175,0.016,3.95),"9a9d8b",g.METAL)
	for z in [-8,-4,0,4,8]:
		g.block(Vector3(0,3.42,z),Vector3(span,0.36,0.32),PLASTER,g.PLASTER)
	for z in [-10.41,-6.09,-2.2,1.95,5.91,9.64]:
		if z == 1.95 or z == -6.09:
			_main_tube(z,"acdecb" if z>0 else "abc0cd")
		else:
			_tube(Vector3(0,3.206,z),0,-1,0.0,WHITE)
	# Drooping conduit and a scorched fitting.
	var last := Vector3(-0.91,3.42,-8.02)
	for i in range(1,16):
		var f := i/15.0
		var v := Vector3(-0.91+0.085*sin(f*7.0),3.4-0.64*sin(PI*f),-8.02+2.74*f)
		g.rod(last,v,0.012,"191b19",g.CLOTH)
		last = v
	# Wet debris follows the wall, leaving a readable path down the centre.
	for i in 24:
		var p := Vector3(_random.randf_range(0.44,1.44)*(-1 if i%3 else 1),0.004+i*0.00018,_random.randf_range(-11.27,10.45))
		if i%4==0:
			_motion.add_paper(g,-1,p,_random.randf_range(-1.7,1.7))
		else:
			var turn := _random.randf_range(-1.5,1.5)
			g.block(p,Vector3(_random.randf_range(0.02,0.094),0.003,_random.randf_range(0.05,0.16)),["927553","544634","a89d78"][i%3],g.PAPER,Vector3(0,turn,0.032))
	for j in Plan.POSTS.size():
		var info: Array = Plan.POSTS[j]
		g.push(Vector3(info[0]*(Plan.HALL-0.101),0,info[1]),-info[0]*PI/2.0)
		match j:
			0: _fire_box()
			1: _bench()
			2: _dispenser()
			3: _bin()
		g.pop()
	# The player arrives from the unsealed stair and sees a colder, barred landing ahead.
	g.push(Vector3(0,0,11.89),PI)
	_exit_door()
	g.pop()
	g.push(Vector3(0,0,-11.9))
	_landing()
	g.pop()
	_noticeboards()

func _main_tube(z: float,tint: String) -> void:
	g.push(Vector3(0,3.205,z))
	for s in [-1,1]:
		g.rod(Vector3(s*0.445,0.02,0),Vector3(s*0.445,0.385,0),0.007,PIPE)
		g.block(Vector3(s*0.619,-0.048,0),Vector3(0.048,0.126,0.181),METAL,g.METAL)
	g.block(Vector3(0,0,0),Vector3(1.28,0.061,0.207),"65726b",g.METAL)
	_ceiling.append(g.fixture(Vector3(0,-0.064,0.04),Vector3(1.19,0.038,0.05),tint))
	g.block(Vector3(0,-0.067,-0.047),Vector3(1.19,0.037,0.046),"6d746f")
	var ray := g.spot(Vector3(0,-0.12,0),Vector3(0,-3,0.04),tint,1.2,5.55,62)
	ray.light_volumetric_fog_energy = 2.01
	_sidelights.append(ray)
	g.pop()

func _room(id: int) -> void:
	g.block(Vector3(0,-0.066,0),Vector3(8.0,0.13,7.60),"76766e",g.TILE)
	g.block(Vector3(0,3.66,0),Vector3(8.0,0.12,7.6),"c3c1ae",g.CEILING)
	for s in [-1,1]:
		g.push(Vector3(3.9*s,0,0),-s*PI/2)
		g.block(Vector3(0,1.8,-0.05),Vector3(7.6,3.6,0.1),PLASTER,g.PLASTER)
		_baseboard(7.4)
		g.pop()
		g.block(Vector3(0,3.509,s*2.78),Vector3(7.84,0.182,0.218),"bdbba8",g.PLASTER)
	# A series of swing-out clerestories along the corridor wall.
	for span in [[-3.64,0.72],[-0.49,2.58],[3.04,1.92]]:
		g.push(Vector3(span[0],0,3.691),PI)
		g.block(Vector3(0,1.8,-0.006),Vector3(span[1],3.6,0.014),PLASTER,g.PLASTER)
		_baseboard(span[1])
		g.pop()
	for cut in Plan.COLUMNS:
		g.block(Vector3(cut[0],3.259,3.694),Vector3(cut[1],0.682,0.01),PLASTER,g.PLASTER)
	_windows(id)
	for i in 3:
		var x: float = [-1.96,0.30,2.55][i]
		for s in [-1,1]:
			var enabled: bool = i==id%3 and s==(-1 if id%2 else 1)
			_tube(Vector3(x,3.14,s*1.65),PI/2,id,LIGHTS[id] if enabled else 0.0,LIGHT_TINT[id])
	# Rain-blue window light, weak emergency glow at the locker, and a separate
	# amber pool for the inspection lamp so it can be found after a power cut.
	for s in [-1,1]:
		var beam := g.spot(Vector3(1.64*s,2.42,-3.36),Vector3(1.12*s,0.18,0.68),
			"81b4c7",1.14 if s<0 else 1.02,6.75,47.0)
		beam.light_volumetric_fog_energy = 1.2
		_track(beam,id,null,0.0)
	_track(g.omni(Vector3(-2.82,2.83,-0.42),"9db6aa",0.22,3.3),id,null,0.0)
	_track(g.spot(Vector3(-2.98,3.09,0.36),Vector3(-3.82,1.88,0.2),"c7d3b0",0.73,4.02,68.0),id,null,0.0)
	_track(g.omni(Vector3(2.62,2.08,-2.76),"719caf",0.41,4.13),id,null,0.0)
	_track(g.omni(Vector3(2.7,2.49,2.11),"92bea9",0.32,2.72),id,null,0.0)
	_track(g.spot(Vector3(-2.75,1.275,0.52),Vector3(-2.45,0.85,0.02),"ffb971",0.41,2.61,63.0),id,null,0.0)
	_track(g.omni(Vector3(-2.34,1.26,0.49),"e89956",0.146,1.94),id,null,0.0)
	_track(g.omni(Vector3(-1.87,1.46,-0.48),"ffce99",0.089,1.70),id,null,0.0)

func _door(room: Dictionary) -> void:
	for span in [[-3.64,0.72],[-0.49,2.58],[3.04,1.92]]:
		g.block(Vector3(span[0],1.8,3.8),Vector3(span[1],3.6,0.20),PLASTER,g.PLASTER)
		g.push(Vector3(span[0],0,3.902))
		_baseboard(span[1])
		g.pop()
	for i in 2:
		var cut: Array = Plan.COLUMNS[i]
		var w: float = cut[1]
		g.push(Vector3(cut[0],0,3.80))
		g.block(Vector3(0,3.26,0),Vector3(w,0.68,0.20),PLASTER,g.PLASTER)
		for side in [-1,1]:
			g.block(Vector3(side*(w*0.5+0.016),1.441,0),Vector3(0.087,2.882,0.245),WOOD,g.WOOD)
			g.block(Vector3(side*(w*0.5+0.018),1.441,0.137),Vector3(0.13,2.882,0.033),WAX,g.WOOD)
			g.block(Vector3(side*(w*0.5+0.018),1.444,-0.137),Vector3(0.13,2.89,0.033),WAX,g.WOOD)
			g.block(Vector3(side*(w*0.5+0.018),0.16,0.16),Vector3(0.139,0.32,0.029),"504739",g.METAL)
		for h in [2.342,2.898]:
			g.block(Vector3(0,h,0),Vector3(w+0.16,0.108,0.30),WAX,g.WOOD)
		g.sheet(Vector3(0,2.621,0),Vector2(w,0.517),g.pane)
		for x in [-0.22,0.22]:
			g.block(Vector3(w*x,2.619,0),Vector3(0.049,0.52,0.07),WOOD,g.WOOD)
		g.block(Vector3(0,0.004,0),Vector3(w,0.01,0.21),"574941",g.STONE)
		g.block(Vector3(0,0.013,0.106),Vector3(w,0.012,0.018),BRONZE,g.METAL)
		# A narrow leaf hooked back along the jamb. The clear width stays usable
		# even in a sprint and the player can read the other end of the room.
		if i == 0:
			g.push(Vector3(-w*0.5+0.035,0,-0.079),PI*0.51)
			_wood_leaf(1.05)
			g.pop()
			_number(room)
		else:
			Plaque.mount(g, Vector3(0,3.11,0.137),0.402,8,false,false)
		g.pop()
	_track(g.omni(Vector3(-2.46,2.02,4.14),"ffce85",[0.18,0.008,0.005,0.045,0.003,0.09][room.id],2.84),room.id,null,0.0)

func _wood_leaf(w: float) -> void:
	g.block(Vector3(w*0.5,0.607,0),Vector3(w,1.203,0.047),WAX,g.WOOD)
	g.block(Vector3(w*0.5,2.141,0),Vector3(w,0.26,0.047),WAX,g.WOOD)
	for x in [0.073,w-0.073]:
		g.block(Vector3(x,1.59,0),Vector3(0.146,1.05,0.055),WAX,g.WOOD)
	for s in [-1,1]:
		g.block(Vector3(w*0.5,0.579,0.028*s),Vector3(w-0.171,0.929,0.014),WOOD,g.WOOD)
		g.block(Vector3(w*0.5,0.579,0.038*s),Vector3(w-0.236,0.862,0.012),WAX,g.WOOD)
		g.block(Vector3(w-0.111,1.03,0.047*s),Vector3(0.064,0.204,0.02),BRONZE,g.METAL)
		g.rod(Vector3(w-0.11,1.051,0.04*s),Vector3(w-0.11,1.051,0.107*s),0.022,BRONZE)
		g.rod(Vector3(w-0.11,1.051,0.107*s),Vector3(w-0.279,1.051,0.107*s),0.015,BRONZE)
	g.sheet(Vector3(w*0.5,1.611,0),Vector2(w-0.218,0.855),g.pane)
	for h in [1.192,1.995]:
		g.block(Vector3(w*0.5,h,0),Vector3(w-0.207,0.06,0.066),WOOD,g.WOOD)

func _number(room: Dictionary) -> void:
	Plaque.mount(g,Vector3(0,2.622,0.148),0.884,room.id)
	var wash := g.omni(Vector3(-0.215,2.71,0.714),"ebcb97",0.41,1.57)
	wash.light_specular = 0.08
	_track(wash,room.id,null,0.0)
	g.block(Vector3(1.047,1.593,0.145),Vector3(0.316,0.46,0.037),"6d6f63",g.METAL)
	g.block(Vector3(1.047,1.593,0.168),Vector3(0.284,0.429,0.01),CREAM,g.PAPER)
	g.text(Vector3(1.047,1.73,0.176),"课 程 表",0.044,"662b1c",0,4)
	g.text(Vector3(1.047,1.577,0.176),room.name,0.059,"353932",0,2)
	for y in [1.675,1.501,1.439]:
		g.block(Vector3(1.047,y,0.176),Vector3(0.25,0.005,0.002),"777b65")
	g.block(Vector3(1.072,1.157,0.14),Vector3(0.105,0.106,0.073),CREAM)
	g.block(Vector3(1.072,1.157,0.181),Vector3(0.058,0.077,0.019),"a8ac99",g.PAINT,Vector3(0.18,0,0))

func _fire_box() -> void:
	g.block(Vector3(0,0.958,0.231),Vector3(1.032,1.916,0.463),"58241b",g.RUST)
	g.block(Vector3(0,1.126,0.47),Vector3(0.926,1.43,0.036),"201c1a")
	for i in 7:
		g.rod(Vector3(-0.028,1.369,0.485),Vector3(-0.028,1.369,0.495+i*0.004),0.375-i*0.048,"9d8661" if i%2==0 else "493827",g.CLOTH)
	for h in [0.41,0.97,1.83]:
		g.block(Vector3(0,h,0.532),Vector3(1.02,0.061,0.059),"892c1f",g.METAL)
	for x in [-0.474,0.474]:
		g.block(Vector3(x,1.125,0.531),Vector3(0.066,1.484,0.064),"862d1f",g.METAL)
	g.sheet(Vector3(0,1.122,0.539),Vector2(0.922,1.39),g.pane)
	for x in [-0.16,0.16]:
		g.rod(Vector3(x,0.417,0.42),Vector3(x,0.826,0.42),0.10,"993326",g.RUST)
		g.rod(Vector3(x,0.77,0.42),Vector3(x,0.894,0.42),0.041,"735c33",g.METAL)
	g.text(Vector3(0,0.765,0.556),"消  火  栓",0.135,"bdab83",0,5)
	g.text(Vector3(0,0.233,0.48),"火警   119",0.105,"ae9869",0,5)
	g.block(Vector3(0.353,1.109,0.571),Vector3(0.073,0.153,0.034),PIPE,g.METAL)
	g.block(Vector3(0,1.949,0.285),Vector3(0.254,0.104,0.22),TRIM,g.RUST)
	var led := g.fixture(Vector3(0,2.076,0.285),Vector3(0.161,0.15,0.15),"bd260f")
	_track(g.omni(Vector3(0,2.153,0.42),"fc371c",0.88,3.41),-1,led,2.38,true)

func _dispenser() -> void:
	g.block(Vector3(0,0.50,0.18),Vector3(0.419,1.01,0.367),"aca078",g.METAL)
	g.block(Vector3(0,0.701,0.37),Vector3(0.334,0.321,0.031),"262d2b")
	for x in [-0.071,0.071]:
		g.block(Vector3(x,0.767,0.413),Vector3(0.067,0.055,0.082),"733329" if x<0 else "3d5c71")
		g.rod(Vector3(x,0.769,0.427),Vector3(x,0.69,0.427),0.017,"b4ad9c")
	for j in 5:
		g.block(Vector3(0,0.15+j*0.036,0.373),Vector3(0.306,0.013,0.021),DARK)
	g.rod(Vector3(0,1.0,0.177),Vector3(0,1.116,0.177),0.057,"466473")
	g.rod(Vector3(0,1.09,0.177),Vector3(0,1.53,0.177),0.166,"395d6b",g.METAL)
	for j in 5:
		g.rod(Vector3(0,1.148+0.081*j,0.177),Vector3(0,1.162+0.081*j,0.177),0.176,"50666e")
	g.block(Vector3(0,0.908,0.379),Vector3(0.131,0.017,0.007),"8f2a19",g.GLOW)

func _bin() -> void:
	g.rod(Vector3(0,0.028,0.186),Vector3(0,0.592,0.186),0.174,TRIM,g.RUST)
	g.rod(Vector3(0,0.591,0.186),Vector3(0,0.621,0.186),0.18,PIPE)
	g.rod(Vector3(0,0.618,0.186),Vector3(0,0.624,0.186),0.158,DARK)
	for i in 8:
		g.oval(Vector3(_random.randf_range(-0.12,0.12),0.626,_random.randf_range(0.09,0.26)),Vector3(0.093,0.074,0.084),"a7a78d",g.PAPER)

func _exit_door() -> void:
	g.block(Vector3(0,1.8,-0.098),Vector3(3.49,3.60,0.196),PLASTER,g.PLASTER)
	_baseboard(3.29)
	g.block(Vector3(0,1.31,0.06),Vector3(2.36,2.62,0.169),WOOD,g.WOOD)
	for s in [-1,1]:
		g.push(Vector3(-s*1.083,0,0.192),0 if s>0 else PI)
		_wood_leaf(1.08)
		g.pop()
		g.block(Vector3(s*0.555,2.404,0.153),Vector3(1.027,0.176,0.031),"24332e")
		g.block(Vector3(s*0.558,0.875,0.293),Vector3(1.052,0.074,0.116),"8b8772",g.METAL)
	g.block(Vector3(0,2.906,0.072),Vector3(1.27,0.37,0.139),"234d3c")
	g.text(Vector3(0,2.91,0.153),"安全出口   EXIT",0.139,"64b895",0,1,true)
	g.block(Vector3(0,1.608,0.243),Vector3(0.96,0.31,0.026),"18372d")
	Plaque.mount(g,Vector3(0,1.609,0.29),0.82,7,false,false)
	g.omni(Vector3(0,2.81,0.49),"6cc89a",0.34,3.31)
	g.omni(Vector3(0,1.46,0.82),"b9dfc7",0.17,3.1)

func _landing() -> void:
	g.block(Vector3(0,1.77,-0.76),Vector3(3.76,4.1,0.18),"16222b")
	g.block(Vector3(0,0.345,-0.046),Vector3(3.41,0.69,0.152),WALL,g.PLASTER)
	g.block(Vector3(0,3.29,-0.046),Vector3(3.42,0.65,0.16),WALL,g.PLASTER)
	g.block(Vector3(0,0.687,0.064),Vector3(3.34,0.09,0.273),TRIM,g.STONE)
	g.sheet(Vector3(0,1.845,-0.062),Vector2(3.33,2.29),g.rain)
	for i in 13:
		g.block(Vector3((i-6)*0.264,1.828,0.043),Vector3(0.023,2.31,0.053),DARK,g.RUST)
	for y in [0.729,1.351,2.425,2.955]:
		g.block(Vector3(0,y,0.043),Vector3(3.38,0.061,0.107),FRAME,g.METAL)
	for x in [-1.62,-0.55,0.55,1.62]:
		g.block(Vector3(x,1.835,0.048),Vector3(0.071,2.28,0.095),FRAME,g.METAL)
	g.push(Vector3(0,2.20,0.192))
	_motion.clock(g,-1,Vector3.ZERO,0.343)
	g.pop()
	var light := g.spot(Vector3(-0.35,2.554,0.34),Vector3(0.47,0.07,5.0),"8cbdcc",1.83,9.25,40)
	light.light_volumetric_fog_energy = 2.11
	_track(light,-1,null,0.0)
	_track(g.omni(Vector3(0.16,1.47,0.53),SKY,0.49,3.56),-1,null,0.0)

func _noticeboards() -> void:
	for s in [-1,1]:
		var z := 8.21 if s<0 else -0.10
		g.push(Vector3((Plan.HALL-0.115)*s,0,z),-s*PI/2)
		g.block(Vector3(0,1.80,0),Vector3(1.65,1.067,0.069),WOOD,g.WOOD)
		g.block(Vector3(0,1.80,0.042),Vector3(1.566,0.992,0.03),GREEN,g.CLOTH)
		g.text(Vector3(0,2.172,0.076),"教 二 楼    /    通 知 栏" if s<0 else "自 习 室    /    开 放 安 排",0.083,"ddcba3",0,2)
		for i in 4:
			var x := (i-1.5)*0.36
			g.push(Vector3(x,1.742+0.057*sin(i*5.17),0.073+i*0.002),0,-0.014*(i+1),0.027*sin(i*1.8))
			g.block(Vector3.ZERO,Vector3(0.304,0.478,0.008),"c4ab85" if i==2 else "d1ccb0",g.PAPER)
			g.text(Vector3(0,0.178,0.006),["调课通知","考场安排","闭楼通知","失物招领"][i],0.045,DANGER,0,4)
			for j in 12:
				var w := _random.randf_range(0.13,0.257)
				g.block(Vector3(-0.133+0.5*w,0.109-j*0.023,0.006),Vector3(w,0.005,0.001),TRIM)
			g.rod(Vector3(0.081,-0.173,0.006),Vector3(0.081,-0.173,0.008),0.037,DANGER,g.PAPER)
			g.pop()
		g.pop()
	g.push(Vector3(-0.286,2.713,7.293))
	for x in [-0.52,0.52]:
		g.rod(Vector3(x,0.21,0),Vector3(x,0.904,0),0.008,PIPE)
	g.block(Vector3.ZERO,Vector3(1.49,0.462,0.092),"162c31",g.METAL)
	Plaque.mount(g,Vector3(-0.36,0,0.08),0.73,6,false,false)
	Plaque.mount(g,Vector3(0.36,0,0.08),0.68,9,false,false)
	Plaque.mount(g,Vector3(0,0,-0.08),1.04,7,true,false)
	_track(g.omni(Vector3(-0.12,-0.06,0.846),"d6d5a2",0.72,1.97),-1,null,0.0)
	_track(g.omni(Vector3(0.28,-0.19,-0.64),"8cc7ac",0.57,1.92),-1,null,0.0)
	g.pop()
