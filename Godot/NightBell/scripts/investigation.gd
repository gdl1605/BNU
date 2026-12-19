extends RefCounted
## One offline field investigation. World coordinates are horizontal (x,z), in metres.
## Only tick advances clocks. A paused journal or a reading of tick(0, ...) is safe.

const TOOLS := ["电磁表", "测温枪", "录音机", "紫外灯"]
const CLUES := ["电磁过载", "零下低温", "逆向回声", "荧光水痕"]
const ENTITIES := [
	{"name": "停摆", "pair": [0, 1], "trait": "持续看见你时会加速，绕过拐角便会减速。"},
	{"name": "回授", "pair": [0, 2], "trait": "对脚步格外敏感，蹲行可扰乱追踪。"},
	{"name": "漏电", "pair": [0, 3], "trait": "会被远处的手电吸引，黑暗中更易甩掉它。"},
	{"name": "窃息", "pair": [1, 2], "trait": "能察觉柜内的呼吸，门外有响动时屏息。"},
	{"name": "逆雨", "pair": [1, 3], "trait": "沿走廊疾行，进入教室后速度会下降。"},
	{"name": "复写", "pair": [2, 3], "trait": "会折返检查你最后现身的地方，别原路返回。"},
]
const _SAMPLE_TIME := [1.45, 1.75, 2.35, 1.55]
const _QUIET_TIME := [94.0, 66.0, 44.0]
const _WARNING_TIME := [9.5, 7.5, 5.9]
const _HUNT_TIME := [10.5, 12.5, 15.0]
const _SPEED := [2.20, 2.70, 3.10]
const _BREATH_TIME := [8.0, 7.5, 7.0]
const _RADIUS := 0.22

var entity := 0
var haunted := 0
var difficulty := 1
var evidence: Array[int] = []
var samples: Array[int] = [] # Per-room bit masks, including negative tests.
var visited := 0
var inspected := 0 # Rooms ruled out as the source.
var source_found := false
var hunts := 0
var elapsed := 0.0
var phase := "quiet"
var phase_left := 0.0
var result: Dictionary = {}
var ghost_pos := Vector2.ZERO
var ghost_dir := Vector2.UP

var _campus
var _rng := RandomNumberGenerator.new()
var _events: Array[String] = []
var _message := ""
var _pos := Vector2.ZERO
var _forward := Vector2.UP
var _room := -1
var _tool := 0
var _scan := false
var _moving := false
var _running := false
var _crouch := false
var _flashlight := false
var _hidden := false
var _hold := false
var _near := false
var _aimed := false
var _sample_id := -1
var _progress := 0.0
var _pulse_left := 0.0
var _pulse_count := 0
var _source_hunt := false
var _final_alarm := false
var _breath := 1.0
var _winded := false
var _danger := 0.0
var _examining := 0.0
var _searched := false
var _last_open := Vector2.ZERO
var _last_seen := Vector2.ZERO
var _goal := Vector2.ZERO
var _leg := 0
var _sight_time := 0.0
var _corner := Vector2.ZERO
var _repath := 0.0
var _stall := 0.0


func setup(campus, seed_id: int, level: int) -> void:
	_campus = campus
	difficulty = clampi(level, 0, 2)
	_rng.seed = seed_id
	haunted = _rng.randi_range(0, _campus.rooms.size() - 1)
	entity = _rng.randi_range(0, ENTITIES.size() - 1)
	evidence = []
	samples = []
	samples.resize(_campus.rooms.size())
	samples.fill(0)
	visited = 0
	inspected = 0
	source_found = false
	hunts = 0
	elapsed = 0.0
	result = {}
	_events = []
	_message = ""
	_read_player({})
	_last_open = _pos
	_last_seen = _pos
	_source_hunt = false
	_final_alarm = false
	_pulse_count = 0
	_quiet()
	_pulse_left = 5.5


func tick(dt: float, player: Dictionary) -> Dictionary:
	_events = []
	_message = ""
	if result.is_empty():
		_read_player(player)
		# Time-slice the same way for hitch recovery, tests and normal gameplay.
		# This keeps corners, perception and capture robust on slower machines.
		while dt > 0.000001 and result.is_empty():
			var step := minf(dt, 0.05)
			_advance(step)
			dt -= step
	return _snapshot()


