extends SceneTree
## Exercise the actual screen controller, input dispatch, walking, case and mixer.
## Only the meter and paper journal decide where to investigate and what to file.
const Main := preload("res://scripts/main.gd")
const Rules := preload("res://scripts/investigation.gd")
var game := Main.new()
var failures := 0
var checks := 0
var solved := 0
var found := {}
var case_list := {}
var highest := 0.0
var lowest := INF
var held := 0
var label := ""

func _initialize() -> void:
	call_deferred("_run")

func check(ok: bool, text: String) -> bool:
	checks+=1
	if not ok:
		failures+=1
		if failures<=12:
			push_error("%s %s in %s @ %s" % [label,text,game.screen,game.player.pos])
	return ok

func press(code: Key) -> void:
	var event := InputEventKey.new()
	event.pressed = true
	event.physical_keycode = code
	game._input(event)

func look_at_point(p: Vector2) -> void:
	var dir := game.player.pos.direction_to(p)
	game.player.yaw = atan2(-dir.x,-dir.y)

func walk(p: Vector2) -> bool:
	for i in 250:
		var old := game.player.pos
		var distance := p.distance_to(old)
		if distance<0.0009:
			return true
		look_at_point(p)
		game.simulate(minf(0.09,distance/2.72),{"axis":Vector2.UP})
		if game.player.pos.distance_to(old)<0.00001:
			break
	return check(false,"Unable to walk to "+str(p))

func point(room: Dictionary,x: float,z: float) -> Vector2:
	return room.center+Vector2(x,z).rotated(-room.hide_yaw)

func find_by_meter() -> Dictionary:
	var best := 0.0
	var room := {}
	# Compare each front door from the centre of the hallway, in walking order.
	for i in [0,1,2,3,4,5]:
		var r: Dictionary = game.campus.rooms[i]
		if not walk(Vector2(0,r.door.y)):
			return {}
		look_at_point(r.door)
		game.simulate(0.15,{})
		var reading: float = game.state.reading.to_float()
		if reading>best:
			best=reading
			room=r
	return room

func report_code() -> int:
	for i in Rules.ENTITIES.size():
		var pair: Array = Rules.ENTITIES[i].pair
		if pair[0] in game.rules.evidence and pair[1] in game.rules.evidence:
			return i
	return -1

func run_case(seed_id: int, level: int) -> void:
	label="case %d / %d" % [seed_id,level]
	game.data.options.difficulty=level
	game.start_case(seed_id)
	if not check(game.screen=="field" and game.choice<0,"Clean start"):
		return
	var room := find_by_meter()
	if room.is_empty():
		return
	if not walk(Vector2(0,room.door.y)) or not walk(point(room,-2.53,1.46)):
		return
	look_at_point(room.spot)
	game.player.pitch = game.player.LOOK_LIMIT
	game.simulate(0.035,{"scan":true})
	check(game.state.near_spot and not game.state.aimed and not game.state.can_scan,"Ceiling is outside the search cone")
	press(KEY_R)
	check(game.screen=="field" and game.state.progress==0.0,"Cannot pick up a note while looking away")
	game.player.pitch = -0.32
	game.simulate(0.04,{})
	if not check(game.state.can_scan,"Lectern from the short side"):
		return
	press(KEY_R)
	if not check(game.screen=="book" and game.page==3,"Read note"):
		return
	var at := game.rules.elapsed
	game.simulate(12.0,{})
	check(game.rules.elapsed == at,"Paused clocks in notebook")
	press(KEY_ESCAPE)
	for i in 4:
		press([KEY_1,KEY_2,KEY_3,KEY_4][i])
		check(game.player.tool==i,"Equipment swap")
		for j in 40:
			game.simulate(0.089,{"scan":true})
			if game.state.sampled:
				break
		game.simulate(0.045,{})
		if game.rules.evidence.size()==2:
			break
	if not check(game.rules.evidence.size()==2,"Missing evidence, chosen room "+room.number):
		return
	press(KEY_J)
	var diagnosis := report_code()
	if not check(diagnosis>=0 and game.screen=="book" and game.page==0,"Journal"):
		return
	press([KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6][diagnosis])
	check(game.choice==diagnosis,"Store hypothesis")
	press(KEY_M)
	check(game.screen=="book" and game.page==1,"Floor plan")
	press(KEY_ESCAPE)
	# Go around the bench ends to the cabinet by the other door.
	if not walk(point(room,-2.53,3.30)) or not walk(point(room,1.89,3.30)):
		return
	if level>0:
		press(KEY_E)
		if not check(game.player.hidden and not game.player.flashlight,"Enter locker"):
			return
		var breathed := false
		for i in 400:
			var close: bool = game.state.hold_needed
			game.simulate(0.076,{"hold":close})
			if game.state.holding_breath:
				breathed = true
			if game.rules.hunts>0 and game.rules.phase=="quiet":
				break
			if game.screen != "field":
				break
		held += int(breathed)
		if not check(game.rules.phase=="quiet" and game.rules.hunts==1,"Survive hunt"):
			return
		press(KEY_E)
		check(not game.player.hidden and game.player.flashlight,"Leave locker")
		check(game.player.pos.distance_to(point(room,1.89,3.30))<0.01,"Return to the same side of the cabinet")
	if not walk(point(room,1.44,3.30)) or not walk(Vector2(0,room.rear.y)):
		return
	if not walk(Vector2(0,10.81)):
		return
	press(KEY_E)
	if not check(game.screen=="submit","Open report"):
		return
	press(KEY_E)
	if not check(game.screen=="result" and game.result.correct and game.result.haunted==room.id,"Correct report"):
		return
	highest=maxf(highest,game.result.elapsed)
	lowest=minf(lowest,game.result.elapsed)
	found[room.number]=true
	solved+=1

