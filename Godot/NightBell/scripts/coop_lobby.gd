extends RefCounted
## Lobby shares the menu's 1600 x 900 logical grid. Native edits support IME and paste.
var game
var net
var who := LineEdit.new()
var address := LineEdit.new()
var display_font := SystemFont.new()

func mount(controller) -> void:
	game = controller
	net = game.link
	display_font.font_names = PackedStringArray(["Microsoft YaHei","Noto Sans CJK SC","SimHei"])
	for edit in [who,address]:
		game.ui.menu.add_child(edit)
		edit.add_theme_font_override("font",display_font)
		edit.add_theme_font_size_override("font_size",25)
		edit.add_theme_color_override("font_color",Color("f2e4c2"))
		var style := StyleBoxFlat.new()
		style.bg_color = Color("112124")
		style.content_margin_left = 17
		style.border_width_bottom = 2
		style.border_color = Color("927750")
		edit.add_theme_stylebox_override("normal",style)
		edit.size = Vector2(482,60)
		edit.hide()
	who.max_length = 10
	who.text = "调查员%03d" % randi_range(1,999)
	who.select_all_on_focus = true
	address.max_length = 15
	address.placeholder_text = "例如 192.168.1.25"
	address.text_submitted.connect(func(_value): act("join"))
	who.text_submitted.connect(func(_value): address.grab_focus())

func editing() -> bool:
	return who.has_focus() or address.has_focus()

func over_input(point: Vector2) -> bool:
	for edit in [who,address]:
		if edit.visible and edit.get_global_rect().has_point(point): return true
	return false

func refresh() -> void:
	var visible: bool = game.screen=="lobby" and net.mode=="off"
	who.visible = visible
	address.visible = visible
	if game.screen=="lobby":
		game.ui.menu.activate("host" if visible else "proceed")

func act(action: String) -> void:
	match action:
		"host": net.create(who.text)
		"join": net.join(who.text,address.text)
		"room_site": net.configure(net.site+1,net.difficulty)
		"room_level": net.configure(net.site,net.difficulty+1)
		"proceed":
			if net.hosting: net.launch()
			elif net.mode=="room": net.ready_up.rpc_id(1,not net.prepared.get(net.me,false),net.revision)
		"copy_ip":
			DisplayServer.clipboard_set(net.address)
			net.reason = "地址已复制"
		"next_ip":
			net.ip_index = (net.ip_index+1)%net.addresses.size()
			net.address = net.addresses[net.ip_index]
			net.reason = ""
		"back": game.back()

func paint_menu(m) -> void:
	m.dim(0.72)
	m.box(176,98,1248,706,Color("081315ee"))
	m.rule(176,98,1248,m.BRASS,2)
	m.words("联机夜巡",238,175,50,m.IVORY,m.serif)
	m.words("京 师    /    联 合 调 查    01 — 04",1360,173,19,m.BRASS,m.serif,2)
	m.rule(238,235,1120,Color(m.BRASS,0.38))
	m.rule(238,678,1120,Color(m.BRASS,0.38))
	m.button(Rect2(1138,710,220,58),"返回主菜单" if net.mode=="off" else ("解散房间" if net.hosting else "离开房间"),"back")
	if net.mode=="room":
		_room(m)
	else:
		who.position = m.offset+Vector2(238,335)
		address.position = m.offset+Vector2(877,335)
		m.words("01    你的名字",238,293,25,m.BRASS,m.serif)
		m.words("02    房主地址",877,293,25,m.BRASS,m.serif)
		m.words("房主创建房间后，把显示的地址发给队友。",238,443,21,m.ASH)
		m.words("填写房主的局域网地址或可直连的 IPv4。",877,443,21,m.ASH)
		if net.mode=="off":
			m.button(Rect2(238,498,482,66),"创建房间","host",true)
			m.button(Rect2(877,498,482,66),"加入房间","join")
		else:
			m.words("正在连接  ·  "+net.address,238,532,26,m.SIGNAL)
		m.words("同一网络或可直连的电脑    /    UDP  31413    /    需要相同的游戏版本",238,625,21,m.ASH)
		m.words(net.reason if net.reason else "先填写名字，再创建或加入房间。",238,739,22,m.RED if net.reason else m.ASH)

func _room(m) -> void:
	m.words("调查小队    %d / 4" % net.names.size(),238,292,26,m.BRASS,m.serif)
	var row := 0
	for id in net.names:
		var y := 367+row*65
		m.words("0%d" % (row+1),238,y,20,m.ASH,m.mono)
		m.words(net.names[id]+("   ·   你" if id==net.me else ""),310,y,24,m.IVORY,display_font,0,315)
		m.words("房主" if id==1 else ("已准备" if net.prepared[id] else "等待准备"),755,y,21,m.SIGNAL if net.prepared[id] else m.ASH,m.sans,2)
		m.rule(238,y+31,519,Color(m.ASH,0.2))
		row += 1
	m.words("房主地址    /    UDP 31413",868,292,22,m.BRASS,m.serif)
	m.words(net.address,868,349,24,m.IVORY,m.mono,0,490)
	if net.hosting:
		m.button(Rect2(868,390,238,55),"调查地点   "+game.FieldData.PLACES[net.site],"room_site")
		m.button(Rect2(1120,390,238,55),"难度   "+game.FieldData.DIFFICULTIES[net.difficulty],"room_level")
		m.button(Rect2(868,473,225,48),net.reason if net.reason else "复制地址","copy_ip")
		if net.addresses.size()>1:
			m.button(Rect2(1110,473,248,48),"切换地址   %d / %d" % [net.ip_index+1,net.addresses.size()],"next_ip")
		var waiting: bool = net.prepared.values().has(false)
		m.button(Rect2(868,559,490,66),"等待全员准备" if waiting else "开始夜巡","" if waiting else "proceed",true)
	else:
		m.words(game.FieldData.PLACES[net.site]+"    /    "+game.FieldData.DIFFICULTIES[net.difficulty],868,426,29,m.IVORY,m.serif)
		m.words("房主更改地点或难度后需重新准备",868,493,20,m.ASH)
		m.button(Rect2(868,559,490,66),"取消准备" if net.prepared.get(net.me,false) else "准备就绪","proceed",true)
	m.words("共享证据，全部队员到入口后由一人提交。任一人被抓则全队失败。",238,739,21,m.ASH,m.sans,0,865)

func paint_status(m,left: float,top: float) -> void:
	var y := top+84.0
	for id in net.names:
		if id==net.me or not net.poses.has(id): continue
		var p: Dictionary = net.poses[id]
		var tag: String = net.place(p)
		var detail: String = "采样" if p.scan else ("躲藏" if p.hidden else game.Investigation.TOOLS[p.tool])
		m.box(left,y-16,322,32,Color(m.NIGHT,0.72))
		m.words(net.names[id],left+11,y,18,m.IVORY,display_font,0,132,true)
		m.words(tag,left+160,y,17,m.SIGNAL,m.sans,0,74)
		m.words(detail,left+310,y,17,m.BRASS,m.sans,2,72)
		y += 34
	if net.marker_until>Time.get_ticks_msec():
		m.words(net.marker,left+10,y+7,20,m.BRASS,display_font,0,370,true)
	elif net.names.size()>1:
		m.words("G   发送位置",left+10,y+7,16,m.ASH,m.sans,0,210,true)
