extends "res://scripts/ink.gd"
## The open notebook is a paused view. Room tests and discoveries come from the
## current case, except for the last leaf which is the player's saved collection.

const PAPER := Color("e3dcc6")
const HAIR := Color("91896d80")
const TITLES := ["证据研判","楼层图","行动指南","夜巡档案"]
var _paper: ImageTexture
var _live := false

func _ready() -> void:
	if DisplayServer.get_name() == "headless":
		return
	var tile := Image.create(256,256,false,Image.FORMAT_RGBA8)
	var rand := RandomNumberGenerator.new()
	rand.seed = 1344
	for y in 256:
		var fibre := rand.randf_range(-0.019,0.019)
		for x in 256:
			var n := rand.randf_range(0.927,1.0)+fibre
			tile.set_pixel(x,y,Color(n,n,n))
	_paper = ImageTexture.create_from_image(tile)

func paint() -> void:
	_live = game.book_origin != "title"
	dim(0.70)
	_binding()
	match game.page:
		0:
			_evidence()
		1:
			_plan()
		2:
			_manual()
		3:
			_archive()
	words("Q / E  翻页      ·      Esc  合上手册",800,859,19,IVORY,sans,1,580,true)

func _binding() -> void:
	box(146,109,1326,705,Color("020a0c99"))
	box(138,98,1324,708,Color("314343"))
	box(146,103,1308,696,Color("ab9e80"))
	box(151,111,1298,681,Color("93866e"))
	for i in 4:
		var x := 180.0+169*i
		var rect := Rect2(x,50,157,57)
		var hot := hit(rect,"page:%d" % i)
		var active: bool = i == game.page
		draw_rect(rect,PAPER if active else (Color("4e6964") if hot else Color("263a39")))
		words(TITLES[i],x+78.5,80,22,INK if active else (BRASS if hot else IVORY),bold if active else sans,1)
		if active:
			box(x,50,157,4,SEAL)
	var close_hover := hit(Rect2(1255,43,191,57),"back")
	words("合上手册   ×",1417,73,21,BRASS if close_hover else IVORY,sans,2,173,true)
	box(154,104,1292,681,PAPER)
	if _paper:
		draw_texture_rect(_paper,Rect2(154,104,1292,681),true,Color(PAPER,0.64))
	for i in 30:
		var f := float(i)/29.0
		box(792-2*i,104,2,681,Color(0.13,0.08,0.04,0.16*pow(1.0-f,2)))
		box(808+2*i,104,2,681,Color(0.17,0.10,0.05,0.18*pow(1.0-f,2)))
	box(794,104,14,681,Color("7c725b65"))
	line(Vector2(801,106),Vector2(801,783),Color("574d3f8a"),1.2)
	for y in [163,192,414,443,685,714]:
		for x in [784,817]:
			draw_circle(Vector2(x,y),4,Color("534d41"),true,-1,true)
		rule(784,y+1,33,Color("443f37"),3.9)
		rule(784,y-1,33,Color("9b9583"),1.3)
	for i in 2:
		var x := 210+i*642
		rule(x,723,538,HAIR)
		words("校 内  ·  夜 巡 手 册" if i==0 else "教 二 楼  /  三 层" if game.annex else "旧 回 廊  /  三 层",x,750,16,FADED,serif)
		words("%02d" % (game.page*2+1+i),x+538,750,17,FADED,mono,2)

func _heading(x: float, title: String, extra: String = "") -> void:
	words(title,x,165,38,INK,serif)
	words(extra,x+538,169,18,FADED,sans,2,274)
	rule(x,205,538,Color("676958"),2.0)
	rule(x,211,538,HAIR,1.0)

