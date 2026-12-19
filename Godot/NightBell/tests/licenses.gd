extends SceneTree
## Extract the notices directly from the same Godot binary used for export.
func _initialize() -> void:
	if OS.get_cmdline_user_args().size()!=1:
		quit(2)
		return
	var file := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	if not file:
		quit(1)
		return
	file.store_line(Engine.get_license_text())
	for component in Engine.get_copyright_info():
		file.store_line("\n--- "+str(component.name))
		for part in component.parts:
			for line in part.copyright:
				file.store_line(str(line))
			file.store_line("License: "+part.license)
	var entries := Engine.get_license_info()
	for key in entries:
		file.store_line("\n----- "+key+" -----")
		file.store_line(entries[key])
	file.close()
	quit()
