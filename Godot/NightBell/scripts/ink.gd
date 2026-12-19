extends Control
## Shared 1600 × 900 drawing grid. The game expands the view on other aspect ratios.
const Data := preload("res://scripts/field_data.gd")
const Rules := preload("res://scripts/investigation.gd")
const IVORY := Color("ddd1ae")
const ASH := Color("adb3a3")
const BRASS := Color("deb880")
const SIGNAL := Color("89d8c4")
const RED := Color("f18163")
const NIGHT := Color("091214")
const INK := Color("252d2b")
const BLUE := Color("255658")
const SEAL := Color("993d2d")
const FADED := Color("67685c")
const PALETTE := [Color("82efc8"), Color("9edcff"), Color("ffbd79"), Color("c5a2ff")]
var game
var sans: Font
var bold: Font
var mono: Font
var brush: Font
var serif: Font
var offset := Vector2.ZERO
var pointer := Vector2(-500,-500)
var keyboard := true
var focus_action := ""
var actions: Array[Dictionary] = []
var drag := ""
var drag_area := Rect2()
var age := 0.0
var _raster := Vector2.ONE

func setup(host, fonts: Array) -> void:
	game = host
	sans = fonts[0]
	bold = fonts[1]
	mono = fonts[2]
	brush = fonts[3]
	serif = fonts[4]
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

func activate(first: String = "") -> void:
	focus_action = first
	keyboard = true
	drag = ""
	age = 0.0
	actions.clear()
	queue_redraw()

func _draw() -> void:
	if game == null:
		return
	offset = ((size-Vector2(1600,900))*0.5).round()
	draw_set_transform(offset)
	_raster = get_viewport().get_final_transform().get_scale()
	actions.clear()
	paint()

func paint() -> void:
	pass

func hit(rect: Rect2, action: String, decrease := Rect2()) -> bool:
	if action.is_empty():
		return false
	actions.append({"rect":rect,"name":action,"decrease":decrease})
	return focus_action == action if keyboard else rect.has_point(pointer)

func mouse(event: InputEventMouse) -> void:
	pointer = event.position-offset
	keyboard = false
	if not drag.is_empty():
		var release: bool = event is InputEventMouseButton and not event.pressed and event.button_index == MOUSE_BUTTON_LEFT
		game.adjust(drag,(pointer.x-drag_area.position.x)/drag_area.size.x,release)
		if release:
			drag = ""
		return
	if not event is InputEventMouseButton or not event.pressed:
		return
	if event.button_index == MOUSE_BUTTON_RIGHT:
		game.back()
		return
	for item in actions:
		if item.rect.has_point(pointer):
			var action: String = item.name
			if event.button_index == MOUSE_BUTTON_LEFT:
				if action.begins_with("slider:"):
					drag = action.get_slice(":",1)
					drag_area = item.rect
					game.adjust(drag,(pointer.x-drag_area.position.x)/drag_area.size.x,false)
				else:
					game.command(action,-1 if item.decrease.has_point(pointer) else 1)
			elif event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN] and (action.begins_with("slider:") or action.begins_with("change:")):
				game.command(action,1 if event.button_index == MOUSE_BUTTON_WHEEL_UP else -1)
			return

func key(code: Key, shift: bool) -> void:
	if actions.is_empty():
		return
	var old := -1
	for i in actions.size():
		if (keyboard and actions[i].name == focus_action) or (not keyboard and actions[i].rect.has_point(pointer)):
			old = i
			break
	keyboard = true
	focus_action = actions[maxi(0,old)].name
	match code:
		KEY_TAB, KEY_UP, KEY_DOWN, KEY_W, KEY_S:
			var step := -1 if code in [KEY_UP,KEY_W] or (code == KEY_TAB and shift) else 1
			focus_action = actions[posmod(old+step,actions.size())].name
		KEY_LEFT, KEY_RIGHT, KEY_A, KEY_D:
			var step := -1 if code in [KEY_LEFT,KEY_A] else 1
			if game.screen == "title" and focus_action == "site":
				game.change_site()
			elif game.screen == "title" and (focus_action=="start" or focus_action.begins_with("difficulty:")):
				game.change_option("difficulty",step)
			elif focus_action.begins_with("change:") or focus_action.begins_with("slider:"):
				game.command(focus_action,step)
			else:
				focus_action = actions[posmod(old+step,actions.size())].name
		KEY_ENTER, KEY_KP_ENTER, KEY_SPACE:
			game.command(focus_action)

func box(x: float,y: float,w: float,h: float,col: Color,border := 0.0) -> void:
	if border > 0.0:
		draw_rect(Rect2(x,y,w,h),col,false,border)
	else:
		draw_rect(Rect2(x,y,w,h),col)

func dim(alpha: float) -> void:
	draw_rect(Rect2(-offset,size),Color(0.011,0.025,0.03,alpha))

func rule(x: float,y: float,w: float,col: Color,weight := 1.0) -> void:
	draw_line(Vector2(x,y),Vector2(x+w,y),col,weight,true)

