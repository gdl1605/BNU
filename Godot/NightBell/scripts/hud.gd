extends "res://scripts/ink.gd"

func paint() -> void:
	var st: Dictionary = game.state
	if st.is_empty() or game.screen != "field":
		return
	var p = game.player
	var rules = game.rules
	var room: int = st.room
	var alert: bool = st.phase in ["warning","hunt"]
	var guide: bool = game.data.options.guide
	var accent := RED if alert else SIGNAL
	var left := 52.0-offset.x
	var right := 1548.0+offset.x
	var top := 57.0-offset.y
	var bottom := 846.0+offset.y
	if game.has_method("in_team") and game.in_team():
		game.lobby.paint_status(self,left,top)
	if not p.hidden:
		var name_text := ("教二楼走廊" if game.annex else "天井回廊") if room < 0 else str(game.campus.rooms[room].name)
		var floor_text := "03F" if room<0 else str(game.campus.rooms[room].number)
		box(left,top-12,3,27,accent)
		words(floor_text,left+17,top,25,accent,serif,0,100,true)
		words(name_text,left+86,top,23,Color("cdbf98"),serif,0,246,true)
		if not alert:
			words("案卷 %06d   /   %s" % [game.case_seed,Data.timecode(st.elapsed)],left+16,top+37,17,Color("abae9c"),mono,0,360,true)
			words("证据  %d / 2" % rules.evidence.size(),right,top,23,IVORY,serif,2,175,true)
			for i in rules.evidence.size():
				words(Rules.CLUES[rules.evidence[i]],right,top+35+30*i,20,PALETTE[rules.evidence[i]],sans,2,200,true)
			_tool_strip(left,bottom,p)
		if p.stamina < 0.996 or p.crouch:
			var y := bottom-(118.0 if not alert else 0.0)
			words("蹲行" if p.crouch else ("力竭" if p.tired else "体力"),left,y,18,IVORY,bold,0,64,true)
			if p.stamina < 0.996:
				box(left+53,y-2,157,5,Color("0f1619ca"))
				box(left+53,y-2,157*p.stamina,5,RED if p.tired else IVORY)
		if guide:
			_world_labels(room,alert)
		_reticle(st)
	if alert:
		_alarm(st,top,guide)
	elif game.message_time > 0.0:
		_toast(game.message,top+36,clampf(game.message_time*2.6,0,1))
	if p.hidden:
		_hidden(st,bottom)
		return
	var near_locker: bool = p.locker_near() >= 0
	var prompt := ""
	var key := ""
	var detail := ""
	if near_locker:
		key = "E"
		prompt = "躲进铁柜"
		detail = "听见柜门响动时，按住空格屏息" if guide else ""
	elif alert:
		if guide:
			prompt = "关掉手电，绕过转角或躲进铁柜" if p.flashlight else "压低脚步，避开它的追踪"
			detail = "F  手电     ·     Ctrl  蹲行     ·     Shift  冲刺"
	elif st.can_submit:
		key = "E"
		prompt = "确认撤离" if game.choice >= 0 else "填写调查报告"
		detail = "已锁定  ·  %s" % Rules.ENTITIES[game.choice].name if game.choice>=0 else "核对两条证据后选择异常类型"
	elif rules.evidence.size() == 2:
		prompt = st.hint
		if game.choice < 0:
			key = "J"
			prompt = "选择异常类型，返回入口撤离"
		elif guide:
			detail = "M  查看楼层图     ·     出口在 301 与 302 之间"
	elif st.near_spot:
		prompt = st.hint
		if st.can_scan and not (st.inspected & (1<<room)):
			key = "左键"
			if st.scan:
				prompt = "%s   %02d%%" % [Rules.TOOLS[p.tool],int(st.progress*100)]
			else:
				prompt = "长按采样  ·  "+game.campus.rooms[room].prop
		if st.aimed and not st.scan:
			detail = ("R  重读手记" if game.data.records.notes & (1<<room) else "R  拾取手记") + "     ·     1 – 4  切换仪器"
	elif guide:
		prompt = st.hint
		if not game._intro_done:
			prompt = "转动电磁表，循最强信号找出异常教室"
			detail = "WASD  移动    ·    Shift  冲刺    ·    F  手电    ·    H  操作说明"
		elif room>=0 and not (st.inspected & (1<<room)):
			detail = "对准讲台上的保管卡，按住鼠标左键" if game.annex else "对准窗边的保管卡，按住鼠标左键"
		else:
			detail = "J  调查手册     ·     M  楼层图"
	if not prompt.is_empty():
		_prompt(prompt,key,detail,bottom-45,accent)

func _reticle(st: Dictionary) -> void:
	var c := Vector2(800,450)
	var tint: Color = PALETTE[game.player.tool] if st.can_scan else IVORY
	draw_circle(c,3.5,Color("071216ba"),true,-1,true)
	draw_circle(c,1.9,tint,true,-1,true)
	if st.can_scan or st.scan:
		draw_arc(c,18.0,0,TAU,60,Color("051011aa"),3.5,true)
		draw_arc(c,18.0,0,TAU,60,Color(tint,0.57),1.4,true)
	if st.progress>0.0:
		draw_arc(c,18.0,-PI*0.5,st.progress*TAU-PI*0.5,60,tint,3.8,true)

