extends Node
## WebRTC star. The server assigns slots, simulates the case, validates movement,
## and is the only peer that can start a case or publish a result.
const RoomCode := preload("res://scripts/room_code.gd")
const VERSION := 2
const Pawn := preload("res://scripts/player.gd")
var game
var peer: WebRTCMultiplayerPeer
var directory: RoomCode
var hosting := false
var mode := "off"
var me := 1
var names := {}
var prepared := {}
var poses := {}
var mirrors := {}
var received := {}
var credit := {}
var nickname := ""
var code := ""
var site := 0
var difficulty := 1
var revision := 0
var round_id := 0
var timer := 0.0
var deadline := 0
var last_frame := 0
var reason := ""
var sequence := 0
var ping_times := {}
var marker := ""
var marker_until := 0
var waiting_for := {}
var loading_frames := 0
signal changed

func _ready() -> void:
	multiplayer.connected_to_server.connect(_connected)
	multiplayer.connection_failed.connect(_failed)
	multiplayer.server_disconnected.connect(_gone)
	multiplayer.peer_disconnected.connect(_departed)

func _process(_dt: float) -> void:
	var now := Time.get_ticks_msec()
	if directory: directory.poll(now)
	if mode=="loading":
		if loading_frames>0:
			loading_frames-=1
			if loading_frames==0:
				if hosting: _loaded(1)
				else: loaded.rpc_id(1,round_id)
		if mode=="loading" and now>deadline:
			close("等待队友加载超时，请重新建房")
	elif mode in ["connecting","creating"] and now > deadline:
		close(RoomCode.ERRORS.missing if directory.offer_sent and not directory.answered else RoomCode.ERRORS.timeout)
	elif mode=="playing" and not hosting and now-last_frame > 12000:
		close("房主连接中断")

func clean_name(value: String) -> String:
	var s := ""
	for ch in value.strip_edges():
		if ch.unicode_at(0)>=32 and ch not in ["\n","\r","\t"]:
			s += ch
		if s.length()>=10: break
	return s if not s.is_empty() else "调查员"

func create(who: String) -> void:
	if mode!="off": return
	directory = RoomCode.new()
	code = directory.random_code()
	hosting = true
	me = 1
	names = {1:clean_name(who)}
	prepared = {1:true}
	site = game.data.options.site
	difficulty = game.data.options.difficulty
	mode = "creating"
	_prepare()

func join(who: String, digits: String) -> void:
	if mode!="off": return
	code = RoomCode.normalize(digits)
	if code.is_empty():
		close("请填写六位数字房间码")
		return
	directory = RoomCode.new()
	nickname = clean_name(who)
	me = randi_range(2,2147483646)
	mode = "connecting"
	_prepare()

func _prepare() -> void:
	reason = ""
	deadline = Time.get_ticks_msec()+20000
	peer = WebRTCMultiplayerPeer.new()
	var channels := [MultiplayerPeer.TRANSFER_MODE_UNRELIABLE_ORDERED]
	var err := peer.create_server(channels) if hosting else peer.create_client(me,channels)
	if err!=OK:
		close("无法初始化联机，请重新安装游戏")
		return
	multiplayer.server_relay = false
	multiplayer.multiplayer_peer = peer
	directory.start(self)
	changed.emit()

func _connected() -> void:
	if mode!="connecting": return
	me = multiplayer.get_unique_id()
	enroll.rpc_id(1,VERSION,nickname,code)

func _failed() -> void:
	if mode=="connecting": close.call_deferred("连接失败，房间可能已满或已开局")

func _gone() -> void:
	if not hosting and mode!="off": close.call_deferred("房主已离开或网络中断")

func _departed(id: int) -> void:
	if hosting and directory: directory.forget(id)
	if not hosting or not names.has(id): return
	var who: String = names[id]
	for table in [names,prepared,poses,mirrors,credit,received,ping_times]:
		table.erase(id)
	if mode=="loading": _loaded(id)
	if mode=="playing":
		game.rules.personal.erase(id)
		game.notice(who+" 已离开")
	_broadcast_room()

