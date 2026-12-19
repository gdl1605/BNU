// 雪人不在家 · 人物原画与关节动画。所有坐标均相对脚底，h 包含头顶的银杏。
(() => {
  'use strict';
  const ink = '#383339', coal = '#302c31', milk = '#fffaf4',
        frost = '#e8e9f1', gold = '#efab31', twig = '#704332';
  const {sin, cos, PI, abs, max, min} = Math;
  const paths = new Map();
  const clamp = n => min(1, max(0, n));
  function shape(c, d, fill, stroke = null, width = 1.9, cache = true) {
    let p = cache && paths.get(d);
    if (!p) { p = new Path2D(d); if (cache) paths.set(d, p); }
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(c, x, y, rx, ry, color, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, PI * 2);
    c.fillStyle = color; c.fill();
  }
  function stroke(c, color, w) {
    c.strokeStyle = color; c.lineWidth = w; c.stroke();
  }
  function fan(c, x, y, s, angle) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(s, s);
    shape(c, 'M0 0Q-1 -20 -26 -25Q-32 -26 -36 -25Q-37 -35 -30 -40L-26 -40L-26 -43Q-23 -46 -16 -46L-12 -39L-13 -48Q-8 -49 -5 -48Q10 -49 16 -37Q-2 -32 0 0Z', gold);
    shape(c, 'M-1 -8Q-7 -31 -28 -37Q-10 -34 -1 -8M-1 -13Q-6 -38 7 -43Q-2 -35 -1 -13', '#f6bd49');
    shape(c, 'M0 0Q-1 -12 -9 -22', null, '#e79229', 1.3);
    c.restore();
  }
  const scarves = [
    ['#be5947','#a9483c','#693939','#d36e55'],
    ['#4e9793','#3a7979','#335457','#73b1a6'],
    ['#596e95','#435778','#353e54','#7e92b7']
  ];
  function scarf(c, o, wind, swing, width) {
    const [cloth, shade, hem, light] = scarves[o.style] || scarves[0];
    // The two fringed ends trail the neck at different speeds.
    function tail(x, y, len, w, turn, bend, back) {
      c.save(); c.translate(x, y); c.rotate(turn);
      const off = bend * .45;
      c.beginPath(); c.moveTo(-w/2, 0);
      c.bezierCurveTo(-w/2 + off, len*.45, -w/2 - off, len*.56, -w/2 + bend, len);
      c.quadraticCurveTo(bend, len+1.5, bend+w/2, len);
      c.bezierCurveTo(w/2 - off, len*.59, w/2 + off, len*.35, w/2, 0);
      c.closePath(); c.fillStyle = back ? shade : cloth; c.fill();
      stroke(c, hem, width*.68);
      c.beginPath(); c.moveTo(w/2-3, 5);
      c.bezierCurveTo(w/2+off-3, len*.35, w/2-off-4, len*.59, bend+w/2-4, len-3);
      stroke(c, back ? cloth : light, 1.3);
      for (let i=0; i<5; i++) {
        const a = bend + (i-2) * (w-3) / 4;
        c.save(); c.translate(a, len);
        c.rotate(-.07 * (i-2) - bend*.023 + .065*sin(swing+i));
        shape(c, 'M-1.5 0L-2.9 12Q0 13 2.9 12L1.5 0Z', back ? shade : cloth, hem, .72);
        c.restore();
      }
      c.restore();
    }
    if (wind > .12) tail(-32, -128, 9 + 41*wind, 24, wind*(1.42+.17*sin(swing)), 7*wind*sin(swing+1.5), true);
    if (!o.back || wind > .15)
      tail(21-39*wind,-124,61+wind*19,40, .06 + 1.72*wind, 1.5*sin(swing)+12*wind*sin(swing+2.3),false);
    shape(c, 'M-48 -148C-54 -147 -57 -138 -53 -130C-57 -123 -54 -116 -49 -114C-20 -99 28 -102 58 -121Q66 -127 61 -139Q66 -150 56 -155Q11 -140 -48 -148Z', cloth, hem, width*.82);
    shape(c, 'M-53 -131C-49 -113 2 -104 42 -120Q26 -111 8 -109Q-35 -104 -50 -118Q-55 -120 -53 -131Z M59 -131Q56 -130 49 -130Q59 -133 60 -138Z', shade);
    shape(c, 'M-44 -138Q-28 -132 0 -134M12 -135Q38 -138 53 -146', null, light, 1.5);
  }
  function snow(c,x,y,h,o={}) {
    if (!(h>0)) return;
    const t=o.t || 0, p=o.phase ?? t*10, f=clamp(o.freeze||0), go=1-f,
          w=clamp(o.walk||0)*go, k=h/242, width=max(1.95,min(4.1,.93/k)),
          side=o.dir<0 ? -1 : 1, joy=+!!o.happy * go,
          beat=sin(p), air=w*beat*beat, lift=air*10 + joy*3*(1+sin(t*6)),
          flex=(w*.037*cos(2*p)+joy*.02*cos(t*6)+go*.005*sin(t*2.4)),
          wind=clamp(w*(.83+.08*sin(p-1.3))+.023*go*(1+sin(t*1.9)) + .023*sin(t*2.3)),
          swing=t*3.5 + w*(p*.45);
    c.save(); c.translate(x,y); c.scale(side*k,k);
    c.lineCap=c.lineJoin='round';
    oval(c,-13, -4,83-air*12,14-air*3,'rgba(90,106,153,.22)');
    oval(c,1, -3,57-air*10,6,'rgba(79,89,135,.14)');
    c.translate(0,-lift);
    c.scale(1+flex,1-flex);
    c.rotate(w*(.088+.05*beat)+go*.012*sin(t*1.95));
    const branch=(left,handX,handY,raised)=>{
      c.save(); c.translate(handX,handY);
      if (!left) c.scale(-1,1);
      if (raised) c.rotate(.45*sin(t*9)*go+.28);
      shape(c, 'M5 7Q-4 -4 -12 -18M-7 -11L-16 -14M-10 -15L-9 -22',null,twig,width*1.18);
      if (left && o.carry) fan(c,-11,-15,.92,-.25+.14*sin(swing)*go);
      c.restore();
    };
    // Far twig moves behind the belly. Holding still hides it in profile.
    if (o.wave || joy || w>.01) {
      const high=o.wave||joy;
      const dx=high ? 81+6*sin(t*7)*go : 61+13*cos(p)*w;
      const dy=high ? -116-8*cos(t*7)*go : -71+18*sin(p)*w;
      c.beginPath();c.moveTo(43,-91);c.quadraticCurveTo(65,-83,dx,dy);
      stroke(c,twig,width*1.18);
      branch(false,dx,dy,high);
    }
    const belly='M-48 -118Q-62 -103 -63 -88Q-64 -77 -56 -69C-79 -49 -70 -16 -49 -5C-29 2 27 3 49 -5C65 -14 75 -33 68 -54Q60 -71 59 -85Q56 -105 49 -119Q0 -135 -48 -118Z';
    shape(c,belly,milk);
    if (lift>0) {
      c.save(); c.globalAlpha*=clamp(lift*.2);
      shape(c,'M-49 -5C-29 2 27 3 49 -5',null,ink,width*.76); c.restore();
    }
    shape(c,'M-47 -114C-68 -95 -58 -80 -52 -71Q-61 -54 -58 -37C-51 -10 3 -6 29 -8Q52 -9 63 -23Q55 -4 39 -3Q-12 3 -49 -5Q-84 -27 -56 -69Q-69 -86 -47 -114Z',frost);
    shape(c,'M-43 -113C-19 -89 36 -95 51 -109L49 -119Z','#e6e5eb');
    shape(c,'M-49 -5C-70 -16 -79 -49 -56 -69C-64 -77 -66 -100 -48 -118Q0 -135 49 -119Q56 -105 59 -85Q60 -71 68 -54C75 -33 65 -14 49 -5',null,ink,width);
    scarf(c,o,wind,swing,width);
    // A bent twig hand tucks the second fan behind the back.
    const handX=-57 - 12*w*cos(p) - joy*13, handY=-70+11*w*sin(p)-joy*6+16*wind;
    c.beginPath(); c.moveTo(-33,-89); c.quadraticCurveTo(-49,-75,handX,handY);
    stroke(c,ink,width);
    branch(true,handX,handY,false);
    // Overlapping head and scarf form a single rounded silhouette.
    c.translate(1,-143);
    c.rotate(-.065-.032*go*sin(2.2*t)+w*.08*sin(p-.72)-.12*joy+.085*f);
    c.translate(0,-joy*2.1-1.1*air);
    const head='M-52 -6C-63 -26 -44 -61 -16 -68C13 -77 43 -66 54 -41Q62 -23 55 -8Q-4 20 -52 -6Z';
    shape(c,head,milk);
    shape(c,'M-46 -46C-55 -21 -45 -2 -8 1C9 3 23 1 45 -4Q-6 19 -52 -6Q-61 -23 -46 -46Z',frost);
    shape(c,head,null,ink,width);
    if (!o.back) {
      const turn = clamp(o.look||0);
      const focus = 1-2*turn;
      const blink = sin((t+(o.style||0)*.78)*1.83)>.993 && go>.4;
      for(const i of [-1,1]){
        const ex=23*focus+i*(17-4*abs(focus)),ey=-30-3*focus*i;
        if (joy>.45) {
          c.beginPath(); c.moveTo(ex-4.2,ey+1);
          c.quadraticCurveTo(ex,ey-6,ex+4.2,ey+1); stroke(c,coal,2.9);
          oval(c,ex+5*i,ey+8,6,3,'#f7d9c6');
        } else oval(c,ex,ey,3.6-.28*i*focus,blink?1.02:3.95-.25*i*focus,coal);
      }
      c.save(); c.translate(23*focus,-25);
      c.rotate(-.08*focus);
      c.scale(focus<0?-1:1,1);
      c.scale(.36+.64*abs(focus),1);
      shape(c,'M4 -1Q4 -5 8 -5L26 -3Q30 -2 26 0L9 5Q4 6 4 -1Z','#ee9638');
      shape(c,'M5 -3L26 -2L9 -1Q5 -1 5 -3Z','#f6b45b'); c.restore();
      if (joy>.45) { c.save();c.translate(20*focus,0);shape(c,'M-5 -13Q0 -8 5 -14',null,coal,1.7);c.restore(); }
    }
    if (o.style===1) {
      shape(c,'M-45 -53C-43 -75 -29 -87 -8 -88C15 -89 34 -75 39 -60Q2 -43 -45 -53Z','#519b98',ink,width*.85);
      oval(c,-10,-92,9,9,'#e5cda3');
      shape(c,'M-48 -60Q-9 -71 40 -63L42 -51Q1 -58 -47 -48Z','#76b5a9',ink,width*.85);
    } else if(o.style===2) {
      shape(c,'M-49 -34C-45 -82 20 -87 47 -47',null,ink,5);
      oval(c,-48,-32,11,16,'#475c79',.12);
      oval(c,-51,-31,8,13,'#788eb0',.12);
      oval(c,49,-39,6,11,'#556b8a',-.3);
    } else fan(c,0,-51,1.12,-.12+.11*sin(t*2.8)*go-.12*w*cos(p));
    c.restore();
  }
  const uniforms=[
    {coat:'#647287',dark:'#505d70',light:'#7b8ca2',bag:'#e9cbae',edge:'#b99379',pants:'#545663',hair:'#343138',neck:'#7a8ca3'},
    {coat:'#a96c53',dark:'#885441',light:'#c48c6b',bag:'#624c4c',edge:'#493b40',pants:'#494353',hair:'#4c3732',neck:'#f3cf9c'},
    {coat:'#4f7875',dark:'#43645e',light:'#759992',bag:'#d1b484',edge:'#967553',pants:'#484f59',hair:'#373039',neck:'#be6050'}
  ];
  function student(c,x,y,h,o={}) {
    if (!(h>0)) return;
    const t=o.t||0, k=h/293, p=o.phase ?? t*6.6, look=clamp(o.look||0),
          w=clamp(o.walk||0)*(1-clamp(o.freeze||0)), side=o.dir<0?-1:1,
          bob=3.5*w*sin(p*2-.45)+.66*sin(t*2.4),
          sw=sin(p)*w, back=!!o.back, u=uniforms[o.style]||uniforms[0],
          width=max(1.26,min(.95/k,3.4)), skin='#f2cfb7', edge='#3e3a44';
    c.save(); c.translate(x,y); c.scale(side*k,k); c.lineCap=c.lineJoin='round';
    oval(c,-8,-1,46,7.5,'rgba(80,95,142,.24)'); oval(c,5,-2,28,5,'rgba(65,71,119,.15)');
    // Separate swinging shins and shoes, with a planted sole on the support leg.
    for (const i of [-1,1]) {
      const stride=sw*i, lift=max(0,-cos(p)*i)*w, slide=back? .32:1,
            hip=i*(back?12:8), toe=hip+stride*37*slide,
            heel=-12-19*lift-(back?7*w+stride*7:0), knee=(toe+hip)*.5+lift*15*slide,
            ky=-60+bob*.55-lift*8, dark = i===-1, pant = dark?'#373540':u.pants;
      c.save();c.translate(toe,heel);c.rotate(lift*.65-.15*stride);
      shape(c,'M-7 -12L7 -12L7 6L-7 6Z','#e9e3dc',edge,width*.65);
      if(back&&lift>.47) {
        shape(c,'M-9 10Q-11 -1 -3 -2Q7 -4 10 6L12 21Q12 29 3 29C-4 29 -8 20 -9 10Z',coal,ink,width*.75);
        shape(c,'M-7 8Q-8 0 -3 0Q6 -2 8 7L10 22Q4 32 -3 20Z','#4e4750');
      } else {
        shape(c,'M-9 3Q-8 0 -3 1L8 1L16 5Q24 5 23 11Q21 14 -9 13Q-11 10 -9 3Z',coal,ink,width*.7);
        shape(c,'M-8 11L21 10',null,'#564f55',1.35);
      }
      c.restore();
      c.beginPath(); c.moveTo(hip-15,-111+bob);c.lineTo(hip+14,-111+bob);
      c.lineTo(knee+11,ky);c.lineTo(toe+10,heel-4);
      c.lineTo(toe-10,heel-5);c.lineTo(knee-11,ky);c.closePath();
      c.fillStyle=pant; c.fill(); stroke(c,edge,width*.58);
      c.beginPath();c.moveTo(knee-8,ky);c.lineTo(knee+7,ky-4);c.lineTo(knee+9,ky+1);
      c.fillStyle='rgba(33,32,42,.18)';c.fill();
    }
    c.translate(0,bob);
    c.rotate(.015*sw+.028*w);
    const across=back ? .06 : 1;
    // Far sleeve
    shape(c,'M-16 -239Q-27 -236 -33 -223L-52 -185Q-58 -177 -50 -170L-30 -157L-22 -191Z',u.dark,edge,width*.8);
    shape(c,'M-15 -244L18 -246Q40 -238 39 -216Q36 -193 35 -171L44 -96Q8 -88 -44 -96L-34 -178L-32 -211Q-33 -234 -15 -244Z',u.coat,edge,width*.8);
    shape(c,'M-32 -220Q-22 -184 -27 -161L-36 -96L-44 -97L-34 -176Z M33 -214Q26 -184 20 -178L25 -169Q34 -170 37 -166Z',u.dark);
    shape(c,'M-41 -99Q-17 -97 -4 -98 M26 -143L34 -132',null,u.light,1.35);
    if(!back) {
      shape(c,'M32 -217Q29 -188 34 -173L40 -104',null,u.dark,width);
      shape(c,'M7 -172L25 -152',null,u.dark,width*1.3);
    }
    if(!back) {
      // Near side of the backpack goes behind the arm in side view.
      c.save(); c.translate(-12,0);
      shape(c,'M-27 -211Q-24 -238 -5 -238Q16 -238 19 -201L12 -188Q10 -232 -6 -231Q-17 -231 -20 -210Z',u.bag,edge,width*.67);
      shape(c,'M-42 -210Q-40 -221 -19 -220L-6 -216Q1 -215 1 -197L1 -163Q0 -153 -13 -154L-47 -155Q-51 -168 -42 -210Z',u.bag,edge,width*.9);
      shape(c,'M-21 -218Q-11 -217 -11 -210L-15 -154L-4 -154L1 -160L1 -201Q0 -218 -21 -218Z',u.edge);
      shape(c,'M-43 -189L-20 -187 M-39 -187L-39 -182',null,edge,width);
      c.restore();
    }
    // Pocketed arm and shoulder.
    c.save(); c.translate(-across*25,0);
    shape(c,'M29 -234Q37 -233 41 -222L52 -185Q55 -179 50 -172L36 -151L24 -164L30 -179Q14 -217 29 -234Z',u.coat,edge,width*.8);
    shape(c,'M26 -162L34 -179L22 -207L29 -180L23 -165Z M34 -173L48 -179L39 -178Z',u.dark);
    shape(c,'M32 -231Q37 -228 39 -222L48 -195',null,u.light,1.7);
    c.restore();
    // Face turns in profile, led by the nose, followed by the gaze and shoulders.
    const gaze=1-2*look, turn=back?clamp((look-.12)*1.56):1;
    c.save();c.translate(4+sw*1.5+across*4,-270);
    c.rotate(-.03+sw*.04-.09*look);
    if(o.style===1) {
      c.save(); c.scale(gaze<0?-1:1,1); c.rotate(-.2+.14*w*sin(p));
      shape(c,'M-15 -9C-40 -15 -29 17 -45 27Q-18 31 -19 10L-10 0Z',u.hair,ink,width*.8);
      oval(c,-19,-4,4,4,'#e0b379'); c.restore();
    }
    shape(c,'M-8 11L11 7L10 27L-9 26Z',skin,edge,width*.6);
    if(turn>.01) {
      c.save();c.scale(gaze<0?-1:1,1);
      const amp=abs(gaze);
      shape(c,'M-17 -7Q-12 -19 8 -18Q23 -15 21 1L24 6L21 7Q22 20 10 21Q-11 23 -15 8Z',skin,edge,width*.7);
      oval(c,14,6,4.8,2.6,'#ebbaa3');
      const blink=sin((t+1.2)*1.94)>.991;
      oval(c,7+amp*8,1,1.72,blink?.7:2.21,coal);
      if(amp<.47) oval(c,-9+amp*8,1,1.72,blink?.7:2.21,coal);
      shape(c,'M11 -4L16 -5M16 12L19 12',null,edge,width*.87);
      shape(c,'M-21 6Q-27 -12 -14 -20Q-9 -24 -1 -22Q9 -22 14 -24L11 -21Q23 -18 24 -6Q14 -7 9 -12Q8 -8 2 -6L0 2L-7 2Q-8 14 -14 16L-18 11L-23 12Z',u.hair,coal,width*.7);
      oval(c,-3,5,4,5,skin); c.restore();
    }
    if(back&&turn<1) {
      c.save(); c.globalAlpha*=1-turn;
      shape(c,'M-18 3L-23 3L-16 -13Q-9 -26 4 -22Q10 -21 17 -23L15 -19Q27 -12 21 4L14 21L-8 21Q-19 18 -18 3Z',u.hair,coal,width*.82);
      oval(c,18,10,3,5,skin,.14); c.restore();
    }
    if(o.style===2) {
      shape(c,'M-24 -5Q-22 -25 -4 -25Q21 -26 23 -3Z','#ac6948',edge,width*.8);
      shape(c,'M-24 -10Q0 -13 24 -11L24 -3Q-1 -6 -24 -2Z','#d99457',edge,width*.65);
    }
    c.restore();
    shape(c,'M-17 -241L-15 -251Q-4 -257 22 -250Q27 -249 25 -238Q2 -243 -17 -241Z',u.neck,edge,width*.85);
    if(back) {
      c.save(); c.translate(-7+sw*1.1,bob*.27);
      shape(c,'M-21 -238L-14 -240L-7 -210L-15 -208Z M4 -212Q20 -243 30 -239L35 -234Q20 -230 11 -205Z',u.bag,edge,width*.8);
      shape(c,'M-10 -211L-9 -219Q-6 -223 3 -220L6 -211',null,u.bag,4);
      shape(c,'M-25 -204Q-24 -216 -10 -214L11 -213Q20 -212 21 -203L22 -164Q22 -155 15 -155Q-10 -153 -30 -157Q-34 -159 -25 -204Z',u.bag,edge,width*.86);
      shape(c,'M-25 -186L12 -185M6 -185L5 -181',null,edge,width);
      shape(c,'M-19 -210Q-14 -213 10 -210L17 -206',null,'rgba(255,251,238,.5)',2);
      c.restore();
    }
    c.restore();
  }
  window.Cast = {snow, student};
})();