func _evidence() -> void:
	var ev: Array = game.rules.evidence if _live else []
	var found: bool = _live and game.rules.source_found
	var id: int = game.rules.haunted if found else -1
	_heading(210,"现场记录","案卷  %06d" % game.case_seed if _live else "空白档案")
	words("异常源",210,255,21,FADED)
	var place := "尚未定位" if _live else "调查中自动记录"
	if found:
		var room: Dictionary = game.campus.rooms[id]
		place = "%s  ·  %s" % [room.number,room.name]
	words(place,748,253,25,SEAL if found else FADED,bold,2)
	rule(210,288,538,HAIR)
	for i in 4:
		var y := 330+i*67
		var checked: bool = i in ev
		var tested: bool = found and (game.rules.samples[id] & (1<<i)) != 0
		var tint := BLUE if checked else FADED
		tool_symbol(i,Vector2(230,y),tint,0.90)
		words(Rules.TOOLS[i],268,y,21,FADED)
		words(Rules.CLUES[i],420,y,23,INK if checked else FADED,bold if checked else sans)
		words("已确认" if checked else ("未检出" if tested else "待检测"),693,y,19,tint,sans,2)
		box(713,y-11,22,22,tint,1.3)
		if checked:
			check_mark(Vector2(725,y),SEAL,10.0)
		elif tested:
			rule(717,y,14,FADED,1.6)
		rule(210,y+33,538,HAIR)
	var mark_text := "判定   /   未选择"
	if _live and game.choice >= 0:
		mark_text = "判定   /   "+Rules.ENTITIES[game.choice].name
	words(mark_text,210,615,28,SEAL,serif)
	words("%d / 2" % ev.size(),747,615,26,BLUE,mono,2)
	if _live and game.state.can_submit:
		button(Rect2(210,651,538,52),"提交报告并撤离" if game.choice >= 0 else "请在右页选择异常类型","report" if game.choice>=0 else "",true,true)
	else:
		var hint := "找到异常教室，在同一物件上用不同仪器取证。"
		if ev.size()==2:
			hint = "选好类型，回到 301 与 302 之间的出口按 E。"
		elif found:
			hint = "换用还未测试的仪器，确认两条不同证据。"
		para(hint,210,671,535,20,INK)
	_heading(852,"异常索引","数字键 1 – 6 选择" if _live else "对照两项证据")
	for i in 6:
		var entity: Dictionary = Rules.ENTITIES[i]
		var top := 230.0+79*i
		var active: bool = _live and game.choice==i
		var hover := hit(Rect2(844,top-4,555,74),"choose:%d" % i if _live else "")
		if active or hover:
			box(844,top-4,555,74,Color(SEAL,0.10) if active else Color(BLUE,0.095))
		words("%02d" % (i+1),857,top+17,18,FADED,mono)
		words(entity.name,902,top+16,26,SEAL if active else INK,bold)
		words(Rules.CLUES[entity.pair[0]],1036,top+16,19,BLUE if entity.pair[0] in ev else FADED)
		words("+",1135,top+16,18,FADED,mono)
		words(Rules.CLUES[entity.pair[1]],1169,top+16,19,BLUE if entity.pair[1] in ev else FADED)
		words(entity.trait,902,top+49,18,INK,sans,0,479)
		if _live:
			draw_circle(Vector2(1365,top+16),10,SEAL if active else FADED,false,1.4,true)
			if active:
				check_mark(Vector2(1367,top+15),SEAL,10)
		rule(852,top+73,538,HAIR)

func _plan() -> void:
	_heading(210,"楼层图","教二楼   /   03F" if game.annex else "旧回廊   /   03F")
	var center := Vector2(479,458)
	var k := 18.4
	var current: int = game.state.room if _live else -1
	var campus = game.campus
	for r in campus.rooms:
		var at: Vector2 = center+r.center*k
		var a: Vector2 = r.bounds.position*k+center
		var checked: bool = _live and (game.rules.inspected & (1<<r.id))
		var source: bool = _live and game.rules.source_found and r.id==game.rules.haunted
		if r.id==current or source or checked:
			draw_rect(Rect2(a,r.bounds.size*k),Color(SEAL,0.105) if source else Color(BLUE,0.14 if current==r.id else 0.063))
		var shift := 0.0
		if game.annex:
			shift = -20.0 if r.spot.y>r.center.y else 20.0
			if r.id==current and absf((game.player.pos.y-r.center.y)*k-shift)<39.0:
				shift = 0.0 if absf((game.player.pos.y-r.center.y)*k)>31.0 else shift
		var gap := 14.0 if game.annex else 36.0
		words(r.number,at.x,at.y+shift-gap,22,SEAL if source else INK,serif,1)
		words(r.name,at.x,at.y+shift+gap,16,INK,sans,1,105)
		var cabinet: Vector2 = center+r.locker*k
		box(cabinet.x-6,cabinet.y-11,12,22,BLUE)
		var station: Vector2 = center+r.spot*k
		draw_circle(station,5.5,SEAL,true,-1,true)
		if checked:
			line(at+Vector2(-41,29),at+Vector2(42,-31),Color(FADED,0.60),1.5)
	for rect in campus.walls:
		if rect.size.x>2.9 and rect.size.y>10:
			draw_rect(Rect2(rect.position*k+center,rect.size*k),Color(INK,0.18))
			words("天",center.x,center.y-16,21,FADED,serif,1)
			words("井",center.x,center.y+16,21,FADED,serif,1)
			continue
		draw_rect(Rect2(rect.position*k+center,rect.size*k),INK)
	box(center.x-25,center.y+12*k-3,50,6,SEAL)
	words("出 口",center.x,center.y+12*k+16,17,SEAL,bold,1)
	if _live:
		var player_at: Vector2 = center+game.player.pos*k
		var front: Vector2 = game.player.direction()
		var side := front.orthogonal()
		draw_circle(player_at,12,PAPER,true,-1,true)
		draw_colored_polygon(PackedVector2Array([player_at+front*15,player_at-front*7+side*8,player_at-front*4,player_at-front*7-side*8]),SEAL)
	_heading(852,"教室清单","采样地点与调查进度")
	for r in campus.rooms:
		var y: float = 256+r.id*57
		var text := "未进入"
		var col := FADED
		if _live:
			if game.rules.inspected & (1<<r.id):
				text = "已排除"
			elif game.rules.source_found and r.id==game.rules.haunted:
				text = "异常源"
				col = SEAL
			elif game.rules.visited & (1<<r.id):
				text = "已进入"
				col = BLUE
		words(r.number,852,y,22,BLUE,serif)
		words(r.name,920,y,21,INK)
		words(r.prop,1080,y,20,FADED)
		words(text,1388,y,19,col,bold,2)
		rule(852,y+28,538,HAIR)
	draw_circle(Vector2(861,617),6,SEAL)
	words("取证物件",879,617,20,INK)
	box(1046,607,11,20,BLUE)
	words("藏身铁柜",1073,617,20,INK)
	words("▲  你的位置",1387,617,20,SEAL,sans,2)
	words("讲台取证，后排藏身。前后门都能通行。" if game.annex else "门旁有柜，窗边有保管卡。回廊两端相通。",852,676,21,INK,serif)

