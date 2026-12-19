extends Node3D
## One controller owns screen transitions. Only the field screen advances the case.
const FieldData := preload("res://scripts/field_data.gd")
const Investigation := preload("res://scripts/investigation.gd")
const Campus := preload("res://scripts/campus.gd")
const Annex := preload("res://scripts/annex.gd")
const Disturbances := preload("res://scripts/disturbances.gd")
const Investigator := preload("res://scripts/player.gd")
const View := preload("res://scripts/view.gd")
const Mixer := preload("res://scripts/sound.gd")
const Interface := preload("res://scripts/interface.gd")

var data := FieldData.new()
var campus: Campus
var disturbances: Disturbances
var annex := true
var player := Investigator.new()
var rules := Investigation.new()
var sound := Mixer.new()
var camera_view
var ui
var state: Dictionary = {}
var screen := "title"
var book_origin := "title"
var options_origin := "title"
var page := 0
var note_id := -1
var choice := -1
var case_seed := 0
var result: Dictionary = {}
var message := ""
var message_time := 0.0
var screen_time := 0.0
var hide_hud := false
var testing := false
var _live := false
var _graphics := false
var _scan_blocked := false
var _last_room := -1
var _room_time := 0.0
var _last_full := false
var _intro_done := false
var _result_saved := false
var _quitting := false

func _ready() -> void:
	_graphics = DisplayServer.get_name() != "headless"
	if testing:
		data.persist = false
	data.load_local()
	if _graphics:
		get_window().min_size = Vector2i(800,450)
		if not testing:
			get_tree().auto_accept_quit = false
			_sync_window()
	Engine.max_fps = 144
	sound.name = "Sound"
	add_child(sound)
	sound.start()
	if _graphics:
		camera_view = View.new()
		add_child(camera_view)
		camera_view.build()
	_build_site()
	ui = Interface.new()
	add_child(ui)
	ui.build(self)
	apply_settings()
	go_title()

func _build_site() -> void:
	if campus:
		campus.free()
	annex = data.options.site == 0
	campus = Annex.new() if annex else Campus.new()
	add_child(campus)
	campus.build()
	player.start(campus)
	if _graphics:
		disturbances = Disturbances.new()
		campus.add_child(disturbances)
		disturbances.build(campus,sound)
		campus.visible = not annex
		camera_view.bell.visible = not annex
		camera_view.annex = annex

func place_name() -> String:
	return FieldData.PLACES[data.options.site]

func change_site() -> void:
	if screen != "title":
		return
	data.options.site = 1 - data.options.site
	data.save_local()
	_build_site()
	apply_settings()
	sound.cue("paper")
	if _graphics:
		camera_view.title(0)

func _sync_window() -> void:
	if not _graphics or testing:
		return
	var full: bool = data.options.fullscreen
	if full != _last_full:
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if full else DisplayServer.WINDOW_MODE_WINDOWED)
		_last_full = full

func apply_settings() -> void:
	sound.set_volume(data.options.volume)
	campus.set_quality(data.options.quality, data.options.flashes)
	if _graphics:
		_sync_window()
		camera_view.settings(data.options)

func _screen(next: String) -> void:
	screen = next
	screen_time = 0.0
	if _graphics and not testing:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if screen == "field" else Input.MOUSE_MODE_VISIBLE
	if screen == "field":
		_scan_blocked = Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
	if _live and result.is_empty():
		sound.set_paused(screen != "field")
	ui.show_screen(next)

func go_title() -> void:
	_live = false
	hide_hud = false
	result = {}
	state = {}
	choice = -1
	message_time = 0.0
	sound.set_menu(true)
	campus.illuminate(-1,false,false)
	campus.update_atmosphere(0.2,campus.spawn,0.0,"quiet",-1)
	if _graphics:
		disturbances.reset()
		campus.visible = not annex
		camera_view.title(0)
	_screen("title")

func start_case(id: int = 0) -> void:
	var fresh := id
	if fresh <= 0:
		fresh = randi_range(100000,999999)
		while fresh == case_seed or fresh == data.records.last_seed:
			fresh = randi_range(100000,999999)
	case_seed = fresh
	choice = -1
	note_id = -1
	_last_room = -1
	_room_time = 0.0
	_intro_done = false
	_result_saved = false
	hide_hud = false
	message = ""
	message_time = 0.0
	result = {}
	player = Investigator.new()
	player.start(campus)
	rules = Investigation.new()
	rules.setup(campus,case_seed,data.options.difficulty)
	state = rules.tick(0.0,player.packet())
	_live = true
	campus.illuminate(-1,false,false)
	campus.update_atmosphere(0.1,player.pos,0.0,"quiet",rules.haunted)
	sound.begin_case()
	if _graphics:
		campus.show()
		disturbances.begin(case_seed,rules.haunted,rules.entity)
		camera_view.begin(rules.entity)
		camera_view.update(0.0,player,state,data.options)
	_screen("field")

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_WINDOW_FOCUS_OUT and screen == "field" and not testing and is_node_ready():
		_screen("pause")
	if what == NOTIFICATION_WM_CLOSE_REQUEST and is_node_ready() and not testing:
		_exit_game()

