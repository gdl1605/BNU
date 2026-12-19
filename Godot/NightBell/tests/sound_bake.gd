extends SceneTree
## Rebuild the original PCM sound bank in the editor distribution with
## godot --headless --path . --script res://tests/sound_bake.gd
## No sample packs, microphone access, network requests or plug-ins.

const RATE := 24000
const FOLDER := "res://assets/audio/"
const OVERLAP := 0.28

var _samples := PackedFloat32Array()
var _rng := RandomNumberGenerator.new()
var _loop := false
var _count := 0
var _failed := false


func _initialize() -> void:
	var error := DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(FOLDER))
	if error != OK:
		push_error("Cannot create audio folder: %s" % error_string(error))
		quit(1)
		return
	_ambience()
	_bells()
	_steps()
	_gear()
	_voices()
	_cues()
	_wing()
	_water_and_glass()
	print("NightBell: wrote %d audio streams." % _count)
	quit(1 if _failed else 0)


func _begin(seconds: float, looped := false) -> void:
	_loop = looped
	_samples.resize(roundi(RATE * (seconds + (OVERLAP if looped else 0.0))))
	_samples.fill(0.0)
	_rng.seed = 130541 + _count


func _tone(at: float, duration: float, frequency: float, level: float,
		decay := 5.0, attack := 0.003, glide := 0.0, phase := 0.0) -> void:
	var start := roundi(at * RATE)
	var end := mini(start + roundi(duration * RATE), _samples.size())
	var inverse := 1.0 / duration
	var rise := 1.0 / attack
	var fall := 1.0 / minf(duration * 0.15, 0.085)
	for i in range(start, end):
		var t := float(i - start) / RATE
		var env := minf(1.0, minf(t * rise, (duration - t) * fall)) * exp(-decay * t * inverse)
		_samples[i] += level * env * sin(TAU * (frequency + 0.5 * glide * t * inverse) * t + phase)


func _noise(at: float, duration: float, low: float, high: float, level: float,
		decay := 4.0, attack := 0.005, flutter := 0.0) -> void:
	# Band-pass noise with a controllable flutter, from mains hum to breath.
	var start := roundi(at * RATE)
	var end := mini(start + roundi(duration * RATE), _samples.size())
	var lp := 1.0 - exp(-TAU * high / RATE)
	var hp := 1.0 - exp(-TAU * low / RATE)
	var gain := level / sqrt(lp)
	var rise := 1.0 / attack
	var fall := 1.0 / minf(duration * 0.28, 0.55)
	var a := 0.0
	var b := 0.0
	for i in range(start, end):
		var t := float(i - start) / RATE
		a += lp * (_rng.randf_range(-1.0, 1.0) - a)
		b += hp * (a - b)
		var env := minf(1.0, minf(t * rise, (duration - t) * fall)) * exp(-decay * t / duration)
		if flutter > 0.0:
			env *= 0.58 + 0.42 * sin(t * TAU * flutter)
		_samples[i] += gain * env * (a - b)


func _echo(delay: float, gain: float) -> void:
	var offset := roundi(delay * RATE)
	for i in range(offset, _samples.size()):
		_samples[i] += _samples[i - offset] * gain


