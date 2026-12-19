extends Node
## Private mixer for The Thirteenth Bell. The source synthesizer is in
## tests/sound_bake.gd. No sampling or signal synthesis on the game thread.

const BANK := {
	"rain": preload("res://assets/audio/rain.res"),
	"lamp": preload("res://assets/audio/lamp.res"),
	"drone": preload("res://assets/audio/drone.res"),
	"pursuit": preload("res://assets/audio/pursuit.res"),
	"static": preload("res://assets/audio/static.res"),
	"presence": preload("res://assets/audio/presence.res"),
	"breath": preload("res://assets/audio/breath.res"),
	"bell": preload("res://assets/audio/bell.res"),
	"thirteenth": preload("res://assets/audio/thirteenth.res"),
	"step0": preload("res://assets/audio/step0.res"),
	"step1": preload("res://assets/audio/step1.res"),
	"step2": preload("res://assets/audio/step2.res"),
	"drag": preload("res://assets/audio/drag.res"),
	"heart": preload("res://assets/audio/heart.res"),
	"knock": preload("res://assets/audio/knock.res"),
	"slam": preload("res://assets/audio/slam.res"),
	"click": preload("res://assets/audio/click.res"),
	"latch": preload("res://assets/audio/latch.res"),
	"paper": preload("res://assets/audio/paper.res"),
	"closet": preload("res://assets/audio/closet.res"),
	"meter": preload("res://assets/audio/meter.res"),
	"confirm": preload("res://assets/audio/confirm.res"),
	"reject": preload("res://assets/audio/reject.res"),
	"tuner": preload("res://assets/audio/tuner.res"),
	"reply": preload("res://assets/audio/reply.res"),
	"surge": preload("res://assets/audio/surge.res"),
	"fall": preload("res://assets/audio/fall.res"),
	"clear": preload("res://assets/audio/clear.res"),
	"broadcast": preload("res://assets/audio/broadcast.res"),
	"rattle": preload("res://assets/audio/rattle.res"),
	"catch": preload("res://assets/audio/catch.res"),
	"exhale": preload("res://assets/audio/exhale.res"),
	"subsides": preload("res://assets/audio/subsides.res"),
	"thunder": preload("res://assets/audio/thunder.res"),
	"backwash": preload("res://assets/audio/backwash.res"),
	"scratch": preload("res://assets/audio/scratch.res")
}
const VOICES := 18
const TITLE_NOTES := [1.0, 0.891, 0.749, 0.667]
enum { MIX, SPACE, LEFT, RIGHT, GHOST }

var _buses: Array[StringName] = []
var _voices: Array[AudioStreamPlayer] = []
var _contacts: Dictionary[String, AudioStreamPlayer3D] = {}
var _ui: AudioStreamPlayer
var _loops: Dictionary[String, AudioStreamPlayer] = {}
var _panner: AudioEffectPanner
var _filter: AudioEffectLowPassFilter
var _obstruction: AudioEffectLowPassFilter
var _hall: AudioEffectReverb
var _rng := RandomNumberGenerator.new()
var _volume := 0.64
var _paused := false
var _menu := false
var _ended := false
var _outcome := ""
var _voice := 0
var _bell_count := 0
var _next_bell := 0.0
var _step_time := 0.0
var _step_id := 0
var _drag_time := 0.0
var _last_source := Vector2.INF
var _storm_time := 0.0
var _heartbeat := 0.0
var _pulse := 0.0
var _effort := 0.0
var _foot := LEFT
var _hidden := false
var _holding := false
var _close := false
var _breath_rest := 0.0
var _rattle_rest := 0.0
var _scanning := false


