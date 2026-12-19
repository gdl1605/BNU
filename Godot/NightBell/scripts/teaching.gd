extends RefCounted
## Teaching surfaces, acoustic hardware and overhead equipment.
## Old layout: the portable sliding board covers one window.
## Teaching Building Two: the long wall on the left is the front of the class.

const MeshBuilder := preload("res://scripts/campus_mesh.gd")
const Effects := preload("res://scripts/campus_effects.gd")
const Sheets := preload("res://scripts/campus_paperwork.gd")
const Slate := preload("res://assets/furniture.gdshader")
const BOARDS := [
	preload("res://assets/teaching/board0.res"),preload("res://assets/teaching/board1.res"),
	preload("res://assets/teaching/board2.res"),preload("res://assets/teaching/board3.res"),
	preload("res://assets/teaching/board4.res"),preload("res://assets/teaching/board5.res")
]
const CHALK := ["d7d2bc","e4dfd2","deb85f","b96153","e0ede7","acb4a2"]
const CREAM := "d3d0b5"
const BLACK := "182324"
const GRAPHITE := "3e4540"
const SILVER := "8d9895"
const GREEN := "263e37"
const VERMILION := "933425"
const NOTICES := ["教学安排","仪器借用","播音值班","考务须知","作品登记","资料借阅"]
var g: MeshBuilder
var _motion: Effects
var _rng := RandomNumberGenerator.new()

func _init(builder: MeshBuilder,motion: Effects) -> void:
	g = builder
	_motion = motion

func install(room: Dictionary) -> void:
	var id: int = room.id
	var annex: bool = room.get("annex",false)
	_rng.seed = id+1956
	if room.get("layout",id)==0:
		if annex:
			g.push(Vector3(-3.86,0,0),PI/2)
			_blackboard(5.18,1.86,id,true)
			_speakers(3.04)
			_projector(Vector3(0,3.01,4.43))
			g.pop()
			_fan(Vector3(-0.85,3.58,-1.32),0.71+id*1.31)
			_fan(Vector3(1.52,3.58,1.23),0.08+id*2.62)
			g.push(Vector3(3.87,0,0),-PI/2)
			_motion.clock(g,id,Vector3(0.0,2.65,0.064),0.229)
			_ac(Vector3(-1.54,2.80,0.091))
			_back_wall(id)
			g.pop()
		else:
			g.push(Vector3(-1.41,0,-3.505))
			# The portable board is backed with dark plywood, blocking light
			# between the frames when set in front of the left window.
			g.block(Vector3(0,2.01,-0.047),Vector3(3.77,2.264,0.069),"362f24",g.WOOD)
			for x in [-1.19,1.19]:
				g.block(Vector3(x,0.475,-0.014),Vector3(0.045,0.95,0.048),GRAPHITE,g.METAL)
				g.block(Vector3(x,0.027,0.058),Vector3(0.08,0.042,0.232),GRAPHITE,g.METAL)
			_blackboard(3.71,1.58,id,false)
			_projector(Vector3(0.61,3.034,4.17))
			g.pop()
			_fan(Vector3(0.83,3.58,-0.69),3.66)
			g.push(Vector3(-3.86,0,-0.38),PI/2)
			_ac(Vector3(0,2.78,0.1))
			_back_wall(id)
			g.pop()
			_motion.clock(g,id,Vector3(3.22,2.67,-3.627),0.257)
	if annex:
		g.push(Vector3(-0.48,0,3.66),PI)
		_notice(id,true,room.number)
	else:
		g.push(Vector3(-2.08,0,3.66),PI)
		_notice(id,false,room.number)
	g.pop()

