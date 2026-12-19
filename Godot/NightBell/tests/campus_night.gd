extends SceneTree
## Render the optional cloister through the production camera and shader chain,
## independently of the active map. Does not read or write progress.
## --script res://tests/campus_night.gd -- <folder> [quality] [shot,...] [timing_frames]
const Campus := preload("res://scripts/campus.gd")
const View := preload("res://scripts/view.gd")
const FieldData := preload("res://scripts/field_data.gd")
const Investigator := preload("res://scripts/player.gd")
const Investigation := preload("res://scripts/investigation.gd")
var campus := Campus.new()
var view := View.new()
var data := FieldData.new()
var player := Investigator.new()
var rules := Investigation.new()
var folder := "user://"
var subset: PackedStringArray
var errors := 0
var timings := 0


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var params := OS.get_cmdline_user_args()
	if DisplayServer.get_name() == "headless" or params.is_empty():
		print("Need a renderer and an output directory")
		quit(1)
		return
	folder = params[0]
	DirAccess.make_dir_recursive_absolute(folder)
	data.persist = false
	data.options.site = 1
	if params.size()>1:
		data.options.quality = clampi(int(params[1]),0,2)
	if params.size()>2:
		subset = params[2].split(",")
	if params.size()>3:
		timings = clampi(int(params[3]),0,1800)
	var begin := Time.get_ticks_msec()
	root.add_child(campus)
	campus.build()
	campus.set_quality(data.options.quality)
	print("Geometry build: %d ms" % (Time.get_ticks_msec()-begin))
	player.start(campus)
	rules.setup(campus,130004,1)
	root.add_child(view)
	view.annex = false
	view.build()
	view.settings(data.options)
	view.title(0)
	await _snap("title")
	view.begin(0)
	await _snap("start")
	await _look("corridor",Vector2(-2.63,8.15),Vector2(-2.86,-4),-0.095)
	await _look("low",Vector2(-2.63,8.15),Vector2(-2.86,-4),-0.095,false)
	await _look("door",Vector2(-0.67,9.199),Vector2(-4,8),0.069)
	await _look("cabinet",Vector2(-2.05,5.79),Vector2(-3.44,3.87),-0.19)
	await _look("court",Vector2(-2.7,4.36),Vector2(0,-0.38),-0.082)
	await _look("bell",Vector2(-0.6,9.29),Vector2(0,4.61),-0.056)
	await _look("north",Vector2(-2.47,-2.94),Vector2(-0.24,-11.4),-0.087)
	await _look("hallway",Vector2(2.59,-8.25),Vector2(2.39,9.65),-0.045)
	await _look("stair",Vector2(0.13,7.85),Vector2(0.0,11.78),-0.034)
	await _look("notice",Vector2(2.09,-3.12),Vector2(3.89,-4.03),0.116)
	for room in campus.rooms:
		await _look(room.number,room.door.move_toward(room.center,0.66),room.spot,-0.082)
		await _look("seal"+room.number,room.spot.move_toward(room.center,1.46),room.spot,-0.35)
		player.tool = 3
		view.gear.select(3,true)
		campus.illuminate(room.id,true,true)
		await _look("violet"+room.number,room.spot.move_toward(room.center,1.42),room.spot,-0.404)
		campus.illuminate(-1,false,false)
		player.tool = 0
		view.gear.select(0,true)
	if timings>0:
		await _benchmark()
	print("Cloister frames saved. Failed: ",errors)
	quit(1 if errors else 0)


func _look(tag: String, p: Vector2, dest: Vector2, pitch: float, beam := true) -> void:
	player.flashlight = beam
	player.pos = p
	var dir := p.direction_to(dest)
	player.yaw = atan2(-dir.x,-dir.y)
	player.pitch = pitch
	await _snap(tag)


func _tick(dt: float, title := false) -> void:
	var state := rules.tick(dt,player.packet())
	campus.update_atmosphere(dt,player.pos,state.threat,state.phase,rules.haunted)
	if title:
		view.title(dt)
	else:
		view.update(dt,player,state,data.options)


func _snap(tag: String) -> void:
	if not subset.is_empty() and not tag in subset and not "all" in subset:
		return
	for i in 9:
		_tick(0.035,tag=="title")
		await process_frame
	await RenderingServer.frame_post_draw
	var image := root.get_texture().get_image()
	if image.save_png(folder.path_join(tag+".png")) != OK:
		errors += 1
	print("%s, %d draws, %d primitives" % [tag,root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME),root.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE,Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)])


func _benchmark() -> void:
	player.pos = Vector2(-2.59,8.11)
	player.pitch = -0.134
	for i in 38:
		player.yaw = i*TAU/38.0
		_tick(0.016)
		await process_frame
	var samples: Array[float] = []
	for i in timings:
		var start := Time.get_ticks_usec()
		player.yaw = sin(i*TAU/timings)*1.45
		_tick(1.0/60.0)
		await process_frame
		samples.append((Time.get_ticks_usec()-start)*0.001)
	samples.sort()
	print("Frame pacing %d samples. median %.2f ms / 95th %.2f ms / worst %.2f ms" % [timings,samples[timings/2],samples[floori(timings*0.95)],samples[-1]])