func start() -> void:
	if not _buses.is_empty() or not is_inside_tree():
		return
	process_mode = Node.PROCESS_MODE_ALWAYS
	set_process(false)
	_rng.randomize()
	# Send environment and directional sounds through the cupboard filter.
	# Player feedback and the score bypass it. Only our own buses are modified.
	var limiter := AudioEffectHardLimiter.new()
	limiter.ceiling_db = -3.0
	limiter.release = 0.14
	_add_bus("Mix", &"Master", limiter)
	_filter = AudioEffectLowPassFilter.new()
	_filter.cutoff_hz = 17800.0
	_add_bus("Space", _buses[MIX], _filter)
	_hall = AudioEffectReverb.new()
	_hall.room_size = 0.58
	_hall.damping = 0.66
	_hall.wet = 0.15
	_hall.dry = 0.94
	AudioServer.add_bus_effect(AudioServer.get_bus_index(_buses[SPACE]), _hall)
	for direction in [-1, 1, 0]:
		var pan := AudioEffectPanner.new()
		pan.pan = direction * 0.14
		_add_bus("Pan%d" % direction, _buses[SPACE], pan)
		if direction == 0:
			_panner = pan
	# Only the source of the disturbance is obstructed by the courtyard
	# and dividing walls. A locker, by contrast, filters the whole hallway.
	_obstruction = AudioEffectLowPassFilter.new()
	_obstruction.cutoff_hz = 17800.0
	AudioServer.add_bus_effect(AudioServer.get_bus_index(_buses[GHOST]), _obstruction)
	if _ui != null:
		# Reattaching a retained scene creates the same bus names. Its
		# existing children can be reused once their playback is reset.
		_reset()
		_menu = false
		set_volume(_volume)
		return
	_ui = _player()
	for i in VOICES:
		_voices.append(_player())
	for id in ["backwash","scratch"]:
		var point := AudioStreamPlayer3D.new()
		add_child(point)
		point.bus = _buses[SPACE]
		point.stream = BANK[id]
		point.unit_size = 4.5
		point.max_distance = 13.0
		point.max_db = -11.0
		point.volume_db = -10.0
		_contacts[id] = point
	for id in BANK:
		var sample: AudioStreamWAV = BANK[id]
		if sample.loop_mode == AudioStreamWAV.LOOP_FORWARD:
			var layer := _player()
			layer.stream = sample
			if id == "presence":
				layer.bus = _buses[GHOST]
			elif id == "lamp" or id == "rain":
				layer.bus = _buses[SPACE]
			_loops[id] = layer
	set_volume(_volume)


func _add_bus(tag: String, target: StringName, effect: AudioEffect) -> void:
	var id := AudioServer.bus_count
	var bus_name := StringName("NightBell_%d_%s" % [get_instance_id(), tag])
	AudioServer.add_bus()
	AudioServer.set_bus_name(id, bus_name)
	AudioServer.set_bus_send(id, target)
	AudioServer.add_bus_effect(id, effect)
	_buses.append(bus_name)


func _player() -> AudioStreamPlayer:
	var player := AudioStreamPlayer.new()
	add_child(player)
	player.bus = _buses[MIX]
	player.volume_db = -80.0
	return player


func set_volume(value: float) -> void:
	_volume = clampf(value, 0.0, 1.0)
	if _buses.is_empty():
		return
	var index := AudioServer.get_bus_index(_buses[MIX])
	AudioServer.set_bus_volume_db(index, linear_to_db(maxf(0.0001, _volume)))
	AudioServer.set_bus_mute(index, _volume <= 0.0)
	if _volume <= 0.0:
		_stop_players()


func set_paused(paused: bool) -> void:
	if paused == _paused:
		return
	_paused = paused
	for player in _voices:
		player.stream_paused = _paused
	for layer in _loops.values():
		layer.stream_paused = _paused
	for point in _contacts.values():
		point.stream_paused = _paused


func contact(id: String, position: Vector3) -> void:
	if _menu or _paused or _ended or _volume <= 0.0 or not _contacts.has(id):
		return
	var point := _contacts[id]
	point.global_position = position
	point.pitch_scale = _rng.randf_range(0.95,1.04)
	point.play()


func set_menu(enabled: bool) -> void:
	if _buses.is_empty() or _menu == enabled:
		return
	_reset()
	_menu = enabled
	set_process(_menu)


func begin_case() -> void:
	# Also called when retrying a case directly from its result screen.
	if _buses.is_empty():
		return
	_reset()
	_menu = false
	set_process(false)


func _reset() -> void:
	set_paused(false)
	_stop_players()
	_ended = false
	_outcome = ""
	_filter.cutoff_hz = 17800.0
	_obstruction.cutoff_hz = 17800.0
	_panner.pan = 0.0
	_hall.wet = 0.15
	_bell_count = 0
	_next_bell = 0.32
	_step_time = 0.09
	_drag_time = 0.0
	_last_source = Vector2.INF
	_storm_time = _rng.randf_range(12.5, 21.5)
	_heartbeat = 0.0
	_pulse = 0.0
	_effort = 0.0
	_foot = LEFT
	_hidden = false
	_holding = false
	_close = false
	_breath_rest = 0.0
	_rattle_rest = 0.0
	_scanning = false


