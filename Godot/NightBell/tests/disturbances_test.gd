extends SceneTree
## --headless --audio-driver Dummy --script res://tests/disturbances_test.gd
## Exercise the quiet-stage cue director independently of the renderer, AI and save.
const Disturbances := preload("res://scripts/disturbances.gd")
const Campus := preload("res://scripts/campus.gd")
const Annex := preload("res://scripts/annex.gd")
const Mixer := preload("res://scripts/sound.gd")
var checks := 0
var failed := 0
var mixer := Mixer.new()
var capture := AudioEffectCapture.new()
var opts := {"quality":1,"flashes":true}
var peak := 0.0

func _initialize() -> void:
	call_deferred("_run")

func _check(ok: bool, title: String) -> void:
	checks += 1
	if not ok:
		push_error(title)
		failed += 1

func _run() -> void:
	if DisplayServer.get_name()!="headless":
		print("This test expects --headless --audio-driver Dummy.")
		quit(2)
		return
	var camera := Camera3D.new()
	root.add_child(camera)
	camera.current = true
	var buses := AudioServer.bus_count
	root.add_child(mixer)
	mixer.start()
	mixer.begin_case()
	mixer.set_volume(0.0)
	for level in [Campus.new(), Annex.new()]:
		root.add_child(level)
		level.build()
		_coverage(level)
		level.free()
	await _acoustics(camera)
	mixer.shutdown()
	await create_timer(0.16).timeout
	mixer.free()
	_check(AudioServer.bus_count == buses, "Private mixer buses must be released")
	print("disturbances: %d checks, %d failed, spatial cue peak %.3f" % [checks,failed,peak])
	quit(1 if failed else 0)

func _coverage(level) -> void:
	var fx := Disturbances.new()
	root.add_child(fx)
	fx.build(level,mixer)
	var before := fx.get_child_count()
	fx.build(level,mixer)
	_check(before == fx.get_child_count(),"Repeated build created duplicate decals")
	for room in level.rooms:
		var item := "%s / %s" % [room.name,room.number]
		for key in [0,1,2]:
			var number: int = room.id*1317+key
			fx.begin(number,room.id,room.id)
			_check(fx.visible and not fx._wall.visible and not fx._writing.visible,"Reset "+item)
			var st := {"room":-1,"pos":level.spawn,"phase":"quiet","events":[],"hidden":false,"source_found":false,
				"forward":Vector2(-sin(level.spawn_yaw),-cos(level.spawn_yaw))}
			for i in 34:
				fx.update(0.10,st,opts)
			_check(fx._count>0 and fx._count<=6,"Missing room path "+item)
			_check(fx._writing_count==0,"A window message behind the player fired at spawn "+item)
			var last: Vector2 = level.spawn
			for i in fx._count:
				var at: Vector3 = fx._pools[i].position
				var p := Vector2(at.x,at.z)
				for solid in level._solids:
					_check(not solid.has_point(p),"Water must stay off the solids %s %s" % [p,item])
				if i>0:
					_check(last.distance_to(p)<1.34,"Water skipped a corner "+item)
				last = p
			var age := fx._water_age
			fx.update(0.0,st,opts)
			_check(fx._water_age==age,"Freezing a journal tick "+item)
			st.pos = room.center
			st.room = room.id
			st.forward = st.pos.direction_to(Vector2(fx._writing.position.x,fx._writing.position.z))
			for i in 32:
				fx.update(0.1,st,opts)
			_check(fx._writing.visible and fx._writing.mesh == fx._messages[key],"Writing variation "+item)
			_check(fx._wall.visible and fx._wetness>0.4,"Ink did not rise "+item)
			_check(not fx._chalk.visible,"Blackboard before sampling "+item)
			st.source_found = true
			for i in 26:
				fx.update(0.1,st,opts)
			var has_board: bool = room.get("layout",room.id)==0
			_check(fx._chalk.visible==has_board,"Wrong blackboard "+item)
			if has_board:
				var answer: Mesh = fx._answers[key] if room.id==2 else fx._lessons[room.id]
				_check(fx._chalk.mesh==answer,"Unrelated chalk cue "+item)
				var bounds := answer.get_aabb()
				var center: Vector2 = fx.SLATE_CENTERS[room.id]
				var extent := Vector2(bounds.size.x*1536.0/5.18,bounds.size.y*576.0/1.86)
				_check(center.x+extent.x*0.5 < 1520.0 and center.x-extent.x*0.5>10.0 and center.y+extent.y*0.5<568.0,"Chalk left the slate "+item)
			st.phase = "warning"
			for i in 25:
				fx.update(0.1,st,opts)
			_check(not fx._wall.visible and not fx._writing.visible and not fx._spray.visible,"Alarm cleanup "+item)
			st.phase = "hunt"
			st.events = ["knock"]
			for i in 142:
				fx.update(0.1,st,opts)
			_check(not fx._chalk.visible and not fx._writing.visible and fx._count==0,"Cues during pursuit "+item)
			st.phase = "quiet"
			st.hidden = true
			fx.update(0.1,st,opts)
			_check(fx._count==0 and not fx._writing.visible,"Locker should suppress cues "+item)
			st.hidden = false
			st.pos = level.spawn
			st.room = -1
			for i in 12:
				fx.update(0.1,st,{"quality":0,"flashes":false})
			_check(fx._count>0 and not fx._spray.visible,"Low preset must preserve the clue, omit the spray "+item)
			fx.reset()
			_check(not fx.visible and not fx._writing.visible,"Return to menu "+item)
	_check(before == fx.get_child_count(),"Rerolls must reuse nodes")
	fx.free()