func line(a: Vector2,b: Vector2,col: Color,weight := 1.6) -> void:
	draw_line(a,b,col,weight,true)

func words(value: String, x: float, y: float, px: int, col: Color = IVORY, face: Font = null, align := 0, max_width := 0.0, shadow := false) -> void:
	if value.is_empty():
		return
	var font := face if face else sans
	var width := font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x
	if max_width > 0.0 and width > max_width:
		px = maxi(11,floori(px*max_width/width))
		width = font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x
	var origin := Vector2(x - width * 0.5*align,y + 0.5*(font.get_ascent(px)-font.get_descent(px)))
	# Align baselines to physical screen pixels, even on a scaled notebook.
	origin = ((origin+offset)*_raster).round()/_raster-offset
	if shadow:
		draw_string_outline(font,origin,value,HORIZONTAL_ALIGNMENT_LEFT,-1,px,5,Color(0.02,0.04,0.05,0.80*col.a))
	draw_string(font,origin,value,HORIZONTAL_ALIGNMENT_LEFT,-1,px,col)

func para(value: String,x: float,y: float,w: float,px: int,col: Color,face: Font = null,leading := 1.62) -> float:
	var font := face if face else sans
	for paragraph in value.split("\n"):
		var row := ""
		for c in paragraph:
			if font.get_string_size(row+c,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x > w and c not in "。？！、，：」”":
				words(row,x,y,px,col,font)
				y += px*leading
				row = ""
			row += c
		words(row,x,y,px,col,font)
		y += px*leading if not paragraph.is_empty() else px*0.84
	return y

func arrow(at: Vector2, facing: float, col: Color, magnitude := 7.0) -> void:
	line(at+Vector2(-facing*magnitude,-magnitude),at,col,2.0)
	line(at,at+Vector2(-facing*magnitude,magnitude),col,2.0)

func check_mark(at: Vector2, col: Color, radius := 9.0) -> void:
	line(at+Vector2(-radius,0),at+Vector2(-radius*0.25,radius*0.65),col,2.8)
	line(at+Vector2(-radius*0.25,radius*0.65),at+Vector2(radius*1.17,-radius),col,2.8)

func keycap(label: String, at: Vector2, col: Color = IVORY, width := 34.0) -> void:
	box(at.x-width*0.5,at.y-14,width,28,Color("081418c9"))
	box(at.x-width*0.5,at.y-14,width,28,Color(col,0.72),1.15)
	words(label,at.x,at.y-1,18,col,bold,1,width-5)

func dial(at: Vector2, radius: float, col: Color, fraction := 0.0) -> void:
	draw_arc(at,radius*0.77,-PI*0.5,PI*1.5,80,Color(col,0.40),1.2,true)
	for i in 13:
		var unit := Vector2.from_angle(-PI*0.5+TAU*i/13.0)
		line(at+unit*radius*0.85,at+unit*radius*(1.13 if i==0 else 1.0),RED if i==0 else col,2.0 if i==0 else 1.4)
	if fraction>0:
		draw_arc(at,radius*0.77,-PI*0.5,TAU*fraction-PI*0.5,60,col,2.3,true)

func tool_symbol(index: int, at: Vector2, col: Color, k := 1.0) -> void:
	draw_set_transform(offset+at,0,Vector2(k,k))
	match index:
		0:
			box(-10,-10,20,26,col,1.9)
			for x in [-7,7]:
				line(Vector2(x,-11),Vector2(x,-19),col,1.9)
			for i in 3:
				box(-6+i*5,6-i*4,3,4+i*4,col)
		1:
			draw_arc(Vector2(0,9),6,0,TAU,20,col,1.9,true)
			for x in [-3,3]:
				line(Vector2(x,-12),Vector2(x,4),col,1.8)
			draw_arc(Vector2(0,-12),3,PI,TAU,16,col,1.8,true)
			line(Vector2(0,-2),Vector2(0,11),col,2.3)
			for y in [-9,-3]:
				rule(7,y,5,col,1.6)
		2:
			for i in 7:
				var h: float = [3,8,5,15,8,11,4][i]
				line(Vector2(-15+i*5,-h),Vector2(-15+i*5,h),col,2.0)
		3:
			box(-12,-13,24,5,col,1.8)
			box(-6,-7,12,21,col,1.8)
			for x in [-1,0,1]:
				line(Vector2(5*x,-16),Vector2(8*x,-21),col,1.8)
	draw_set_transform(offset)

func button(rect: Rect2, text: String, action: String, accent := false, paper := false) -> void:
	var focus := hit(rect,action)
	var fg := INK if paper else IVORY
	var bg := IVORY if paper else NIGHT
	var selected := (BLUE if paper else BRASS)
	var empty := action.is_empty()
	var col := selected if accent else fg
	if focus:
		draw_rect(rect,selected)
	elif accent and not empty:
		draw_rect(rect,Color(selected,0.15))
	draw_rect(rect,Color(col,0.22 if empty else 0.68),false,1.25)
	words(text,rect.get_center().x,rect.get_center().y,22,bg if focus else Color(col,0.38 if empty else 1.0),bold,1,rect.size.x-12)
