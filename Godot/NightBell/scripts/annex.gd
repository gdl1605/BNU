extends "res://scripts/campus.gd"
## An interpretation of a section of BNU's No. 2 Teaching Building. The wing
## is rotated so +Z is the evacuation stair. Distances are in metres.
const HALL := 1.74
const DEPTH := 3.80
const COLUMNS := [[-2.53,1.50],[1.44,1.28]]
const COURSES := ["教育学","大学物理","英语听力","期末考场","艺术鉴赏","现代文学"]
const POSTS := [
	[-1, 4.36, 0.48, 1.04, true],
	[1, -4.50, 0.55, 2.04, false],
	[1, 3.81, 0.37, 0.54, true],
	[-1,-8.83,0.37,0.51,false]
]
var is_annex := true
var doors: Array[Dictionary] = []
var hunt_points: Array[Vector2] = []

func _init() -> void:
	spawn = Vector2(0.27,11.08)
	spawn_yaw = 0.10
	exit_point = Vector2(0.0,11.53)

func _build_design():
	return load("res://scripts/annex_design.gd").new()

func _build_layout() -> void:
	var outer := HALL+DEPTH*2.0
	for side in [-1.0,1.0]:
		_wall(0,12.0*side,outer*2.0+0.2,0.20)
		_wall(outer*side,0.0,0.20,24.0)
		for z in [-4.0,4.0]:
			_wall((HALL+DEPTH)*side,z,DEPTH*2.0,0.2)
	# Two working doorways per room. The circulation lane is offset toward
	# the front desk. Both doors can be used to break line of sight.
	for id in _ROOMS.size():
		var side := -1.0 if id%2==0 else 1.0
		var z := 8.0-8.0*floorf(id*0.5)
		var center := Vector2((HALL+DEPTH)*side,z)
		var angle := -side*PI*0.5
		var room := {
			"id":id, "number":str(301+id), "name":COURSES[id], "prop":_ROOMS[id][1],
			"layout":0, "annex":true, "center":center, "hide_yaw":angle,
			"bounds":Rect2(center-Vector2(DEPTH,4.0),Vector2(DEPTH*2.0,8.0)),
			"spot":center + Vector2(-2.56,0.0).rotated(-angle),
			"locker":center + Vector2(2.92,3.18).rotated(-angle),
			"hide":center + Vector2(2.92,2.13).rotated(-angle)
		}
		var ends := -4.0
		for j in COLUMNS.size():
			var mid: float = COLUMNS[j][0]
			var half: float = COLUMNS[j][1]*0.5
			var door := center + Vector2(mid,DEPTH).rotated(-angle)
			var start := mid-half
			_wall(HALL*side,z+side*(ends+start)*0.5,0.2,start-ends)
			ends = mid+half
			room["door" if j==0 else "rear"] = door
			doors.append({"pos":door, "room":id,"front":j==0, "side":side, "half":half})
		_wall(HALL*side,z+side*(ends+4.0)*0.5,0.2,4.0-ends)
		rooms.append(room)
		furniture.append([])
		_classroom(room)
		hunt_points.append(Vector2(0.32*side,room.door.y))
	for post in POSTS:
		var depth: float = post[2]
		var width: float = post[3]
		var pos := Vector2(post[0]*(HALL-0.1-depth*0.5),post[1])
		_block(Rect2(pos-Vector2(depth,width)*0.5,Vector2(depth,width)),post[4])
	hunt_points.append(Vector2(0,-11.18))
	hunt_points.append(Vector2(0,10.7))

func _turned(room: Dictionary, kind: String, x: float, z: float, w: float, d: float, tall := false) -> void:
	# Local x is the length of the room. Turn collision and visual axes together.
	_item(room,kind,x,z,d,w,tall)
	furniture[room.id].back().yaw = PI*0.5
	furniture[room.id].back().size = Vector2(w,d)

func _classroom(room: Dictionary) -> void:
	_item(room,"locker",2.92,3.18,1.24,0.80,true)
	_turned(room,"evidence",-2.56,0.0,1.62,0.82)
	_turned(room,"controller",-3.0,-1.85,1.0,0.68)
	for s in [-1,1]:
		_item(room,"radiator",s*1.67,-3.49,1.68,0.3)
		for i in (5 if s<0 else 4):
			var x := -1.24+i*1.03
			_turned(room,"desk",x,s*1.78,2.28,0.56)
			_turned(room,"bench",x+0.465,s*1.78,2.15,0.35)
