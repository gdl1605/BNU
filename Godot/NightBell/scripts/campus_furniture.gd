extends RefCounted
## Every item is authored at its collision centre. -Z is the window wall.
const MeshBuilder := preload("res://scripts/campus_mesh.gd")
const Effects := preload("res://scripts/campus_effects.gd")
const Teaching := preload("res://scripts/teaching.gd")
const Belongings := preload("res://scripts/campus_detail.gd")
const Sheets := preload("res://scripts/campus_paperwork.gd")
const PropertyPaper := preload("res://assets/register.gdshader")
const Painting := preload("res://assets/study.gdshader")
const FORMS := [
	preload("res://assets/teaching/card0.res"),preload("res://assets/teaching/card1.res"),
	preload("res://assets/teaching/card2.res"),preload("res://assets/teaching/card3.res"),
	preload("res://assets/teaching/card4.res"),preload("res://assets/teaching/card5.res")
]
const IRON := "464b49"
const BLACK := "242b2c"
const STEEL := "869295"
const CHROME := "c1c5bd"
const BRASS := "bd9550"
const TIMBER := "8a5531"
const DARK_WOOD := "5f3926"
const OAK := "a66e44"
const PAPER := "e5ddbd"
const DEEP := "132326"
const JADE := "38695c"
const SEAL := "ac3021"
const AMBER := "ffbd64"
const MINT := "79efc9"
const COVERS := ["79453a","395260","54564b","ba975e","4f645f","743b32","463c38","648280","59506a","36504c","987245"]
const PALETTE := ["e4c448","b96226","993a24","ddc79f","4d9abc","318483","36476d","8f5652","cc9c55","626444"]

var g: MeshBuilder
var _motion: Effects
var _teaching: Teaching
var _personal: Belongings
var _random := RandomNumberGenerator.new()
var _annex := false
var _room_id := 0
var _number := ""
var _canvas := 0


func _init(builder: MeshBuilder, motion: Effects) -> void:
	g = builder
	_motion = motion
	_teaching = Teaching.new(builder,motion)
	_personal = Belongings.new(builder)
	_random.seed = 194912


func furnish(room: Dictionary, items: Array) -> void:
	var id: int = room.id
	_room_id = id
	_annex = room.get("annex",false)
	_number = str(room.number)
	_random.seed = 194912 + id*1103
	_canvas=0
	for item in items:
		g.push(Vector3(item.pos.x,0,item.pos.y),item.get("yaw",0.0))
		match item.kind:
			"locker": _locker()
			"controller": _controller()
			"radiator": _radiator()
			"evidence": _evidence(id)
			"desk": _desk(item.pos)
			"bench": _school_bench()
			"lab": _lab()
			"fumehood": _fumehood()
			"chemical": _chemicals()
			"mixer": _mixer()
			"rack": _rack()
			"speaker": _speaker()
			"sofa": _sofa()
			"cart": _cart()
			"archive": _archive()
			"easel": _easel()
			"paints": _paint_cart()
			"plinth": _plinth()
			"bookcase": _bookcase(signf(item.pos.x))
			"reading": _reading()
			"chair": _chair(signf(item.pos.x))
		g.pop()
	_wall_details(id)
	_teaching.install(room)


func _controller() -> void:
	# Combined lectern and multimedia equipment cabinet. Its footprint is
	# included in the room layout; all the console hardware stays inside it.
	var body := "737e7a"
	g.block(Vector3(0,0.061,0),Vector3(0.898,0.122,0.587),IRON,g.METAL)
	g.block(Vector3(0,0.505,0),Vector3(0.955,0.91,0.614),body,g.METAL)
	g.block(Vector3(0,0.936,0),Vector3(1.001,0.082,0.672),TIMBER,g.WOOD)
	g.block(Vector3(0,0.969,0),Vector3(0.955,0.021,0.624),"545b55",g.METAL)
	for side in [-1,1]:
		g.push(Vector3(0,0,0.309*side),0.0 if side>0 else PI)
		g.block(Vector3(0,0.488,0),Vector3(0.883,0.744,0.018),IRON,g.METAL)
		for s in [-1,1]:
			g.block(Vector3(s*0.219,0.489,0.014),Vector3(0.427,0.725,0.018),"89918a",g.METAL)
			g.block(Vector3(s*0.047,0.648,0.038),Vector3(0.025,0.132,0.039),DEEP,g.METAL)
			for k in 8:
				g.block(Vector3(s*0.224,0.182+0.022*k,0.026),Vector3(0.251,0.011,0.005),BLACK)
		g.pop()
	g.text(Vector3(0,0.799,0.344),"北京师范大学  多媒体",0.048,"203943",0,5)
	g.push(Vector3(-0.131,1.146,0.071),PI,-0.395)
	g.block(Vector3.ZERO,Vector3(0.55,0.331,0.055),BLACK)
	g.block(Vector3(0,0,0.029),Vector3(0.498,0.282,0.009),DEEP)
	g.block(Vector3(0.239,-0.15,0.03),Vector3(0.012,0.004,0.004),AMBER,g.GLOW)
	for j in 12:
		g.block(Vector3((j-5.5)*0.031,0.081,-0.028),Vector3(0.009,0.057,0.004),"0d191c")
	g.pop()
	g.block(Vector3(-0.11,1.025,-0.03),Vector3(0.19,0.132,0.086),BLACK)
	g.block(Vector3(-0.117,0.989,-0.207),Vector3(0.434,0.027,0.149),BLACK)
	for row in 5:
		g.block(Vector3(-0.113,1.005,-0.257+0.025*row),Vector3(0.407,0.007,0.018),IRON)
	g.oval(Vector3(0.223,1.004,-0.185),Vector3(0.065,0.046,0.106),BLACK)
	g.block(Vector3(0.323,0.99,0.125),Vector3(0.241,0.028,0.224),STEEL,g.METAL)
	for i in 3:
		for j in 4:
			g.block(Vector3(0.266+i*0.057,1.01,0.063+j*0.042),Vector3(0.041,0.012,0.021),MINT if i==j else DARK_WOOD)
	var head := Vector3(0.24,1.417,-0.105)
	g.rod(Vector3(0.413,0.994,0.22),Vector3(0.413,1.286,0.183),0.008,BLACK)
	g.rod(Vector3(0.413,1.286,0.183),head,0.008,BLACK)
	g.oval(head,Vector3(0.035,0.035,0.067),DEEP,g.CLOTH,Vector3(0.34,0.48,0))


