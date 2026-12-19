extends SceneTree
## A continuous run of a known case. All travel uses the player's movement
## controller, all readings, sounds, chase timing and scores are the real ones.
## Use Godot --write-movie <file.avi> --fixed-fps 30 --script res://tests/walkthrough.gd
## or --headless to replay the same route as a simulation regression.
const Main := preload("res://scripts/main.gd")
const FPS := 30.0
const DT := 1.0/FPS
var game := Main.new()
var frame := 0
var issues := 0
var visual := true
var hold_frames := 0

func _initialize() -> void:
	call_deferred("_run")

func _mark(shot: String) -> void:
	print("%s   %.2f   %s   %s   %s" % [shot,frame/FPS,game.screen,game.player.pos,game.rules.phase])

func _expect(ok: bool, message: String) -> void:
	if not ok:
		issues += 1
		push_error("%s at %.2f s, %s in %s" % [message,frame/FPS,game.player.pos,game.screen])

func _key(code: Key) -> void:
	var event := InputEventKey.new()
	event.physical_keycode = code
	event.pressed = true
	game._input(event)

func _frame(actions := {}) -> void:
	if game.screen=="field":
		game.simulate(DT,actions)
		game.ui.refresh(DT)
	else:
		game._process(DT)
	frame += 1
	if visual or frame%30==0:
		await process_frame

func _wait(seconds: float, actions := {}) -> void:
	for i in roundi(seconds*FPS):
		await _frame(actions)

func _move(end: Vector2, yaw: float, pitch: float, duration: float) -> void:
	var player = game.player
	var origin: Vector2 = player.pos
	var start_yaw: float = player.yaw
	var start_pitch: float = player.pitch
	# Blend the turn but keep the walk nearly uniform, easing into each stop.
	var length := maxi(roundi(duration*FPS),ceili(origin.distance_to(end)*FPS/2.32))
	for i in length:
		var t := (i+1.0)/length
		var amount := t*t*(3.0-2.0*t)
		var new_yaw := lerp_angle(start_yaw,yaw,amount)
		var new_pitch := lerpf(start_pitch,pitch,amount)
		var gain: float = (0.00047+0.0048*game.data.options.sensitivity)*(0.75 if player.inspecting else 1.0)
		var mouse := Vector2(-angle_difference(player.yaw,new_yaw),player.pitch-new_pitch)/gain
		player.look(mouse,game.data.options)
		if visual:
			game.camera_view.gear.drift(mouse)
		var aim := origin.lerp(end,0.72*t + 0.28*amount)
		var forward: Vector2 = player.direction()
		var desired: Vector2 = (aim-player.pos)/(DT*2.72)
		var axis := Vector2(desired.dot(Vector2(-forward.y,forward.x)),-desired.dot(forward))
		await _frame({"axis":axis})
	_expect(player.pos.distance_to(end)<0.025,"Unable to reach "+str(end))

func _turn(yaw: float, pitch: float, seconds: float) -> void:
	await _move(game.player.pos,yaw,pitch,seconds)

func _approach(side: float) -> void:
	# The two lecterns are on opposite walls. Follow the short aisle between
	# the front row and the desk without ever passing through furniture.
	var z := 8.0-side*2.53
	var gap := 8.0-side*1.835
	var toward := -side*PI*0.5
	var front := 0.0 if side>0 else PI
	_mark("number")
	await _turn(toward,0.53,0.97)
	await _wait(1.17)
	await _turn(toward,0.018,0.54)
	await _move(Vector2(side*4.14,z),toward,-0.11,2.10)
	await _move(Vector2(side*4.19,gap),toward+0.52,-0.24,0.48)
	await _move(Vector2(side*5.54,gap),front,-0.29,0.85)
	await _move(Vector2(side*5.54,8.0-side*1.24),front,-0.348,0.41)
	_expect(game.state.can_scan,"Cannot scan the card")
	_mark("desk")

