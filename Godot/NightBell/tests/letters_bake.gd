extends SceneTree
## Bake the smaller cloister signs once. A hand-drawn outline can overlap
## itself, so keep the glyph coverage rather than tessellating it as geometry.
const CELL := Vector2i(1280,256)
const COUNT := 14
class Ink extends Node2D:
	const Faces := preload("res://scripts/typefaces.gd")
	const Plan := preload("res://scripts/campus.gd")
	func _draw() -> void:
		draw_rect(Rect2(0,0,CELL.x,CELL.y*COUNT),Color.BLACK)
		for index in COUNT:
			var face := Faces.PRINT
			var value := ""
			if index < 6:
				value = str(301+index)
			elif index < 12:
				face = Faces.WRITING
				value = Plan._ROOMS[index-6][0]
			else:
				value = "北 梯 封 闭" if index==12 else "三"
			var pixel := 200
			var size := face.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,pixel)
			var base := (face.get_ascent(pixel)-face.get_descent(pixel))*0.5
			var at := Vector2(640-size.x*0.5,128+index*256+base).round()
			draw_string_outline(face,at,value,HORIZONTAL_ALIGNMENT_LEFT,-1,pixel,3,Color.WHITE)
			draw_string(face,at,value,HORIZONTAL_ALIGNMENT_LEFT,-1,pixel,Color.WHITE)

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	if DisplayServer.get_name()=="headless":
		quit(1)
		return
	var page := SubViewport.new()
	page.size = CELL*Vector2i(1,COUNT)
	page.disable_3d = true
	page.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(page)
	page.add_child(Ink.new())
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	var mask := page.get_texture().get_image()
	mask.convert(Image.FORMAT_L8)
	mask.generate_mipmaps()
	var status := ResourceSaver.save(ImageTexture.create_from_image(mask),"res://assets/plates/letters.res",ResourceSaver.FLAG_COMPRESS)
	print("Printed cloister letters ",mask.get_size()," ",error_string(status))
	page.free()
	quit(0 if status==OK else 1)