func _read_player(player: Dictionary) -> void:
	_pos = player.get("pos", _campus.spawn)
	_forward = player.get("forward", Vector2.UP)
	_forward = _forward.normalized() if not _forward.is_zero_approx() else Vector2.UP
	_room = _campus.room_at(_pos)
	_tool = clampi(player.get("tool", 0), 0, TOOLS.size() - 1)
	_hidden = player.get("hidden", false) and _room >= 0
	_scan = player.get("scan", false) and not _hidden
	_crouch = player.get("crouch", false)
	_moving = player.get("moving", false) and not _hidden
	_running = _moving and player.get("running", false) and not _crouch
	_flashlight = player.get("flashlight", false) and not _hidden
	_hold = player.get("hold_breath", false) and _hidden
	_near = false
	_aimed = false
	if _room < 0 or _hidden:
		return
	var spot: Vector2 = _campus.rooms[_room].spot
	var delta := spot - _pos
	var visible: bool = _campus.line_of_sight(_pos, spot)
	_near = visible and delta.length() <= 2.85
	# A close-up can be aimed at either edge of the lectern. Keep the paper
	# within the player's view, even when crouching or aiming down at it.
	var distance := delta.length()
	var aimed_across := _forward.dot(delta.normalized()) >= (0.28 if distance < 1.4 else 0.57)
	var elevation := atan2(1.08 - float(player.get("eye", 1.60)), distance)
	var pitch := float(player.get("pitch", elevation))
	var aimed_down := absf(elevation - pitch) <= (0.66 if distance < 1.4 else 0.52)
	_aimed = visible and aimed_across and aimed_down


func _advance(dt: float) -> void:
	elapsed += dt
	if _room >= 0:
		visited |= 1 << _room
	if not _hidden:
		_last_open = _pos
	if phase == "quiet":
		_sample(dt)
		_pulse_left -= dt
		if _pulse_left <= 0.0 and phase_left > 3.0:
			_events.append("broadcast" if _pulse_count % 3 == 1 else "knock")
			_pulse_count += 1
			_pulse_left = _rng.randf_range(11.0, 16.0)
		var unrest := (0.35 if _running else 0.0) + (0.14 if _flashlight else 0.0)
		phase_left -= dt * (1.0 + unrest + (0.22 if _room == haunted else 0.0))
		if phase_left <= 0.0:
			_warn()
	elif phase == "warning":
		phase_left -= dt
		if phase_left <= 0.0:
			_hunt()
	elif phase == "hunt":
		phase_left -= dt
		_pursue(dt)
		if phase_left <= 0.0 and result.is_empty():
			_quiet()
			_events.append("clear")
			_message = "铃声止住了，出口已解锁"


func _sampled() -> bool:
	return _room >= 0 and (samples[_room] & (1 << _tool)) != 0


func _can_scan() -> bool:
	return phase == "quiet" and evidence.size() < 2 and _near and _aimed \
		and (inspected & (1 << _room)) == 0 and not _sampled() and not (_tool == 2 and _moving)


func _positive() -> bool:
	return _room == haunted and _tool in ENTITIES[entity].pair


func _sample(dt: float) -> void:
	if not _scan or not _can_scan():
		_sample_id = -1
		_progress = 0.0
		return
	var sample_id := _room * TOOLS.size() + _tool
	if _sample_id != sample_id:
		_sample_id = sample_id
		_progress = 0.0
		if _tool == 2:
			_events.append("tuner")
	var duration: float = _SAMPLE_TIME[_tool] * [0.82, 1.0, 1.14][difficulty]
	_progress = minf(1.0, _progress + dt / duration)
	if _progress < 0.999999:
		return
	_progress = 1.0
	samples[_room] |= 1 << _tool
	var number: String = _campus.rooms[_room].number
	if _room != haunted:
		inspected |= 1 << _room
		_events.append("reject")
		_message = "%s 室无异常源，已排除" % number
		return
	source_found = true
	if not _positive():
		_events.append("reject")
		_message = "%s 室有干扰，但未检出%s" % [number, CLUES[_tool]]
		return
	evidence.append(_tool)
	if _tool == 2:
		_events.append("reply")
	_events.append("confirm")
	_message = "%s 室  ·  %s  (%d/2)" % [number, CLUES[_tool], evidence.size()]
	if evidence.size() == 1:
		# Preserve a beat of confirmation even if a periodic warning was due.
		phase_left = clampf(phase_left, 1.6, [48.0, 27.0, 17.0][difficulty])
	elif difficulty > 0 and not _source_hunt:
		# Let the last readout and its sound finish before the bell interrupts.
		_final_alarm = true
		phase_left = 1.6


