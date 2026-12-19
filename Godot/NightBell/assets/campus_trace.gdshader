shader_type spatial;
render_mode cull_disabled, unshaded, blend_mix, depth_draw_never;

uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float strength = 1.0;
uniform float variation = 0.0;

void fragment() {
	// A tide mark left in the fibres of the inventory card. Under the lamp
	// only the outer edge and a few of the capillary channels fluoresce.
	vec2 p = UV*2.0-1.0;
	p *= vec2(0.94,1.09);
	vec2 offset = vec2(variation*0.373,variation*0.18);
	float pulp = texture(speckle,UV*vec2(4.5,7.0)+offset).r;
	float bleed = texture(speckle,UV*0.54+offset).r;
	float wash = texture(speckle,UV*0.246-offset).r;
	float thread = texture(speckle,UV*vec2(3.3,0.5)+offset).r;
	float a = atan(p.y,p.x);
	float ripple = 0.048*sin(a*3.0+0.7) + 0.031*cos(a*5.0);
	float wicked = (thread-0.5)*0.054 + (pulp-0.5)*0.036;
	float r = length(p) + ripple + (bleed-0.5)*0.156 + (wash-0.5)*0.208 + wicked;
	float edge = 1.0-smoothstep(0.004,0.047,abs(r-0.628));
	float washline = 1.0-smoothstep(0.004,0.121,abs(r-0.619));
	float salt = (1.0-smoothstep(0.0,0.022,abs(r-0.534))) * smoothstep(0.32,0.7,bleed);
	float interior = (1.0-smoothstep(0.46,0.649,r))*smoothstep(0.16,0.61,wash);
	float stains = smoothstep(0.65,0.77,0.68*bleed+0.32*pulp);
	// Thirteen faint radial veins interrupt the outline at uneven intervals.
	float channels = pow(max(cos(a*13.0+0.94*thread),0.0),9.0);
	channels *= smoothstep(0.565,0.627,r)*(1.0-smoothstep(0.651,0.81+wicked,r));
	float halo = edge*0.59 + washline*0.32 + salt*0.45 + channels*0.39 + stains*0.51;
	halo *= 0.6 + 0.62*pulp + 0.22*wash;
	halo *= 1.0-smoothstep(0.79,0.942,length(p));
	vec3 mineral = mix(vec3(0.007,0.143,0.202),vec3(0.003,0.401,0.183),smoothstep(0.18,0.76,bleed));
	vec3 damp = vec3(0.004,0.031,0.054);
	ALBEDO = mix(damp,mineral*strength,smoothstep(0.07,0.86,halo));
	if (OUTPUT_IS_SRGB) ALBEDO = pow(ALBEDO,vec3(0.52));
	ALPHA = min(0.925,0.19*interior+halo*0.96);
}
