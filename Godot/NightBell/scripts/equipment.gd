extends Node3D
## The four hand-held instruments are real meshes attached to the player's camera.
## They live inside the collision radius, so none of them can pass through a wall.

const F := preload("res://scripts/forms.gd")
const TINT := [Color("82efc8"), Color("9edcff"), Color("ffbd79"), Color("c5a2ff")]
const TYPES := ["EM • 03", "IR • 17", "REC • 08", "UV • 12"]
const DARK := Color("10161a")
const LAYER := 4
var shell := F.surface(Color("333e40"), 0.57, 0.19)
var rubber := F.surface(Color("151c21"), 0.83)
var metal := F.surface(Color("909b96"), 0.32, 0.81)
var brass := F.surface(Color("b5864f"), 0.33, 0.73)
var orange := F.surface(Color("d56b37"), 0.59, 0.11)
var glove := F.surface(Color("2a3334"), 0.95, 0.02)
var seam := F.surface(Color("4f5955"), 0.89, 0.09)
var felt := F.surface(Color("1e2929"), 0.95)
var unlit := F.surface(Color("111a1c"), 0.34, 0.15)
var bodies: Array[Node3D] = []
var displays: Array[Label3D] = []
var dials: Array[Label3D] = []
var lamps: Array = []
const Type := preload("res://scripts/typefaces.gd")
var mono := Type.meter(680)
var ui := Type.HEAVY
var current_tool := 0
var switch_time := 0.0
var lean := 0.0
var focus := 0.0
var recoil := 0.0
var t := 0.0
var cursor := Vector2.ZERO
var arm: Node3D
var _last_reading := ""
var _last_bars := -1
var _last_tick := -1

func build() -> void:
	name = "Instruments"
	arm = F.pivot(self, Vector3.ZERO, "GlovedHand")
	_make_glove(arm)
	for i in 4:
		_make_tool(i)
		bodies[i].visible = (i == 0)
	for item in find_children("*", "GeometryInstance3D", true, false):
		item.layers = LAYER
	var fill := OmniLight3D.new()
	fill.light_color = Color("c7dde2")
	fill.light_energy = 0.54
	fill.omni_range = 0.62
	fill.omni_attenuation = 0.08
	fill.light_cull_mask = LAYER
	fill.position = Vector3(-0.24, 0.52, 0.43)
	add_child(fill)
	var rim := OmniLight3D.new()
	rim.light_color = Color("f7b784")
	rim.light_energy = 0.62
	rim.omni_range = 0.57
	rim.omni_attenuation = 0.06
	rim.light_cull_mask = LAYER
	rim.position = Vector3(0.19, 0.12, -0.23)
	add_child(rim)
	scale = Vector3.ONE * 0.261
	position = Vector3(0.353, -0.209, -0.548) * scale.x
	rotation_degrees = Vector3(-12, -19, -6)

func _make_glove(h: Node3D) -> void:
	# The wrist comes from the bottom right. Knuckles curl around the back of the case.
	var wrist := Vector3(0.114,-0.198,0.014)
	F.rod(h,Vector3(0.34,-0.415,0.19),wrist,0.094,felt,0.061,24)
	F.rod(h,Vector3(0.17,-0.253,0.057),wrist,0.071,rubber,0.063,24)
	for i in 6:
		var off := Vector3(0.008,-0.008,0.006) * i
		F.rod(h,wrist+off,wrist+off+Vector3(0.002,-0.002,0.0015),0.064+i*0.0014,seam, -1,20)
	var pad := F.oval(h,Vector3(0.076,-0.119,-0.019),Vector3(0.057,0.116,0.043),glove,24)
	pad.rotation.z = 0.41
	for i in 4:
		var y := -0.063 - 0.031*i
		var knuckle := Vector3(0.06, y, -0.054)
		var bend := Vector3(-0.055 + 0.009*i, y+0.008, -0.074)
		F.rod(h,knuckle,bend,0.019,glove,0.015)
		F.oval(h,bend,Vector3(0.017,0.017,0.017),glove)
		var tip := bend+Vector3(-0.023,0.006,0.047)
		F.rod(h,bend,tip,0.016,glove,0.014)
		F.oval(h,tip,Vector3(0.018,0.017,0.021),rubber)
	var joint := Vector3(0.083,-0.086,0.038)
	var end := Vector3(0.039,-0.053,0.064)
	F.rod(h,Vector3(0.1,-0.151,0.002),joint,0.036,glove,0.026,18)
	F.oval(h,joint,Vector3(0.029,0.025,0.024),glove)
	F.rod(h,joint,end,0.026,glove,0.019,18)
	F.oval(h,end,Vector3(0.019,0.019,0.016),rubber)
	F.rod(h,Vector3(0.076,-0.101,0.062),Vector3(0.042,-0.074,0.077),0.0016,seam)
	for i in 3:
		var a := Vector3(0.061-i*0.005, -0.055-i*0.006, 0.085)
		F.rod(h,a,a+Vector3(0.011,-0.008,-0.004),0.0014,rubber)

