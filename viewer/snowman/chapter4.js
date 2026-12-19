// 第四章：雪地比赛、银杏压印、镜湖。坐标锚点均为落地中心。
(() => {
  'use strict';
  const ink='#393443', ivory='#fffaf1', dark='#4f4051', red='#c95543', tau=2*Math.PI;
  function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function tab(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  function poly(c,d,col,s,w=1){
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function oval(c,x,y,w,h,col,line,width=2,theta=0){
    c.beginPath();c.ellipse(x,y,w,h,theta,0,tau);
    if(col){c.fillStyle=col;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  function pen(c,x,y,X,Y,col,size=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=size;c.stroke()
  }
  function place(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w/100,w/100);c.lineJoin=c.lineCap='round'
  }
  function shine(c,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    poly(c,'M0 -1.5 Q.12 -.09 1 0Q.1 .14 0 1.5Q-.06 .12 -1 0Q-.1 -.1 0 -1.5',col);
    c.restore()
  }
  function pin(c,x,y,w,fallen=false){
    place(c,x,y,w);
    oval(c,0,1,fallen?119:55,13,'#686a9f49');
    if(fallen){c.translate(108,-49);c.rotate(-Math.PI/2)}
    const d='M-34 -3Q-54 -25 -43 -71C-37 -96 -19 -110 -20 -129C-19 -148 -35 -165 -29 -190C-22 -219 20 -222 29 -190C36 -165 18 -148 20 -127Q20 -110 39 -79Q59 -34 35 -3Q3 2 -34 -3Z';
    poly(c,d,'#fffdf7');
    poly(c,'M9 -210Q42 -183 13 -143Q4 -125 17 -96Q48 -37 15 -15Q5 -5 -38 -10L-34 -3Q5 1 35 -3C76 -62 4 -97 23 -149C31 -174 39 -202 9 -210Z','#cfdae7');
    poly(c,'M-27 -158Q1 -150 27 -158L23 -143Q-1 -135 -23 -143ZM-20 -132Q1 -124 20 -132L22 -117Q3 -110 -22 -117Z',red);
    poly(c,'M-36 -55Q-31 -88 -14 -95Q-22 -74 -24 -54Z','#f0eadf');
    poly(c,d,null,ink,5);
    c.restore()
  }
  function ball(c,x,y,w,angle=0){
    place(c,x,y,w);
    oval(c,0,0,55,9,'#74789962');
    c.translate(0,-49);
    oval(c,0,0,48,48,'#fffefa',ink,3.4);
    poly(c,'M-45 9Q-10 53 38 -9Q44 -19 42 -19Q56 10 31 34Q18 48 -6 46Q-38 41 -45 9Z','#c8d8e8');
    c.rotate(angle);
    poly(c,'M-37 4Q-39 -14 -22 -29M25 21Q18 30 7 32',null,'#8eaac9',5);
    oval(c,5,-20,3,4,'#a2b7cc');oval(c,15,-14,2.8,3,'#7794b6');
    oval(c,-13,11,5,3,'#a1bacf',null,0,-.8);
    c.restore()
  }
  function stamp(c,x,y,w){
    place(c,x,y,w);
    oval(c,-4,-2,59,9,'#7661874f');
    poly(c,'M-42 -1V-14H42V-1Z','#a63435',ink,3);
    poly(c,'M-48 -12L-46 -40L-36 -49H36L46 -40L48 -12Z','#b9593e',ink,3);
    poly(c,'M-47 -38L-36 -49H36L47 -38Z','#eb9860');
    rect(c,-43,-30,86,4,'#de8150');rect(c,-38,-22,22,3,'#efb870');
    poly(c,'M-24 -49Q-9 -69 -21 -84C-42 -102 -19 -128 1 -124C20 -126 43 -101 21 -84Q9 -69 24 -49Z','#803d36',ink,3.4);
    poly(c,'M-16 -53Q-4 -72 -15 -88Q-30 -101 -11 -114Q-6 -117 1 -117Q-15 -104 -5 -93Q3 -79 -6 -54Z','#c66947');
    tab(c,-24,-55,48,9,3,'#ffc568');
    c.restore()
  }
  function mirror(c,x,y,w,t=0){
    place(c,x,y,w);oval(c,0,-2,59,11,'#61609554');
    poly(c,'M-46 -3L-45 -91L-40 -112L-33 -93V-27L-24 -8L-24 -3ZM46 -3L45 -91L40 -112L33 -93V-27L24 -8L24 -3Z','#8e6c79',ink,3.2);
    pen(c,-40,-21,40,-21,'#624455',6);
    for(const k of [-1,1])oval(c,k*42,-90,7,7,'#efb658',ink,2.5);
    oval(c,0,-90,43,65,'#f2be73',ink,3.4);
    oval(c,0,-90,37,59,'#a4d1ed','#905264',2.4);
    c.save();c.clip();c.translate(5*Math.sin(t*1.7),0);
    poly(c,'M-70 -47L5 -162H27L-48 -47ZM-45 -42L30 -157H37L-38 -42ZM-26 -30L49 -145H79L4 -30Z','#e6f4f7ae');
    c.restore();
    poly(c,'M-10 -153L0 -164L10 -153L0 -142Z','#ffdc88',ink,2.3);
    shine(c,-20,-110,6+Math.sin(2*t)*2,'#fffbe7');shine(c,16,-72,3.5,'#fffbe7');
    c.restore()
  }
  function sky(c,top,bottom){
    const sky=c.createLinearGradient(0,-55,0,179);
    sky.addColorStop(0,top);sky.addColorStop(1,bottom);rect(c,-1300,-1150,4200,1380,sky)
  }
  function windows(c,x,y,w,h,wall,pane){
    rect(c,x-5,y-6,w+10,h+10,wall);
    rect(c,x,y,w,h,'#5f5965');rect(c,x+4,y+4,w-8,h-8,pane);
    rect(c,x+w/2-1.5,y,3,h,'#5f5965');rect(c,x,y+h*.36,w,3,'#5f5965');
    rect(c,x-7,y+h,w+14,6,'#ead2bd');rect(c,x-8,y+h-1,w+16,3,'#fffcf3')
  }
  function crowd(c,x,y,k,n){
    c.save();c.translate(x,y);c.scale(k,k);
    const col=['#cf5a40','#489792','#55577a','#e49a2f'][n%4];
    const d=n%2?1:-1;
    c.scale(d,1);c.rotate(.065*Math.sin(n*2.7));
    oval(c,0,-12,18,17,ivory,dark,1.7);
    oval(c,0,-39,15,14,ivory,dark,1.65);
    poly(c,'M-13 -29Q-4 -26 12 -28L16 -22Q2 -18 -13 -21Z M-12 -26L-16 -10L-10 -8L-5 -24Z',col,dark,1.25);
    for(const a of [-1,1]){
      if(n%3===1)poly(c,a>0?'M6 -39Q8 -42 11 -39':'M-5 -39Q-3 -42 -1 -39',null,dark,1.6);
      else oval(c,a*6+3,-39,1.6,1.9,ink)
    }
    poly(c,'M5 -37L16 -35L5 -33Z','#f39130');
    if(n%3!==2){
      poly(c,'M-15 -45Q-14 -59 -4 -60Q9 -61 14 -47Z',col,dark,1.35);
      tab(c,-16,-49,31,5,2,col);oval(c,-5,-61,4,4,ivory,dark,1.3)
    }else Props.leaf(c,-4,-59,18,-.4);
    if(n%4===1){
      poly(c,'M14 -17L28 -29L35 -26M28 -29L30 -34 M-17 -18L-26 -30L-32 -28M-26 -30L-26 -36',null,'#594457',2.5)
    }
    c.restore()
  }
  function festival(c){
    sky(c,'#8bbfdd','#fff0d2');
    for(let j=-5;j<=10;j++){
      c.save();c.translate(j*305+49,44+Math.sin(j*2)*35);
      poly(c,'M-8 18Q16 8 29 13Q47 -11 67 -3Q89 -27 118 -8Q134 -1 137 9Q154 3 174 20Z','#fffae9ba');c.restore();
    }
    for(let j=-12;j<=22;j++){
      const x=j*120+18,top=80+Math.cos(j*3)*19;
      rect(c,x,top,122,72,'#97acb9');rect(c,x,top,124,4,'#e2e2e0');
      for(let k=0;k<5;k++)rect(c,x+k*21+8,top+12,15,21,'#819ca9')
    }
    for(let j=-3;j<=6;j++){
      const x=j*462+11;
      rect(c,x,104,455,79,'#6e859a');
      rect(c,x,103,455,6,'#fffaf3');rect(c,x,141,455,6,'#eee9e7');
      for(let n=0;n<15;n++){
        const dx=x+7+n*30;
        for(let m=0;m<2;m++){
          tab(c,dx,112+m*37,23,21,3,n%8<4?'#5d949e':'#cf8058');rect(c,dx,112+m*37,23,4,'#f5efe7');
        }
      }
      for(let n=0;n<6;n++)rect(c,x+455,103+n*12,22,6,'#cfd6dd');
    }
    // Spectators are part of the static illustration, not pickup targets.
    for(let j=-9;j<=20;j++){
      const x=j*152+12;
      for(let i=0;i<3;i++){
        const q=32+j*3+i;
        if((q%7)!==1)crowd(c,x+44*i,173+2*Math.sin(q*1.5),.8+.14*Math.cos(q),q);
      }
    }
    rect(c,-1300,166,4200,39,'#ba624e');
    for(const x of [-1155,-665,-175,315,805,1295,1785,2275]){
      pen(c,x,18,x,179,'#58596a',5);oval(c,x,16,6,6,'#ca7e48');
      c.save();c.translate(x,20);poly(c,'M0 0Q17 8 34 4T72 8L63 22L72 41Q54 32 35 37Q17 40 0 31Z','#c64f3f');
      poly(c,'M15 9L22 16L30 10L24 18L31 26L21 21L14 27L17 19Z','#ffe69d');
      poly(c,'M0 12Q240 102 490 12',null,'#635059',2.3);
      for(let n=0;n<15;n++){
        const p=(n+1)/16,u=490*p,v=12+180*p*(1-p);
        c.save();c.translate(u,v);c.rotate(Math.atan(.36*(1-2*p)));
        poly(c,'M-12 0H12L2 22Z',['#da563e','#f7bd55','#478985','#fff5db'][n%4]);c.restore()
      }
      c.restore();
    }
    rect(c,-1300,171,4200,6,'#d47b5d');rect(c,-1300,185,4200,3,'#eeb89c');
    rect(c,-1300,200,4200,1720,'#fcf5ea');
    for(let j=-9;j<=20;j++){
      const x=j*154;
      oval(c,x,211,108,10,'#c4c9db');
      oval(c,x,200,114,11,'#fff9f2');
      oval(c,x+52,194,44,12,'#fff9f2');
    }
    for(let j=0;j<64;j++){
      const x=(431*j+25)%1693-145, y=224+(j*179)%584;
      if(x>230&&x<1180&&y>288&&y<735)continue;
      oval(c,x,y,10,2.5,'#ded9db');
      if(j%3===0)pen(c,x-3,y-6,x+2,y-2,['#d87a58','#7ea7a2','#edbb6e'][j%5%3],4)
    }
    rect(c,-1300,833,4200,29,'#d6896b');rect(c,-1300,850,4200,3,'#f7d9bd')
  }
  function ginkgo(c){
    rect(c,-1300,-1100,4200,3100,'#f9f3e8');
    for(let j=-4;j<=7;j++){
      const x=j*339;
      rect(c,x,-1030,348,1235,'#c26348');rect(c,x,-159,343,360,'#c96950');
      rect(c,x,22,341,9,'#aa5344');rect(c,x,19,341,8,'#f4d1ac');
      rect(c,x,175,342,34,'#d6c6ba');
      for(let i=0;i<3;i++){
        windows(c,x+20+i*108,53,70,97,'#e9c6a9',i===0?'#bbcad2':'#93a3b9');
        windows(c,x+20+i*108,-112,70,110,'#dbbaa8','#95a8ba');
      }
      rect(c,x+321,-200,17,371,'#b95844');rect(c,x+320,-200,9,371,'#da805b');
    }
    c.save();c.translate(722,204);
    rect(c,-159,-342,318,336,'#b95b41');
    poly(c,'M-125 -17V-91A125 125 0 0 1 125 -91V-17Z','#eed7b5');
    poly(c,'M-102 -17V-85A102 102 0 0 1 102 -85V-17Z','#614849');
    poly(c,'M-94 -89A94 91 0 0 1 94 -89Z','#9aabb8');
    for(let i=-3;i<=3;i++){
      const a=i*.425;
      pen(c,0,-86,Math.sin(a)*94,-86-Math.cos(a)*92,'#634949',5)
    }
    for(let i=0;i<6;i++){
      const x=-91+i*31;
      rect(c,x,-81,26,48,'#eeb37f');rect(c,x,-81,26,16,'#ffdca2');
      if(i===2||i===3)rect(c,x+(i===2?22:2),-54,3,15,'#ffd87e')
    }
    for(let n=0;n<4;n++){
      const w=122+9*n;
      rect(c,-w,-18+n*8,2*w,9,'#c7b4a5');rect(c,-w,-19+n*8,2*w,4,'#efe2d3')
    }
    for(let j=0;j<2;j++){
      c.save();if(j)c.scale(-1,1);
      rect(c,127,-359,21,326,'#efcfad');rect(c,119,-49,36,46,'#d8c0ae');rect(c,118,-54,39,8,'#fbe6ca');
      c.restore()
    }
    c.restore();
    for(let i=-14;i<29;i++){
      const x=i*103;if(Math.abs(x-720)<179)continue;
      oval(c,x,217,82,8,'#ccc9cf');oval(c,x,208,85,10,'#ede8e2');
      for(let n=0;n<3;n++){
        oval(c,x-35+n*34,195+Math.cos(i+n)*5,26,17,'#768476');
        oval(c,x-35+n*34,186+Math.cos(i+n)*5,25,10,'#faf6ed')
      }
    }
    for(let i=-2;i<5;i++){
      for(let side of [-1,1]){
        c.save();c.translate(i*1440+(side>0?98:1342),216);c.scale(side,1);
        oval(c,-9,1,88,13,'#b9bfd45d');
        poly(c,'M-32 2Q-12 -11 -14 -76Q-23 -127 -91 -148L-112 -189L-107 -191L-82 -159L-33 -141L-5 -113L4 -200L-7 -288H9L27 -218Q60 -157 98 -152L103 -145Q57 -143 26 -171Q8 -135 11 -95Q85 -162 161 -163L189 -187L197 -186L178 -161L244 -185L248 -178L184 -147Q105 -154 52 -111Q-10 -63 24 1Z','#4b3940');
        poly(c,'M68 -122Q133 -103 206 -136L228 -139L262 -184M152 -118L187 -96L250 -92M207 -136L234 -117L288 -124L337 -171L342 -205M277 -120L305 -86H353L390 -99L436 -72M408 -85L454 -119L479 -165M454 -119L516 -110M123 -161L190 -214L213 -238M88 -150L113 -207L134 -217M-12 -126L-21 -216L-52 -252M-73 -144L-74 -183L-127 -235',null,'#4b3940',5.8);
        poly(c,'M198 -93L224 -67M123 -117L130 -87M410 -87L403 -64M290 -123L284 -90M322 -160L365 -142M191 -176L210 -154M150 -172L144 -194M65 -158L53 -196M369 -96L351 -130M349 -86L355 -62M303 -86L325 -64',null,'#4b3940',3.5);
        for(const [x,y] of [[120,-115],[214,-76],[285,-92],[350,-68],[412,-77],[455,-116],[374,-95],[361,-144],[198,-175],[105,-177],[142,-199],[29,-173],[64,-131],[-74,-155],[491,-119],[167,-118],[248,-127],[114,-205],[56,-176],[320,-152]]){
          Props.leaf(c,x+3,y+15,24+5*Math.sin(x),Math.PI+Math.cos(x)*.44);
          Props.leaf(c,x-12,y+10,18,Math.PI-.8);
        }
        poly(c,'M-44 1Q-37 -7 -27 -5Q-14 -18 -3 -10Q15 -15 34 -3Q9 6 -44 1','#fffdf6');
        c.restore()
      }
    }
    for(let i=0;i<65;i++){
      const x=i*491%1533-56,y=240+i*313%594;
      if(x>198&&x<1230&&y<774)continue;
      oval(c,x,y,10,3,'#d6d2d044');if(i%2)Props.leaf(c,x,y-4,12+i*3%14,i*24.76)
    }
  }
  function fir(c,x,y,k,ink,white){
    c.save();c.translate(x,y);c.scale(k,k);
    poly(c,'M0 -100L-21 -55L-14 -55L-34 -27L-24 -27L-42 0H42L24 -27H34L14 -55H21Z',ink);
    poly(c,'M0 -100L-20 -56Q-5 -54 -2 -60Q7 -54 20 -56ZM-22 -41L-34 -27Q-22 -21 -8 -30Q9 -20 14 -27Q29 -22 34 -27L24 -39Q12 -35 0 -41Q-8 -35 -22 -41Z',white);
    c.restore()
  }
  function redClock(c){
    c.save();c.translate(728,200);
    rect(c,-167,-80,334,76,'#9d6c77');
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      for(let i=0;i<4;i++){
        const x=68+24*i;
        rect(c,x,-62,15,46,'#66536b');rect(c,x+2,-58,11,37,'#f7c587');rect(c,x+2,-48,11,2,'#916869');
      }
      poly(c,'M37 -99L142 -96L179 -77H40Z','#5e526e');
      poly(c,'M46 -103L147 -101L178 -79L104 -90H39Z','#efdfea');
      c.restore()
    }
    rect(c,-48,-155,96,149,'#ab7482');rect(c,-52,-156,103,7,'#f8e5d8');
    poly(c,'M-59 -151L-36 -179L-12 -184L-1 -200L12 -184L36 -179L58 -151Z','#544c68');
    poly(c,'M-57 -155L-37 -181L-14 -186L-1 -202L-5 -181L-28 -174L-40 -159ZM22 -179L39 -181L56 -156L37 -175Z','#f7e6ea');
    for(const x of [-44,35])rect(c,x,-146,9,141,'#efccc4');
    oval(c,0,-116,26,26,'#fff2cb','#77536c',4);
    for(let i=0;i<12;i++){
      const a=tau*i/12;oval(c,Math.sin(a)*21,-116+Math.cos(a)*21,1.4,1.4,'#916a75')
    }
    poly(c,'M-10 -122L0 -116L8 -130',null,'#63485f',3);
    rect(c,-48,-85,95,6,'#efccc4');
    poly(c,'M-23 -8V-45A23 23 0 0 1 23 -45V-8Z','#f3bd90','#795368',4);
    rect(c,-2,-61,4,54,'#795368');rect(c,-20,-38,40,4,'#795368');
    c.restore()
  }
  function lake(c){
    sky(c,'#8b94cb','#f9cad6');
    oval(c,1004,87,51,51,'#ffe3bf');
    for(let i=-6;i<11;i++){
      const x=i*285+32;
      c.save();c.translate(x,100+Math.cos(i*2)*19);
      poly(c,'M-153 8L-89 14L-74 3H-23Q-2 -16 40 -3Q76 -3 80 2L125 8Z','#f8ccd9');
      c.restore()
    }
    for(let i=-3;i<7;i++){
      c.save();c.translate(i*483,158);
      poly(c,'M-80 30Q14 0 96 -41Q164 -66 244 -17Q288 -53 373 -12Q482 -66 568 -13V68H-79Z','#a897bf');
      poly(c,'M-40 33Q72 -16 167 7Q221 -15 286 6Q421 -23 502 21V58H-40Z','#8c89ab');
      c.restore()
    }
    for(let i=-22;i<47;i++){const x=i*59+15;fir(c,x,189,.46+Math.sin(i*56)*.2,'#837e9f','#d9cce1')}
    redClock(c);
    for(let i=-27;i<54;i++){
      const x=i*51+21;
      if(Math.abs(x-729)>124)fir(c,x,201,.61+.26*Math.sin(i*52),'#605f82','#ecdce7')
    }
    const ice=c.createLinearGradient(0,210,0,859);
    ice.addColorStop(0,'#bbc7e7');ice.addColorStop(.45,'#c8c9ea');ice.addColorStop(.57,'#d8d0eb');ice.addColorStop(1,'#b7c8e5');
    rect(c,-1300,190,4200,1860,ice);
    c.save();c.globalAlpha=.14;c.translate(0,313);c.scale(1,-.56);redClock(c);
    for(let i=-28;i<54;i++){const x=i*51+12;if(Math.abs(x-729)>124)fir(c,x,201,.59+.24*Math.sin(i*52),'#656289','#efe0ea')}
    c.restore();
    for(let i=0;i<11;i++){
      rect(c,548+i*7,223+i*7,260-10*i,2+i*.39,'#cad0eb');
      rect(c,927+i*9%100,232+i*18,156-i*11,3+i%3,'#ffe1d581')
    }
    for(let i=-12;i<27;i++){
      const x=i*114;
      oval(c,x,205,98,12,'#9194ba');oval(c,x,200,104,12,'#efe9f2');
      oval(c,x+26,193,46,14,'#efe9f2');
    }
    for(let i=0;i<76;i++){
      const x=i*387%1739-90,y=224+i*193%593;
      const w=6+i*51%72;
      pen(c,x,y,x+w,y+1.5,'#f5eef954',i%3+1.4);
      if(i%6===0)shine(c,x+w+6,y-5,3.8,'#fffdef')
    }
    for(let p=-3;p<8;p++){
      c.save();c.translate(p*425,520);
      poly(c,'M-5 -1Q130 -10 217 0T430 -1Q325 20 220 7T-5 -1Z','#e0d8ee');
      pen(c,6,0,107,-2,'#fff5f67d',3.6);
      c.restore()
    }
    for(let i=-12;i<27;i++){
      const x=i*128;
      oval(c,x,863,113,46+Math.sin(i*3)*14,'#a6b6d8');
      oval(c,x,875,117,51+Math.sin(i*3)*14,'#e8e6f4')
    }
    rect(c,-1300,862,4200,1060,'#e8e6f4')
  }
  function paint(c,idx){
    c.save();c.lineCap=c.lineJoin='round';
    if(idx===9)festival(c);
    else if(idx===10)ginkgo(c);
    else lake(c);
    c.restore()
  }
  window.Ch4={paint,pin,ball,stamp,mirror}
})();
