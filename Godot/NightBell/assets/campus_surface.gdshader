shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

// Vertex color is linear paint. INSTANCE_CUSTOM holds the dimensions in metres
// and the finish, keeping several thousand props in the same draw calls.
uniform sampler2D speckle : repeat_enable, filter_linear_mipmap;
uniform float clock = 0.0;
uniform float blackout = 0.0;
varying vec3 world;
varying vec3 local;
varying vec3 axis;
varying flat vec4 material_id;

float grain(vec2 p) {
	return texture(speckle, p).r;
}

float rng(vec2 seed) {
	vec3 s = fract(vec3(seed.xyx) * vec3(0.1031,0.1030,0.0973));
	s += dot(s,s.yzx+33.33);
	return fract((s.x+s.y)*s.z);
}

float glow_strip(vec2 p, vec2 extent, float blur) {
	vec2 q = max(abs(p)-extent, vec2(0.0));
	return exp(-dot(q,q)/blur);
}

// The emergency lights and the two lit banks over this corridor have fixed
// mounts. Project their reflection onto the damp patches even outside the SSR
// viewport. The room floors have no dependency on the plan of this corridor.
vec3 reflections(vec3 point, vec3 ray, float wet, float grain_size) {
	vec3 light = vec3(0.0);
	vec2 hit = point.xz + ray.xz * (3.01 / max(ray.y,0.01));
	float blur = mix(0.093, 0.009, wet) + grain_size*0.012;
	light += vec3(0.38,0.58,0.52) * glow_strip(hit - vec2(-2.66,-4.3),vec2(0.046,0.544),blur);
	light += vec3(0.17,0.29,0.34) * glow_strip(hit - vec2(2.66,-9.0),vec2(0.051,0.534),blur);
	light += vec3(0.09,0.19,0.17) * glow_strip(hit - vec2(2.66,0.0),vec2(0.049,0.49),blur);
	light += vec3(0.074,0.13,0.12) * glow_strip(hit - vec2(-2.66,9.0),vec2(0.05,0.5),blur);
	light *= 1.0 - blackout * 0.92;
	vec2 low_hit = point.xz + ray.xz * (1.946/max(ray.y,0.01));
	vec2 red = vec2(abs(low_hit.x)-3.535,low_hit.y-4.0);
	light += vec3(0.76,0.032,0.006) * glow_strip(red,vec2(0.063,0.027),blur+0.025) * (0.5+blackout);
	vec2 green = point.xz + ray.xz*(2.74/max(ray.y,0.01))-vec2(0.0,11.735);
	light += vec3(0.018,0.29,0.15)*glow_strip(green,vec2(0.55,0.13),blur);
	return light;
}

void vertex() {
	if (abs(INSTANCE_CUSTOM.w - 15.0) < 0.1) {
		float wind = clock * 2.1 + MODEL_MATRIX[3].x * 2.6 + MODEL_MATRIX[3].z;
		float bend = sin(wind) * 0.22 + sin(wind*2.12)*0.14;
		VERTEX.z += bend * VERTEX.y * VERTEX.y;
	}
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	local = VERTEX;
	axis = abs(NORMAL);
	material_id = INSTANCE_CUSTOM;
}