func _stop_players() -> void:
	_ui.stop()
	for point in _contacts.values():
		point.stop()
	for player in _voices:
		player.stop()
	for layer in _loops.values():
		layer.stop()
		layer.volume_db = -80.0


func finish(outcome: String) -> void:
	if _buses.is_empty() or not _outcome.is_empty():
		return
	if not _ended:
		_reset()
		_menu = false
		set_process(false)
		_ended = true
	# The last frame may be received before the report is assembled.
	# In that case stop world sounds now and let the report resolve once.
	_outcome = outcome
	match outcome:
		"dead":
			_play("fall", 0.66)
		"correct":
			_play("clear", 0.45)
		"wrong":
			_play("thirteenth", 0.44, 0.75, SPACE)
			_play("reject", 0.15, 0.74)
		"escape":
			_play("latch", 0.36, 0.92)
			_play("subsides", 0.30, 0.82)


func shutdown() -> void:
	# The audio thread drains its playback queue on the following mixes.
	# Call before quitting when the mixer has been active this frame.
	set_process(false)
	_menu = false
	_ended = true
	if _ui != null:
		_stop_players()


func _exit_tree() -> void:
	shutdown()
	# Bus indices can change if a different scene has also created a mixer.
	for i in range(_buses.size() - 1, -1, -1):
		var index := AudioServer.get_bus_index(_buses[i])
		if index > 0:
			AudioServer.remove_bus(index)
	_buses.clear()


func _layer(id: String, level: float, dt: float, rate := 5.0, pitch := 1.0) -> void:
	if _volume <= 0.0:
		return
	var player := _loops[id]
	if not player.playing and level <= 0.0:
		return
	var vol := lerpf(player.volume_linear, level, 1.0 - exp(-dt * rate))
	if vol < 0.0003 and level <= 0.0:
		player.stop()
		return
	player.volume_linear = vol
	player.pitch_scale = pitch
	if not player.playing:
		player.play()


func _play(id: String, level: float, pitch := 1.0, route := MIX, ui := false) -> void:
	if _volume <= 0.0 or level <= 0.0 or (_paused and not ui):
		return
	var player := _ui
	if not ui:
		# A long bell may span dozens of short steps, beeps and heartbeats.
		# Prefer a finished voice. Round-robin stealing is a last resort.
		for i in VOICES:
			var candidate := (_voice + i) % VOICES
			if not _voices[candidate].playing:
				_voice = candidate
				break
		player = _voices[_voice]
		_voice = (_voice + 1) % VOICES
	player.stream = BANK[id]
	player.bus = _buses[route]
	player.pitch_scale = pitch
	player.volume_linear = level
	player.play()


func cue(id: String) -> void:
	if _buses.is_empty():
		return
	# These sounds remain interactive while the case simulation is paused.
	match id:
		"click":
			_play("click", 0.19, 1.16, MIX, true)
		"paper":
			_play("paper", 0.28, _rng.randf_range(0.96, 1.08), MIX, true)
		"switch":
			_play("latch", 0.31, _rng.randf_range(0.93, 1.08), MIX, true)
		"light":
			_play("click", 0.32, 0.72, MIX, true)
		"confirm":
			_play("confirm", 0.21, 1.0, MIX, true)
		"reject":
			_play("reject", 0.16, 1.0, MIX, true)
		_:
			if not _ended and not _menu:
				_event(id, 1.0)


func _event(id: String, near: float) -> void:
	# Rules send edge-triggered events. Do not repeat a ringing bell on every
	# frame of a warning, or cut off the recorded response with the UI player.
	match id:
		"knock":
			_play("knock", 0.25 + 0.36 * near, _rng.randf_range(0.86, 1.04), GHOST)
		"broadcast":
			_play("broadcast", 0.16 + 0.19 * near, _rng.randf_range(0.95, 1.02), GHOST)
		"bell":
			_play("bell", 0.48, 0.89, SPACE)
		"thirteenth":
			_play("thirteenth", 0.56, 0.97, SPACE)
		"slam":
			_play("slam", 0.31 + 0.29 * near, 0.91, GHOST)
		"surge":
			_play("surge", 0.36, 0.97, SPACE)
		"tuner":
			_play("tuner", 0.24)
		"reply":
			_play("reply", 0.49, _rng.randf_range(0.88, 0.96))
		"confirm":
			_play("confirm", 0.23)
		"reject":
			_play("reject", 0.15)
		"clear":
			_play("subsides", 0.43)


