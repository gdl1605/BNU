extends CanvasLayer

const Menu := preload("res://scripts/menu.gd")
const Book := preload("res://scripts/book.gd")
const Hud := preload("res://scripts/hud.gd")
var game
var menu := Menu.new()
var book := Book.new()
var hud := Hud.new()
var current: Control
var _cursor := Input.CURSOR_ARROW

const Type := preload("res://scripts/typefaces.gd")

func build(host) -> void:
	name = "FieldNotes"
	layer = 5
	game = host
	var fonts := [Type.BODY,Type.HEAVY,Type.meter(),Type.handwriting(),Type.PRINT]
	for canvas in [menu,book,hud]:
		add_child(canvas)
		canvas.setup(host,fonts)

func show_screen(screen: String) -> void:
	current = book if screen == "book" else (hud if screen in ["field","lost"] else menu)
	for canvas in [menu,book,hud]:
		canvas.visible = canvas == current
	var first := ""
	match screen:
		"title","result":
			first = "start"
		"book":
			first = "page:%d" % game.page
		"settings":
			first = "slider:volume"
		"pause","quit","abandon":
			first = "back"
		"submit":
			first = "submit"
	current.activate(first)
	_set_cursor(Input.CURSOR_ARROW)

func refresh(dt: float) -> void:
	current.age += dt
	if current == hud:
		current.visible = not game.hide_hud and game.screen == "field"
	current.queue_redraw()
	if current != hud and not current.keyboard:
		var shape := Input.CURSOR_ARROW
		for rect in current.actions:
			if rect.rect.has_point(current.pointer):
				shape = Input.CURSOR_HSIZE if rect.name.begins_with("slider:") else Input.CURSOR_POINTING_HAND
				break
		_set_cursor(shape)

func _set_cursor(shape: Input.CursorShape) -> void:
	if _cursor != shape and not game.testing and game._graphics:
		_cursor = shape
		Input.set_default_cursor_shape(shape)

func key(code: Key, shift: bool) -> void:
	current.key(code,shift)

func mouse(event: InputEventMouse) -> void:
	current.mouse(event)