void fragment() {
	EMISSION = vec3(0.0);
	int kind = int(material_id.w + 0.5);
	vec3 base = COLOR.rgb;
	vec3 received = normalize((INV_VIEW_MATRIX * vec4(NORMAL, 0.0)).xyz);
	vec3 n = abs(received);
	vec2 st = n.y > 0.55 ? world.xz : (n.x > 0.55 ? world.zy : world.xy);
	vec3 dist = (0.5 - abs(local)) * material_id.xyz + axis;
	float edge = 1.0 - smoothstep(0.0001, 0.003, min(dist.x, min(dist.y,dist.z)));
	float offset = n.y>0.55 ? world.y : (n.x>0.55 ? world.x : world.z);
	float macro = grain(st * vec2(0.065,0.074) + 0.077*offset);
	float detail = grain(st * 3.3);
	float fleck = grain(st * 14.6);
	float rough = 0.74;
	float metal = 0.0;
	float ao = smoothstep(0.0, 0.45, world.y);
	float height = mix(0.75, 1.0, ao);
	base *= (0.82 + detail * 0.24 + macro * 0.13);
	if (kind == 0 || kind == 1 || kind == 13) {
		float chip = smoothstep(0.37, 0.84, detail) * edge;
		if (kind == 13) {
			float rust = smoothstep(0.56,0.71,macro*0.49 + detail*0.36 + fleck*0.15 + 0.11*edge);
			base = mix(base,vec3(0.134,0.045,0.017)*(0.52+detail),rust);
			metal = 0.46 - rust*0.3;
			rough = 0.48 + rust*0.26;
			base += 0.125*chip;
		} else if (kind == 1) {
			metal = 0.54;
			rough = 0.24 + macro * 0.28;
			base += chip * 0.11;
		} else {
			rough = 0.36 + macro * 0.31;
			base = mix(base, vec3(0.32, 0.29, 0.23), chip * 0.3);
		}
		base *= height;
	} else if (kind == 2 || kind == 9) {
		vec2 q = n.y > 0.55 ? local.xz * material_id.xz : local.xy * material_id.xy;
		if (kind == 9) q = st;
		float band = grain(vec2(q.x * 0.5, q.y * 7.0 + macro * 0.5));
		float wood = 0.84 + 0.27 * band + 0.065 * sin(band * 36.0 + q.y * 144.0);
		if (kind == 9) {
			vec2 boards = st / vec2(1.28, 0.18);
			boards.x += 0.43 * floor(boards.y);
			vec2 sep = abs(fract(boards + 0.5) - 0.5) * vec2(1.28, 0.18);
			wood *= (0.72 + smoothstep(0.0005, 0.003, min(sep.x,sep.y)) * 0.28);
			wood *= 0.84 + grain(floor(boards) * 0.043) * 0.3;
		}
		base = base * wood * height + edge * 0.02;
		rough = 0.32 + detail * 0.26;
	} else if (kind == 3 || kind == 5) {
		// Successive coats of distemper, degraded by condensation at the lower
		// metre and by rainwater trapped along the upper plaster cornice.
		vec2 q = st + vec2(0.16,0.042)*offset;
		float peel = grain(q*0.374 + 0.06*macro);
		float drips = grain(st*vec2(1.18,0.041) + 0.07*macro);
		float flakes = grain(q*1.41);
		float capillary = 1.0 - smoothstep(0.24,0.94,world.y + 0.32*(peel-0.47));
		float leaks = smoothstep(2.54,3.62,world.y + (drips-0.48)*1.04 + (macro-0.45)*1.41);
		float damage = 0.48*macro + 0.22*peel + 0.18*flakes + 0.12*detail;
		float worn = smoothstep(0.633,0.692, damage + capillary*0.096 + leaks*0.016);
		float grime = smoothstep(0.48,0.75,0.66*drips+0.34*macro);
		if (kind == 3) {
			float dado = 1.0 - smoothstep(1.171,1.188,world.y + (flakes-0.49)*0.046);
			vec3 pigment = mix(vec3(0.95,0.9,0.78),vec3(0.21,0.385,0.32),dado);
			base *= mix(pigment,vec3(0.535,0.49,0.405),worn);
			base *= 1.0 - 0.36*grime*leaks - 0.17*capillary;
			rough = 0.84 - 0.35*dado*(1.0-worn) + 0.16*(detail-0.5);
		} else {
			float seam = abs(fract((world.z+0.13)/3.9)-0.5);
			base *= vec3(0.86,0.834,0.77) * (1.0-0.19*(1.0-smoothstep(0.002,0.006,seam)));
			rough = 0.9;
		}
		float soaked = smoothstep(0.57,0.755,macro*0.87 + capillary*0.094 + leaks*0.078 + 0.12*peel);
		base = mix(base,base*vec3(0.68,0.55,0.487),soaked);
		base *= 0.7 + fleck*0.19 + detail*0.16 + peel*0.2;
		base *= 1.0 - worn * (0.16 + drips * 0.2);
		base *= 1.0 - 0.15*leaks;
	} else if (kind == 4 || kind == 11) {
		vec2 tile = world.xz / (kind == 11 ? 1.2 : 0.6);
		tile += 0.003*(macro-0.5);
		vec2 seams = abs(fract(tile + 0.5) - 0.5);
		vec2 footprint = max(fwidth(tile), vec2(0.00001));
		vec2 grout_pixel = (1.0 - smoothstep(vec2(0.002), vec2(0.006) + footprint, seams)) * min(vec2(1.0),0.009 / footprint);
		float grout = max(grout_pixel.x, grout_pixel.y);
		float cell = grain(floor(tile) * 0.072);
		base *= 0.83 + 0.26 * cell + 0.1 * fleck;
		float chips = smoothstep(0.54,0.69,fleck) - smoothstep(0.57,0.76,1.0-fleck);
		float streak = grain(world.xz * vec2(0.06,0.731) + 0.25*macro);
		float wear = grain(world.xz*0.093 + 0.039*macro);
		base *= 0.77 + 0.63*chips + 0.16*detail + 0.15*wear;
		float damp = 0.66*wear + 0.21*macro + 0.085*streak + 0.045*detail;
		float pool = smoothstep(0.546,0.591,damp) * (kind==11 ? 1.0 : 0.25);
		float wet = clamp(pool + smoothstep(0.444,0.574,damp)*0.27,0.0,1.0);
		if (kind == 4) wet *= 0.41;
		base *= 1.0 - wet*0.34;
		rough = mix(0.35 + 0.19*detail,0.095+streak*0.057,wet);
		metal = 0.05+0.21*wet;
		if (kind == 11) {
			vec3 eye = (INV_VIEW_MATRIX * vec4(VIEW,0.0)).xyz;
			vec2 bend = vec2(streak-0.5,detail-0.5)*0.038 + vec2(wear-0.5,fleck-0.5)*0.018;
			vec3 ray = reflect(-eye,normalize(received+vec3(bend.x,0.0,bend.y)));
			float fresnel = pow(1.0-max(0.0,dot(received,eye)),3.0);
			vec3 reflected = reflections(world,ray,wet,detail);
			EMISSION = (reflected + vec3(0.014,0.022,0.027)*wet) * (0.21+fresnel*0.8)*(0.15+wet*0.85);
			vec3 surface = normalize(received+vec3(bend.x*0.53,0.0,bend.y*0.53));
			NORMAL = (VIEW_MATRIX * vec4(surface,0.0)).xyz;
		}
		base *= 1.0 - 0.54 * grout;
		rough += 0.21 * grout;
	} else if (kind == 6) {
		base *= 0.75 + detail * 0.4 + fleck * 0.12;
		rough = 0.92;
	} else if (kind == 7) {
		EMISSION = base * 1.4;
	} else if (kind == 8) {
		base *= 0.74 + fleck * 0.45;
		rough = 0.94;
	} else if (kind == 10) {
		base *= 0.56 + fleck * 0.41 + detail * 0.47;
		rough = 0.58;
	} else if (kind == 12) {
		vec2 brick = st/vec2(0.264,0.086);
		brick.x += 0.5*mod(floor(brick.y),2.0);
		vec2 seam = abs(fract(brick)-0.5);
		float lines = smoothstep(0.429,0.497,max(seam.x, seam.y));
		base *= (0.67+0.56*rng(floor(brick)))*(0.7+0.3*detail+0.3*macro);
		base = mix(base,vec3(0.148,0.143,0.128)*(0.7+detail),lines*0.61);
		rough = 0.77;
	} else if (kind == 14) {
		base *= 0.35 + macro*0.64;
		metal = 0.29;
		rough = 0.212 + detail * 0.164;
	} else if (kind == 15 || kind == 16) {
		float rib = 1.0-smoothstep(0.003,0.059,abs(local.x));
		base *= (0.61+0.63*local.y+0.23*detail) * (1.0+0.36*rib);
		rough = 0.36;
		EMISSION = base * 0.026;
	}
	ALBEDO = max(base, vec3(0.001));
	if (OUTPUT_IS_SRGB) {
		// The compatibility renderer shades directly in display space.
		ALBEDO = pow(ALBEDO, vec3(0.58));
		EMISSION = pow(max(EMISSION,vec3(0.0)),vec3(0.57)) + ALBEDO * 0.029;
	}
	ROUGHNESS = min(rough,1.0);
	METALLIC = metal;
}
