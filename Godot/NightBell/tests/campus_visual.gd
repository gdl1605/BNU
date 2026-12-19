extends SceneTree
## Real renderer regression views. --script res://tests/campus_visual.gd -- <folder> [shot] [quality]
const Campus := preload("res://scripts/campus.gd")
var campus := Campus.new()
var camera := Camera3D.new()
var light := SpotLight3D.new()
var folder := "user://"
var shot := "all"


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var params := OS.get_cmdline_user_args()
	if not params.is_empty():
		folder = params[0]
	if params.size() >= 2:
		shot = params[1]
	var quality := int(params[2]) if params.size() >= 3 else 1
	var start := Time.get_ticks_msec()
	root.add_child(campus)
	campus.build()
	print("Campus geometry in %d ms" % (Time.get_ticks_msec() - start))
	if DisplayServer.get_name() == "headless":
		quit()
		return
	campus.set_quality(quality)
	camera.fov = 70.0
	camera.near = 0.015
	root.add_child(camera)
	camera.current = true
	camera.add_child(light)
	light.position = Vector3(0.13,-0.18,-0.05)
	light.light_energy = 2.7
	light.light_color = Color("ffefde")
	light.light_cull_mask = 1
	light.spot_angle = 32.0
	light.spot_angle_attenuation = 1.62
	light.spot_range = 11.8
	light.shadow_enabled = quality>0
	await _photo("arrival",Vector3(-0.7,1.58,10.5),Vector3(-1.8,1.36,5.0))
	await _photo("corridor",Vector3(-2.45,1.58,8.36),Vector3(-2.79,1.48,2.14))
	await _photo("atrium",Vector3(-2.6,1.58,5.8),Vector3(1.6,1.54,0.74))
	await _photo("exit",Vector3(1.81,1.58,7.3),Vector3(0,1.44,11.8))
	await _photo("hall",Vector3(2.5,1.58,8.9),Vector3(-4.0,1.42,8.0))
	await _photo("number",Vector3(2.7,1.58,7.88),Vector3(4.29,1.61,8.0))
	for room in campus.rooms:
		var local := Transform3D(Basis(Vector3.UP, room.hide_yaw), Vector3(room.center.x,0,room.center.y))
		await _photo(room.number,local * Vector3(0,1.55,3.35),local * Vector3(0,1.21,-1.99))
		await _photo("lamp"+room.number,local * Vector3(0,1.55,2.4),local * Vector3(0,1.05,-2.26),true)
		await _photo("desk"+room.number,local * Vector3(0,1.57,-1.24),local * Vector3(0,1.0,-2.41),true)
		await _photo("dark"+room.number,local * Vector3(0,1.57,-1.24),local * Vector3(0,1.0,-2.41))
		await _photo("return"+room.number,local * Vector3(0,1.55,-1.35),local * Vector3(0,1.24,3.28))
	await _photo("hide",Vector3(-7.14,1.53,6.55),Vector3(-4.66,1.32,5.12))
	await _photo("locker", Vector3(-5.4,1.59,8.15),Vector3(-4.38,1.44,5.05))
	await _photo("uv",Vector3(-9.18,1.55,8),Vector3(-10.25,0.98,7.69))
	await _photo("hunt",Vector3(2.6,1.55,7.36),Vector3(2.72,1.38,0.15),false,"hunt")
	print("Campus views complete")
	quit()


func _photo(tag: String, origin: Vector3, target: Vector3, flashlight := false, phase := "quiet") -> void:
	if shot != "all" and not tag in shot.split(","):
		return
	camera.position = origin
	camera.look_at(target)
	light.visible = flashlight
	campus.illuminate(0,tag=="uv",tag=="uv")
	for i in 7:
		campus.update_atmosphere(1.0/60.0,Vector2(origin.x,origin.z),0.35,phase,2)
		await process_frame
	await RenderingServer.frame_post_draw
	var img := root.get_texture().get_image()
	var result := img.save_png(folder.path_join(tag+".png"))
	print("%s %s, calls %d, primitives %d" % [tag, error_string(result),root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME),root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)])
