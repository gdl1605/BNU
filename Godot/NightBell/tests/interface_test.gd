extends SceneTree
## Run in a real window using --position 3250,180 --audio-driver Dummy
## --script res://tests/interface_test.gd. All input stays inside this process.
const Main := preload("res://scripts/main.gd")
const GRID := Vector2(1600,900)
var game := Main.new()
var checks := 0
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, message: String) -> bool:
	checks += 1
	if not ok:
		failures += 1
		push_error("%s: %s at %s (%s)" % [game.screen,message,root.size,game.ui.current.pointer])
	return ok


func _draw_frame() -> void:
	game.ui.refresh(0.035)
	await process_frame
	await RenderingServer.frame_post_draw


func _check_targets(canvas) -> void:
	# Even a narrow overlap in the title menu can start a case when the
	# player meant to lower the difficulty. Verify the real painted targets.
	var bounds := Rect2(-canvas.offset,canvas.size)
	var targets: Array = canvas.actions
	for i in targets.size():
		var item: Dictionary = targets[i]
		if not bounds.encloses(item.rect):
			_check(false,"off-screen action "+item.name)
			return
		for j in i:
			if item.rect.intersects(targets[j].rect):
				_check(false,"overlapping actions %s and %s" % [targets[j].name,item.name])
				return
	_check(not targets.is_empty(),"missing controls")


func _expect(screen: String) -> bool:
	await _draw_frame()
	if not _check(game.screen == screen, "expected "+screen):
		return false
	var ui = game.ui
	var active = ui.hud if screen=="field" else (ui.book if screen=="book" else ui.menu)
	_check(ui.current == active, "active canvas")
	_check(not game.data.persist, "testing must never enable saves")
	if active != ui.hud:
		_check_targets(active)
	if screen in ["pause","book","settings","submit","abandon"] and game._live:
		var elapsed := game.rules.elapsed
		game._process(0.05)
		_check(game.rules.elapsed==elapsed,screen+" freezes the case clock")
	return true


func _key(code: Key, shift := false, alt := false, echo := false) -> void:
	var key := InputEventKey.new()
	key.physical_keycode = code
	key.pressed = true
	key.echo = echo
	key.shift_pressed = shift
	key.alt_pressed = alt
	game._input(key)
	key.pressed = false
	game._input(key)


func _pixels(point: Vector2) -> Vector2:
	# The layout is centred in a 1600 x 900 design grid. Derive physical
	# coordinates independently of Ink.offset, not from the hit-test rectangles.
	var window := Vector2(root.size)
	var scale := minf(window.x/GRID.x,window.y/GRID.y)
	return ((window-GRID*scale)*0.5 + point*scale).round()


func _send_mouse(point: Vector2, ev: InputEventMouse) -> void:
	ev.position = _pixels(point)
	ev.global_position = ev.position
	# Push through the actual viewport transform and the game's _input handler.
	# Do not inject OS input or alter global physical mouse/key state.
	game.set_process_input(true)
	root.push_input(ev,false)
	game.set_process_input(false)


func _move(point: Vector2, motion := Vector2.ZERO) -> void:
	var event := InputEventMouseMotion.new()
	event.relative = motion
	event.screen_relative = motion
	_send_mouse(point,event)


func _mouse(point: Vector2, button: MouseButton, down: bool) -> void:
	var ev := InputEventMouseButton.new()
	ev.button_index = button
	ev.pressed = down
	_send_mouse(point,ev)


func _click(point: Vector2, button := MOUSE_BUTTON_LEFT) -> void:
	_mouse(point,button,true)
	_mouse(point,button,false)


func _resize(pixels: Vector2i) -> void:
	root.size = pixels
	for i in 3:
		await _draw_frame()
	_check(root.size == pixels,"window size")
	var scale := minf(pixels.x/GRID.x,pixels.y/GRID.y)
	var expected_offset := ((Vector2(pixels)/scale-GRID)*0.5).round()
	_check(game.ui.current.offset.is_equal_approx(expected_offset),"content offset %s expected %s" % [game.ui.current.offset,expected_offset])
	print("Window ",root.size," grid ",game.ui.current.size," offset ",game.ui.current.offset)


