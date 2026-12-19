extends SceneTree
## Run with --headless --script res://tests/investigation_test.gd.
## Cases are selected through the actual seeded generator. The completion test
## navigates by meter readings without teleporting or revealing the answer.

const Campus := preload("res://scripts/campus.gd")
const Investigation := preload("res://scripts/investigation.gd")
const Investigator := preload("res://scripts/player.gd")
const STEP := 0.09
var campus := Campus.new()
var game := Investigation.new()
var seeds := {}
var failures := 0
var checks := 0
var solved := 0
var caught := 0
var held := 0
var shortest := INF
var longest := 0.0
var context := ""


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, label: String) -> void:
	checks += 1
	if not condition:
		failures += 1
		if failures <= 25:
			push_error("%s  %s" % [context, label])


func _run() -> void:
	root.add_child(campus)
	campus.build()
	_cases()
	_instruments()
	_submissions()
	_perception()
	_evasion()
	for level in 3:
		for key in seeds:
			var seed_id: int = seeds[key]
			context = "seed=%d room=%d entity=%d difficulty=%d" % [seed_id, key / 6, key % 6, level]
			_solve(seed_id, level)
			_exposure(seed_id, level, false)
			if level > 0:
				_exposure(seed_id, level, true)
	print("investigation: %d failures / %d checks, %d cases, %d solved, %d caught, %d locker encounters, %.1f–%.1f s" % [
		failures, checks, seeds.size(), solved, caught, held, shortest, longest])
	campus.free()
	quit(1 if failures else 0)


func _cases() -> void:
	var unique: Array = []
	for item in Investigation.ENTITIES:
		var mask: int = (1 << item.pair[0]) | (1 << item.pair[1])
		_check(not mask in unique and item.pair[0] != item.pair[1], "Each pair must be unique")
		unique.append(mask)
	for seed_id in range(1, 2001):
		game.setup(campus, seed_id, 1)
		var key := game.haunted * 6 + game.entity
		if not seeds.has(key):
			seeds[key] = seed_id
		if seeds.size() == 36:
			break
	_check(seeds.size() == 36, "Seeded cases cover every room × entity")


func _player(where: Vector2, facing: Vector2) -> Dictionary:
	return {"pos":where, "forward":facing, "moving":false, "running":false,
		"crouch":false, "hidden":false, "hold_breath":false,
		"flashlight":true, "scan":false, "tool":0}