func close(message := "") -> void:
	var had_room := mode!="off"
	mode = "off"
	hosting = false
	reason = message
	code = ""
	if directory:
		directory.stop()
		directory = null
	if peer:
		if multiplayer.multiplayer_peer == peer:
			multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()
		peer.close()
		peer = null
	for table in [names,prepared,poses,mirrors,credit,received,ping_times]:
		table.clear()
	me = 1
	if had_room: game.return_from_team(message)
	changed.emit()

@rpc("any_peer","call_remote","reliable")
func enroll(version: int, who: String, entered: String) -> void:
	var id := multiplayer.get_remote_sender_id()
	if not hosting or names.has(id): return
	var refusal := ""
	if version!=VERSION: refusal="version"
	elif entered!=code: refusal="missing"
	elif mode!="room": refusal="started"
	elif names.size()>=4: refusal="full"
	if not refusal.is_empty():
		rejected.rpc_id(id,refusal)
		return
	names[id] = clean_name(who)
	prepared[id] = false
	_broadcast_room()

@rpc("authority","call_remote","reliable")
func rejected(why: String) -> void:
	if mode=="connecting":
		close.call_deferred(RoomCode.ERRORS.get(why,RoomCode.ERRORS.timeout))

func _broadcast_room() -> void:
	for id in names:
		if id!=1: roster.rpc_id(id,names,prepared,site,difficulty,revision)
	changed.emit()

@rpc("authority","call_remote","reliable")
func roster(members: Dictionary, flags: Dictionary, map_id: int, level: int, version: int) -> void:
	if mode=="off" or not members.has(me): return
	names = members
	prepared = flags
	site = map_id
	difficulty = level
	revision = version
	if mode=="connecting":
		mode = "room"
		# ICE is established. Joining clients no longer need a signalling socket.
		if directory.ws: directory.ws.close()
		directory.ws = null
	changed.emit()

func configure(map_id: int, level: int) -> void:
	if not hosting or mode!="room": return
	revision += 1
	site = posmod(map_id,2)
	difficulty = posmod(level,3)
	for id in names: prepared[id] = id==1
	_broadcast_room()

@rpc("any_peer","call_remote","reliable")
func ready_up(flag: bool, version: int) -> void:
	var id := multiplayer.get_remote_sender_id()
	if hosting and mode=="room" and names.has(id) and version==revision:
		prepared[id] = flag
		_broadcast_room()

func launch(seed_id := 0) -> void:
	if not hosting or mode!="room" or prepared.values().has(false): return
	if seed_id<=0: seed_id = randi_range(100000,999999)
	round_id += 1
	for id in names:
		if id!=1: begin.rpc_id(id,round_id,seed_id)
	begin(round_id,seed_id)

@rpc("authority","call_remote","reliable")
func begin(epoch: int, seed_id: int) -> void:
	if mode!="room": return
	mode = "loading"
	round_id = epoch
	timer = 0.0
	sequence = 0
	marker_until = 0
	ping_times.clear()
	last_frame = Time.get_ticks_msec()
	game.begin_team(seed_id,site,difficulty)
	for id in names:
		var pawn = game.player if id==me else Pawn.new()
		if id!=me: pawn.start(game.campus)
		var slot := names.keys().find(id)
		var delta := Vector2([0.0,-0.76,0.76,0.0][slot],-0.86 if slot==3 else 0.0)
		pawn.pos = game.campus.move_point(game.campus.spawn,delta,pawn.RADIUS)
		poses[id] = pawn.packet()
		if hosting and id!=1:
			mirrors[id] = pawn
			received[id] = last_frame
			credit[id] = 0.5
	waiting_for = names.duplicate()
	game._screen("loading")
	loading_frames = 3
	deadline = Time.get_ticks_msec()+45000
	changed.emit()

@rpc("any_peer","call_remote","reliable")
func loaded(epoch: int) -> void:
	if hosting and mode=="loading" and epoch==round_id:
		_loaded(multiplayer.get_remote_sender_id())