func _window_controls() -> void:
	var old: int = game.data.options.difficulty
	_click(Vector2(361,428))
	_check(game.data.options.difficulty==posmod(old-1,3),"decrease difficulty")
	_click(Vector2(532,428))
	_check(game.data.options.difficulty==old,"restore difficulty")
	_click(Vector2(211,656))
	if not await _expect("settings"):
		return
	old = game.data.options.quality
	_click(Vector2(1186,334))
	_check(game.data.options.quality==posmod(old-1,3),"quality left arrow")
	_click(Vector2(1315,334))
	_check(game.data.options.quality==old,"quality right arrow")
	_click(Vector2(1044,334),MOUSE_BUTTON_WHEEL_DOWN)
	_check(game.data.options.quality==posmod(old-1,3),"wheel down quality")
	_click(Vector2(1044,334),MOUSE_BUTTON_WHEEL_UP)
	_check(game.data.options.quality==old,"wheel up quality")
	_key(KEY_A)
	_key(KEY_A)
	_check(game.data.options.quality==posmod(old-2,3),"keyboard quality wraps on decrement")
	_key(KEY_D)
	_key(KEY_D)
	_check(game.data.options.quality==old,"keyboard quality wraps on increment")
	var sensitivity: float = game.data.options.sensitivity
	_mouse(Vector2(577,407),MOUSE_BUTTON_LEFT,true)
	_check(absf(game.data.options.sensitivity-0.5)<0.008,"press in slider centre")
	_move(Vector2(760,432),Vector2(183,25))
	_check(game.data.options.sensitivity==1.0,"drag beyond slider maximum")
	_mouse(Vector2(397,407),MOUSE_BUTTON_LEFT,false)
	_check(game.data.options.sensitivity==0.0 and game.ui.menu.drag=="","release outside slider")
	_click(Vector2(462+231*sensitivity,407))
	_check(absf(game.data.options.sensitivity-sensitivity)<0.008,"restore slider")
	var sliders := ["brightness","sway","fov"]
	for i in sliders.size():
		var key: String = sliders[i]
		var before: float = game.data.options[key]
		_move(Vector2(542,480+73*i))
		_key(KEY_RIGHT)
		_check(is_equal_approx(game.data.options[key],before+0.05),key+" keyboard increase")
		_key(KEY_LEFT)
		_check(is_equal_approx(game.data.options[key],before),key+" keyboard decrease")
	var switches := ["fullscreen","guide","flashes","invert_y"]
	for i in switches.size():
		var key: String = switches[i]
		var y := 407 + 73*i
		var before: bool = game.data.options[key]
		_click(Vector2(1186,y))
		_check(game.data.options[key]!=before,key+" left switch")
		_click(Vector2(1315,y))
		_check(game.data.options[key]==before,key+" right switch")
	_click(Vector2(1266,771))
	await _expect("title")
	_click(Vector2(229,542))
	if not await _expect("book"):
		return
	_check(game.page==2 and game.book_origin=="title","manual from title")
	for page in [3,0,1,2]:
		_click(Vector2(258+169*page,79))
		await _draw_frame()
		_check(game.page==page,"click page %d" % page)
		if page==0:
			_click(Vector2(1038,253))
			_key(KEY_2)
			_check(game.choice==-1,"title journal is read only")
	_click(Vector2(1365,71))
	await _expect("title")


