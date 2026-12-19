extends SceneTree
## Test the actual Godot mixer without playing through a speaker.
## godot --headless --audio-driver Dummy --path . --script res://tests/sound_test.gd
## Optional: append -- F:/astra/build/sound-preview.wav to keep the gameplay mix.
## The preview excludes the subsequent mute and maximum-volume stress tests.

const Sound := preload("res://scripts/sound.gd")
var sound := Sound.new()
var capture := AudioEffectCapture.new()
var history := PackedVector2Array()
var failures := 0
var max_peak := 0.0
var save_path := ""


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, message: String) -> void:
	if not condition:
		failures += 1
		push_error(message)


func _bank() -> void:
	var total := 0
	for id in Sound.BANK:
		var stream: AudioStreamWAV = Sound.BANK[id]
		var bytes := stream.data
		total += bytes.size()
		var stride := 4 if stream.stereo else 2
		_check(stream.resource_name == id, "Wrong audio resource for " + id)
		_check(stream.mix_rate == 24000 and stream.format == AudioStreamWAV.FORMAT_16_BITS,
			"Invalid PCM format " + id)
		_check(bytes.size() > 100 and bytes.size() % stride == 0, "Invalid PCM length " + id)
		var peak := 0
		for i in range(0, bytes.size(), 2):
			peak = maxi(peak, absi(bytes.decode_s16(i)))
		_check(peak >= 24000 and peak < 31000, "Silent or clipped source " + id)
		if stream.loop_mode == AudioStreamWAV.LOOP_FORWARD:
			_check(stream.loop_begin == 0 and stream.loop_end * stride == bytes.size(),
				"Bad loop points " + id)
		else:
			_check(bytes.decode_s16(0) == 0 and bytes.decode_s16(bytes.size() - 2) == 0,
				"Discontinuous one-shot " + id)
	print("sound: %d streams, %d PCM bytes" % [Sound.BANK.size(), total])


func _recent(id: String) -> bool:
	for voice in sound._voices:
		if voice.playing and voice.stream == Sound.BANK[id]:
			return true
	return false


func _record(label: String, seconds: float, state: Dictionary = {}) -> Vector2:
	# Audio advances on its own thread. Drive the simulation off recorded frame
	# counts so a slow frame or a busy CI runner cannot re-trigger an event.
	var rate := AudioServer.get_mix_rate()
	var target := roundi(seconds * rate)
	var frames := PackedVector2Array()
	var data := state.duplicate()
	var deadline := Time.get_ticks_msec() + roundi(seconds * 2000.0) + 3000
	capture.clear_buffer()
	while frames.size() < target:
		if Time.get_ticks_msec() > deadline:
			_check(false, "Audio capture timeout " + label)
			quit(1)
			return Vector2.ZERO
		await process_frame
		var available := capture.get_frames_available()
		if available <= 0:
			continue
		frames.append_array(capture.get_buffer(available))
		if not data.is_empty():
			sound.update(float(available) / rate, data)
			data["events"] = []
	var sum := Vector2.ZERO
	var peak := 0.0
	for frame in frames:
		sum += frame * frame
		peak = maxf(peak, maxf(absf(frame.x), absf(frame.y)))
	var rms := Vector2(sqrt(sum.x / frames.size()), sqrt(sum.y / frames.size()))
	_check(rms.is_finite() and peak <= 0.73, "Bad output level " + label)
	max_peak = maxf(peak, max_peak)
	print("sound: %-13s rms L%.4f R%.4f  peak %.3f" % [label, rms.x, rms.y, peak])
	if not save_path.is_empty() and not label in ["mute fade", "muted", "full volume"]:
		history.append_array(frames)
	return rms


func _save() -> void:
	var pcm := PackedByteArray()
	pcm.resize(history.size() * 4)
	for i in history.size():
		pcm.encode_s16(i * 4, roundi(history[i].x * 32767))
		pcm.encode_s16(i * 4 + 2, roundi(history[i].y * 32767))
	var stream := AudioStreamWAV.new()
	stream.data = pcm
	stream.mix_rate = roundi(AudioServer.get_mix_rate())
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.stereo = true
	_check(stream.save_to_wav(save_path) == OK, "Cannot save capture " + save_path)


