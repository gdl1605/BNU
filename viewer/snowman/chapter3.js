// 冬日校园 · 结冰的运动场、黄昏林荫道与迎新灯会
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const pencil = '#393743';
  const lanes = [[207,1350,310,42],[76,1124,452,44],[312,1366,594,46],[101,1230,736,44]];
  function onIce(x,y) {
    return lanes.some(([a,b,v,h]) => Math.hypot(x-Math.min(b-h,Math.max(a+h,x)),v-y)<=h);
  }
  function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function ellipse(c,x,y,rx,ry,fill,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=fill;c.fill();
  }
  function path(c,d,fill,line,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function stroke(c,x1,y1,x2,y2,col,w=1){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function round(c,x,y,w,h,rad,col){
    c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=col;c.fill();
  }
  function flare(c,x,y,rx,ry,rgb,alpha){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const f=c.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,'rgba('+rgb+','+alpha+')');
    f.addColorStop(1,'rgba('+rgb+',0)');
    rect(c,-1,-1,2,2,f);c.restore();
  }
  function star(c,x,y,w,color){
    c.save();c.translate(x,y);c.scale(w,w);
    path(c,'M-1 0Q-.1 -.05 0 -1.55Q.1 -.05 1 0Q.1 .05 0 1.55Q-.1 .05 -1 0',color);
    c.restore();
  }
  function place(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w/100,w/100);
    c.lineJoin='round';c.lineCap='round';
  }
  function duskSky(c,from,to){
    rect(c,-1250,-1220,4020,1440,from);
    const sky=c.createLinearGradient(0,-120,0,193);
    sky.addColorStop(0,from);sky.addColorStop(1,to);
    rect(c,-1250,-120,4020,338,sky);
  }
  function clouds(c,color){
    for(let i=-3;i<9;i++){
      const x=350*i+65,y=16+41*Math.sin(i*9);
      c.save();c.translate(x,y);
      path(c,'M-16 9Q9 -1 27 2Q43 -20 86 -12Q133 -31 176 -1Q198 -1 211 8Q91 14 -16 9Z',color);
      c.restore();
    }
  }
  function skyline(c,color,light,base,night=false){
    for(let i=-10;i<=18;i++){
      const x=i*152-19;
      const top=base-(68+17*Math.sin(i*12.4)+36*Math.cos(i*5));
      rect(c,x,top,135,base-top+12,color);
      rect(c,x+12,top-10,32,12,color);rect(c,x+108,top-16,7,24,color);
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        if(night&&(i+j*k+3*j)%5===1)rect(c,x+9+j*21,top+10+k*23,12,13,'#f4c48e');
        else if(top+26+k*23<base)rect(c,x+9+j*21,top+10+k*23,12,13,light);
      }
    }
  }
  function evergreens(c,y,dark,snow,scale=1){
    for(let i=-15;i<27;i++){
      const x=i*97+71;
      c.save();c.translate(x,y+3*Math.cos(i));c.scale(scale*(.9+.24*Math.cos(i*6.7)),scale*(.96+.23*Math.sin(i*8.1)));
      path(c,'M0 -117L-27 -67L-18 -69L-39 -37L-28 -38L-50 -7Q-1 4 50 -7L28 -38L39 -37L18 -69L27 -67Z',dark);
      path(c,'M0 -117L-28 -68Q-16 -66 -9 -75Q1 -63 17 -73L27 -67ZM-22 -62L-39 -37Q-30 -32 -13 -41Q-3 -33 13 -39Q26 -35 39 -37L27 -54Q14 -58 3 -51Q-9 -48 -22 -62',snow);
      c.restore();
    }
  }
  function stadium(c){
    duskSky(c,'#80b8d9','#e9f5fb');
    clouds(c,'#ffffff99');
    skyline(c,'#b1c7d5','#93aabf',173);
    evergreens(c,175,'#7e9ea3','#e3eef6',.79);
    for(const x of [147,561,1058,1358]){
      c.save();c.translate(x,172);
      rect(c,-4,-112,8,115,'#6c8396');
      rect(c,-37,-137,74,30,'#5d7487');
      for(let j=0;j<6;j++)for(let k=0;k<2;k++)ellipse(c,j*12-30,-130+14*k,4.5,5,'#f9f3d7');
      rect(c,-38,-140,76,4,'#fff8f1');c.restore();
    }
    // The stands have a snowy cantilevered roof and two entrances.
    for(const x of [-705,-220,267,754,1241,1728,2215]){
      c.save();c.translate(x,182);
      path(c,'M-95 -90H362L395 0H-114Z','#547b95');
      rect(c,-75,-100,5,87,'#526b80');rect(c,325,-100,5,87,'#526b80');
      for(let k=0;k<3;k++){
        rect(c,-100,-68+k*20,474,15,k%2?'#aec2cb':'#87aab9');
        rect(c,-99,-68+k*20,474,5,'#e6eef3');
        for(let j=0;j<22;j++){
          const xx=j*22-95;
          round(c,xx,-75+k*20,16,16,3,[ '#5c90a3','#5c90a3','#4c7f93','#4c7f93','#e5ae65','#e5ae65'][j%6]);
          round(c,xx-1,-76+k*20,18,5,3,'#eef5fc');
        }
      }
      path(c,'M-4 -83H49L57 0H-15ZM220 -83H272L281 0H212Z','#78929f');
      for(let k=1;k<7;k++)for(const dx of [0,224])rect(c,dx-4-k,-82+12*k,53+2*k,4,'#e6eef6');
      path(c,'M-94 -108L370 -101L381 -86H-110Z','#486278');
      path(c,'M-114 -102Q-50 -111 5 -107Q41 -113 83 -109Q189 -112 273 -107L373 -109L381 -96L248 -97Q224 -91 182 -96H-112Z','#f9f9f6');
      c.restore();
    }
    rect(c,-1250,162,4020,55,'#d28169');
    for(let i=0;i<3;i++)rect(c,-1250,170+i*16,4020,2,'#f0d6c7');
    rect(c,-1250,185,4020,5,'#516678');
    for(let j=-13;j<=27;j++)rect(c,j*103,184,4,37,'#536e83');
    for(let j=-10;j<=19;j++){
      const x=j*151;
      ellipse(c,x,222,100,9,'#c8d7e5');
      ellipse(c,x,214,93,12,'#fafafa');
      ellipse(c,x+45,210,32,16,'#fafafa');
    }
    for(let i=0;i<lanes.length;i++){
      const [a,b,y,h]=lanes[i],w=b-a;
      round(c,a,y-h-4,w,h*2+8,h+4,'#d7e0e8');
      round(c,a,y-h,w,h*2,h,'#84b8d0');
      round(c,a,y-h+5,w,h*2-5,h-3,'#acdaeb');
      c.save();c.clip();
      for(let j=0;j<6;j++){
        const x=a+j*218+Math.sin(i*4)*69;
        c.save();c.translate(x,y);
        path(c,'M-85 62L13 -56H87L-14 62ZM-1 62L98 -56H115L19 62Z','#cfeef795');
        c.restore();
      }
      for(let j=0;j<14;j++){
        let x=a+22+(j*97+i*76)%Math.max(1,w-27),dy=y+Math.sin(i*2+j*28)*h*.79;
        stroke(c,x,dy,x+15+(j*161%64),dy-.7,'#ecfaffab',j%2+1.3);
        if(!(j%4))star(c,x+25,dy-1,4.8,'#fff');
      }
      c.restore();
      for(let k=0;k<4;k++) {
        const x=a+83+k*253+46*Math.sin(i+k*5);
        ellipse(c,x,y+h-2,34,6,'#f6f9f8');ellipse(c,x+26,y+h-2,20,4,'#f6f9f8');
      }
    }
  }
  function garland(c,x,y,w,drop,n,night){
    c.save();c.translate(x,y);
    path(c,'M0 0Q'+w/2+' '+drop*2+' '+w+' 0',null,night?'#282b46':'#664958',2.4);
    for(let k=0;k<n;k++){
      const p=(k+.5)/n,bx=w*p,by=4*drop*p*(1-p);
      if(night){
        stroke(c,bx,by,bx,by+10,'#33324a',2);
        redBall(c,bx,by+26,32,true,k*.6);
      }else{
        const m=7+3*(k%2);
        stroke(c,bx,by,bx,by+m,'#664958',1.6);
        flare(c,bx,by+m+3,12,12,'255,212,117',.6);
        ellipse(c,bx,by+m+3,3.7,4.4,k%4?'#fff5ba':'#ffbd65');
      }
    }
    c.restore();
  }
  function wing(c,x,y,night=false){
    c.save();c.translate(x,y);
    const brick=night?'#614859':'#ba6b59',stone=night?'#ac8a83':'#f2cdb1';
    rect(c,0,-250,555,244,brick);rect(c,0,-166,555,6,stone);
    rect(c,0,-27,555,27,night?'#6b6171':'#c2988b');
    for(let i=0;i<6;i++){
      const xx=24+i*91;
      rect(c,xx-6,-118,63,79,stone);
      ellipse(c,xx+25.5,-118,31.5,31.5,stone);
      rect(c,xx,-118,51,76,'#453c52');
      ellipse(c,xx+25.5,-118,25.5,25.5,'#453c52');
      const warm=i%3!==1;
      ellipse(c,xx+25.5,-118,21,21,warm?'#f5b868':'#72778f');
      rect(c,xx+4,-120,43,74,warm?'#ffcf83':'#7e7890');
      rect(c,xx,-121,51,4,'#514457');
      rect(c,xx+23,-142,4,99,'#514457');rect(c,xx,-92,51,3,'#514457');
      path(c,'M'+xx+' -114l51 29v36l-51 -30Z','#ffedbc1e');
      rect(c,xx-9,-45,69,6,'#ffe4ce');
      rect(c,xx-8,-47,68,4,night?'#94a4be':'#fff8eb');
      if(warm)flare(c,xx+23,-89,79,71,'255,163,76',.12);
    }
    c.restore();
  }
  function twilight(c){
    duskSky(c,'#9085ac','#ffd0a5');clouds(c,'#f9b99d91');
    flare(c,765,79,290,187,'255,195,131',.9);
    ellipse(c,765,83,42,42,'#fff4cc');
    skyline(c,'#a88b98','#ceb0a7',204);
    evergreens(c,202,'#827889','#f8d7c5',.65);
    for(const x of [-1200,-645,-90,1002,1557,2112])wing(c,x,208);
    for(const x of [404,512,941,1040]){
      c.save();c.translate(x,214);c.scale(x>800?-1:1,1);
      path(c,'M-10 0Q0 -45 -6 -128L-38 -161L-67 -176L-61 -179L-35 -167L-20 -194L-20 -180L-28 -161L-3 -143L0 -185L-9 -219L-2 -208L3 -187L22 -239L26 -238L9 -177L7 -134L30 -157L37 -188L40 -183L37 -159L62 -175L64 -169L36 -151L12 -122L9 -81L13 0Z','#59475b');
      path(c,'M-15 -151L-38 -194L-64 -212 M28 -152L51 -202L48 -219 M-28 -162L-54 -181L-79 -185 M52 -169L86 -176L110 -199 M4 -185L-21 -213L-43 -226',null,'#59475b',3);
      c.restore();
    }
    for(let i=-3;i<7;i++)garland(c,25+i*466,-14,466,75,18,false);
    rect(c,-1250,205,4020,11,'#be9a9b');
    for(let j=-16;j<31;j++){
      if(j>=6&&j<=10)continue;
      ellipse(c,j*88,218,65,9,'#ceadb0');ellipse(c,j*88,205,51,17,'#686570');
      ellipse(c,j*88,198,52,12,'#ffe9d8');
    }
    // An evening footpath, with patches of undisturbed snow in the last sunlight.
    path(c,'M590 211H890 Q835 401 1105 511Q1490 634 2790 478V686Q1250 884 881 623Q692 523 551 603Q344 704 -1230 574V388Q119 522 397 454Q598 400 590 211Z','#c9bbcb');
    path(c,'M590 211H884 Q827 365 892 414L811 405Q754 391 678 398L462 439Q604 375 590 211Z','#f7ceb982');
    path(c,'M-1171 365Q311 556 523 375Q362 545 -1171 409ZM957 426Q1191 636 2761 432V452Q1162 638 957 426Z','#fff2df');
    for(let i=-5;i<=9;i++){
      let x=i*226+43;
      c.save();c.translate(x,214);
      path(c,'M-17 0H16L-173 135L-135 91L-248 143Z','#958eaf29');
      c.restore();
    }
    for(let k=0;k<16;k++)ellipse(c,257+k*69,(k%2?636:336)+18*Math.sin(k*5.4),23+7*Math.cos(k),3,'#ffe9d793');
  }
  function redBall(c,x,y,w,lit,t=0){
    place(c,x,y,w);
    c.rotate(.055*Math.sin(t*2+x*.1));
    if(lit)flare(c,0,0,126,132,'255,132,52',.52);
    const gold=lit?'#ffd47b':'#d2b39c',edge=lit?'#b74235':'#783b4c';
    rect(c,-21,-49,42,8,edge);rect(c,-4,42,8,28,gold);
    path(c,'M0 48L-8 83L9 83Z',lit?'#ffbc55':'#9c5158');
    ellipse(c,0,0,49,44,edge);
    ellipse(c,0,0,42,44,lit?'#e9643a':'#9f4e59');
    ellipse(c,0,0,30,44,lit?'#fd8f44':'#b25c61');
    ellipse(c,0,0,14,44,lit?'#ffbb57':'#ca726e');
    for(const y of [-48,38]){
      round(c,-24,y,48,10,3,edge);rect(c,-21,y+2,42,4,gold);
    }
    if(lit)star(c,0,0,12,'#fff2ba');
    c.restore();
  }
  function festival(c){
    duskSky(c,'#222945','#525575');
    for(let j=0;j<240;j++){
      const x=(j*391)%3800-1140,y=(j*437)%1070-916;
      if(j%13===0)star(c,x,y,3,'#fff2cc');
      else ellipse(c,x,y,1.6,1.6,'#f6d4ba9e');
    }
    path(c,'M906 11A25 25 0 1 1 874 46A22 22 0 0 0 906 11Z','#fff1c9');
    for(let i=0;i<6;i++){
      const x=[303,562,1085,1290,46,810][i],y=[79,37,85,17,64,-63][i];
      const gold=i%2?'#ffaa77':'#ffdf9e';
      for(let j=0;j<12;j++){
        let a=j*TAU/12+i,vx=Math.cos(a),vy=Math.sin(a),d=(i%3)*6+28;
        stroke(c,x+vx*d*.48,y+vy*d*.48,x+vx*d,y+vy*d,gold,1.8);
        ellipse(c,x+vx*(d+6),y+vy*(d+6),1.4,1.4,gold);
      }
    }
    skyline(c,'#383853','#484866',193,true);
    for(const x of [-1320,-765,-210,1110,1665,2220])wing(c,x,216,true);
    for(let k=0;k<4;k++){
      c.save();c.translate(340+k*190,186);
      rect(c,-18,-66,228,79,'#744a57');
      rect(c,14,-60,155,60,'#9f514e');
      rect(c,21,-55,142,53,'#c56547');
      for(let j=0;j<6;j++){
        rect(c,22+j*24,-54,20,48,'#ffc878');
        rect(c,22+j*24,-41,20,3,'#a95a48');
      }
      c.restore();
    }
    // Swept roof of the lantern pavilion.
    path(c,'M278 74Q348 102 443 73Q730 20 994 73Q1085 105 1160 73L1103 131H343Z','#242b49');
    path(c,'M278 74Q348 102 443 73Q730 20 994 73Q1085 105 1160 73L1136 90Q1076 112 992 84Q702 35 451 84Q348 111 294 88Z','#c8d3e7');
    path(c,'M304 108Q718 133 1138 108L1111 123Q695 143 336 122Z','#5d6482');
    rect(c,339,122,763,12,'#873f4a');
    rect(c,339,124,763,2,'#f2ad68');
    for(let i=0;i<5;i++){
      const x=337+190*i;
      rect(c,x-8,116,17,92,'#772f40');rect(c,x-5,116,7,92,'#c15b4a');
      rect(c,x-16,125,33,12,'#54394a');rect(c,x-15,136,31,4,'#f6bb69');
      rect(c,x-15,181,30,14,'#725674');
    }
    rect(c,-1250,189,4020,28,'#64627e');
    for(let j=0;j<4;j++)rect(c,520-j*12,189+j*7,400+j*24,4,'#b4b9d1');
    garland(c,-105,-28,454,92,8,true);
    garland(c,1092,57,464,-54,8,true);
    for(let i=0;i<4;i++)garland(c,338+i*190,122,190,14,4,true);
    for(let k=-9;k<18;k++){
      if(k===4||k===5||k===6)continue;
      ellipse(c,k*138,211,88,10,'#8e95b8');
      ellipse(c,k*138+8,202,85,12,'#d2d9ea');
    }
    path(c,'M506 215H934Q1042 438 1753 454L1844 723Q1443 686 1036 568Q779 487 514 598Q65 791 -1284 733V532Q83 601 344 431Q453 359 506 215Z','#858fb6');
    path(c,'M518 215L930 215Q992 296 1091 335Q762 297 421 333Q502 281 518 215Z','#c297a42b');
    for(let j=0;j<17;j++) {
      const x=370+j*44;flare(c,x,215,45,84,'255,167,66',.30);
      for(let k=0;k<4;k++){
        let y=231+k*13+Math.cos(j*91+k)*6;
        ellipse(c,x+Math.sin(k*57+j)*14,y,10-k*2,1.8,'#ffce8f7a');
      }
    }
    for(let i=0;i<16;i++){
      const x=74+i*97;
      star(c,x,304+(92*i)%521,3,'#fff4da9a');
    }
  }
  function paint(c,idx){
    c.save();c.lineJoin='round';c.lineCap='round';
    const snow=idx===6?'#f5f7f9':idx===7?'#f8e5dd':'#a6b3d0';
    rect(c,-1250,-1210,4050,3270,snow);
    if(idx===6)stadium(c);else if(idx===7)twilight(c);else festival(c);
    const light=idx===6?'#fff':idx===7?'#fff0df':'#d6dcef';
    for(let j=0;j<91;j++){
      const x=(j*683)%1931-211,y=242+(j*257)%587;
      ellipse(c,x,y,3+j%6,1.9,idx===8?'#59698542':'#717d9524',-.11);
      if(j%6===3)ellipse(c,x-5,y-2,6,1.4,light);
    }
    path(c,'M-1220 833Q-2 846 112 828T462 839Q660 856 970 828T1470 816L2655 806V1910H-1220Z',idx===6?'#cfdfef':idx===7?'#ddcbd0':'#7687ae');
    path(c,'M-1220 848Q-2 862 112 842T462 853Q660 869 970 842T1470 830L2655 820V1910H-1220Z',snow);
    c.restore();
  }
  function lantern(c,x,y,w,lit,t=0){
    place(c,x,y,w);
    if(lit)flare(c,0,-2,139,44,'255,176,69',.53);
    ellipse(c,9,-1,56,8,'#56658b7a');
    path(c,'M-27 -1H-8V-17H-14V-48H-17V-190H-25V-48H-29V-17H-33V-1Z','#41394a');
    rect(c,-23,-187,2.7,162,'#77535a');
    path(c,'M-29 -133Q-21 -164 9 -177',null,'#403948',5);
    round(c,-41,-187,88,10,4,'#423847');
    path(c,'M-44 -187Q-38 -196 -31 -192Q-23 -202 -13 -193Q-3 -197 5 -192Q27 -194 44 -191L49 -185Q17 -181 7 -186Q-21 -182 -44 -187','#f4f1ee');
    rect(c,-28,-168,15,6,'#cf9e56');rect(c,-29,-52,17,5,'#cf9e56');
    stroke(c,22,-180,22,-143,'#403747',3);
    path(c,'M-48 0Q-43 -14 -31 -10Q-19 -15 -11 -10Q-7 -16 1 -9L11 1Z','#f3f2f1');
    if(lit)flare(c,22,-116,133,146,'255,178,80',.49);
    redBall(c,22,-114,61,lit,t);
    if(lit){star(c,58,-150+3*Math.sin(t*3),5,'#fff5bf');star(c,-7,-91+Math.sin(t*3)*2,4,'#ffdb84')}
    c.restore();
  }
  function kite(c,x,y,w,t=0){
    place(c,x,y,w);
    ellipse(c,-3,-1,34,6,'#65749342');
    c.translate(0,-112+4*Math.sin(t*2));c.rotate(-.19+.08*Math.sin(t*1.8));
    path(c,'M0 55Q8 82 -25 80Q-37 78 -38 92',null,pencil,1.65);
    path(c,'M-1 66L8 60L12 71L-2 68L-9 73L-12 62ZM-25 80L-19 72L-13 82L-23 81L-32 88L-34 78Z','#d85a42');
    path(c,'M0 -46L48 -14L0 54L-48 -14Z','#e65d3d',pencil,2.6);
    path(c,'M0 -43V-12H-45ZM0 -12H45L0 51Z','#f6b843');
    path(c,'M0 -45V54M-48 -14Q0 -4 48 -14',null,'#793f36',2.3);
    path(c,'M-25 -12Q-19 6 0 16Q19 6 25 -12Q-4 1 -25 -12Z','#fff4c6');
    c.restore();
  }
  function camera(c,x,y,w,t=0){
    place(c,x,y,w);
    ellipse(c,0,-2,50,7,'#5966875e');
    for(let i=-1;i<=1;i++){
      stroke(c,0,-75,i*39,-3,pencil,6);
      stroke(c,0,-75,i*24,-31,'#77768b',3);
      round(c,i*39-5,-6,10,6,2,pencil);
    }
    path(c,'M-26 -75H26L19 -63H-19Z',pencil);
    round(c,-18,-137,36,16,3,pencil);rect(c,-11,-134,20,6,'#b9d9da');
    round(c,-48,-127,96,56,8,pencil);round(c,-43,-122,86,21,4,'#dcc4a4');
    round(c,27,-130,13,5,2,'#c65243');
    ellipse(c,0,-96,24,24,'#ede8df');ellipse(c,0,-96,19,19,'#393948');
    ellipse(c,0,-96,13,13,'#4f6681');ellipse(c,-5,-101,4,4,'#dcf4ff');
    ellipse(c,34,-113,4,4,'#bf4f35');
    if(Math.sin(t*5)>.32)ellipse(c,34,-113,2.3,2.3,'#ffe6ad');
    c.restore();
  }
  function arch(c,x,y,w,t=0){
    place(c,x,y,w);
    for(let s of [-1,1]){
      ellipse(c,43*s,-1,9,3,'#60699647');
      stroke(c,43*s,-3,43*s,-91,pencil,3.7);
      round(c,43*s-5,-9,10,9,2,'#4d7083');
      ellipse(c,43*s,-92,3,3,'#e8a743');
    }
    const y0=-83+Math.sin(t*3)*1.5;
    c.save();c.translate(0,y0);
    for(let i=0;i<10;i++){
      const h=3*Math.sin(i*.36);
      for(let j=0;j<2;j++)rect(c,-42+i*8.4,h+j*8.4,8.7,8.7,(i+j)%2?'#fff8f0':'#c75748');
    }
    c.restore();
    c.restore();
  }
  function crystal(c,x,y,w,t=0){
    place(c,x,y,w);
    ellipse(c,0,-3,29,5,'#4a739439');
    c.translate(0,-51+3*Math.cos(t*3));c.rotate(t*.44);
    ellipse(c,0,0,48,48,'#ffffffc9');
    for(let j=0;j<6;j++){
      c.rotate(TAU/6);
      path(c,'M0 0V-39M-11 -30L0 -21L11 -30',null,'#3687af',6);
    }
    path(c,'M0 -13L11 -6V6L0 13L-11 6V-6Z','#8bdcf3','#3687af',3);
    ellipse(c,-2,-3,3,3,'#f6feff');
    c.restore();
  }
  function gate(c,x,y,lit,t){
    c.save();c.translate(x,y);
    for (let sign of [-1,1]){
      ellipse(c,sign*74,0,21,5,'#56598569');
      rect(c,sign*74-5,-144,10,142,'#9b4736');rect(c,sign*74-5,-126,2,113,'#de7550');
      round(c,sign*74-11,-18,22,18,3,'#625165');
      rect(c,sign*74-6,-29,12,5,'#efad5c');
      rect(c,sign*74-6,-96,12,5,'#efad5c');
    }
    path(c,'M-108 -166 Q-79 -146 -27 -159 L0 -172 L27 -159 Q79 -146 108 -166 L86 -134 H-86Z','#343652','#383544',3);
    path(c,'M-110 -169 Q-80 -151 -29 -164L0 -178L29 -164Q74 -153 110 -169Q97 -154 63 -154Q32 -150 0 -169Q-30 -151 -64 -154Q-99 -156 -110 -169','#e3e6f8');
    round(c,-92,-140,184,10,3,'#b5523e');rect(c,-90,-139,180,2,'#ffbd62');
    for(const i of [-1,0,1]){
      stroke(c,i*46,-132,i*46,-114,'#df9e5b',2);
      redBall(c,i*46,-110,i?23:31,lit,t+i)
    }
    if(lit)flare(c,0,-4,112,32,'255,184,90',.52);
    c.restore()
  }
  function fireworks(c,x,y,t){
    c.save();c.translate(x,y);c.lineCap='round';
    for(const [dx,dy,delay,tint] of [[-156,-227,.08,'#ffd27b'],[177,-193,.24,'#fff6ca'],[30,-290,.42,'#ffbf84']]){
      const u=Math.min(1,Math.max(0,(t-delay)/.9));if(!u)continue;
      const rad=94*(1-(1-u)**2);
      c.globalAlpha=(1-u*u);c.strokeStyle=tint;
      for(let i=0;i<26;i++){
        const a=i*6.283/26,k=i%2?.69:1,rx=Math.cos(a)*rad*k,ry=Math.sin(a)*rad*k;
        c.beginPath();c.lineWidth=i%2?2:3.6;c.moveTo(dx+.79*rx,dy+ry*.79+u*u*35);
        c.lineTo(dx+rx,dy+ry+u*u*35);c.stroke();
      }
    }
    c.restore()
  }
  window.Ch3={gate,fireworks,paint,lantern,kite,camera,arch,crystal,onIce};
})();