func _blackboard(w: float,h: float,id: int,annex: bool) -> void:
	var center := 1.892
	var top := center+h/2.0
	var base := center-h/2.0
	g.block(Vector3(0,center,0),Vector3(w+0.15,h+0.131,0.114),"414539",g.METAL)
	g.block(Vector3(0,center,0.06),Vector3(w+0.033,h+0.054,0.068),GREEN)
	var mat:=ShaderMaterial.new()
	mat.shader=Slate
	mat.set_shader_parameter("writing",BOARDS[id])
	mat.set_shader_parameter("course",float(id))
	mat.set_shader_parameter("speckle",g.pane.get_shader_parameter("speckle"))
	g.sheet(Vector3(0,center,0.097),Vector2(w,h),mat)
	for x in [-w*0.5,0,w*0.5]:
		g.block(Vector3(x,center,0.103),Vector3(0.061,h+0.075,0.054),"65736b",g.METAL)
		g.block(Vector3(x,center,0.133),Vector3(0.017,h+0.054,0.012),GRAPHITE,g.METAL)
		for y in [base+0.036,top-0.036]:
			g.block(Vector3(x,y,0.143),Vector3(0.034,0.032,0.008),SILVER,g.METAL)
	for y in [base-0.012,top+0.013]:
		g.block(Vector3(0,y,0.124),Vector3(w+0.157,0.054,0.046),"93947d",g.METAL)
	for sign_x in [-1.0,1.0]:
		var x: float = sign_x*w*0.23
		g.rod(Vector3(x-0.103,base+0.019,0.16),Vector3(x+0.103,base+0.019,0.16),0.014,BLACK)
		for side in [-1,1]:
			g.block(Vector3(x+side*0.099,base+0.018,0.144),Vector3(0.031,0.027,0.036),GRAPHITE)
	# Dust tray and chalk fragments rest below the writing area.
	g.block(Vector3(0,base-0.054,0.131),Vector3(w+0.17,0.027,0.193),"989580",g.METAL)
	g.block(Vector3(0,base-0.046,0.219),Vector3(w+0.17,0.039,0.019),GRAPHITE,g.METAL)
	for j in 11:
		var p:=Vector3(_rng.randf_range(-0.47*w,0.45*w),base-0.032,_rng.randf_range(0.142,0.192))
		g.rod(p,p+Vector3(_rng.randf_range(0.028,0.085),0,0.016),0.009,CHALK[j%6],g.PAPER)
	g.block(Vector3(-0.28*w,base-0.02,0.161),Vector3(0.161,0.041,0.103),"414634",g.CLOTH)
	g.block(Vector3(-0.28*w,base+0.007,0.161),Vector3(0.168,0.022,0.103),"85532a",g.WOOD)
	# Retractable screen, hanging at different heights after class.
	var drop: float = [0.054,0.205,0.124,0.039,0.165,0.245][id]
	var roll_width := minf(w*0.75,3.18)
	for x in [-1.0,1.0]:
		g.block(Vector3(x*roll_width*0.47,3.025,0.123),Vector3(0.074,0.12,0.293),GRAPHITE,g.METAL)
	g.block(Vector3(0,3.022,0.267),Vector3(roll_width+0.097,0.156,0.157),"a0ab9f",g.METAL)
	g.block(Vector3(0,2.948-drop/2.0,0.265),Vector3(roll_width,drop,0.014),CREAM,g.CLOTH)
	g.block(Vector3(0,2.945-drop,0.266),Vector3(roll_width+0.082,0.031,0.054),BLACK,g.METAL)
	g.rod(Vector3(0,2.948-drop,0.266),Vector3(0,2.91-drop,0.266),0.004,BLACK)
	# Board lighting is controlled by the corresponding map. This is the housing.
	var shift:=0.0 if annex else 0.27
	for x in [-0.93,0.93]:
		g.block(Vector3(x+shift,3.375,0.839),Vector3(0.031,0.454,0.033),GRAPHITE,g.METAL)
	g.block(Vector3(shift,3.14,0.839),Vector3(2.31,0.087,0.173),"859286",g.METAL,Vector3(0.43,0,0))
	g.block(Vector3(shift,3.096,0.812),Vector3(2.195,0.026,0.113),"96b6a3",g.GLOW,Vector3(0.43,0,0))

func _speakers(width: float) -> void:
	for s in [-1,1]:
		g.push(Vector3(s*width,2.737,0.158),-s*0.19,-0.16)
		g.block(Vector3.ZERO,Vector3(0.318,0.522,0.24),BLACK,g.CLOTH)
		g.block(Vector3(0,0.009,0.126),Vector3(0.292,0.452,0.019),"292c27",g.METAL)
		for i in 15:
			g.block(Vector3(0,-0.193+i*0.028,0.137),Vector3(0.284,0.011,0.005),"141815")
		g.block(Vector3(0,-0.213,0.139),Vector3(0.061,0.016,0.008),SILVER,g.METAL)
		g.pop()

func _projector(at: Vector3) -> void:
	g.push(at)
	g.block(Vector3(0,0.552,0),Vector3(0.169,0.067,0.146),GRAPHITE,g.METAL)
	g.rod(Vector3.ZERO,Vector3(0,0.54,0),0.036,SILVER)
	g.rod(Vector3(0.057,0,0),Vector3(0.057,0.54,0),0.009,BLACK)
	g.block(Vector3.ZERO,Vector3(0.479,0.144,0.366),"b8b9ac",g.PAINT)
	g.block(Vector3(0,0.057,0),Vector3(0.457,0.021,0.379),SILVER,g.METAL)
	var lens:=Vector3(-0.112,-0.009,-0.179)
	g.rod(lens,lens-Vector3(0,0,0.043),0.065,BLACK)
	g.rod(lens-Vector3(0,0,0.043),lens-Vector3(0,0,0.047),0.045,"466065")
	for i in 9:
		g.block(Vector3(0.071+0.015*i,-0.009,-0.185),Vector3(0.008,0.071,0.006),GRAPHITE)
		g.block(Vector3(-0.202+0.02*i,-0.009,0.185),Vector3(0.011,0.069,0.006),BLACK)
	g.block(Vector3(0.188,0.015,0.185),Vector3(0.014,0.014,0.011),"db3a24",g.GLOW)
	g.pop()

