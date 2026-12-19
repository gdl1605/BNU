shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never;

uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float wetness = 0.0;
uniform float seed_value = 0.0;
uniform float age = 0.0;
uniform bool mist = false;

void fragment() {
	vec2 p = UV+vec2(seed_value,0.0);
	float grain = texture(speckle,p*vec2(2.1,4.8)).r;
	float fibres = texture(speckle,p*vec2(9.6,1.2)).r;
	float ridge = texture(speckle,p*vec2(0.42,0.66)).r;
	float runoff = texture(speckle,vec2(p.x*2.35+grain*0.026,p.y*0.29+age*0.019)).r;
	float feather = abs(UV.x*2.0-1.0);
	if (mist) {
		float mask = (1.0-smoothstep(0.38,1.0,length((UV-0.5)*1.77)+grain*0.14));
		ALBEDO = vec3(0.21,0.31,0.31) * (0.59 + 0.46*grain);
		ALPHA = clamp(mask*(0.37*runoff + 0.12*ridge+0.29)*wetness,0.0,1.0);
	} else {
		// Water wicks unnaturally upwards against gravity. Broad absorbed
		// areas leave dark individual capillaries where the paint has split.
		float height = (0.38 + 0.52*runoff + 0.40*ridge + 0.23*fibres - 0.40*feather)*wetness;
		float h = 1.0-UV.y + 0.11*(grain-0.5);
		float edge = clamp((height-h)*5.8,0.0,1.0);
		float channels = smoothstep(0.45,0.61,runoff*0.76 + fibres*0.28 + 0.10*grain);
		float shape = 1.0-smoothstep(0.43,0.98,feather+0.24*(grain-0.5));
		float spreading = (1.0-smoothstep(height-0.018,height+0.044,h)) * wetness;
		float rust = (1.0-smoothstep(0.0,0.13,abs(h-height)))*grain;
		vec3 dye = mix(vec3(0.016,0.022,0.019),vec3(0.003,0.004,0.004),channels);
		ALBEDO = dye+vec3(0.078,0.019,0.008)*rust;
		ALPHA = clamp((0.26+0.56*channels+0.21*edge)*shape*spreading
			*smoothstep(0.005,0.07,UV.y)*smoothstep(0.0,0.033,1.0-UV.y),0.0,0.94);
	}
}
