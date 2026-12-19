import * as T from 'three';

// Lay the moving lids, iris and smile directly on the sculpt. All distances
// are in the model's rest space, so the features follow every pose and zoom.
const features=`
  uniform vec2 gaze;
  uniform float blink, smile, isMouse, isPink;
  varying vec4 vRest;

  float cover(float d, float feather) {
    return 1.0 - smoothstep(-feather,feather,d);
  }
  vec3 expression(vec3 skin, vec3 n, float pixel) {
    vec3 p=vRest.xyz;
    if(isMouse>.5) {
      p.y=3.947+(p.y-3.017)*.678;
      p.x*=.711;
    }
    if(p.z<.14 || p.y<3.38 || p.y>4.18)return skin;
    float side=sign(p.x);
    float u=(abs(p.x)-.295)/.112;
    vec2 eye=vec2(side*u,(p.y-3.947)/.125+.285*u);
    float radius=length(eye);
    float aa=pixel*8.;
    if(radius<1.48) {
      float close=blink*(1.-.22*eye.x*eye.x);
      float slit=eye.y-.12*eye.x*eye.x+.08;
      // A curved upper lid travels further than the lower lid.
      float lid=max(slit-(1.-close)*1.10,-slit-(1.-close)*.94);
      float aperture=max(radius-1.,lid);
      float line=cover(abs(slit)-.057,aa)*cover(abs(eye.x)-.88,aa);
      float rim=cover(abs(aperture)-.045,aa)*cover(radius-1.05,aa);
      skin=mix(skin,vec3(.204,.074,.012),.35*rim*(1.-blink));
      vec2 pupil=eye-gaze+vec2(.048*side,.016+.082*isMouse);
      float d=length(pupil*vec2(.95,1.025));
      float dark=cover(d-.585,aa*.86);
      float edge=smoothstep(.73,1.02,radius);
      float fibers=.017*cos(atan(pupil.y,pupil.x)*33.+d*4.);
      vec3 iris=mix(vec3(.46,.61,.045),vec3(.145,.274,.023),.50+.44*eye.y);
      iris=mix(iris,vec3(.253,.46,.179)*(1.-.58*eye.y),isPink);
      iris=mix(iris,vec3(.58,.65,.158)*(1.-.28*eye.y),isMouse);
      iris=(iris+vec3(fibers,fibers,0.))*(1.-.59*edge);
      vec3 ink=mix(vec3(.009,.005,.002),vec3(.001,.0015,.001),smoothstep(-.45,.0,pupil.y));
      vec3 glass=mix(iris,ink,dark);
      // Wide window reflection and a single sharp white catchlight.
      float window=exp(-pow(abs(pupil.y-.31)*3.8,2.));
      glass+=vec3(.057,.065,.075)*window*(1.-.62*radius);
      glass+=vec3(.18,.21,.11)*pow(1.-clamp(n.z,0.,1.),3.);
      vec2 highlight=pupil-vec2(-.125-side*.155,.36);
      glass=mix(glass,vec3(1.),cover(length(highlight)-.139,aa*.78)*(1.-.72*isMouse));
      glass*=1.-.42*smoothstep(-.24,.0,lid);
      skin=mix(skin,glass,cover(aperture,aa)*(1.-smoothstep(.73,1.,blink)));
      skin=mix(skin,vec3(.099,.029,.005),line*smoothstep(.65,1.,blink));
    }
    if(abs(p.x)<.273 && p.y<3.79) {
      float x=p.x/(.187+.035*smile);
      float arch=x*x;
      float y=p.y-3.719-.020*arch;
      float width=sqrt(max(.0,1.-arch));
      float upper=.010*width+.013*smile;
      float lower=-(.015+.117*smile)*width;
      float lip=max((abs(x)-1.)*.18,max(y-upper,lower-y));
      float crease=cover(lip,.018);
      skin*=1.-vec3(.08,.27,.34)*crease;
      vec3 mouth=mix(vec3(.074,.010,.003),vec3(.33,.065,.011),cover(y-lower-.009,.012));
      float tongue=cover(y+.048*arch+.059*smile,pixel);
      mouth=mix(mouth,vec3(.89,.231,.139),smoothstep(.34,.81,smile)*tongue);
      skin=mix(skin,mouth,cover(lip,pixel));
    }
    return skin;
  }
`;

export function finishSkin(material,kind='frog') {
  const gaze={value:new T.Vector2()}, blink={value:0}, smile={value:0};
  const coatShader=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    coatShader(shader);
    Object.assign(shader.uniforms,{gaze,blink,smile,isMouse:{value:Number(kind==='mouse')},isPink:{value:Number(kind==='pink')}});
    shader.vertexShader='attribute vec4 rest; varying vec4 vRest;\n' + shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;');
    shader.fragmentShader=features + shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float h=vRest.y-2.15-.055*isPink;
        float x=vRest.x/(.944-.053*isPink);
        h*=1.+.20*isPink;
        float belly=x*x+(h>0. ? pow(h,1.72) : pow(-h/.65,2.25));
        float cream=cover(belly-1.,.089)*smoothstep(.065,.32,vRest.z)*
                    (1.-smoothstep(.12,.62,vRest.w));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.85,.712)*diffuseColor.r,cream*(1.-isMouse));
      `)
      .replace('#include <opaque_fragment>',`
      // Soft bounce from the bath keeps the underside golden. A cool grazing
      // light separates the silhouette from the mint tiles.
      float pixel=max(.001,length(dFdx(vViewPosition))*.62);
      vec3 soft=mix(outgoingLight,diffuseColor.rgb*vec3(1.19,.96,.81),.43);
      float rim=pow(clamp(1.-normal.z,0.,1.),2.65);
      float sky=smoothstep(-.52,.88,normal.y);
      float pads=smoothstep(1.4,1.85,vRest.y);
      soft+=(vec3(.27,.32,.30)*rim*(.23+.77*sky)+vec3(.08,.097,.13)*pow(sky,6.))*
            (.13+.87*pads);
      // Fine satin grain, locked to the surface.
      vec3 seed=fract(vRest.xyz*vec3(127.1,311.7,78.23));
      seed+=dot(seed,seed.yzx+19.19);
      float grain=fract((seed.x+seed.y)*seed.z)-.5;
      soft*=1.+grain*.039;
      vec3 clean=expression(soft,normal,pixel);
      outgoingLight=mix(clean,outgoingLight,mask);
      #include <opaque_fragment>
    `);
  };
  return (look,closed,open)=>{
    gaze.value.set(look.x*.125,look.y*.103);
    blink.value=closed;
    smile.value=open;
  };
}