func _run() -> void:
	if OS.get_cmdline_user_args():
		save_path = OS.get_cmdline_user_args()[0]
	_bank()
	var initial_count := AudioServer.bus_count
	var initial_gain := AudioServer.get_bus_volume_db(0)
	root.add_child(sound)
	sound.start()
	sound.start()
	sound._rng.seed = 13
	_check(AudioServer.bus_count == initial_count + 5, "Idempotent start")
	_check(sound._loops.size() == 7, "Expected seven ambience layers")
	var other := Sound.new()
	root.add_child(other)
	other.start()
	var children := other.get_child_count()
	other.set_menu(true)
	root.remove_child(other)
	root.add_child(other)
	other.start()
	_check(other.get_child_count() == children, "Duplicated players after reattaching scene")
	other.free()
	_check(AudioServer.bus_count == initial_count + 5, "Secondary mixer leaked buses")
	capture.buffer_length = 1.0
	var tap := AudioServer.get_bus_effect_count(0)
	AudioServer.add_bus_effect(0, capture)
	sound.set_menu(true)
	var menu := await _record("title", 1.12)
	_check(menu.length() > 0.005 and sound._bell_count == 1, "Title mix and first bell")
	sound._voice = 0
	sound._play("meter", 0.04)
	_check(_recent("bell") and _recent("meter"), "Short sound cut off sustained bell")
	sound.set_volume(0.0)
	for i in 11:
		sound._next_bell = 0.0
		sound._process(0.016)
	_check(sound._bell_count == 12, "Missing phrase in title score")
	sound.set_volume(0.64)
	sound._next_bell = 0.0
	sound._process(0.016)
	_check(_recent("thirteenth") and sound._bell_count == 0, "Missing thirteenth toll")
	sound._storm_time = 0.0
	sound._weather(0.016)
	_check(_recent("thunder"), "Missing outdoor ambience")
	sound.begin_case()
	var quiet := {"room": 1, "ghost_pan": -1.0, "ghost_distance": 5.0}
	var idle := await _record("quiet", 0.72, quiet)
	_check(idle.length() > 0.002, "Background is silent")
	quiet.events = ["knock"]
	var left := await _record("left knock", 1.02, quiet)
	quiet.ghost_pan = 1.0
	quiet.events = []
	await _record("turn", 0.32, quiet)
	quiet.events = ["knock"]
	var right := await _record("right knock", 1.02, quiet)
	_check(left.x > left.y * 1.25 and right.y > right.x * 1.25, "Reversed or absent panning")
	quiet.ghost_occluded = true
	quiet.events = ["broadcast"]
	quiet.moving = true
	await _record("hallway", 1.94, quiet)
	_check(sound._obstruction.cutoff_hz < 3200, "Wall occlusion missing")
	var scan := {"scan": true, "tool": 2, "signal": 0.97, "events": ["tuner"]}
	await _record("recorder", 0.78, scan)
	_check(sound._loops.static.playing, "Recorder hiss missing")
	scan.events = ["reply", "confirm"]
	await _record("response", 1.79, scan)
	sound.set_paused(true)
	sound.cue("paper")
	_check(sound._ui.playing and sound._loops.static.stream_paused, "Menu sound during pause")
	await _record("paused", 0.52, {"phase": "dead"})
	_check(not sound._ended, "Paused simulation advanced")
	sound.set_paused(false)
	var danger := {"phase": "warning", "events": ["bell", "surge"], "threat": 0.75, "moving": true,
		"running": true, "ghost_pan": 0.7, "ghost_distance": 6.5}
	await _record("warning", 1.29, danger)
	danger.events = ["thirteenth", "slam"]
	danger.phase = "hunt"
	danger.ghost_distance = 3.42
	var hunt := await _record("pursuit", 1.19, danger)
	_check(hunt.length() > idle.length() * 1.7 and sound._loops.pursuit.playing, "Hunt mix")
	danger.events = []
	danger.hidden = true
	await _record("locker", 0.63, danger)
	_check(sound._filter.cutoff_hz < 1190 and sound._hidden, "Locker filter missing")
	danger.hold_needed = true
	danger.ghost_distance = 1.42
	danger.pos = Vector2.ZERO
	danger.forward = Vector2.UP
	danger.ghost_pos = Vector2(0.0, 1.42)
	danger.ghost_pan = 0.0
	await _record("contact", 0.53, danger)
	_check(_recent("rattle"), "Locker contact signal missing")
	var stopped_at := sound._drag_time
	danger.holding_breath = true
	var hush := await _record("hold breath", 1.38, danger)
	_check(not sound._loops.breath.playing, "Holding breath did not suppress breathing")
	_check(hush.length() < hunt.length() and stopped_at == sound._drag_time,
		"Stationary disturbance should stop moving and quieten")
	_check(sound._obstruction.cutoff_hz < 4900.0, "Behind-listener filter missing")
	await _record("relief", 1.06, {"phase": "quiet", "events": ["clear"]})
	_check(sound._filter.cutoff_hz > 17000, "Locker effect persisted")
	sound.update(0.016, {"phase": "finished"})
	sound.finish("correct")
	sound.finish("wrong")
	_check(sound._ended and _recent("clear") and not _recent("reject"), "One result per case")
	await _record("identified", 3.40)
	for outcome in ["escape", "wrong", "dead"]:
		sound.begin_case()
		sound.update(0.15, {"phase": "hunt", "ghost_distance": 0.8})
		_check(not sound._ended and sound._loops.pursuit.playing, "Restart from result")
		if outcome == "dead":
			sound.update(0.013, {"phase": "dead"})
		else:
			sound.finish(outcome)
		_check(sound._ended and sound._outcome == outcome, "Outcome " + outcome)
		for layer in sound._loops.values():
			_check(not layer.playing, "Loop survived result " + outcome)
	sound.set_menu(true)
	sound.set_volume(0)
	await _record("mute fade", 0.24)
	var mute := await _record("muted", 0.35)
	_check(mute.length() < 0.0001, "Mute leaked audio")
	# At the loudest setting the near-field hunt and a slamming door must
	# stay below the limiter ceiling, even in the louder of the two ears.
	sound.begin_case()
	sound.set_volume(1.0)
	var loud := await _record("full volume", 1.26, {"phase": "hunt", "ghost_pan": 1.0,
		"threat": 1.0, "moving": true, "running": true, "ghost_distance": 0.7,
		"events": ["slam", "thirteenth"]})
	_check(loud.length() > 0.07, "Unmute did not restore audio")
	_check(AudioServer.get_bus_volume_db(0) == initial_gain, "Master gain was modified")
	_check(capture.get_discarded_frames() == 0, "Audio capture overflow")
	sound.shutdown()
	# The dummy audio driver, like a hardware driver, consumes asynchronous
	# stop commands on a later audio buffer rather than on this script frame.
	await create_timer(0.12).timeout
	AudioServer.remove_bus_effect(0, tap)
	sound.free()
	_check(AudioServer.bus_count == initial_count, "Mixer left global busses behind")
	if not save_path.is_empty():
		_save()
	print("sound: %d failures, peak %.3f" % [failures, max_peak])
	quit(1 if failures else 0)