func _run() -> void:
	game.testing=true
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false)
	game.sound.set_volume(0.0)
	game.data.options.volume=0.0
	check(game.annex and game.campus.rooms.size()==6,"Default site")
	press(KEY_M)
	check(not game.annex and game.campus.spawn==Vector2(-0.7,10.5),"Switch courtyard")
	game.command("start")
	press(KEY_F)
	check(not game.player.flashlight,"Lamp switch")
	press(KEY_ESCAPE)
	check(game.screen=="pause","Pause")
	game.command("settings")
	game.command("change:guide")
	check(not game.data.options.guide,"Toggle hints")
	press(KEY_ESCAPE)
	check(game.screen=="pause","Settings return")
	game.command("abandon")
	game.command("title")
	game.command("site")
	check(game.annex,"Switch back to teaching wing")
	var rng_case := Rules.new()
	for seed_id in range(120300,122300):
		rng_case.setup(game.campus,seed_id,1)
		var k := rng_case.haunted*6+rng_case.entity
		if not case_list.has(k):
			case_list[k]=seed_id
		if case_list.size()==36:
			break
	check(case_list.size()==36,"Coverage")
	for d in 3:
		for seed_number in case_list.values():
			if solved%12 == 0:
				print("At ",solved," completed cases (",Time.get_ticks_msec()," ms)")
			await process_frame
			run_case(seed_number,d)
			if failures>12:
				break
		if failures>12:
			break
	check(game.data.records.cases==solved and game.data.records.solved==solved,"One record per result")
	check(game.data.count_notes()==6 and game.data.records.identified==63,"Complete archive")
	check(solved==108 and found.size()==6,"Cases complete")
	if game.screen=="result":
		var saved := game.case_seed
		game.command("retry")
		check(saved==game.case_seed and game.rules.elapsed==0,"Reopen same case")
		for i in 1200:
			game.simulate(0.08,{})
			if game.screen=="lost":
				break
		check(game.screen=="lost","Caught in open hall")
		for i in 15:
			game._process(0.1)
		check(game.screen=="result" and game.result.dead,"Loss summary")
		game.command("start")
		check(game.case_seed!=saved and game.choice==-1,"Fresh case")
	game.sound.shutdown()
	await create_timer(0.15).timeout
	print("Integrated school: %d failures / %d checks, %d blind cases, %d timed breath holds, %.1f–%.1f s" % [failures,checks,solved,held,lowest,highest])
	game.free()
	quit(1 if failures else 0)