func _instrument(progress: float) -> Dictionary:
	# All four detectors react to the room, but the aerial is useful even
	# several doors away, including when overload is not one of the two clues.
	var offset: Vector2 = _campus.rooms[haunted].spot - _pos
	var alignment := 0.5 + 0.5 * _forward.dot(offset.normalized())
	var proximity := clampf(1.0 - offset.length() / 33.0, 0.0, 1.0)
	var field := proximity * (0.26 + 0.74 * alignment * alignment)
	var ripple := sin(elapsed * 3.7 + haunted) * 0.013 + sin(elapsed * 9.3) * 0.005
	var confirmed := _positive() and _near and _aimed
	var signal_level := 0.0
	var reading := ""
	if phase == "hunt" and not _hidden:
		return {"signal": 0.81 + 0.16 * sin(elapsed * 14.0), "reading": "失联"}
	match _tool:
		0:
			signal_level = 0.025 + field * 0.76 + ripple
			if confirmed:
				signal_level = 0.98 + ripple
			reading = "%.1f mG" % (signal_level * 6.0)
		1:
			var cold := 7.8 if _room == haunted else 1.9
			var degrees := 19.6 - cold * field + ripple * 11.0
			if confirmed:
				degrees = -3.8 - 2.4 * progress + ripple * 22.0
			signal_level = (21.0 - degrees) / 25.0
			reading = "%.1f °C" % degrees
		2:
			signal_level = 0.08 + field * 0.28 + ripple * 3.0
			reading = "待录音"
			if _moving:
				reading = "杂音"
			elif confirmed and (progress > 0.52 or _sampled()):
				signal_level = 0.9 + ripple * 4.0
				reading = "逆向"
			elif _sampled() and _near and _aimed:
				reading = "无回声"
			elif _scan and _can_scan():
				reading = "录音中"
		3:
			signal_level = 0.055 + field * 0.18 + ripple
			reading = "365 nm"
			if confirmed:
				signal_level = 0.94 + ripple
				reading = "水痕"
	return {"signal": clampf(signal_level, 0.0, 1.0), "reading": reading}


func _quiet() -> void:
	phase = "quiet"
	phase_left = _QUIET_TIME[difficulty] * _rng.randf_range(0.92, 1.08)
	ghost_pos = _campus.rooms[haunted].spot
	ghost_dir = Vector2.UP
	_sample_id = -1
	_progress = 0.0
	_pulse_left = _rng.randf_range(10.0, 16.0)
	_final_alarm = false
	_winded = false
	_breath = 1.0
	_danger = 0.0
	_examining = 0.0
	_searched = false


func _spawn_point() -> Vector2:
	# A legal hall position at least a few seconds away. No spawning behind
	# a desk, inside the atrium, or next to a player who crossed the warning.
	var source: Vector2 = _campus.rooms[haunted].door
	var candidate := source
	var best := INF
	var preferred: float = [9.4, 8.4, 7.6][difficulty]
	var points := [source, Vector2(-2.55, 8), Vector2(2.55, 8), Vector2(-2.55, 0),
			Vector2(2.55, 0), Vector2(-2.55, -8), Vector2(2.55, -8),
			Vector2(0, 9.0), Vector2(0, -9.0)]
	if _campus.get("is_annex"):
		points = [source] + _campus.hunt_points
	for p in points:
		var distance := _pos.distance_to(p)
		if distance < preferred - 1.6:
			continue
		var cost := absf(distance - preferred) + source.distance_to(p) * 0.18
		if not _campus.line_of_sight(_pos, p):
			cost += 3.0
		if cost < best:
			best = cost
			candidate = p
	return candidate


func _warn() -> void:
	phase = "warning"
	phase_left = _WARNING_TIME[difficulty]
	_source_hunt = _source_hunt or source_found or _room == haunted
	_final_alarm = false
	_progress = 0.0
	_sample_id = -1
	ghost_pos = _spawn_point()
	ghost_dir = ghost_pos.direction_to(_pos)
	_events.append("bell")
	_events.append("surge")
	_message = "铃响了，收起仪器，找柜子躲藏"


func _hunt() -> void:
	phase = "hunt"
	phase_left = _HUNT_TIME[difficulty]
	hunts += 1
	if ghost_pos.distance_to(_pos) < 5.6:
		ghost_pos = _spawn_point()
	_last_seen = _last_open
	_goal = _last_seen
	_leg = 0
	_repath = 0.0
	_stall = 0.0
	_sight_time = 0.0
	_events.append("slam")
	_events.append("thirteenth")
	_message = "出口锁死，别让它靠近"