func _save(id: String, spread := 0.0) -> void:
	# Fold a short overlap into the end of a loop, then normalize both channels
	# together. A few reflections widen long ambience on headphones.
	var extra := roundi(RATE * OVERLAP) if _loop else 0
	var length := _samples.size() - extra
	var channels := 2 if spread > 0.0 else 1
	var rendered := PackedFloat32Array()
	rendered.resize(length * channels)
	var peak := 0.0
	var dc := 0.0
	for i in _samples.size():
		dc += 0.005 * (_samples[i] - dc)
		_samples[i] -= dc
	var mono := PackedFloat32Array()
	mono.resize(length)
	for i in length:
		var x := _samples[i + extra]
		if _loop and i >= length - extra:
			var k := i - (length - extra)
			var fade := float(k) / extra
			x = lerpf(x, _samples[k], fade)
		elif not _loop:
			x *= minf(1.0, minf(i / 45.0, (length - i - 1.0) / 420.0))
		mono[i] = x
	for i in length:
		var x := mono[i]
		if channels == 2:
			var side := 0.0
			if _loop:
				side = spread * (mono[posmod(i - 313, length)] - mono[posmod(i - 641, length)])
			else:
				var left := mono[maxi(0, i - 313)]
				var right := mono[maxi(0, i - 641)]
				side = spread * (left - right) * minf(1.0, (length - i - 1.0) / 420.0)
			rendered[i * 2] = x + side
			rendered[i * 2 + 1] = x - side
			peak = maxf(peak, absf(x) + absf(side))
		else:
			rendered[i] = x
			peak = maxf(peak, absf(x))
	if peak < 0.0001:
		push_error("Silent sample: " + id)
		_failed = true
		return
	var pcm := PackedByteArray()
	pcm.resize(rendered.size() * 2)
	for i in rendered.size():
		pcm.encode_s16(i * 2, roundi(rendered[i] * 25000.0 / peak))
	var stream := AudioStreamWAV.new()
	stream.resource_name = id
	stream.data = pcm
	stream.mix_rate = RATE
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.stereo = channels == 2
	if _loop:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_end = length
	var result := ResourceSaver.save(stream, FOLDER + id + ".res", ResourceSaver.FLAG_COMPRESS)
	if result != OK:
		push_error("Cannot save %s: %s" % [id, error_string(result)])
		_failed = true
	_count += 1


func _ambience() -> void:
	_begin(10.0, true)
	_noise(0, 10.8, 53, 290, 0.35, 0, 0.13)
	_noise(0, 10.8, 1300, 3200, 0.075, 0, 0.04)
	for i in 10:
		_noise(i * 0.94, 2.1, 130, 540, 0.24, 0.5, 0.95)
	for i in 160:
		var t := _rng.randf_range(0.0, 10.2)
		_noise(t, 0.05, 1200, 6800, _rng.randf_range(0.05, 0.25))
		_tone(t, 0.085, _rng.randf_range(980, 3200), 0.027, 7.0, 0.001, -240)
	_save("rain", 0.34)

	_begin(4.0, true)
	for n in [1, 2, 3, 4, 6, 8, 10]:
		_tone(0, 4.5, 50.0 * n, 1.0 / n, 0.0, 0.05)
	_noise(0, 4.6, 1100, 2500, 0.28, 0, 0.1, 100.0)
	for t in [0.5, 0.531, 1.8, 3.4, 3.45, 3.481]:
		_noise(t, 0.067, 500, 4800, 0.46)
	_save("lamp")

	_begin(8.0, true)
	for hz in [55.0, 82.5, 110.0, 164.5, 220.0, 221.0, 246.0, 493.0]:
		_tone(0, 8.8, hz, sqrt(60.0 / hz), 0, 0.2, 0.0, _rng.randf_range(0.0, TAU))
	_tone(1.3, 4.9, 329, 0.42, 0.6, 2.0, -6.0)
	_tone(3.2, 4.3, 391, 0.29, 0.6, 2.0, 4.0)
	_noise(0, 8.7, 32, 122, 0.8, 0.0, 0.02, 0.38)
	_save("drone", 0.28)

	_begin(5.0, true)
	_noise(0, 5.85, 52, 150, 0.84, 0.0, 0.1, 2.0)
	for hz in [67.0, 71.0, 134.0, 142.0, 266.0, 267.0]:
		_tone(0, 5.4, hz, 58.0 / hz, 0, 0.1)
	for i in 20:
		_tone(i * 0.25, 0.49, 155 + 18 * (i % 3), 0.6, 5.0, 0.07, -80)
		_noise(i * 0.25, 0.39, 40, 720, 0.54 if i % 2 == 0 else 0.34, 1.3, 0.088)
	_save("pursuit", 0.18)

	_begin(2.0, true)
	_noise(0, 2.85, 420, 3500, 0.6, 0.0, 0.08)
	_noise(0, 2.85, 1500, 4500, 0.5, 0.0, 0.1, 12.0)
	for i in 65:
		_noise(_rng.randf() * 2.28, 0.009, 550, 3600, 0.64, 4.0, 0.001)
	_save("static")


