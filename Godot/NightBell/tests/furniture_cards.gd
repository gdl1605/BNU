extends SceneTree
## Original die-cut property forms. Bake once in a windowed test run so printed
## type and handwritten strokes do not depend on installed fonts at play time.
## The shader adds grain in scene space; all printed ink is non-emissive.

class Register extends Node2D:
	const OBJECTS := ["点名册","示波器","磁带机","旧档案箱","颜料盒","借阅卡箱"]
	const DYE := Color("8d462a")
	const TYPE := Color("493825")
	const INK := Color("211f19")
	const INK_LIGHT := Color("655138")
	const FIBRE := Color("c69f63")
	const STAMP := Color("87311c")
	var printed := SystemFont.new()
	var written := SystemFont.new()
	var serial := SystemFont.new()
	var seal := SystemFont.new()
	var rng:=RandomNumberGenerator.new()
	var id:=0

	func _ready() -> void:
		printed.font_names=["STZhongsong","SimSun","Noto Serif SC","Microsoft YaHei"]
		written.font_names=["STXingkai","华文行楷","KaiTi","STKaiti"]
		serial.font_names=["Courier New","Consolas"]
		seal.font_names=["STLiti","STKaiti","KaiTi","SimSun"]
		serial.font_weight=700

	func _label(p: Vector2,s: String,font: Font,px: int,ink: Color) -> void:
		var w:=font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x
		var h:=(font.get_ascent(px)-font.get_descent(px))*0.5
		draw_string(font,p+Vector2(-0.5*w,h),s,HORIZONTAL_ALIGNMENT_LEFT,-1,px,ink)

	func _draw() -> void:
		rng.seed=1956+id*153
		draw_rect(Rect2(0,0,768,672),Color("cca76d"))
		for j in 3:
			var radius := [9.0,6.0,3.0][j] as float
			draw_rect(Rect2(radius,radius,768-radius*2,672-radius*2),Color(FIBRE,0.12),false,4.0)
		# Perforated stub on the left. The holes align with the physical punch.
		draw_dashed_line(Vector2(55,0),Vector2(55,672),Color(INK_LIGHT,0.64),1.8,11.0)
		for i in 19:
			draw_circle(Vector2(0,15+i*36),5.5,Color("614933"))
		for i in 2:
			_label(Vector2(26,251+i*65),"存根"[i],printed,32,INK_LIGHT)
		_label(Vector2(401,75),"北京师范大学",printed,55,TYPE)
		draw_line(Vector2(90,115),Vector2(724,115),DYE,3.4)
		draw_line(Vector2(90,124),Vector2(724,124),DYE,1.5)
		_label(Vector2(232,167),"教  具  保  管  卡",printed,32,TYPE)
		_label(Vector2(599,168),"No. %04d" % (8103+37*id),serial,36,DYE)
		draw_rect(Rect2(87,205,641,379),DYE,false,3.0)
		for y in [428,507]:
			draw_line(Vector2(88,y),Vector2(726,y),DYE,2.3)
		draw_line(Vector2(174,205),Vector2(174,429),DYE,2.3)
		draw_line(Vector2(269,429),Vector2(269,584),DYE,2.3)
		for i in 2:
			_label(Vector2(131,277+i*73),"品名"[i],printed,42,TYPE)
		var title: String = OBJECTS[id]
		var size := 152 if title.length()==3 else 122
		var spacing := 137 if title.length()==3 else 115
		for i in title.length():
			var x := 440+spacing*(i-(title.length()-1)*0.5)
			draw_set_transform(Vector2(x,318+rng.randf_range(-7.6,7.6)-i*1.7),rng.randf_range(-0.127,0.048))
			_label(Vector2(1.3,0),title[i],written,size,Color(INK,0.5))
			_label(Vector2.ZERO,title[i],written,size,INK)
		draw_set_transform(Vector2.ZERO)
		_label(Vector2(179,466),"存放地点",printed,32,TYPE)
		_label(Vector2(179,545),"登记日期",printed,32,TYPE)
		_label(Vector2(431,465),"第 %d 室" % (301+id),written,52,INK)
		_label(Vector2(444,547),"十一月%d日" % (7+id),written,49,INK)
		_label(Vector2(251,620),"教务处印制    乙种",printed,25,INK_LIGHT)
		# Double-edged vermilion chop, worn away where the rubber did not touch.
		draw_set_transform(Vector2(633,517),-0.192+0.023*id)
		draw_rect(Rect2(-94,-61,188,122),Color(STAMP,0.9),false,7.0)
		draw_rect(Rect2(-85,-52,170,104),Color(STAMP,0.78),false,2.1)
		_label(Vector2(-38,1),"封",seal,79,STAMP)
		_label(Vector2(40,1),"存",seal,79,STAMP)
		for i in 185:
			var p:=Vector2(rng.randf_range(-96,96),rng.randf_range(-63,63))
			draw_rect(Rect2(p,Vector2(rng.randf_range(0.7,3.8),rng.randf_range(0.4,2.4))),Color(FIBRE,rng.randf_range(0.24,0.8)))
		draw_set_transform(Vector2.ZERO)
		for p in [Vector2(96,59),Vector2(699,61)]:
			draw_circle(p,16,Color("99713d"))
			draw_circle(p,12.5,Color("d0b072"))
			draw_circle(p,9.0,Color("493323"))

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var surface:=SubViewport.new()
	surface.size=Vector2i(768,672)
	surface.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	surface.disable_3d=true
	root.add_child(surface)
	var print_card:=Register.new()
	surface.add_child(print_card)
	for i in 6:
		print_card.id=i
		print_card.queue_redraw()
		await process_frame
		await RenderingServer.frame_post_draw
		var img:=surface.get_texture().get_image()
		img.convert(Image.FORMAT_RGB8)
		if OS.get_cmdline_user_args():
			img.save_png(OS.get_cmdline_user_args()[0].path_join("card%d.png" % i))
		img.generate_mipmaps()
		var tex:=ImageTexture.create_from_image(img)
		var saved:=ResourceSaver.save(tex,"res://assets/teaching/card%d.res" % i,ResourceSaver.FLAG_COMPRESS)
		if saved != OK:
			push_error(error_string(saved))
			quit(1)
			return
	print("Six inventory forms baked")
	surface.free()
	quit()
