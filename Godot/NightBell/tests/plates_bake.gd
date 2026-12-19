extends SceneTree
## Off-line print master for the metal signs. An eight-bit mip chain avoids
## per-glyph aliasing in oblique views; colour and wear come from the material.
class Printer extends Node2D:
	var kai := SystemFont.new()
	var song := SystemFont.new()
	var numerals := SystemFont.new()
	var pen := SystemFont.new()

	func _ready() -> void:
		kai.font_names = ["STKaiti","KaiTi","SimSun"]
		kai.font_weight = 650
		song.font_names = ["STZhongsong","Noto Serif SC","SimSun"]
		song.font_weight = 640
		numerals.font_names = ["Times New Roman","Baskerville Old Face","Georgia"]
		numerals.font_weight = 700
		pen.font_names = ["STXingkai","KaiTi","STKaiti"]

	func stamp(font: Font, s: String, x: int,y: int,h: int,fatten := 0) -> void:
		var rect := font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,h)
		var origin := Vector2(x-rect.x*0.5,y+(font.get_ascent(h)-font.get_descent(h))*0.5).round()
		if fatten:
			draw_string_outline(font,origin,s,HORIZONTAL_ALIGNMENT_LEFT,-1,h,fatten,Color.WHITE)
		draw_string(font,origin,s,HORIZONTAL_ALIGNMENT_LEFT,-1,h,Color.WHITE)

	func _draw() -> void:
		draw_rect(Rect2(0,0,1024,384*11),Color.BLACK)
		for i in 6:
			var y := i*384
			stamp(kai,"教",179,y+129,135,3)
			stamp(kai,"二",179,y+251,134,3)
			draw_rect(Rect2(284,y+73,5,238),Color.WHITE)
			stamp(numerals,str(301+i),619,y+173,361)
		for i in 3:
			var y := (i+6)*384+192
			stamp(song,["教 二 楼","西 楼 梯","后   门"][i],512,y,212,2)
		stamp(kai,"第三层",512,9*384+192,231,3)
		stamp(pen,"教二楼",512,10*384+191,280,3)

func _initialize() -> void:
	call_deferred("_print")

func _print() -> void:
	if DisplayServer.get_name()=="headless":
		quit(2)
		return
	var stage := SubViewport.new()
	stage.disable_3d = true
	stage.size = Vector2i(1024,384*11)
	root.add_child(stage)
	stage.add_child(Printer.new())
	stage.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	for i in 5:
		await process_frame
	await RenderingServer.frame_post_draw
	var tex := stage.get_texture().get_image()
	tex.convert(Image.FORMAT_L8)
	tex.generate_mipmaps()
	var dir := ProjectSettings.globalize_path("res://assets/plates")
	DirAccess.make_dir_recursive_absolute(dir)
	var status := ResourceSaver.save(ImageTexture.create_from_image(tex),"res://assets/plates/enamel.res",ResourceSaver.FLAG_COMPRESS)
	print("Sign master ",tex.get_size(),"  ",error_string(status))
	stage.free()
	quit(0 if status==OK else 1)
