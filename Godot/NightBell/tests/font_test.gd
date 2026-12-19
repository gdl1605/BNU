extends SceneTree
## Ensure that even on a machine with no local CJK fonts the packaged faces
## cover all non-ASCII characters in the game's strings.
const Type := preload("res://scripts/typefaces.gd")
func _initialize() -> void:
	var alphabet := {}
	for item in DirAccess.get_files_at("res://scripts"):
		if not item.ends_with(".gd"):
			continue
		for character in FileAccess.get_file_as_string("res://scripts/"+item):
			var index: int = character.unicode_at(0)
			if index>127:
				alphabet[index] = character
	var missing := ""
	for face in [Type.PRINT,Type.BODY,Type.HEAVY]:
		for index in alphabet:
			if not face.has_char(index) and not missing.contains(alphabet[index]):
				missing += alphabet[index]
	print("Type coverage: %d non-ASCII characters, %d missing across three print faces." % [alphabet.size(),missing.length()])
	if not missing.is_empty():
		push_error("Rebuild the font subsets for "+missing)
	quit(0 if missing.is_empty() and alphabet.size()>500 else 1)