func _pursue(dt: float) -> void:
	var distance := ghost_pos.distance_to(_pos)
	var sight: bool = not _hidden and _campus.line_of_sight(ghost_pos, _pos)
	var visual_range := 13.0 if _flashlight else (3.2 if _crouch else 7.5)
	var visible: bool = sight and distance < visual_range
	var noise := 0.0
	if _moving and not _crouch:
		noise = (10.5 if _running else 4.6) * (1.65 if entity == 1 else 1.0)
	if _scan:
		noise = maxf(noise, 10.0)
	if entity == 2 and _flashlight:
		noise = maxf(noise, 21.0)
	if not sight:
		noise *= 0.73
	_sight_time = minf(3.0, _sight_time + dt) if visible else 0.0
	if not _hidden:
		_examining = 0.0
		_searched = false
	if visible or (not _hidden and distance < noise):
		_last_seen = _pos
		_goal = _pos
		_leg = 0
		_stall = 0.0
	elif _hold_needed():
		# Listen at one locker, then leave. A well-timed full breath is
		# sufficient even for the most sensitive case on hard difficulty.
		_examining += dt
		if _examining > 4.8:
			_searched = true
			_goal = _campus.rooms[_room].door
			_repath = 0.0
			_leg = 2
		else:
			_goal = _campus.rooms[_room].hide
	elif ghost_pos.distance_to(_goal) < 0.36 or _stall > 0.55:
		_search()
	_walk(dt)
	if _hidden:
		_locker(dt)
	else:
		_danger = 0.0
		_breath = minf(1.0, _breath + dt * 0.22)
		if ghost_pos.distance_to(_pos) < 0.73 and _campus.line_of_sight(ghost_pos, _pos):
			_finish(-1, "没能摆脱追踪，它追上了你")


func _search() -> void:
	# Investigate the *last* detected location. Searching never retargets a
	# player who broke line of sight and is moving silently in another room.
	var room_id: int = _campus.room_at(_last_seen)
	var room: Dictionary = _campus.rooms[room_id if room_id >= 0 else haunted]
	_leg += 1
	match _leg:
		1:
			_goal = room.hide if room_id >= 0 else room.door
		2:
			_goal = _last_seen if entity == 5 else room.door
		_:
			var next: int = posmod(room.id + _leg - 2, _campus.rooms.size())
			_goal = _campus.rooms[next].center
	_repath = 0.0
	_stall = 0.0


func _walk(dt: float) -> void:
	_repath -= dt
	if _repath <= 0.0 or ghost_pos.distance_to(_corner) < 0.06:
		_corner = _campus.next_waypoint(ghost_pos, _goal)
		_repath = 0.13
	var speed: float = _SPEED[difficulty]
	if entity == 0:
		speed *= 0.89 + 0.22 * _sight_time
	elif entity == 4:
		speed *= 1.34 if _campus.room_at(ghost_pos) < 0 else 0.83
	var step := (_corner - ghost_pos).limit_length(dt * speed)
	var next: Vector2 = _campus.move_point(ghost_pos, step, _RADIUS)
	if next.distance_to(ghost_pos) < 0.00001:
		_stall += dt
		return
	_stall = 0.0
	ghost_dir = ghost_pos.direction_to(next)
	ghost_pos = next


func _hold_needed() -> bool:
	return phase == "hunt" and _hidden and not _searched \
		and _pos.distance_to(ghost_pos) <= (3.3 if entity == 3 else 2.35) \
		and _campus.line_of_sight(_pos, ghost_pos)


func _holding() -> bool:
	return phase == "hunt" and _hold and not _winded and _breath > 0.0


func _locker(dt: float) -> void:
	if _holding():
		_breath = maxf(0.0, _breath - dt / _BREATH_TIME[difficulty])
		if _breath <= 0.0:
			_winded = true
	else:
		_breath = minf(1.0, _breath + 0.17 * dt)
		if _breath >= 0.40:
			_winded = false
	if _hold_needed() and not _holding():
		var rate: float = [0.17, 0.27, 0.36][difficulty]
		_danger += dt * rate * (1.35 if entity == 3 else 1.0)
		if _danger >= 1.0:
			_danger = 1.0
			_finish(-1, "柜外传来响动时，呼吸声暴露了你")
	else:
		_danger = maxf(0.0, _danger - 0.46 * dt)


func _at_exit() -> bool:
	return not _hidden and _room < 0 and _pos.distance_to(_campus.exit_point) <= 2.1


func _can_submit() -> bool:
	return phase == "quiet" and not _final_alarm and evidence.size() == 2 and _at_exit()


func submit(choice: int) -> Dictionary:
	if not _can_submit() or choice < 0 or choice >= ENTITIES.size():
		return {}
	_finish(choice, "成功封存异常档案" if choice == entity else "已撤离，但推断与证据不符")
	return result