func _locker() -> void:
	g.push(Vector3.ZERO,PI)
	g.block(Vector3(0,1.117,0),Vector3(1.235,2.177,0.782),"41514e",g.METAL)
	g.block(Vector3(0,2.205,0),Vector3(1.24,0.055,0.794),"7d9389",g.METAL)
	g.block(Vector3(0,0.071,0.001),Vector3(1.16,0.141,0.736),IRON,g.METAL)
	for s in [-1.0,1.0]:
		var x: float = 0.294*s
		g.block(Vector3(x,1.138,0.389),Vector3(0.569,2.017,0.026),"607b72",g.METAL)
		g.block(Vector3(x,1.891,0.408),Vector3(0.246,0.109,0.009),BRASS,g.METAL)
		g.block(Vector3(x,1.891,0.415),Vector3(0.227,0.093,0.006),"b49c75",g.PAPER)
		g.text(Vector3(x,1.893,0.42),"%s - %s" % [_number,"A" if s<0 else "B"],0.054,"392b1a",0,7)
		for v in [0.33,1.47]:
			for j in 4:
				g.block(Vector3(x,v+j*0.062,0.406),Vector3(0.35,0.037,0.006),DEEP)
				g.block(Vector3(x,v+j*0.062+0.015,0.412),Vector3(0.355,0.016,0.028),"729083",g.METAL,Vector3(0.35,0,0))
		for y in [0.9,1.135]:
			g.rod(Vector3(0.069*s,y,0.407),Vector3(0.069*s,y,0.455),0.011,CHROME)
		g.rod(Vector3(0.069*s,0.894,0.455),Vector3(0.069*s,1.142,0.455),0.014,CHROME)
		for y in [0.252,1.175,1.985]:
			g.block(Vector3(0.573*s,y,0.408),Vector3(0.057,0.115,0.033),STEEL,g.METAL)
		g.block(Vector3(x,0.188,0.408),Vector3(0.439,0.026,0.014),JADE)
		g.block(Vector3(x,1.765,0.408),Vector3(0.316,0.015,0.011),"597f69",g.GLOW)
		g.rod(Vector3(s*0.139,1.017,0.418),Vector3(s*0.139,1.017,0.431),0.021,BRASS,g.METAL)
		g.block(Vector3(s*0.139,1.017,0.436),Vector3(0.004,0.017,0.004),DARK_WOOD)
	g.block(Vector3(0,2.177,0.405),Vector3(0.249,0.048,0.015),"775932",g.METAL)
	g.text(Vector3(0,2.177,0.413),"教具保管",0.043,"312a1d",0,5)
	g.push(Vector3(0.624,1.51,0),PI/2)
	g.block(Vector3.ZERO,Vector3(0.249,0.119,0.019),"826940",g.METAL)
	g.block(Vector3(0,0,0.011),Vector3(0.216,0.092,0.005),"b99c68",g.PAPER)
	g.text(Vector3(0,0,0.016),"B·%s" % _number,0.068,"3a3425",0,7)
	for x in [-0.111,0.111]:
		g.block(Vector3(x,0,0.014),Vector3(0.011,0.097,0.008),IRON,g.METAL)
	g.pop()
	g.pop()


func _radiator() -> void:
	g.block(Vector3(0,0.484,-0.071),Vector3(1.6,0.698,0.123),"676f69",g.METAL)
	for j in 18:
		g.block(Vector3((j-8.5)*0.086,0.49,0.05),Vector3(0.061,0.679,0.153),"afa99a",g.METAL)
	for s in [-1.0,1.0]:
		g.rod(Vector3(s*0.76,0,0.03),Vector3(s*0.76,0.84,0.03),0.025,STEEL)
		g.rod(Vector3(s*0.75,0.82,0.03),Vector3(s*0.75,0.861,0.03),0.043,BRASS)


func _table(width: float, depth: float, height: float, color: String, style: int, thickness := 0.058) -> void:
	var x := width*0.5 - 0.084
	var z := depth*0.5 - 0.079
	g.block(Vector3(0,height-thickness*0.5,0),Vector3(width,thickness,depth),color,style)
	for s in [-1,1]:
		for f in [-1,1]:
			g.block(Vector3(s*x,height*0.5-0.02,f*z),Vector3(0.055,height-0.049,0.055),IRON,g.METAL)
			g.block(Vector3(s*x,0.021,f*z),Vector3(0.065,0.042,0.065),BLACK)
		g.block(Vector3(s*x,0.174,0),Vector3(0.032,0.036,depth-0.171),IRON,g.METAL)


func _file(p: Vector3, yaw: float, note := false) -> void:
	g.push(p,yaw)
	g.block(Vector3(0,0.002,0),Vector3(0.208,0.004,0.292),"bba375",g.PAPER)
	if note:
		Sheets.mount(g,Sheets.DUTY,Vector3(0,0.0048,0),Vector2(0.208,0.292),Vector3(-PI/2,0,0))
	else:
		g.block(Vector3(-0.013,0.005,-0.112),Vector3(0.154,0.001,0.008),IRON)
		for i in 13:
			var w := _random.randf_range(0.08,0.167)
			g.block(Vector3(w*0.5-0.08,0.005,-0.079+0.014*i),Vector3(w,0.0014,0.0017),"606a64")
	g.pop()


func _book(p: Vector3, yaw: float, color: String) -> void:
	g.push(p,yaw)
	g.block(Vector3(0,0.021,0),Vector3(0.224,0.042,0.295),color,g.CLOTH)
	g.block(Vector3(0.01,0.021,0.004),Vector3(0.215,0.033,0.289),PAPER,g.PAPER)
	g.block(Vector3(0,0.044,-0.055),Vector3(0.126,0.003,0.024),"cfb882")
	g.block(Vector3(-0.082,0.044,0),Vector3(0.006,0.003,0.292),BRASS)
	g.pop()


func _lamp(p: Vector3, yaw: float, banker := false) -> void:
	g.push(p,yaw)
	g.rod(Vector3.ZERO,Vector3(0,0.042,0),0.107,IRON)
	g.rod(Vector3(0,0.04,0),Vector3(0,0.066,0),0.073,BRASS)
	g.rod(Vector3(0,0.055,0),Vector3(0,0.422,0),0.015,BRASS)
	g.rod(Vector3(0,0.424,0),Vector3(0,0.486,0.128),0.014,BRASS)
	g.rod(Vector3(-0.165,0.47,0.128),Vector3(0.165,0.47,0.128),0.012,BRASS)
	g.rod(Vector3(-0.164,0.463,0.128),Vector3(0.164,0.463,0.128),0.089,"338a62" if banker else "485856",g.PAINT)
	g.block(Vector3(0,0.414,0.128),Vector3(0.331,0.057,0.185),"285943" if banker else IRON,g.METAL)
	g.block(Vector3(0,0.378,0.128),Vector3(0.304,0.015,0.162),"ffdc92",g.GLOW)
	g.rod(Vector3(0.133,0.386,0.128),Vector3(0.133,0.203,0.128),0.0027,BRASS)
	g.oval(Vector3(0.133,0.197,0.128),Vector3(0.012,0.018,0.012),BRASS)
	g.pop()