func _process(dt: float) -> void:
	if not _menu or _paused:
		return
	_layer("rain", 0.14, dt)
	_layer("drone", 0.154, dt, 1.5)
	_layer("lamp", 0.027, dt)
	_weather(dt)
	_next_bell -= dt
	if _next_bell > 0:
		return
	# Three four-note phrases. After a conspicuous pause, a fractured 13th toll.
	if _bell_count < 12:
		var pitch: float = TITLE_NOTES[_bell_count % 4]
		_play("bell", 0.23 if _bell_count == 0 else 0.14, pitch * 0.75, SPACE)
		_bell_count += 1
		_next_bell = 3.7 if _bell_count % 4 == 0 else 1.85
	else:
		_play("thirteenth", 0.34, 0.86, SPACE)
		_bell_count = 0
		_next_bell = 19.0


func _weather(dt: float) -> void:
	_storm_time -= dt
	if _storm_time <= 0.0:
		_play("thunder", 0.25, _rng.randf_range(0.84, 1.07), SPACE)
		_storm_time = _rng.randf_range(23.0, 43.0)


func update(dt: float, state: Dictionary) -> void:
	if _buses.is_empty() or _paused or _menu or _ended or dt <= 0.0:
		return
	dt = minf(dt, 0.2)
	var phase: String = state.get("phase", "quiet")
	if phase == "dead" or phase == "finished":
		finish("dead" if phase == "dead" else "")
		return
	var hunt := phase == "hunt"
	var warning := phase == "warning"
	var threat := clampf(float(state.get("threat", 0)), 0, 1)
	var pressure := maxf(threat, 0.84 if hunt else (0.47 if warning else 0.0))
	var distance := maxf(0.0, float(state.get("ghost_distance", 50.0)))
	var near := 1.0 / (1.0 + distance * 0.23)
	var hidden: bool = state.get("hidden", false)
	var moving: bool = state.get("moving", false) and not hidden
	var running: bool = state.get("running", false) and moving
	var crouch: bool = state.get("crouch", false)
	var holding: bool = state.get("holding_breath", false)
	var room: int = state.get("room", -1)
	var pan := clampf(float(state.get("ghost_pan", 0.0)), -1.0, 1.0)
	var blocked: bool = state.get("ghost_occluded", false)
	var source: Vector2 = state.get("ghost_pos", Vector2.INF)
	var behind := 0.0
	if source.is_finite() and state.has("pos") and state.has("forward"):
		var direction: Vector2 = state.pos.direction_to(source)
		behind = maxf(0.0, -direction.dot(state.forward))
	_panner.pan = lerpf(_panner.pan, pan * 0.81, 1.0 - exp(-dt * 26.0))
	var direct := lerpf(8400.0 + 9400.0 * near, 4550.0, behind)
	var cutoff := 1680.0 + 1200.0 * near if blocked else direct
	_obstruction.cutoff_hz = lerpf(_obstruction.cutoff_hz, cutoff, 1.0 - exp(-dt * 13.0))
	_filter.cutoff_hz = lerpf(_filter.cutoff_hz, 1050.0 if hidden else 17800.0, 1.0 - exp(-dt * 14.0))
	_hall.wet = lerpf(_hall.wet, 0.21 if room < 0 else 0.11, 1.0 - exp(-dt * 4.5))
	for event in state.get("events", []):
		_event(event, near)
	_locker(dt, hidden, holding, state.get("hold_needed", false))
	if phase == "quiet" and pressure < 0.24 and not hidden:
		_weather(dt)
	_layer("rain", 0.14 if room < 0 else 0.103, dt)
	_layer("lamp", 0.024 if room < 0 else 0.042, dt, 3.5, 1.0 + room * 0.004)
	_layer("drone", 0.038 + pressure * (0.042 if hidden else 0.091), dt, 2.3, 0.92)
	var music := 0.063 if _close else (0.13 if hidden else 0.22)
	_layer("pursuit", music if hunt else 0.0, dt, 4.6)
	var specter := (0.087 + 0.397 * near) if hunt else (0.16 * near if warning else 0.0)
	var presence := specter * (0.73 if blocked else 1.0) * (0.65 if _close else 1.0)
	_layer("presence", presence, dt, 7.0, 0.89 + near * 0.16)
	_effort = move_toward(_effort, 1.0 if running else 0.0, dt * (0.66 if running else 0.17))
	var breath := maxf(_effort, pressure)
	_layer("breath", 0.0 if holding else 0.21 * breath, dt, 20.0 if holding else 5.5, 0.96 + breath * 0.44)
	if moving:
		_step_time -= dt
		if _step_time <= 0.0:
			_step_id = (_step_id + _rng.randi_range(1, 2)) % 3
			_play("step%d" % _step_id, 0.085 if crouch else (0.34 if running else 0.23),
				_rng.randf_range(0.9, 1.08), _foot)
			_foot = RIGHT if _foot == LEFT else LEFT
			_step_time = (0.61 if crouch else (0.285 if running else 0.432)) * _rng.randf_range(0.97, 1.03)
	else:
		_step_time = 0.07
	if hunt:
		# The disturbance can stop to listen. Travel, rather than a fixed
		# timer, drives impacts so a fast pursuit sounds different too.
		var travel := dt
		if source.is_finite() and _last_source.is_finite():
			travel = minf(dt * 1.8, source.distance_to(_last_source) / 2.7)
		_last_source = source
		_drag_time -= travel
		if _drag_time <= 0.0:
			_play("drag", (0.067 + 0.44 * near) * (0.7 if blocked else 1.0),
				_rng.randf_range(0.81, 0.97), GHOST)
			_drag_time = 0.55 - near * 0.185
	else:
		_drag_time = 0.1
		_last_source = Vector2.INF
	var heart := maxf(pressure, _effort * 0.65)
	if heart > 0.19:
		_heartbeat -= dt
		if _heartbeat <= 0.0:
			_play("heart", 0.31 * heart + (0.041 if holding else 0.0), 0.88 + heart * 0.33)
			_heartbeat = 1.04 - heart * 0.625
	else:
		_heartbeat = 0.0
	_instrument(dt, state, hidden or hunt)


