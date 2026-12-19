extends "res://scripts/investigation.gd"
## One clock, ghost and set of evidence. Only the host advances them.
## Keep independent detector and breathing histories for simultaneous players.
var link
var people := {}
var personal := {}
var target := 1
var active := 1
var queued_events: Array[String] = []
var queued_message := ""

func _save_person(id: int) -> void:
	personal[id] = [_sample_id,_progress,_breath,_winded,_danger,_examining,_searched,_last_open]

func _focus(id: int) -> void:
	active = id
	_read_player(people[id])
	var p: Array = personal.get(id,[-1,0.0,1.0,false,0.0,0.0,false,_pos])
	_sample_id = p[0]
	_progress = p[1]
	_breath = p[2]
	_winded = p[3]
	_danger = p[4]
	_examining = p[5]
	_searched = p[6]
	_last_open = p[7] if _hidden else _pos

func tick(dt: float, packet: Dictionary) -> Dictionary:
	if not link or dt <= 0.0:
		return super.tick(0.0,packet)
	link.send_pose(dt,packet)
	if link.hosting:
		people = link.poses
		_focus(1)
		var state := super.tick(dt,packet)
		link.publish(dt,state)
		return state
	_read_player(packet)
	_events = queued_events
	_message = queued_message
	queued_events = []
	queued_message = ""
	return _snapshot()

func _advance(dt: float) -> void:
	var highest := -INF
	var next := 1
	for id in people:
		_focus(id)
		if _room >= 0:
			visited |= 1 << _room
		var distance := ghost_pos.distance_to(_pos)
		var priority := 0.0
		if phase == "hunt":
			var sight: bool = not _hidden and _campus.line_of_sight(ghost_pos,_pos)
			var seen: bool = sight and distance < (13.0 if _flashlight else (3.2 if _crouch else 7.5))
			var noise := 0.0
			if _moving and not _crouch:
				noise = (10.5 if _running else 4.6) * (1.65 if entity==1 else 1.0)
			if _scan: noise = maxf(noise,10.0)
			if entity==2 and _flashlight: noise = maxf(noise,21.0)
			if not sight: noise *= 0.73
			if seen or (not _hidden and distance < noise):
				priority = 50.0 - distance
			elif _hold_needed():
				priority = 12.0
		else:
			priority = (0.35 if _running else 0.0) + (0.14 if _flashlight else 0.0) + (0.22 if _room==haunted else 0.0)
		if target == id: priority += 0.05
		if priority > highest:
			highest = priority
			next = id
	if target != next:
		_sight_time = 0.0
		_repath = 0.0
	target = next
	var before := phase
	# All samples share the same masks, so simultaneous reads count only once.
	for id in people:
		if id == target: continue
		_focus(id)
		if before == "quiet": _sample(dt)
		_save_person(id)
	_focus(target)
	super._advance(dt)
	_save_person(target)
	if before == "hunt" and phase == "hunt":
		for id in people:
			if id == target: continue
			_focus(id)
			if _hidden:
				_locker(dt)
			elif ghost_pos.distance_to(_pos) < 0.73 and _campus.line_of_sight(ghost_pos,_pos):
				_finish(-1,"未能摆脱追踪")
			if not result.is_empty(): break
			_save_person(id)
	if before != phase and phase in ["quiet","warning"]:
		personal.clear()
	_focus(1)

func _finish(pick: int, reason: String) -> void:
	if pick < 0 and link:
		reason = "%s 被抓，小队失联" % link.names.get(active,"队友")
	super._finish(pick,reason)

func all_at_exit() -> bool:
	for p in people.values():
		if p.hidden or p.pos.distance_to(_campus.exit_point) > 2.1 or _campus.room_at(p.pos)>=0:
			return false
	return not people.is_empty()

func frame_for(id: int) -> Array:
	return [elapsed,phase,phase_left,ghost_pos,ghost_dir,hunts,evidence,samples,visited,inspected,
		source_found,_final_alarm,personal.get(id,[-1,0.0,1.0,false,0.0,0.0,false,_campus.spawn])]

func apply_frame(frame: Array) -> void:
	elapsed = frame[0]
	phase = frame[1]
	phase_left = frame[2]
	ghost_pos = frame[3]
	ghost_dir = frame[4]
	hunts = frame[5]
	evidence.assign(frame[6])
	samples.assign(frame[7])
	visited = frame[8]
	inspected = frame[9]
	source_found = frame[10]
	_final_alarm = frame[11]
	var p: Array = frame[12]
	_sample_id = p[0]
	_progress = p[1]
	_breath = p[2]
	_winded = p[3]
	_danger = p[4]
	_examining = p[5]
	_searched = p[6]
