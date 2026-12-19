extends RefCounted
## Small disturbances that share the case clock. The geometry never changes the
## collision plan. A paused journal freezes the hands, tape and loose paper too.

const MeshBuilder := preload("res://scripts/campus_mesh.gd")
const Paper := preload("res://assets/campus_paper.gdshader")
const Screen := preload("res://assets/campus_screen.gdshader")

var _leaf := PlaneMesh.new()
var _paper := ShaderMaterial.new()
var _sheets: Array[Dictionary] = []
var _screens: Array[Dictionary] = []
var _hands: Array[Dictionary] = []
var _gust := 0.0
var _reel_angle := 0.0
var _clock_angle := 0.0
var _active_room := -1


func _init() -> void:
	_leaf.size = Vector2(0.208,0.293)
	_leaf.subdivide_width = 5
	_leaf.subdivide_depth = 4
	_paper.shader = Paper


func add_paper(g: MeshBuilder, id: int, p: Vector3, angle: float) -> void:
	var node := g.place(p,_leaf,_paper,Vector3(0,angle,0))
	node.visibility_range_end = 13.0
	_sheets.append({"node":node,"initial":node.transform,"id":id,"shift":angle*3.0+p.z})


func instrument(g: MeshBuilder, mode: int, p: Vector3, size: Vector2, phase := 0.0) -> void:
	var mat := ShaderMaterial.new()
	mat.shader = Screen
	mat.set_shader_parameter("mode",mode)
	mat.set_shader_parameter("phase",phase)
	var node := g.sheet(p,size,mat)
	node.visibility_range_end = 13.0
	_screens.append({"mat":mat,"mode":mode})


func clock(g: MeshBuilder, id: int, p: Vector3, radius: float) -> void:
	g.push(p)
	g.rod(Vector3(0,0,-0.048),Vector3(0,0,0.012),radius,"403d35")
	g.rod(Vector3(0,0,0.012),Vector3(0,0,0.019),radius*0.9,"cdc3a1",g.PAPER)
	for i in 12:
		var a := i * TAU/12.0
		var d := Vector3(sin(a),cos(a),0)*radius*0.775
		g.block(d+Vector3(0,0,0.021),Vector3(0.012,radius*(0.165 if i%3==0 else 0.094),0.004),"292824",g.PAINT,Vector3(0,0,-a))
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("212021")
	for i in 2:
		var mesh := BoxMesh.new()
		mesh.size = Vector3(0.021, radius*(0.53 if i==0 else 0.76),0.008)
		var pivot := Vector3(0,0,0.032+i*0.011)
		var hand := g.place(pivot,mesh,mat)
		_hands.append({"id":id,"node":hand,"initial":hand.transform,"scale":mesh.size.y*0.39,"minute":i==1})
	g.rod(Vector3(0,0,0.038),Vector3(0,0,0.056),0.023,"932719")
	g.pop()


func update(dt: float, t: float, haunted: int, alert: bool, hunt: bool, threat: float, flashes: bool) -> void:
	var alarm := alert or hunt
	var power := 1.0 if hunt else (0.72 if alert else 0.0)
	var rustle := pow(maxf(0.0,cos(0.85*t)),12.0) * 0.14
	if haunted != _active_room:
		_gust = 0.0
		_clock_angle = 0.0
		_active_room = haunted
	_gust = move_toward(_gust,power,dt*(1.15 if alarm else 0.77))
	_reel_angle = fmod(_reel_angle+dt*(0.61-_gust*4.0),TAU)
	_clock_angle = fmod(_clock_angle+dt*(_gust*2.23-0.00174),TAU*12.0)
	_paper.set_shader_parameter("clock",t)
	_paper.set_shader_parameter("wind",_gust)
	for screen in _screens:
		var mode: int = screen.mode
		var clue := haunted == (1 if mode==0 else 2)
		var level := _gust if alarm else rustle + threat * (0.34 if clue else 0.04)
		screen.mat.set_shader_parameter("clock",_reel_angle if mode==2 else t)
		screen.mat.set_shader_parameter("disturbance",level if flashes else level*0.48)
	for hand in _hands:
		var angle := _clock_angle if hand.minute else _clock_angle/12.0
		angle += 0.11 if hand.minute else 0.024
		if hand.id == haunted:
			angle += sin(t*13.0)*rustle
		hand.node.transform = hand.initial * Transform3D(Basis(Vector3.BACK,angle),Vector3.ZERO).translated_local(Vector3(0,hand.scale,0))
	for slip in _sheets:
		var home: Transform3D = slip.initial
		var local_rush := _gust if slip.id==haunted or slip.id<0 else _gust*0.54
		if slip.id == haunted:
			local_rush = maxf(local_rush, rustle)
		if local_rush < 0.001:
			slip.node.transform = home
			continue
		var seed_angle: float = slip.shift
		var motion := t * (1.45 + 0.25 * sin(seed_angle)) + seed_angle
		var rise := 0.23 + 0.78 * (0.5 + 0.5 * sin(motion * 1.5))
		var pos := Vector3(0.27*sin(motion),rise,0.31*cos(motion))
		var angle := Vector3(0.56*sin(2.8*motion),1.37*sin(motion),0.85*cos(2.39*motion))
		slip.node.transform = home * Transform3D(Basis.from_euler(angle * local_rush),pos * local_rush)