func _title_keys() -> void:
	_click(Vector2(207,713))
	await _expect("quit")
	_click(Vector2(667,551))
	await _expect("title")
	_key(KEY_ESCAPE)
	await _expect("quit")
	_key(KEY_ENTER)
	await _expect("title")
	_check(game.ui.menu.focus_action=="start","default title selection")
	_key(KEY_TAB)
	_check(game.ui.menu.focus_action=="site","Tab moves to site")
	_key(KEY_TAB,true)
	_check(game.ui.menu.focus_action=="start","Shift+Tab restores selection")
	_key(KEY_LEFT)
	_check(game.data.options.difficulty==0,"keyboard selects training mode")
	_key(KEY_DOWN)
	_key(KEY_RIGHT)
	await _expect("title")
	_check(not game.annex and game.camera_view.bell.visible,"keyboard selects courtyard")
	_key(KEY_M)
	await _expect("title")
	_check(game.annex and not game.camera_view.bell.visible,"M returns to lecture hall")
	_click(Vector2(451,485))
	await _expect("title")
	_check(not game.annex and game.data.options.site==1,"click site name")
	_key(KEY_F11)
	_check(game.data.options.fullscreen and root.mode==Window.MODE_WINDOWED,"test F11 leaves window untouched")
	_key(KEY_ENTER,false,true)
	_check(not game.data.options.fullscreen and game.screen=="title","Alt+Enter restores display flag")


func _field_controls() -> void:
	_click(Vector2(225,428))
	if not await _expect("field"):
		return
	_check(game.player.pos==game.campus.spawn and game.campus.visible,"start at selected map spawn")
	_click(Vector2(800,450),MOUSE_BUTTON_WHEEL_UP)
	_check(game.player.tool==3,"wheel up wraps from meter to UV")
	_click(Vector2(800,450),MOUSE_BUTTON_WHEEL_DOWN)
	_check(game.player.tool==0,"wheel down wraps from UV to meter")
	var initial := Vector2(game.player.yaw,game.player.pitch)
	_move(Vector2(799,452),Vector2(13,10))
	_check(game.player.yaw<initial.x and game.player.pitch<initial.y,"mouse look")
	_key(KEY_F,false,false,true)
	_check(game.player.flashlight,"ignore repeated key events")
	_key(KEY_F)
	_check(not game.player.flashlight,"toggle flashlight")
	_key(KEY_F8)
	await _draw_frame()
	_check(not game.ui.hud.visible,"F8 hides HUD")
	_key(KEY_F8)
	await _draw_frame()
	_check(game.ui.hud.visible,"F8 shows HUD")
	game.simulate(0.06,{})
	var paused_at := game.rules.elapsed
	_key(KEY_ESCAPE)
	await _expect("pause")
	var camera := Vector2(game.player.yaw,game.player.pitch)
	_move(Vector2(288,477),Vector2(55,17))
	_check(camera==Vector2(game.player.yaw,game.player.pitch),"paused motion does not turn camera")
	_click(Vector2(288,477))
	await _expect("book")
	_check(game.page==2 and game.book_origin=="pause","pause -> guide")
	_key(KEY_E)
	_check(game.page==3,"E turns page")
	_key(KEY_E)
	_check(game.page==0,"E wraps")
	_key(KEY_Q)
	_check(game.page==3,"Q wraps backwards")
	_click(Vector2(127,127),MOUSE_BUTTON_RIGHT)
	await _expect("pause")
	_click(Vector2(288,545))
	await _expect("settings")
	_click(Vector2(1251,626))
	_check(game.data.options.invert_y,"invert Y")
	_key(KEY_ESCAPE)
	await _expect("pause")
	_click(Vector2(322,613))
	await _expect("abandon")
	_key(KEY_ESCAPE)
	await _expect("pause")
	game.simulate(9.0,{})
	_check(game.rules.elapsed==paused_at,"journal, settings and dialogs freeze case clock")
	_click(Vector2(257,409))
	await _expect("field")
	_move(Vector2(802,451),Vector2(0,10))
	_check(game.player.pitch>camera.y,"inverted mouse look after resume")
	_key(KEY_H)
	await _expect("book")
	_key(KEY_M)
	_check(game.page==1,"M opens map")
	_key(KEY_F1)
	_check(game.page==2,"F1 opens guide")
	_key(KEY_H)
	await _expect("field")
	_key(KEY_TAB)
	await _expect("book")
	_check(game.page==0,"Tab opens evidence")
	_key(KEY_TAB)
	await _expect("field")
	_key(KEY_ESCAPE)
	await _expect("pause")
	_click(Vector2(317,613))
	await _expect("abandon")
	_click(Vector2(943,550))
	await _expect("title")
	_check(game.data.records.cases==0 and game.choice==-1,"abandon does not submit")


