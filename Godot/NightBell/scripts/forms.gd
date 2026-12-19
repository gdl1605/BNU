extends RefCounted
## Mesh builders shared by the equipment and the visitor. Model units are metres.

static func surface(color: Color, roughness: float = 0.7, metal: float = 0.0, emission: float = 0.0) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.metallic = metal
	mat.roughness = roughness
	if emission > 0:
		mat.emission_enabled = true
		mat.emission = color
		mat.emission_energy_multiplier = emission
	return mat

static func pivot(parent: Node3D, pos: Vector3, title: String) -> Node3D:
	var item := Node3D.new()
	item.name = title
	item.position = pos
	parent.add_child(item)
	return item

static func mount(parent: Node3D, mesh: Mesh, pos: Vector3, mat: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.position = pos
	node.material_override = mat
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(node)
	return node

static func block(parent: Node3D, pos: Vector3, size: Vector3, mat: Material) -> MeshInstance3D:
	var m := BoxMesh.new()
	m.size = size
	return mount(parent, m, pos, mat)

static func oval(parent: Node3D, pos: Vector3, radii: Vector3, mat: Material, sides: int = 16) -> MeshInstance3D:
	var m := SphereMesh.new()
	m.radius = 1.0
	m.height = 2.0
	m.radial_segments = sides
	m.rings = maxi(4, sides / 2)
	var node := mount(parent, m, pos, mat)
	node.scale = radii
	return node

static func rod(parent: Node3D, a: Vector3, b: Vector3, radius: float, mat: Material, top: float = -1.0, sides: int = 12) -> MeshInstance3D:
	var axis := b - a
	var m := CylinderMesh.new()
	m.height = maxf(axis.length(), 0.0001)
	m.top_radius = radius if top < 0.0 else top
	m.bottom_radius = radius
	m.radial_segments = sides
	m.rings = 1
	var node := mount(parent, m, (a + b) * 0.5, mat)
	if axis.length_squared() > 0.000000001:
		node.quaternion = Quaternion(Vector3.UP, axis.normalized())
	return node

static func tag(parent: Node3D, pos: Vector3, title: String, color: Color, height: float, font: Font) -> Label3D:
	var label := Label3D.new()
	label.font = font
	label.font_size = 48
	label.pixel_size = height / 48.0
	label.outline_size = 0
	label.text = title
	label.modulate = color
	label.position = pos
	label.shaded = false
	label.double_sided = false
	label.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(label)
	return label

## Chamfered instrument enclosure. Rings run counter-clockwise as seen from the front.
static func casing(parent: Node3D, pos: Vector3, size: Vector3, radius: float, mat: Material) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var corner := minf(radius, minf(size.x, size.y) * 0.45)
	var bevel := minf(corner * 0.6, size.z * 0.23)
	var offsets := [Vector2(bevel, -size.z / 2), Vector2(0,-size.z / 2 + bevel),
		Vector2(0,size.z / 2 - bevel),Vector2(bevel, size.z / 2)]
	var rings: Array = []
	for q: Vector2 in offsets:
		var row := PackedVector3Array()
		for i in 4:
			var base := Vector2(size.x * 0.5 - corner, size.y * 0.5 - corner)
			base.x *= 1.0 if i == 0 or i == 3 else -1.0
			base.y *= 1.0 if i <= 1 else -1.0
			for j in 5:
				var p := base + Vector2.from_angle(PI * 0.5 * (i + j / 4.0)) * (corner - q.x)
				row.append(Vector3(p.x, p.y, q.y))
		rings.append(row)
	for i in 20:
		var j := (i+1) % 20
		for k in 3:
			var u: Vector3 = rings[k][i]
			var v: Vector3 = rings[k][j]
			var a: Vector3 = rings[k+1][i]
			var b: Vector3 = rings[k+1][j]
			for p: Vector3 in [u,a,v, v,a,b]:
				st.add_vertex(p)
		for v: Vector3 in [Vector3(0,0,-size.z/2),rings[0][i],rings[0][j],
				Vector3(0,0,size.z/2),rings[3][j],rings[3][i]]:
			st.add_vertex(v)
	st.generate_normals()
	st.index()
	return mount(parent, st.commit(), pos, mat)
