// 《雪人不在家》无声雪景。镜头从银杏叶出发，最后回到长椅。
(() => {
  'use strict';
  const {sin,cos,PI,min,max}=Math, W=1440,H=840;
  const frac=v=>v-Math.floor(v),rand=i=>frac(sin(i*471.761+91.3)*33287.319);
  const ease=(t,a,b)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
  function oval(c,x,y,a,b,col,theta=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,theta,0,2*PI);c.fill()
  }
  function fill(c,d,col){c.fillStyle=col;c.fill(new Path2D(d))}
  function glow(c,x,y,rx,ry,color){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function glint(c,x,y,k,col='#fff6cf'){
    c.save();c.translate(x,y);c.scale(k,k);
    fill(c,'M0 -1.47Q.06 -.13 1.15 0Q.06 .08 0 1.47Q-.08 .08 -1.15 0Q-.06 -.13 0 -1.47Z',col);c.restore()
  }
  function glaze(c,first,last){
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,first);g.addColorStop(1,last);
    c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  function transform(c,dx,dy,scale,draw){
    c.save();c.translate(dx,dy);c.scale(scale,scale);draw();c.restore()
  }
  function tracks(c,x,y,dx,dy,n,k,curve,opacity,reveal=1){
    for(let j=0;j<n;j++){
      const v=j/(n-1), bend=curve*sin(PI*v),a=Math.atan2(dy+curve*PI*cos(PI*v),dx);
      const fresh=ease(reveal*n-j,0,1);
      if(fresh>0)Art.prints(c,x+dx*v,y+dy*v+bend+(j%2?8:-8)*k,a,k,opacity*fresh)
    }
  }
  function petal(c,x,y,size,angle,depth=1){
    c.save();c.globalAlpha*=depth;Props.leaf(c,x,y,size,angle);c.restore()
  }
  function leafFlight(c,t,from,to,a,b,size,phase=0){
    const u=ease(t,a,b),arch=sin(PI*u);
    const x=(1-u)*from[0]+u*to[0]+arch*34*sin(6*u+phase);
    const y=(1-u)*from[1]+u*to[1]-arch*28;
    petal(c,x,y,size*(1-.08*arch),-.55+arch*1.3*sin(PI*2*u+phase)+.39*u);
    return [x,y];
  }
  // Only the current landscape and one tile of paper texture are cached.
  let landscape,scene=-1,paper;
  function paintGround(c,ch){
    c.lineJoin=c.lineCap='round';
    if(ch===0||ch===5){
      transform(c,-130,-35,1.06,()=>Art.school(c,0,true));
      glaze(c,ch===5?'#ffe0b788':'#f2ecdf71','#fff5e62e');
      Props.draw(c,'tree',735,270,303,2);
      Props.draw(c,'hedge',1416,315,315);
      fill(c,'M600 840L1440 429V512L788 840Z','#d5d8e240');
      Props.draw(c,'tree',1404,586,682,2);
      Props.draw(c,'drift',1392,605,201);
      Props.draw(c,'bench',1155,609,417);
      Props.draw(c,'drift',1332,633,123);
      if(ch===5){
        glow(c,1211,494,210,145,'#ffe5b245');
      }
    }else if(ch===1){
      transform(c,325,-20,.93,()=>Ch2.paint(c,3));
      glaze(c,'#ffebcb59','#fff0dc30');
      glow(c,1176,402,526,419,'#ffdaa66d');
      Props.draw(c,'tree',1381,477,490,1);Props.draw(c,'drift',1403,523,223);
      Props.draw(c,'hedge',743,367,181);
      tracks(c,715,779,126,-121,6,1.21,-13,.76);
    }else if(ch===2){
      transform(c,307,42,1,()=>Ch3.paint(c,8));
      glaze(c,'#27315a3b','#364a7f6a');
      fill(c,'M0 669Q411 699 787 600Q1008 547 1296 621L1440 660V840H0Z','#d1d4e9');
      fill(c,'M609 665Q1022 536 1440 703V840H317Z','#d9dcf0');
      tracks(c,724,815,185,-114,5,1.08,-9,.65);
      Props.draw(c,'drift',1434,696,184);
    }else if(ch===3){
      transform(c,76,-22,1.025,()=>Ch4.paint(c,11));
      glaze(c,'#fbe5f116','#6991c136');
      glow(c,1108,395,436,362,'#fff9e253');
      for(let j=0;j<46;j++){
        const x=719+rand(j+110)*705,y=271+rand(j+682)*515;
        oval(c,x,y,7+43*rand(j+145),.7+rand(j+369),'#fff5f251',-.015);
      }
      tracks(c,766,484,227,10,6,.86,14,.51);
    }else{
      transform(c,-97,175,.99,()=>Ch5.paint(c,12));
      glaze(c,'#22205112','#3f548c51');
      fill(c,'M0 663Q565 726 835 628Q959 582 1209 595Q1321 609 1440 648V840H0Z','#c7cee3');
      fill(c,'M430 775Q905 573 1156 630Q1245 650 1440 647V840H0Z','#d7d9ec');
      tracks(c,746,827,252,-141,6,1.08,-19,.72);
      glow(c,1075,204,284,170,'#f8d5b135');
    }
  }
  function backdrop(c,ch){
    if(!landscape)landscape=document.createElement('canvas');
    if(scene!==ch){
      scene=ch;landscape.width=W;landscape.height=H;
      paintGround(landscape.getContext('2d'),ch)
    }
    c.drawImage(landscape,0,0);
  }
  function bench(c,t,after){
    if(after){
      // The returning scene begins with the gift already waiting, then the
      // camera holds as the long trail of footprints comes into the light.
      const warm=ease(t,1.8,6.2), shine=.48+.52*warm;
      c.save();c.globalAlpha*=shine;
      glow(c,1134,308,438,402,'#ffc35b42');
      glow(c,1190,526,160,100,'#ffd58269');c.restore();
      const visible=ease(t,2.6,7.9);
      tracks(c,1029,644,480,173,12,1.28,-21,.94,.2+.8*visible);
      tracks(c,1166,639,382,88,13,.89,12,.92,.13+.87*visible);
      c.save();c.translate(1199,539);c.rotate(-.09);Ch5.envelope(c,0,0,118,0);c.restore();
      leafFlight(c,t,[1335,90],[1071,609],1.2,6.4,50,1.5);
      if(t>8.6){
        const shine=ease(t,8.6,10.1)*(1-.45*ease(t,11,14));
        c.save();c.globalAlpha*=shine;glint(c,1248,449,6,'#fff8cb');c.restore()
      }
      return;
    }
    // A little unhurried walk is followed by a look towards the real leaf;
    // the last gold of autumn settles beneath the bench.
    const walk=ease(t,.32,2.8),step=sin(PI*walk),lean=ease(t,2.9,4.65)*(1-ease(t,6.45,8.2));
    const x=763+walk*96+lean*10,y=696-walk*36;
    tracks(c,697,811,139,-154,7,1.15,-5,.77,.26+.74*walk);
    const landed=ease(t,2.35,4.3);
    c.save();c.globalAlpha*=landed*(.74+.18*sin(t*1.66));
    glow(c,1071,607,94,63,'#ffcf577b');
    oval(c,1075,620,28,6,'#a778492d',-.15);c.restore();
    const p=leafFlight(c,t,[1253,132],[1071,606],.4,3.45,50,.35);
    if(t<3.45){glint(c,p[0]+3,p[1]-13,3.5*sin(PI*ease(t,.35,3.6)),'#fff6bf')}
    c.save();c.translate(x,y);c.rotate(.008+.068*lean);
    Cast.snow(c,0,0,324,{dir:1,t,look:.23-.19*lean,walk:.67*step,phase:walk*12.4});c.restore();
    if(t>=3.45){
      const g=ease(t,3.45,4.6)*(1-ease(t,7.05,9.5));
      c.save();c.globalAlpha*=g;glint(c,1086,589,5+1.8*cos(t*1.7),'#fff6bf');c.restore();
    }
  }
  function cat(c,t){
    // The cat comes over, pauses, and leaves a warm little curve in the snow.
    const approach=ease(t,.25,2.4),turn=ease(t,2.85,3.58),away=ease(t,3.65,5.45);
    const search=ease(t,.7,2.95);
    const x=1262-133*approach+95*away,y=650+14*approach-23*away;
    const pace=sin(PI*approach)*.69+sin(PI*away)*.69;
    for(let i=0;i<7;i++){
      const v=i/6,fresh=ease(away*8-i,0,1);
      if(fresh<=0)continue;
      const px=1128+i*20, py=677+(i%2?11:0)-i*4;
      c.save();c.globalAlpha*=fresh;
      oval(c,px,py,5.7,6.4,'#c9bdaea3');
      for(let j=-1;j<=1;j++)oval(c,px+6.6-j*j*3.2,py+j*5,2.66,2.1,'#c9bdaea3');
      c.restore()
    }
    Cast.snow(c,822+85*search,660-13*search,314,
      {dir:1,t:t*.82,walk:.61*sin(PI*search),phase:search*10,look:.1+.06*cos(t*1.88),happy:t>4.2});
    // Pivot in one little bound. The profile turns through a short foreshortened
    // three-quarter pose, rather than just swapping frozen sprites.
    c.save();c.translate(x,y-7*sin(PI*turn));c.scale(1-.28*sin(PI*turn),1);
    Ch2.cat(c,0,0,161,{dir:turn>.5?1:-1,t,walk:min(1,pace+.32*sin(PI*turn)),happy:t>5.1});c.restore();
    leafFlight(c,t,[1188,91],[1089,697],.45,7.3,33,2.35);
  }
  function lantern(c,t){
    // Light belongs to the world: it grows across snow as the characters meet.
    const awake=ease(t,1.7,3.4);
    c.save();c.globalAlpha*=awake;
    glow(c,1110,626,373,131,'#ffcf8a95');
    glow(c,1117,367,338+14*sin(t*1.15),329,'#ffab5e5b');c.restore();
    if(awake<.999)Ch3.lantern(c,1070,604,211,false,t*.65);
    if(awake>0){
      c.save();c.globalAlpha*=awake;Ch3.lantern(c,1070,604,211,true,t*.65);c.restore()
    }
    const blue=ease(t,.8,3.38), red=ease(t,.25,2.3), green=ease(t,1.36,3.64);
    // Depth ordering remains by feet, and each approach ends in an individual stillness.
    Cast.snow(c,1340-80*blue,637,232,{style:2,dir:-1,t:t*.85,walk:.75*sin(PI*blue),phase:blue*11,look:.16,happy:t>4.18});
    Cast.snow(c,831+74*red,685-30*red,281,{dir:1,t,walk:.75*sin(PI*red),phase:red*10,look:.12,happy:t>4.06,carry:true});
    Cast.snow(c,1140-45*green,748-52*green,176,{style:1,dir:1,walk:.63*sin(PI*green),phase:green*9,look:.88,t:t*.84,happy:t>4.34});
    for(let j=0;j<8;j++){
      const u=frac(.054*t+rand(j+79)),x=1114+124*sin(6*u+4*j),y=459-249*u;
      c.save();c.globalAlpha*=awake*.82;glint(c,x,y,4.5*sin(PI*u),'#fff5c1');c.restore()
    }
  }
  function mirror(c,t){
    // One bow, then one greeting. The reflection echoes with an almost
    // imperceptible phase offset while the water settles.
    const bow=ease(t,.85,2.6)*(1-ease(t,5.35,7.4)),x=1060,y=504;
    function figure(time,dip,wave){
      c.save();c.rotate(.011+.112*dip);
      Cast.snow(c,0,0,286,{t:time*.70,look:.23-.17*dip,wave});
      c.restore();
    }
    const reflection=.71+.29*ease(t,.35,1.25),rt=max(0,t-.12);
    const reflected=ease(rt,.85,2.6)*(1-ease(rt,5.35,7.4));
    c.save();c.translate(x,y+8);c.transform(1,0,-.03+.019*sin(t*1.25),-.735,0,0);
    c.globalAlpha*=.43*reflection;figure(rt,reflected,rt>3.14&&rt<5.2);c.restore();
    for(let j=0;j<11;j++){
      const dx=33*sin(j*3.8+t*.64);
      oval(c,1066+dx,539+j*16,24+32*rand(j),1.05,'#e1e9fa62',.009*sin(j*2+t))
    }
    c.save();c.translate(x,y);figure(t,bow,t>3.14&&t<5.2);c.restore();
    const fall=ease(t,1.88,3.3);
    leafFlight(c,t,[1255,148],[1205,552],1.88,3.3,39,.9);
    if(fall>=1){
      for(let i=0;i<3;i++){
        const u=max(0,min(1,(t-3.15-i*.60)/3.1));
        if(u>0&&u<1){
          c.beginPath();c.ellipse(1205,557,15+u*119,4+u*24,0,0,PI*2);
          c.strokeStyle='rgba(248,247,255,'+(.68*sin(PI*u))+')';c.lineWidth=1.65;c.stroke();
        }
      }
      const a=(1-ease(t,6,7.25))*.68;
      c.save();c.globalAlpha*=a;glint(c,1220,549,4);c.restore()
    }
  }
  function skyMail(c,t){
    // The little constellation writes itself across the winter sky, one star
    // after another. The last glow falls onto the seal of the letter.
    const stars=[[987,134],[1062,152],[1142,169],[1195,137],[1220,208],[1269,189]];
    for(let j=1;j<stars.length;j++){
      const [x,y]=stars[j-1],[x2,y2]=stars[j],u=ease(t,1.03+j*.47,1.58+j*.47);
      if(u<=0)continue;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(x2-x)*u,y+(y2-y)*u);
      c.strokeStyle='#fbe2ac88';c.lineWidth=1.7;c.stroke()
    }
    stars.forEach(([x,y],j)=>{
      const u=ease(t,.75+j*.48,1.38+j*.48);
      c.save();c.globalAlpha*=u;
      glow(c,x,y,34,34,'#ffdd864c');glint(c,x,y,6.5+1.4*cos(j+t*1.4));c.restore()
    });
    const q=(t-.55)/2.45;
    if(q>0&&q<1){
      c.save(); c.globalAlpha*=sin(q*PI);
      const x=1360-q*655,y=24+q*212;
      const g=c.createLinearGradient(x,y,x+132,y-48);
      g.addColorStop(0,'#ffe5a9e0');g.addColorStop(1,'#ffe5a900');
      c.beginPath();c.moveTo(x,y);c.lineTo(x+132,y-48);c.lineWidth=2.1;c.strokeStyle=g;c.stroke();
      glint(c,x,y,7);c.restore()
    }
    const tilt=ease(t,.7,2.8)-ease(t,4.2,6.1),letter=ease(t,2.9,4.7);
    Cast.snow(c,1068,660,332,{dir:1,t:t*.65,look:.12+.67*tilt});
    // His twig supports the lower edge of the envelope; the letter is raised
    // as the stars arrive, without appearing to levitate beside him.
    const lx=1183+12*letter, ly=634-47*letter;
    c.beginPath();c.moveTo(1136,550);c.quadraticCurveTo(1150,ly-14,lx-23,ly+5);
    c.strokeStyle='#705047';c.lineWidth=3.1;c.stroke();
    c.save();c.translate(lx,ly);c.rotate(.18-.135*letter);
    c.save();c.globalAlpha*=letter*.88;glow(c,2,-46,158,126,'#ffe3a971');c.restore();
    Ch5.envelope(c,0,0,136,0);
    c.beginPath();c.moveTo(-29,4);c.lineTo(-21,-5);c.moveTo(-25,0);c.lineTo(-32,-3);
    c.strokeStyle='#705047';c.lineWidth=2.9;c.stroke();c.restore()
  }
  function finish(c,t,ch){
    // Near flakes drift faster than distant specks; sparse in the quiet
    // foreground where the poem will sit. No flashing or looping set piece.
    for(let j=0;j<87;j++){
      const k=rand(j+998),v=frac(rand(j+1724)+t*(.019+.047*k));
      const x=rand(j+72)*1549-58+29*sin(7*v+8*j)+t*1.98;
      const size=.7+2.65*k*k;
      const leftQuiet=x>65&&x<660&&v>.59&&v<.9;
      const a=(.25+.55*k)*(leftQuiet?.40:1)*(ch===5?1-.52*ease(t,5.2,12.5):1);
      oval(c,x,900*v-25,size,size*.91,'rgba(255,254,249,'+a+')');
    }
    for(let j=0;j<8;j++){
      const k=rand(j+178),v=frac(rand(j+933)+t*(.052+.026*k));
      const x=(j<3?10:870)+rand(j+781)*(j<3?120:620)+31*sin(v*4+k)+t*3.4;
      const y=960*v-60,r=3+k*4.2;
      glow(c,x,y,r*2.1,r*2.1,'#fff9ed40');
      oval(c,x,y,r*.77,r*.72,'#fff8ed75',.15*sin(v*6));
    }
    const g=c.createRadialGradient(1018,400,220,822,423,1190);
    g.addColorStop(0,'#30294500');g.addColorStop(1,'#30294521');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    if(!paper){
      const a=document.createElement('canvas');a.width=a.height=169;
      const p=a.getContext('2d'),d=p.createImageData(169,169);
      for(let i=0;i<d.data.length;i+=4){
        const u=rand(i+94)>.5;
        d.data[i]=u?255:64;d.data[i+1]=u?245:53;d.data[i+2]=u?234:50;d.data[i+3]=Math.floor(rand(i+730)*12)
      }
      p.putImageData(d,0,0);paper=a;
    }
    c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,W,H)
  }
  function draw(c,chapter,seconds,reduce=false){
    const t=reduce?(chapter===5?10.4:6.4):max(0,seconds||0);
    c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.lineJoin=c.lineCap='round';
    // Follow the action with one gentle camera move per chapter. Keep negative
    // space on the lower left and let the illustration itself fill the screen.
    const move=reduce?.58:ease(t,.1,chapter===5?13:8.0);
    const zoom=chapter===5?1.075-.055*move:1.012+.056*move;
    const xAnchor=chapter===3?.67:.65,yAnchor=chapter===4?.41:.53;
    c.save();c.translate(-W*(zoom-1)*xAnchor,-H*(zoom-1)*yAnchor);c.scale(zoom,zoom);
    backdrop(c,chapter);
    if(chapter===0||chapter===5)bench(c,t,chapter===5);
    else if(chapter===1)cat(c,t);
    else if(chapter===2)lantern(c,t);
    else if(chapter===3)mirror(c,t);
    else skyMail(c,t);
    c.restore();finish(c,t,chapter);c.restore()
  }
  window.WinterPlates={draw}
})();