func _manual() -> void:
	_heading(210,"调查仪器","1 – 4   /   鼠标滚轮")
	var desc := [
		"在门口朝里测，优先查超过 3 mG 的房间。\n靠近物件，达到 5 mG 才能确认过载。",
		"对准调查物件测温。温度低于 0 °C 才算证据，普通低温不能作数。",
		"站定后按住左键。若杂音中出现逆向回声，等录音完成再松开。",
		"切换后自动亮起。寻找保管卡上的荧光水痕，持续照射以确认。"
	]
	for i in 4:
		var y := 255.0 + i*115
		tool_symbol(i,Vector2(231,y+2),BLUE,0.95)
		words("%d   %s" % [i+1,Rules.TOOLS[i]],268,y,23,INK,bold)
		words(Rules.CLUES[i],748,y,20,SEAL,serif,2)
		para(desc[i],268,y+34,474,19,FADED,sans,1.48)
		if i < 3:
			rule(210,y+83,538,HAIR)
	_heading(852,"夜巡守则","先辨异常，再安全撤离")
	var lines := [
		["循声定位","听敲击声，比较电磁信号。靠近保管卡长按左键，确认房间。"],
		["两件证据","同一房间换仪器采样。按 J 对照异常索引，在右页选择相符的类型。"],
		["铃响避险","按 E 躲进教室里的铁柜。柜门响时按住空格屏息，等它走远再松手。"],
		["返回入口","铃声停后按 E 出柜。带齐证据回到 301 与 302 之间，按 E 提交报告。"]
	]
	for i in 4:
		var y := 249.0+i*91
		words(lines[i][0],852,y,21,SEAL,bold)
		para(lines[i][1],968,y,420,18,INK,sans,1.56)
	rule(852,597,538,HAIR)
	words("WASD  移动    Shift  冲刺    Ctrl  蹲行    F  手电",852,624,18,BLUE,sans,0,539)
	words("右键  细看仪表    R  手记    M  地图    H  指南",852,657,18,BLUE,sans,0,539)
	words("Esc  暂停    F8  隐藏提示    F11  全屏",852,691,18,BLUE,sans,0,539)

func _archive() -> void:
	var records: Dictionary = game.data.records
	_heading(210,"遗留手记","已收集  %d / 6" % game.data.count_notes())
	for i in 6:
		var y := 257.0+i*58
		var found: bool = (records.notes & (1<<i)) != 0
		var active: bool = i==game.note_id and found
		var hover := hit(Rect2(204,y-26,550,52),"memo:%d" % i if found else "")
		if active or hover:
			box(204,y-26,550,52,Color(SEAL if active else BLUE,0.10))
		words(str(301+i),217,y,21,FADED,serif)
		words(game.campus.rooms[i].name,287,y,21,INK)
		words(Data.MEMOS[i][0] if found else "尚未寻获",725,y,22,SEAL if found else FADED,serif,2)
		rule(211,y+29,537,HAIR)
	words("调查  %d 次     /     正确  %d 次     /     最高分  %d" % [records.cases,records.solved,records.best],210,622,20,INK,sans,0,537)
	var found_types := 0
	for i in 6:
		if records.identified & (1<<i):
			found_types += 1
	words("已识别的异常类型    %d / 6" % found_types,210,676,20,BLUE)
	if game.note_id < 0 or not (records.notes & (1 << game.note_id)):
		_heading(852,"档案室","校内留存")
		words("还没有收到手记。",852,301,30,INK,serif)
		para("每间教室的取证物件旁，都留着一张纸。靠近它按 R 收起。即使未能撤离，手记也会保留。",852,381,512,22,FADED)
		return
	var memo: Array = Data.MEMOS[game.note_id]
	_heading(852,memo[0],memo[1])
	for i in 9:
		rule(854,294+i*42,533,HAIR)
	para(memo[2],858,272,525,25,Color("2a4549"),serif,1.68)
	draw_set_transform(offset+Vector2(1287,641),-0.13)
	box(-76,-30,152,60,Color(SEAL,0.76),2.5)
	box(-70,-24,140,48,Color(SEAL,0.58),1.2)
	words("已  归  档",0,-1,24,SEAL,serif,1)
	draw_set_transform(offset)