func _run() -> void:
	visual = DisplayServer.get_name()!="headless"
	game.testing = true
	game.data.options.volume = 0.76 if visual else 0.0
	game.data.options.sway = 0.50
	game.data.options.quality = 2 if visual else 0
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false)
	game.sound._rng.seed = 44123
	_mark("begin")
	await _wait(3.1)
	game.start_case(130004)
	await _wait(0.84)
	_mark("teaching wing")
	await _move(Vector2(0.02,10.53),0.02,-0.016,0.71)
	await _approach(-1)
	# Look up at the discrepancy on the board, then lower the beam to
	# the signed inventory slip without covering it with the meter.
	await _turn(PI-0.405,0.098,0.81)
	await _wait(0.97)
	_key(KEY_F8)
	await _move(Vector2(-5.73,9.52),PI-0.418,-0.556,0.83)
	_mark("attendance")
	await _wait(1.82,{"inspect":true})
	_key(KEY_F8)
	_key(KEY_R)
	_expect(game.screen=="book" and game.page==3,"Missing entry")
	await _wait(2.90)
	_key(KEY_ESCAPE)
	await _move(Vector2(-5.54,9.24),PI-0.25,-0.433,0.56)
	await _wait(1.68,{"scan":true})
	_expect(game.state.inspected==1,"First room should have been ruled out")
	await _wait(0.57)
	await _move(Vector2(-5.54,9.835),-2.65,-0.186,0.51)
	await _move(Vector2(-4.04,9.835),-PI/2,-0.087,0.80)
	await _move(Vector2(-3.94,10.53),-1.46,-0.031,0.45)
	await _move(Vector2(-1.01,10.53),-PI/2,-0.023,1.49)
	await _move(Vector2(0.05,10.53),0.012,-0.055,0.93)
	_mark("hall")
	await _move(Vector2(0.05,5.47),-0.015,-0.024,2.67)
	await _approach(1)
	_key(KEY_2)
	await _wait(0.71)
	await _wait(1.89,{"scan":true,"inspect":true})
	_expect(1 in game.rules.evidence,"Temperature")
	_mark("temperature")
	await _wait(0.74,{"inspect":true})
	_key(KEY_4)
	await _turn(-0.38,-0.477,0.70)
	await _wait(0.48)
	await _wait(1.60,{"scan":true})
	_expect(3 in game.rules.evidence,"Fluorescence")
	_mark("fluorescence")
	await _wait(0.47)
	_key(KEY_J)
	await _wait(1.7)
	_key(KEY_5)
	await _wait(1.10)
	_key(KEY_ESCAPE)
	await _turn(0.09,0.09,0.75)
	_mark("alarm")
	await _wait(0.78)
	await _move(Vector2(5.54,6.165),0.51,0.024,0.44)
	await _move(Vector2(3.91,6.165),PI/2,-0.045,0.75)
	await _move(Vector2(2.27,6.165),PI/2+0.32,-0.047,0.78)
	await _turn(PI,-0.038,0.56)
	await _move(Vector2(2.27,9.86),PI,-0.041,1.77)
	_expect(game.player.locker_near()==1,"Back row cabinet")
	await _wait(0.28)
	_key(KEY_F)
	await _turn(1.33,-0.064,0.82)
	_mark("behind the last bench")
	for i in 220:
		if game.rules.phase=="hunt" and (game.state.ghost_distance<3.18 or game.state.phase_left<10.9):
			break
		await _frame()
	_key(KEY_E)
	_expect(game.player.hidden,"In cabinet")
	_mark("locker")
	var delay := 0
	for i in 490:
		if game.rules.phase=="quiet" or game.screen!="field":
			break
		var danger: bool = game.state.hold_needed
		if danger:
			delay += 1
		if danger and delay>6:
			hold_frames += 1
		await _frame({"hold":danger and delay>6})
	_expect(hold_frames>0 and game.screen=="field" and game.rules.phase=="quiet","Survive")
	_mark("quiet")
	await _wait(0.64)
	_key(KEY_E)
	_key(KEY_1)
	_key(KEY_F)
	await _move(Vector2(2.27,9.44),PI/2,0.00,0.38)
	await _move(Vector2(0.07,9.44),PI/2,0.016,1.12)
	await _turn(PI,0.065,0.9)
	await _move(Vector2(0.0,10.43),PI,0.108,0.77)
	await _wait(0.45)
	_expect(game.state.can_submit,"Exit")
	_key(KEY_E)
	_mark("report")
	await _wait(1.67)
	_key(KEY_E)
	_expect(game.screen=="result" and game.result.get("correct",false),"Submit report")
	_mark("conclusion")
	await _wait(2.83)
	game.sound.shutdown()
	for i in 14:
		await process_frame
	game.free()
	print("Walkthrough: %d frames, %d breath-hold frames, %d errors" % [frame,hold_frames,issues])
	quit(1 if issues else 0)