func _ring(at: float, root: float, level: float) -> void:
	var ratios := [0.5, 1.0, 1.192, 1.5, 2.002, 2.72, 3.13, 4.08, 5.61, 6.78]
	var gains := [0.47, 0.85, 0.18, 0.32, 0.66, 0.2, 0.25, 0.16, 0.07, 0.035]
	for i in ratios.size():
		var hz: float = root * ratios[i]
		var amp: float = level * gains[i]
		_tone(at, 5.1, hz, amp, 3.5 + 0.9 * i, 0.004)
		_tone(at, 4.5, hz * 1.003, amp * 0.55, 4.0 + i, 0.001)
	_noise(at, 0.13, 1200, 3300, 0.64 * level)


func _bells() -> void:
	_begin(5.4)
	_ring(0.016, 329.63, 1.0)
	_echo(0.079, 0.39)
	_echo(0.131, 0.32)
	_save("bell")
	_begin(5.7)
	_ring(0.0, 245.0, 0.92)
	_ring(0.135, 253.5, 0.77)
	_tone(0.0, 4.9, 83, 0.9, 3.0, 0.064, -36)
	_noise(0, 3.5, 360, 1500, 0.65, 3.5, 0.008, 7.0)
	_echo(0.087, 0.4)
	_echo(0.217, 0.32)
	_save("thirteenth")


func _steps() -> void:
	for i in 3:
		_begin(0.55)
		# A soft rubber heel rolls onto the toe. Short grains of grit and
		# a trailing trouser rustle separate these from the wooden knocks.
		var toe := 0.076 + 0.017 * i
		_noise(0, 0.14, 66, 385, 1.0, 5.6, 0.007)
		_tone(0, 0.20, 119 - 9 * i, 0.39, 5.8, 0.008, -61)
		_noise(0.013, 0.119, 1060, 5200, 0.12 + 0.018 * i, 3.1, 0.013)
		_noise(toe, 0.197, 85, 580, 0.64, 4.4, 0.012)
		_noise(toe + 0.02, 0.163, 580, 2310, 0.21, 3.6, 0.038)
		for j in 9:
			_noise(toe + _rng.randf_range(0.0, 0.104), _rng.randf_range(0.012, 0.05),
				610, 4310, _rng.randf_range(0.018, 0.118), 4.5, 0.001)
		_noise(0.162, 0.28, 520, 1470, 0.112, 1.6, 0.067)
		_echo(0.041, 0.11)
		_save("step%d" % i)
	_begin(1.08)
	for t in [0.03, 0.12]:
		_tone(t, 0.4, 130, 0.68, 7, 0.007, -90)
		_noise(t, 0.35, 57, 350, 0.84)
	_noise(0.15, 0.54, 610, 2300, 0.4, 1.15, 0.24, 32.0)
	_tone(0.19, 0.44, 660, 0.057, 2.0, 0.15, -233)
	_echo(0.081, 0.23)
	_save("drag")
	_begin(0.53)
	for t in [0.0, 0.165]:
		_tone(t, 0.21, 92 if t == 0 else 78, 0.75 if t == 0 else 0.44, 4.2, 0.012, -43)
		_noise(t, 0.18, 36, 140, 0.5, 4.5, 0.012)
	_save("heart")
	_begin(1.65)
	for t in [0.0, 0.267, 0.626]:
		_noise(t, 0.15, 155, 1100, 0.92)
		_tone(t, 0.31, 221, 0.4, 6.8)
		_tone(t, 0.21, 387, 0.15)
	_echo(0.053, 0.31)
	_echo(0.145, 0.28)
	_save("knock")
	_begin(1.5)
	_noise(0.0, 0.31, 65, 350, 0.84)
	_tone(0, 0.59, 115, 0.62, 7.0, 0.006, -43)
	for i in 10:
		_tone(0.01, 1.15, 145 + i * 73.3, 0.31 / (i + 1), 4 + i * 0.37, 0.002, -11)
		_noise(_rng.randf_range(0.01, 0.25), 0.09, 580, 2500, 0.26)
	_echo(0.04, 0.45)
	_save("slam")


