shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float written = 0.0;
uniform float intensity = 0.0;
uniform float rinsing = 0.0;
uniform bool chalk = false;
uniform float red_start = 1.1;
varying vec3 world;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz;
}
void fragment() {
	vec2 grain_uv = vec2(world.x+world.z,world.y);
	float grain = texture(speckle,grain_uv*5.11).r;
	float fleck = texture(speckle,grain_uv*16.74).r;
	float streak = texture(speckle,grain_uv*vec2(12.5,0.31)).r;
	float t = 1.0-smoothstep(written-0.013,written+0.009,UV.x);
	float y = abs(UV.y*2.0-1.0);
	float edge = y + 0.44*(grain-0.5) + 0.21*(fleck-0.5);
	float body = (1.0-smoothstep(0.48,0.94,edge))*t;
	float fringe = (1.0-smoothstep(0.055,0.21,abs(edge-0.71)))*t;
	float wash = 1.0 - smoothstep(streak*0.44,1.0,rinsing);
	float density = clamp((grain+fleck*0.41)*1.3,0.0,1.0);
	ROUGHNESS = 0.94;
	SPECULAR = 0.14;
	if (chalk) {
		// The last stroke has a rusty red pigment. Like the rest of the
		// board it receives the work light and the player's own flashlight.
		float red = step(red_start,UV.x);
		ALBEDO = mix(vec3(0.62,0.52,0.31),vec3(0.54,0.043,0.018),red)*density;
		EMISSION = ALBEDO * (0.12 + red*0.055);
		ALPHA = body*density*intensity*wash;
	} else {
		ALBEDO = vec3(0.001,0.002,0.003);
		EMISSION = vec3(0.0018,0.0042,0.0049) + vec3(0.14,0.24,0.25)*fringe*fleck;
		ALPHA = clamp((0.91*body+0.42*fringe)*intensity*wash,0.0,0.98);
	}
}