func _record(duration: float) -> Vector2:
	var target := roundi(AudioServer.get_mix_rate()*duration)
	var limit := Time.get_ticks_msec()+4000
	var n := 0
	var power := Vector2.ZERO
	capture.clear_buffer()
	while n<target and Time.get_ticks_msec()<limit:
		await process_frame
		var available := capture.get_frames_available()
		if available<=0:
			continue
		var frames := capture.get_buffer(available)
		n+=frames.size()
		for pair in frames:
			power += pair*pair
			peak = maxf(peak, maxf(absf(pair.x),absf(pair.y)))
	_check(n>=target,"Audio driver did not deliver the requested buffer")
	power /= float(maxi(n,1))
	return Vector2(sqrt(power.x),sqrt(power.y))

func _acoustics(camera: Camera3D) -> void:
	capture.buffer_length = 1.0
	var tap := AudioServer.get_bus_effect_count(0)
	AudioServer.add_bus_effect(0,capture)
	mixer.set_volume(0.8)
	mixer.set_menu(true)
	mixer.contact("scratch",Vector3(-2,0,-1))
	_check(not mixer._contacts.scratch.playing,"Title must ignore room sound")
	mixer.begin_case()
	mixer.contact("scratch",Vector3(-2,0,-1))
	var left := await _record(0.76)
	print("scratch L ",left)
	_check(left.x>0.003 and left.x>left.y*1.4,"Scratch should come from the window on the left")
	mixer.set_paused(true)
	await _record(0.26)
	var paused := await _record(0.36)
	_check(mixer._contacts.scratch.stream_paused and paused.length()<left.length()*0.15,"Pause room audio")
	mixer.set_paused(false)
	camera.rotation.y = PI
	var right := await _record(0.76)
	print("scratch R ",right)
	_check(right.y>0.003 and right.y>right.x*1.4,"The room sound must follow a turn")
	mixer.begin_case()
	camera.rotation.y = 0
	mixer.contact("backwash",Vector3(1.5,-1.2,-0.9))
	var swell := await _record(1.23)
	print("water ",swell)
	_check(swell.y>0.003 and swell.y>swell.x*1.18,"Reverse drops should pan right")
	mixer.set_volume(0.0)
	await _record(0.12)
	_check((await _record(0.20)).length()<0.00001, "Volume zero must mute room audio")
	_check(peak<0.74, "Spatial cue clipping")
	mixer.begin_case()
	_check(not mixer._contacts.backwash.playing and not mixer._contacts.scratch.playing,"Cues carried into another case")
	AudioServer.remove_bus_effect(0,tap)
