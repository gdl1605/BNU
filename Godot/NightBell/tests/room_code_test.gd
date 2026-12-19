extends SceneTree
const Game := preload("res://scripts/coop_main.gd")
const Codes := preload("res://scripts/room_code.gd")
var failures := 0
var games := []

func _initialize():
	call_deferred("_run")

func _new_game(id: int):
	var branch := Node.new()
	branch.name = "Branch%d"%id
	root.add_child(branch)
	set_multiplayer(SceneMultiplayer.new(),branch.get_path())
	var g := Game.new()
	g.name = "NightBell"
	g.testing = true
	branch.add_child(g)
	g.set_process(false)
	g.open_team()
	games.append(g)
	return g.link

func check(value: bool, label: String):
	if not value:
		failures+=1
		push_error("FAIL "+label)
	else: print("PASS ",label)

func wait_for(s, mode: String):
	var until := Time.get_ticks_msec()+23000
	while s.mode!=mode and Time.get_ticks_msec()<until and s.mode!="off":
		await process_frame

func _run():
	check(Codes.normalize("０ 01234 ")=="001234","leading zeros")
	check(Codes.normalize("0x1234")=="" and Codes.normalize("1234567")=="","invalid")
	var a = _new_game(0)
	var b = _new_game(1)
	b.join("乙","123")
	check(b.mode=="off" and b.reason.contains("六位"),"bad format")
	a.create("甲")
	await wait_for(a,"room")
	check(a.mode=="room","created")
	if a.mode=="room":
		var old: String = a.code
		a.close()
		await create_timer(1.0).timeout
		b.join("乙",old)
		await wait_for(b,"off")
		check(b.mode=="off" and b.reason.contains("未找到"),"missing "+b.reason)
		b.close()
		a.create("甲")
		await wait_for(a,"room")
		a.mode="playing"
		b.join("乙",a.code)
		await wait_for(b,"off")
		check(b.mode=="off" and b.reason.contains("已开始"),"started "+b.reason)
		b.close()
		a.mode="room"
		a.names.merge({2:"二",3:"三",4:"四"})
		b.join("乙",a.code)
		await wait_for(b,"off")
		check(b.mode=="off" and b.reason.contains("已满"),"full "+b.reason)
		b.close()
	for g in games:
		g.link.close()
		g.sound.shutdown()
	await create_timer(0.35).timeout
	for g in games: g.free()
	quit(1 if failures else 0)
