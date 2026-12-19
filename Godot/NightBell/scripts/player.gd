extends RefCounted
## Movement, line-of-sight interactions and the values passed to Investigation.
## All gameplay positions are (x, z) in the campus plan, with -Z pointing north.

const RADIUS := 0.26
const LOOK_LIMIT := 1.39
var campus
var pos := Vector2.ZERO
var yaw := 0.0
var pitch := 0.0
var tool := 0
var flashlight := true
var hidden := false
var locker_id := -1
var stamina := 1.0
var tired := false
var running := false
var moving := false
var crouch := false
var scanning := false
var inspecting := false
var holding := false
var stride := 0.0
var walk := 0.0
var strafe := 0.0
var eye := 1.60
var _lamp_before := true
var _entry_point := Vector2.ZERO
var _entry_yaw := 0.0
var _entry_pitch := 0.0
var _recovery := 0.0

func start(level) -> void:
	campus = level
	pos = campus.spawn
	yaw = campus.spawn_yaw
	pitch = -0.056

func direction() -> Vector2:
	return Vector2(-sin(yaw),-cos(yaw))

func look(delta: Vector2, settings: Dictionary) -> void:
	var gain: float = (0.00047 + 0.0048 * settings.sensitivity) * (0.75 if inspecting else 1.0)
	yaw = wrapf(yaw - delta.x * gain, -PI, PI)
	pitch = clampf(pitch + (delta.y if settings.invert_y else -delta.y)*gain, -LOOK_LIMIT, LOOK_LIMIT)
	if hidden:
		var middle: float = campus.rooms[locker_id].hide_yaw
		yaw = middle + clampf(angle_difference(middle,yaw),-0.74,0.74)
		pitch = clampf(pitch,-0.32,0.32)

func step(dt: float, intent: Dictionary) -> void:
	var axis: Vector2 = intent.get("axis", Vector2.ZERO)
	axis = Vector2.ZERO if hidden else axis.limit_length(1.0)
	var fwd := direction()
	crouch = not hidden and intent.get("crouch",false)
	scanning = not hidden and intent.get("scan",false)
	holding = hidden and intent.get("hold",false)
	inspecting = not hidden and intent.get("inspect",false)
	running = not (tired or crouch or inspecting or scanning) and axis.y < -0.05 and intent.get("sprint",false)
	var speed := 4.75 if running else (1.44 if crouch else 2.72)
	if inspecting or scanning:
		speed *= 0.68
	var desired := (Vector2(-fwd.y,fwd.x)*axis.x - fwd*axis.y) * speed * dt
	var before := pos
	if not desired.is_zero_approx():
		pos = campus.move_point(pos,desired,RADIUS)
	var travel := before.distance_to(pos)
	moving = travel > 0.00001
	running = running and moving
	if running:
		stamina = maxf(0.0, stamina-dt*0.235)
		_recovery = 1.15
		if stamina <= 0.0:
			tired = true
	else:
		_recovery = maxf(0.0,_recovery-dt)
		if _recovery == 0.0:
			stamina = minf(1.0,stamina+dt*(0.23 if not moving else 0.15))
		if stamina >= 0.28:
			tired = false
	stride = fposmod(stride + travel*(2.42 if running else 2.8), TAU)
	strafe = axis.x if moving else 0.0
	walk = lerpf(walk, (1.38 if running else (0.55 if crouch else 1.0)) if moving else 0.0,1.0-exp(-dt*11.0))
	eye = lerpf(eye, 1.08 if crouch else 1.60, 1.0-exp(-dt*12.8))

func packet() -> Dictionary:
	return {
		"pos":pos, "forward":direction(), "tool":tool, "scan":scanning, "moving":moving,
		"running":running, "crouch":crouch, "hidden":hidden, "hold_breath":holding,
		"flashlight":flashlight, "pitch":pitch, "eye":eye
	}

func locker_near() -> int:
	if hidden:
		return locker_id
	var id: int = campus.room_at(pos)
	if id < 0:
		return -1
	var r: Dictionary = campus.rooms[id]
	if pos.distance_to(r.locker) > 2.02:
		return -1
	# Check the nearest visible surface, not an artificial spot in front of
	# the cabinet. Approaching from the rear classroom door is a side approach.
	var local: Vector2 = (pos-r.locker).rotated(r.hide_yaw)
	var nearest := local.clamp(Vector2(-0.62,-0.40),Vector2(0.62,0.40))
	var surface: Vector2 = r.locker+nearest.rotated(-r.hide_yaw)
	var reach := campus.move_point(pos,surface-pos,0.045) as Vector2
	return id if reach.distance_to(surface)<0.08 else -1

func toggle_locker() -> bool:
	var id := locker_near()
	if id < 0:
		return false
	var r: Dictionary = campus.rooms[id]
	hidden = not hidden
	locker_id = id if hidden else -1
	if hidden:
		_entry_point = pos
		_entry_yaw = yaw
		_entry_pitch = pitch
		pos = r.hide
		yaw = r.hide_yaw
		pitch = -0.04
		_lamp_before = flashlight
		flashlight = false
	else:
		pos = _entry_point
		yaw = _entry_yaw
		pitch = _entry_pitch
		flashlight = _lamp_before
	moving = false
	running = false
	scanning = false
	crouch = false
	inspecting = false
	holding = false
	walk = 0.0
	return true

func eye_position(motion: float, clock: float) -> Vector3:
	if hidden:
		var room: Dictionary = campus.rooms[locker_id]
		var slit: Vector2 = room.locker.move_toward(room.hide, 0.445)
		return Vector3(slit.x,1.47,slit.y)
	var offset := motion * (0.019*walk*cos(stride*2.0) + 0.004*sin(clock*2.41))
	return Vector3(pos.x,eye+offset,pos.y)
