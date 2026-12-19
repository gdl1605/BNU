shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D noise_map : repeat_enable, filter_linear_mipmap;
uniform float clock;
uniform float flash;
varying vec3 world;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;}
float hash(vec2 uv){
	vec3 h=fract(uv.xyx*vec3(0.151,0.157,0.161));
	h+=dot(h,h.yzx+13.3);
	return fract((h.x+h.z)*h.y);
}
float rain(vec2 uv,float t) {
	vec2 base=floor(uv);
	vec2 p=fract(uv)-0.5;
	float rnd=hash(base);
	vec2 center=vec2(rnd,hash(base+0.53))*0.42-0.21;
	float age=fract(rnd+t);
	float d=length(p-center)-age*0.32;
	return (1.0-age)*exp(-abs(d)*33.0)*cos(d*164.0);
}
float grain(vec2 q){return texture(noise_map,q).r;}
void fragment() {
	vec2 uv=world.xz;
	vec2 grid=uv/vec2(0.776,0.406);
	grid.x+=floor(grid.y)*0.5;
	float shade=hash(floor(grid)*0.75);
	vec2 cut=abs(fract(grid)-0.5);
	vec2 aa=fwidth(grid)*0.51;
	vec2 joint=smoothstep(vec2(0.483)-aa,vec2(0.497)+aa,cut);
	float gap=clamp(max(joint.x,joint.y),0.,1.);
	float stain=grain(uv*0.118);
	float grain1=grain(uv*3.3);
	float rough=grain(uv*vec2(1.7,0.45));
	float wet=smoothstep(0.3,0.61,0.66*stain+0.21*rough+0.13*grain1);
	vec3 base=vec3(0.139,0.172,0.175)*(0.68+0.24*shade+0.54*grain1);
	ALBEDO=base*(1.0-0.62*gap)*(1.0-0.49*wet);
	SPECULAR=0.47;
	ROUGHNESS=mix(0.48+grain1*0.19,0.13+0.12*rough,wet);
	METALLIC=0.19+0.23*wet;
	float d=length(world-CAMERA_POSITION_WORLD);
	float drops=(rain(uv*3.38,clock*1.75)+rain(uv*2.31+vec2(0.87),clock*1.44))*(1.0-smoothstep(1.4,16.,d));
	vec3 ray=normalize(CAMERA_POSITION_WORLD-world);
	vec2 wobble=vec2(rough-0.5,(grain1-0.5)*2.0 + drops*0.55)*(0.23+0.65*wet);
	vec2 reflected=world.xz-ray.xz*(3.82/max(0.01,ray.y));
	vec2 coarse = (uv-vec2(0.0,12.2))+wobble;
	float hall=exp(-0.74*abs(coarse.x-0.28*(coarse.y))-0.12*abs(coarse.y));
	float street=exp(-0.46*abs(reflected.x+5.5)-0.28*abs(reflected.y-15.9));
	float amber=exp(-0.80*abs(reflected.x+wobble.x*3.0)-0.23*abs(reflected.y-11.75+wobble.y*2.4));
	float rim=pow(1.-max(0.,ray.y),1.85);
	vec3 refl = vec3(0.14,0.049,0.012)*hall+vec3(0.11,0.19,0.17)*street+vec3(0.85,0.42,0.14)*amber;
	EMISSION=(refl+vec3(0.018,0.038,0.054)*(0.41+flash*0.63))*rim*(1.-0.72*gap)*(0.13+wet)*max(0.13,0.81+grain1*0.49+drops);
	EMISSION+=vec3(0.034,0.046,0.057)*max(0.,drops);
}
