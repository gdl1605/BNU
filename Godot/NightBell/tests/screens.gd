extends SceneTree
## Capture the actual main scene at deterministic gameplay states without touching
## the user's save or capturing the desktop cursor. Pass an output directory.
const Main := preload("res://scripts/main.gd")
var game := Main.new()
var folder := ""
var subset := PackedStringArray()
var fails := 0

func _initialize() -> void:
	call_deferred("_run")

func _snap(title: String, frames := 5) -> void:
	if not subset.is_empty() and title not in subset:
		return
	game.ui.refresh(0.06)
	for i in frames:
		await process_frame
	await RenderingServer.frame_post_draw
	var frame := root.get_texture().get_image()
	var status := frame.save_png(folder.path_join(title+".png"))
	print(title, " ",frame.get_size(), " ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), " draws; ", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME), " primitives")
	if status != OK:
		fails += 1

func _at(pos: Vector2, target: Vector2, pitch: float, tool := 0) -> void:
	game.player.pos = pos
	var facing := pos.direction_to(target)
	game.player.yaw = atan2(-facing.x,-facing.y)
	game.player.pitch = pitch
	game.select_tool(tool)
	game.camera_view.gear.select(tool,true)
	for i in 12:
		game.simulate(0.03,{})

func _run() -> void:
	if DisplayServer.get_name()=="headless" or OS.get_cmdline_user_args().is_empty():
		print("Run with a window, --audio-driver Dummy and -- followed by an output folder")
		quit(1)
		return
	folder = OS.get_cmdline_user_args()[0]
	subset = OS.get_cmdline_user_args().slice(1)
	DirAccess.make_dir_recursive_absolute(folder)
	game.testing = true
	# Frames are intentionally skipped between stills. The real-time sound and
	# input paths are exercised separately by sound_test.gd and walkthrough.gd.
	game.data.options.volume = 0.0
	root.add_child(game)
	if "court" in subset:
		game.change_site()
		subset.remove_at(subset.find("court"))
	game.set_process(false)
	game.set_process_input(false)
	await _snap("title",16)
	game.command("settings")
	await _snap("settings")
	game.back()
	game.open_book(2)
	await _snap("guide")
	game.back()
	var id := 130001
	game.start_case(id)
	while not (3 in game.rules.ENTITIES[game.rules.entity].pair) or game.rules.haunted != 1:
		id+=1
		game.start_case(id)
	print("Test seed ",id)
	game.simulate(0.09,{})
	await _snap("arrival",10)
	if game.annex:
		_at(Vector2(-0.64,8.5),Vector2(0,-10.6),-0.048)
	else:
		_at(Vector2(-2.63,8.15),Vector2(-2.86,-4),-0.095)
	await _snap("corridor")
	game.open_book(1)
	await _snap("plan")
	game.back()
	for r in game.campus.rooms:
		var room_eye: Vector2 = r.center+Vector2(2.96,0).rotated(-r.hide_yaw) if game.annex else r.door.move_toward(r.center,0.64)
		_at(room_eye,r.spot,-0.084,r.id%4)
		await _snap("room"+r.number)
	var room: Dictionary = game.campus.rooms[game.rules.haunted]
	var pos: Vector2 = room.spot.move_toward(room.center,1.61)
	_at(pos,room.spot,-0.327,3)
	await _snap("uv")
	game.read_memo()
	await _snap("memo")
	game.back()
	for tool in game.rules.ENTITIES[game.rules.entity].pair:
		game.select_tool(tool)
		for i in 80:
			game.simulate(0.05,{"scan":true})
			if i==16:
				await _snap("scan%d" % tool)
			if tool in game.rules.evidence:
				break
		game.simulate(0.05,{})
		await _snap("evidence%d" % tool)
	game.open_book(0)
	game.command("choose:%d" % game.rules.entity)
	await _snap("journal")
	game.flip_to(1)
	await _snap("plan2")
	game.back()
	_at(pos,room.hide,-0.1)
	for i in 60:
		game.simulate(0.05,{})
	await _snap("warning")
	game.player.pos = room.hide
	game.interact()
	for i in 320:
		game.simulate(0.05,{"hold":game.state.hold_needed})
		if game.state.get("hold_needed",false):
			game.simulate(0.05,{"hold":true})
			await _snap("locker")
			break
	while game.rules.phase in ["warning","hunt"]:
		game.simulate(0.05,{"hold":game.state.hold_needed})
	if game.screen == "field":
		game.interact()
		_at(Vector2(0,10.3),game.campus.exit_point,-0.03)
		await _snap("exit")
		game.interact()
		await _snap("confirm")
		game.submit()
		await _snap("result")
	game.start_case(id)
	game.back()
	await _snap("pause")
	game.back()
	var hall_x := 0.0 if game.annex else -2.6
	_at(Vector2(hall_x,8),Vector2(hall_x,-8),-0.15,2)
	game.rules.phase_left = 0.1
	game.simulate(0.15,{})
	var snapped := false
	for i in 500:
		var dir: Vector2 = game.player.pos.direction_to(game.state.ghost_pos)
		game.player.yaw = atan2(-dir.x,-dir.y)
		game.simulate(0.05,{})
		if game.state.ghost_visible and game.state.ghost_distance < 4.65 and not snapped:
			snapped = true
			await _snap("hunt")
		if game.screen == "lost":
			game._process(0.1)
			await _snap("lost")
			for j in 14:
				game._process(0.1)
			await _snap("failed")
			break
	game.go_title()
	await _snap("return")
	game.sound.shutdown()
	await process_frame
	await create_timer(0.34).timeout
	game.free()
	print("Screens complete. Failed writes: ",fails)
	quit(1 if fails else 0)
