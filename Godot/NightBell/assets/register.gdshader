shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D writing : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float variation;

void fragment() {
	vec2 pos = UV + vec2(variation*0.191, variation*0.24);
	float surface = texture(speckle,pos*1.6).r;
	float threads = texture(speckle,pos*vec2(2.1,14.0)).r;
	float dust = texture(speckle,pos*18.2).r;
	float foxing = texture(speckle,pos*0.195+vec2(0.06,0.02)).r;
	float edge = min(min(UV.y,1.0-UV.y),min(UV.x,1.0-UV.x));
	float stain = 1.0-smoothstep(0.017,0.19,edge+0.11*(surface-0.5)+0.039*(dust-0.5));
	float dot_stain = smoothstep(0.69,0.81,surface*0.3+dust*0.5+foxing*0.2);
	vec3 pigment = texture(writing,UV+vec2(0.00068,0.00091)*(dust-0.5)).rgb;
	pigment *= 0.68+surface*0.11+threads*0.09+dust*0.16+foxing*0.13;
	pigment *= 1.0-stain*vec3(0.19,0.28,0.38)-dot_stain*vec3(0.06,0.13,0.24);
	ALBEDO = pigment;
	ROUGHNESS = 0.91 + 0.06*dust;
	SPECULAR = 0.12;
}