func _evidence(id: int) -> void:
	_table(1.62,0.82,0.89,OAK,g.WOOD)
	g.block(Vector3(0,0.551,-0.299),Vector3(1.446,0.565,0.046),DARK_WOOD,g.WOOD)
	for s in [-1,1]:
		g.block(Vector3(s*0.379,0.74,0.206),Vector3(0.71,0.173,0.329),TIMBER,g.WOOD)
		g.block(Vector3(s*0.379,0.747,0.387),Vector3(0.223,0.043,0.031),BRASS,g.METAL)
	g.block(Vector3(0,0.891,-0.068),Vector3(1.04,0.008,0.588),"465445",g.CLOTH)
	_lamp(Vector3(-0.623,0.89,-0.229),0.46)
	_file(Vector3(-0.552,0.895,0.142),-0.31)
	_file(Vector3(-0.456,0.901,0.187),0.18,true)
	_book(Vector3(0.577,0.896,-0.218),-0.12,COVERS[id])
	g.push(Vector3(0,0.898,-0.041))
	match id:
		0: _roll_call()
		1: _scope()
		2: _tape()
		3: _box()
		4: _pigments()
		5: _catalogue()
	g.pop()
	# The sloping register card shares the same surface and tilt as the UV
	# projection. Ink, creases and stains are lit by the actual instruments.
	g.push(Vector3(0.508,0.984,0.268),0,-0.84)
	g.block(Vector3.ZERO,Vector3(0.323,0.28,0.011),"765b33",g.WOOD)
	g.block(Vector3(0,0,0.007),Vector3(0.307,0.269,0.004),"977447",g.PAPER)
	var stock:=ShaderMaterial.new()
	stock.shader=PropertyPaper
	stock.set_shader_parameter("writing",FORMS[id])
	stock.set_shader_parameter("variation",float(id))
	stock.set_shader_parameter("speckle",g.pane.get_shader_parameter("speckle"))
	g.sheet(Vector3(0,0,0.010),Vector2(0.304,0.266),stock)
	# Small brass binder at the top. The card is propped up on a folding stand.
	g.block(Vector3(-0.026,0.131,0.013),Vector3(0.037,0.018,0.006),"77603e",g.METAL)
	for px in [-0.041,-0.012]:
		g.rod(Vector3(px,0.13,0.014),Vector3(px,0.102,0.016),0.0019,BRASS)
	g.rod(Vector3(-0.041,0.102,0.016),Vector3(-0.012,0.102,0.016),0.0019,BRASS)
	g.pop()
	g.block(Vector3(0.508,0.952,0.176),Vector3(0.086,0.147,0.007),"725536",g.WOOD,Vector3(0.121,0,0))
	g.block(Vector3(0,0.856,0.416),Vector3(0.183,0.054,0.012),"836034",g.METAL)
	g.text(Vector3(0,0.856,0.424),"校产 %s" % _number,0.032,"34271d",0,5)
	for s in [-1,1]:
		g.rod(Vector3(s*0.082,0.856,0.421),Vector3(s*0.082,0.856,0.425),0.004,BRASS)


func _roll_call() -> void:
	g.push(Vector3(0,0.009,0.05),-0.09)
	g.block(Vector3(0,0.028,0),Vector3(0.595,0.057,0.433),"783725",g.CLOTH)
	for side in [-1.0,1.0]:
		g.push(Vector3(0.144*side,0.055,0),0,0,-side*0.035)
		g.block(Vector3.ZERO,Vector3(0.278,0.022,0.405),"cdba8f",g.PAPER)
		Sheets.mount(g,Sheets.ROLL_LEFT if side<0 else Sheets.ROLL_RIGHT,Vector3(0,0.0119,0),Vector2(0.278,0.405),Vector3(-PI/2,0,0))
		g.pop()
	for i in 11:
		g.rod(Vector3(-0.011,0.073,-0.183+i*0.036),Vector3(0.011,0.073,-0.183+i*0.036),0.0021,BRASS)
	g.rod(Vector3(0.085,0.073,0.122),Vector3(0.215,0.073,0.038),0.007,"8d291d")
	g.rod(Vector3(0.084,0.073,0.122),Vector3(0.069,0.073,0.132),0.0035,BRASS)
	g.rod(Vector3(0.16,0.078,0.072),Vector3(0.209,0.078,0.04),0.0026,BRASS)
	g.pop()


func _scope() -> void:
	g.block(Vector3(0,0.18,0),Vector3(0.63,0.334,0.401),"c2c4ad",g.METAL)
	g.block(Vector3(0,0.18,0.21),Vector3(0.596,0.293,0.027),"b8b49c")
	g.block(Vector3(-0.112,0.194,0.224),Vector3(0.329,0.242,0.028),BLACK)
	_motion.instrument(g,0,Vector3(-0.112,0.194,0.24),Vector2(0.301,0.216))
	for i in 3:
		for j in 2:
			var x := 0.137+0.093*j
			var y := 0.075+0.092*i
			g.rod(Vector3(x,y,0.217),Vector3(x,y,0.265),0.031,BLACK)
			g.rod(Vector3(x,y,0.264),Vector3(x,y,0.269),0.023,STEEL)
			g.block(Vector3(x,y+0.015,0.272),Vector3(0.004,0.017,0.004),PAPER)
	for i in 8:
		g.block(Vector3(i*0.04-0.19,0.35,-0.081),Vector3(0.014,0.005,0.119),BLACK)
	g.text(Vector3(-0.132,0.052,0.229),"XJ-4330    20 MHz",0.019,BLACK,0,7)
	for s in [-1,1]:
		g.rod(Vector3(0.293*s,0.19,0.03),Vector3(0.337*s,0.19,0.03),0.035,IRON)
		g.block(Vector3(0.33*s,0.234,-0.082),Vector3(0.018,0.032,0.274),IRON,g.METAL,Vector3(0.34,0,0))
		for y in [0.052,0.321]:
			g.rod(Vector3(0.28*s,y,0.224),Vector3(0.28*s,y,0.229),0.008,IRON)
		for z in [-0.13,0.138]:
			g.block(Vector3(0.263*s,0.011,z),Vector3(0.046,0.022,0.041),BLACK)
	g.block(Vector3(0,0.281,-0.218),Vector3(0.665,0.038,0.035),BLACK)
	for i in 3:
		for j in 2:
			var x := 0.137+0.093*j
			var y := 0.075+0.092*i
			for k in 7:
				var a:=2.13-k*0.713
				var p:=Vector3(x+sin(a)*0.037,y+cos(a)*0.037,0.226)
				g.block(p,Vector3(0.0027,0.006,0.002),BLACK,g.PAINT,Vector3(0,0,-a))
	g.block(Vector3(-0.263,0.047,0.233),Vector3(0.033,0.014,0.013),SEAL)
	g.rod(Vector3(-0.228,0.048,0.226),Vector3(-0.228,0.048,0.233),0.0066,MINT,g.GLOW)
	# Coaxial lead hangs over the casing then curls onto the felt pad.
	var points: Array[Vector3] = [Vector3(0.039,0.05,0.226),Vector3(0.039,0.05,0.278),
		Vector3(0.011,0.019,0.316),Vector3(-0.082,0.009,0.349),Vector3(-0.228,0.008,0.337),
		Vector3(-0.323,0.008,0.274),Vector3(-0.373,0.013,0.166),Vector3(-0.357,0.025,0.023)]
	g.rod(points[0],points[1],0.013,STEEL)
	for i in range(1,points.size()-1):
		g.rod(points[i],points[i+1],0.0053,BLACK,g.CLOTH)
	g.rod(points.back(),Vector3(-0.337,0.01,-0.092),0.011,"9b422a",g.PAINT)
	g.rod(Vector3(-0.337,0.01,-0.092),Vector3(-0.329,0.004,-0.139),0.0028,CHROME)


