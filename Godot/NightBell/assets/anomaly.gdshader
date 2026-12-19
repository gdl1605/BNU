shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, fog_disabled;

// A moving pressure front. Refraction is clipped by depth testing in the world.
uniform sampler2D room : hint_screen_texture, repeat_disable, filter_linear;
uniform float clock;
uniform float gain;
uniform vec3 tint : source_color;
uniform bool on_floor = false;

float hash(vec2 p) {
	vec3 p3 = fract(p.xyx * vec3(0.1031,0.1030,0.0973));
	p3 += dot(p3, p3.yzx+33.33);
	return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f*f*(3.0-2.0*f);
	return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
		mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)),f.x),f.y);
}
void vertex() {
	if (!on_floor) {
		MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0],INV_VIEW_MATRIX[1],
			INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	}
}
void fragment() {
	vec2 p = UV*2.0-1.0;
	vec2 drift = vec2(clock * 0.23,clock * 0.58);
	float n = noise(p*4.0+drift)*0.58 + noise(p*13.0-drift)*0.28 + noise(p*29.0+drift*1.7)*0.14;
	float d = length(p);
	if (on_floor) {
		float rim = d + 0.32*(n-0.47);
		float pulse = fract(rim*2.3-clock*1.05);
		float ring = smoothstep(0.931,0.995,pulse) * smoothstep(0.15,0.38,d);
		float wet = smoothstep(0.56,0.62,n);
		ALBEDO = vec3(0.0015,0.004,0.005) + tint*(ring*0.8+wet*0.12);
		ALPHA = (1.0-smoothstep(0.39,0.84,rim))*gain*(0.84+ring*0.14);
	} else {
		float density = (1.0-smoothstep(0.23,0.91,d+n*0.12))*gain;
		float wisps = noise(p*vec2(5.,25.)+drift*3.0);
		vec2 shift = vec2(n-0.46, wisps-0.5)*0.056*density;
		vec3 scene = texture(room,SCREEN_UV+shift).rgb;
		float trail = smoothstep(0.63,0.88,n)*wisps;
		ALBEDO = scene*(0.22 + 0.52*(1.0-n)) + tint*trail*0.20;
		ALPHA = density * (0.5+0.5*n);
	}
}
