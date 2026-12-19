extends Node3D
## Small physical events during the search. Everything lives in the level, not on
## the camera. A note, the journal, or a pause freezes both the marks and audio.

const WATER := preload("res://assets/disturbance_water.gdshader")
const SOAK := preload("res://assets/disturbance_ink.gdshader")
const TRACE := preload("res://assets/disturbance_trace.gdshader")
const SPLASHES := 6
const INTERVAL := 0.272
const MESSAGES := ["别回头", "别出声", "别开灯"]
# Blackboard text is baked on a 1536 × 576 canvas (tests/furniture_bake.gd).
# Positions are the empty areas or blanks in the respective lesson.
const SLATE_CENTERS := [Vector2(205,520),Vector2(215,482),Vector2(1174,312),
	Vector2(236,511),Vector2(660,373),Vector2(246,496)]
const RED_START := [12.0/13.0,12.0/13.0,1.1,12.0/13.0,13.0/15.0,5.0/6.0]
# Original single-line strokes on a 100-unit grid. A tapered ribbon reveals
# each path in writing order. No font files or render-to-texture viewports.
const STROKES := {
	"别":[[9,10,11,41],[9,13,27,11,50,9,47,30,46,37],[11,38,30,36,48,35],
		[31,36,26,55,22,73,15,84,4,94],[11,58,34,54,51,52,47,73,42,87,38,91,28,84],
		[64,20,65,49,63,66],[84,4,86,43,84,88,80,94,67,85]],
	"回":[[10,12,12,50,12,92],[9,15,43,12,89,8,87,37,86,91],
		[33,36,34,66],[33,37,65,32,64,63],[35,63,53,61,66,60],[12,88,57,85,86,84]],
	"头":[[32,7,39,12,46,21],[18,26,29,31,34,37],[62,3,60,37,56,54,47,72,31,85,8,94],
		[6,59,37,55,93,48],[59,66,74,74,89,90]],
	"出":[[17,17,16,43,44,41,79,36],[80,15,79,42],[49,1,48,51,48,88],
		[9,57,9,90,50,85,88,81],[88,54,87,90]],
	"声":[[9,20,48,16,92,11],[52,1,50,33],[17,36,45,33,81,28],
		[26,48,80,42,78,69],[25,45,24,66,20,80,8,95],[52,46,51,64],[23,69,43,66,78,63]],
	"开":[[16,16,40,15,84,10],[5,48,48,43,92,39],[36,15,34,48,32,66,25,81,11,94],
		[68,11,68,57,67,96]],
	"灯":[[10,29,11,39,9,50],[28,5,26,44,21,71,13,83,4,92],[45,21,39,32,27,41],
		[25,56,35,65,43,78],[44,17,69,13,97,11],[74,14,73,44,72,89,67,93,53,86]],
	"到":[[10,15,38,11,51,11],[31,14,9,41,31,37,52,34],[41,24,56,41],
		[5,62,31,55,52,54],[31,41,30,79],[5,88,35,81,58,75],[64,19,65,66],
		[85,3,87,57,84,89,80,94,65,84]]
}

var _campus
var _mixer
var _grain: Texture2D
var _pools: Array[MeshInstance3D] = []
var _spray := MultiMeshInstance3D.new()
var _wall: MeshInstance3D
var _fog: MeshInstance3D
var _writing: MeshInstance3D
var _chalk: MeshInstance3D
var _chalk_age := -1.0
var _has_board := false
var _messages: Array[ArrayMesh] = []
var _lessons: Array[ArrayMesh] = []
var _answers: Array[ArrayMesh] = []
var _seed := 1
var _source := -1
var _kind := 0
var _time := 0.0
var _near_time := 0.0
var _water_age := 20.0
var _count := 0
var _water_cooldown := 0.0
var _writing_age := 20.0
var _writing_count := 0
var _wetness := 0.0
var _wall_tide := 0.0
var _trigger := 0.0
var _seen := false
var _source_active := false
var _room_frame := Transform3D.IDENTITY