func _make_tool(i: int) -> void:
	var body := F.pivot(self,Vector3.ZERO,"Instrument%d" % i)
	bodies.append(body)
	var paint: StandardMaterial3D = [shell, orange, rubber, shell][i]
	var tint: Color = TINT[i]
	var glow := F.surface(tint, 0.4, 0.0, 1.14)
	var front := 0.036
	F.casing(body,Vector3(0,-0.075,-0.016),Vector3(0.112,0.207,0.078),0.022,rubber)
	for j in 7:
		F.casing(body,Vector3(0,-0.061-j*0.016,-0.016),Vector3(0.114,0.008,0.081),0.009,glove)
	var topwidth := 0.15 if i != 1 else 0.138
	F.casing(body,Vector3(0,0.032,-0.009),Vector3(topwidth,0.186,0.086),0.016,paint)
	F.casing(body,Vector3(0,0.03,front),Vector3(topwidth-0.012,0.172,0.01),0.011,rubber)
	F.casing(body,Vector3(0,0.045,front+0.006),Vector3(0.119,0.078,0.008),0.008,metal)
	F.casing(body,Vector3(0,0.045,front+0.011),Vector3(0.113,0.071,0.006),0.006,unlit)
	F.tag(body,Vector3(0,0.098,0.044),TYPES[i],Color("9e9a82"),0.011,mono)
	var readout := F.tag(body,Vector3(0,0.049,0.052),"——",tint,0.024,ui)
	displays.append(readout)
	var dial := F.tag(body,Vector3(0,0.0235,0.052),"SENS     00",tint,0.010,mono)
	dials.append(dial)
	var leds: Array = []
	for j in 9:
		var lamp := F.block(body,Vector3(-0.048+j*0.012,-0.004,0.043),Vector3(0.0085,0.007,0.004),unlit)
		lamp.set_meta("glow",glow if j < 7 else F.surface(Color("ef704d"),0.44,0.0,1.02))
		leds.append(lamp)
	lamps.append(leds)
	F.rod(body,Vector3(-0.038,-0.029,0.04),Vector3(-0.038,-0.029,0.051),0.012,orange,-1,20)
	F.rod(body,Vector3(-0.006,-0.029,0.04),Vector3(-0.006,-0.029,0.05),0.012,glove,-1,20)
	for x in [-1,1]:
		for y in [-0.042,0.103]:
			var screw := Vector3((topwidth*0.5-0.016)*x,y,0.044)
			F.rod(body,screw,screw+Vector3(0,0,0.002),0.0033,metal)
			var cut := F.block(body,screw+Vector3(0,0,0.0022),Vector3(0.005,0.0009,0.0008),rubber)
			cut.rotation.z = x * 0.7
	match i:
		0:
			for x in [-0.044,0.044]:
				F.rod(body,Vector3(x,0.115,-0.018),Vector3(x,0.14,-0.018),0.013,brass)
				F.rod(body,Vector3(x,0.14,-0.018),Vector3(x,0.197,-0.018),0.009,rubber,0.006)
				F.oval(body,Vector3(x,0.197,-0.018),Vector3(0.006,0.008,0.006),metal)
			F.casing(body,Vector3(0,0.131,0.002),Vector3(0.044,0.023,0.032),0.005,glow)
		1:
			F.casing(body,Vector3(0,0.081,-0.079),Vector3(0.12,0.11,0.145),0.018,orange)
			F.rod(body,Vector3(0,0.086,-0.136),Vector3(0,0.086,-0.179),0.053,rubber,0.043,24)
			for j in 5:
				F.block(body,Vector3(0.061,0.083,-0.07-j*0.012),Vector3(0.004,0.048,0.005),rubber)
		2:
			F.casing(body,Vector3(0,0.14,-0.01),Vector3(0.13,0.065,0.071),0.018,metal)
			for j in 7:
				F.block(body,Vector3(0,0.128+j*0.006,0.026),Vector3(0.105,0.003,0.003),rubber)
			for x in [-0.041,0.041]:
				F.rod(body,Vector3(x,0.164,-0.014),Vector3(x,0.18,-0.014),0.014,brass)
			F.rod(body,Vector3(-0.057,0.098,0.044),Vector3(-0.057,0.098,0.046),0.004,F.surface(Color("ff5a3b"),0.23,0.1,2.0))
		3:
			F.casing(body,Vector3(0,0.138,-0.018),Vector3(0.175,0.057,0.128),0.016,rubber)
			for j in 4:
				F.block(body,Vector3(0,0.117+j*0.013,0.047),Vector3(0.148,0.004,0.004),metal)
			F.casing(body,Vector3(0,0.14,-0.082),Vector3(0.154,0.044,0.018),0.01,glow)
			F.block(body,Vector3(0,0.168,-0.071),Vector3(0.13,0.004,0.013),glow)

