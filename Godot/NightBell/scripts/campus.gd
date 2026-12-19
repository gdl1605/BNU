extends Node3D

## Floor 3, the closed teaching wing. All gameplay coordinates use (x, z).
## The exact same wall and furniture rectangles drive art, navigation and the map.

const _ROOMS := [
	["阶梯教室", "点名册"],
	["物理实验室", "示波器"],
	["广播站", "磁带机"],
	["档案室", "旧档案箱"],
	["美术教室", "颜料盒"],
	["阅览室", "借阅卡箱"],
]
const _GRID := 0.20
const _GHOST_RADIUS := 0.22

var rooms: Array = []
var spawn := Vector2(-0.7, 10.5)
var spawn_yaw := 0.20
var exit_point := Vector2(0.0, 11.7)
var walls: Array[Rect2] = []
var furniture: Array = []
var environment: Environment

var _solids: Array[Rect2] = []
var _opaque: Array[Rect2] = []
var _nav_obstacles: Array[Rect2] = []
var _path := AStarGrid2D.new()
var _design


func build() -> void:
	if not rooms.is_empty():
		return
	_build_layout()
	_bake_navigation()
	if DisplayServer.get_name() != "headless":
		_design = _build_design()
		_design.build(self)
		environment = _design.environment


func _build_design():
	return load("res://scripts/campus_design.gd").new()


func set_quality(level: int, flashes: bool = true) -> void:
	if _design != null:
		_design.set_quality(clampi(level, 0, 2), flashes)


func illuminate(room_id: int, uv_active: bool, sampling: bool) -> void:
	if _design != null:
		_design.illuminate(room_id, uv_active, sampling)


func update_atmosphere(dt: float, p: Vector2, threat: float, phase: String, haunted: int) -> void:
	if _design != null:
		_design.update_atmosphere(dt, p, threat, phase, haunted)


func room_at(p: Vector2) -> int:
	for room in rooms:
		if room.bounds.has_point(p):
			return room.id
	return -1


func _block(rect: Rect2, opaque: bool) -> void:
	_solids.append(rect)
	if opaque:
		_opaque.append(rect)


func _wall(x: float, z: float, width: float, depth: float) -> void:
	var size := Vector2(width, depth)
	var rect := Rect2(Vector2(x, z) - size * 0.5, size)
	walls.append(rect)
	_block(rect, true)


func _build_layout() -> void:
	_wall(0, -12, 23.4, 0.20)
	_wall(0, 12, 23.4, 0.20)
	for side in [-1, 1]:
		_wall(11.6 * side, 0, 0.20, 24)
		for z in [-4, 4]:
			_wall(7.8 * side, z, 7.6, 0.20)
		# Three 2.10m clear doorways along either side of the cloister.
		for z in [-10.525, 10.525]:
			_wall(4 * side, z, 0.20, 2.95)
		for z in [-4, 4]:
			_wall(4 * side, z, 0.20, 5.9)
	# The glass courtyard is a single inaccessible area, not a navigable room.
	_wall(0, 0, 3.0, 12.6)
	for id in range(_ROOMS.size()):
		var side := -1.0 if id % 2 == 0 else 1.0
		var row := 8.0 - 8.0 * floorf(id / 2.0)
		var center := Vector2(7.8 * side, row)
		var rotation_y := -side * PI / 2.0
		var room := {
			"id": id,
			"number": str(301 + id),
			"name": _ROOMS[id][0],
			"prop": _ROOMS[id][1],
			"door": Vector2(4.0 * side, row),
			"center": center,
			"bounds": Rect2(center - Vector2(3.8, 4.0), Vector2(7.6, 8.0)),
			"spot": center + Vector2(2.45 * side, 0.0),
			"locker": center + Vector2(-3.18 * side, 2.92 * side),
			"hide": center + Vector2(-2.13 * side, 2.92 * side),
			"hide_yaw": rotation_y,
		}
		rooms.append(room)
		furniture.append([])
		_plan_furniture(room)
	# Hall seats, utility cabinets and the slab beneath the central directory.
	for side in [-1.0, 1.0]:
		_block(Rect2(Vector2(3.56 * side, -4) - Vector2(0.30, 1.03), Vector2(0.60, 2.06)), false)
		_block(Rect2(Vector2(3.61 * side, 4) - Vector2(0.27, 0.51), Vector2(0.54, 1.02)), true)