func build(campus, mixer = null) -> void:
	if _campus != null:
		return
	name = "Disturbances"
	_campus = campus
	_mixer = mixer
	var noise := FastNoiseLite.new()
	noise.seed = 1973
	noise.noise_type = FastNoiseLite.TYPE_SIMPLEX
	noise.frequency = 0.053
	noise.fractal_octaves = 4
	var tile := noise.get_seamless_image(192,192)
	tile.generate_mipmaps()
	_grain = ImageTexture.create_from_image(tile)
	var surface := PlaneMesh.new()
	surface.size = Vector2(1.19,1.25)
	for i in SPLASHES:
		var pool := _mesh("Water%02d" % i,surface,WATER)
		pool.material_override.set_shader_parameter("phase",float(i)*0.47)
		_pools.append(pool)
	_make_spray()
	var stripe := QuadMesh.new()
	stripe.size = Vector2(1.58,3.28)
	_wall = _mesh("RisingDamp",stripe,SOAK)
	var sheet := QuadMesh.new()
	sheet.size = Vector2(1.04,1.38)
	_fog = _mesh("Condensation",sheet,SOAK)
	_fog.material_override.set_shader_parameter("mist",true)
	for msg in MESSAGES:
		_messages.append(_letters(msg))
		_answers.append(_letters(msg,true))
	_writing = _mesh("CondensedWriting",_messages[0],TRACE)
	_writing.material_override.render_priority = 4
	_lessons = [_letters("到".repeat(13),true),_pulse_train(),_answers[1],
		_tally(),_bronze(),_date()]
	_chalk = _mesh("ThirteenthAnswer",_lessons[0],TRACE)
	_chalk.material_override.set_shader_parameter("chalk",true)
	reset()

func _mesh(title: String, geometry: Mesh, shader: Shader) -> MeshInstance3D:
	var part := MeshInstance3D.new()
	part.name = title
	part.mesh = geometry
	part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mat := ShaderMaterial.new()
	mat.shader = shader
	mat.render_priority = 3
	mat.set_shader_parameter("speckle",_grain)
	part.material_override = mat
	part.visibility_range_end = 18.0
	part.visibility_range_end_margin = 0.8
	add_child(part)
	return part

func _make_spray() -> void:
	var drop := SphereMesh.new()
	drop.radial_segments = 6
	drop.rings = 3
	drop.radius = 0.5
	drop.height = 1.0
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("526d70")
	mat.metallic = 0.82
	mat.roughness = 0.10
	mat.emission_enabled = true
	mat.emission = Color("80a6a9")
	mat.emission_energy_multiplier = 0.45
	_spray.name = "ReverseDrops"
	_spray.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_spray.material_override = mat
	_spray.multimesh = MultiMesh.new()
	_spray.multimesh.transform_format = MultiMesh.TRANSFORM_3D
	_spray.multimesh.mesh = drop
	_spray.multimesh.instance_count = SPLASHES*7
	add_child(_spray)

func _letters(phrase: String, horizontal := false) -> ArrayMesh:
	var builder := SurfaceTool.new()
	builder.begin(Mesh.PRIMITIVE_TRIANGLES)
	for index in phrase.length():
		var strokes: Array = STROKES[phrase[index]]
		var center := Vector2(0.025*sin(5.41*index),0.377*(1-index))
		if horizontal and phrase.length()==3:
			center = Vector2((index-1)*0.21,0.005*sin(index*7.03))
		elif horizontal:
			# A seventh answer spills past the end of the second line. The
			# lamp sits between this corner and the centre of the aisle.
			var column := index if index < 6 else index-6
			center = Vector2((column-3)*0.157,(0.079 if index<6 else -0.069)+0.005*sin(4.9*index))
		for j in strokes.size():
			var path: Array = strokes[j]
			var count := path.size()/2
			var trace := PackedVector2Array()
			for k in count:
				var p := Vector2(path[k*2]-50,50-path[k*2+1])
				p.x -= p.y*0.068
				var size := (0.00132+sin(index*13.07)*0.000095) if horizontal else 0.00348
				if horizontal and phrase.length()==3:
					size = 0.00206
				trace.append(center + p.rotated(0.083*sin(index*1.56+0.5))*size)
			var start := (index + float(j)/strokes.size())/phrase.length()
			var duration := 0.91/float(strokes.size()*phrase.length())
			var stroke_scale := 0.64 if phrase.length()==3 else 0.49
			_ribbon(builder,trace,start,duration,j*7.79+index*19.31,stroke_scale if horizontal else 1.0)
	return builder.commit()

func _pulse_train() -> ArrayMesh:
	# A thirteenth impulse interrupts the normal harmonic trace.
	var builder := SurfaceTool.new()
	builder.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 13:
		var path := PackedVector2Array()
		for j in 19:
			var t := j/18.0
			var x := (6.5-i-t)*0.083
			var y := 0.046*sin(t*TAU)*(0.92+0.17*sin(i*1.82))
			if i==12:
				y = exp(-pow((t-0.45)*8.2,2.0))*0.189 - exp(-pow((t-0.67)*10.0,2.0))*0.123
			path.append(Vector2(x,y))
		_ribbon(builder,path,i/13.0,1.0/13.0,i*4.83,0.59)
	return builder.commit()