func _tape() -> void:
	g.block(Vector3(0,0.229,0),Vector3(0.614,0.448,0.281),DARK_WOOD,g.WOOD)
	g.block(Vector3(0,0.236,0.143),Vector3(0.588,0.422,0.03),STEEL,g.METAL)
	for s in [-1.0,1.0]:
		var c := Vector3(s*0.139,0.294,0.162)
		g.rod(c,c+Vector3(0,0,0.046),0.127,BLACK)
		g.rod(c+Vector3(0,0,0.046),c+Vector3(0,0,0.05),0.11,DARK_WOOD)
		g.rod(c+Vector3(0,0,0.05),c+Vector3(0,0,0.055),0.088,CHROME)
		_motion.instrument(g,2,c+Vector3(0,0,0.056),Vector2(0.176,0.176),s*0.49)
		g.rod(c+Vector3(0,0,0.055),c+Vector3(0,0,0.069),0.019,STEEL)
	for i in 7:
		g.block(Vector3(-0.23+i*0.047,0.088,0.168),Vector3(0.038,0.051,0.036),SEAL if i==1 else BLACK)
	g.block(Vector3(0.188,0.089,0.159),Vector3(0.12,0.068,0.008),AMBER,g.GLOW)
	g.block(Vector3(0.188,0.088,0.165),Vector3(0.003,0.043,0.006),BLACK,g.PAINT,Vector3(0,0,0.37))
	g.block(Vector3(0,0.024,0.162),Vector3(0.574,0.028,0.006),BLACK)
	_motion.instrument(g,1,Vector3(0,0.023,0.167),Vector2(0.551,0.022))
	g.block(Vector3(0,0.139,0.171),Vector3(0.296,0.065,0.031),IRON,g.METAL)
	g.text(Vector3(0,0.14,0.189),"京师广播  ·  09",0.022,"bda878",0,5)
	for side in [-1,1]:
		g.rod(Vector3(side*0.188,0.149,0.161),Vector3(side*0.188,0.149,0.199),0.017,BLACK)
		g.rod(Vector3(side*0.188,0.149,0.198),Vector3(side*0.188,0.149,0.203),0.014,CHROME)
		g.block(Vector3(side*0.193,0.186,0.195),Vector3(0.009,0.093,0.007),"442f24",g.CLOTH,Vector3(0,0,-side*0.116))
		g.block(Vector3(side*0.151,0.454,0),Vector3(0.02,0.019,0.061),STEEL,g.METAL)
	g.block(Vector3(0,0.462,0),Vector3(0.288,0.016,0.044),BLACK,g.CLOTH)
	g.block(Vector3(0,0.128,0.195),Vector3(0.375,0.008,0.007),"50372a",g.CLOTH)
	for j in 8:
		var a:=-0.82+0.24*j
		g.block(Vector3(0.188+sin(a)*0.058,0.062+cos(a)*0.054,0.166),Vector3(0.0027,0.009,0.002),DARK_WOOD,g.PAINT,Vector3(0,0,-a))


func _box() -> void:
	g.block(Vector3(0,0.179,0),Vector3(0.605,0.348,0.454),"ad844e",g.PAPER)
	g.block(Vector3(0,0.347,0),Vector3(0.626,0.062,0.47),"b7925c",g.PAPER)
	for s in [-1,1]:
		g.block(Vector3(s*0.208,0.19,0.237),Vector3(0.043,0.383,0.012),"826746",g.CLOTH)
		g.block(Vector3(s*0.208,0.382,0),Vector3(0.043,0.011,0.468),"826746",g.CLOTH)
	g.block(Vector3(0,0.185,0.232),Vector3(0.308,0.179,0.008),PAPER,g.PAPER)
	Sheets.mount(g,Sheets.RECEIPT,Vector3(0,0.185,0.238),Vector2(0.306,0.177))
	g.push(Vector3(0.136,0.319,0.247),0,0,0.101)
	g.block(Vector3.ZERO,Vector3(0.075,0.124,0.003),"b08c56",g.PAPER)
	g.block(Vector3.ZERO,Vector3(0.064,0.117,0.004),"8d2e1d",g.PAPER)
	g.block(Vector3.ZERO,Vector3(0.053,0.106,0.006),"b99d67",g.PAPER)
	g.text(Vector3(0,0.023,0.004),"封",0.04,"7c2419",0,2)
	g.text(Vector3(0,-0.023,0.004),"条",0.04,"7c2419",0,2)
	g.pop()
	g.block(Vector3(0,0.191,-0.015),Vector3(0.614,0.011,0.448),"705839",g.CLOTH)
	g.block(Vector3(0,0.387,0),Vector3(0.606,0.011,0.014),"755534",g.CLOTH)
	g.block(Vector3(0,0.387,0),Vector3(0.014,0.014,0.465),"8d6a44",g.CLOTH)
	g.oval(Vector3(0,0.399,0),Vector3(0.044,0.029,0.036),"775234",g.CLOTH)
	for s in [-1,1]:
		g.rod(Vector3(0,0.401,0),Vector3(0.057*s,0.392,0.061),0.005,"97764d",g.CLOTH)


func _pigments() -> void:
	g.block(Vector3(0,0.051,0),Vector3(0.604,0.094,0.424),TIMBER,g.WOOD)
	g.block(Vector3(0,0.098,0),Vector3(0.577,0.012,0.386),DARK_WOOD,g.WOOD)
	g.block(Vector3(0,0.23,-0.208),Vector3(0.61,0.454,0.038),TIMBER,g.WOOD,Vector3(-0.078,0,0))
	for i in 10:
		var c := Vector3((i%5-2)*0.106,0.105,-0.095+0.178*(i/5))
		g.rod(c,c+Vector3(0,0.088,0),0.048,PAPER,g.PAINT)
		g.rod(c+Vector3(0,0.016,0),c+Vector3(0,0.039,0),0.0487,PALETTE[i],g.PAPER)
		g.rod(c+Vector3(0,0.089,0),c+Vector3(0,0.11,0),0.047,PALETTE[i],g.PAINT)
		var mark:=Vector3(-0.212+i%5*0.111,0.254+i/5*0.1,-0.18)
		g.oval(mark,Vector3(0.078,0.059,0.015),PALETTE[i],g.PAINT,Vector3(0,0,0.39))
		if i%3==0:
			g.block(mark+Vector3(0.006,-0.024,0.002),Vector3(0.009,0.047,0.006),PALETTE[i])
	for s in [-1,1]:
		g.block(Vector3(s*0.195,0.114,-0.167),Vector3(0.067,0.104,0.021),BRASS,g.METAL)
		g.block(Vector3(s*0.245,0.051,0.216),Vector3(0.105,0.077,0.011),BRASS,g.METAL)
	g.block(Vector3(0,0.059,0.221),Vector3(0.078,0.058,0.018),BRASS,g.METAL)
	_brushes(Vector3(0.375,0,-0.061))
	_blue_vase(Vector3(-0.386,0,-0.138))


func _blue_vase(p: Vector3) -> void:
	g.push(p)
	var glaze := "275578"
	g.rod(Vector3.ZERO,Vector3(0,0.041,0),0.051,glaze,g.PAINT)
	g.oval(Vector3(0,0.093,0),Vector3(0.158,0.188,0.158),glaze)
	g.rod(Vector3(0,0.166,0),Vector3(0,0.274,0),0.029,glaze,g.PAINT)
	for y in [0.176,0.189,0.255]:
		g.rod(Vector3(0,y,0),Vector3(0,y+0.006,0),0.031,"a8b9a0",g.PAINT)
	g.rod(Vector3(0,0.27,0),Vector3(0,0.281,0),0.038,"64889a",g.PAINT)
	g.rod(Vector3(0,0.281,0),Vector3(0,0.282,0),0.027,"101c27")
	g.pop()


