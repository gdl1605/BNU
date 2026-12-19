extends RefCounted
## A build-time palette for the teaching wing. Static pieces share one MultiMesh
## per primitive and room. The light masks stop light leaking between rooms.

const SurfaceShader := preload("res://assets/campus_surface.gdshader")
const GlassShader := preload("res://assets/campus_glass.gdshader")
const PAINT := 0
const METAL := 1
const WOOD := 2
const PLASTER := 3
const TILE := 4
const CEILING := 5
const PAPER := 6
const GLOW := 7
const CLOTH := 8
const PARQUET := 9
const STONE := 10
const HALL_FLOOR := 11
const BRICK := 12
const RUST := 13
const GLASS := 14
const _BOX := 0
const _ROD := 1
const _BALL := 2
const _LEAF := 3
const _GINKGO := 4
const _SHAPE_COUNT := 5

var root: Node3D
var _transform := Transform3D.IDENTITY
var _stack: Array[Transform3D] = []
var _mat := ShaderMaterial.new()
var _shapes: Array[Mesh] = []
var _batches := {}
var _tints := {}
const Type := preload("res://scripts/typefaces.gd")
var _fonts: Array[Font] = []
var _zone := 0
var pane := ShaderMaterial.new()
var rain := ShaderMaterial.new()
var cracked := ShaderMaterial.new()


func weather(now: float, blackout: float, lightning: float) -> void:
	_mat.set_shader_parameter("clock",now)
	_mat.set_shader_parameter("blackout",blackout)
	for glass in [rain,pane,cracked]:
		glass.set_shader_parameter("clock",now)
		glass.set_shader_parameter("flash",lightning)


func _init(parent: Node3D) -> void:
	root = parent
	var noise := FastNoiseLite.new()
	noise.seed = 1931
	noise.frequency = 0.037
	noise.fractal_octaves = 5
	noise.noise_type = FastNoiseLite.TYPE_SIMPLEX
	var image := noise.get_seamless_image(384, 384)
	image.generate_mipmaps()
	var grain := ImageTexture.create_from_image(image)
	_mat.shader = SurfaceShader
	_mat.set_shader_parameter("speckle", grain)
	for glass in [pane, rain, cracked]:
		glass.shader = GlassShader
		glass.set_shader_parameter("speckle", grain)
		glass.set_shader_parameter("exterior", glass == rain)
		glass.set_shader_parameter("fractured",glass == cracked)
	var cylinder := CylinderMesh.new()
	cylinder.height = 1.0
	cylinder.radial_segments = 16
	cylinder.rings = 1
	var sphere := SphereMesh.new()
	sphere.height = 1.0
	sphere.radial_segments = 14
	sphere.rings = 7
	_shapes = [BoxMesh.new(), cylinder, sphere, _leaf_mesh(false), _leaf_mesh(true)]
	# Stable style slots for equipment, brush lettering, printed papers and brass.
	var book := Type.PRINT.duplicate() as FontFile
	_fonts = [Type.BODY.duplicate(), Type.HEAVY.duplicate(), Type.WRITING.duplicate(),
			Type.meter(), book, book, book, book]
	for f in _fonts:
		if f is FontFile:
			f.generate_mipmaps = true


func zone(index: int) -> void:
	_zone = index


func mask() -> int:
	return 1 << (_zone + 3)


func push(p: Vector3, yaw := 0.0, pitch := 0.0, roll := 0.0) -> void:
	_stack.append(_transform)
	_transform *= Transform3D(Basis.from_euler(Vector3(pitch, yaw, roll)), p)


func pop() -> void:
	_transform = _stack.pop_back()


func _instance(shape: int, t: Transform3D, size: Vector3, code: String, style: int) -> void:
	var key := _zone * _SHAPE_COUNT + shape
	if not _batches.has(key):
		_batches[key] = []
	if not _tints.has(code):
		_tints[code] = Color(code).srgb_to_linear()
	t.basis = t.basis.scaled_local(size)
	_batches[key].append([_transform * t, _tints[code], Color(size.x, size.y, size.z, style)])


func block(p: Vector3, size: Vector3, code: String, style := PAINT, rot := Vector3.ZERO) -> void:
	_instance(_BOX, Transform3D(Basis.from_euler(rot), p), size, code, style)


func rod(a: Vector3, b: Vector3, radius: float, code: String, style := METAL) -> void:
	var axis := b - a
	var t := Transform3D(Basis(Quaternion(Vector3.UP, axis.normalized())), (a + b) * 0.5)
	_instance(_ROD, t, Vector3(radius * 2, axis.length(), radius * 2), code, style)


func oval(p: Vector3, size: Vector3, code: String, style := PAINT, rot := Vector3.ZERO) -> void:
	_instance(_BALL, Transform3D(Basis.from_euler(rot), p), size, code, style)