func _report_and_retry() -> void:
	_click(Vector2(358,485))
	await _expect("title")
	_check(game.annex,"return to lecture hall")
	_click(Vector2(225,428))
	if not await _expect("field"):
		return
	# game_test.gd covers walking and deduction. Here move directly to the
	# relevant desk to exercise the real memo and submission hit targets.
	var original_seed := game.case_seed
	var room: Dictionary = game.campus.rooms[game.rules.haunted]
	game.player.pos = room.spot.move_toward(room.center,1.32)
	var dir := game.player.pos.direction_to(room.spot)
	game.player.yaw = atan2(-dir.x,-dir.y)
	game.simulate(0.02,{})
	_key(KEY_R)
	if not await _expect("book"):
		return
	_check(game.page==3 and game.note_id==room.id,"R opens recovered note")
	_key(KEY_ESCAPE)
	await _expect("field")
	for index in game.rules.ENTITIES[game.rules.entity].pair:
		_key([KEY_1,KEY_2,KEY_3,KEY_4][index])
		for i in 55:
			game.simulate(0.055,{"scan":true})
			if game.state.sampled:
				break
		game.simulate(0.02,{})
	if not _check(game.rules.evidence.size()==2,"two real scans"):
		return
	game.player.pos = game.campus.spawn
	game.simulate(0.04,{})
	_key(KEY_E)
	if not await _expect("book"):
		return
	_check(game.choice==-1 and game.page==0,"exit asks for diagnosis")
	_click(Vector2(457,677))
	_check(game.screen=="book","report disabled before choosing")
	_click(Vector2(1125,257+game.rules.entity*79))
	await _draw_frame()
	_check(game.choice==game.rules.entity,"click diagnosis")
	_click(Vector2(457,677))
	if not await _expect("submit"):
		return
	_click(Vector2(633,553))
	await _expect("field")
	_check(game.choice==game.rules.entity and game.data.records.cases==0,"cancel report keeps diagnosis")
	_key(KEY_E)
	await _expect("submit")
	_click(Vector2(958,553))
	if not await _expect("result"):
		return
	_check(game.result.correct and game.data.records.solved==1,"confirm report once")
	_click(Vector2(793,781))
	await _expect("field")
	_check(game.case_seed==original_seed and game.rules.evidence.is_empty() and game.choice==-1,"retry clears the same case")
	_key(KEY_ESCAPE)
	await _expect("pause")
	_click(Vector2(304,613))
	await _expect("abandon")
	_click(Vector2(926,555))
	await _expect("title")
	_click(Vector2(238,601))
	await _expect("book")
	var locked: int = (room.id+1)%6
	_click(Vector2(434,257+58*locked))
	_key([KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6][locked])
	_check(game.note_id==room.id,"locked note ignores clicks and number keys")
	_click(Vector2(434,257+58*room.id))
	_check(game.page==3 and game.note_id==room.id and game.data.count_notes()==1,"recovered note kept across retry")
	_key(KEY_ESCAPE)
	await _expect("title")


func _run() -> void:
	if DisplayServer.get_name() == "headless":
		push_error("A rendering window is required for interaction tests.")
		game.free()
		quit(1)
		return
	game.testing = true
	game.data.options.volume = 0.0
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false)
	await _expect("title")
	for size in [Vector2i(1280,720),Vector2i(960,720),Vector2i(1440,540)]:
		await _resize(size)
		await _window_controls()
	await _title_keys()
	await _field_controls()
	await _resize(Vector2i(960,720))
	await _report_and_retry()
	game.sound.shutdown()
	await process_frame
	await create_timer(0.25).timeout
	game.free()
	print("Interface: %d checks, %d failures." % [checks,failures])
	quit(1 if failures else 0)