func _catalogue() -> void:
	g.block(Vector3(0,0.205,0),Vector3(0.668,0.407,0.445),DARK_WOOD,g.WOOD)
	for i in 3:
		for j in 3:
			var x := (i-1)*0.212
			var y := 0.083 + j*0.124
			var z := 0.296 if j==2 and i==1 else 0.212
			g.block(Vector3(x,y,z-0.062),Vector3(0.199,0.108,0.195),TIMBER,g.WOOD)
			g.block(Vector3(x,y+0.015,z+0.038),Vector3(0.104,0.05,0.009),BRASS,g.METAL)
			g.block(Vector3(x,y+0.015,z+0.044),Vector3(0.082,0.036,0.005),"c9ab71",g.PAPER)
			var code:=["A-B","C-F","G-H","I-J","K-L","M-N","O-Q","R-X","Y-Z"][j*3+i] as String
			g.text(Vector3(x,y+0.015,z+0.048),code,0.023,"362717",0,7)
			for s in [-1,1]:
				g.block(Vector3(x+s*0.036,y-0.021,z+0.052),Vector3(0.008,0.011,0.031),BRASS,g.METAL)
			g.block(Vector3(x,y-0.021,z+0.066),Vector3(0.083,0.014,0.011),BRASS,g.METAL)
			if z > 0.25:
				for k in 4:
					g.block(Vector3(x,y+0.056+k*0.01,z-0.019+k*0.014),Vector3(0.156,0.087,0.006),PAPER,g.PAPER,Vector3(0.17,0,0))
				g.text(Vector3(x,y+0.105,z+0.031),"逾  期",0.023,"92271c",0,2,false,0.17)
	g.block(Vector3(0,0.419,0),Vector3(0.694,0.027,0.46),TIMBER,g.WOOD)
	g.text(Vector3(0,0.437,0),"借  阅  索  引",0.049,BRASS,0,5,false,-PI/2)


func _desk(at: Vector2) -> void:
	var row := roundi((at.x+1.24)/1.03) if _annex else roundi((at.y+1.32)/1.15)
	var side := int(at.y>0) if _annex else int(at.x<0)
	var tint: String = ["a16b43","945c35","9c6238","ab7949"][(row+side+_room_id)%4]
	_table(2.28,0.56,0.777,tint,g.WOOD,0.045)
	g.block(Vector3(0,0.53,-0.21),Vector3(2.14,0.38,0.029),TIMBER,g.WOOD)
	g.block(Vector3(0,0.60,0),Vector3(2.045,0.032,0.427),DARK_WOOD,g.WOOD)
	g.block(Vector3(0,0.667,0),Vector3(0.026,0.154,0.46),TIMBER,g.WOOD)
	g.block(Vector3(0,0.744,0.275),Vector3(2.266,0.018,0.021),"654329",g.WOOD)
	g.block(Vector3(0,0.754,-0.276),Vector3(2.284,0.031,0.016),"744626",g.WOOD)
	for i in 5:
		g.block(Vector3((i-2)*0.439,0.7774,-0.193),Vector3(0.227,0.001,0.011),"60391d",g.WOOD)
	for s in [-1,1]:
		g.block(Vector3(s*1.032,0.019,0.144),Vector3(0.089,0.032,0.704),IRON,g.METAL)
		g.block(Vector3(s*1.049,0.648,0.091),Vector3(0.047,0.165,0.209),"454339",g.METAL)
		if _random.randf() < 0.29 and _room_id!=3:
			var x := _random.randf_range(0.22,0.82)
			_book(Vector3(s*x,0.618,0.067),_random.randf_range(-0.17,0.17),COVERS[_random.randi_range(0,9)])
	_personal.desk(_room_id,row,side)
	var slot := row*2+side
	if _room_id!=3 and slot not in [(_room_id*3)%7,(_room_id*3+2)%7]:
		var outer := 1.0 if side==0 else -1.0
		if slot%3==2 and _room_id!=1:
			_file(Vector3(-0.78*outer,0.777,0.028),_random.randf_range(-0.35,0.37))
			_thermos(Vector3(outer*0.73,0.777,-0.136))
		if slot%3==0:
			for i in range(1+(_room_id+row)%3):
				_book(Vector3(outer*0.716,0.777+0.045*i,0.016),_random.randf_range(-0.23,0.24),COVERS[_random.randi_range(0,10)])


func _school_bench() -> void:
	for s in [-1,0,1]:
		g.block(Vector3(s*0.965,0.227,0),Vector3(0.058,0.44,0.142),IRON,g.METAL)
		g.block(Vector3(s*0.965,0.025,0),Vector3(0.067,0.047,0.337),IRON,g.METAL)
		g.block(Vector3(s*0.965,0.476,0.133),Vector3(0.039,0.79,0.04),IRON,g.METAL,Vector3(0.046,0,0))
	# Five laminated seats on one bolted cast-iron rail. A few are folded
	# upright, breaking up the long lines of otherwise identical empty rows.
	g.block(Vector3(0,0.381,0.031),Vector3(2.131,0.055,0.074),IRON,g.METAL)
	g.block(Vector3(0,0.686,0.129),Vector3(2.125,0.047,0.033),IRON,g.METAL)
	for i in 5:
		var x:= (i-2)*0.43
		var folded:=_random.randf()<0.25
		var tone: String = ["9e623a","945b34","a66f41","a2703c"][_random.randi_range(0,3)]
		g.block(Vector3(x,0.414 if not folded else 0.546,-0.035),Vector3(0.404,0.038,0.293),tone,g.WOOD,Vector3(1.191 if folded else 0.048,0,0))
		g.push(Vector3(x,0.749,0.096),0,0.122)
		g.block(Vector3.ZERO,Vector3(0.41,0.229,0.037),tone,g.WOOD)
		g.block(Vector3(0,0.119,0),Vector3(0.394,0.014,0.034),"b88850",g.WOOD)
		g.block(Vector3(0,-0.116,0),Vector3(0.394,0.011,0.032),TIMBER,g.WOOD)
		for s in [-1,1]:
			g.block(Vector3(0.152*s,-0.063,0.023),Vector3(0.013,0.013,0.01),BRASS,g.METAL)
		g.pop()


func _thermos(p: Vector3) -> void:
	g.push(p)
	g.rod(Vector3.ZERO,Vector3(0,0.242,0),0.047,STEEL)
	g.rod(Vector3(0,0.016,0),Vector3(0,0.212,0),0.049,COVERS[_random.randi_range(0,10)],g.PAINT)
	g.rod(Vector3(0,0.245,0),Vector3(0,0.297,0),0.048,BLACK)
	g.pop()


func _bottle(p: Vector3, color: String, tall := false) -> void:
	var h := 0.181 if tall else 0.114
	g.push(p)
	g.rod(Vector3.ZERO,Vector3(0,h,0),0.056,color,g.PAINT)
	g.oval(Vector3(0,h,0),Vector3(0.112,0.056,0.112),color)
	g.rod(Vector3(0,h,0),Vector3(0,h+0.054,0),0.027,color)
	g.rod(Vector3(0,h+0.046,0),Vector3(0,h+0.083,0),0.033,BLACK,g.PAINT)
	g.rod(Vector3(0,0.031,0),Vector3(0,0.083,0),0.058,PAPER,g.PAPER)
	g.block(Vector3(0,0.057,0.059),Vector3(0.051,0.013,0.002),SEAL)
	g.pop()