func _gear() -> void:
	_begin(0.12)
	_tone(0, 0.08, 1110, 0.62, 4, 0.001, -200)
	_noise(0, 0.04, 640, 3200, 0.74)
	_tone(0, 0.06, 312, 0.7)
	_save("click")
	_begin(0.34)
	for t in [0.0, 0.048, 0.16]:
		_noise(t, 0.067, 420, 2900, 0.73)
		_tone(t, 0.11, 405 if t == 0 else 574, 0.23, 5, 0.001)
		_tone(t, 0.098, 185, 0.58)
	_save("latch")
	_begin(0.52)
	_noise(0.02, 0.38, 420, 2800, 0.5, 0.86, 0.18)
	_noise(0.16, 0.14, 1880, 4000, 0.24, 3.1, 0.033)
	_noise(0.267, 0.19, 150, 580, 0.47)
	_noise(0.278, 0.095, 940, 2300, 0.71)
	_save("paper")
	_begin(0.82)
	_noise(0.013, 0.47, 155, 1180, 0.49, 1.0, 0.18)
	_tone(0.054, 0.37, 361, 0.12, 0.58, 0.047, -215)
	for t in [0.015, 0.103, 0.374, 0.411, 0.55]:
		_noise(t, 0.125, 390, 2850, 0.43)
		_tone(t, 0.235, 214, 0.32)
	_tone(0.38, 0.32, 103, 0.6)
	_save("closet")
	_begin(0.12)
	_tone(0, 0.086, 1174.7, 0.84, 2.0)
	_tone(0, 0.08, 2349.4, 0.15, 2.0)
	_save("meter")
	_begin(0.39)
	for t in [0.0, 0.095]:
		_tone(t, 0.14, 880 if t == 0.0 else 1046.5, 0.52, 1.88)
		_tone(t, 0.095, 1760, 0.14)
	_save("confirm")
	_begin(0.44)
	_tone(0, 0.175, 698.46, 0.58, 2.8)
	_tone(0.118, 0.23, 523.25, 0.58, 2.95)
	_save("reject")
	_begin(0.94)
	for i in 12:
		_tone(i * 0.047, 0.13, 973 - 47 * i, 0.31)
		_noise(i * 0.047, 0.055, 1100, 4100, 0.57)
	_noise(0.0, 0.7, 300, 2900, 0.38)
	_save("tuner")


func _voices() -> void:
	_begin(3.55, true)
	for t in [0.31, 1.91]:
		var inhale: bool = t < 1
		_noise(t, 1.29 if inhale else 1.61, 450, 1440 if inhale else 895, 0.75, 1.95, 0.51)
		_noise(t, 1.02, 1250, 2500 if inhale else 1700, 0.28, 1.32, 0.28)
		_tone(t, 1.15, 325 if inhale else 272, 0.023, 1.69, 0.53, 53 if inhale else -82)
	_save("breath")
	_begin(4.0, true)
	_noise(0, 4.85, 85, 385, 0.49, 0, 0.04, 5.8)
	_noise(0, 4.85, 520, 1360, 0.23, 0, 0.06, 0.66)
	for t in [0.38, 2.25]:
		for i in range(1, 12):
			var strength := 0.1 if i == 3 or i == 7 else 0.032
			_tone(t, 1.82, 79 * i, strength, 1.47, 0.68, -20 * i)
		_noise(t, 1.42, 605, 1850, 0.26, 1.82, 0.4)
	_echo(0.073, 0.36)
	_save("presence")
	# Sibilants and voiced formants give a faint, two-syllable EVP reply.
	_begin(2.05)
	_noise(0, 1.7, 510, 3100, 0.33, 1.9, 0.13, 9.1)
	_noise(0.2, 0.28, 2050, 5200, 0.44, 0.95, 0.056)
	_noise(0.78, 0.31, 2520, 7200, 0.41, 1.03, 0.08)
	for i in range(1, 25):
		var f := i * 144.0
		var sh := exp(-pow((f - 390.0) / 150.0, 2)) + 0.39 * exp(-pow((f - 1510) / 190.0, 2))
		var an := exp(-pow((f - 770.0) / 235.0, 2)) + 0.46 * exp(-pow((f - 1290) / 205.0, 2))
		_tone(0.39, 0.29, f, 0.19 * sh, 1.24, 0.06, i * 14)
		_tone(0.983, 0.46, f, 0.23 * an, 1.67, 0.072, i * -24)
	_tone(1.18, 0.43, 273, 0.115, 1.6, 0.08, -52)
	_echo(0.093, 0.32)
	_echo(0.064, 0.23)
	_save("reply")


