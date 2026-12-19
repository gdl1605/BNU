extends Node3D
## First-person view, the title shot, lights and film effects. HUD is drawn after the lens.
const Equipment := preload("res://scripts/equipment.gd")
const Visitor := preload("res://scripts/visitor.gd")
const Monument := preload("res://scripts/muduo.gd")
const Outside := preload("res://scripts/annex_outside.gd")
const Lens := preload("res://assets/afterimage.gdshader")
var camera := Camera3D.new()
var gear := Equipment.new()
var presence := Visitor.new()
var bell := Monument.new()
var exterior := Outside.new()
var torch := SpotLight3D.new()
var uv := SpotLight3D.new()
var lens := ShaderMaterial.new()
var _glint := 0.0
var _exposure := 1.0
var _lean := 0.0
var _jolt := 0.0
var _locker := 0.0
var _pulse := 0.0
var _running := 0.0
var _focus := 0.0
var _fov := 70.0
var _on := false
var _menu := true
var _time := 0.0
var annex := true
var _motion := 0.65

func build() -> void:
	name = "Optics"
	camera.name = "Camera"
	camera.near = 0.017
	camera.far = 96
	add_child(camera)
	camera.current = true
	add_child(bell)
	bell.build()
	add_child(exterior)
	exterior.build()
	add_child(presence)
	presence.build()
	camera.add_child(gear)
	gear.build()
	var projector := _beam()
	for light: SpotLight3D in [torch,uv]:
		camera.add_child(light)
		light.position = Vector3(0.065,-0.043,-0.031)
		light.light_cull_mask = 1
		light.shadow_enabled = true
		light.shadow_bias = 0.036
		light.shadow_normal_bias = 0.75
		light.spot_angle_attenuation = 0.56
		light.light_projector = projector
		light.light_volumetric_fog_energy = 0.34
		light.light_specular = 0.18
	torch.light_color = Color("fff3d4")
	torch.spot_angle = 32.0
	torch.spot_range = 17.0
	torch.spot_attenuation = 1.27
	uv.light_color = Color("9052ff")
	uv.spot_angle = 29.0
	uv.spot_range = 7.0
	uv.spot_attenuation = 1.13
	var canvas := CanvasLayer.new()
	canvas.layer = 2
	add_child(canvas)
	var frame := ColorRect.new()
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	lens.shader = Lens
	frame.material = lens
	canvas.add_child(frame)
	title(0)

func _beam() -> ImageTexture:
	# The lamp reflector has a hot core, a soft penumbra and two weak rings.
	var img := Image.create(192,192,false,Image.FORMAT_RGBA8)
	for y in 192:
		for x in 192:
			var p := (Vector2(x,y)-Vector2(95.5,95.5))/96.0
			var r := p.length()
			var w := 0.24 + 0.70*exp(-6.5*r*r) + 0.08*exp(-pow((r-0.68)*21.0,2.0))
			w *= (1.0-smoothstep(0.64,0.995,r))*(0.986 + 0.014*cos(31.0*p.angle()+0.2*sin(r*8.0)))
			var v := pow(clampf(w,0.0,1.0),1.0/2.2)
			img.set_pixel(x,y,Color(v,v,v,1))
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)

func settings(options: Dictionary) -> void:
	lens.set_shader_parameter("lightness",options.brightness)
	_fov = lerpf(60.0,85.0,options.fov)
	_motion = options.sway
	exterior.quality(options.quality,options.flashes)
	var viewport := get_viewport()
	var modern := RenderingServer.get_current_rendering_method()!="gl_compatibility"
	viewport.msaa_3d = [Viewport.MSAA_DISABLED,Viewport.MSAA_2X,Viewport.MSAA_4X][options.quality]
	viewport.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA if modern and options.quality == 0 else Viewport.SCREEN_SPACE_AA_DISABLED
	viewport.scaling_3d_scale = 0.8 if options.quality == 0 and modern else 1.0
	viewport.positional_shadow_atlas_size = [1024,2048,4096][options.quality]

func title(dt: float) -> void:
	_time += dt
	if _on or dt == 0.0:
		exterior.visible = annex
		bell.visible = not annex
		camera.environment = null
		presence.hide()
		gear.hide()
		torch.hide()
		uv.hide()
		_on = false
		_menu = true
		lens.set_shader_parameter("pressure",0.0)
		lens.set_shader_parameter("fault",0.0)
		lens.set_shader_parameter("in_locker",0.0)
		lens.set_shader_parameter("end_fade",0.0)
		lens.set_shader_parameter("title",1.0)
	if annex:
		exterior.frame(dt,camera,_motion)
	else:
		camera.fov = 51.0
		camera.position = Vector3(0.95+sin(_time*0.135)*0.18,1.18+sin(_time*0.225)*0.03,8.13+cos(_time*0.12)*0.16)
		camera.look_at(Vector3(-1.46,1.50,4.58),Vector3.UP)
		bell.light(dt,"quiet",true,false)
	lens.set_shader_parameter("clock",_time)

func begin(id: int) -> void:
	exterior.hide()
	camera.environment = null
	_on = true
	_menu = false
	_glint = 1.0
	_exposure = 1.0
	_lean = 0.0
	_jolt = 0.0
	_locker = 0.0
	_pulse = 0.0
	_running = 0.0
	_focus = 0.0
	camera.fov = _fov
	gear.select(0,true)
	gear.cursor = Vector2.ZERO
	gear.focus = 0.0
	gear.lean = 0.0
	gear.recoil = 0.0
	presence.hide()
	presence.set_kind(id)
	lens.set_shader_parameter("title",0.0)
	lens.set_shader_parameter("end_fade",0.0)