func _tool_strip(left: float, bottom: float, p) -> void:
	for i in 4:
		var x := left+i*68.0
		var active: bool = i == p.tool
		var color: Color = PALETTE[i] if active else Color("b7c3bf")
		var y := bottom-11
		box(x,y-28,58,53,Color("0a15199c" if active else "0a15197e"))
		tool_symbol(i,Vector2(x+31,y-1),color,0.80)
		words(str(i+1),x+6,y-13,14,color,mono)
		if active:
			rule(x,y+24,58,color,2.3)
	var lamp := "手电开" if p.flashlight else "手电关"
	if p.tool == 3:
		lamp = "紫外照明"
	words(Rules.TOOLS[p.tool],left,bottom-69,22,PALETTE[p.tool],bold,0,120,true)
	words(lamp,left+260,bottom-69,17,IVORY,sans,2,102,true)

func _world_labels(room: int, alert: bool) -> void:
	if game.camera_view == null or game.player.hidden:
		return
	var st: Dictionary = game.state
	if room >= 0:
		var info: Dictionary = game.campus.rooms[room]
		if alert:
			_pin(info.locker,2.04,"铁柜",BRASS)
		elif not st.near_spot and not (st.inspected & (1<<room)) and game.rules.evidence.size()<2:
			_pin(info.spot,1.31,"",Color(BRASS,0.83))
	elif game.rules.evidence.size()==2 and not alert and not st.at_exit:
		if game.campus.line_of_sight(game.player.pos,game.campus.exit_point):
			_pin(game.campus.exit_point,2.09,"撤离",SIGNAL)
	elif alert:
		var nearest := -1
		var best := 8.0
		for r in game.campus.rooms:
			var d: float = game.player.pos.distance_to(r.door)
			if d < best and game.campus.line_of_sight(game.player.pos,r.door):
				nearest = r.id
				best = d
		if nearest>=0:
			_pin(game.campus.rooms[nearest].door,2.12,"室内有柜",BRASS)

func _pin(at: Vector2, height: float, label: String, tint: Color) -> void:
	var cam: Camera3D = game.camera_view.camera
	var world := Vector3(at.x,height,at.y)
	if cam.is_position_behind(world):
		return
	var pos := cam.unproject_position(world)-offset
	if not Rect2(Vector2(135,186)-offset,size-Vector2(270,374)).has_point(pos):
		return
	draw_polyline(PackedVector2Array([pos+Vector2(0,-6),pos+Vector2(6,0),pos+Vector2(0,6),pos+Vector2(-6,0),pos+Vector2(0,-6)]),tint,1.6,true)
	if not label.is_empty():
		words(label,pos.x,pos.y-29,20,tint,serif,1,187,true)

func _toast(text: String, y: float, alpha: float) -> void:
	var w := clampf(sans.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x+60,280,730)
	box(800-w*0.5,y-24,w,48,Color(NIGHT,0.83*alpha))
	rule(800-w*0.5,y+24,w,Color(SIGNAL,0.67*alpha),1.2)
	words(text,800,y,22,Color(IVORY,alpha),sans,1,w-26)

func _alarm(st: Dictionary, top: float, guide: bool) -> void:
	var soon: bool = st.phase == "warning"
	var line1 := "铃声预警" if soon else "追猎中"
	if guide:
		line1 += "   /   %02d" % ceili(st.phase_left)
	words(line1,800,top+21,33,RED,bold,1,500,true)
	rule(542,top+21,103,Color(RED,0.72),1.5)
	rule(955,top+21,103,Color(RED,0.72),1.5)
	var caption := "出口已锁"
	if not st.hidden:
		if soon:
			caption = "到教室后排找铁柜躲藏" if game.annex else "立即找门边铁柜躲藏"
		elif st.ghost_distance < 4.0 and not st.ghost_occluded:
			caption = "它就在附近"
	words(caption,800,top+67,21,IVORY,sans,1,490,true)

func _hidden(st: Dictionary, bottom: float) -> void:
	var danger: bool = st.hold_needed
	var y := bottom-128
	var color := RED if danger and not st.holding_breath else SIGNAL
	if st.phase == "hunt":
		words("气息",608,y,20,color,bold)
		box(668,y-4,316,8,Color("314447"))
		box(668,y-4,316*st.breath,8,color)
		if st.danger>0.0:
			box(668,y+10,316*st.danger,3,RED)
	var key := "空格" if danger else ("E" if st.phase=="quiet" else "")
	var more := "E  离开铁柜" if st.phase != "quiet" else "铃声停止，出口已解锁"
	_prompt(st.hint,key,more,bottom-55,color)

func _prompt(text: String, key: String, detail: String, y: float, accent: Color) -> void:
	var kw := 62.0 if key.length()>1 else 39.0
	var pad := kw+16.0 if not key.is_empty() else 0.0
	var w := minf(668.0-pad,serif.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,23).x)
	var x := 800-(w+pad)*0.5
	if not key.is_empty():
		keycap(key,Vector2(x+kw*0.5,y),accent,kw)
	words(text,x+pad,y,23,IVORY,serif,0,668-pad,true)
	words(detail,800,y+40,18,Color("b6b49f"),sans,1,695,true)
