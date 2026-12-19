extends RefCounted
## Printed sheets use the same aged, non-emissive paper as the inventory card.
const Builder := preload("res://scripts/campus_mesh.gd")
const PaperShader := preload("res://assets/register.gdshader")
const SHEETS := [
	preload("res://assets/teaching/sheet0.res"),preload("res://assets/teaching/sheet1.res"),
	preload("res://assets/teaching/sheet2.res"),preload("res://assets/teaching/sheet3.res"),
	preload("res://assets/teaching/sheet4.res"),preload("res://assets/teaching/sheet5.res")
]
enum { DUTY, ROLL_RIGHT, EXAM, TIMETABLE, RECEIPT, ROLL_LEFT }

static func mount(g: Builder, form: int, at: Vector3, size: Vector2, rot:=Vector3.ZERO) -> void:
	var cache: Dictionary = g.root.get_meta("paper_surfaces",{})
	if not cache.has(form):
		var stock:=ShaderMaterial.new()
		stock.shader=PaperShader
		stock.set_shader_parameter("writing",SHEETS[form])
		stock.set_shader_parameter("variation",float(form+6))
		stock.set_shader_parameter("speckle",g.pane.get_shader_parameter("speckle"))
		cache[form]=stock
		g.root.set_meta("paper_surfaces",cache)
	var sheet := g.sheet(at,size,cache[form],rot)
	sheet.visibility_range_end=6.5 if size.x<0.48 else 13.0
	sheet.visibility_range_end_margin=0.7
