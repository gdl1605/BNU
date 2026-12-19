extends SceneTree
## Start one instance per seat, same port, using tests/coop_test.ps1.
const Game := preload("res://scripts/coop_main.gd")
var g := Game.new()
var s = g.link
var seat := 0
var count := 2
var boot := 0
var stage := 0
var ready_revision := -1
var round_no := 0
var phase_mark := 0
var seen_hunt := false
var seen_warning := false
var checked := false
var result_count := 0
var exiting := false
var visual := false
var saved := {}
var out := ""
var started := 0
var ping_sent := false
var saw_ping := false

func _initialize() -> void:
	call_deferred("_start")

func _snap(key: String) -> void:
	if not visual or saved.has(key): return
	saved[key] = true
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(out+"/coop-"+str(seat)+"-"+key+".png")

func click_menu(action: String) -> void:
	for item in g.ui.menu.actions:
		if item.name==action:
			var ev := InputEventMouseButton.new()
			ev.position = item.rect.get_center()+g.ui.menu.offset
			ev.button_index = MOUSE_BUTTON_LEFT
			ev.pressed = true
			g._input(ev)
			return
	_stop(false,"missing button "+action)

func _start() -> void:
	var args := OS.get_cmdline_user_args()
	seat = int(args[0])
	count = int(args[1])
	out = args[3]
	visual = DisplayServer.get_name()!="headless"
	g.name = "NightBell"
	g.testing = true
	root.add_child(g)
	g.set_process(false)
	for i in 12: await process_frame
	_snap("title")
	await process_frame
	if visual: click_menu("team")
	else: g.command("team")
	for i in 6: await process_frame
	_snap("join")
	await process_frame
	var runfile := out+"/room-"+args[2]+".txt"
	var who := ["夜巡甲","夜巡乙","夜巡丙","夜巡丁"][seat] as String
	g.lobby.who.text = who
	var started_at := Time.get_ticks_msec()
	if seat==0:
		if visual: click_menu("host")
		else: s.create(who)
		while s.mode=="creating" and Time.get_ticks_msec()-started_at<22000:
			await process_frame
		if s.mode!="room":
			_stop(false,"create "+s.reason)
			return
		s.configure(0,0)
		var file := FileAccess.open(runfile,FileAccess.WRITE)
		file.store_string(s.code)
		file.close()
	else:
		while not FileAccess.file_exists(runfile) and Time.get_ticks_msec()-started_at<25000:
			await process_frame
		var code := FileAccess.get_file_as_string(runfile)
		g.lobby.digits.text = code
		if visual: click_menu("join")
		else: s.join(who,code)
	boot = Time.get_ticks_msec()

func _stop(ok: bool, why: String) -> void:
	if exiting: return
	exiting = true
	print("PASS " if ok else "FAIL ",seat," ",why," mode=",s.mode," round=",round_no," stage=",stage," pos=",g.player.pos," phase=",g.rules.phase," scans=",g.rules.evidence)
	s.close()
	g.sound.shutdown()
	await create_timer(0.3).timeout
	g.free()
	quit(0 if ok else 1)

func _walk(dest: Vector2,dt: float) -> Dictionary:
	var dir := g.player.pos.direction_to(dest)
	g.player.yaw = atan2(-dir.x,-dir.y)
	if g.player.pos.distance_to(dest)<0.055:
		stage+=1
		return {}
	return {"axis":Vector2.UP*minf(1.0,g.player.pos.distance_to(dest)/(2.72*dt))}

func _process(delta: float) -> bool:
	if not boot or exiting: return false
	var now := Time.get_ticks_msec()
	if now-boot>78000:
		_stop(false,"timeout "+s.reason)
		return false
	var dt := clampf(delta,0.001,0.08)
	g.ui.refresh(dt)
	g.screen_time+=dt
	if s.mode=="off":
		_stop(result_count==2 and seat!=0,"disconnect "+s.reason)
	elif s.mode=="room" and s.names.size()==count:
		_snap("room")
		if seat>0:
			if ready_revision!=s.revision and not s.prepared.get(s.me,false):
				g.command("proceed")
				ready_revision=s.revision
		elif not s.prepared.values().has(false):
			if phase_mark==0: phase_mark=now
			if now-phase_mark>800:
				phase_mark=0
				s.launch(130004)
	elif s.mode=="playing":
		if s.round_id!=round_no:
			round_no=s.round_id
			ready_revision=-1
			stage=0
			started=now
			print("start ",round_no," roster ",s.names.size()," map ",g.place_name()," seed ",g.case_seed)
			if g.case_seed!=130004 or g.data.options.site!=round_no-1: _stop(false,"wrong map/seed")
		var action := {}
		if round_no==1:
			var room: Dictionary = g.campus.rooms[g.rules.haunted]
			var point: Vector2 = room.center+Vector2(-2.53,1.46).rotated(-room.hide_yaw)
			if seat==1 and now-started>700 and not ping_sent:
				s.ping()
				ping_sent = true
			if s.marker_until>now: saw_ping = true
			if seat<=1 and (seat==1 or now-started>1500):
				match stage:
					0: action = _walk(Vector2(0,room.door.y),dt)
					1: action = _walk(point,dt)
					2:
						var dir := g.player.pos.direction_to(room.spot)
						g.player.yaw = atan2(-dir.x,-dir.y)
						g.player.pitch = -0.32
						g.select_tool(g.rules.ENTITIES[g.rules.entity].pair[seat])
						action = {"scan":true}
						if g.rules.evidence.size()==2:
							print("shared ",g.rules.evidence," elapsed ",g.rules.elapsed)
							stage+=1
					3: action = _walk(Vector2(0,room.door.y),dt)
					4: action = _walk(Vector2(0,10.81),dt)
			elif g.rules.evidence.size()==2 and not checked:
				s.submit(g.rules.entity)
				checked=true
			if seat==0 and g.rules.evidence.size()==2 and not checked:
				s.submit(g.rules.entity)
				checked=true
				if not g.result.is_empty(): _stop(false,"premature extraction")
			if seat==1 and stage>=5 and g.state.can_submit:
				g.command("choose:"+str(g.rules.entity))
				g.interact()
				if g.screen=="submit": g.submit()
			if now-started>1180: _snap("field")
		else:
			if seat==0 and stage==0:
				g.rules.phase_left=0.4
				stage=1
			if g.rules.phase=="warning":
				seen_warning=true
				if seat==0: g.rules.phase_left=minf(g.rules.phase_left,1.0)
			if g.rules.phase=="hunt":
				seen_hunt=true
				if seat==0 and now-started>2250:
					g.rules.ghost_pos=s.poses[s.names.keys()[1]].pos
		g.simulate(dt,action)
		if visual: g._render_team(dt)
	elif s.mode=="result":
		if result_count<round_no:
			result_count=round_no
			print("result ",g.result)
			if round_no==1 and (not saw_ping or not g.result.correct or g.result.evidence.size()!=2 or g.result.dead):
				_stop(false,"incorrect verdict")
			if round_no==2 and (not g.result.dead or not seen_hunt or not seen_warning):
				_stop(false,"desynced hunt")
			phase_mark=now
		if seat==0 and now-phase_mark>2400:
			phase_mark=0
			if round_no==1:
				s.regroup()
				s.configure(1,1)
			else: _stop(true,"two rounds")
	return false