func _item(room: Dictionary, kind: String, x: float, z: float, w: float, d: float, tall := false) -> void:
	# Each room is authored from the doorway, with its windows in local -Z.
	var local := Vector2(x, z)
	var local_size := Vector2(w, d)
	var world: Vector2 = room.center + local.rotated(-room.hide_yaw)
	var size := Vector2(d, w)
	_block(Rect2(world - size * 0.5, size), tall)
	furniture[room.id].append({"kind": kind, "pos": local, "size": local_size})


func _plan_furniture(room: Dictionary) -> void:
	_item(room, "locker", 2.92, 3.18, 1.24, 0.80, true)
	_item(room, "evidence", 0, -2.45, 1.62, 0.82)
	_item(room, "radiator", -2.66, -3.49, 1.68, 0.30)
	_item(room, "radiator", 2.66, -3.49, 1.68, 0.30)
	match room.id:
		0:
			for row in [-1.13, 0.02, 1.17]:
				for side in [-1.0, 1.0]:
					_item(room, "desk", side * 2.08, row - 0.19, 2.28, 0.56)
					_item(room, "bench", side * 2.08, row + 0.29, 2.15, 0.35)
		1:
			_item(room, "fumehood", -3.38, -0.80, 0.88, 3.32, true)
			_item(room, "lab", -1.72, 0.44, 1.30, 2.36)
			_item(room, "lab", 1.96, -0.08, 1.54, 2.86)
			_item(room, "chemical", 3.44, -0.26, 0.68, 3.82, true)
		2:
			_item(room, "rack", -3.34, -1.58, 0.84, 2.46, true)
			_item(room, "mixer", -2.12, 0.52, 2.64, 1.24)
			_item(room, "sofa", 3.21, -0.36, 1.05, 3.20)
			_item(room, "speaker", -1.42, -2.64, 0.68, 0.74, true)
			_item(room, "speaker", 1.42, -2.64, 0.68, 0.74, true)
		3:
			for x in [-3.40, -1.56, 1.56, 3.40]:
				_item(room, "archive", x, 0.02, 0.76, 3.24, true)
			_item(room, "cart", -2.52, 2.98, 1.48, 0.74)
		4:
			for p in [Vector2(-2.68, -1.78), Vector2(-1.34, 0.40), Vector2(1.98, -0.84), Vector2(2.34, 1.04)]:
				_item(room, "easel", p.x, p.y, 0.91, 0.86, true)
			_item(room, "paints", -3.28, 1.42, 0.80, 2.68)
			_item(room, "plinth", 3.16, -2.20, 0.64, 0.64)
		5:
			for side in [-1.0, 1.0]:
				_item(room, "bookcase", side * 3.40, -0.46, 0.76, 4.12, true)
				_item(room, "reading", side * 1.62, 0.05, 1.14, 2.94)
				for row in [-0.75, 0.85]:
					_item(room, "chair", side * 2.43, row, 0.48, 0.52)


