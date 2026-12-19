extends RefCounted
## Personal effects in the rows. The fixed writing surface is at y = 0.777 m.
## All dimensions are in local desk space, with the seated pupil on +Z.
const Builder := preload("res://scripts/campus_mesh.gd")
const Sheets := preload("res://scripts/campus_paperwork.gd")
const DARK := "242827"
const GRAPHITE := "3e4540"
const CREAM := "d3d0b5"
const SILVER := "8d9895"
const LEAD := "49494a"
const PAPER := "ebe1c2"
const PLUM := "6d3233"
const BRASS := "b99050"
const CHROME := "b5b5a4"
const CLOTH := ["364540","5c4034","35445b","75453f","495260","6b6250"]
const COURSE := ["教育学原理","大学物理","大学英语","监考记录","色彩写生","现代文学"]
var g: Builder
var rng := RandomNumberGenerator.new()

func _init(builder: Builder) -> void:
	g = builder

func desk(id: int, row: int, side: int) -> void:
	rng.seed = 449 + id*41 + row*7 + side
	var slot := row*2+side
	var aisle := -1.0 if side==0 else 1.0
	var p:=Vector3(aisle*0.735,0.777,0.015)
	# No two rooms should have exactly the same abandoned work.
	if id==3:
		for i in 3:
			if slot==4 and i==1: continue
			_exam(Vector3((i-1)*0.827,0.777,0.0),i+slot*3,i==1 and slot==6)
		if slot==4:
			_phone(Vector3(0,0.777,0.03),-0.48)
	elif slot==(id*3)%7:
		_satchel(p+Vector3(0,0.0,-0.018),id)
		_workbook(Vector3(-0.07,0.777,0),id,-0.06)
		_pen(Vector3(-aisle*0.47,0.779,0.13),0.45,"536480")
	elif slot==(id*3+2)%7:
		_workbook(p*Vector3(0.75,1,1),id,rng.randf_range(-0.125,0.13))
		_pen(Vector3(aisle*0.195,0.779,0.1),0.3,PLUM)
		if id==2:
			_headphones(Vector3(-0.547,0.777,0.05))
		elif id==4:
			_watercolour(Vector3(-0.59,0.777,0.04))
		else:
			_phone(Vector3(-aisle*0.536,0.777,0.054),-0.44)
	elif id==2 and slot%3==0:
		_headphones(p)
	elif id==4 and slot%3==1:
		_watercolour(p)
	elif id==1 and slot%3==2:
		_meter(p)
	elif slot==6:
		_satchel(p,1+id)
	elif slot%3==1:
		_pen(Vector3(0.036,0.777,0.026),-0.53,DARK)
		_water_bottle(Vector3(-aisle*0.735,0.777,-0.181))
	if rng.randf() < 0.41:
		# Parallel compass scratches, gouged into a desk edge.
		var start := rng.randf_range(-0.94,0.72)
		for i in 5:
			g.block(Vector3(start+0.012*i,0.7775,0.213),Vector3(0.0019,0.001,0.062),"4d3424",g.WOOD,Vector3(0,-1.22 if i==4 else -0.17,0))

func _exam(p: Vector3,index: int,marked: bool) -> void:
	g.push(p,rng.randf_range(-0.06,0.08))
	g.block(Vector3(0,0.004,0),Vector3(0.411,0.008,0.283),PAPER,g.PAPER)
	Sheets.mount(g,Sheets.EXAM,Vector3(0,0.009,0),Vector2(0.411,0.283),Vector3(-PI/2,0,0))
	g.block(Vector3(-0.154,0.002,-0.222),Vector3(0.132,0.004,0.06),PAPER,g.PAPER)
	if index % 3 == 0:
		g.text(Vector3(-0.154,0.005,-0.22),"%02d" % (index+1),0.037,DARK,0,3,false,-PI/2)
	if marked:
		g.text(Vector3(0.027,0.01,0.01),"缺  考",0.065,"9d2819",0.13,2,false,-PI/2)
	g.pop()

func _workbook(p: Vector3, id: int, roll: float) -> void:
	g.push(p,roll)
	g.block(Vector3(0,0.01,0),Vector3(0.432,0.018,0.293),CLOTH[id],g.CLOTH)
	for s in [-1,1]:
		g.push(Vector3(s*0.105,0.027,0.001),0,0,-0.054*s)
		g.block(Vector3.ZERO,Vector3(0.204,0.022,0.28),PAPER,g.PAPER)
		g.block(Vector3(0,0.012,-0.083),Vector3(0.162,0.001,0.0017),PLUM)
		for j in 11:
			var width:=rng.randf_range(0.078,0.165)
			g.block(Vector3(0.5*width-0.083,0.012,-0.057+0.017*j),Vector3(width,0.0013,0.0021),"58605c")
		if s < 0:
			g.text(Vector3(0,0.013,-0.107),COURSE[id],0.023,LEAD,0,2,false,-PI/2)
		else:
			g.block(Vector3(0.05,0.014,-0.088),Vector3(0.058,0.004,0.033),"cbb870",g.PAPER,Vector3(0,0.221,0))
		g.pop()
	g.pop()

func _pen(p: Vector3,yaw: float,tint: String) -> void:
	g.push(p,yaw)
	g.rod(Vector3(-0.062,0.006,0),Vector3(0.068,0.006,0),0.0054,tint,g.PAINT)
	g.rod(Vector3(0.015,0.006,0),Vector3(0.025,0.006,0),0.0058,CHROME)
	g.block(Vector3(0.046,0.012,0.001),Vector3(0.048,0.002,0.003),CHROME,g.METAL)
	g.pop()