func _cues() -> void:
	_begin(2.47)
	_noise(0, 1.53, 180, 2220, 0.81, 0.0, 1.13, 13.2)
	_tone(0, 1.23, 75, 0.53, 0.0, 1.18, 212)
	_tone(0, 1.18, 860, 0.14, 0.0, 1.12, -545)
	_noise(1.11, 0.28, 290, 3800, 0.82)
	_tone(1.1, 1.22, 133, 0.76, 4.69, 0.01, -89)
	_echo(0.138, 0.27)
	_save("surge")
	_begin(1.83)
	for i in range(1, 12):
		_tone(0.0, 1.41, 108 * i, 0.42 / sqrt(i), 3.23, 0.013, -68 * i)
	_noise(0.0, 0.93, 90, 1470, 0.68, 3.49, 0.013, 22.0)
	_noise(0.0, 1.54, 50, 130, 0.9, 3.2, 0.08)
	_echo(0.071, 0.57)
	_save("fall")
	_begin(3.32)
	for i in 3:
		var hz: float = [293.66, 440.0, 587.33][i]
		_tone(i * 0.375, 2.4, hz, 0.58, 3.05, 0.009)
		_tone(i * 0.375, 1.4, hz * 2.002, 0.17, 3.5, 0.005)
		_tone(i * 0.375, 2.3, hz * 0.5, 0.61, 2.2, 0.31)
	_echo(0.16, 0.34)
	_save("clear")


func _wing() -> void:
	# A relay closes on the campus PA. The familiar rising chime sags a
	# semitone on the repeat, before its amplifier drops back into static.
	_begin(3.45)
	for t in [0.014, 0.048, 2.66, 2.698]:
		_noise(t, 0.072, 510, 3600, 0.48, 3.9, 0.001)
		_tone(t, 0.078, 410, 0.34, 6.0, 0.002, -172)
	_noise(0.068, 2.68, 475, 3600, 0.128, 0.25, 0.09, 11.2)
	_noise(0.039, 0.32, 280, 3200, 0.54, 3.0, 0.012)
	_noise(2.16, 0.565, 630, 2880, 0.31, 0.42, 0.32, 18.3)
	_tone(0.06, 2.64, 99, 0.035, 0.0, 0.024)
	for i in 4:
		var t: float = [0.31, 0.595, 1.43, 1.715][i]
		var f: float = [523.25, 659.26, 520.2, 625.9][i]
		for n in range(1, 5):
			var fall := -53.0 if i == 3 else -2.1
			_tone(t, 0.97, f * n, 0.37 / (n * n), 4.3, 0.014, fall * n)
			_tone(t, 0.79, (f + 4.1) * n, 0.077 / n, 5.1, 0.009, (fall - 2.1) * n)
	_echo(0.076, 0.32)
	_echo(0.204, 0.36)
	_save("broadcast")

	# Thin vent slats buzz before a weight settles against the locker.
	_begin(1.14)
	for i in 5:
		var t: float = [0.003, 0.073, 0.237, 0.274, 0.318][i]
		var hit: float = [0.48, 0.21, 1.0, 0.41, 0.28][i]
		_noise(t, 0.141, 190, 4100, hit * 0.65, 6.3, 0.002)
		for f in [177.0, 371.0, 681.0, 1050.0, 1811.0, 2930.0]:
			_tone(t, 0.615, f * _rng.randf_range(0.996, 1.005),
				hit * 0.32 * sqrt(180.0 / f), 5.15, 0.001, -5)
	_tone(0.222, 0.58, 103, 0.48, 5.0, 0.009, -41)
	_noise(0.32, 0.76, 81, 360, 0.28, 2.7, 0.08, 40.3)
	_echo(0.036, 0.27)
	_save("rattle")

	_begin(0.41)
	_noise(0, 0.325, 510, 1930, 0.87, 0.25, 0.19)
	_noise(0.03, 0.274, 1220, 3540, 0.39, 0.17, 0.14)
	_tone(0.031, 0.291, 325, 0.053, 0.27, 0.151, 59)
	_noise(0.262, 0.1, 130, 710, 0.19, 2.6, 0.008)
	_save("catch")
	_begin(1.04)
	_noise(0, 0.91, 270, 980, 0.81, 2.0, 0.16)
	_noise(0.013, 0.68, 610, 2050, 0.28, 1.95, 0.12)
	_tone(0.03, 0.58, 268, 0.037, 1.7, 0.15, -65)
	_tone(0.03, 0.49, 134, 0.019, 1.9, 0.22, -32)
	_save("exhale")

	# Safety is a release of tension, distinct from solving the case.
	_begin(2.49)
	_noise(0, 1.2, 48, 710, 0.58, 3.4, 0.031)
	for i in 4:
		var f: float = [103.7, 207.4, 310.2, 620.4][i]
		_tone(0, 1.77, f, 0.52 / (i + 1), 4.4, 0.032, -0.45 * f)
	_tone(0.32, 1.76, 293.66, 0.14, 2.7, 0.23)
	_tone(0.331, 1.95, 440.0, 0.078, 2.8, 0.37)
	_echo(0.158, 0.28)
	_save("subsides")

	# Distant rolling thunder has no direct bearing. It fills the otherwise
	# static rain bed without suggesting a false direction to investigate.
	_begin(6.65)
	_noise(0.014, 2.2, 40, 190, 0.72, 3.5, 0.079)
	_noise(0.024, 1.55, 190, 1170, 0.198, 4.6, 0.12)
	_tone(0.31, 2.4, 87.0, 0.065, 3.3, 0.16, -28.0)
	for i in 21:
		var t := 0.18 + pow(_rng.randf(), 1.19) * 4.28
		var strength := 0.73 * (1.0 - t / 5.25)
		_noise(t, _rng.randf_range(0.5, 2.11), 28, _rng.randf_range(80, 185),
			strength, 2.5, _rng.randf_range(0.045, 0.39))
	_noise(0, 6.5, 26, 108, 0.48, 1.7, 1.29)
	_echo(0.225, 0.39)
	_echo(0.369, 0.25)
	_save("thunder", 0.27)


