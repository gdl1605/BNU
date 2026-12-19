extends SceneTree
## Capture the front, rear and student eye line in the second teaching building.
## As in campus_visual.gd, accepts a folder and an optional comma-separated list.
const Annex := preload("res://scripts/annex.gd")
var level := Annex.new()
var camera := Camera3D.new()
var lamp := SpotLight3D.new()
var output: String
var subset := PackedStringArray()
var failed := 0

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty() or DisplayServer.get_name()=="headless":
		print("Use a windowed renderer and pass a capture directory after --")
		quit(2)
		return
	output=args[0]
	DirAccess.make_dir_recursive_absolute(output)
	if args.size()>1: subset=args[1].split(",")
	root.add_child(level)
	level.build()
	if level.environment==null:
		quit(2)
		return
	level.set_quality(1,false)
	camera.fov = 70
	camera.near = 0.017
	root.add_child(camera)
	camera.current = true
	camera.add_child(lamp)
	lamp.light_energy = 2.6
	lamp.light_cull_mask = 1
	lamp.spot_range = 11.0
	lamp.light_color = Color("fff3d4")
	lamp.light_specular = 0.18
	lamp.spot_angle = 31
	lamp.spot_angle_attenuation = 1.45
	lamp.shadow_enabled = true
	for room in level.rooms:
		var local := Transform3D(Basis(Vector3.UP, room.hide_yaw), Vector3(room.center.x,0,room.center.y))
		var number: String = room.number
		await _picture("class"+number,local,Vector3(3.46,1.57,0.041),Vector3(-3.4,1.48,-0.02))
		await _picture("beam"+number,local,Vector3(2.76,1.57,0.018),Vector3(-3.6,1.49,-0.17),true)
		await _picture("entry"+number,local,Vector3(-2,1.58,3.06),Vector3(-2.4,1.51,-0.02),true)
		await _picture("rear"+number,local,Vector3(-1.8,1.58,0.01),Vector3(3.74,1.48,0.37),true)
		await _picture("front"+number,local,Vector3(-1.3,1.57,-0.075),Vector3(-3.71,1.67,-0.04),true)
		await _picture("seat"+number,local,Vector3(2.92,1.24,0.021),Vector3(0.82,0.75,-1.47),true)
		await _picture("close"+number,local,Vector3(-1.24,1.55,0),Vector3(-2.47,1.04,0))
		await _picture("ticket"+number,local,Vector3(-1.534,1.43,-0.48),Vector3(-2.292,0.995,-0.511),true)
		level.illuminate(room.id,true,true)
		await _picture("violet"+number,local,Vector3(-1.534,1.43,-0.48),Vector3(-2.292,0.995,-0.511),true)
		level.illuminate(-1,false,false)
		await _picture("side"+number,local,Vector3(1.32,1.58,3.18),Vector3(-2.13,1.46,-1.33))
		await _picture("door"+number,local,Vector3(-1.828,1.58,0.043),Vector3(-0.68,1.58,3.39),true)
	level.free()
	quit(1 if failed>0 else 0)

func _picture(tag: String,t: Transform3D,eye: Vector3,aim: Vector3,spot:=false) -> void:
	if subset.size() and tag not in subset: return
	camera.position=t*eye
	camera.look_at(t*aim)
	lamp.visible=spot
	lamp.light_energy=0.56 if tag.begins_with("ticket") else (1.9 if tag.begins_with("violet") else 2.6)
	lamp.light_color = Color("9052ff") if tag.begins_with("violet") else Color("fff3d4")
	for frame in 6:
		level.update_atmosphere(0.01667,Vector2(camera.position.x,camera.position.z),0.145,"quiet",0)
		await process_frame
	await RenderingServer.frame_post_draw
	var img:=root.get_texture().get_image()
	if img.save_png(output.path_join(tag+".png"))!=OK:
		failed+=1
	print(tag," : ",root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)," calls   ", root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)," primitives")