func _tally() -> ArrayMesh:
	var builder := SurfaceTool.new()
	builder.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 13:
		var x := -0.48 + 0.374*floorf(i/5.0) + (i%5)*0.078
		var path := PackedVector2Array([Vector2(x,0.106+0.008*sin(i)), Vector2(x-0.028,-0.102+0.017*cos(i))])
		if i%5 == 4:
			path = PackedVector2Array([Vector2(x-0.36,-0.058),Vector2(x-0.04,0.066)])
		_ribbon(builder,path,i/13.0,0.84/13.0,i*5.22,0.71)
	return builder.commit()

func _bronze() -> ArrayMesh:
	# The still life has only two objects. A third one draws itself.
	var strokes := [
		[-2,8,-2,0,2,0,2,8],[-8,8,-5,2,5,2,8,8],[-15,10,-9,9,11,9,15,10],
		[-13,10,-14,25,-19,44], [13,10,15,26,19,44],[-20,43,0,41,20,43],
		[-20,44,-22,61,-23,68],[20,44,22,61,23,68],[-23,67,-18,57,-11,53,0,51,12,53,18,58,23,67],
		[-15,19,-7,18,7,18,15,19],[-17,30,-4,29,17,30],[-5,12,-4,40],[5,12,4,40],
		[-5,34,0,32,6,35],[0,32,0,40]
	]
	return _line_art(strokes,0.0074,34.0)

func _date() -> ArrayMesh:
	# Next day's mark under the backwards-stamped loan dates.
	var strokes := [[-54,-5,-48,-10,-50,11],[-40,-6,-33,-11,-34,10],[-14,-15,-25,14],
		[-8,-4,-1,-11,-2,11],[7,-8,13,-11,20,-9,15,-3,10,0,17,-1,21,4,14,10,7,9],
		[-7,15,10,15,23,13]]
	return _line_art(strokes,0.011,0.0,16.0)

func _line_art(strokes: Array, unit: float, y: float, x := 0.0) -> ArrayMesh:
	var builder := SurfaceTool.new()
	builder.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in strokes.size():
		var path := PackedVector2Array()
		var stroke: Array = strokes[i]
		for k in range(0,stroke.size(),2):
			path.append(Vector2(stroke[k]+x,y-stroke[k+1])*unit)
		_ribbon(builder,path,float(i)/strokes.size(),0.96/strokes.size(),3.41*i,0.61)
	return builder.commit()

func _ribbon(st: SurfaceTool, trace: PackedVector2Array, t0: float, span: float, phase: float, scale_factor: float) -> void:
	var points := PackedVector2Array()
	for i in trace.size()-1:
		var a := trace[i]
		var b := trace[i+1]
		var steps := maxi(2,ceili(a.distance_to(b)/0.012))
		for j in steps:
			points.append(a.lerp(b,float(j)/steps))
	points.append(trace[-1])
	var left := Vector2.ZERO
	var right := Vector2.ZERO
	var last_u := 0.0
	for i in points.size():
		var progress := float(i)/(points.size()-1)
		var side := (points[mini(i+1,points.size()-1)]-points[maxi(i-1,0)]).orthogonal().normalized()
		var weight := (0.018+0.004*sin(i*0.54+phase))*minf(1.0,0.45+sin(progress*PI)*1.42)*scale_factor
		var at := points[i] + side*(sin(phase+i*0.97)*0.00145+cos(i*0.39)*0.0018)
		var a := at+side*weight
		var b := at-side*weight
		var u := t0+span*progress
		if i>0:
			for v: Vector2 in [left,right,a,right,b,a]:
				st.set_uv(Vector2(last_u if v==left or v==right else u, 0.0 if v==left or v==a else 1.0))
				st.set_normal(Vector3.BACK)
				st.add_vertex(Vector3(v.x,v.y,0))
		left = a
		right = b
		last_u = u

