extends SceneTree
## Print the four title glyphs into one high resolution image. The lettering
## and seal remain identical in the packaged game, regardless of system fonts.
const DEST := "res://assets/title.res"
const SCALE := 3
const AREA := Vector2i(556,182)

class Impression extends Node2D:
	var pen := SystemFont.new()
	var press := preload("res://assets/type/SchoolSong.ttf")
	func _ready() -> void:
		pen.font_names = ["STXingkai","华文行楷","KaiTi"]
		pen.fallbacks = [preload("res://assets/type/SchoolBrush.ttf")]

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO,AREA*SCALE),Color.BLACK)
		for i in 4:
			var pt := Vector2(7+123*i,89+[2,-5,10,0][i])*SCALE
			var sz: int = [139,141,143,149][i]*SCALE
			var base := 0.5*(pen.get_ascent(sz)-pen.get_descent(sz))
			draw_set_transform(pt,[-0.043,0.029,-0.083,0.035][i])
			var tone := Color.RED if i==2 else Color.GREEN
			draw_string(pen,Vector2(0,base),"第十三声"[i],HORIZONTAL_ALIGNMENT_LEFT,-1,sz,tone)
		draw_set_transform(Vector2(518,114)*SCALE,0.095)
		draw_rect(Rect2(Vector2(-15,-28)*SCALE,Vector2(30,56)*SCALE),Color.RED,false,2*SCALE,true)
		draw_rect(Rect2(Vector2(-12.8,-25.8)*SCALE,Vector2(25.6,51.6)*SCALE),Color.RED,false,0.65*SCALE,true)
		for i in 2:
			var size := 23*SCALE
			var at := Vector2(-11.5,12.0 if i else -12.0)*SCALE
			at.y += 0.5*(press.get_ascent(size)-press.get_descent(size))
			draw_string(press,at,"夜巡"[i],HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color.RED)

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	if DisplayServer.get_name()=="headless":
		quit(2)
		return
	var surface := SubViewport.new()
	surface.disable_3d = true
	surface.size = AREA*SCALE
	root.add_child(surface)
	surface.add_child(Impression.new())
	surface.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	for i in 3:
		await process_frame
	await RenderingServer.frame_post_draw
	var mask := surface.get_texture().get_image()
	var out := Image.create(mask.get_width(),mask.get_height(),false,Image.FORMAT_RGBA8)
	var paper := FastNoiseLite.new()
	paper.seed = 3465
	paper.frequency = 0.036
	var rng := RandomNumberGenerator.new()
	rng.seed = 1213
	for y in out.get_height():
		for x in out.get_width():
			var ink := mask.get_pixel(x,y)
			if ink.r+ink.g < 0.002:
				continue
			var scar := paper.get_noise_2d(x*1.8,y*0.24)
			var dry := paper.get_noise_2d(x*0.23,y*0.63)
			var grain := rng.randf()
			var stipple := paper.get_noise_2d(x*4.1,y*3.1)
			var fade := smoothstep(0.39,0.72,stipple*0.57+grain*0.40+0.48*scar+0.21*dry)
			var pigment := Color("c14c31") if ink.r>ink.g else Color("e4d5ad")
			pigment *= 0.98 + 0.19*dry - 0.11*float(y)/out.get_height()+0.13*grain
			pigment.a = (1.0-fade*0.85)*maxf(ink.r,ink.g)
			out.set_pixel(x,y,pigment)
	out.fix_alpha_edges()
	out.generate_mipmaps()
	var status := ResourceSaver.save(ImageTexture.create_from_image(out),DEST,ResourceSaver.FLAG_COMPRESS)
	print("Printed title ",out.get_size()," ",error_string(status))
	surface.free()
	quit(0 if status==OK else 1)