func _lab() -> void:
	g.block(Vector3(0,0.439,0),Vector3(1.19,0.857,2.22),"60766c",g.METAL)
	g.block(Vector3(0,0.896,0),Vector3(1.294,0.079,2.34),"36403d",g.STONE)
	for s in [-1,1]:
		g.push(Vector3(s*0.593,0,0),s*PI/2)
		for j in 4:
			var x := (j-1.5)*0.533
			g.block(Vector3(x,0.45,0),Vector3(0.508,0.752,0.036),"8b9a8d",g.METAL)
			g.block(Vector3(x,0.714,0.041),Vector3(0.246,0.032,0.04),STEEL,g.METAL)
		g.pop()
	g.block(Vector3(0,1.085,0),Vector3(0.188,0.294,2.28),STEEL,g.METAL)
	for s in [-1,1]:
		for j in 3:
			var z := (j-1)*0.644
			g.block(Vector3(0.104*s,1.061,z),Vector3(0.031,0.121,0.232),PAPER)
			for x in [0.056,-0.056]:
				g.block(Vector3(0.122*s,1.061,z+x),Vector3(0.009,0.037,0.021),SEAL if j==1 else BLACK)
		g.push(Vector3(0.374*s,0.94,0.468*s),s*PI/2)
		g.block(Vector3.ZERO,Vector3(0.427,0.044,0.3),IRON,g.METAL)
		g.rod(Vector3(-0.154,0,0),Vector3(-0.154,0.758,0),0.012,CHROME)
		for y in [0.435,0.669]:
			g.rod(Vector3(-0.192,y,0),Vector3(0.142,y,0),0.008,STEEL)
			g.rod(Vector3(-0.174,y,0),Vector3(-0.174,y,0.066),0.019,BLACK)
		g.rod(Vector3(0.061,0.21,0),Vector3(0.061,0.672,0),0.028,STEEL)
		g.oval(Vector3(0.061,0.182,0),Vector3(0.174,0.182,0.174),"608b84")
		g.pop()
		_bottle(Vector3(0.362*s,0.938,-0.32*s),"885436",true)
		_bottle(Vector3(0.476*s,0.938,-0.441*s),"53706b")
		_file(Vector3(0.38*s,0.939,-0.85*s),0.159)


func _fumehood() -> void:
	g.push(Vector3.ZERO,PI/2)
	g.block(Vector3(0,0.446,0),Vector3(3.263,0.891,0.827),"6f837d",g.METAL)
	g.block(Vector3(0,0.888,0),Vector3(3.32,0.057,0.866),BLACK,g.STONE)
	g.block(Vector3(0,1.586,-0.361),Vector3(3.27,1.458,0.118),"afbeb9",g.METAL)
	g.block(Vector3(0,2.277,0),Vector3(3.32,0.331,0.878),"98aa9e",g.METAL)
	for i in 3:
		var x := (i-1)*1.063
		g.block(Vector3(x,0.47,0.412),Vector3(1.031,0.737,0.058),"819285",g.METAL)
		g.block(Vector3(x,0.738,0.453),Vector3(0.294,0.04,0.048),STEEL,g.METAL)
		g.rod(Vector3(x,2.436,-0.074),Vector3(x,3.65,-0.074),0.217,STEEL)
		for y in [2.52,3.42]:
			g.rod(Vector3(x,y,-0.074),Vector3(x,y+0.055,-0.074),0.241,IRON)
		if i == 1:
			g.block(Vector3(x,2.097,0.045),Vector3(0.939,0.048,0.055),"96c7be",g.GLOW)
		for j in 4:
			_bottle(Vector3(x+(j-1.5)*0.186,0.919,-0.078),"646849" if j%2==1 else "8b5d3a",j>1)
	for i in 4:
		g.block(Vector3((i-1.5)*1.069,1.513,0.339),Vector3(0.064,1.257,0.085),STEEL,g.METAL)
	g.text(Vector3(0,2.267,0.442),"实 验 准 备 区    /    PREPARATION",0.077,"253435",0,1)
	g.pop()


func _chemicals() -> void:
	g.push(Vector3.ZERO,-PI/2)
	g.block(Vector3(0,1.225,-0.295),Vector3(3.808,2.45,0.066),JADE,g.METAL)
	for i in 5:
		g.block(Vector3((i-2)*0.94,1.225,0),Vector3(0.047,2.45,0.661),IRON,g.METAL)
	for row in 6:
		var y := 0.23 + row*0.429
		g.block(Vector3(0,y,0),Vector3(3.802,0.046,0.677),STEEL,g.METAL)
		if row==5:
			break
		for j in 4:
			var x := (j-1.5)*0.94
			if (row+j)%3==0:
				g.block(Vector3(x,y+0.178,0),Vector3(0.711,0.307,0.502),"ac9b77",g.PAPER)
				g.block(Vector3(x,y+0.271,0.261),Vector3(0.223,0.066,0.011),PAPER,g.PAPER)
			else:
				for k in range(2+_random.randi_range(0,2)):
					_bottle(Vector3(x+(k-1.5)*0.167,y+0.022,0.125),COVERS[(row+j)%10],k%2==1)
	g.pop()


func _speaker() -> void:
	g.block(Vector3(0,0.901,0),Vector3(0.675,1.801,0.733),DARK_WOOD,g.WOOD)
	g.block(Vector3(0,0.923,0.35),Vector3(0.633,1.701,0.036),DEEP,g.CLOTH)
	for i in 3:
		var y: float = [0.423,1.029,1.489][i]
		var r: float = [0.282,0.213,0.133][i]
		g.rod(Vector3(0,y,0.366),Vector3(0,y,0.378),r,STEEL)
		g.rod(Vector3(0,y,0.378),Vector3(0,y,0.385),r*0.91,BLACK)
		g.rod(Vector3(0,y,0.385),Vector3(0,y,0.39),r*0.78,"3b3733",g.CLOTH)
		g.oval(Vector3(0,y,0.387),Vector3(r*0.702,r*0.702,r*0.437),DEEP)
	g.block(Vector3(0,0.115,0.371),Vector3(0.187,0.057,0.007),BRASS,g.METAL)


func _rack() -> void:
	g.push(Vector3.ZERO,PI/2)
	g.block(Vector3(0,1.21,0),Vector3(2.45,2.42,0.806),IRON,g.METAL)
	for j in 3:
		var x := (j-1)*0.79
		g.block(Vector3(x,1.238,0.401),Vector3(0.742,2.283,0.052),BLACK)
		for k in 8:
			var y := 0.221+k*0.284
			g.block(Vector3(x,y,0.431),Vector3(0.66,0.259,0.027),"586261" if k%3!=1 else "383d3e",g.METAL)
			for i in 4:
				g.block(Vector3(x-0.135,y+0.047-i*0.031,0.447),Vector3(0.24,0.014,0.008),DEEP)
				g.block(Vector3(x+0.039+0.029*i,y+0.068,0.447),Vector3(0.018,0.019,0.009),MINT if j==1 else AMBER,g.GLOW if k%3==0 else g.PAINT)
			g.rod(Vector3(x+0.224,y,0.443),Vector3(x+0.224,y,0.483),0.059,BLACK)
			g.rod(Vector3(x+0.224,y,0.482),Vector3(x+0.224,y,0.488),0.051,STEEL)
	g.pop()


