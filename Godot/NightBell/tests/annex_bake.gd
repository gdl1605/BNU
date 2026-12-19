extends SceneTree
## Bake four district.glb teaching-building objects into one local mesh
## while retaining names and swatches for the nighttime facade shader.
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()!=1:
		quit(2)
		return
	var reader := GLTFDocument.new()
	var state := GLTFState.new()
	var status := reader.append_from_file(args[0],state)
	if status != OK:
		push_error(error_string(status))
		quit(2)
		return
	var model := reader.generate_scene(state)
	root.add_child(model)
	var mesh := ArrayMesh.new()
	for item: MeshInstance3D in model.find_children("*","MeshInstance3D",true,false):
		for i in item.mesh.get_surface_count():
			var tool := SurfaceTool.new()
			tool.append_from(item.mesh,i,item.transform)
			var mat: StandardMaterial3D = item.mesh.surface_get_material(i)
			var swatch := StandardMaterial3D.new()
			swatch.albedo_color = mat.albedo_color
			tool.set_material(swatch)
			tool.commit(mesh)
			var n := mesh.get_surface_count()-1
			mesh.surface_set_name(n,mat.resource_name)
			print(n, " ", mat.resource_name," ",swatch.albedo_color.to_html(false))
	model.free()
	print(mesh.get_aabb())
	if absf(mesh.get_aabb().size.x-91.1)>0.1:
		quit(1)
		return
	status = ResourceSaver.save(mesh,"res://assets/annex.res",ResourceSaver.FLAG_COMPRESS)
	quit(0 if status==OK else 1)
