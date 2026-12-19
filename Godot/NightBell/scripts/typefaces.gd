extends RefCounted
## CJK text is set in the same four fonts on any computer. These small subsets
## are generated from the script strings by tests/subset_fonts.py.
const BODY := preload("res://assets/type/SchoolSans.ttf")
const HEAVY := preload("res://assets/type/SchoolBold.ttf")
const PRINT := preload("res://assets/type/SchoolSong.ttf")
const WRITING := preload("res://assets/type/SchoolBrush.ttf")

static func handwriting() -> Font:
	var pen := FontVariation.new()
	pen.base_font = WRITING
	pen.fallbacks = [PRINT]
	return pen

static func meter(weight := 540) -> Font:
	var face := SystemFont.new()
	face.font_names = PackedStringArray(["Consolas","Cascadia Mono","DejaVu Sans Mono"])
	face.font_weight = weight
	face.allow_system_fallback = false
	face.fallbacks = [BODY]
	return face