func begin(seed_id: int, haunted: int, entity: int) -> void:
	reset()
	if haunted < 0 or haunted >= _campus.rooms.size():
		return
	visible = true
	_seed = seed_id
	_kind = entity
	_source = haunted
	_trigger = 1.58+0.13*posmod(_seed,6)
	var room: Dictionary = _campus.rooms[_source]
	_room_frame = Transform3D(Basis(Vector3.UP,room.hide_yaw),Vector3(room.center.x,0,room.center.y))
	# Classroom panes are shared between the courtyard and the teaching block.
	# Room 301 has a blackboard over the other window in the older wing.
	_fog.transform = _room_frame.translated_local(Vector3(1.119,1.85,-3.706))
	_writing.transform = _room_frame.translated_local(Vector3(1.123,1.86,-3.699))
	_fog.material_override.set_shader_parameter("seed_value",float(posmod(_seed,43))/43.0)
	_has_board = room.get("layout",room.id)==0
	_chalk.layers = 1 | (1<<(_source+4))
	# English listening leaves a blank. The answer repeats the exact words
	# from the glass, even if the prompt has already been washed away.
	_chalk.mesh = _answers[posmod(_seed,MESSAGES.size())] if _source==2 else _lessons[_source]
	_chalk.material_override.set_shader_parameter("red_start",RED_START[_source])
	if room.get("annex",false):
		var offset: Vector2 = SLATE_CENTERS[_source]-Vector2(768,288)
		var location := Vector3(-3.751,1.892-offset.y*1.86/576.0,-offset.x*5.18/1536.0)
		_chalk.transform = _room_frame*Transform3D(Basis(Vector3.UP,PI/2),location)
	else:
		_chalk.transform = _room_frame * Transform3D(Basis.from_scale(Vector3.ONE*0.69),Vector3(-2.54,1.235,-3.398))
	var door := _room_frame.affine_inverse()*Vector3(room.door.x,0.0,room.door.y)
	var side := 1.0 if door.x < -0.5 else -1.0
	_wall.transform = _room_frame.translated_local(door+Vector3(2.45*side,1.70,0.108))
	_wall.material_override.set_shader_parameter("seed_value",float(posmod(_seed,59))/59.0)

func reset() -> void:
	visible = false
	_source = -1
	_time = 0.0
	_near_time = 0.0
	_water_age = 20.0
	_count = 0
	_water_cooldown = 0.0
	_writing_age = 20.0
	_writing_count = 0
	_chalk_age = -1.0
	_wetness = 0.0
	_wall_tide = 0.0
	_seen = false
	_source_active = false
	for child: Node3D in get_children():
		child.hide()

func update(dt: float, state: Dictionary, options: Dictionary) -> void:
	if _source < 0 or dt <= 0.0:
		return
	var quiet: bool = state.phase == "quiet" and not state.hidden
	var flashes: bool = options.get("flashes",true)
	var room: Dictionary = _campus.rooms[_source]
	var pos: Vector2 = state.pos
	var inside: bool = state.room == _source
	var close: bool = inside or (state.room < 0 and (pos.distance_to(room.door)<2.15 or (room.has("rear") and pos.distance_to(room.rear)<2.15)))
	# A player can spawn next to the first door. Do not expend its scripted
	# warning until the pane is actually in front of them or they enter.
	var window := Vector2(_writing.position.x,_writing.position.z)
	var facing: Vector2 = state.get("forward",pos.direction_to(window))
	var looking := facing.dot(pos.direction_to(window))
	var sight: bool = close and looking>(0.54 if inside else 0.77) and _campus.line_of_sight(pos,window)
	var signal_event: bool = "knock" in state.events or "broadcast" in state.events
	_time += dt
	_near_time = _near_time+dt if quiet and (inside or sight) else 0.0
	_water_cooldown = maxf(0.0,_water_cooldown-dt)
	if quiet:
		if (not _seen and _time >= _trigger) or (signal_event and _water_cooldown<=0.0):
			_seen = true
			if not inside:
				_start_water(pos,room)
		if close and not _source_active:
			_source_active = true
			_wall_tide = 1.0
		if _wall_tide <= 0.0 and not _source_active and state.room<0 and pos.distance_to(room.door)<6.1:
			if _campus.line_of_sight(pos,room.door):
				_wall_tide = 0.81
		if signal_event or ("confirm" in state.events):
			_wall_tide = 1.0
		if _near_time>0.30 and _writing_count == 0 and (sight or _near_time>1.48):
			_start_writing()
		elif _source_active and _writing_age>12.0 and signal_event and inside:
			_start_writing()
		if inside and _has_board and _chalk_age < 0.0 and state.get("source_found",false):
			_chalk_age = 0.0
			if _mixer and _writing_age>2.36:
				_mixer.contact("scratch",_chalk.global_position)
	else:
		_wall_tide = 0.0
		_water_age = maxf(_water_age,4.05)
		_writing_age = maxf(_writing_age,7.4)
	_water_age += dt
	_writing_age += dt
	_wall_tide = maxf(0.0,_wall_tide-dt*0.083)
	var target := maxf(_wall_tide,0.58 if quiet and _source_active else 0.0)
	_wetness = move_toward(_wetness,target,dt*(0.37 if quiet else 1.25))
	_wall.visible = _wetness>0.007
	if _wall.visible:
		_wall.material_override.set_shader_parameter("age",_time)
		_wall.material_override.set_shader_parameter("wetness",_wetness)
	_water(flashes,options.get("quality",1)>0)
	_glass()
	if _chalk_age >= 0.0:
		_chalk_age += dt
		if not quiet:
			_chalk_age = maxf(_chalk_age,9.8)
		_chalk.visible = _chalk_age<11.0
		if _chalk.visible:
			_chalk.material_override.set_shader_parameter("written",minf(1.02,_chalk_age/2.47))
			_chalk.material_override.set_shader_parameter("intensity",0.88)
			_chalk.material_override.set_shader_parameter("rinsing",smoothstep(8.0,11.0,_chalk_age))

