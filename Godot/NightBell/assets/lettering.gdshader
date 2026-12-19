shader_type spatial;
render_mode blend_mix, depth_prepass_alpha, diffuse_burley;
uniform sampler2D print_mask : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D grain : filter_linear_mipmap, repeat_enable;
uniform float row = 0.0;
uniform float span = 1.0;
uniform float reflectance = 0.1;
uniform vec3 tint : source_color;
void fragment() {
	vec2 paper = vec2(0.5+(UV.x-0.5)*span, (UV.y+row)/14.0);
	float ink = texture(print_mask,paper).r;
	float rough = texture(grain,paper*vec2(7.0,16.0)).r;
	float damage = texture(grain,paper*vec2(17.0,60.0)).r;
	vec3 bronze = tint*(0.84+0.22*rough+0.06*damage);
	float opacity = 1.0-smoothstep(0.68,0.86,damage*0.6+rough*0.4)*0.55;
	ALBEDO = bronze;
	METALLIC = 0.20;
	ROUGHNESS = 0.48+0.15*rough;
	EMISSION = bronze*reflectance;
	ALPHA = ink*opacity;
}
