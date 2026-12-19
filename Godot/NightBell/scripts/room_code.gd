extends RefCounted
## The six digits identify the host on the signalling service. No gameplay
## data goes through this socket. Only Godot data channels are negotiated.
const PREFIX := "bnu-night-bell-"
const GUEST := "bnu-night-guest-"
const SERVICE := "wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.5"
const ERRORS := {
	"full":"房间已满，最多 4 人",
	"started":"本局已开始，请等房主返回房间",
	"missing":"未找到房间，请核对六位房间码",
	"version":"版本不同，请安装相同版本",
	"offline":"房间服务暂时无法连接，请检查网络后重试",
	"timeout":"连接超时，请换个网络后重试"
}
var session
var ws: WebSocketPeer
var rng := Crypto.new()
var online := false
var links := {}
var token := ""
var heartbeat := 0
var retries := 0
var retry_at := 0
var socket_started := 0
var offer_sent := false
var answered := false

static func normalize(value: String) -> String:
	var code := ""
	for ch in value:
		if ch in [" ","\t","\n","\r","　"]: continue
		var digit := ch.unicode_at(0)
		if digit>=65296 and digit<=65305: digit-=65248
		if digit<48 or digit>57: return ""
		code += String.chr(digit)
	return code if code.length()==6 else ""

func random_code() -> String:
	var value := rng.generate_random_bytes(4).decode_u32(0)
	while value>=4294000000: value = rng.generate_random_bytes(4).decode_u32(0)
	return "%06d" % (value%1000000)

func start(owner) -> void:
	session = owner
	token = rng.generate_random_bytes(16).hex_encode()
	_connect()

func _connect() -> void:
	online = false
	retry_at = 0
	socket_started = Time.get_ticks_msec()
	ws = WebSocketPeer.new()
	var id: String = PREFIX+session.code if session.hosting else GUEST+str(session.me)
	if ws.connect_to_url(SERVICE+"&id="+id+"&token="+token)!=OK:
		_offline()

func _offline() -> void:
	online = false
	ws = null
	if session.mode in ["creating","connecting"]:
		session.close(ERRORS.offline)
	elif session.hosting:
		retry_at = Time.get_ticks_msec()+3000
		session.changed.emit()

func stop() -> void:
	if ws: ws.close()
	ws = null
	for link in links.values(): link.pc.close()
	links.clear()
	online = false
	session = null

func forget(id: int) -> void:
	if links.has(id):
		links[id].pc.close()
		links.erase(id)

func poll(now: int) -> void:
	if not ws:
		if retry_at and now>=retry_at: _connect()
		return
	ws.poll()
	if ws.get_ready_state()==WebSocketPeer.STATE_CLOSED or (not online and now-socket_started>12000):
		_offline()
		return
	if ws.get_ready_state()!=WebSocketPeer.STATE_OPEN: return
	for i in mini(32,ws.get_available_packet_count()):
		var data := ws.get_packet()
		if data.size()>32768: continue
		var packet = JSON.parse_string(data.get_string_from_utf8())
		if packet is Dictionary: _receive(packet)
		if not ws or ws.get_ready_state()!=WebSocketPeer.STATE_OPEN: return
	if online and now>=heartbeat:
		ws.send_text('{"type":"HEARTBEAT"}')
		heartbeat = now+5000
	if session.hosting:
		for id in links.keys():
			if not session.names.has(id) and now-links[id].since>16000:
				if session.peer.has_peer(id): session.peer.disconnect_peer(id)
				forget(id)

func _send(kind: String, dst: String, payload: Dictionary) -> void:
	if not online or not ws: return
	var remote := dst if session.hosting else GUEST+str(session.me)
	payload["connectionId"] = "dc_"+remote.trim_prefix(GUEST)
	payload["metadata"] = {"night":session.VERSION}
	if kind=="OFFER":
		payload["label"] = "night-bell"
		payload["reliable"] = true
		payload["serialization"] = "binary"
	if payload.has("sdp"):
		payload["sdp"] = {"type":kind.to_lower(),"sdp":payload.sdp}
	if kind=="CANDIDATE":
		payload["candidate"] = {"candidate":payload.candidate,"sdpMid":payload.mid,"sdpMLineIndex":0}
		payload.erase("mid")
	payload["type"] = "data"
	ws.send_text(JSON.stringify({"type":kind,"dst":dst,"payload":payload}))