func _fan(at: Vector3, yaw: float) -> void:
	g.push(at,yaw)
	g.rod(Vector3.ZERO,Vector3(0,-0.106,0),0.108,SILVER)
	g.rod(Vector3(0,-0.1,0),Vector3(0,-0.599,0),0.019,GRAPHITE)
	g.rod(Vector3(0,-0.514,0),Vector3(0,-0.617,0),0.087,SILVER)
	g.rod(Vector3(0,-0.61,0),Vector3(0,-0.73,0),0.148,"9c9e87")
	g.rod(Vector3(0,-0.646,0),Vector3(0,-0.675,0),0.154,GRAPHITE)
	g.oval(Vector3(0,-0.732,0),Vector3(0.231,0.069,0.231),"858677",g.METAL)
	for i in 3:
		g.push(Vector3.ZERO,i*TAU/3.0)
		g.block(Vector3(0.169,-0.676,0),Vector3(0.16,0.031,0.061),GRAPHITE,g.METAL)
		g.block(Vector3(0.45,-0.676,0),Vector3(0.536,0.015,0.133),"b5b29a",g.METAL,Vector3(0.142,-0.04,0))
		g.block(Vector3(0.245,-0.68,0),Vector3(0.148,0.014,0.028),"8c8775",g.METAL)
		g.pop()
	g.pop()

func _ac(at: Vector3) -> void:
	g.push(at)
	g.block(Vector3.ZERO,Vector3(1.12,0.361,0.235),"c2beaa")
	g.block(Vector3(0,0.043,0.124),Vector3(1.086,0.225,0.041),"d4ceb1")
	g.block(Vector3(0,-0.116,0.124),Vector3(0.994,0.084,0.019),BLACK)
	for j in 15:
		g.block(Vector3(-0.461+j*0.066,-0.116,0.14),Vector3(0.009,0.077,0.043),SILVER)
	g.block(Vector3(0,-0.156,0.168),Vector3(0.993,0.014,0.084),"b4ad96",g.METAL,Vector3(0.305,0,0))
	g.block(Vector3(0.428,0,0.15),Vector3(0.146,0.046,0.008),GRAPHITE)
	g.block(Vector3(0.464,0,0.157),Vector3(0.013,0.012,0.007),"74d79e",g.GLOW)
	g.rod(Vector3(-0.56,0,0),Vector3(-0.806,-0.022,0),0.033,CREAM)
	g.rod(Vector3(-0.805,-0.023,0),Vector3(-0.842,-0.509,-0.136),0.033,CREAM)
	g.pop()

func _back_wall(id: int) -> void:
	# A fixed lettering strip. The clock above it is driven by the case clock.
	g.block(Vector3(0,1.931,0.046),Vector3(2.49,0.425,0.045),"644738",g.WOOD)
	g.block(Vector3(0,1.931,0.075),Vector3(2.428,0.367,0.023),"c6bfa3",g.PAPER)
	g.text(Vector3(0,1.931,0.092),"学为人师　行为世范",0.203,"402b22",0,2)
	if id == 3:
		g.block(Vector3(0,1.414,0.046),Vector3(1.15,0.365,0.015),CREAM,g.PAPER)
		g.text(Vector3(0,1.414,0.058),"试卷严禁带出考场",0.108,VERMILION,0,1)

func _notice(id: int,annex: bool,number: String) -> void:
	g.push(Vector3(0,1.634,0.009))
	g.block(Vector3.ZERO,Vector3(1.342,0.894,0.051),"815d3c",g.WOOD)
	g.block(Vector3(0,0,0.028),Vector3(1.29,0.837,0.018),"665a43",g.CLOTH)
	g.block(Vector3(0,0.315,0.046),Vector3(1.24,0.149,0.018),"244744",g.METAL)
	var title: String = ("教二楼  "+number+"   /   本周课表") if annex else (number+"   /   "+NOTICES[id])
	g.text(Vector3(0,0.315,0.058),title,0.065,"b4a077",0,5)
	g.block(Vector3(-0.152,-0.064,0.047),Vector3(0.902,0.566,0.007),"d6cbaa",g.PAPER)
	Sheets.mount(g,Sheets.TIMETABLE if annex or id==0 else Sheets.RECEIPT,Vector3(-0.152,-0.064,0.052),Vector2(0.899,0.564))
	g.push(Vector3(0.464,-0.044,0.049),0,0,-0.057)
	g.block(Vector3.ZERO,Vector3(0.257,0.391,0.01),"e0d4b3",g.PAPER)
	Sheets.mount(g,Sheets.DUTY,Vector3(0,0,0.007),Vector2(0.255,0.388))
	g.rod(Vector3(0,0.162,0.007),Vector3(0,0.162,0.027),0.012,BLACK)
	g.pop()
	g.pop()