func update(dt: float, player, st: Dictionary, options: Dictionary) -> void:
	_time += dt
	var amount: float = options.sway
	var movement: float = player.walk
	var hunt: bool = st.phase == "hunt"
	var alert: bool = st.phase == "warning" or hunt
	var pressure: float = st.threat
	var reduced: bool = not options.flashes
	if "surge" in st.events or "slam" in st.events:
		_jolt = 1.0
	if "confirm" in st.events or "reject" in st.events:
		gear.pulse()
	_jolt = maxf(0.0,_jolt - dt*1.65)
	var blend := 1.0-exp(-dt*9.6)
	_locker = move_toward(_locker,1.0 if player.hidden else 0.0,dt*9.5)
	_lean = lerpf(_lean,player.strafe*movement,blend)
	_running = lerpf(_running,1.0 if player.running else 0.0,blend)
	_focus = lerpf(_focus,1.0 if player.inspecting else 0.0,blend)
	_pulse = lerpf(_pulse,pressure if alert else 0.0,blend)
	camera.fov = _fov + amount*4.0*_running - 8.0*_focus
	camera.position = player.eye_position(amount,_time)
	var tremor := _jolt*0.013 + _pulse*0.004
	camera.rotation = Vector3(player.pitch + amount*tremor*cos(_time*18.0), player.yaw,
		amount*(-_lean*0.015 + movement*0.004*sin(player.stride) + tremor*cos(_time*13.9)))
	gear.visible = not player.hidden
	if gear.visible:
		gear.select(player.tool)
		gear.update_pose(dt,st,player.stride,movement,player.strafe,player.inspecting,
			player.running,st.scan,amount,camera.fov)
	var violet: bool = player.tool == 3 and not alert and not player.hidden
	var on: bool = player.flashlight and not player.hidden
	torch.visible = on and not violet
	uv.visible = violet
	var fluctuation := 0.91+0.09*cos(_time*5.5)
	if not reduced:
		fluctuation = 1.0-0.74*pow(maxf(0.0,cos(_time*10.6 + 0.56*sin(_time*8.4))),3.0)
	_glint = lerpf(_glint,fluctuation if alert else 1.0,1.0-exp(-dt*27.0))
	# Adapt to the distance of the illuminated surface. A wall at arm's length
	# and white laboratory paper should both retain their printed detail.
	if torch.visible:
		var distance := _beam_distance(player)
		var target := clampf(pow(distance/4.5,1.7),0.016,1.0)
		_exposure = lerpf(_exposure,target,1.0-exp(-dt*(22.0 if target<_exposure else 8.0)))
	torch.light_energy = 5.4*_glint*_exposure
	torch.rotation = Vector3(-0.028 + movement*amount*0.013*cos(player.stride*2.0),0.016+_lean*0.011,0)
	uv.light_energy = 3.9 if st.near_spot else 5.6
	uv.rotation = Vector3(-0.12,0.019,0.0)
	if st.ghost_visible or (st.phase == "warning" and not st.ghost_occluded and st.phase_left < 2.35):
		presence.place(dt,st.ghost_pos,st.ghost_dir,hunt)
	else:
		presence.hide()
	if not annex:
		bell.light(dt,st.phase,false,options.flashes)
	lens.set_shader_parameter("clock",_time)
	lens.set_shader_parameter("pressure",pressure)
	var fault := 0.0 if reduced else _jolt*0.59+_pulse*(1.0-_glint)*0.41
	lens.set_shader_parameter("fault",fault)
	lens.set_shader_parameter("in_locker",_locker)

func _beam_distance(player) -> float:
	var along: Vector2 = player.direction()
	var origin: Vector2 = player.pos
	# 2D slab test against the same tall colliders as the AI. The final length
	# also considers the floor and low desks, which do not block sight.
	var inv := Vector2(1.0/(along.x if absf(along.x)>0.0001 else 0.0001),
		1.0/(along.y if absf(along.y)>0.0001 else 0.0001))
	var distance := 5.0
	for rect: Rect2 in player.campus._opaque:
		var u := (rect.position-origin)*inv
		var v := (rect.end-origin)*inv
		var t0 := u.min(v)
		var t1 := u.max(v)
		var entry := maxf(t0.x,t0.y)
		if entry>0.0 and entry < distance and entry <= minf(t1.x,t1.y):
			distance = entry
	var room: int = player.campus.room_at(origin)
	if room>=0:
		var spot: Vector2 = player.campus.rooms[room].spot
		if origin.direction_to(spot).dot(along)>0.6:
			distance = minf(distance,origin.distance_to(spot)+0.36)
	distance /= maxf(0.15,cos(player.pitch))
	if player.pitch < -0.15:
		distance = minf(distance,player.eye/-sin(player.pitch))
	elif player.pitch > 0.15:
		distance = minf(distance,(3.6-player.eye)/sin(player.pitch))
	return distance

func blackout(t: float, flashes: bool) -> void:
	lens.set_shader_parameter("fault",maxf(0.0,1.0-t*2.6) if flashes else 0.0)
	lens.set_shader_parameter("end_fade",minf(0.92,t*1.8))
