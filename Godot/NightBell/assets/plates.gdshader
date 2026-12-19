shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D print_mask : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D wear : filter_linear_mipmap, repeat_enable;
uniform float version;
uniform float finish;
uniform vec3 face : source_color;
uniform vec3 ink : source_color;
float grain(vec2 p) { return texture(wear,p).r; }
float frame(vec2 q, float r) {
	float a = length(max(abs(q)-vec2(1.228,0.39),vec2(0.0)))-r;
	return abs(a);
}
void fragment(){
	vec2 p = (UV-0.5)*vec2(2.66667,1.0);
	vec2 v = UV + vec2(version*0.219,version*0.716);
	float ox = grain(v*vec2(2.3,0.9))*0.54+grain(v*vec2(6.2,2.2))*0.28+grain(v*vec2(13.1,6.3))*0.18;
	float streak = grain(v*vec2(9.,0.64));
	float fleck = grain(v*vec2(47.,16.));
	float fine = grain(v*vec2(2.3,68.0));
	float aa = min(0.065, max(0.0001, fwidth(p.x)*0.55));
	float border = 1.0-smoothstep(0.005,0.009+aa,frame(p,0.052));
	float keyline = 1.0-smoothstep(0.001,0.004+aa,frame(p,0.027));
	float damp = smoothstep(0.45,0.78,ox*0.75 + streak*0.25 + smoothstep(0.15,0.50,p.y)*0.13);
	float abrasion = smoothstep(0.64,0.76,fleck*0.51+fine*0.21+0.28*ox);
	float index=texture(print_mask,vec2(UV.x,(UV.y+version)/11.)).r;
	vec3 patina=mix(face,vec3(0.075,0.068,0.031),damp*0.41);
	float mark=max(index,max(border,keyline*0.74));
	vec3 pigment=mix(patina,ink,mark*(1.0-0.44*abrasion));
	float corner=1.0-smoothstep(0.005,0.065,min(0.5-abs(p.y),1.3333-abs(p.x)));
	pigment=mix(pigment,vec3(0.065,0.029,0.009),corner*(0.34+0.46*ox));
	ALBEDO=pigment*(0.81+0.17*fleck+0.13*ox);
	ROUGHNESS=0.35+ox*0.20+mark*0.19;
	METALLIC=finish*(1.0-mark*0.67);
	SPECULAR=0.31;
}
