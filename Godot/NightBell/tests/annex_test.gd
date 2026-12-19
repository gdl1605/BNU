extends SceneTree
const Annex := preload("res://scripts/annex.gd")
var campus := Annex.new()
var failures := 0
var checks := 0

func _initialize() -> void:
	call_deferred("_run")

func _check(test: bool, context: String) -> void:
	checks += 1
	if not test:
		failures += 1
		if failures < 16:
			push_error(context)

func _walk(a: Vector2, b: Vector2) -> bool:
	for i in 260:
		var corner := campus.next_waypoint(a,b)
		var next := campus.move_point(a,(corner-a).limit_length(0.155),0.22)
		if next.distance_to(b) < 0.10:
			return true
		if a.is_equal_approx(next):
			print("Stuck at ",a," -> ",b)
			return false
		a = next
	return false

func _run() -> void:
	root.add_child(campus)
	campus.build()
	_check(campus.rooms.size()==6,"rooms")
	_check(campus.doors.size()==12,"doors")
	for r in campus.rooms:
		var approach: Vector2 = r.spot.move_toward(r.center,0.98)
		_check(campus.room_at(approach)==r.id,"Room bounds")
		_check(campus.line_of_sight(approach,r.spot),"Lectern visibility")
		_check(campus.line_of_sight(r.center,r.spot),"Aisle")
		var front: Vector2 = r.door.move_toward(r.spot,2.44)
		for p in [r.center,r.door,r.rear,r.hide,approach,front]:
			for obstacle in campus._solids:
				_check(not obstacle.grow(0.26).has_point(p),"Overlap %s at %s, %s" % [r.number,p,obstacle])
			_check(_walk(campus.spawn,p),"Spawn to "+str(p))
			_check(_walk(p,campus.spawn),"To exit from "+str(p))
		for door in [r.door, r.rear]:
			var from := Vector2(0,door.y)
			var to: Vector2 = door + (door-from).normalized()*0.53
			_check(campus.move_point(from,to-from,0.26).distance_to(to)<0.01,"Cross door "+str(door))
		for dest in campus.rooms:
			_check(_walk(r.hide,dest.hide),"Locker to locker")
			_check(_walk(r.center,dest.door),"Aisle to door")
		for start in campus.hunt_points:
			_check(_walk(start,r.hide),"Hunt point to locker")
	print("Annex: ",checks," checks, ",failures," failures. ",campus._solids.size()," collision boxes.")
	campus.free()
	quit(1 if failures else 0)
