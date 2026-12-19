shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
// Both sides of a sliding board use the same metre-scale eraser streaks.
uniform sampler2D writing : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float course;

void fragment() {
	vec2 uv = UV;
	vec2 q = uv * vec2(2.7,1.0)+vec2(course*0.425,course*1.78);
	float patch = texture(speckle,q*0.55).r;
	float film = texture(speckle,q*vec2(1.3,3.1)).r;
	float grains = texture(speckle,q*vec2(22.0,23.0)).r;
	// Arc-shaped lines where the eraser was dragged across the board.
	vec2 brush = vec2(q.x, q.y+0.07*sin(7.1*q.x+patch)+0.021*q.x);
	float dust = texture(speckle,brush*vec2(0.63,21.0)).r;
	float strokes = smoothstep(0.42,0.81,0.53*dust+film*0.47);
	float fog = smoothstep(0.31,0.79,0.76*patch+0.24*grains);
	float edge = min(min(uv.y,(1.0-uv.y)),min(uv.x,1.0-uv.x));
	vec3 slate = vec3(0.017,0.049,0.036) * (0.59+0.61*patch);
	slate += vec3(0.096,0.107,0.098) * (0.13*fog+0.27*strokes+0.042*grains);
	slate *= 0.66+0.34*smoothstep(0.0,0.035,edge);
	vec3 chalk = texture(writing,uv+vec2(0.00052,0.0013)*(grains-0.5)).rgb;
	float flake = (0.42+0.75*grains) * (0.88+0.12*film);
	ALBEDO = slate+chalk*flake*1.21;
	ROUGHNESS = 0.77+0.22*film;
	SPECULAR = 0.26;
}
