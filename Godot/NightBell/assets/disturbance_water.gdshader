shader_type spatial;
render_mode cull_disabled, unshaded, blend_mix, depth_draw_never;
uniform sampler2D floor_image : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float age = 0.0;
uniform float strength = 1.0;
uniform float phase = 0.0;
varying vec2 world;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX,1.0)).xz;
}

void fragment() {
	// Each splash unwinds. The capillary waves contract before a droplet rises.
	vec2 p = (UV - 0.5) * 2.0;
	p.y *= 0.94;
	float broad = texture(speckle,world*0.42).r;
	float n = texture(speckle,world*2.1).r;
	float fleck = texture(speckle,world*6.58).r;
	float r = length(p);
	float d = r + (broad - 0.5)*0.41 + (n - 0.5)*0.23 + (fleck - 0.5)*0.10;
	float fade = (1.0-smoothstep(2.5,4.25,age))*smoothstep(0.0,0.26,age);
	float radius = (0.78+0.042*sin(phase*14.0))*(1.0-0.76*smoothstep(1.72,4.36,age));
	float pool = (1.0-smoothstep(radius-0.018,radius+0.013,d))*(1.0-smoothstep(0.86,0.97,r));
	float edge = (1.0-smoothstep(0.0,0.017,abs(radius-d))) * (1.0-smoothstep(0.69,0.94,r));
	float front = r + 0.021*n + 0.069*broad + age*(1.14+0.13*sin(phase*13.2));
	float waves = front*(25.0+3.2*sin(phase*6.7));
	float swell = (front-1.26)*3.25;
	float echo = (front-2.06)*3.29;
	float band = exp(-swell*swell) + 0.45*exp(-echo*echo);
	float mask = band * (1.0-smoothstep(0.6,0.78,r)) * smoothstep(0.0,0.04,r);
	// Small incidental ripples break the otherwise concentric reflections.
	float b = length(p + vec2(0.38,-0.31));
	float small = sin(b*42.0+age*28.0)*exp(-b*4.8);
	float ripple = (sin(waves)+small) * mask;
	vec2 shift = normalize(p + 0.0001)*ripple*0.004;
	vec3 refraction = textureLod(floor_image, SCREEN_UV + shift, 0.0).rgb;
	vec3 wet = refraction * mix(vec3(0.27,0.34,0.35),vec3(0.52,0.65,0.73),n);
	// Specular crest and the recessed black trough on its far side.
	float reflection = abs(dot(normalize(p+0.001),vec2(cos(phase),sin(phase))));
	float silver = pow(clamp(ripple,0.0,1.0),5.0) * (0.06+0.48*pow(reflection,3.1)) * smoothstep(0.21,0.52,n);
	float glints = clamp(edge*(fleck*0.5+0.28),0.0,1.0);
	vec3 tint = vec3(0.14,0.21,0.22);
	ALBEDO = wet*(1.0 - max(-ripple,0.0)*0.87) + tint *
		(silver*(n*0.74+0.48)+glints*0.26+0.042*pow(n,2.0))*strength;
	ALPHA = clamp(fade*(0.92*pool+0.42*glints),0.0,1.0);
}
