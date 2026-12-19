shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque;

uniform int mode = 0;
uniform float clock = 0.0;
uniform float disturbance = 0.0;
uniform float phase = 0.0;

float grid(vec2 p, vec2 divisions) {
	vec2 index = p * divisions;
	vec2 d = abs(fract(index + 0.5) - 0.5);
	vec2 width = clamp(fwidth(index),vec2(0.02),vec2(0.18));
	vec2 line = vec2(1.0) - smoothstep(vec2(0.0),width,d);
	return max(line.x,line.y);
}

void fragment() {
	vec2 p = UV - vec2(0.5);
	vec3 color;
	if (mode == 0) {
		// Phosphor trace on the laboratory's old cathode-ray instrument.
		float sweep = fract(clock * 0.86);
		float tail = exp(-3.3 * fract(sweep - UV.x));
		float t = UV.x * 13.2 + clock * 2.6;
		float surge = pow(max(0.0,cos(t * 1.6 + 1.5)), 18.0);
		float jitter = sin(t * 9.4 + clock * 7.0) * sin(t * 15.7);
		float value = (0.19 + disturbance * 0.086) * sin(t);
		value += 0.126 * surge + disturbance * jitter * 0.143;
		float d = abs(p.y - value);
		float line = 1.0 - smoothstep(0.005,max(0.017, fwidth(d)),d);
		vec3 ink = mix(vec3(0.097,1.0,0.34),vec3(1.0,0.36,0.07),disturbance);
		color = vec3(0.004,0.018,0.012) + ink * (grid(UV,vec2(9.0,7.0)) * 0.071 + line * (0.62+tail) + exp(-d*27.0)*0.33);
		color *= 1.0 - 0.36*dot(p,p);
	} else if (mode == 1) {
		// Two rows of LEDs on the radio station's peak meter.
		vec2 u = UV * vec2(28.0,2.0);
		float row = floor(u.y);
		float drive = sin(clock * 6.2 + row) * 0.14 + cos(clock * 8.5 + row*2.1) * 0.06;
		float signal = (0.21 + drive) + disturbance * 0.65;
		float live = step(UV.x,signal);
		float lit = step(0.17,fract(u.x))*step(0.24,fract(u.y))*step(fract(u.y),0.78);
		vec3 lamp = UV.x > 0.79 ? vec3(1.0,0.064,0.014) : (UV.x > 0.55 ? vec3(1.0,0.49,0.03) : vec3(0.03,0.67,0.24));
		color = vec3(0.001,0.006,0.007) + lit * lamp * (0.032+live*0.94);
	} else {
		// Moving perforations under the fixed metal retaining spindle.
		float a = atan(p.y,p.x) + phase + clock;
		float r = length(p);
		float angle = mod(a + 1.047198,2.094395) - 1.047198;
		vec2 q = vec2(cos(angle),sin(angle))*r - vec2(0.307,0.0);
		float hole = 1.0 - smoothstep(0.106,0.127,length(q));
		float shade = 0.18 + 0.071 * sin(atan(p.y,p.x)*2.0+phase) + sin(r*288.0) * 0.014;
		color = mix(vec3(1.0,0.92,0.79)*shade,vec3(0.008,0.006,0.004),hole);
		if (r > 0.494 || r < 0.116) discard;
	}
	ALBEDO = OUTPUT_IS_SRGB ? pow(max(color,vec3(0.0)),vec3(0.54)) : color;
}
