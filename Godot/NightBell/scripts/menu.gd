extends "res://scripts/ink.gd"

const MARK := preload("res://assets/title.res")
const VOLUME_LABELS := [
	["volume","总音量"],["sensitivity","鼠标灵敏度"],["brightness","画面亮度"],
	["sway","镜头晃动"],["fov","垂直视野"]
]
const SWITCHES := [
	["quality","画面质量"],["fullscreen","全屏显示"],["guide","行动提示"],
	["flashes","灯光闪烁与干扰"],["invert_y","反转鼠标纵轴"]
]

func paint() -> void:
	match game.screen:
		"title":
			_title()
			if game.has_method("open_team"):
				button(Rect2(128,756,312,53),"联机夜巡    /    1–4 人","team",true)
		"loading":
			dim(0.81)
			words("等待队友加载",800,410,40,BRASS,serif,1)
			words("全员就绪后，夜巡开始",800,487,22,IVORY,sans,1)
		"lobby":
			game.lobby.paint_menu(self)
		"pause":
			_pause()
		"settings":
			_settings()
		"result":
			_result()
		"submit","abandon","quit":
			_confirm()

func _title() -> void:
	var records: Dictionary = game.data.records
	var difficulty: int = game.data.options.difficulty
	# Single printed wordmark with a small vermilion seal.
	words("京  师     /     校  园  夜  巡",122,102,21,BRASS,serif)
	rule(411,102,136,Color(BRASS,0.45))
	draw_texture_rect(MARK, Rect2(109,137,556,182),false,Color("040a0ac0"))
	draw_texture_rect(MARK, Rect2(105,130,556,182),false)
	words("T H E   T H I R T E E N T H   B E L L",125,321,19,Color("9eadaa"),mono)
	# The waveform has thirteen interrupted beats. Its last stroke is vermilion.
	for i in 110:
		var d := i/9.0
		var u := d-floorf(d)
		var h := (2.0 + (15.0+5.0*sin(d*2.72))*exp(-6.5*u)*absf(cos(14.0*u)))
		box(127+i*4.15,362-h*0.5,1.3,h,Color(RED if i>=108 else ASH,0.62))
	var actions_text := ["开始夜巡","调查地点","调查手册","夜巡档案","游戏设置","退出游戏"]
	var actions_ids := ["start","site","book:2","book:3","settings","quit"]
	for i in 6:
		var y := 428.0 + 57*i
		var selected := hit(Rect2(117,y-25,435 if i==1 else 220,50),actions_ids[i])
		var color := BRASS if selected else (IVORY if i==0 else Color("b7b6a4"))
		if selected:
			draw_colored_polygon(PackedVector2Array([Vector2(130,y-5), Vector2(143,y), Vector2(130,y+5)]),BRASS)
			rule(90,y,35,BRASS)
		words(actions_text[i],164+(5 if selected else 0),y,32 if i==0 else 27,color,serif,0,220,true)
		if i==1:
			arrow(Vector2(361,y),-1,BRASS if selected else ASH,6)
			arrow(Vector2(532,y),1,BRASS if selected else ASH,6)
			words(game.place_name(),446,y,24,BRASS if selected else IVORY,serif,1,135,true)
	var less := hit(Rect2(338,402,96,52),"difficulty:-1")
	var more := hit(Rect2(436,402,119,52),"difficulty:1")
	arrow(Vector2(361,428),-1,BRASS if less else ASH,7)
	arrow(Vector2(532,428),1,BRASS if more else ASH,7)
	words(Data.DIFFICULTIES[difficulty],446,428,24,BRASS if less or more else IVORY,serif,1,133,true)
	if less or more:
		words(Data.BRIEF[difficulty],583,428,18,ASH,sans,0,488,true)
	var bottom := 842.0+offset.y
	words("建议佩戴耳机   /   设置中可关闭闪烁",107-offset.x,bottom,18,Color("a7b4b0"),sans,0,450,true)
	words("海淀校园   ·   教二楼" if game.annex else "旧回廊   ·   天井",1498+offset.x,bottom-35,22,IVORY,serif,2,320,true)
	words("23:47     /     雨",1498+offset.x,bottom,18,ASH,mono,2,320,true)
	var right := 1498+offset.x
	rule(right-183,75,183,Color(BRASS,0.51))
	words("已结案  %02d   /   手记  %d / 6" % [records.solved,game.data.count_notes()],right,103,17,IVORY,sans,2,285,true)

func _pause() -> void:
	dim(0.72)
	if game.has_method("in_team") and game.in_team():
		words("联机中  ·  调查仍在继续",184,240,42,BRASS,serif)
	else:
		words("夜巡暂停",184,240,72,IVORY,brush)
	words("案卷  %06d      /      %s" % [game.case_seed,Data.timecode(game.rules.elapsed)],188,311,22,BRASS,mono)
	rule(188,347,417,Color(BRASS,0.46))
	var acts := ["back","book:2","settings","abandon"]
	for i in 4:
		var y := 409+i*68
		var focus := hit(Rect2(174,y-29,380,58),acts[i])
		if focus:
			arrow(Vector2(193,y),1,BRASS,7)
		words(["继续调查","查看手册","游戏设置","结束本局"][i],221,y,29,BRASS if focus else IVORY,bold if focus else sans)
	words("ESC    继续",189,740,19,ASH,mono)
	var room: int = game.state.room
	words(game.place_name()+"    /    03",1390,669,20,ASH,serif,2)
	words(("三层走廊" if game.annex else "天井回廊") if room < 0 else game.campus.rooms[room].name,1390,722,39,IVORY,serif,2)