func _loaded(id: int) -> void:
	waiting_for.erase(id)
	if not waiting_for.is_empty(): return
	for member in names:
		if member!=1: enter_field.rpc_id(member,round_id)
	enter_field(round_id)

@rpc("authority","call_remote","reliable")
func enter_field(epoch: int) -> void:
	if mode!="loading" or epoch!=round_id: return
	last_frame = Time.get_ticks_msec()
	mode = "playing"
	game._screen("field")
	changed.emit()

func send_pose(dt: float, packet: Dictionary) -> void:
	poses[me] = packet
	timer += dt
	if hosting:
		for id in mirrors:
			if Time.get_ticks_msec()-received[id]>400:
				for key in ["scan","running","moving","hold_breath"]: poses[id][key] = false
	elif timer>=0.05:
		timer = fmod(timer,0.05)
		var flags := 0
		for key in ["scan","moving","running","crouch","hidden","hold_breath","flashlight"]:
			flags = flags*2 + int(packet[key])
		pose.rpc_id(1,round_id,sequence,packet.pos,game.player.yaw,packet.pitch,packet.tool,flags)

@rpc("any_peer","call_remote","unreliable_ordered",1)
func pose(epoch: int, seq: int, pos: Vector2, yaw: float, pitch: float, tool: int, flags: int) -> void:
	var id := multiplayer.get_remote_sender_id()
	if not hosting or mode!="playing" or epoch!=round_id or not mirrors.has(id): return
	if not pos.is_finite() or not is_finite(yaw) or not is_finite(pitch) or tool<0 or tool>3: return
	var now := Time.get_ticks_msec()
	var pawn = mirrors[id]
	var budget := minf(3.0,credit[id]+(now-received[id])*0.005)
	received[id] = now
	var hide := bool(flags&4)
	if pawn.hidden != hide and not pawn.toggle_locker():
		_correct(id,pawn,seq,now)
		return
	var travel: Vector2 = pos-pawn.pos
	if not hide:
		var legal: Vector2 = game.campus.move_point(pawn.pos,travel,pawn.RADIUS)
		if travel.length()>budget+0.06 or legal.distance_to(pos)>0.09:
			_correct(id,pawn,seq,now)
			return
		pawn.pos = legal
		credit[id] = maxf(0.0,budget-travel.length())
	pawn.yaw = wrapf(yaw,-PI,PI)
	pawn.pitch = clampf(pitch,-1.39,1.39)
	pawn.tool = tool
	pawn.scanning = bool(flags&64) and not hide
	pawn.moving = (travel.length()>0.005 or bool(flags&32)) and not hide
	pawn.running = pawn.moving and bool(flags&16)
	pawn.crouch = bool(flags&8) and not hide
	pawn.holding = bool(flags&2) and hide
	pawn.flashlight = bool(flags&1) and not hide
	pawn.eye = 1.08 if pawn.crouch else 1.6
	poses[id] = pawn.packet()

func _correct(id: int, pawn, seq: int, now: int) -> void:
	if now < int(poses[id].get("correct_after",0)): return
	poses[id].correct_after = now+300
	credit[id] = 0.55
	correct.rpc_id(id,round_id,seq,pawn.pos,pawn.hidden)

@rpc("authority","call_remote","reliable")
func correct(epoch: int, seq: int, pos: Vector2, hide: bool) -> void:
	if epoch!=round_id or mode!="playing" or seq!=sequence: return
	sequence += 1
	if game.player.hidden != hide: game.player.toggle_locker()
	game.player.pos = pos

func publish(_dt: float, state: Dictionary) -> void:
	if not state.events.is_empty() or not state.message.is_empty():
		for id in mirrors: effects.rpc_id(id,round_id,state.events,state.message)
	if timer<0.05: return
	timer = fmod(timer,0.05)
	var packed := {}
	for id in poses:
		var p: Dictionary = poses[id]
		packed[id] = [p.pos,p.forward,p.hidden,p.crouch,p.moving,p.flashlight,p.tool,p.pitch,p.running,p.scan]
	for id in mirrors:
		frame.rpc_id(id,round_id,game.rules.frame_for(id),packed)

