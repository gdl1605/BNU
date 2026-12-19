shader_type spatial;
render_mode cull_disabled, blend_mix, depth_draw_never, unshaded;

uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform bool exterior = false;
uniform bool fractured = false;
uniform float clock = 0.0;
uniform float flash = 0.0;
varying vec3 world;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float hash(vec2 p) {
	vec3 r = fract(vec3(p.xyx)*vec3(0.1354,0.1232,0.1011));
	r += dot(r,r.yzx+19.18);
	return fract((r.x+r.y)*r.z);
}

// Slow, independent trails of water. Each column has a different length,
// rate and start offset, each bead a different radius.
vec2 trail(vec2 p,float t) {
	float col = floor(p.x);
	float rnd = hash(vec2(col,17.0));
	p.y += rnd * 5.0 + (0.11 + 0.72*rnd*rnd)*t;
	vec2 cell = floor(p);
	vec2 q = fract(p)-0.5;
	float k = hash(cell);
	float r = 0.02+0.085*k;
	q.x -= (hash(cell+3.0)-0.5)*0.54;
	q.x += sin(p.y*3.5 + t*(0.11+0.12*rnd))*0.05;
	q.x += 0.014*sin(p.y*22.0+t*0.23);
	q.y += 0.11*(k-0.5);
	float len = length(vec2(q.x,q.y*2.5));
	float bead = smoothstep(0.27,0.85,k)*(1.0-smoothstep(r*0.55,r*1.4,len));
	float path = (1.0-smoothstep(0.015,r*0.95,abs(q.x)))*smoothstep(-0.01,0.043,q.y);
	path *= 1.0-smoothstep(0.0,0.39,q.y);
	float highlight = 1.0-smoothstep(0.0,r*0.65,length(vec2(q.x+r*0.34,q.y*2.3-r*0.34)));
	return vec2(bead+path*0.31,highlight*bead);
}

vec3 neighborhood(vec2 ray,vec2 p,float stain) {
	vec2 scene = p + vec2(stain*0.11,stain*0.021) - ray*8.62;
	scene.y += 8.0;
	float cloud = texture(speckle,scene * vec2(0.013,0.041)).r;
	float structure = hash(vec2(floor((scene.x+7.0)/24.0),12.0));
	float roof = floor(2.83+structure*1.53)*3.44 + 1.6;
	float silhouette = 1.0 - smoothstep(roof-0.11,roof+0.15,scene.y);
	vec2 block = (scene-vec2(0.0,1.37))/vec2(2.28,3.44);
	vec2 q = abs(fract(block)-0.5);
	float panel = (1.0-smoothstep(0.29,0.355,q.x))*(1.0-smoothstep(0.28,0.3,q.y));
	float lattice = smoothstep(0.004,0.042,q.x)*smoothstep(0.004,0.037,abs(q.y-0.142));
	float lit = pow(hash(floor(block)+17.0),18.0);
	float bars = (1.0-smoothstep(0.443,0.481,q.y))*(1.0-smoothstep(0.436,0.496,q.x));
	vec3 night = mix(vec3(0.034,0.102,0.145),vec3(0.008,0.019,0.031),cloud);
	night += vec3(0.26,0.4,0.63)*flash;
	vec3 masonry = vec3(0.011,0.021,0.029) * (bars*0.33+0.67);
	masonry += vec3(0.013,0.035,0.048)*panel*lattice;
	masonry += vec3(0.32,0.186,0.068)*panel*lattice*lit;
	masonry += vec3(0.045,0.066,0.081)*flash;
	// A dark plane of tree crowns between the nearest classroom and the next wing.
	float canopy = texture(speckle,scene*0.037).r + texture(speckle,scene*0.236).r*0.2;
	float crown = smoothstep(0.63,0.765,canopy-(scene.y-8.1)*0.066);
	return mix(mix(night,masonry,silhouette),vec3(0.004,0.011,0.014),crown);
}

void fragment() {
	vec2 p = vec2(world.x+world.z, world.y);
	float mist = texture(speckle,p*vec2(0.126,0.079)).r;
	float trails = texture(speckle,p*vec2(2.58,0.174)+vec2(mist*0.22,clock*0.005)).r;
	float grit = texture(speckle,p*4.7).r;
	float smears = smoothstep(0.41,0.86,0.53*mist+0.28*trails+0.19*grit);
	float edge = smoothstep(0.335,0.49,max(abs(UV.x-0.5),abs(UV.y-0.5)));
	float grazing = 1.0 - abs(dot(VIEW,NORMAL));
	vec2 a = trail(p*vec2(12.2,3.27),clock);
	vec2 b = trail((p+1.79)*vec2(28.6,7.76),clock*0.64);
	vec2 rain = a*0.82 + b*0.49;
	float stain = smears*0.64 + 0.24*trails + rain.x;
	vec3 tone = mix(vec3(0.012,0.029,0.036),vec3(0.099,0.147,0.158),stain);
	float opacity = min(0.81,0.046+smears*0.135+grazing*grazing*0.57+edge*0.133+rain.x*0.68);
	if (exterior) {
		vec3 v = normalize((INV_VIEW_MATRIX*vec4(VIEW,0.0)).xyz);
		vec2 ray = v.zy/max(0.26,abs(v.x));
		vec3 building = neighborhood(ray,p,stain);
		tone = mix(building,tone,smears*0.33+edge*0.087+rain.x*0.47);
		opacity = 0.975;
	}
	tone += vec3(0.117,0.22,0.28)*rain.y;
	if (fractured) {
		vec2 cut = p - vec2(2.927,1.855);
		float r = length(cut);
		float angle = atan(cut.y,cut.x);
		float direction = floor((angle+3.1416)*1.59155);
		float seed = hash(vec2(direction,102.3));
		float sector = (direction + 0.13 + seed*0.67)*0.6283185-3.14159;
		float shear = sin((r+seed)*56.0)*0.004+sin((r+seed)*127.0)*0.0015;
		float bend = (mist-0.5)*0.03+(grit-0.5)*0.003+shear;
		float cut_width = abs(r*sin(angle-sector)+bend);
		float lines = 1.0-smoothstep(0.0006,0.0027+fwidth(cut_width),cut_width);
		float ridge = abs(r*cos(angle-sector) - (0.043+seed*0.229+shear));
		lines += (1.0-smoothstep(0.0006,0.0019+fwidth(ridge),ridge))*smoothstep(0.27,0.71,mist);
		lines *= (1.0-smoothstep(0.024,0.211+seed*0.58,r+0.027*grit));
		tone += vec3(0.18,0.27,0.33)*lines;
		opacity += 0.52*lines;
	}
	ALBEDO = OUTPUT_IS_SRGB ? pow(max(tone,vec3(0.0)),vec3(0.51)) : tone;
	ALPHA = clamp(opacity,0.0,1.0);
}