func move_point(p: Vector2, delta: Vector2, radius: float) -> Vector2:
	# Sweep each axis separately for wall sliding. Substeps also handle long frames.
	var steps := maxi(1, ceili(delta.length() / 0.16))
	var step := delta / float(steps)
	for _i in range(steps):
		var tx := p.x + step.x
		for rect in _solids:
			if p.y <= rect.position.y - radius + 0.00001 or p.y >= rect.end.y + radius - 0.00001:
				continue
			if step.x > 0.0 and p.x <= rect.position.x - radius + 0.00001 and tx > rect.position.x - radius:
				tx = rect.position.x - radius
			if step.x < 0.0 and p.x >= rect.end.x + radius - 0.00001 and tx < rect.end.x + radius:
				tx = rect.end.x + radius
		p.x = tx
		var tz := p.y + step.y
		for rect in _solids:
			if p.x <= rect.position.x - radius + 0.00001 or p.x >= rect.end.x + radius - 0.00001:
				continue
			if step.y > 0.0 and p.y <= rect.position.y - radius + 0.00001 and tz > rect.position.y - radius:
				tz = rect.position.y - radius
			if step.y < 0.0 and p.y >= rect.end.y + radius - 0.00001 and tz < rect.end.y + radius:
				tz = rect.end.y + radius
		p.y = tz
	return p


func line_of_sight(a: Vector2, b: Vector2) -> bool:
	return _clear(a, b, _opaque)


func _clear(a: Vector2, b: Vector2, boxes: Array[Rect2]) -> bool:
	var lo := a.min(b)
	var hi := a.max(b)
	var d := b - a
	for rect in boxes:
		if lo.x > rect.end.x or lo.y > rect.end.y or hi.x < rect.position.x or hi.y < rect.position.y:
			continue
		# Segment vs AABB slab test. Axis-aligned hits were resolved by the bounds check.
		if absf(d.x) < 0.00001 or absf(d.y) < 0.00001:
			return false
		var t0 := (rect.position - a) / d
		var t1 := (rect.end - a) / d
		var entry := t0.min(t1)
		var leave := t0.max(t1)
		if maxf(entry.x, entry.y) <= minf(leave.x, leave.y):
			return false
	return true


func _bake_navigation() -> void:
	_path.region = Rect2i(-58, -60, 117, 121)
	_path.cell_size = Vector2.ONE * _GRID
	_path.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	_path.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	_path.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	_path.update()
	for rect in _solids:
		_nav_obstacles.append(rect.grow(_GHOST_RADIUS - 0.0001))
		var padded := rect.grow(_GHOST_RADIUS + 0.01)
		var first := Vector2i((padded.position / _GRID).ceil())
		var last := Vector2i((padded.end / _GRID).floor())
		var cells := Rect2i(first, last - first + Vector2i.ONE)
		_path.fill_solid_region(cells.intersection(_path.region))


func _nearest_cell(p: Vector2, reachable := false) -> Vector2i:
	var id := Vector2i((p / _GRID).round())
	if _path.is_in_boundsv(id) and not _path.is_point_solid(id) and (
			not reachable or _clear(p,Vector2(id)*_GRID,_nav_obstacles)):
		return id
	# Players can be between a grid cell and a wall. Also accept targets on tables.
	var nearest := id
	var best := INF
	for radius in range(1, 8):
		for x in range(-radius, radius + 1):
			for y in range(-radius, radius + 1):
				if maxi(absi(x), absi(y)) != radius:
					continue
				var candidate := id + Vector2i(x, y)
				if not _path.is_in_boundsv(candidate) or _path.is_point_solid(candidate):
					continue
				var d := p.distance_squared_to(Vector2(candidate) * _GRID)
				if d < best and (not reachable or _clear(p,Vector2(candidate)*_GRID,_nav_obstacles)):
					nearest = candidate
					best = d
		if best < INF:
			return nearest
	return nearest


func next_waypoint(a: Vector2, b: Vector2) -> Vector2:
	if _clear(a, b, _nav_obstacles):
		return b
	# Near a desk corner the closest free cell can be on the far side of the
	# corner. Reaching the first waypoint must never require walking through it.
	var start := _nearest_cell(a,true)
	var goal := _nearest_cell(b)
	if not _path.is_in_boundsv(start) or not _path.is_in_boundsv(goal):
		return a
	var path := _path.get_point_path(start, goal, true)
	var waypoint := a
	for point in path:
		if not _clear(a, point, _nav_obstacles):
			break
		waypoint = point
	return waypoint