@rpc("authority","call_remote","unreliable_ordered",1)
func frame(epoch: int, values: Array, players: Dictionary) -> void:
	if mode!="playing" or epoch!=round_id: return
	last_frame = Time.get_ticks_msec()
	game.rules.apply_frame(values)
	for id in poses.keys():
		if not names.has(id): poses.erase(id)
	for id in players:
		if id==me or not names.has(id): continue
		var p: Array = players[id]
		poses[id] = {"pos":p[0],"forward":p[1],"hidden":p[2],"crouch":p[3],"moving":p[4],
			"flashlight":p[5],"tool":p[6],"pitch":p[7],"running":p[8],"scan":p[9]}

@rpc("authority","call_remote","reliable")
func effects(epoch: int, events: Array, text: String) -> void:
	if mode!="playing" or epoch!=round_id: return
	game.rules.queued_events.append_array(events)
	if not text.is_empty(): game.rules.queued_message = text

func submit(choice: int) -> void:
	if mode!="playing": return
	if hosting: finish_report(round_id,choice)
	else: finish_report.rpc_id(1,round_id,choice)

func place(p: Dictionary) -> String:
	var room: int = game.campus.room_at(p.pos)
	if p.hidden: return "柜内"
	if room>=0: return game.campus.rooms[room].number+" 室"
	if p.pos.distance_to(game.campus.exit_point)<=2.1: return "入口"
	return "走廊"

func ping() -> void:
	if hosting: request_ping(round_id)
	else: request_ping.rpc_id(1,round_id)

@rpc("any_peer","call_remote","reliable")
func request_ping(epoch: int) -> void:
	if not hosting or epoch!=round_id or mode!="playing": return
	var id := maxi(1,multiplayer.get_remote_sender_id())
	var now := Time.get_ticks_msec()
	if not poses.has(id) or now<int(ping_times.get(id,0)): return
	ping_times[id] = now+1500
	var place_name := place(poses[id])
	var text := "%s  ·  %s  ·  来我这里" % [names[id],place_name]
	if place_name=="入口": text = "%s  ·  在入口集合" % names[id]
	if poses[id].hidden: text = "%s  ·  已经躲好" % names[id]
	for member in mirrors: show_ping.rpc_id(member,epoch,text)
	show_ping(epoch,text)

@rpc("authority","call_remote","reliable")
func show_ping(epoch: int, text: String) -> void:
	if mode!="playing" or epoch!=round_id: return
	marker = text
	marker_until = Time.get_ticks_msec()+4000
	game.sound.cue("click")

@rpc("any_peer","call_remote","reliable")
func finish_report(epoch: int, pick: int) -> void:
	if not hosting or mode!="playing" or epoch!=round_id: return
	var sender := multiplayer.get_remote_sender_id()
	if sender!=0 and not names.has(sender): return
	if not game.rules.all_at_exit():
		effects.rpc(epoch,[],"全员返回入口后才能撤离")
		game.notice("全员返回入口后才能撤离")
		return
	var report: Dictionary = game.rules.submit(pick)
	if not report.is_empty(): game._finish(report)

func concluded(report: Dictionary) -> void:
	mode = "result"
	if hosting:
		for id in mirrors:
			outcome.rpc_id(id,round_id,game.rules.frame_for(id),report)

@rpc("authority","call_remote","reliable")
func outcome(epoch: int, values: Array, report: Dictionary) -> void:
	if mode!="playing" or epoch!=round_id: return
	game.rules.apply_frame(values)
	game.rules.result = report
	game._finish(report)

func regroup() -> void:
	if not hosting or mode!="result": return
	revision += 1
	for id in names:
		prepared[id] = id==1
		if id!=1: reset_room.rpc_id(id,revision)
	reset_room(revision)
	_broadcast_room()

@rpc("authority","call_remote","reliable")
func reset_room(version: int) -> void:
	if mode!="result": return
	revision = version
	for id in names: prepared[id] = id==1
	mode = "room"
	poses.clear()
	mirrors.clear()
	game.go_title()
	game.open_team()
	changed.emit()