func _locker(dt: float, hidden: bool, holding: bool, close: bool) -> void:
	_breath_rest = maxf(0.0, _breath_rest - dt)
	_rattle_rest = maxf(0.0, _rattle_rest - dt)
	if hidden != _hidden:
		_play("closet", 0.39, 0.91 if hidden else 1.12)
	if hidden and close and not _close and _rattle_rest <= 0.0:
		# Local contact with the door transmits directly to the player even
		# when the muffled external source is behind them or out of sight.
		_play("rattle", 0.46, 0.96)
		_rattle_rest = 1.45
	if holding != _holding and _breath_rest <= 0.0:
		_play("catch" if holding else "exhale", 0.22 if holding else 0.28)
		_breath_rest = 0.35
	_hidden = hidden
	_holding = holding
	_close = hidden and close


func _instrument(dt: float, state: Dictionary, offline: bool) -> void:
	var tool: int = state.get("tool", 0)
	var strength := clampf(float(state.get("signal", 0.0)), 0, 1)
	var scanning: bool = state.get("scan", false) and not offline
	if scanning and not _scanning and (tool == 1 or tool == 3):
		_play("click", 0.17, 0.88 if tool == 1 else 1.36)
	_scanning = scanning
	var hiss := 0.0
	if tool == 2 and not offline:
		hiss = (0.101 if scanning else 0.018) + strength * 0.032
	elif tool == 3 and scanning:
		hiss = 0.049
	_layer("static", hiss, dt, 16.0, 1.32 if tool == 3 else 1.0)
	if tool == 0 and not offline and (strength > 0.13 or scanning):
		_pulse -= dt
		if _pulse <= 0.0:
			_play("meter", 0.055 + 0.078 * strength, 0.71 + 0.29 * strength)
			_pulse = 0.19 + (1.0 - strength) * 1.02
	else:
		_pulse = 0.0
