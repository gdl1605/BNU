shader_type canvas_item;
render_mode unshaded;

uniform sampler2D old_frame : hint_screen_texture, repeat_disable, filter_linear;
uniform float pressure : hint_range(0.0, 1.0) = 0.0;
uniform float fault : hint_range(0.0, 1.0) = 0.0;
uniform float lightness : hint_range(0.0, 1.0) = 0.5;
uniform float in_locker : hint_range(0.0, 1.0) = 0.0;
uniform float end_fade : hint_range(0.0, 1.0) = 0.0;
uniform float title : hint_range(0.0, 1.0) = 0.0;
uniform float clock = 0.0;

float grain(vec2 co){
	return fract(52.982 * fract(0.06711056 * co.x + 0.00583715 * co.y));
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec2 p = uv * 2.0 - vec2(1.0);
	float noise = grain(FRAGCOORD.xy + floor(clock * 19.0) * vec2(79.0, 93.0));
	float line = floor(uv.y * 173.0);
	float slip = grain(vec2(line * 218.0, floor(clock * 14.0) * 17.0));
	float w = pow(slip, 18.0) * fault;
	uv.x += 0.021 * w * sin(line + clock * 41.0);
	vec3 col = texture(old_frame, uv).rgb;
	if (pressure > 0.12 || fault > 0.01) {
		vec2 ca = (pressure * 0.0015 + fault * 0.003) * p;
		col.r = texture(old_frame, uv + ca).r;
		col.b = texture(old_frame, uv - ca).b;
	}
	col = pow(max(col, vec3(0.0001)), vec3(1.05 - 0.45 * (lightness - 0.5)));
	float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
	col = mix(col, vec3(lum), 0.08 + pressure * 0.36);
	col.rgb *= vec3(0.997, 1.01, 1.012);
	float edge = smoothstep(0.29, 1.88, dot(p, p));
	col *= 1.0 - edge * (0.43 + pressure * 0.32 + title * 0.12);
	float beat = pow(max(0.0, sin(clock * 8.7)), 8.0);
	col.r += pressure * pressure * edge * (0.14 + beat * 0.055);
	col = mix(col, vec3(0.03,0.055,0.056), 0.13 * (1.0 - smoothstep(0.03, 0.4, lum)));
	col *= 1.0 - title * 0.83 * (1.0 - smoothstep(0.09, 0.69, uv.x));
	col += (noise - 0.5) * (0.026 + 0.018 * title + 0.042 * pressure + 0.24 * w);
	if (in_locker > 0.0) {
		float dy = uv.y - 0.5;
		float slat = fract((dy + 0.027) * 12.0);
		float hole = smoothstep(0.05, 0.12, slat) * (1.0-smoothstep(0.47,0.53,slat));
		hole *= (1.0-smoothstep(0.128,0.146,abs(dy))) * (1.0-smoothstep(0.29,0.34,abs(uv.x-0.5)));
		vec3 metal = vec3(0.009, 0.023, 0.026) * (0.5 + slat * 0.75 + noise * 0.5);
		col = mix(col, metal, (1.0 - hole) * in_locker);
	}
	COLOR = vec4(col * (1.0 - end_fade), 1.0);
}