func _instruments() -> void:
	for key in seeds:
		context = "instruments %d" % key
		game.setup(campus, seeds[key], 1)
		var source: Dictionary = campus.rooms[game.haunted]
		var player := _player(campus.spawn, campus.spawn.direction_to(source.spot))
		var state := game.tick(0.0, player)
		var toward: float = state.signal
		player.forward *= -1.0
		var away := game.tick(0.0, player)
		_check(toward > away.signal + 0.12, "Directional locator works with every pair")
		_check(game.elapsed == 0 and game.visited == 0, "Read only snapshot")
		_check(not state.can_submit and game.submit(game.entity).is_empty(), "No early submission")
		var other: Dictionary = campus.rooms[(game.haunted + 1) % 6]
		player.pos = other.center
		player.forward = other.center.direction_to(other.spot)
		player.scan = true
		state = game.tick(1.6, player)
		_check((state.inspected & (1 << other.id)) != 0 and not state.source_found, "Negative room")
		_check(game.evidence.is_empty() and "reject" in state.events, "No false positives")
		player.tool = 1
		_check(not game.tick(0.0, player).can_scan, "No scan ring in a cleared room")
		player.tool = 0
		player.pos = source.center
		player.forward = source.spot.direction_to(source.center)
		state = game.tick(1.6, player)
		_check(state.near_spot and not state.can_scan and not state.aimed, "Facing away")
		player.forward *= -1.0
		player.pitch = 1.2
		_check(not game.tick(0.0, player).can_scan, "Ceiling is not a target")
		player.pitch = -1.2
		_check(not game.tick(0.0, player).can_scan, "Looking down at shoes")
		player.pitch = -0.27
		_check(game.tick(0.0, player).aimed, "The inventory slip is within view")
		player.erase("pitch")
		player.moving = true
		player.tool = 2
		state = game.tick(2.6, player)
		_check(not state.can_scan and state.progress == 0.0, "Moving contaminates the recording")
		player.moving = false
		state = game.tick(0.9, player)
		_check(state.progress > 0 and "tuner" in state.events, "Begin recording")
		player.tool = 1
		_check(game.tick(0.0, player).progress == 0, "Changing tools redraws the right progress immediately")
		player.tool = 2
		player.scan = false
		state = game.tick(0.1, player)
		_check(state.progress == 0.0, "Release interrupts sampling")
		var pair: Array = Investigation.ENTITIES[game.entity].pair
		player.scan = true
		for tool_id in 4:
			player.tool = tool_id
			state = game.tick(0.4, player)
			_check(state.progress < 0.3 and not state.sampled, "Switching cannot transfer progress")
			_check(state.uv_visible == (tool_id == 3 and tool_id in pair), "UV residue gated by clue")
			if tool_id == 0:
				_check((state.reading.to_float() >= 5) == (tool_id in pair), "Overload threshold")
			if tool_id == 1:
				_check((state.reading.to_float() < 0) == (tool_id in pair), "Freezing threshold")
		for tool_id in 4:
			if tool_id in pair:
				continue
			player.tool = tool_id
			state = game.tick(2.6, player)
			_check(state.source_found and game.evidence.is_empty(), "Negative tool at real source")
			_check(game.samples[game.haunted] & (1 << tool_id) != 0, "Negative sample retained")
		player.tool = pair[0]
		state = game.tick(3.0, player)
		_check(state.sampled and game.evidence == [pair[0]], "Positive sample")
		state = game.tick(3.0, player)
		_check(game.evidence.size() == 1 and "confirm" not in state.events, "No duplicate positives")
		game.setup(campus, seeds[key], 1)
		_check(game.evidence.is_empty() and game.samples.count(0) == 6, "Clear samples on replay")
		_check(game.haunted * 6 + game.entity == key, "Replayable seed")
		# A second run takes the same clues in reverse order. The journal
		# preserves the discovery order and the final diagnosis still succeeds.
		game.setup(campus, seeds[key], 0)
		for tool_id in [pair[1], pair[0]]:
			player.tool = tool_id
			game.tick(2.2, player)
		_check(game.evidence == [pair[1], pair[0]], "Discovery order is retained")
		player.pos = campus.spawn
		game.tick(0.05, player)
		_check(game.submit(key % 6).get("correct", false), "Order-independent deduction")


func _submissions() -> void:
	context = "submission"
	game.setup(campus, 136, 0)
	var room: Dictionary = campus.rooms[game.haunted]
	var player := _player(room.center, room.center.direction_to(room.spot))
	player.scan = true
	for tool_id in Investigation.ENTITIES[game.entity].pair:
		player.tool = tool_id
		game.tick(3, player)
	player.tool = (player.tool + 1) % 4
	_check(not game.tick(0.0, player).can_scan, "No more scanning after two clues")
	_check(game.submit(game.entity).is_empty(), "Cannot submit from a room")
	player.pos = campus.spawn
	var state := game.tick(0.05, player)
	_check(state.at_exit and state.can_submit, "Reach the exit")
	_check(game.submit(-1).is_empty() and game.submit(6).is_empty(), "Invalid selection")
	var wrong := game.submit((game.entity + 1) % 6)
	_check(not wrong.is_empty() and not wrong.correct and not wrong.dead, "Wrong diagnosis still escapes")
	_check(wrong.score < 500 and game.submit(game.entity).is_empty(), "One final score")
	var replayed := game.tick(120.0, player)
	_check(replayed.elapsed == wrong.elapsed and replayed.phase == "finished", "Frozen after submission")


func _walk(player: Dictionary, target: Vector2) -> void:
	for i in 150:
		var delta: Vector2 = target - player.pos
		if delta.length() < 0.001:
			player.moving = false
			return
		player.forward = delta.normalized()
		player.pos = campus.move_point(player.pos, delta.limit_length(2.65 * STEP), 0.26)
		player.moving = true
		game.tick(STEP, player)
	_check(false, "Player blocked on route to %s at %s" % [target, player.pos])