func _water_and_glass() -> void:
	# Six impacts in reverse: a wet floor draws drops upwards. Short bubbles
	# near each impact contrast with the long, low suction underneath.
	_begin(2.24)
	_noise(0.31, 1.81, 53, 238, 0.36, 1.98, 0.37, 3.6)
	for i in 6:
		var t := 0.40 + i * 0.272
		var level := 0.67 + 0.24 * sin(i * 2.1)
		_tone(t, 0.22, 365.0 + 45*i, 0.45 * level, 5.4, 0.001, 440)
		_noise(t, 0.255, 580, 3910, 0.85 * level, 5.4, 0.004)
		_noise(t, 0.38, 96, 414, 0.93 * level, 3.9, 0.016)
		for j in 6:
			var onset := t + _rng.randf_range(0.013,0.128)
			var f := _rng.randf_range(713.0,2052.0)
			_tone(onset,0.089,f,0.13*level,4.8,0.002,0.66*f)
	_samples.reverse()
	_echo(0.077,0.27)
	_save("backwash")

	# Three uneven phrases of glass friction. Filtered noise provides the
	# grit; a lightly bent narrow resonance gives it a damp, flexing edge.
	_begin(2.88)
	for i in 3:
		var start := 0.012 + 0.77*i
		var scrape := 769.0-131.0*i
		_tone(start,0.64,scrape,0.045,1.12,0.14,114.0)
		_tone(start+0.038,0.66,scrape*1.982,0.019,1.59,0.2,197.0)
		_noise(start,0.63,117,645,0.41,1.78,0.11,41.0+6.0*i)
		for j in 6:
			var t := start + j * 0.11 + _rng.randf_range(0.0,0.045)
			var duration := _rng.randf_range(0.056,0.204)
			_noise(t,duration,520,2880,_rng.randf_range(0.16,0.37),1.18,0.027)
			_noise(t,0.027,1260,5010,0.1,1.6,0.002)
			_tone(t,duration,224+8*j,0.081,2.1,0.006,-105)
	_tone(2.224,0.58,317.0,0.065,3.1,0.007,-33.0)
	_noise(2.223,0.22,167,2000,0.35,4.6,0.003)
	_echo(0.047,0.25)
	_echo(0.149,0.23)
	_save("scratch")
