extends Node3D
## The source has no body. The floor, suspended paper and refracted background
## give a player just enough information to read its direction during a hunt.

const F := preload("res://scripts/forms.gd")
const FIELD := preload("res://assets/anomaly.gdshader")
const TINT := [Color("ffa55d"),Color("7cdfca"),Color("f79248"),Color("f88065"),Color("aba8ec"),Color("e6d599")]

var _air := ShaderMaterial.new()
var _water := ShaderMaterial.new()
var _paper: Array[MeshInstance3D] = []
var _light: OmniLight3D
var _time := 0.0
var _gain := 0.0

func build() -> void:
	name = "Displacement"
	_air.shader = FIELD
	_water.shader = FIELD
	_water.set_shader_parameter("on_floor",true)
	var plane := PlaneMesh.new()
	plane.size = Vector2(2.37, 2.37)
	F.mount(self,plane,Vector3(0,0.018,0),_water)
	var pane := QuadMesh.new()
	pane.size = Vector2(2.7,2.55)
	var wind := F.mount(self,pane,Vector3(0,1.01,0),_air)
	wind.extra_cull_margin = 1.4
	var page := F.surface(Color("b3ab95"),0.87,0.02,0.15)
	var seal := F.surface(Color("a74633"),0.72,0.02,0.21)
	var soot := F.surface(Color("14181e"),0.84)
	var strip := BoxMesh.new()
	strip.size = Vector3(0.052,0.0025,0.116)
	for i in 24:
		var scrap := F.mount(self,strip,Vector3.ZERO,seal if i%7==0 else (soot if i%3 == 1 else page))
		scrap.scale = Vector3(0.4+0.55*absf(sin(i*8.6)),1,0.42+0.66*absf(cos(i*1.89)))
		_paper.append(scrap)
	_light = OmniLight3D.new()
	_light.omni_range = 2.95
	_light.omni_attenuation = 1.48
	_light.position = Vector3(0,0.48,0)
	_light.light_cull_mask = 1
	add_child(_light)
	set_kind(0)
	hide()

func set_kind(id: int) -> void:
	var tint: Color = TINT[posmod(id,TINT.size())]
	_air.set_shader_parameter("tint",tint)
	_water.set_shader_parameter("tint",tint)
	_light.light_color = tint
	_gain = 0.0

func place(dt: float, at: Vector2, facing: Vector2, hunting: bool, force := false) -> void:
	_time += dt
	if force or not visible:
		_gain = 1.0 if hunting else 0.38
	visible = true
	_gain = move_toward(_gain, 1.0 if hunting else 0.38, dt*2.8)
	position = Vector3(at.x,0.0,at.y)
	rotation.y = atan2(-facing.x,-facing.y)
	for mat: ShaderMaterial in [_air,_water]:
		mat.set_shader_parameter("clock",_time)
		mat.set_shader_parameter("gain",_gain)
	_light.light_energy = _gain*(0.68 + 0.19*cos(5.5*_time))
	for i in _paper.size():
		var t := _time*(1.1 + 0.61*absf(sin(47.31*i)))
		var rise := fposmod(0.271*i+t*0.47,1.0)
		var a := 1.62*t+5.21*i
		var r := (0.32 + 0.28*sin(i*73.67) + 0.37*rise)*_gain
		var y := -0.12+sin(rise*PI)*(0.46+1.44*pow(sin(2.17*i),2))*_gain
		var piece := _paper[i]
		piece.position = Vector3(cos(a)*r, y, sin(a)*r+0.33*rise)
		piece.rotation = Vector3(0.83*sin(t*6.6+i),-a+sin(t*2.1),a*2.38)