func _solve(seed_id: int, level: int) -> void:
	game.setup(campus, seed_id, level)
	var player := _player(campus.spawn, Vector2.UP)
	# Walk the loop, stopping in front of each open door. The signal must be
	# distinguishable in the rendered units even on cases without overload.
	var room: Dictionary = {}
	for index in [0, 2, 4, 5, 3, 1]:
		var candidate: Dictionary = campus.rooms[index]
		_walk(player, Vector2(signf(candidate.door.x) * 2.55, candidate.door.y))
		player.forward = player.pos.direction_to(candidate.door)
		var signal_level: float = game.tick(0.65, player).reading.to_float()
		if signal_level >= 3.3:
			room = candidate
			break
	if room.is_empty():
		_check(false, "Locator passed every door without a directional signal")
		return
	_check(room.id == game.haunted, "Locator picked the correct source")
	var aisle := signf(room.center.x) * 2.55
	var approach: Vector2 = room.spot.move_toward(room.center, 1.1)
	var entrance: Vector2 = room.door.move_toward(room.center, 1.67)
	for point in [room.center, approach]:
		_walk(player, point)
	player.forward = approach.direction_to(room.spot).rotated(0.41)
	for tool_id in 4:
		player.tool = tool_id
		player.scan = true
		for i in 45:
			var reading := game.tick(STEP, player)
			if reading.sampled:
				break
		player.scan = false
		game.tick(0.22, player)
		if game.evidence.size() == 2:
			break
	_check(game.evidence.size() == 2, "Two samples from a real route")
	if level > 0:
		for i in 40:
			if game.phase != "quiet":
				break
			game.tick(STEP, player)
		_check(game.phase == "warning", "Last sample always gives a warning")
		_check(game.submit(game.entity).is_empty(), "No submitting during an alarm")
		game.tick(0.9, player) # Leave time for a human reaction.
		for point in [room.center, entrance, room.hide]:
			_walk(player, point)
		_check(game.phase == "warning", "Enough time to reach a locker")
		player.hidden = true
		var near_for := 0.0
		var warned := false
		var released := false
		var close := false
		for i in 300:
			var state := game.tick(STEP, player)
			warned = warned or "thirteenth" in state.events
			released = released or "clear" in state.events
			if state.hold_needed:
				near_for += STEP
				close = true
			else:
				near_for = 0.0
			player.hold_breath = near_for > 0.55
			_check(state.breath >= 0 and state.breath <= 1 and state.danger < 1, "Breath response")
			if state.phase == "quiet" or state.phase == "dead":
				break
			_check(_valid_position(state.ghost_pos), "Presence crossed an obstacle at %s" % state.ghost_pos)
		_check(warned and released and game.hunts == 1, "One hunt and all-clear")
		_check(close, "It must actually search the last visible locker")
		if close:
			held += 1
		player.hidden = false
		player.hold_breath = false
		_walk(player, entrance)
	else:
		_walk(player, room.center)
	for point in [Vector2(aisle, room.center.y), Vector2(aisle, 8), Vector2(0, 10.8)]:
		_walk(player, point)
	var choice := -1
	for i in Investigation.ENTITIES.size():
		if Investigation.ENTITIES[i].pair == game.evidence:
			choice = i
	var report := game.submit(choice)
	_check(not report.is_empty() and report.correct and report.score >= 1100, "Solve by evidence")
	if not report.is_empty() and report.correct:
		solved += 1
		shortest = minf(shortest, report.elapsed)
		longest = maxf(longest, report.elapsed)


func _valid_position(pos: Vector2) -> bool:
	for rect in campus._solids:
		if rect.grow(0.2199).has_point(pos):
			return false
	return true


func _exposure(seed_id: int, level: int, in_locker: bool) -> void:
	game.setup(campus, seed_id, level)
	var room: Dictionary = campus.rooms[game.haunted]
	var player := _player(room.hide if in_locker else room.center, Vector2.UP)
	# Fast-forward only the initial wait. The warning, pathfinding, search
	# and contact are identical to a regular chase.
	game.phase_left = 0.04
	var state := game.tick(0.05, player)
	_check(state.phase == "warning" and "bell" in state.events, "Natural timed warning")
	_check(state.ghost_distance >= 5.6 and _valid_position(state.ghost_pos), "Fair spawn distance")
	player.hidden = in_locker
	for i in 300:
		state = game.tick(STEP, player)
		if state.phase == "dead" or state.phase == "quiet":
			break
	_check(state.phase == "dead", "Ignored threat must catch player (locker=%s)" % in_locker)
	if game.result.is_empty():
		return
	caught += 1
	_check(game.result.dead and not game.result.correct and game.result.score == 0, "Death outcome")
	_check(game.submit(game.entity).is_empty(), "Dead cannot escape")
	_check(game.tick(100, player).elapsed == game.result.elapsed, "Frozen after death")


