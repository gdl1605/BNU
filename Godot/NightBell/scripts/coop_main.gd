extends "res://scripts/main.gd"
## The original controller remains usable for solo play and its regression tests.
const TeamRules := preload("res://scripts/coop_rules.gd")
const Session := preload("res://scripts/coop_session.gd")
const Lobby := preload("res://scripts/coop_lobby.gd")
const Partner := preload("res://scripts/coop_partner.gd")
var link := Session.new()
var lobby := Lobby.new()
var partners := {}
var saved_options := {}

func _ready() -> void:
	super._ready()
	link.name = "NightTeam"
	link.game = self
	add_child(link)
	lobby.mount(self)
	link.changed.connect(lobby.refresh)

func in_team() -> bool:
	return link.mode in ["playing","result"]

func open_team() -> void:
	_screen("lobby")
	lobby.refresh()

func begin_team(seed_id: int, site: int, level: int) -> void:
	saved_options = {"site":data.options.site,"difficulty":data.options.difficulty}
	if data.options.site!=site:
		data.options.site = site
		_build_site()
		apply_settings()
	data.options.difficulty = level
	start_case(seed_id)
	var team := TeamRules.new()
	team.setup(campus,case_seed,level)
	team.link = link
	rules = team
	state = rules.tick(0.0,player.packet())
	lobby.refresh()

func go_title() -> void:
	for actor in partners.values(): actor.queue_free()
	partners.clear()
	if not saved_options.is_empty():
		var rebuild: bool = saved_options.site!=data.options.site
		data.options.merge(saved_options,true)
		saved_options.clear()
		if rebuild:
			_build_site()
			apply_settings()
		data.save_local()
	super.go_title()

func return_from_team(message_text: String) -> void:
	go_title()
	if not message_text.is_empty():
		open_team()

func _input(event: InputEvent) -> void:
	if link.mode=="loading": return
	if link.mode=="playing" and screen=="field" and event is InputEventKey and event.pressed and not event.echo and event.physical_keycode==KEY_G:
		link.ping()
		return
	if screen=="lobby":
		if event is InputEventKey and event.pressed:
			if event.keycode==KEY_ESCAPE:
				back()
				return
			if lobby.editing(): return
		if event is InputEventMouse and lobby.over_input(event.position): return
	if screen=="title" and event is InputEventKey and event.pressed and event.physical_keycode==KEY_L:
		open_team()
		return
	super._input(event)

func _screen(next: String) -> void:
	super._screen(next)
	if link.mode=="playing":
		sound.set_paused(false)

func _process(delta: float) -> void:
	if link.mode=="playing" and screen!="field":
		# A book or local settings menu cannot freeze the other players' clocks.
		var dt := minf(delta,0.1)
		player.step(dt,{})
		state = rules.tick(dt,player.packet())
		sound.update(dt,state)
		if not rules.result.is_empty(): _finish(rules.result)
	super._process(delta)
	if link.mode=="playing" and _graphics:
		_render_team(delta)

func _render_team(dt: float) -> void:
	for id in partners.keys():
		if not link.names.has(id):
			partners[id].queue_free()
			partners.erase(id)
	for id in link.names:
		if id==link.me or not link.poses.has(id): continue
		if not partners.has(id):
			var actor := Partner.new()
			add_child(actor)
			actor.build(link.names[id],link.names.keys().find(id))
			partners[id] = actor
		partners[id].follow(link.poses[id],player.pos,dt)

func submit() -> void:
	if not in_team():
		super.submit()
	elif screen=="submit":
		_screen("field")
		link.submit(choice)

func _finish(concluded: Dictionary) -> void:
	if link.mode=="playing": link.concluded(concluded)
	super._finish(concluded)

func back() -> void:
	if screen=="lobby":
		if link.mode!="off": link.close()
		else:
			link.reason = ""
			go_title()
		lobby.refresh()
	elif screen=="result" and in_team():
		if link.hosting: link.regroup()
		else: link.close()
	else: super.back()

func command(action: String, step := 1) -> void:
	if action=="team":
		open_team()
	elif screen=="lobby":
		lobby.act(action)
	elif action=="regroup":
		link.regroup()
	elif action=="title" and in_team():
		link.close()
	else:
		super.command(action,step)

func _exit_game() -> void:
	if link.mode!="off": link.close()
	super._exit_game()