func _exit_game() -> void:
	if _quitting:
		return
	_quitting = true
	data.save_local()
	set_process(false)
	set_process_input(false)
	sound.shutdown()
	# Let the audio driver retire active playbacks before freeing their resources.
	await get_tree().process_frame
	await get_tree().create_timer(0.25).timeout
	get_tree().quit()

func _input(event: InputEvent) -> void:
	if ui == null:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		var key: Key = event.physical_keycode if event.physical_keycode != 0 else event.keycode
		if key == KEY_F11 or (key == KEY_ENTER and event.alt_pressed):
			change_option("fullscreen",1)
			return
		if key == KEY_ESCAPE:
			back()
			return
		if screen == "title" and key == KEY_M:
			change_site()
			return
		if screen == "field":
			match key:
				KEY_1, KEY_2, KEY_3, KEY_4:
					select_tool(key - KEY_1)
				KEY_F:
					toggle_lamp()
				KEY_E:
					interact()
				KEY_R:
					read_memo()
				KEY_M:
					open_book(1)
				KEY_J, KEY_TAB:
					open_book(0)
				KEY_F1, KEY_H:
					open_book(2)
				KEY_F8:
					hide_hud = not hide_hud
			return
		if screen == "book":
			match key:
				KEY_M, KEY_J, KEY_F1, KEY_H:
					var target := 0 if key == KEY_J else (1 if key == KEY_M else 2)
					if target == page:
						back()
					else:
						flip_to(target)
					return
				KEY_TAB:
					back()
					return
				KEY_1, KEY_2, KEY_3, KEY_4, KEY_5, KEY_6:
					if page == 0 and book_origin != "title":
						command("choose:%d" % (key - KEY_1))
					elif page == 3:
						command("memo:%d" % (key - KEY_1))
					return
				KEY_Q, KEY_E:
					flip_to(posmod(page + (1 if key == KEY_E else -1), 4))
					return
		if screen == "submit" and key == KEY_E:
			submit()
			return
		ui.key(key, event.shift_pressed)
		return
	if screen == "field":
		if event is InputEventMouseMotion:
			player.look(event.screen_relative, data.options)
			if _graphics and not player.hidden:
				camera_view.gear.drift(event.screen_relative)
		elif event is InputEventMouseButton:
			if event.button_index == MOUSE_BUTTON_LEFT and not event.pressed:
				_scan_blocked = false
			if event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
				select_tool(posmod(player.tool + (1 if event.button_index == MOUSE_BUTTON_WHEEL_DOWN else -1),4))
	elif event is InputEventMouse:
		ui.mouse(event)

func _poll() -> Dictionary:
	var axis := Vector2(
		float(Input.is_physical_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_physical_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT)),
		float(Input.is_physical_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_physical_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP)))
	var left := Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
	if not left:
		_scan_blocked = false
	return {
		"axis":axis, "scan":(left and not _scan_blocked) or Input.is_physical_key_pressed(KEY_Q),
		"inspect":Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT), "sprint":Input.is_key_pressed(KEY_SHIFT),
		"crouch":Input.is_key_pressed(KEY_CTRL) or Input.is_physical_key_pressed(KEY_C),
		"hold":Input.is_key_pressed(KEY_SPACE)
	}

func _process(delta: float) -> void:
	var dt := minf(delta,0.10)
	screen_time += dt
	if screen == "field":
		simulate(dt,_poll())
	elif screen == "lost":
		if _graphics:
			camera_view.blackout(screen_time,data.options.flashes)
		if screen_time >= 1.05:
			_screen("result")
	elif not _live and _graphics:
		camera_view.title(dt)
		if not annex:
			campus.update_atmosphere(dt,campus.spawn,0.0,"quiet",-1)
	ui.refresh(dt)

func simulate(dt: float, intent: Dictionary) -> void:
	if screen != "field":
		return
	message_time = maxf(0.0, message_time-dt)
	_room_time += dt
	player.step(dt,intent)
	state = rules.tick(dt,player.packet())
	if state.room != _last_room:
		_last_room = state.room
		_room_time = 0.0
	if state.room >= 0 or rules.elapsed > 13.0:
		_intro_done = true
	if not state.message.is_empty():
		notice(state.message,3.2)
	campus.update_atmosphere(dt,player.pos,state.threat,state.phase,rules.haunted)
	campus.illuminate(rules.haunted if state.uv_visible else -1,state.uv_visible,state.scan)
	if _graphics:
		disturbances.update(dt,state,data.options)
		camera_view.update(dt,player,state,data.options)
	sound.update(dt,state)
	if not rules.result.is_empty():
		_finish(rules.result)

func notice(text: String, seconds := 2.5) -> void:
	message = text
	message_time = seconds

func select_tool(index: int) -> void:
	if player.hidden or index == player.tool or index < 0 or index > 3:
		return
	player.tool = index
	player.scanning = false
	sound.cue("switch")
	state = rules.tick(0.0,player.packet())