func _settings() -> void:
	dim(0.82)
	words("游戏设置",280,135,60,IVORY,brush)
	words("更改自动保存在本机",1316,151,19,ASH,sans,2)
	rule(280,202,1040,Color(BRASS,0.67))
	words("视听与操作",282,257,22,BRASS,bold)
	words("显示与辅助",876,257,22,BRASS,bold)
	for i in 5:
		var y := 334.0 + 73.0*i
		var key: String = VOLUME_LABELS[i][0]
		var amount: float = game.data.options[key]
		var focus := hit(Rect2(462,y-24,231,48),"slider:"+key) or drag==key
		var c := BRASS if focus else IVORY
		words(VOLUME_LABELS[i][1],280,y,23,c)
		rule(462,y,231,Color(ASH,0.4),2.3)
		rule(462,y,231*amount,c,2.9)
		var p := Vector2(462+231*amount,y)
		draw_colored_polygon(PackedVector2Array([p+Vector2(0,-9),p+Vector2(6,0),p+Vector2(0,9),p+Vector2(-6,0)]),c)
		words(("%d°" % roundi(60+amount*25)) if key=="fov" else ("%d%%" % roundi(amount*100)),773,y,23,c,mono,2)
		var other: String = SWITCHES[i][0]
		var value: Variant = game.data.options[other]
		var highlight := hit(Rect2(866,y-28,468,56),"change:"+other,Rect2(1154,y-28,62,56))
		words(SWITCHES[i][1],876,y,23,BRASS if highlight else IVORY)
		var disp: String
		if other=="quality":
			disp = ["流畅","标准","精细"][value]
		else:
			disp = "开启" if value else "关闭"
		var tint := BRASS if highlight else (SIGNAL if value else ASH)
		words(disp,1250,y,22,tint,bold,1)
		arrow(Vector2(1186,y),-1,tint,5)
		arrow(Vector2(1315,y),1,tint,5)
	rule(280,704,1040,Color(BRASS,0.42))
	words("拖动滑杆或使用方向键调整    ·    F11  切换全屏",280,770,19,ASH)
	button(Rect2(1110,744,210,54),"保存并返回","back",true)

func _confirm() -> void:
	dim(0.77)
	var title := "结束本局？"
	var body := "本次调查进度将丢失，已收集的手记仍会保留。"
	var action := "title"
	var accept := "回到主菜单"
	if game.has_method("in_team") and game.in_team():
		title = "离开小队？"
		body = "房主离开会解散房间，所有人的调查将结束。" if game.link.hosting else "其他队员可以继续本次调查。"
	if game.screen == "quit":
		title = "结束今晚的夜巡？"
		body = "档案和设置已保存在本机。"
		action = "leave"
		accept = "退出游戏"
	elif game.screen == "submit":
		title = "提交报告并撤离？"
		body = "%s 室   /   %s   /   %s、%s" % [game.campus.rooms[game.rules.haunted].number,Rules.ENTITIES[game.choice].name,Rules.CLUES[game.rules.evidence[0]],Rules.CLUES[game.rules.evidence[1]]]
		action = "submit"
		accept = "确认撤离   E"
	rule(454,280,692,Color(BRASS,0.64))
	words(title,800,358,48,IVORY,serif,1)
	words(body,800,443,24,ASH,sans,1,709)
	button(Rect2(532,525,248,59),"返回","back")
	button(Rect2(820,525,248,59),accept,action,true)

func _result() -> void:
	dim(0.84)
	var r: Dictionary = game.result
	var accent := SIGNAL if r.correct else RED
	var entity: Dictionary = Rules.ENTITIES[r.entity]
	var room: Dictionary = game.campus.rooms[r.haunted]
	words("京 师    /    夜 巡 档 案      %06d" % game.case_seed,287,117,20,BRASS,serif)
	words(Data.DIFFICULTIES[r.difficulty]+"    ·    "+Data.timecode(r.elapsed),1313,117,21,ASH,sans,2)
	rule(287,157,1026,Color(BRASS,0.43))
	words("档案封存" if r.correct else ("讯号中断" if r.dead else "判断有误"),281,244,78,accent,brush)
	words(r.reason,285,323,26,IVORY,sans,0,750)
	dial(Vector2(1229,250),66,accent,1.0)
	words("%d" % r.score,1229,248,32,IVORY,mono,1,91)
	words("本局得分",1229,344,18,ASH,sans,1)
	rule(287,388,1026,Color(ASH,0.20))
	var titles := ["异常源","真实类型","你的判断","遭遇追猎"]
	var vals := ["%s  %s" % [room.number,room.name], entity.name, Rules.ENTITIES[r.choice].name if r.choice>=0 else "未提交","%d 次" % r.hunts]
	for i in 4:
		var x := [287,632,885,1176][i] as int
		words(titles[i],x,448,20,ASH)
		words(vals[i],x,495,28,accent if i==1 else IVORY,bold)
	words("证据组合",287,585,21,BRASS)
	words("%s   +   %s" % [Rules.CLUES[entity.pair[0]],Rules.CLUES[entity.pair[1]]],451,585,24,IVORY)
	words("行动特征",287,638,21,BRASS)
	words(entity.trait,451,638,23,IVORY)
	rule(287,704,1026,Color(BRASS,0.48))
	if game.has_method("in_team") and game.in_team():
		if game.link.hosting:
			button(Rect2(288,750,340,61),"全队返回房间","regroup",true)
		else:
			words("等待房主返回房间",288,780,23,BRASS)
		button(Rect2(1026,750,287,61),"离开小队","title")
		return
	button(Rect2(288,750,287,61),"随机新案","start",true)
	button(Rect2(653,750,287,61),"重试此案","retry")
	button(Rect2(1026,750,287,61),"主菜单","title")
