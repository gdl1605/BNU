shader_type spatial;
render_mode blend_add, unshaded, cull_disabled, depth_draw_never, shadows_disabled;
uniform float clock;
uniform float flash;
varying float alpha;
void vertex(){
	float u = INSTANCE_CUSTOM.x;
	float v = INSTANCE_CUSTOM.y;
	float time = clock * (0.62 + u*0.37);
	float height = fract(time + v);
	VERTEX.y += (1.0-height)*13.0;
	VERTEX.x += height*1.30+sin(time+11.0*u)*0.042 - UV.y*0.015;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz;
	float lit = exp(-length(world-vec3(0,3.9,11.6))*0.44) + exp(-length(world-vec3(-5.5,4.9,15.9))*0.48);
	alpha = (0.051+lit*0.30+flash*0.068)*(0.24+0.76*INSTANCE_CUSTOM.z)*smoothstep(0.0,2.5,CAMERA_POSITION_WORLD.z-world.z);
}
void fragment(){
	ALBEDO=vec3(0.55,0.67,0.7);
	ALPHA=alpha * smoothstep(0.0,0.87,UV.y);
}