func _start_water(pos: Vector2, room: Dictionary) -> void:
	# Follow the normal navigation mesh a short distance toward the source.
	# Never point through walls, the central court or another room's furniture.
	var p := pos
	var reached := false
	var target: Vector2 = room.door
	_count = 0
	var travelled := 0.0
	var corner := p
	for step in 48:
		if not reached and p.distance_to(target)<0.33:
			target = room.spot
			reached = true
			corner = p
		if p.distance_squared_to(corner)<0.00001:
			corner = _campus.next_waypoint(p,target)
		var next := p.move_toward(corner,0.275)
		if next.distance_to(p)<0.001:
			break
		travelled += next.distance_to(p)
		p = next
		if travelled < 1.82 + _count*0.69:
			continue
		var pool := _pools[_count]
		var scatter := Vector2.from_angle(_count*7.35+_seed*0.733)*0.163
		var mark: Vector2 = _campus.move_point(p,scatter,0.20)
		pool.position = Vector3(mark.x,0.012,mark.y)
		pool.rotation.y = sin(1.53*_seed+5.7*_count)
		pool.scale = Vector3.ONE*(0.62+0.34*absf(cos(4.18*_count+_kind)))
		_count += 1
		if _count == SPLASHES:
			break
	_water_age = 0.0
	_water_cooldown = 14.0
	if _mixer and _count>0:
		_mixer.contact("backwash",_pools[mini(1,_count-1)].global_position)

func _water(flashes: bool, droplets: bool) -> void:
	if _count==0:
		_spray.hide()
		return
	var n := 0
	for i in _count:
		var pool := _pools[i]
		var age := _water_age-i*INTERVAL
		pool.visible = age > 0.0 and age < 4.25
		if not pool.visible:
			continue
		pool.material_override.set_shader_parameter("age",age)
		pool.material_override.set_shader_parameter("strength",1.0 if flashes else 0.46)
		if not droplets or age<0.58 or age>2.72:
			continue
		for j in 7:
			var rise := (age - 0.67 - 0.083*j)/1.23
			if rise<0.0 or rise>1.0:
				continue
			var phi := TAU*(0.29*i+0.67*j)
			var size := (0.007 + 0.005*absf(sin(phi))) * sin(rise*PI)
			var scale_3d := Vector3(size,size*(1.0+2.6*rise),size)
			var r := 0.105+0.094*cos(phi*4.1)
			var y := (0.18+2.93*rise)*rise
			var origin := pool.position+Vector3(sin(phi)*r,y,cos(phi)*r)
			_spray.multimesh.set_instance_transform(n,Transform3D(Basis.from_scale(scale_3d),origin))
			n += 1
	_spray.multimesh.visible_instance_count = n
	_spray.visible = n>0
	if _water_age>4.25+INTERVAL*SPLASHES:
		_count = 0

func _start_writing() -> void:
	_writing.mesh = _messages[posmod(_seed+_writing_count,_messages.size())]
	_writing_age = 0.0
	_writing_count += 1
	if _mixer:
		_mixer.contact("scratch",_writing.global_position)

func _glass() -> void:
	_fog.visible = _writing_age<8.5
	_writing.visible = _fog.visible
	if not _writing.visible:
		return
	var t := _writing_age
	var strength := smoothstep(0.0,0.51,t)*(1.0-smoothstep(6.41,8.46,t))
	_fog.material_override.set_shader_parameter("wetness",strength)
	_writing.material_override.set_shader_parameter("written",clampf((t-0.11)/2.24,0.0,1.05))
	_writing.material_override.set_shader_parameter("intensity",strength)
	_writing.material_override.set_shader_parameter("rinsing",smoothstep(5.14,7.79,t))
