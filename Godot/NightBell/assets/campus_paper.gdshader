shader_type spatial;
render_mode cull_disabled;
uniform float clock = 0.0;
uniform float wind = 0.0;

void vertex() {
	float phase = MODEL_MATRIX[3].x * 3.0 + MODEL_MATRIX[3].z;
	float kink = UV.x * UV.x * (UV.y-0.5);
	float torsion = 0.5 * sin(phase + clock * 4.3 + UV.x * 6.1) + (UV.y - 0.5);
	VERTEX.y += 0.012 * abs(kink) + 0.031 * wind * torsion;
}

void fragment() {
	vec2 p = UV;
	float lines = step(0.83,fract(p.y * 21.0)) * step(0.167,p.y) * step(p.y,0.913);
	lines += step(0.077,p.y) * step(p.y,0.13);
	lines *= step(abs(p.x-0.5),0.387);
	float mark = step(length(p - vec2(0.725,0.806)),0.069);
	vec3 paper = vec3(0.55,0.478,0.353) * (1.0-0.57*lines);
	ALBEDO = mix(paper,vec3(0.29,0.026,0.016),mark);
	ROUGHNESS = 0.93;
}
