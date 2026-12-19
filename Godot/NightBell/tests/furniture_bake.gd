extends SceneTree
## Offline chalk lettering. Black is empty slate; the in-game shader adds smears
## and broken chalk texture in surface space. No bitmap photos are sampled.
## Run windowed with the Dummy audio driver. The viewport is independent of DPI.

class Homework extends Node2D:
	const WHITE := Color("e3e1cb")
	const PALE := Color("9cb4ad")
	const LEMON := Color("efcd76")
	const PINK := Color("ee9072")
	const FAINT := Color("45514c")
	var face := SystemFont.new()
	var latin := SystemFont.new()
	var rng := RandomNumberGenerator.new()
	var variant := 0

	func _ready() -> void:
		face.font_names = ["KaiTi","STKaiti","Noto Serif SC","SimSun"]
		latin.font_names = ["Segoe Print","Comic Sans MS","Georgia"]
		face.font_weight = 600

	func _line(start: Vector2, end: Vector2, col:=WHITE, width:=2.2) -> void:
		var prev := start
		var n := maxi(1,roundi((end-start).length()/21.0))
		for j in n:
			var next := start.lerp(end,(j+1.0)/n) + Vector2(rng.randf_range(-1.8,1.8),rng.randf_range(-1.8,1.8))
			draw_line(prev,next,Color(col,rng.randf_range(0.76,1.0)),width*rng.randf_range(0.76,1.25),true)
			prev=next

	func _oval(x: float,y: float,w: float,h: float,col:=LEMON) -> void:
		var prev := Vector2(x+w,y)
		for i in range(1,50):
			var a:=i*0.135
			var next := Vector2(x+cos(a)*w,y+sin(a)*h+cos(a*2.0)*3.4-a)
			draw_line(prev,next,col,rng.randf_range(1.6,3.0),true)
			prev=next

	func _text(x: float,y: float,s: String,sz: int,c:=WHITE,english:=false) -> void:
		var pos:=x
		var font:=latin if english else face
		var slope:=rng.randf_range(-0.016,0.009)
		for ch in s:
			var loc:=Vector2(pos,y+(pos-x)*slope+rng.randf_range(-2.6,2.6))
			draw_set_transform(loc,rng.randf_range(-0.067,0.037))
			var size:=roundi(float(sz)*rng.randf_range(0.96,1.04))
			draw_string(font,Vector2.ZERO,ch,HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(c,rng.randf_range(0.81,1.0)))
			pos+=font.get_string_size(ch,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x+0.8
		draw_set_transform(Vector2.ZERO)

	func _arrow(x: int,y: int,w: int,c:=WHITE) -> void:
		var p:=Vector2(x+w,y)
		_line(Vector2(x,y),p,c)
		_line(p-Vector2(19,11),p,c)
		_line(p-Vector2(17,-9),p,c)

	func _draw() -> void:
		rng.seed=1902+variant*11
		draw_rect(Rect2(0,0,1536,576),Color.BLACK)
		# Old strokes, partially wiped by a dusty eraser.
		_text(43,159,"作业  1.  2.  3.   签到",32,FAINT)
		_text(546,474,"晚自习",32,FAINT)
		_text(1050,362,"周三之前交到办公室",31,FAINT)
		_line(Vector2(91,177),Vector2(484,175),FAINT)
		_line(Vector2(1133,143),Vector2(1124,422),FAINT)
		match variant:
			0:
				_text(65,84,"教育学原理",58,WHITE)
				_line(Vector2(65,105),Vector2(369,94),LEMON,3.4)
				_text(445,75,"第七讲   课堂观察",34,PALE)
				_text(64,223,"一、学生参与",43,LEMON)
				_text(134,287,"显性",37)
				_arrow(246,273,104)
				_text(395,285,"提问  /  回应",37)
				_text(139,359,"隐性",37)
				_arrow(248,346,107)
				_text(400,356,"倾听  /  沉默",37)
				_text(73,466,"二、如何记录？",41)
				_text(837,87,"观察表",47)
				_text(1266,79,"11 月 7 日",36,LEMON)
				_text(849,179,"应到",38)
				_text(1094,179,"实到",38)
				_text(1346,179,"缺席",38)
				for i in 4: _line(Vector2(806,116+i*89),Vector2(1484,118+i*89),PALE)
				for x in [806,1003,1260,1481]: _line(Vector2(x,115),Vector2(x-3,381),PALE)
				_text(875,277,"42",55,WHITE,true)
				_text(1104,276,"43",55,PINK,true)
				_oval(1144,254,70,43,PINK)
				_text(1353,278,"?",54,WHITE,true)
				_text(982,461,"最后一排",46,PALE)
				_text(1279,488,"谁在答到",38,PINK)
			1:
				_text(52,91,"简谐振动与波",55,LEMON)
				_text(502,82,"§ 3.2",39,WHITE,true)
				_text(76,198,"x = A cos(ωt + φ)",48,WHITE,true)
				_text(109,289,"T = 2π / ω",46)
				_text(128,393,"频率   振幅   初相",39,PALE)
				_text(859,85,"示波器   双通道",45)
				_text(1322,86,"11 / 08",32,PALE)
				_arrow(865,296,603)
				_line(Vector2(886,103),Vector2(885,443),WHITE)
				for j in 3:
					var last:=Vector2(885,296)
					for i in 104:
						var u:=i*0.124
						var t:=Vector2(885+i*5.2,296-100*sin(u+j*0.55)*(1.0-j*0.2))
						draw_line(last,t,[WHITE,PALE,LEMON][j],2.5,true)
						last=t
				_text(957,514,"每 13 秒  多一组脉冲",39,PINK)
			2:
				_text(57,86,"Academic English",52,LEMON,true)
				_text(94,193,"Unit 4   /   Listening",44,WHITE,true)
				_line(Vector2(89,219),Vector2(598,213),PALE)
				_text(86,290,"1.  Take notes.",41,WHITE,true)
				_text(91,359,"2.  Play it back.",41,WHITE,true)
				_text(89,437,"3.  Listen again.",40,WHITE,true)
				_text(851,98,"Dictation  -  Track 09",43,WHITE,true)
				_text(856,202,"一遍听大意",41)
				_text(855,275,"二遍记细节",41)
				_text(854,354,"三遍听见",41,PALE)
				_line(Vector2(1061,353),Vector2(1288,352),LEMON)
				_text(1188,459,"别按倒放",44,PINK)
			3:
				_text(63,97,"期  末  考  试",54,WHITE)
				_text(68,234,"考试时间",41,LEMON)
				_text(102,323,"18 : 00  —  20 : 00",48)
				_text(64,447,"试卷共  8  页，满分 100 分",39)
				_text(857,81,"请核对座位号",41)
				_text(858,179,"考试结束后，将试卷",40)
				_text(855,253,"反扣在桌面上。",40)
				_line(Vector2(839,275),Vector2(1151,273),LEMON)
				_text(842,391,"应收 42",46)
				_text(1167,396,"实收 41",45,LEMON)
				_text(1056,487,"还差一份",39,PINK)
			4:
				_text(58,91,"艺术鉴赏 · 静物写生",54,LEMON)
				_text(93,208,"比例   结构   光影",43)
				_text(150,289,"近实",38)
				_arrow(253,282,132)
				_text(429,286,"远虚",38)
				_text(142,366,"明暗交界线",38)
				_line(Vector2(123,385),Vector2(380,378),PINK)
				_text(82,487,"注意  投影方向",38,PALE)
				_oval(1063,350,159,43,PALE)
				_oval(1064,152,77,18)
				for s in [-1,1]:
					_line(Vector2(1064+157*s,354),Vector2(1063+76*s,148))
				_oval(1335,344,94,92,WHITE)
				for i in 10:
					_line(Vector2(1118+i*8,239+i*8),Vector2(1077+i*8,345+i*2),PALE)
				_text(880,73,"光源",36)
				_text(1187,506,"不要画第三件",36,PINK)
			5:
				_text(58,95,"现代文学选读",54,LEMON)
				_text(77,218,"一、叙事视角",43,WHITE)
				_text(136,296,"谁在讲？    谁在听？",38)
				_text(75,405,"二、回忆与现实",40)
				_text(835,96,"阅读笔记",49)
				_line(Vector2(841,119),Vector2(1139,111),PALE)
				_text(843,211,"借阅日期   11 / 12",42)
				_text(852,295,"归还日期   11 / 11",42)
				_oval(1216,274,112,45,PINK)
				_text(934,422,"最后一页是空的",43,PALE)
				_text(1320,503,"吗？",43,PINK)

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var target := SubViewport.new()
	target.size=Vector2i(1536,576)
	target.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	target.disable_3d=true
	root.add_child(target)
	var work:=Homework.new()
	target.add_child(work)
	for i in 6:
		work.variant=i
		work.queue_redraw()
		await process_frame
		await RenderingServer.frame_post_draw
		var img:=target.get_texture().get_image()
		img.convert(Image.FORMAT_RGB8)
		if OS.get_cmdline_user_args():
			img.save_png(OS.get_cmdline_user_args()[0].path_join("board%d.png" % i))
		img.generate_mipmaps()
		var tex:=ImageTexture.create_from_image(img)
		var saved:=ResourceSaver.save(tex,"res://assets/teaching/board%d.res" % i,ResourceSaver.FLAG_COMPRESS)
		if saved != OK:
			push_error(error_string(saved))
			quit(1)
			return
	print("Six lecture boards baked")
	target.free()
	quit()
