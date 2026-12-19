extends RefCounted
## Recessed plaques carry aged ink in the material itself. No unlit text layer.
const MASTER := preload("res://assets/plates/enamel.res")
const ENAMEL := preload("res://assets/plates.gdshader")

static func mount(g, pos: Vector3, width: float, id: int, flip := false, weathered := true) -> void:
	var mat := ShaderMaterial.new()
	mat.shader = ENAMEL
	mat.set_shader_parameter("print_mask",MASTER)
	mat.set_shader_parameter("wear",g.pane.get_shader_parameter("speckle"))
	mat.set_shader_parameter("version",float(id))
	mat.set_shader_parameter("finish",0.27 if weathered else 0.08)
	mat.set_shader_parameter("face",Color("ba955c") if weathered else Color("275049"))
	mat.set_shader_parameter("ink",Color("2b1d16") if weathered else Color("c3af82"))
	var h := width*0.375
	g.push(pos, PI if flip else 0.0, 0.0, -0.006+0.008*sin(3.6*id))
	g.block(Vector3(0,0,-0.018),Vector3(width+0.022,h+0.018,0.025),"372d20",g.METAL)
	g.sheet(Vector3.ZERO,Vector2(width,h),mat)
	for s in [-1,1]:
		var spot := Vector3(0.452*width*s,0.0,0.004)
		g.oval(spot,Vector3(0.021,0.021,0.013),"604b2c",g.METAL)
		g.block(spot+Vector3(0,0,0.007),Vector3(0.014,0.0019,0.0012),"201f18",g.PAINT,Vector3(0,0,s*1.2))
	g.pop()

const LETTERS := preload("res://assets/plates/letters.res")
const FOIL := preload("res://assets/lettering.gdshader")

static func print_ink(g, pos: Vector3, index: int, height: float, pigment: String, yaw: float, reflectance: float) -> void:
	var mat := ShaderMaterial.new()
	mat.shader = FOIL
	var span := 0.33 if index<6 else (0.21 if index==13 else 1.0)
	mat.set_shader_parameter("print_mask",LETTERS)
	mat.set_shader_parameter("grain",g.pane.get_shader_parameter("speckle"))
	mat.set_shader_parameter("row",float(index))
	mat.set_shader_parameter("span",span)
	mat.set_shader_parameter("tint",Color(pigment))
	mat.set_shader_parameter("reflectance",reflectance)
	var plate = g.sheet(pos,Vector2(height*6.4*span,height*1.28),mat,Vector3(0,yaw,0))
	plate.visibility_range_end = clampf(height*129.0,4.7,26.0)
