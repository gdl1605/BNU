extends SceneTree
## Small printed props, authored specifically for the game. Run windowed with
## --audio-driver Dummy, optionally followed by -- and a preview directory.
class Page extends Node2D:
	const INK := Color("423928")
	const PENCIL := Color("595443")
	const SEAL := Color("89341f")
	const RULE := Color("806247")
	const PULP := Color("d0b986")
	const OLD_BLUE := Color("30403d")
	var type := SystemFont.new()
	var kaiti := SystemFont.new()
	var cursive := SystemFont.new()
	var r:=RandomNumberGenerator.new()
	var which := 0

	func _ready() -> void:
		type.font_names=["SimSun","Noto Serif SC","Microsoft YaHei"]
		kaiti.font_names=["KaiTi","FangSong","Noto Serif SC"]
		cursive.font_names=["STXingkai","KaiTi","FangSong"]

	func _text(x:float,y:float,s:String,px:int,font:Font,ink:=INK) -> void:
		draw_string(font,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,px,ink)
	func _line(x:float,y:float,w:float,color:=INK,h:=2.0) -> void:
		draw_rect(Rect2(x,y,w,h),color)
	func _stamp(x:float,y:float,sz:float,angle:float=0.0) -> void:
		draw_set_transform(Vector2(x,y),-0.172+angle,Vector2(sz,sz))
		draw_arc(Vector2.ZERO,53,0,TAU,96,Color(SEAL,0.8),4.3,true)
		draw_arc(Vector2.ZERO,47,0,TAU,96,Color(SEAL,0.77),1.4,true)
		_text(-39,13,"留存",39,kaiti,SEAL)
		_text(-22,-22,"教务",20,type,SEAL)
		_text(-22,34,"十三",18,type,SEAL)
		for i in 130:
			_line(r.randf_range(-52,51),r.randf_range(-52,51),r.randf_range(0.5,3.9),Color(PULP,0.58),r.randf_range(0.4,1.9))
		draw_set_transform(Vector2.ZERO)
	func _draw() -> void:
		r.seed=1112+which*13
		draw_rect(Rect2(0,0,768,544),PULP)
		match which:
			0: _report()
			1: _ledger()
			2: _exam()
			3: _timetable()
			4: _archive()
			5: _ledger()

	func _report() -> void:
		# Portrait paper, turned in the atlas to share the same image size.
		draw_set_transform(Vector2(768,0),PI*0.5)
		_text(54,74,"北京师范大学值班记录",42,type,SEAL)
		_line(29,98,486,SEAL,4)
		_line(29,106,486,SEAL,1.5)
		_text(53,157,"保  管  室                 第 13 号",24,type)
		_text(50,217,"夜班交接",33,kaiti,OLD_BLUE)
		var report:=["终场铃后，逐间核对门窗。","收妥登记册，锁好教具橱。","清点遗留物品，移交值班室。","钥匙暂缺一枚。","所有灯已关闭。"]
		for i in 5:
			_line(45,286+i*52,456,Color(RULE,0.75))
			_text(66,277+i*52,report[i],28,cursive)
		_text(39,593,"交接时间",26,type)
		_line(166,598,310,RULE)
		_text(213,588,"十一月十三日",35,cursive,OLD_BLUE)
		_line(34,694,476,SEAL,2.0)
		_text(51,735,"夜  班    交  接    乙  联",23,type,SEAL)
		draw_set_transform(Vector2.ZERO)
		_stamp(157,401,1.03,PI*0.5)

	func _ledger() -> void:
		_text(139,63,"北京师范大学课堂考勤登记表",37,type)
		_text(68,118,"班级    甲班",23,kaiti,OLD_BLUE)
		_text(460,115,"学期    秋季学期",23,kaiti,OLD_BLUE)
		draw_rect(Rect2(36,138,693,348),INK,false,3)
		for i in 10: _line(36,174+i*31,693,RULE,1.6)
		_text(50,165,"序号",21,type)
		_text(116,165,"学  号",21,type)
		for j in 10:
			var x:=197.0+53*j
			_line(x,140,1.82,RULE,346)
			_text(x+11,164,"%02d" % (j+1),21,type)
		_line(104,140,1.72,RULE,346)
		for i in 10:
			_text(55,198+i*31,"%02d" % (i+(33 if which==1 else 23)),24,kaiti)
			_text(112,198+i*31,"%04d" % (i+(4281 if which==1 else 4271)),22,type)
			for j in 10:
				if r.randf()<0.12: continue
				var p:=Vector2(214+j*53+r.randf_range(-3,5),192+i*31)
				if r.randf()>0.87:
					draw_arc(p,9,0.02,6.55,18,SEAL,2.3,true)
					continue
				draw_line(p-Vector2(4,1),p+Vector2(2,6),OLD_BLUE,2.5,true)
				draw_line(p+Vector2(2,6),p+Vector2(r.randf_range(14,21),-13),OLD_BLUE,2.2,true)
		if which==1:
			_text(41,523,"43",29,cursive,SEAL)
			_text(117,523,"到",31,cursive,SEAL)
			_line(37,528,671,SEAL,1.8)
			_stamp(661,480,0.78)
		else:
			_text(43,522,"班级考勤记录    十一月",24,cursive,OLD_BLUE)

	func _exam() -> void:
		draw_dashed_line(Vector2(71,12),Vector2(71,531),INK,1.6,9)
		for i in 3:
			_text(28,137+i*132,"密封线"[i],23,type)
		_text(177,41,"北京师范大学   秋季学期期末考试",28,type)
		_text(103,86,"课程       教育学原理        满分   100 分      考试时间 120 分钟",18,type)
		_line(98,99,642,INK,2)
		_line(98,104,642,INK,1)
		_line(417,116,1,RULE,366)
		for i in 2:
			var edge:=104+i*326
			for j in 3:
				var n:=j+3*i+1
				_text(edge,137+j*122,"%d.  "%n+["填空题","单项选择","名词解释","判断题","简答题","材料分析"][n-1],18,type)
				var questions: Array = [
					["教育目的对教学活动具有哪些作用？","请依次填写。","(1)             (2)             (3)"],
					["哪一种方法可记录课堂上发生的行为？","甲  访谈    乙  课堂观察","丙  文献分析    丁  自我报告"],
					["请分别解释下列概念。","(1) 课堂观察    (2) 课程评价","(3) 学习动机    (4) 潜在课程"],
					["请判断下列命题是否正确并简述理由。","课堂上的沉默代表没有参与学习。","直接观察总能准确知道学生的想法。"],
					["如何在教学中提高课堂提问的有效性？","请举例说明观察记录应注意的问题。","请在规定的区域内作答。"],
					["一间应有四十二人的教室，点名结束后，","记录表上却多出了一行。若不能再次","进入教室，该如何验证出席人数？"]
				]
				for k in 3:
					_text(edge+4,160+j*122+k*20,questions[n-1][k],14,type,PENCIL)
				_line(edge,216+j*122,292,RULE,0.9)
		_text(315,514,"第 1 页    共 8 页",16,kaiti)

	func _timetable() -> void:
		_text(233,46,"公 共 教 室 课 程 表",33,type)
		_text(34,80,"秋季学期    第十一周",20,kaiti)
		_text(566,78,"教务办公室",20,kaiti)
		draw_rect(Rect2(21,97,726,419),RULE,false,3)
		for i in 6:
			var x:=28+121*i
			_line(x-7,97,2,RULE,418)
			_text(x+29,130,["节次","周一","周二","周三","周四","周五"][i],23,type)
			for j in 6:
				if i==0:
					_line(22,145+62*j,722,RULE,1.7)
					_text(45,180+62*j,"%d-%d" % [1+j*2,2+j*2],23,type)
					continue
				if r.randf()<0.35: continue
				var s: String=["高等数学","大学英语","中国文学","教育学","书法基础","古代汉语","大学物理","普通话","民俗学"][r.randi_range(0,8)]
				_text(x+8,181+62*j,s,21,kaiti,OLD_BLUE)
		_stamp(672,451,0.83)
	func _archive() -> void:
		_text(205,91,"档 案 移 交 单",52,type)
		_line(57,123,647,SEAL,6)
		_line(57,135,647,SEAL,2)
		draw_rect(Rect2(55,170,654,334),INK,false,3)
		for i in 3:
			_line(55,250+82*i,655,RULE,3)
		_line(247,170,3,RULE,331)
		for i in 4:
			_text(86,226+i*82,["编  号","日  期","保管期","签  收"][i],40,type)
			_text(292,226+i*82,["B—11—10","十一月十日","永久",""][i],48,cursive,OLD_BLUE)
		_stamp(604,434,1.55)

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var surface:=SubViewport.new()
	surface.size=Vector2i(768,544)
	surface.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	surface.disable_3d=true
	root.add_child(surface)
	var page:=Page.new()
	surface.add_child(page)
	for i in 6:
		page.which=i
		page.queue_redraw()
		await process_frame
		await RenderingServer.frame_post_draw
		var img:=surface.get_texture().get_image()
		if i==0: img.rotate_90(COUNTERCLOCKWISE)
		img.convert(Image.FORMAT_RGB8)
		if OS.get_cmdline_user_args():
			img.save_png(OS.get_cmdline_user_args()[0].path_join("sheet%d.png"%i))
		img.generate_mipmaps()
		var tex:=ImageTexture.create_from_image(img)
		var err:=ResourceSaver.save(tex,"res://assets/teaching/sheet%d.res"%i,ResourceSaver.FLAG_COMPRESS)
		if err!=OK:
			push_error(error_string(err))
			quit(1)
			return
	print("Six paper props baked")
	surface.free()
	quit()