func _receive(msg: Dictionary) -> void:
	var kind: String = str(msg.get("type",""))
	if kind=="OPEN":
		online = true
		if session.hosting:
			session.mode = "room" if session.mode=="creating" else session.mode
			session.changed.emit()
		elif not offer_sent:
			offer_sent = true
			if not _add(1,PREFIX+session.code) or links[1].pc.create_offer()!=OK:
				session.close(ERRORS.timeout)
		return
	if kind=="ID-TAKEN":
		if session.hosting and session.mode=="creating" and retries<6:
			retries+=1
			ws.close()
			session.code = random_code()
			_connect()
		else: session.close("房间码已占用，请重新建房")
		return
	if kind in ["ERROR","INVALID-KEY"]:
		_offline()
		return
	if not session.hosting and kind in ["EXPIRE","LEAVE"] and not answered and session.mode=="connecting":
		session.close(ERRORS.missing)
		return
	var source := str(msg.get("src",""))
	var payload = msg.get("payload")
	if not payload is Dictionary or kind not in ["OFFER","ANSWER","CANDIDATE"]: return
	var id := 1
	if session.hosting:
		if not source.begins_with(GUEST): return
		id = source.trim_prefix(GUEST).to_int()
		if id<2 or id>2147483647 or source!=GUEST+str(id): return
		if kind=="OFFER":
			if not payload.get("sdp") is Dictionary or not payload.sdp.get("sdp") is String: return
			# PeerJS only transports real session descriptions. A rejected join
			# receives its reason over the negotiated reliable channel.
			if links.has(id) or links.size()>=6: return
			if not _add(id,source): return
		elif kind!="CANDIDATE": return
	elif source!=PREFIX+session.code or kind=="OFFER": return
	if not links.has(id): return
	var link: Dictionary = links[id]
	if kind=="CANDIDATE":
		if not payload.get("candidate") is Dictionary: return
		payload = payload.candidate
		if not payload.get("candidate") is String or payload.candidate.length()>2048: return
		if not link.remote:
			if link.pending.size()<32: link.pending.append(payload)
		else: _ice(link.pc,payload)
	elif not link.remote and payload.get("sdp") is Dictionary and payload.sdp.get("sdp") is String:
		if link.pc.set_remote_description(kind.to_lower(),payload.sdp.sdp)!=OK: return
		link.remote = true
		if not session.hosting: answered = true
		for item in link.pending: _ice(link.pc,item)
		link.pending.clear()

func _ice(pc: WebRTCPeerConnection, payload: Dictionary) -> void:
	pc.add_ice_candidate(str(payload.get("sdpMid","0")),0,payload.candidate)

func _add(id: int, dst: String) -> bool:
	var pc := WebRTCPeerConnection.new()
	if pc.initialize({"iceServers":[{"urls":["stun:stun.miwifi.com:3478","stun:stun.l.google.com:19302"]}]})!=OK:
		return false
	if session.peer.add_peer(pc,id,150)!=OK: return false
	links[id] = {"pc":pc,"remote":false,"pending":[],"since":Time.get_ticks_msec()}
	pc.session_description_created.connect(_description.bind(id,dst))
	pc.ice_candidate_created.connect(_candidate.bind(dst))
	return true

func _description(kind: String, sdp: String, id: int, dst: String) -> void:
	if not links.has(id): return
	if links[id].pc.set_local_description(kind,sdp)==OK:
		_send(kind.to_upper(),dst,{"sdp":sdp})

func _candidate(mid: String, _index: int, candidate: String, dst: String) -> void:
	_send("CANDIDATE",dst,{"mid":mid,"candidate":candidate})