func _mixer() -> void:
	_table(2.637,1.239,0.773,TIMBER,g.WOOD)
	g.push(Vector3(-0.243,0.893,0.073),0,0.15)
	g.block(Vector3.ZERO,Vector3(1.568,0.117,0.835),IRON,g.METAL)
	for j in 15:
		var x := (j-7)*0.096
		g.block(Vector3(x,0.061,0.15),Vector3(0.008,0.006,0.378),DEEP)
		g.block(Vector3(x,0.091,_random.randf_range(0.047,0.291)),Vector3(0.052,0.043,0.08),PAPER if j<12 else SEAL)
		for k in 3:
			var z := -0.111-k*0.111
			g.rod(Vector3(x,0.061,z),Vector3(x,0.093,z),0.029,COVERS[(j+k)%10],g.PAINT)
		g.block(Vector3(x,0.069,-0.045),Vector3(0.026,0.017,0.021),AMBER if j%6==0 else MINT,g.GLOW)
	g.pop()
	g.push(Vector3(0.828,0.773,0.134))
	g.rod(Vector3.ZERO,Vector3(0,0.044,0),0.128,BLACK)
	g.rod(Vector3.ZERO,Vector3(0,0.736,0),0.017,STEEL)
	g.rod(Vector3(0.09,0.676,0),Vector3(-0.412,0.567,0),0.019,STEEL)
	g.rod(Vector3(-0.453,0.611,0),Vector3(-0.453,0.328,0),0.057,IRON)
	g.oval(Vector3(-0.454,0.375,0),Vector3(0.124,0.163,0.124),BLACK,g.CLOTH)
	for k in 5:
		g.rod(Vector3(-0.454,0.411+k*0.036,0),Vector3(-0.454,0.417+k*0.036,0),0.062,CHROME)
	g.pop()
	_file(Vector3(0.947,0.774,-0.251),0.27,true)


func _sofa() -> void:
	g.push(Vector3.ZERO,-PI/2)
	g.block(Vector3(0,0.266,0),Vector3(3.156,0.381,0.982),"4d433c",g.CLOTH)
	g.block(Vector3(0,0.758,-0.369),Vector3(3.097,0.965,0.243),"5b4d45",g.CLOTH,Vector3(-0.083,0,0))
	for s in [-1,1]:
		g.block(Vector3(s*1.437,0.559,0),Vector3(0.288,0.365,0.982),"50423a",g.CLOTH)
	for j in 3:
		g.block(Vector3((j-1)*0.857,0.487,0.088),Vector3(0.838,0.157,0.792),"715c49",g.CLOTH)
		g.block(Vector3((j-1)*0.857,0.854,-0.195),Vector3(0.838,0.614,0.219),"6e5643",g.CLOTH,Vector3(-0.105,0,0))
	_book(Vector3(0.939,0.569,0.264),-0.42,"7f6052")
	g.pop()


func _cart() -> void:
	for side in [-1,1]:
		for s in [-1,1]:
			g.block(Vector3(0.688*side,0.623,s*0.315),Vector3(0.04,1.007,0.044),STEEL,g.METAL)
			g.rod(Vector3(0.688*side-0.031,0.096,s*0.315),Vector3(0.688*side+0.031,0.096,s*0.315),0.096,BLACK)
		g.rod(Vector3(0.688*side,1.123,-0.315),Vector3(0.688*side,1.123,0.315),0.024,CHROME)
	for y in [0.211,0.921]:
		g.block(Vector3(0,y,0),Vector3(1.434,0.046,0.712),"849184",g.METAL)
		for s in [-1,1]:
			g.block(Vector3(0,y+0.04,s*0.346),Vector3(1.424,0.051,0.023),JADE,g.METAL)
		if y < 0.5:
			g.push(Vector3(0.178,y+0.027,0),PI)
			_box()
			g.pop()
		else:
			for k in 5:
				_book(Vector3(0.248,y+0.026+k*0.044,0.088),_random.randf_range(-0.28,0.28),COVERS[k])
			_file(Vector3(-0.174,y+0.027,-0.045),0.27,true)


func _archive() -> void:
	g.push(Vector3.ZERO,PI/2)
	for i in 5:
		var x := (i-2)*0.789
		g.block(Vector3(x,1.207,0),Vector3(0.048,2.412,0.751),"77817c",g.METAL)
		for j in 11:
			g.block(Vector3(x,0.165+j*0.194,0.377),Vector3(0.015,0.058,0.004),DEEP)
	for row in 6:
		var y := 0.108+row*0.454
		g.block(Vector3(0,y,0),Vector3(3.212,0.045,0.746),"7f8980",g.METAL)
		if row==5:
			continue
		for j in 4:
			var x := (j-1.5)*0.789
			if (row+j)%4==1:
				for k in 7:
					var width := 0.084
					var h := _random.randf_range(0.31,0.398)
					var px := x+(k-3)*0.095
					g.block(Vector3(px,y+0.022+h*0.5,0),Vector3(width,h,0.656),COVERS[(k+j+row)%10],g.CLOTH)
					for face in [-1,1]:
						g.block(Vector3(px,y+0.28,0.33*face),Vector3(0.06,0.072,0.012),PAPER,g.PAPER)
				continue
			if _random.randf() < 0.13:
				continue
			var hue := "ac8657" if _random.randf() > 0.35 else "8a7759"
			g.block(Vector3(x,y+0.194,0),Vector3(0.66,0.337,0.662),hue,g.PAPER)
			g.block(Vector3(x,y+0.364,0),Vector3(0.676,0.053,0.682),"b99d72",g.PAPER)
			for face in [-1,1]:
				g.block(Vector3(x,y+0.203,0.337*face),Vector3(0.246,0.101,0.012),PAPER,g.PAPER)
				g.block(Vector3(x,y+0.216,0.344*face),Vector3(0.152,0.014,0.005),IRON)
				g.block(Vector3(x+0.179,y+0.313,0.346*face),Vector3(0.071,0.125,0.01),SEAL)
	for face in [-1.0,1.0]:
		g.push(Vector3(face*1.613,1.765,0),face*PI/2)
		g.block(Vector3.ZERO,Vector3(0.576,0.276,0.025),JADE,g.METAL)
		g.text(Vector3(0,0,0.018),"档   案",0.122,"d1c29c",0,1)
		g.pop()
	g.pop()


func _brushes(p: Vector3) -> void:
	g.push(p)
	g.rod(Vector3.ZERO,Vector3(0,0.15,0),0.066,"a68e62",g.METAL)
	g.rod(Vector3(0,0.137,0),Vector3(0,0.155,0),0.069,STEEL)
	for j in 7:
		var angle := j*TAU/7
		var h := _random.randf_range(0.261,0.356)
		var u := Vector3(cos(angle)*0.089,h,sin(angle)*0.089)
		g.rod(Vector3.ZERO,u,0.0068,PALETTE[j],g.WOOD)
		g.rod(u,u*1.08,0.009,CHROME)
		g.rod(u*1.08,u*1.20,0.012,"3c2723",g.CLOTH)
	g.pop()


