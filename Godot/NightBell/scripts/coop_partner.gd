extends Node3D
## Night patrol uniform, numbered shoulder tape and a handheld light.
var hips := Node3D.new()
var spine := Node3D.new()
var limbs: Array[Node3D] = []
var lamp := SpotLight3D.new()
var badge := Label3D.new()
var stride := 0.0
var first := true
var tool_tip := StandardMaterial3D.new()

func _joint(parent: Node3D, point: Vector3) -> Node3D:
	var node := Node3D.new()
	parent.add_child(node)
	node.position = point
	return node

func _part(parent: Node3D, point: Vector3, dimensions: Vector3, paint: StandardMaterial3D, round_edge := false) -> void:
	var obj := MeshInstance3D.new()
	if round_edge:
		var ball := SphereMesh.new()
		ball.radius = 0.5
		ball.height = 1.0
		ball.radial_segments = 14
		ball.rings = 8
		obj.mesh = ball
		obj.scale = dimensions
	else:
		var box := BoxMesh.new()
		box.size = dimensions
		obj.mesh = box
	obj.position = point
	obj.material_override = paint
	parent.add_child(obj)

func _cloth(hex: String, glow := 0.0) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(hex)
	mat.roughness = 0.88
	mat.emission_enabled = glow>0
	mat.emission = mat.albedo_color
	mat.emission_energy_multiplier = glow
	return mat

func build(who: String, slot: int) -> void:
	var coat := _cloth("344346",0.045)
	var dark := _cloth("182327",0.035)
	var skin := _cloth("b79378",0.03)
	var tape := _cloth(["e6bb76","80ccb7","a7c1f9","dba3b5"][slot],0.52)
	add_child(hips)
	hips.add_child(spine)
	_part(spine,Vector3(0,0.29,0),Vector3(0.51,0.79,0.335),coat,true)
	_part(spine,Vector3(0,0.13,0),Vector3(0.433,0.32,0.286),coat)
	_part(spine,Vector3(0,0.62,0),Vector3(0.22,0.20,0.215),dark,true)
	_part(spine,Vector3(0,0.765,-0.046),Vector3(0.246,0.30,0.265),skin,true)
	_part(spine,Vector3(0,0.80,0.015),Vector3(0.285,0.33,0.28),dark,true)
	_part(spine,Vector3(0,0.855,-0.076),Vector3(0.307,0.098,0.396),dark,true)
	_part(spine,Vector3(0,0.742,-0.14),Vector3(0.218,0.135,0.103),dark,true)
	_part(spine,Vector3(0,0.34,0.168),Vector3(0.38,0.47,0.174),dark)
	_part(spine,Vector3(0,0.34,0.257),Vector3(0.345,0.03,0.008),tape)
	_part(spine,Vector3(0,0.17,0.258),Vector3(0.30,0.17,0.051),coat)
	for side in [-1,1]:
		var leg := _joint(hips,Vector3(0.117*side,0,0))
		limbs.append(leg)
		_part(leg,Vector3(0,-0.189,0),Vector3(0.207,0.57,0.23),dark,true)
		var knee := _joint(leg,Vector3(0,-0.416,0))
		limbs.append(knee)
		_part(knee,Vector3(0,-0.173,0),Vector3(0.178,0.49,0.188),dark,true)
		_part(knee,Vector3.ZERO,Vector3(0.155,0.16,0.17),dark,true)
		_part(knee,Vector3(0,-0.369,-0.052),Vector3(0.166,0.132,0.298),dark,true)
		var arm := _joint(spine,Vector3(0.256*side,0.50,0))
		limbs.append(arm)
		_part(arm,Vector3(0,-0.125,0),Vector3(0.182,0.433,0.202),coat,true)
		_part(arm,Vector3(0,-0.157,0),Vector3(0.19,0.055,0.211),tape,true)
		var forearm := _joint(arm,Vector3(0,-0.281,0))
		forearm.rotation.x = 1.25 if side==1 else 0.45
		_part(forearm,Vector3(0,-0.139,0),Vector3(0.144,0.372,0.155),coat,true)
		_part(forearm,Vector3(0,-0.313,0),Vector3(0.128,0.176,0.128),dark,true)
		if side==1:
			tool_tip = _cloth("f2ca85",0.8)
			_part(forearm,Vector3(0,-0.34,0.065),Vector3(0.095,0.15,0.15),dark)
			_part(forearm,Vector3(0,-0.418,0.065),Vector3(0.074,0.01,0.069),tool_tip)
	spine.add_child(lamp)
	lamp.position = Vector3(-0.132,0.543,-0.186)
	lamp.light_color = Color("e5e7cb")
	lamp.light_energy = 1.6
	lamp.spot_range = 7.5
	lamp.spot_angle = 20
	lamp.shadow_enabled = true
	lamp.shadow_bias = 0.06
	add_child(badge)
	badge.text = who
	badge.font_size = 40
	badge.pixel_size = 0.0029
	badge.font = SystemFont.new()
	badge.font.font_names = PackedStringArray(["Microsoft YaHei","SimHei"])
	badge.outline_size = 10
	badge.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	badge.modulate = tape.albedo_color
	badge.visibility_range_end = 14

func follow(p: Dictionary, local: Vector2, dt: float) -> void:
	var goal := Vector3(p.pos.x,0,p.pos.y)
	var amount := 1.0 if first else 1.0-exp(-dt*18.0)
	first = false
	position = position.lerp(goal,amount)
	rotation.y = lerp_angle(rotation.y,atan2(-p.forward.x,-p.forward.y),amount)
	visible = not p.hidden and local.distance_to(p.pos)>0.48
	if not visible: return
	if p.moving: stride += dt*(12.0 if p.running else 7.8)
	var bend := 0.94 if p.crouch else 0.0
	hips.position.y = 0.852-(0.345 if p.crouch else 0.0) + (0.026*abs(sin(stride)) if p.moving else 0.0)
	spine.rotation.x = -bend*0.5 - (0.20 if p.running else 0.045)
	for i in 2:
		var swing := sin(stride+i*PI)*(0.59 if p.running else 0.36) if p.moving else 0.0
		limbs[3*i].rotation.x = bend+swing
		limbs[3*i+1].rotation.x = -2.0*bend-maxf(0.0,-swing)
		limbs[3*i+2].rotation.x = (0.39 if i==1 else 0.04)-swing*0.62
	lamp.visible = p.flashlight
	lamp.rotation.x = p.pitch-spine.rotation.x
	tool_tip.emission = Color(["83efc5","b0d3ff","ffbf77","ba94ff"][p.tool])
	badge.position.y = hips.position.y+1.11
