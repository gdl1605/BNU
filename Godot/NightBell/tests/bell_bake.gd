extends SceneTree
## Convert the local, simplified GLB from extract_bell.mjs into a compact Godot mesh.
## Bakes root transforms so no import cache or external GLB is needed by the game.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 1:
		push_error("Expected the path to the simplified GLB")
		quit(2)
		return
	var reader := GLTFDocument.new()
	var state := GLTFState.new()
	var error := reader.append_from_file(args[0], state)
	if error != OK:
		push_error(error_string(error))
		quit(2)
		return
	var model := reader.generate_scene(state)
	root.add_child(model)
	var mesh := ArrayMesh.new()
	for item: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		for i in item.mesh.get_surface_count():
			var tool := SurfaceTool.new()
			tool.append_from(item.mesh, i, item.transform)
			tool.set_material(null)
			tool.commit(mesh)
			var mat: Material = item.mesh.surface_get_material(i)
			mesh.surface_set_name(mesh.get_surface_count()-1, mat.resource_name if mat else str(i))
			print(mesh.surface_get_name(mesh.get_surface_count()-1), " / ", mesh.surface_get_array_index_len(mesh.get_surface_count()-1)/3)
	model.free()
	print("Baked ", mesh.get_aabb())
	if mesh.get_surface_count() < 3 or absf(mesh.get_aabb().size.y - 2.56) > 0.01:
		quit(1)
		return
	error = ResourceSaver.save(mesh, "res://assets/muduo.res", ResourceSaver.FLAG_COMPRESS)
	quit(0 if error == OK else 1)
