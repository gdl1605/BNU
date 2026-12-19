extends Node3D
## Adapted from campus/v2/bell.glb. The baked mesh is local to this project.
## The patina is sampled in model space so the clockwork can tilt without swimming.

const F := preload("res://scripts/forms.gd")
const METAL := preload("res://assets/muduo.res")
const PATINA := """
shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform vec3 copper : source_color;
uniform float polish;
varying vec3 coord;
varying vec3 slope;
void vertex() {
	coord = VERTEX;
	slope = NORMAL;
}
float hash(vec3 p) {
	p = fract(p * vec3(0.103,0.113,0.137));
	p += dot(p,p.yxz+19.19);
	return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p) {
	vec3 f=fract(p), i=floor(p);
	f=f*f*(3.-2.*f);
	return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),
		mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),
		mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),
		mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
void fragment() {
	float pit = noise3(coord * 136.0);
	float scale = noise3(coord*13.0) * 0.42 + noise3(coord*36.0)*0.2 +
		noise3(coord*vec3(79.,5.,79.))*0.27 + pit*0.11;
	float stain = smoothstep(0.51,0.72,scale - polish*0.10);
	vec3 old = mix(copper, vec3(0.034,0.095,0.078),stain*0.86);
	ALBEDO = old * (0.71 + 0.44*pit + 0.30*max(slope.y,0.0));
	METALLIC = mix(0.69+polish*0.11,0.32,stain);
	ROUGHNESS = 0.44 + 0.15*stain + 0.07*pit - polish*0.18;
	SPECULAR = 0.58;
}
"""

var sculpture: MeshInstance3D
var amber: SpotLight3D
var rim: SpotLight3D
var brass := F.surface(Color("a48050"), 0.32, 0.74)
var stone := F.surface(Color("384849"), 0.51, 0.19)
var slate := F.surface(Color("1a262b"), 0.42, 0.23)
var glass := F.surface(Color("f7b065"), 0.24, 0.1, 2.5)
var _time := 0.0
var _disturbance := 0.0

func build() -> void:
	name = "Muduo"
	position = Vector3(0,0,4.45)
	for tier in [
		[0.05, 0.10, 2.24, 1.49, slate],
		[0.119, 0.038, 2.18, 1.41, stone],
		[0.172, 0.068, 2.08, 1.31, slate],
		[0.208, 0.009, 2.12, 1.34, brass],
		[0.237, 0.049, 2.16, 1.40, stone]
	]:
		var base := F.block(self, Vector3(0,tier[0],0), Vector3(tier[2],tier[1],tier[3]), tier[4])
		base.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	var typeface := preload("res://scripts/typefaces.gd").PRINT
	for side in [-1.0, 1.0]:
		F.block(self,Vector3(side*0.67,0.282,0),Vector3(0.17,0.07,0.36),brass)
		var pedestal := F.pivot(self,Vector3(0,0.153,side*0.74),"BrassPlaque")
		pedestal.rotation = Vector3(-0.56,PI if side<0 else 0.0,0)
		F.block(pedestal,Vector3.ZERO,Vector3(0.79,0.206,0.045),brass)
		F.block(pedestal,Vector3(0,0,0.024),Vector3(0.767,0.185,0.005),slate)
		F.tag(pedestal,Vector3(0,0.001,0.028),"木 鐸 金 聲",Color("b99464"),0.079,typeface)
		for x in [-0.86,0.86]:
			var well := F.pivot(self,Vector3(x,0.267,side*0.53),"RecessedLight")
			F.rod(well,Vector3.ZERO,Vector3(0,0.023,0),0.083,slate)
			F.rod(well,Vector3(0,0.023,0),Vector3(0,0.025,0),0.061,glass)
			for j in [-1,0,1]:
				F.block(well, Vector3(0.031*j,0.027,0),Vector3(0.005,0.005,0.125),brass)
	sculpture = MeshInstance3D.new()
	sculpture.mesh = METAL
	sculpture.name = "木铎"
	sculpture.position.y = 0.26
	sculpture.rotation.y = -PI * 0.5
	add_child(sculpture)
	var shader := Shader.new()
	shader.code = PATINA
	for i in METAL.get_surface_count():
		var mat := ShaderMaterial.new()
		mat.shader = shader
		mat.set_shader_parameter("copper",[Color("996641"),Color("ddaa64"),Color("ad865a")][i])
		mat.set_shader_parameter("polish",[0.12,0.86,0.42][i])
		sculpture.set_surface_override_material(i,mat)
	amber = _spot(Vector3(-0.93,0.45,1.08), Vector3(0,1.59,0), Color("ffc37e"),5.0,38.0)
	rim = _spot(Vector3(0.98,3.25,-0.84),Vector3(0,1.45,0), Color("a4e2ff"),4.0,39.0)
	light(0.0, "quiet", true, false)

func _spot(from: Vector3, to: Vector3, tint: Color, reach: float, angle: float) -> SpotLight3D:
	var light_src := SpotLight3D.new()
	light_src.position = from
	light_src.light_color = tint
	light_src.spot_range = reach
	light_src.spot_angle = angle
	light_src.spot_angle_attenuation = 0.7
	light_src.spot_attenuation = 1.22
	light_src.light_cull_mask = 1
	add_child(light_src)
	light_src.look_at(to_global(to),Vector3.UP)
	return light_src

func light(dt: float, phase: String, menu: bool, flashes: bool) -> void:
	_time += dt
	var alert := phase == "warning" or phase == "hunt"
	_disturbance = move_toward(_disturbance, 1.0 if alert else 0.0, dt*1.6)
	var surge := _disturbance * (0.7 + 0.3*sin(_time*6.1) if flashes else 0.6)
	sculpture.rotation.y = -PI * 0.5 + 0.012*_disturbance*sin(_time*9.1)
	amber.light_color = Color("ffbb74").lerp(Color("ed391e"),surge)
	amber.light_energy = (5.9 if menu else 3.8) * (1.0 - 0.46*surge)
	rim.light_energy = (7.5 if menu else 4.6) * (1.0 - 0.89*surge)