func _water_bottle(p: Vector3) -> void:
	g.push(p)
	g.rod(Vector3.ZERO,Vector3(0,0.178,0),0.034,"819695",g.PAINT)
	g.oval(Vector3(0,0.171,0),Vector3(0.068,0.061,0.068),"819695")
	g.rod(Vector3(0,0.195,0),Vector3(0,0.219,0),0.017,"d8dac9",g.PAINT)
	g.rod(Vector3(0,0.042,0),Vector3(0,0.107,0),0.035,"933629",g.PAPER)
	g.rod(Vector3(0,0.067,0),Vector3(0,0.082,0),0.0355,PAPER,g.PAPER)
	g.pop()

func _phone(p: Vector3,yaw: float) -> void:
	g.push(p,yaw)
	g.block(Vector3(0,0.006,0),Vector3(0.078,0.012,0.156),"736852",g.METAL)
	g.block(Vector3(0,0.013,0),Vector3(0.076,0.003,0.154),"101418")
	g.block(Vector3(0,0.015,0),Vector3(0.069,0.001,0.132),"152128",g.GLOW)
	g.text(Vector3(0,0.016,-0.024),"23:47",0.015,"6e9989",0,6,true,-PI/2)
	g.block(Vector3(0,0.016,-0.071),Vector3(0.019,0.002,0.002),SILVER,g.METAL)
	g.pop()

func _satchel(p: Vector3,id: int) -> void:
	g.push(p,rng.randf_range(-0.72,0.2))
	var cloth: String = CLOTH[id%CLOTH.size()]
	g.oval(Vector3(0,0.21,-0.023),Vector3(0.339,0.429,0.217),cloth,g.CLOTH)
	g.block(Vector3(0,0.16,-0.015),Vector3(0.309,0.313,0.172),cloth,g.CLOTH)
	g.block(Vector3(0,0.047,-0.015),Vector3(0.315,0.089,0.183),"463429",g.CLOTH)
	g.oval(Vector3(0,0.142,0.064),Vector3(0.317,0.24,0.151),LEAD,g.CLOTH)
	g.block(Vector3(0,0.131,0.101),Vector3(0.27,0.162,0.075),cloth,g.CLOTH)
	g.block(Vector3(0,0.199,0.142),Vector3(0.261,0.009,0.008),DARK,g.METAL)
	g.block(Vector3(0.106,0.181,0.149),Vector3(0.008,0.035,0.006),BRASS,g.METAL)
	g.block(Vector3(0,0.287,0.091),Vector3(0.068,0.052,0.007),"a9845b",g.CLOTH)
	g.block(Vector3(0,0.289,0.095),Vector3(0.044,0.006,0.001),DARK)
	for s in [-1.0,1.0]:
		g.block(Vector3(0.091*s,0.257,-0.13),Vector3(0.057,0.252,0.028),DARK,g.CLOTH,Vector3(0.336,0,-s*0.111))
		g.block(Vector3(0.097*s,0.093,-0.125),Vector3(0.04,0.157,0.022),LEAD,g.CLOTH,Vector3(-0.454,0,0.218*s))
		g.block(Vector3(0.053*s,0.411,-0.043),Vector3(0.024,0.067,0.023),DARK,g.CLOTH,Vector3(0,0,s*0.268))
	g.block(Vector3(0,0.439,-0.043),Vector3(0.095,0.019,0.022),DARK,g.CLOTH)
	g.pop()

func _headphones(p: Vector3) -> void:
	g.push(p,rng.randf_range(-0.4,0.5))
	for j in 13:
		var a:=(-0.135+(j+0.5)/13.0*1.27)*PI
		g.block(Vector3(cos(a)*0.114,0.044,-sin(a)*0.097),Vector3(0.014,0.027,0.036),DARK,g.CLOTH,Vector3(0,a,0))
	for s in [-1.0,1.0]:
		g.oval(Vector3(s*0.089,0.043,0.061),Vector3(0.078,0.09,0.118),DARK,g.CLOTH)
		g.rod(Vector3(s*0.084,0.043,0.061),Vector3(s*0.128,0.043,0.061),0.041,"9a9286")
	g.pop()

func _watercolour(p: Vector3) -> void:
	g.push(p,0.11)
	g.block(Vector3(0,0.012,0),Vector3(0.249,0.024,0.144),CREAM,g.PAINT)
	for j in 8:
		g.rod(Vector3(j%4*0.055-0.083,0.024,(j/4-0.5)*0.061),Vector3(j%4*0.055-0.083,0.027,(j/4-0.5)*0.061),0.022,[PLUM,DARK,BRASS,"307248","5458af","7a2548","2f486a","814033"][j],g.PAINT)
	g.pop()

func _meter(p: Vector3) -> void:
	g.push(p,rng.randf_range(-0.15,0.33))
	g.block(Vector3(0,0.027,0),Vector3(0.184,0.054,0.241),GRAPHITE,g.PAINT)
	g.block(Vector3(0,0.056,-0.049),Vector3(0.163,0.006,0.101),PAPER,g.PAPER)
	g.block(Vector3(0,0.06,-0.043),Vector3(0.003,0.002,0.074),PLUM,g.METAL,Vector3(0,-0.48,0))
	g.rod(Vector3(0,0.051,0.058),Vector3(0,0.076,0.058),0.041,DARK)
	g.pop()