func select(i: int, instant := false) -> void:
	if current_tool == i and not instant:
		return
	current_tool = i
	switch_time = 0.0 if instant else 0.32
	_last_reading = ""
	_last_bars = -1
	_last_tick = -1
	for j in bodies.size():
		bodies[j].visible = j == i

func drift(delta: Vector2) -> void:
	cursor = (cursor + delta * 0.00034).limit_length(0.042)

func pulse() -> void:
	recoil = 1.0

func update_pose(dt: float, state: Dictionary, stride: float, amount: float, side: float,
		inspecting: bool, is_running: bool, scan: bool, motion: float, fov: float) -> void:
	t += dt
	switch_time = maxf(0.0, switch_time-dt)
	recoil = maxf(0.0, recoil-5.5*dt)
	cursor = cursor.lerp(Vector2.ZERO,1.0-exp(-8.0*dt))
	lean = lerpf(lean,side,1.0-exp(-7.0*dt))
	focus = lerpf(focus,1.0 if inspecting or scan else 0.0,1.0-exp(-8.5*dt))
	var sway := (0.0028*sin(t*1.9)+0.017*amount*sin(stride))*motion
	var bob := (0.0032*sin(t*2.3)+0.016*amount*cos(stride*2.0))*motion
	var lowered := 0.31 * pow(switch_time / 0.32,2) + (0.052*amount if is_running else 0.0)
	var view_factor := tan(deg_to_rad(fov)*0.5) / tan(deg_to_rad(70.0)*0.5)
	# Keep the desk's right-hand evidence seal in view under ultraviolet light.
	var uv_scan := current_tool == 3 and not inspecting
	var px := (0.344 + (0.054 if uv_scan else -0.118)*focus) * view_factor + sway + cursor.x*motion
	var py := (-0.217 + (0.01 if uv_scan else 0.092)*focus) * view_factor + bob - lowered - cursor.y*motion
	position = Vector3(px, py, -0.543+focus*0.034+recoil*0.016)*scale.x
	rotation_degrees = Vector3(-12+9*focus-45*lowered,-22+10*focus,-6+5*focus+40*sway-4*lean*motion)
	var i := current_tool
	var reading: String = state.get("reading","—")
	if reading != _last_reading:
		displays[i].text = reading
		displays[i].pixel_size = minf(0.024,0.097/maxf(3.0,reading.length()*0.87))/48.0
		_last_reading = reading
	var power: float = state.get("signal",0.0)
	var bars := clampi(roundi(power*9.0),0,9)
	if bars != _last_bars:
		for j in 9:
			var lamp: MeshInstance3D = lamps[i][j]
			lamp.material_override = lamp.get_meta("glow") if j < bars else unlit
		_last_bars = bars
	var tick := int(t*8.0)
	if scan or _last_tick != tick:
		var v := int(float(state.get("progress",0))*100) if scan else int(power*100)
		dials[i].text = ("SCAN   %03d%%" if scan else "SENS   %03d%%") % v
		_last_tick = tick
