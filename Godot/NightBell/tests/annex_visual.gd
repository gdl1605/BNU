extends SceneTree
## Deterministic viewfinder. Draws the real field scene and its post-process.
const Main := preload("res://scripts/main.gd")
var game := Main.new()
var dest := ""
var wanted := PackedStringArray()

func _initialize() -> void:
	call_deferred("_test")

func _capture(title: String, pos: Vector2, at: Vector2, pitch: float, lamp: bool, tool: int = 0, hud: bool = false) -> void:
	if wanted.size() > 0 and not title in wanted:
		return
	var delta := at-pos
	game.player.pos = pos
	game.player.yaw = atan2(-delta.x,-delta.y)
	game.player.pitch = pitch
	game.player.flashlight = lamp
	game.select_tool(tool)
	game.camera_view.gear.select(tool,true)
	for i in 16:
		game.simulate(0.033,{})
	game.hide_hud = not hud
	game.ui.refresh(0.02)
	game.camera_view.gear.visible = hud
	for i in 8:
		await process_frame
	await RenderingServer.frame_post_draw
	var img := root.get_texture().get_image()
	var result := img.save_png(dest.path_join(title+".png"))
	print(title," ",error_string(result), "  ",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," draws")

func _test() -> void:
	if OS.get_cmdline_user_args().is_empty() or DisplayServer.get_name()=="headless":
		quit(1)
		return
	dest = OS.get_cmdline_user_args()[0]
	wanted = OS.get_cmdline_user_args().slice(1)
	DirAccess.make_dir_recursive_absolute(dest)
	game.testing = true
	game.data.options.volume = 0.0
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false)
	game.start_case(130038)
	var r: Dictionary = game.campus.rooms[1]
	await _capture("number302",Vector2(0.02,r.door.y),r.door,0.572,false)
	await _capture("torch302",Vector2(0.02,r.door.y),r.door,0.572,true)
	await _capture("oblique302",Vector2(0.17,r.door.y+2.45),r.door,0.32,false)
	await _capture("dryhall",Vector2(-0.64,8.5),Vector2(0,-10.6),-0.036,false)
	await _capture("first",game.campus.spawn,Vector2(-0.86,-10.7),-0.052,true,0,true)
	await _capture("corridor",Vector2(-0.64,8.5),Vector2(0,-10.6),-0.048,true,0,true)
	await _capture("entrance",Vector2(0.063,9.41),Vector2(0.0,11.9),0.144,true,1,true)
	for info in game.campus.rooms:
		var loc: Vector2 = info.center + Vector2(2.99,-0.15).rotated(-info.hide_yaw)
		await _capture("desk"+info.number,loc,info.spot,-0.045,true,0,true)
		await _capture("dark"+info.number,loc,info.spot,-0.013,false)
		await _capture("inside"+info.number,info.door.move_toward(info.spot,0.79),info.center,-0.06,true)
		var front: Vector2 = info.spot.move_toward(info.center,1.32)
		await _capture("item"+info.number,front,info.spot,-0.32,true,1,true)
		await _capture("card"+info.number,front,info.spot,-0.29,true)
	game.sound.shutdown()
	await create_timer(0.16).timeout
	game.free()
	quit()
