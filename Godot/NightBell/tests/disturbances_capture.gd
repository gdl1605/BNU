extends SceneTree
## Screenshot the actual 3D effects, without starting a case or touching saves.
## --script res://tests/disturbances_capture.gd -- <folder> [annex|court|both|live]
const Disturbances := preload("res://scripts/disturbances.gd")
const Campus := preload("res://scripts/campus.gd")
const Annex := preload("res://scripts/annex.gd")
var level
var eye := Camera3D.new()
var lamp := SpotLight3D.new()
var fx
var folder := ""
var prefix := ""
var opts := {"flashes":true, "quality":1}
var failures := 0

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	folder = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(folder)
	var map := OS.get_cmdline_user_args()[1] if OS.get_cmdline_user_args().size()>1 else "both"
	if DisplayServer.get_name()=="headless":
		quit(1)
		return
	if map=="live":
		await _live()
		quit(1 if failures else 0)
		return
	eye.near = 0.019
	eye.fov = 70.0
	root.add_child(eye)
	eye.current = true
	eye.add_child(lamp)
	lamp.light_cull_mask = 1
	lamp.light_color = Color("fff2d4")
	lamp.light_energy = 2.6
	lamp.spot_angle = 30.0
	lamp.spot_range = 14.0
	lamp.spot_attenuation = 1.32
	lamp.shadow_enabled = true
	if map!="annex":
		await _stage(false)
	if map!="court" and FileAccess.file_exists("res://scripts/annex_design.gd"):
		await _stage(true)
	print("Disturbance captures done. Errors: ",failures)
	quit(1 if failures else 0)

func _stage(annex: bool) -> void:
	prefix = "annex-" if annex else "court-"
	level = Annex.new() if annex else Campus.new()
	root.add_child(level)
	level.build()
	fx = Disturbances.new()
	root.add_child(fx)
	fx.build(level)
	var room: Dictionary = level.rooms[0]
	var local := Transform3D(Basis(Vector3.UP,room.hide_yaw),Vector3(room.center.x,0,room.center.y))
	if annex:
		for r in level.rooms:
			var frame := Transform3D(Basis(Vector3.UP,r.hide_yaw),Vector3(r.center.x,0,r.center.y))
			fx.begin(1317+r.id,r.id,4)
			_advance(r.center,3.5,"confirm")
			await _photo("lesson"+r.number,frame*Vector3(-0.85,1.6,0),frame*Vector3(-3.76,1.62,0.05),true)
	var hall := Vector2(0.0,8.4) if annex else Vector2(-2.51,8.4)
	fx.begin(1317,4,4)
	_advance(hall,2.9)
	await _photo("hall",Vector3(hall.x,1.59,hall.y),Vector3(hall.x,0.6,3.25),true)
	await _photo("water",Vector3(hall.x,1.35,hall.y-1.20),Vector3(hall.x-0.3,0,4.06),false)
	for i in 3:
		fx.begin(1317+i,0,3)
		_advance(room.center,3.3,"confirm")
		await _photo("pane%d" % i,local*Vector3(0.46,1.6,-0.87),local*Vector3(1.12,1.765,-3.68))
		if i == 0:
			await _photo("room",local*Vector3(0,1.58,3.12),local*Vector3(0,1.31,-3.15),true)
			if annex:
				await _photo("slate",local*Vector3(0.67,1.6,0.17),local*Vector3(-3.66,1.54,0.03),true)
			else:
				await _photo("slate",local*Vector3(-0.11,1.6,0.05),local*Vector3(-1.72,1.5,-3.4),true)
			var goal := Vector3(-0.1,1.60,3.9) if annex else Vector3(-2.48,1.60,3.9)
			await _photo("wall",local*(goal+Vector3(0.48,0.0,2.28)),local*goal,true)
			_advance(room.center,5.8)
			await _photo("clear",local*Vector3(0.46,1.6,-0.87),local*Vector3(1.12,1.765,-3.68))
	fx.free()
	level.free()

func _advance(pos: Vector2, duration: float, event: String = "") -> void:
	var window := Vector2(fx._writing.position.x,fx._writing.position.z)
	var st := {"phase":"quiet", "hidden":false, "room":level.room_at(pos), "pos":pos, "forward":pos.direction_to(window), "events":[]}
	for i in ceili(duration*60.0):
		st.events = [event] if not event.is_empty() and i==42 else []
		st.source_found = event=="confirm" and i>=42
		level.update_atmosphere(1.0/60.0,pos,0.08,"quiet",fx._source)
		fx.update(1.0/60.0,st,opts)

func _photo(tag: String, from: Vector3, to: Vector3, beam := false) -> void:
	eye.position = from
	eye.look_at(to)
	lamp.visible = beam
	await _store(tag)

func _store(tag: String) -> void:
	for i in 5:
		await process_frame
	await RenderingServer.frame_post_draw
	var file := folder.path_join(prefix+tag+".png")
	if root.get_texture().get_image().save_png(file)!=OK:
		failures += 1
	print(file," ",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," draws")

func _live() -> void:
	# QA with optical grading, hand-held equipment, HUD and the real source
	# event from Investigation. Never writes the player's saved collection.
	var game = load("res://scripts/main.gd").new()
	game.testing = true
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false)
	eye.free()
	lamp.free()
	for place in 2:
		prefix = "live-annex-" if game.annex else "live-court-"
		var id := 130000
		game.start_case(id)
		while game.rules.haunted!=0 or id%3!=0:
			id+=1
			game.start_case(id)
		print("Seed ",id," ",game.rules.entity)
		var r: Dictionary = game.campus.rooms[0]
		for i in 68:
			game.simulate(0.05,{})
		game.ui.refresh(0.05)
		await _store("approach")
		var local := Transform3D(Basis(Vector3.UP,r.hide_yaw),Vector3(r.center.x,0,r.center.y))
		var toward := local*Vector3(0,1.3,-3.66)
		game.player.pos = r.center
		var here: Vector2 = game.player.pos
		var direction := here.direction_to(Vector2(toward.x,toward.z))
		game.player.yaw = atan2(-direction.x,-direction.y)
		game.player.pitch = -0.092
		for i in 72:
			game.simulate(0.05,{})
		game.ui.refresh(0.05)
		await _store("glass")
		game.player.pos = r.spot.move_toward(r.center,1.72)
		here = game.player.pos
		direction = here.direction_to(r.spot)
		game.player.yaw = atan2(-direction.x,-direction.y)
		game.player.pitch = -0.30
		game.select_tool(game.rules.ENTITIES[game.rules.entity].pair[0])
		for i in 103:
			game.simulate(0.05,{"scan":i<55})
		game.ui.refresh(0.05)
		await _store("desk")
		if not game.state.source_found or not game.disturbances._chalk.visible:
			push_error("Sampling didn't trigger the chalk effect")
			failures+=1
		game.player.pitch = -0.056
		game.ui.refresh(0.05)
		game.simulate(0.05,{})
		await _store("board")
		game.go_title()
		game.change_site()
	game.sound.shutdown()
	await create_timer(0.16).timeout
	game.free()
