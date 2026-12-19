extends SceneTree

const Campus := preload("res://scripts/campus.gd")
var campus := Campus.new()
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, context: String) -> void:
	if not condition:
		failures += 1
		push_error(context)


func _walk(a: Vector2, b: Vector2, radius: float) -> bool:
	for i in 150:
		var waypoint: Vector2 = campus.next_waypoint(a, b)
		var next: Vector2 = campus.move_point(a, (waypoint - a).limit_length(0.42), radius)
		if next.distance_to(b) <= 0.12:
			return true
		if a.distance_to(next) < 0.00001:
			return false
		a = next
	return false


func _run() -> void:
	root.add_child(campus)
	campus.build()
	campus.build()
	_check(campus.rooms.size() == 6, "Expected six rooms")
	_check(campus.room_at(campus.spawn) == -1, "Spawn must be in the hall")
	_check(not campus.line_of_sight(Vector2(-2, 0), Vector2(2, 0)), "Courtyard blocks sight")
	_check(campus.line_of_sight(Vector2(-2, 10), Vector2(2, 10)), "Vestibule sight line")
	for r in campus.rooms:
		_check(campus.room_at(r.center) == r.id, "Room identity %s" % r.name)
		_check(campus.line_of_sight(r.center, r.spot), "Desk visibility %s" % r.name)
		var approach: Vector2 = r.spot.move_toward(r.center, 0.88)
		for p in [r.door, r.center, approach, r.hide]:
			for rect in campus._solids:
				_check(not rect.grow(0.26).has_point(p), "Blocker %s / %s / %s" % [r.name, p, rect])
		var entrance: Vector2 = r.door.move_toward(r.center, 1.67)
		for segment in [[r.door, r.center], [r.center, approach], [r.door, entrance], [entrance, r.hide]]:
			var to: Vector2 = campus.move_point(segment[0], segment[1] - segment[0], 0.26)
			_check(to.distance_to(segment[1]) < 0.001, "Player path %s / %s, reached %s" % [r.name, segment, to])
		for dest in campus.rooms:
			_check(_walk(r.hide, dest.center, 0.22), "Pursuit %s to %s" % [r.name, dest.name])
		_check(_walk(campus.spawn, r.hide, 0.22), "Pursuit to locker %s" % r.name)
		_check(_walk(approach, Vector2(0, 11.4), 0.22), "Pursuit from %s to exit" % r.name)
	var a: Vector2 = campus.spawn
	for i in 150:
		a = campus.move_point(a, Vector2(0.02, 0.07), 0.26)
	_check(a.y < 11.65 and a.x > 2.0, "Repeated contact / wall slide %s" % a)
	_check(campus.move_point(Vector2(-3,0), Vector2(12,0), 0.26).x < -1.75, "Tunnelling")
	print("campus: %d failures, %d rooms, %d solids" % [failures, campus.rooms.size(), campus._solids.size()])
	campus.free()
	quit(1 if failures else 0)