func toggle_lamp() -> void:
	if player.hidden:
		return
	player.flashlight = not player.flashlight
	sound.cue("light")
	if player.tool == 3 and state.phase == "quiet":
		notice("紫外灯使用独立电源  ·  白光手电已%s" % ("开启" if player.flashlight else "关闭"),1.6)

func interact() -> void:
	if player.toggle_locker():
		state = rules.tick(0.0,player.packet())
		message_time = 0.0
		return
	if state.at_exit:
		if state.can_submit:
			if choice < 0:
				open_book(0)
			else:
				_screen("submit")
				sound.cue("paper")
		else:
			notice("出口已锁，等铃声停止" if state.phase != "quiet" else "还需收集两条证据才能撤离")
			sound.cue("reject")
	elif state.near_spot and state.aimed and state.phase == "quiet":
		read_memo()
	else:
		var cabinet := "教室后排" if annex else "教室门旁"
		notice("靠近%s的铁柜，按 E 躲进去" % cabinet if state.phase != "quiet" else "靠近保管卡取证，或到%s的铁柜躲藏" % cabinet,1.9)

func read_memo() -> void:
	if state.phase != "quiet" or player.hidden or not state.near_spot or not state.aimed:
		return
	note_id = state.room
	data.recover(note_id)
	open_book(3)

func open_book(index: int) -> void:
	if screen != "book":
		book_origin = screen
	page = clampi(index,0,3)
	if page == 3 and note_id < 0:
		_pick_memo()
	_screen("book")
	sound.cue("paper")

func _pick_memo() -> void:
	note_id = -1
	for i in FieldData.MEMOS.size():
		if data.records.notes & (1<<i):
			note_id = i
			break

func flip_to(index: int) -> void:
	if page == index:
		return
	page = index
	if page == 3 and note_id < 0:
		_pick_memo()
	ui.show_screen(screen)
	sound.cue("paper")

func submit() -> void:
	if screen != "submit":
		return
	var concluded := rules.submit(choice)
	if not concluded.is_empty():
		_finish(concluded)
	else:
		_screen("field")
		notice("请在入口确认两条证据和异常类型")

func _finish(concluded: Dictionary) -> void:
	if _result_saved:
		return
	_result_saved = true
	result = concluded.duplicate(true)
	data.record_result(result,case_seed)
	sound.finish("dead" if result.dead else ("correct" if result.correct else "wrong"))
	_screen("lost" if result.dead else "result")

func back() -> void:
	match screen:
		"title":
			_screen("quit")
		"field":
			_screen("pause")
		"pause","submit":
			_screen("field")
		"book":
			_screen(book_origin)
		"settings":
			data.save_local()
			_screen(options_origin)
		"abandon":
			_screen("pause")
		"result":
			go_title()
		"quit":
			_screen("title")
		_:
			return
	sound.cue("paper" if screen == "field" else "click")

func change_option(key: String, step: int) -> void:
	if not data.options.has(key):
		return
	var before: Variant = data.options[key]
	match typeof(before):
		TYPE_BOOL:
			data.options[key] = not before
		TYPE_INT:
			data.options[key] = posmod(int(before)+step,3)
		TYPE_FLOAT:
			data.options[key] = clampf(before+0.05*step,0.0,1.0)
	apply_settings()
	data.save_local()
	sound.cue("click")

func adjust(key: String, fraction: float, save: bool) -> void:
	if not data.options.has(key) or not data.options[key] is float:
		return
	data.options[key] = clampf(fraction,0.0,1.0)
	if key == "volume":
		sound.set_volume(data.options.volume)
	elif _graphics and key in ["brightness","fov"]:
		camera_view.settings(data.options)
	if save:
		data.save_local()
		sound.cue("click")

func command(action: String, step := 1) -> void:
	var pair := action.split(":",false,1)
	if pair.is_empty():
		return
	var arg := pair[1] if pair.size() > 1 else ""
	var id := arg.to_int()
	match pair[0]:
		"start":
			start_case()
		"site":
			change_site()
		"retry":
			start_case(case_seed)
		"settings":
			options_origin = screen
			_screen("settings")
			sound.cue("click")
		"change","slider":
			change_option(arg,step)
		"difficulty":
			change_option("difficulty",id)
		"book":
			open_book(id)
		"page":
			flip_to(id)
		"choose":
			if book_origin != "title" and id >= 0 and id < Investigation.ENTITIES.size():
				choice = id
				sound.cue("confirm")
		"memo":
			if id >= 0 and id < 6 and data.records.notes & (1<<id):
				note_id = id
				sound.cue("paper")
		"report":
			if choice >= 0 and state.get("can_submit",false):
				_screen("submit")
				sound.cue("paper")
		"submit":
			submit()
		"abandon","quit":
			_screen(pair[0])
			sound.cue("click")
		"title":
			go_title()
		"leave":
			if not testing:
				_exit_game()
		"back":
			back()
