shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float clock = 0.0;
varying vec3 world;

float hash(vec2 p){
	vec3 s = fract(vec3(p.xyx)*vec3(0.231,0.149,0.172));
	s += dot(s,s.yzx + 17.21);
	return fract(s.x*(s.z+s.y));
}

vec2 ripple(vec2 p) {
	vec2 id = floor(p);
	float seed = hash(id);
	float age = fract(clock*(0.7+seed*0.26) + seed*14.0);
	vec2 delta = fract(p)-0.5-vec2(hash(id+2.0)-0.5,seed-0.5)*0.39;
	float r = length(delta);
	float d = r - age*0.39;
	float envelope = smoothstep(0.0,0.19,age)*(1.0-smoothstep(0.32,1.0,age)) * (1.0-smoothstep(0.0,0.16,abs(d)));
	return delta * sin(d*94.0) * envelope;
}

void vertex() {
	world = (MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;
}

void fragment() {
	vec2 p = world.xz;
	vec2 swell = ripple(p*1.42) + ripple((p+vec2(1.3,0.4))*1.84);
	float noise = texture(speckle,p*vec2(0.23,0.44)+clock*0.014).r;
	vec3 n = normalize(vec3(swell.x*0.37,1.0,swell.y*0.37+0.074*(noise-0.5)));
	vec3 view_ray = (INV_VIEW_MATRIX*vec4(VIEW,0.0)).xyz;
	vec3 ray = reflect(-view_ray,n);
	float transom = clamp(ray.y*1.9,0.0,1.0);
	float windows = smoothstep(0.23,0.46,abs(fract((p.y+ray.z*5.0)*0.49)-0.5));
	float leaves = texture(speckle,p*vec2(0.24,0.13)+ray.xz*0.38).r;
	vec3 glass = mix(vec3(0.008,0.012,0.013),vec3(0.034,0.067,0.085),transom*(1.0-windows));
	ALBEDO = vec3(0.016,0.034,0.028);
	EMISSION = glass * (0.32+smoothstep(0.43,0.68,leaves)*0.74);
	if (OUTPUT_IS_SRGB) EMISSION = pow(EMISSION,vec3(0.53));
	NORMAL = (VIEW_MATRIX*vec4(n,0.0)).xyz;
	METALLIC = 0.44;
	ROUGHNESS = 0.14;
}