func _leaf_mesh(fan: bool) -> ArrayMesh:
	var mesh := SurfaceTool.new()
	mesh.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rows: Array = []
	for row in 6:
		var y := row/5.0
		var half_width := pow(y,1.8)*0.5 if fan else sin(pow(y,0.79)*PI)*0.5
		var arc := sin(y*PI)*0.46
		rows.append([Vector3(-half_width,y,arc),Vector3(0,y+0.027,arc+0.12),Vector3(half_width,y,arc)])
	for i in 5:
		for side in 2:
			for direction in [1,-1]:
				var indices := [0,1,2,1,3,2] if direction>0 else [2,1,0,2,3,1]
				for k in indices:
					mesh.add_vertex(rows[i+k/2][side+k%2])
	mesh.generate_normals()
	return mesh.commit()


func blade(at: Vector3, tip: Vector3, width: float, tint: String, twist: float) -> void:
	var axis := tip-at
	var basis := Basis(Quaternion(Vector3.UP,axis.normalized())) * Basis(Vector3.UP,twist)
	_instance(_LEAF,Transform3D(basis,at),Vector3(width,axis.length(),0.043),tint,15)


func leaf(at: Vector3, yaw: float, size: float, tint: String) -> void:
	var basis := Basis(Vector3.UP,yaw)*Basis(Vector3.RIGHT,-PI/2)
	_instance(_GINKGO,Transform3D(basis,at),Vector3(size*1.22,size,0.018),tint,16)


func text(p: Vector3, message: String, height: float, code: String, yaw := 0.0, font := 0,
		glow := false, pitch := 0.0, roll := 0.0) -> Label3D:
	var sign := Label3D.new()
	sign.font = _fonts[font]
	sign.font_size = 80
	sign.pixel_size = height / 80.0
	sign.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	sign.text = message
	sign.modulate = Color(code)
	sign.outline_size = 0
	sign.shaded = not glow
	sign.double_sided = false
	sign.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	sign.transform = _transform * Transform3D(Basis.from_euler(Vector3(pitch, yaw, roll)), p)
	sign.layers = mask() | 1
	sign.visibility_range_end = clampf(height * 156.0, 3.8, 29.0)
	sign.visibility_range_end_margin = 0.55
	root.add_child(sign)
	return sign


func place(p: Vector3, mesh: Mesh, mat: Material, rotation := Vector3.ZERO) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.layers = mask() | 1
	node.transform = _transform * Transform3D(Basis.from_euler(rotation), p)
	node.mesh = mesh
	node.material_override = mat
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	root.add_child(node)
	return node


func sheet(p: Vector3, size: Vector2, mat: Material, rot := Vector3.ZERO) -> MeshInstance3D:
	var plane := QuadMesh.new()
	plane.size = size
	return place(p, plane, mat, rot)


func fixture(p: Vector3, size: Vector3, tint: String) -> MeshInstance3D:
	var box := BoxMesh.new()
	box.size = size
	var m := StandardMaterial3D.new()
	m.albedo_color = Color("555a58")
	m.roughness = 0.35
	m.emission_enabled = true
	m.emission = Color(tint)
	return place(p, box, m)


func omni(p: Vector3, tint: String, power: float, radius: float) -> OmniLight3D:
	var light := OmniLight3D.new()
	light.position = _transform * p
	light.light_color = Color(tint)
	light.light_energy = power
	light.light_cull_mask = mask()
	light.omni_range = radius
	light.omni_attenuation = 1.38
	light.light_specular = 0.51
	light.light_volumetric_fog_energy = 0.18
	root.add_child(light)
	return light


func spot(p: Vector3, target: Vector3, tint: String, power: float, radius: float, angle: float) -> SpotLight3D:
	var light := SpotLight3D.new()
	var axis := p.direction_to(target)
	var up := Vector3.FORWARD if absf(axis.y) > 0.99 else Vector3.UP
	light.transform = _transform * Transform3D(Basis.looking_at(axis, up), p)
	light.light_color = Color(tint)
	light.light_energy = power
	light.light_cull_mask = mask()
	light.spot_range = radius
	light.spot_angle = angle
	light.spot_attenuation = 1.15
	light.spot_angle_attenuation = 1.2
	light.light_volumetric_fog_energy = 0.56
	root.add_child(light)
	return light


func finish() -> void:
	assert(_stack.is_empty(), "Unbalanced local room transforms")
	for key: int in _batches:
		var batch: Array = _batches[key]
		var multi := MultiMesh.new()
		multi.transform_format = MultiMesh.TRANSFORM_3D
		multi.use_colors = true
		multi.use_custom_data = true
		multi.mesh = _shapes[key % _SHAPE_COUNT]
		multi.instance_count = batch.size()
		for i in batch.size():
			multi.set_instance_transform(i, batch[i][0])
			multi.set_instance_color(i, batch[i][1])
			multi.set_instance_custom_data(i, batch[i][2])
		var item := MultiMeshInstance3D.new()
		item.name = "Wing_%d_%d" % [key / _SHAPE_COUNT, key % _SHAPE_COUNT]
		item.layers = 1 | (1 << (key / _SHAPE_COUNT + 3))
		item.multimesh = multi
		item.material_override = _mat
		root.add_child(item)
	_batches.clear()