func _finish(choice: int, reason: String) -> void:
	var dead := choice == -1
	var correct := choice == entity
	phase = "dead" if dead else "finished"
	phase_left = 0.0
	var score := evidence.size() * 100
	if correct:
		score += 900 + maxi(0, 300 - int(elapsed * 2)) + mini(hunts, 3) * 50
		for i in _campus.rooms.size():
			if inspected & (1 << i):
				score += 30
	elif dead:
		score = 0
	score = roundi(score * [1.0, 1.25, 1.55][difficulty])
	result = {
		"entity":entity, "haunted":haunted, "choice":choice, "correct":correct, "dead":dead,
		"score":score, "elapsed":elapsed, "hunts":hunts, "evidence":evidence.duplicate(),
		"difficulty":difficulty, "reason":reason
	}
	_message = reason


func _hint() -> String:
	if not result.is_empty():
		return result.reason
	if _hidden:
		if _hold_needed():
			if _winded:
				return "气息耗尽，正在恢复"
			return "继续屏息" if _holding() else "它在柜外，立即屏息"
		if phase == "hunt" and _searched:
			return "柜外安静了，等铃声停止再出去"
		if _holding():
			return "松开空格，等柜门响动再屏息"
		if phase == "hunt" or phase == "warning":
			return "保持安静，等它靠近再屏息"
		return "暂时安全，可以离开"
	if phase == "warning" or _final_alarm:
		return "找柜子躲藏，或在拐角甩掉它"
	if phase == "hunt":
		return "关灯，避开它的视线"
	if evidence.size() == 2:
		return "提交异常类型并撤离" if _at_exit() else "已取得两条证据，返回入口撤离"
	if _near:
		if not _aimed:
			return "对准%s" % _campus.rooms[_room].prop
		if inspected & (1 << _room):
			return "此处已排除，去其他教室"
		if _sampled():
			return "已测过，换一件仪器"
		if _tool == 2 and _moving:
			return "停下脚步，再录音"
		return "正在采样…" if _scan else "长按采样  ·  %s" % _campus.rooms[_room].prop
	if source_found and _room != haunted:
		return "返回 %s 室继续取证" % _campus.rooms[haunted].number
	if _room >= 0:
		if inspected & (1 << _room):
			return "此处已排除，去其他教室"
		var place := "讲台上" if _campus.get("is_annex") else "窗边"
		return "靠近%s的%s" % [place,_campus.rooms[_room].prop]
	return "转身寻找最强电磁信号" if _tool == 0 else "用电磁表定位异常源"


func _snapshot() -> Dictionary:
	var offset := ghost_pos - _pos
	var distance := offset.length()
	var occluded: bool = not _campus.line_of_sight(_pos, ghost_pos)
	var threat := 0.12 * clampf(1.0 - distance / 16.0, 0.0, 1.0)
	if phase == "quiet":
		threat += 0.24 * clampf(1.0 - phase_left / 22.0, 0.0, 1.0)
	elif phase == "warning":
		threat = 0.48 + 0.29 * (1.0 - phase_left / _WARNING_TIME[difficulty])
	elif phase == "hunt":
		threat = 0.72 + 0.28 * clampf(1.0 - distance / 10.0, 0.0, 1.0)
	elif phase == "dead":
		threat = 1.0
	# Tool switches and entering a locker can redraw between physics frames.
	# Never show the old instrument's reading or progress on the new display.
	var same_sample := _sample_id == _room * TOOLS.size() + _tool
	var progress := _progress if same_sample and _scan and _near and _aimed else 0.0
	var state := _instrument(progress)
	state.merge({
		"pos":_pos, "forward":_forward, "tool":_tool, "scan":_scan and _can_scan(),
		"moving":_moving, "running":_running, "crouch":_crouch, "hidden":_hidden,
		"hold_breath":_hold, "flashlight":_flashlight, "room":_room, "phase":phase,
		"phase_left":phase_left, "elapsed":elapsed, "threat":threat, "ghost_pos":ghost_pos,
		"ghost_dir":ghost_dir, "ghost_distance":distance, "ghost_pan":_forward.cross(offset.normalized()),
		"ghost_visible":phase == "hunt" and not occluded, "ghost_occluded":occluded,
		"progress":progress, "can_scan":_can_scan(), "near_spot":_near, "aimed":_aimed,
		"sampled":_sampled(), "inspected":inspected, "source_found":source_found, "hint":_hint(),
		"breath":_breath, "holding_breath":_holding(), "hold_needed":_hold_needed(),
		"danger":_danger, "events":_events, "message":_message, "at_exit":_at_exit(),
		"can_submit":_can_submit(), "uv_visible":phase == "quiet" and _tool == 3 and _near and _aimed and _positive()
	})
	return state
