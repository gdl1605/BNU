shader_type spatial;
render_mode cull_disabled, diffuse_burley;
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform vec3 dye : source_color;
uniform float phase = 0.0;
uniform float clock = 0.0;
uniform float draught = 0.0;
uniform float side = 1.0;
uniform float width = 0.48;
uniform float length_m = 2.14;
varying float crease;

void vertex() {
	float u = UV.x;
	float v = UV.y;
	float breath = (0.019+0.083*draught)*sin(clock*1.5+v*2.1+phase);
	float fold = u*22.1 + 0.61*sin(u*7.3+phase+v*1.5) + v*v*breath*6.0;
	float pull = exp(-pow(abs(v-0.61)*5.1,2.0));
	float edge = (1.0-v)*0.6 + 0.13;
	float wave = sin(fold);
	float bottom = smoothstep(0.8,1.0,v);
	float z = (0.034+0.018*v)*wave + 0.033*pull;
	float slope = 0.93*cos(fold);
	crease = wave;
	VERTEX.x += side*(0.106*pull + 0.049*v*cos(phase*4.2) + breath*v*v);
	VERTEX.x *= 1.0 - pull*0.33;
	VERTEX.z += z + v*v*(0.035+breath);
	VERTEX.y += bottom*(0.023*sin(fold*1.1)+0.054*abs(u-0.5)) - edge*0.007*wave;
	NORMAL = normalize(vec3(-slope,0.14*sin(phase+v),1.0));
}

void fragment() {
	vec2 q = UV*vec2(width,length_m);
	float alga = texture(speckle,q*vec2(0.31,0.224)+phase*0.04).r;
	float weave = texture(speckle,q*vec2(3.9,8.2)).r;
	float hem = smoothstep(0.943,0.957,UV.y) + 1.0-smoothstep(0.053,0.066,UV.y);
	hem += 1.0-smoothstep(0.044,0.058,min(UV.x,1.0-UV.x));
	float stain = smoothstep(0.59,0.84,alga+UV.y*0.13);
	vec3 cotton = dye*(0.7+0.34*alga+0.24*weave);
	cotton *= (1.0-stain*0.37)*(1.0-min(hem,1.0)*0.29)*(0.81+0.27*crease);
	ALBEDO = cotton;
	ROUGHNESS = 0.94;
	EMISSION = cotton*vec3(0.028,0.052,0.071)*(0.67+0.25*crease);
}
