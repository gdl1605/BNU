shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D grain_tex : repeat_enable, filter_linear_mipmap;
uniform float clock;
uniform float power;
uniform float blackout;
varying vec3 world;
void vertex() { world=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
float grain(vec2 p){ return texture(grain_tex,p).r; }
float stripe(float x,float pos,float w) {
	return 1.0-smoothstep(w,w+max(0.0008,fwidth(x)),abs(x-pos));
}
float drop(vec2 p,float t) {
	float phase = fract(t);
	float r=length(p);
	float rad=0.41*phase;
	return sin((r-rad)*173.)*exp(-abs(r-rad)*29.)*(1.0-phase)*smoothstep(0.,0.09,phase);
}
void fragment() {
	vec2 p=world.xz;
	float damp = grain(p*0.24+0.2);
	float wet = grain(p*0.93)*0.3 + damp*0.55 + grain(p*2.32)*0.15;
	float crack = grain(p*vec2(0.43,0.53)+0.13);
	float wax=grain(p*vec2(3.63,0.32));
	float stones=grain(p*14.7);
	vec3 cement = vec3(0.141,0.154,0.137);
	float grit = smoothstep(0.61,0.68,stones) - (1.0-smoothstep(0.26,0.38,stones));
	cement *= (0.86+grit*0.49+0.26*wax);
	cement += vec3(0.022,0.013,0.002)*smoothstep(0.58,0.76,grain(p*vec2(10.,14.)));
	float band = stripe(abs(p.x),1.362,0.079)+stripe(abs(p.x),1.218,0.012);
	cement = mix(cement,vec3(0.023,0.046,0.039),band*0.87);
	float joint = stripe(fract((p.x+0.50)/1.00),0.5,0.0015)+stripe(fract((p.y+0.60)/1.20),0.5,0.0016);
	cement *= 1.0 - clamp(joint*0.36,0.0,0.70);
	float water=smoothstep(0.565,0.603,wet+0.061*abs(p.x));
	float edge = 1.0-smoothstep(1.22,1.69,abs(p.x));
	float ring = drop(p-vec2(-0.85,-1.97),clock*0.72) + drop(p-vec2(0.69,3.45),clock*0.61+0.32);
	water = max(water,1.0-smoothstep(0.39,0.74,min(length(p-vec2(-0.85,-1.97)),length(p-vec2(0.69,3.45)))+0.39*(crack-0.5)));
	float scuff = grain(p*vec2(0.45,4.62)+0.336);
	ALBEDO = cement*(0.62+edge*0.32)*(1.0-0.45*water)*(0.83+0.24*crack)*(0.94+0.1*scuff);
	ROUGHNESS = mix(0.45+0.14*stones,0.081+0.066*wax,water);
	METALLIC = 0.075+0.24*water;
	SPECULAR = 0.49;
	vec3 to_camera = normalize(CAMERA_POSITION_WORLD-world);
	float grazing = pow(1.0-max(0.0,to_camera.y),2.0);
	vec2 proj = p - to_camera.xz*3.11/max(0.01,to_camera.y);
	proj += vec2((wax-0.5)*0.41,(grain(p*4.6)-0.5)*0.23+ring*0.63);
	vec2 uv = vec2(abs(proj.x),abs(proj.y-1.95));
	float glare = exp(-1.6*uv.x-0.50*uv.y)*0.36 + exp(-4.6*max(uv.x-0.54,0.)-2.42*uv.y);
	float weak = exp(-2.21*max(uv.x-0.42,0.)-1.51*abs(proj.y+6.09));
	vec3 bounce=vec3(0.30,0.62,0.58)*(glare*power+weak*0.49*(1.0-blackout));
	bounce+=vec3(0.34,0.024,0.004)*exp(-0.76*abs(proj.y-4.36) - 1.3*abs(proj.x+1.69))*(0.6+blackout);
	bounce+=vec3(0.03,0.15,0.145)*exp(-0.34*abs(proj.x)-0.11*abs(proj.y+14.));
	EMISSION = bounce*(0.18+0.82*water)*(0.10+0.75*grazing) + vec3(0.05,0.105,0.117)*max(0.0,ring);
}