func _easel() -> void:
	# Still lives and nocturnal architectural studies, with no portrait imagery.
	var index := _canvas
	_canvas+=1
	g.push(Vector3.ZERO,_random.randf_range(-0.32,0.32))
	for s in [-1.0,1.0]:
		g.rod(Vector3(s*0.36,0,0.262),Vector3(s*0.118,1.79,-0.144),0.031,OAK,g.WOOD)
	g.rod(Vector3(0,0,-0.403),Vector3(0,1.662,-0.116),0.034,TIMBER,g.WOOD)
	g.block(Vector3(0,0.803,0.101),Vector3(0.876,0.064,0.161),OAK,g.WOOD)
	g.block(Vector3(0,1.532,-0.104),Vector3(0.067,0.813,0.064),TIMBER,g.WOOD,Vector3(-0.182,0,0))
	g.push(Vector3(0,1.274,0.015),0,-0.169)
	g.block(Vector3.ZERO,Vector3(0.692,0.908,0.051),"c1ab84",g.CLOTH)
	g.block(Vector3(0,0,0.026),Vector3(0.641,0.841,0.012),"d4c9aa",g.PAPER)
	_study(index,Vector3(0,0,0.034),Vector2(0.64,0.838))
	g.block(Vector3(0,0.456,0.033),Vector3(0.168,0.061,0.072),OAK,g.WOOD)
	g.pop()
	g.pop()


func _study(index: int,p: Vector3,size:Vector2) -> void:
	var paint:=ShaderMaterial.new()
	paint.shader=Painting
	paint.set_shader_parameter("grain_tex",g.pane.get_shader_parameter("speckle"))
	paint.set_shader_parameter("study",index)
	g.sheet(p,size,paint)


func _paint_cart() -> void:
	_table(0.788,2.66,0.851,TIMBER,g.WOOD)
	for j in 4:
		var z := (j-1.5)*0.638
		g.block(Vector3(0,0.591,z),Vector3(0.717,0.449,0.593),DARK_WOOD,g.WOOD)
		g.block(Vector3(0.37,0.647,z),Vector3(0.073,0.05,0.167),STEEL,g.METAL)
		if j%2:
			_brushes(Vector3(-0.094,0.848,z))
			_file(Vector3(0.158,0.855,z),-0.279)
		else:
			for k in 5:
				var x := (k-2)*0.136
				g.rod(Vector3(x,0.852,z),Vector3(x,1.054,z),0.062,STEEL)
				g.rod(Vector3(x,0.883,z),Vector3(x,1.021,z),0.063,PALETTE[k+j],g.PAINT)


func _plinth() -> void:
	g.block(Vector3(0,0.503,0),Vector3(0.599,1.006,0.599),"adae9c",g.STONE)
	g.block(Vector3(0,1.027,0),Vector3(0.631,0.042,0.631),"d3c9ae",g.STONE)
	g.block(Vector3(-0.095,1.201,0),Vector3(0.307,0.307,0.307),"e4dfcd",g.STONE,Vector3(0,0.31,0))
	g.oval(Vector3(0.155,1.174,0.142),Vector3(0.252,0.252,0.252),"d9d4c1",g.STONE)


func _bookcase(side: float) -> void:
	g.push(Vector3.ZERO,-side*PI/2)
	g.block(Vector3(0,1.267,-0.342),Vector3(4.108,2.533,0.064),DARK_WOOD,g.WOOD)
	for j in 5:
		g.block(Vector3((j-2)*1.01,1.269,0),Vector3(0.064,2.538,0.74),TIMBER,g.WOOD)
	for row in 7:
		var y := 0.126+row*0.399
		g.block(Vector3(0,y,0),Vector3(4.101,0.047,0.751),OAK,g.WOOD)
		if row == 6:
			break
		for j in 4:
			var x := (j-1.5)*1.01
			var left := -0.431
			var last := _random.randf_range(0.26,0.443)
			while left < last:
				var w := _random.randf_range(0.049,0.105)
				var h := _random.randf_range(0.243,0.338)
				var z := _random.randf_range(0.293,0.342)
				var px := x+left+w*0.5
				var color: String = COVERS[_random.randi_range(0,10)]
				g.block(Vector3(px,y+0.024+h*0.5,z-0.166),Vector3(w-0.005,h,0.332),color,g.CLOTH)
				g.block(Vector3(px,y+0.078,z+0.001),Vector3(w*0.829,0.043,0.007),PAPER,g.PAPER)
				g.block(Vector3(px,y+h-0.043,z+0.002),Vector3(w*0.639,0.009,0.007),BRASS)
				left += w
		g.block(Vector3(0,y,0.378),Vector3(0.418,0.067,0.017),BRASS,g.METAL)
	g.pop()


func _reading() -> void:
	_table(1.131,2.936,0.764,OAK,g.WOOD)
	g.block(Vector3(0,0.613,0),Vector3(0.047,0.236,2.759),TIMBER,g.WOOD)
	for s in [-1,1]:
		_lamp(Vector3(0,0.764,s*0.813),-s*PI/2,true)
		_file(Vector3(0.295*s,0.766,s*0.742),-s*PI/2 + 0.22)
		for k in 3:
			_book(Vector3(0.164*s,0.764+0.046*k,s*0.263),s*PI/2+0.053*k,COVERS[k])
		_thermos(Vector3(-0.377*s,0.764,1.253*s))


func _chair(side: float) -> void:
	g.push(Vector3.ZERO,side*PI/2)
	_table(0.462,0.451,0.455,OAK,g.WOOD,0.047)
	for s in [-1,1]:
		g.block(Vector3(s*0.189,0.626,0.183),Vector3(0.038,0.681,0.041),IRON,g.METAL,Vector3(0.094,0,0))
	g.block(Vector3(0,0.837,0.189),Vector3(0.457,0.216,0.033),TIMBER,g.WOOD,Vector3(0.094,0,0))
	g.pop()


func _wall_details(id: int) -> void:
	if _annex:
		if id==4:
			g.push(Vector3(3.83,1.89,-1.989),-PI/2)
			for j in 2:
				g.push(Vector3(0.693*j,0.009*j,0),0,0,0.028 if j==1 else -0.061)
				g.block(Vector3.ZERO,Vector3(0.572,0.709,0.012),"af9468",g.PAPER)
				_study(j+1,Vector3(0,0,0.009),Vector2(0.552,0.689))
				for s in [-1,1]:
					g.block(Vector3(s*0.221,0.335,0.016),Vector3(0.09,0.047,0.008),"9f8d6b",g.CLOTH,Vector3(0,0,0.34*s))
				g.pop()
			g.pop()
		_motion.add_paper(g,id,Vector3(-1.904,0.006,1.592),0.57+id)
		_motion.add_paper(g,id,Vector3(-0.088,0.004,-0.244),-0.21*id-0.44)
		_motion.add_paper(g,id,Vector3(1.168,0.003,0.286),1.05+id*0.76)
		return
	_motion.add_paper(g,id,Vector3(0.42,0.006,-1.73),0.51+id)
	_motion.add_paper(g,id,Vector3(-0.248,0.004,-1.16),-0.45*id-0.25)
	_motion.add_paper(g,id,Vector3(-0.49,0.003,2.41),0.7+id*0.76)
	if id==1:
		_motion.clock(g,id,Vector3(0,2.55,-3.63),0.288)
	elif id==2:
		g.push(Vector3(0,2.297,-3.589))
		g.block(Vector3.ZERO,Vector3(0.937,0.273,0.148),"542921",g.METAL)
		g.block(Vector3(0,0,0.079),Vector3(0.894,0.233,0.019),"772118",g.GLOW)
		g.text(Vector3(0,0,0.092),"正 在 播 音",0.112,"d18148",0,4,true)
		g.block(Vector3(0,-0.211,0.031),Vector3(0.902,0.131,0.09),DEEP)
		_motion.instrument(g,1,Vector3(0,-0.211,0.08),Vector2(0.866,0.099))
		g.omni(Vector3(0,0.011,0.193),"df4c23",0.097,1.418)
		g.pop()
