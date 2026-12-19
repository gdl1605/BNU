shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
// Four original watercolour studies. The jar stays the same; the bronze bell
// and the number of wet rings disagree with the actual objects in the room.
uniform sampler2D grain_tex : repeat_enable, filter_linear_mipmap;
uniform int study;
const vec3 PULP = vec3(0.55,0.45,0.29);
const vec3 BLUE = vec3(0.017,0.069,0.115);
const vec3 DARK = vec3(0.027,0.033,0.028);
const vec3 BURNT = vec3(0.23,0.079,0.025);
float soft(float edge, float at) {
	float w = max(0.002, fwidth(at));
	return 1.0-smoothstep(edge-w,edge+w,at);
}
vec3 bowl(vec3 base, vec2 p, float stain) {
	// p runs from y=0 at the lip to y=1 at the foot.
	float t = clamp(p.y,0.0,1.0);
	float r = 0.089 - 0.026*smoothstep(0.0,0.086,t) + 0.164*smoothstep(0.242,0.65,t) - 0.11*smoothstep(0.72,1.0,t);
	float d = max(abs(p.x)-r,max(-p.y,p.y-1.0));
	float bright = smoothstep(0.0,1.0,0.41 - p.x/r*0.44 + 0.19*stain);
	vec3 glaze = mix(BLUE*0.24,vec3(0.087,0.247,0.331),bright);
	float stripe = abs(t-0.29) - 0.005*cos(p.x*23.0);
	float base_band = abs(t-0.918)-0.009*cos(p.x*13.0);
	glaze = mix(glaze,PULP,0.52*max(soft(0.018,stripe),soft(0.012,base_band)));
	float flares = 0.23*soft(0.036,abs(p.x+r*0.64+0.014*sin(t*11.0))) * smoothstep(0.07,0.33,t);
	glaze += PULP*flares*(0.26+stain);
	glaze *= 0.55+0.45*smoothstep(0.0,0.016,-d);
	base = mix(base,glaze,soft(0.0,d));
	float mouth = length(vec2(p.x,p.y*4.0));
	base = mix(base,PULP*0.72,soft(0.093,mouth));
	return mix(base,DARK,soft(0.073,mouth));
}
vec3 bell(vec3 base, vec2 p, float stain) {
	float d = max(abs(p.x)-0.19+0.102*smoothstep(0.0,0.78,p.y), max(-p.y,p.y-0.78));
	float gild = 0.44*soft(0.026,abs(p.x+0.04+0.016*sin(p.y*9.0)));
	vec3 patina = mix(BURNT,DARK,smoothstep(-0.1,0.1,p.x)+0.04*stain);
	float bands = min(abs(p.y-0.51),abs(p.y-0.627));
	patina += vec3(0.2,0.1,0.035)*(soft(0.014,bands)+gild);
	base = mix(base,patina,max(soft(0.0,d),soft(0.066,length(vec2(p.x,p.y-0.785)))));
	float lip = length(vec2(p.x,p.y*3.27));
	base = mix(base,BURNT+vec3(0.16,0.14,0.08),soft(0.197,lip));
	base = mix(base,DARK,soft(0.177,lip));
	return mix(base,BURNT*0.77,soft(0.041,length(p-vec2(0,-0.067))));
}
void fragment() {
	vec2 p = UV;
	float fibre = texture(grain_tex,UV*vec2(8.0,20.0)).r;
	float wet = texture(grain_tex,p*1.7).r;
	float dry = texture(grain_tex,p*0.17).r;
	vec2 marks = vec2(fibre+wet-1.0,dry+fibre-1.0);
	p += marks * 0.014;
	float stain = wet*0.41+dry*0.39+fibre*0.2;
	vec3 wash = mix(vec3(0.33,0.36,0.295),PULP,dry);
	wash = mix(wash,vec3(0.269,0.15,0.092),smoothstep(0.593,0.61,p.y+0.07*p.x));
	float left = (study==1||study==2) ? 0.67 : 0.35;
	float right = 1.0-left;
	// Cast shadows on the old wooden table, wet circles from the bell.
	float shade = length(vec2(p.x-left-0.084,(p.y-0.723)*4.7));
	wash = mix(wash,DARK,(1.0-smoothstep(0.059,0.29,shade+0.14*(wet-0.5)))*0.74);
	vec2 ring = vec2(p.x-right, (p.y-0.778)*2.41);
	wash = mix(wash,BURNT*0.41,soft(0.008,abs(length(ring)-0.149))*(0.43+0.57*fibre));
	if (study==2||study==3) {
		wash = bell(wash,(p-vec2(right,0.443))*vec2(1.27,2.47),stain);
	}
	if (study!=3) {
		wash = bowl(wash,(p-vec2(left,0.217))*vec2(1.19,1.987),stain);
	}
	if (study==1) {
		wash = mix(wash,PULP*0.88,0.19);
		wash = mix(wash,BURNT*0.33,soft(0.003,abs(length(ring-vec2(0.034,-0.037))-0.151)));
	}
	// Watercolour, pencil, blue wash, then a nearly monochrome final sheet.
	if (study==0||study==3) {
		float lum = dot(wash,vec3(0.3,0.57,0.13));
		float hatch = smoothstep(0.62,0.94,cos(p.x*377.0+p.y*283.0+stain*6.0));
		wash = mix(DARK,PULP,clamp(lum*2.32+0.074-hatch*0.082,0.0,1.0));
	}
	float trim = min(min(p.x,1.0-p.x),min(p.y,1.0-p.y));
	wash = mix(PULP,wash,smoothstep(0.043,0.057,trim+0.012*wet));
	ALBEDO = wash*(0.65+0.61*stain+0.115*fibre);
	ROUGHNESS = 0.95;
}
