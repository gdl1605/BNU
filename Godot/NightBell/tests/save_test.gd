extends SceneTree
## Save and restore never use the player's actual archive during tests.
const Data := preload("res://scripts/field_data.gd")
var failures := 0
var checks := 0

func check(ok: bool, message: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(message)

func _initialize() -> void:
	var file := FileAccess.create_temp(FileAccess.READ_WRITE,"NightBellTest","cfg")
	if file == null:
		quit(2)
		return
	var path := file.get_path_absolute()
	file.close()
	var user := Data.new(path)
	user.load_local()
	check(user.records.cases==0 and user.options.site==0,"Empty archive")
	check(not user.recover(-1) and not user.recover(6),"Reject out-of-range note")
	for id in 6:
		check(user.recover(id) and not user.recover(id),"Collect once per note")
		user.record_result({"correct":true,"score":1000+id,"entity":id},150001+id)
	user.record_result({"correct":false,"score":0,"entity":0},150007)
	user.options.site = 1
	user.options.difficulty = 2
	user.options.flashes = false
	user.options.volume = 0.35
	user.save_local()
	var replay := Data.new(path)
	replay.load_local()
	check(replay.records.cases==7 and replay.records.solved==6,"Completed reports")
	check(replay.records.best==1005 and replay.records.last_seed==150007,"Best and latest")
	check(replay.count_notes()==6 and replay.records.identified==63,"Notes and entities")
	check(replay.options.site==1 and replay.options.difficulty==2 and not replay.options.flashes,"Map and difficulty")
	check(is_equal_approx(replay.options.volume,0.35),"Restore slider")
	var malformed := ConfigFile.new()
	malformed.set_value("options","site",88)
	malformed.set_value("options","quality",-4)
	malformed.set_value("options","difficulty",9999)
	malformed.set_value("options","volume",2.8)
	malformed.set_value("options","fullscreen","wrong type")
	malformed.set_value("records","cases",-900)
	malformed.set_value("records","solved",9.5)
	check(malformed.save(path)==OK,"Temporary storage")
	var repaired := Data.new(path)
	repaired.load_local()
	check(repaired.options.difficulty==2 and repaired.options.quality==0 and repaired.options.site==1,"Clamp indices")
	check(repaired.options.volume==1.0 and not repaired.options.fullscreen,"Clamp settings")
	check(repaired.records.cases==0 and repaired.records.solved==0,"Reject invalid totals")
	var memory := Data.new(path)
	memory.persist=false
	memory.load_local()
	memory.recover(1)
	memory.save_local()
	var clean := Data.new(path)
	clean.load_local()
	check(memory.options.site==0 and clean.count_notes()==0,"Test sessions never touch progress")
	print("Archive: %d checks, %d failures." % [checks,failures])
	quit(1 if failures else 0)
