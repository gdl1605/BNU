import * as T from 'three';

// Lay the moving lids, iris and smile directly on the sculpt. All distances
// are in the model's rest space, so the features follow every pose and zoom.
const features=`
  uniform vec2 gaze;
  uniform float blink, smile, laugh, pitch, grip;
  varying vec4 vRest;

  float cover(float d, float feather) {
    return 1.0 - smoothstep(-feather,feather,d);
  }
  vec3 expression(vec3 skin, vec3 n, float pixel) {
    vec3 p=vRest.xyz;
    if(p.z<.14 || p.y<3.31 || p.y>4.18)return skin;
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
      float arc=eye.y+(.20+.28*laugh)*eye.x*eye.x-(.20-.60*pitch)*u-.025-.055*laugh;
      float line=cover(abs(arc)-(.072+.067*laugh)*(1.-.79*eye.x*eye.x),aa)*cover(abs(eye.x)-.90,aa);
      float rim=cover(abs(aperture)-.045,aa)*cover(radius-1.05,aa);
      skin=mix(skin,vec3(.204,.074,.012),.35*rim*(1.-blink));
      vec2 pupil=eye-gaze+vec2(.048*side,.016);
      float d=length(pupil*vec2(.95,1.025));
      float dark=cover(d-.585,aa*.86);
      float edge=smoothstep(.73,1.02,radius);
      float fibers=.017*cos(atan(pupil.y,pupil.x)*33.+d*4.);
      vec3 iris=mix(vec3(.46,.61,.045),vec3(.145,.274,.023),.50+.44*eye.y);
      iris=(iris+vec3(fibers,fibers,0.))*(1.-.59*edge);
      vec3 ink=mix(vec3(.009,.005,.002),vec3(.001,.0015,.001),smoothstep(-.45,.0,pupil.y));
      vec3 glass=mix(iris,ink,dark);
      // Wide window reflection and a single sharp white catchlight.
      float window=exp(-pow(abs(pupil.y-.31)*3.8,2.));
      glass+=vec3(.057,.065,.075)*window*(1.-.62*radius);
      glass+=vec3(.18,.21,.11)*pow(1.-clamp(n.z,0.,1.),3.);
      vec2 highlight=pupil-vec2(-.125-side*.155,.36);
      glass=mix(glass,vec3(1.),cover(length(highlight)-.139,aa*.78));
      glass*=1.-.42*smoothstep(-.24,.0,lid);
      skin=mix(skin,glass,cover(aperture,aa)*(1.-smoothstep(.73,1.,blink)));
      skin=mix(skin,vec3(.099,.029,.005),line*smoothstep(.65,1.,blink));
    }
    if(abs(p.x)<.385 && p.y<3.825) {
      float x=p.x/(.187+.035*smile+(.06+.044*smile)*laugh);
      float arch=x*x;
      float y=p.y-3.719-(.020+.038*laugh)*arch;
      float width=sqrt(max(.0,1.-arch));
      float upper=.010*width+.013*smile;
      float lower=-(.015+(.117+.188*laugh)*smile)*width;
      float lip=max((abs(x)-1.)*.18,max(y-upper,lower-y));
      float crease=cover(lip,.018);
      skin*=1.-vec3(.08,.27,.34)*crease;
      vec3 mouth=mix(vec3(.074,.010,.003),vec3(.33,.065,.011),cover(y-lower-.009,.012));
      float tongue=cover(y+.048*arch+.059*smile,pixel);
      mouth=mix(mouth,vec3(.89,.231,.139),smoothstep(.34,.81,smile)*tongue);
      // Recessed open mouth with a curved strip of teeth above the tongue.
      float deep=cover(y+.035,.086);
      vec3 cavity=mix(vec3(.028,.003,.005),vec3(.112,.013,.015),deep);
      float teeth=cover(upper-y-(.044-.02*arch),pixel)*cover(abs(x)-.85,pixel*4.);
      cavity=mix(cavity,vec3(.99,.94,.816)*(.94-.28*arch),teeth);
      float tip=cover(y+.20*smile+.16*arch,pixel);
      cavity=mix(cavity,mix(vec3(.90,.196,.135),vec3(.46,.048,.056),arch),tip);
      mouth=mix(mouth,cavity,smoothstep(.15,.8,laugh));
      skin=mix(skin,mouth,cover(lip,pixel));
    }
    return skin;
  }
`;

export function finishSkin(material) {
  const gaze={value:new T.Vector2()}, blink={value:0}, smile={value:0}, laugh={value:0};
  const pitch={value:0},grip={value:0};
  const coatShader=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    coatShader(shader);
    Object.assign(shader.uniforms,{gaze,blink,smile,laugh,pitch,grip});
    shader.vertexShader='attribute vec4 rest; varying vec4 vRest;\n' + shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;');
    shader.fragmentShader=features + shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float h=vRest.y-2.15;
        float x=vRest.x/.944;
        float belly=x*x+(h>0. ? pow(h,1.72) : pow(-h/.65,2.25));
        float edgeZ=.26+.235*smoothstep(0.,.63,h);
        float cream=cover(belly-1.,.095)*smoothstep(edgeZ-.098,edgeZ+.061,vRest.z)*
                    (1.-smoothstep(.12,.62,vRest.w));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.85,.712)*diffuseColor.r,cream);
        if(grip>0. && vRest.w<.05 && vRest.z>.28) {
          vec2 palm=vec2((abs(vRest.x)-.35+.14*max(pitch,0.))/.40,
                         (vRest.y-1.99+.088*max(pitch,0.))/.194);
          diffuseColor.rgb*=1.-grip*vec3(.31,.40,.49)*exp(-dot(palm,palm));
        }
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
  return (look,closed,open,pose)=>{
    gaze.value.set(look.x*.125,look.y*.103);
    blink.value=closed;
    smile.value=open;
    laugh.value=pose?.grin??0;
    pitch.value=pose?.pitch??0;
    grip.value=(pose?.hold??0)**5;
  };
}