func _perception() -> void:
	# Isolate individual senses across the glass courtyard (5.1 m apart).
	# No line of sight. Quiet movement must not reveal the player's position.
	var west := Vector2(-2.55, 0)
	var east := Vector2(2.55, 0)
	for kind in 6:
		context = "perception %d" % kind
		var player := _player(east, Vector2.LEFT)
		player.flashlight = false
		player.moving = true
		player.crouch = true
		game.setup(campus, seeds[kind], 1)
		game._hunt()
		game.ghost_pos = west
		var state := game.tick(0.05, player)
		_check(state.ghost_occluded and not state.ghost_visible, "Courtyard stops vision")
		_check(game._last_seen != east, "Crouching breaks sound tracking")
		player.crouch = false
		game.tick(0.05, player)
		_check((game._last_seen == east) == (kind == 1), "Footstep sensitivity")
		player.running = true
		game.tick(0.05, player)
		_check(game._last_seen == east, "Running gives away position")
		game.setup(campus, seeds[kind], 1)
		game._hunt()
		game.ghost_pos = west
		player.moving = false
		player.flashlight = true
		game.tick(0.05, player)
		_check((game._last_seen == east) == (kind == 2), "Light tracking")
		var r: Dictionary = campus.rooms[0]
		player.pos = r.hide
		player.hidden = true
		game.ghost_pos = r.hide + Vector2(0, 2.7)
		_check(game.tick(0.0, player).hold_needed == (kind == 3), "Hearing through a locker")
		game._last_seen = r.center
		game._leg = 1
		game._search()
		_check((game._goal == r.center) == (kind == 5), "Backtracking to last contact")
		player = _player(Vector2(-2.55, 6), Vector2.UP)
		game.setup(campus, seeds[kind], 1)
		game._hunt()
		game.ghost_pos = Vector2(-2.55, -5.5)
		var start := game.ghost_pos
		game.tick(0.1, player)
		var first := game.ghost_pos.distance_to(start)
		_check((first > 0.32) == (kind == 4), "Hallway speed")
		game.tick(1.55, player)
		start = game.ghost_pos
		game.tick(0.1, player)
		_check((start.distance_to(game.ghost_pos) > first * 1.2) == (kind == 0), "Line-of-sight acceleration")
	context = "location cues"
	game.setup(campus, seeds[0], 0)
	var idle := _player(campus.spawn, Vector2.UP)
	var initial := game.tick(6.0, idle)
	var distant := game.tick(16.0, idle)
	_check("knock" in initial.events and "broadcast" in distant.events, "Two location cues")
	_check(initial.ghost_pan < 0, "The source is on the left")
	idle.forward = Vector2.DOWN
	_check(game.tick(0.0, idle).ghost_pan > 0, "The stereo pan follows turning")


func _evasion() -> void:
	for kind in 6:
		context = "evasion %d" % kind
		game.setup(campus, seeds[kind], 1)
		var actor := Investigator.new()
		actor.start(campus)
		actor.pos = Vector2(-2.55, 8)
		actor.flashlight = false
		game.tick(0.1, actor.packet())
		game._hunt()
		game.ghost_pos = Vector2(-2.55, 0)
		# Sprint while in view, then go dark and quiet around the far turn.
		# Use the actual stamina budget, controller and collision radius.
		var route := [Vector2(2.55, 8), Vector2(2.55, -4), Vector2(2.55, -8),
			Vector2(-2.55, -8), Vector2(-2.55, -2.6)]
		if kind == 4:
			# This case can outrun walking in the hall. Take the inside
			# line and spend stamina in bursts until the bell stops.
			route = [Vector2(1.95, 6.91), Vector2(1.95, -6.91),
				Vector2(-1.95, -6.91), Vector2(-1.95, 6.91),
				Vector2(1.95, 6.91), Vector2(1.95, -3.5)]
		for i in route.size():
			var target: Vector2 = route[i]
			var intent := {"axis":Vector2.UP, "sprint":i < 2 or kind == 4, "crouch":i == 4 and kind != 4}
			for step in 170:
				var direction: Vector2 = target - actor.pos
				if direction.length() < 0.13:
					break
				actor.yaw = atan2(-direction.x, -direction.y)
				actor.step(0.05, intent)
				game.tick(0.05, actor.packet())
			_check(actor.pos.distance_to(target) < 0.13, "Clear path around the glass")
		actor.step(0.05, {"crouch":true})
		_check(game.tick(6.0, actor.packet()).phase == "quiet", "Lost pursuit after changing direction at %.2f s, near %s" % [game.elapsed, game.ghost_pos])
