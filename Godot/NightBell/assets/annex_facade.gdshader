shader_type spatial;
render_mode diffuse_burley;
uniform sampler2D texture_noise : filter_linear_mipmap, repeat_enable;
uniform vec3 pigment : source_color;
uniform float category;
uniform float clock;
uniform float brace;
varying vec3 p;
varying vec3 axis;
void vertex(){
	p = (MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;
	axis = mat3(MODEL_MATRIX)*NORMAL;
}
float grain(vec2 pt) { return texture(texture_noise,pt).r; }
float hash(vec2 p2) {
	vec3 p3=fract(p2.xyx*vec3(0.1051,0.1099,0.1069));
	p3+=dot(p3,p3.yzx+24.3);
	return fract((p3.x+p3.y)*p3.z);
}
void fragment(){
	vec2 uv = abs(axis.x)>0.7 ? p.zy : p.xy;
	float stain = grain(uv*vec2(0.27,0.044)+0.72);
	float grime = grain(uv*vec2(0.87,0.12));
	float grit = grain(uv*1.2);
	float damp = smoothstep(0.49,0.82,stain*0.50+grime*0.28+grit*0.22);
	vec3 base = pigment*(0.64+0.33*grit);
	if(category<0.5) {
		// Old grey masonry, white mineral runs and rain gathered below ledges.
		vec2 brick=uv / vec2(0.286,0.085);
		brick.x+=mod(floor(brick.y),2.)*0.5;
		vec2 edges=abs(fract(brick)-0.50);
		vec2 fw=max(fwidth(brick),vec2(0.0001));
		vec2 lines=smoothstep(vec2(0.446)-fw*0.32,vec2(0.505)+fw*0.32,edges)*min(vec2(1.0),vec2(0.22)/fw);
		base *= vec3(0.51,0.60,0.59)*(0.85+0.31*hash(floor(brick)));
		base*=1.0+0.29*max(lines.x,lines.y);
		base*=1.0-0.56*damp;
		base*=0.54+0.46*smoothstep(0.0,2.3,p.y);
		ROUGHNESS = 0.65+0.14*grit-damp*0.34;
	} else if(category<1.5) {
		// The third-floor window over the entrance has been left on.
		float x = floor((uv.x+1.84)/3.671);
		float y = floor((uv.y-0.1)/3.72);
		float h = hash(vec2(x+0.65,y+2.6));
		float room = step(0.92,h);
		float source = (1.0-step(0.49,abs(x)))*(1.0-step(0.26,abs(y-2.0)));
		float curtain=0.72+0.22*grain(uv*vec2(2.6,0.14))+0.058*sin(uv.x*9.1);
		float inner = 0.31+0.51*smoothstep(0.23,0.64,fract((uv.y-0.10)/3.72));
		float dimmer = 0.90+0.10*sin(clock*1.94)-0.64*brace;
		vec3 interior = vec3(0.71,0.36,0.125)*room*0.64+vec3(1.75,0.36,0.091)*source*dimmer;
		EMISSION = (interior*curtain*inner+vec3(0.014,0.03,0.039)*(0.23+0.75*h)) * (0.8 + grit*0.29);
		base *= 0.085;
		ROUGHNESS = 0.18+0.22*damp;
		METALLIC = 0.36;
	} else {
		base *= (1.0-0.36*damp)*(0.68+0.23*grit);
		ROUGHNESS=0.49;
	}
	ALBEDO=base;
}
