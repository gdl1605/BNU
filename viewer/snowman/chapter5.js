// 第五章 · 天文台、校园邮局和银杏路。所有道具以落地点为锚。
(() => {
  'use strict';
  const TAU=Math.PI*2, ink='#393748', paper='#fff6df';
  const clip=n=>Math.max(0, Math.min(1,n));
  const paths=new Map();
  function path(c,d,fill,stroke,b=1) {
    let p=paths.get(d);
    if(!p){ p=new Path2D(d); paths.set(d,p); }
    if(fill){ c.fillStyle=fill;c.fill(p) }
    if(stroke){ c.strokeStyle=stroke;c.lineWidth=b;c.stroke(p) }
  }
  function oval(c,x,y,rx,ry,col,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=col;c.fill()
  }
  function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function line(c,x,y,a,b,col,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  function place(c,x,y,k=1,a=0){
    c.save();c.lineCap=c.lineJoin='round';c.translate(x,y);c.scale(k,k);if(a)c.rotate(a)
  }
  function wash(c,x,y,rx,ry,rgba){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const glow=c.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,rgba);glow.addColorStop(1,rgba.slice(0,7)+'00');rect(c,-1,-1,2,2,glow);
    c.restore()
  }
  function glint(c,x,y,w,col){
    place(c,x,y,w);path(c,'M0 -1.35Q.08 -.1 1 0Q.08 .1 0 1.35Q-.08 .1 -1 0Q-.08 -.1 0 -1.35',col);c.restore();
  }
  function sky(c,top,mid,low){
    const q=c.createLinearGradient(0,-85,0,211);
    q.addColorStop(0,top);q.addColorStop(.62,mid);q.addColorStop(1,low);
    rect(c,-1300,-1200,4080,1420,q)
  }
  function clouds(c,col){
    for(let j=-3;j<=7;j++){
      place(c,j*377+102,75+40*Math.sin(27*j),.78+j%3*.1);
      path(c,'M-132 0Q-105 -7 -73 -8Q-53 -28 -9 -19Q24 -47 76 -14Q119 -14 150 1Q1 5 -132 0',col);
      path(c,'M-80 15Q-5 8 64 15Q23 19 -80 15',col);
      c.restore()
    }
  }
  function ground(c,i){
    const base=['#a5b4d9','#f9e8de','#fdf6ed'][i],hi=['#d2d3ef','#fff4e5','#fffdfa'][i];
    rect(c,-1300,205,4080,1800,base);
    if(i===0){
      path(c,'M-1300 490Q33 461 425 340Q720 247 1414 287L2700 269V350Q1439 318 987 384Q525 405 -13 581L-1300 612Z','#93a7cd');
      wash(c,947,225,550,255,'#f6c4b653');
      for(let j=0;j<14;j++) oval(c,950+(j*59%167)-83,245+j*8,123-j*7,2.5,'#ffdeb64d');
    }else if(i===1){
      path(c,'M-1300 391C-182 346 131 353 531 433Q1020 546 1469 426L2700 376V477Q1253 659 583 594Q13 446 -1300 490Z','#ebdadd');
      path(c,'M600 209Q597 333 386 416L1051 483Q791 388 751 211Z','#ebdadd');
      wash(c,314,235,439,194,'#fbbb7759')
    }else{
      path(c,'M590 211L803 211Q975 383 1359 487Q1610 580 2700 643V735Q1402 742 990 594C807 540 704 484 570 607Q232 845 -1300 824V748Q257 657 590 211Z','#f1e8dd');
      wash(c,675,251,558,233,'#ffe19a65')
    }
    for(let j=-7;j<17;j++){
      let x=181*j+61;
      oval(c,x,221,139,9,['#8495ba','#d4bfc6','#e9dfdb'][i]);
      oval(c,x+5,213,124,11+j%3,hi)
    }
    for(let j=0;j<144;j++){
      const x=((j*659+15)%3773)-1089,y=254+(j*127)%661;
      oval(c,x,y,4+(j%5)*1.7,1.9,['#687baa47','#95839f35','#94828c26'][i]);
      if(j%3===1)oval(c,x+9,y+3,10,1.45,hi);
      if(i===0&&j%8===6)glint(c,x-8,y-4,3.2,'#f5efee')
    }
    path(c,'M-1300 856Q-55 777 182 828Q420 853 729 833Q1005 821 1227 839Q1514 866 2700 788V1990H-1300Z',['#93a6cd','#f2d8cd','#ece3db'][i]);
    path(c,'M-1300 866Q-55 787 182 838Q420 861 729 844Q1005 835 1227 849Q1514 880 2700 805V1990H-1300Z',base)
  }
  // Windows pick up the local twilight tint.
  function faculty(c,x,y,k,i,cols=7){
    place(c,x,y,k);const w=cols*48+26;
    const [body,trim,stone,door,lit,roof,shadow]=[
      ['#555276','#384062','#675b7b','#2c3255','#f4bb78','#34375a','#aeb7da'],
      ['#ba725c','#914e44','#e2b393','#724b4c','#ffc16f','#754b4b','#fff5e5'],
      ['#c57a5d','#a66351','#edc4a4','#74666b','#ffe4aa','#8b5e52','#fff7ee']
    ][i];
    rect(c,0,-167,w,168,body);rect(c,0,-20,w,20,stone);rect(c,1,-88,w,5,stone);
    for(let j=0;j<cols;j++){
      const u=27+j*48;
      for(let m=0;m<2;m++){
        const v=-146+69*m;
        const light=i===0?(j*3+m*2)%5<3:(j+m)%2===0;
        rect(c,u-2,v-4,26,47,trim);rect(c,u,v,22,42,door);
        rect(c,u+2,v+2,18,38,light?lit:['#756b8b','#9e8592','#b7a2a1'][i]);
        line(c,u+11,v,u+11,v+40,door,2.5);line(c,u,v+15,u+22,v+15,door,2);
        rect(c,u-3,v+41,28,4,stone);
        if(light&&i===0)wash(c,u+11,v+22,42,54,'#febe8033')
      }
    }
    rect(c,0,-171,w,11,trim);rect(c,-5,-178,w+10,9,roof);
    rect(c,-5,-183,w+10,6,shadow);rect(c,9,-202,17,22,body);
    rect(c,5,-205,25,6,shadow);
    c.restore()
  }
  function observatory(c){
    sky(c,'#171d4c','#39417c','#aa889e');
    wash(c,383,90,429,182,'#ad8bbc77');
    place(c,403,97,1,-.23);
    path(c,'M-1114 -25Q-719 9 -387 -46C-190 -95 -111 22 16 -24Q126 -67 257 -44Q418 -28 661 -97L625 -34Q310 -1 205 1C61 -5 -36 51 -133 14Q-311 -31 -428 8Q-663 58 -1114 38Z','#a9a0de1d');
    path(c,'M-316 0Q-89 -24 -41 -9Q30 13 131 -27Q42 26 -70 7Q-175 -9 -316 0','#f3dae323');
    c.restore();
    for(let j=0;j<484;j++){
      const x=(j*387.45%3953)-1263,y=((31*j*j+223*j+1)%1091)-942;
      oval(c,x,y,1+j%4*.21,1+j%4*.21,['#ffe6c7','#c3c8ed','#f2eafb'][j%3]);
      if(j%11===0)glint(c,x,y,3.2+(j%3)*.72,'#fff8df')
    }
    for(let j=0;j<146;j++){
      const x=(j*109.6)%1465,y=((j*57+71)%157);
      oval(c,x,y,j%3*.64+.63,j%3*.64+.63,['#fff2d6','#bac2ea','#8e94c5'][j%3])
    }
    const dipper=[[248,78],[307,61],[354,73],[411,53],[442,87],[512,78],[523,31]];
    for(let j=0;j<7;j++){
      const [x,y]=dipper[j],[u,v]=dipper[j===6?3:j+1];
      line(c,x,y,u,v,'#ebdaeb67',1.5);wash(c,x,y,17,17,'#fff0d894');glint(c,x,y,j===4?6:4.8,'#fff3c7')
    }
    for(const [x,y] of [[626,38],[1358,71],[883,50],[61,22]]){
      line(c,x,y,x+60,y-24,'#f7decbb0',1.25);glint(c,x,y,3.8,'#fff0d0')
    }
    for(let i=-10;i<19;i++){
      const h=59+24*Math.sin(7*i),x=i*151;
      rect(c,x,189-h,142,h+24,'#555581'); rect(c,x+33,165-h,12,28,'#555581');
      for(let j=0;j<7;j++)if(j%3)rect(c,x+14+16*j,195-h,9,14,'#998098')
    }
    for(const x of [-1235,-873,-490,-85,262,604,1103,1430,1825,2152,2529]){
      faculty(c,x,208,x===604?.42:x===262?.47:.59,0,11)
    }
    // A stepped rooftop dome with a dark slit and a tilted observing tube.
    place(c,974,210);
    rect(c,-164,-84,328,90,'#807695');rect(c,-157,-71,314,77,'#6e6384');
    rect(c,-169,-86,338,9,'#343c64');rect(c,-170,-91,340,6,'#c3cee6');
    for(const s of [-1,1]){
      rect(c,s*129-14,-55,28,58,'#3c3c5a');
      rect(c,s*129-10,-50,20,38,'#ffce86');rect(c,s*129-2,-51,4,44,'#53495e');
      wash(c,s*129,-31,59,42,'#ffb87857');
    }
    path(c,'M-103 -106C-90 -227 87 -219 103 -106Z','#bfcbe7','#353960',3.5);
    path(c,'M-103 -106Q-90 -184 -25 -192Q-81 -160 -78 -106M79 -106Q77 -170 24 -191Q96 -173 102 -106Z','#899ac8');
    path(c,'M-70 -106Q-68 -168 -9 -192M70 -106Q64 -169 9 -192',null,'#6675a2',3);
    path(c,'M12 -194Q-22 -188 -48 -109H-14Q-4 -171 32 -188Z','#252e56');
    path(c,'M-31 -130L-71 -172L-86 -153L-43 -119Z','#7378a2','#2f365b',3);
    path(c,'M-86 -148L-93 -154L-75 -177L-67 -169Z','#f8bc77','#30325a',3);
    rect(c,-103,-108,206,118,'#9896b0');rect(c,-110,-111,220,10,'#384465');rect(c,-108,-108,216,3,'#5f6c9a');
    for(let j=-3;j<=3;j++){
      const x=j*26;rect(c,x-8,-86,16,54,'#434260');
      rect(c,x-6,-82,12,48,j%2?'#ffb775':'#ffdc9b');
      rect(c,x-7,-67,14,4,'#50455d');wash(c,x,-67,53,52,'#ffd28d43')
    }
    rect(c,-107,-24,214,26,'#5b5677');rect(c,-114,-28,228,6,'#b2bdd8');
    c.restore();
    for(let j=-13;j<27;j++){
      const x=j*98+23;if(x>752&&x<1175)continue;
      place(c,x,212,.49+.16*Math.sin(j*4));
      path(c,'M0 -124L-26 -69H-19L-46 -35H-30L-56 0H56L30 -35H46L19 -69H26Z','#383d65');
      path(c,'M0 -124L-26 -69Q-7 -68 0 -84Q8 -70 25 -70ZM-28 -57L-43 -35Q-18 -34 -11 -58Q-21 -51 -28 -57','#99acd4');c.restore()
    }
  }
  function post(c){
    sky(c,'#bd8ab0','#ffc398','#ffdcad');clouds(c,'#ffded680');
    wash(c,285,94,235,189,'#ffda8faa');oval(c,285,96,43,43,'#fff0bf');
    for(let i=-10;i<=18;i++){
      const x=i*144,h=46+43*(1+Math.cos(i*21))*.5;
      rect(c,x,196-h,148,h+16,'#ce9491');rect(c,x+79,174-h,13,29,'#ce9491')
    }
    for(const x of [-1226,-817,-414,-80,1005,1439,1827,2270])faculty(c,x,208,.74,1,11);
    place(c,686,213);
    rect(c,-330,-124,660,126,'#bf684c');
    path(c,'M-346 -128L-302 -176H302L346 -128Z','#784753');
    path(c,'M-340 -136L-303 -177L304 -177L316 -161Q251 -163 203 -159L105 -154Q64 -143 45 -154Q-83 -161 -178 -150T-340 -136Z','#fff4ea');
    rect(c,-345,-128,690,10,'#623d40');rect(c,-344,-122,688,5,'#ffd5ae');
    rect(c,-334,-21,668,22,'#dd9c7c');
    for(const s of [-1,1]){
      rect(c,229*s-17,-198,34,43,'#b45f49');rect(c,s*229-21,-204,42,11,'#fff6e6');
      for(let j=0;j<3;j++){
        const x=s*(144+j*72);
        rect(c,x-26,-65,52,46,'#fff0cf');oval(c,x,-67,26,26,'#fff0cf');
        oval(c,x,-67,20,20,'#60434a');rect(c,x-20,-68,40,43,'#60434a');
        oval(c,x,-67,16,16,'#f4b677');rect(c,x-16,-67,32,36,'#ffe1a1');
        line(c,x,-86,x,-25,'#6d4b4f',4);line(c,x-18,-65,x+18,-65,'#6d4b4f',4);
        rect(c,x-27,-27,54,7,'#e9ac84')
      }
    }
    rect(c,-107,-156,214,156,'#d78060');
    for(const s of [-1,1]){
      rect(c,s*89-11,-128,22,128,'#f0c698');
      rect(c,s*89-19,-36,38,36,'#e1ad8c')
    }
    path(c,'M-124 -140L0 -200L124 -140Z','#ecd2b4','#744450',6);
    path(c,'M-132 -145L0 -208L132 -145L122 -141L0 -197L-122 -141Z','#fff8e8');
    path(c,'M-25 -174H25V-149H-25Z','#fff7e1','#804349',3);
    path(c,'M-25 -174L0 -157L25 -174',null,'#804349',3);
    rect(c,-119,-140,238,10,'#87514d');
    rect(c,-60,-116,120,113,'#5a4047');
    for(const s of [-1,1]){
      rect(c,s*27-22,-105,44,90,'#96604d');rect(c,s*27-18,-100,36,51,'#ffd28f');rect(c,s*27-17,-42,34,22,'#815040');
      oval(c,s*12,-55,3,3,'#f6cc93')
    }
    rect(c,-73,-9,146,12,'#c58b71');rect(c,-81,-4,162,7,'#e8b794');
    c.restore();
    for(const j of [-2,-1,0,1,2,3,4,5,6,7,8]){
      const x=j*220+108;if(x>330&&x<1040)continue;
      place(c,x,211);
      path(c,'M0 0Q7 -39 0 -119M3 -62L-24 -89L-28 -114M1 -74L29 -102L29 -124M2 -92L-16 -128',null,'#89606a',6);
      path(c,'M-12 -76L-52 -90M-26 -101L-48 -121M30 -111L56 -127M0 -111L16 -147M-11 -118L-7 -143M17 -91L52 -99',null,'#89606a',3);
      c.restore()
    }
  }
  function morning(c){
    sky(c,'#e6b69e','#ffe2a4','#fff6cf');clouds(c,'#fff7dd90');
    wash(c,730,94,367,214,'#ffefb5c7');oval(c,719,115,40,40,'#ffffdc');
    for(let j=-8;j<19;j++){
      const x=j*145,h=43+35*Math.sin(1+j*5);
      rect(c,x,186-h,142,h+33,'#edc99d')
    }
    for(const x of [-1210,-790,-385,0,967,1388,1807,2226])faculty(c,x,210,.86,2,11);
    path(c,'M424 210L700 173H742L1016 210Z','#efd7b3');
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const f=Math.pow(j/6,1.7),x=720+s*(57+547*f);
        place(c,x,181+32*f,.29+.91*f);
        path(c,'M-10 0L-4 -88L10 -88L8 -15L16 0Z','#90624c');
        path(c,'M4 -49L-33 -85M4 -69L35 -101M7 -89L-12 -139',null,'#926546',6);
        path(c,'M-50 -63Q-99 -68 -73 -102Q-90 -139 -46 -143Q-36 -170 -12 -164Q15 -193 35 -155Q82 -164 64 -127Q104 -100 69 -84Q61 -49 27 -66Q16 -39 -14 -64Q-41 -52 -50 -63Z',j<2?'#f1c986':j%2?'#e8a33f':'#e3a14e');
        path(c,'M-75 -110Q-88 -143 -46 -143Q-37 -168 -14 -163Q8 -189 37 -154Q68 -163 68 -131Q39 -108 16 -127Q2 -99 -32 -118Q-53 -96 -75 -110Z',j<2?'#ffe1a2':j%2?'#ffcf5f':'#fdd580');
        path(c,'M4 -43L1 -119M0 -79L-25 -107M4 -94L31 -117',null,'#be843d',3);
        c.restore()
      }
    }
    wash(c,708,132,201,147,'#fffbc7bd')
  }
  function paint(c,idx){
    c.save();c.lineJoin=c.lineCap='round';
    if(idx===12)observatory(c);else if(idx===13)post(c);else morning(c);
    ground(c,idx-12);
    c.restore()
  }
  function telescope(c,x,y,w){
    place(c,x,y,w/100);oval(c,0,-1,52,7,'#52537956');
    for(const s of [-1,0,1]){
      line(c,0,-73,34*s,-4,ink,8);
      line(c,-1,-62,33*s,-7,s===0?'#966047':'#e49558',4);
      rect(c,34*s-5,-7,10,7,ink)
    }
    path(c,'M-20 -31L0 -38L20 -31L0 -28Z',ink);
    path(c,'M-9 -66V-91H7V-64Z','#bfbfcd',ink,3);
    oval(c,0,-71,9,9,'#f7b94d');oval(c,0,-71,5,5,ink);
    c.translate(0,-93);c.rotate(-.48);
    path(c,'M-54 -6H-21V6H-54Z','#75799b',ink,3);
    path(c,'M-53 -10H-44V10H-53Z',ink);
    path(c,'M-32 -10L36 -16V16L-32 11Z','#fff1d7',ink,3);
    path(c,'M-28 2H37V13L-28 9Z','#d4b9af');
    rect(c,-14,-13,6,27,ink);rect(c,16,-16,8,31,'#b85948');
    rect(c,29,-18,14,36,ink);oval(c,43,0,3.4,17,ink);
    oval(c,43,0,2.2,14,'#609cc2');glint(c,44,-8,3.4,'#fff5d7');c.restore();
  }
  function star(c,x,y,w,t=0){
    place(c,x,y,w/100);
    const u=.095*Math.sin(t*3);
    c.translate(0,-49);wash(c,0,0,94,94,'#ffffccef');
    path(c,'M-15 -29Q17 -50 94 -82Q56 -40 24 -7Z','#fff0b4d6');
    path(c,'M-13 -29L80 -73L9 -19Z','#ffd979');
    c.rotate(-.16+u);
    path(c,'M-6 -42Q0 -56 7 -41L17 -19L42 -16Q56 -14 46 -4L27 13L31 37Q33 50 22 43L0 32L-23 44Q-36 51 -32 35L-28 13L-45 -5Q-55 -15 -40 -17L-16 -20Z','#ffbd32','#fff9de',6);
    path(c,'M-4 -38L-13 -14L-38 -12L-18 1L-11 -8L-1 -7L2 -40Z','#fff29e');
    path(c,'M12 -12L41 -12L21 7L25 37L0 24L-26 39L-23 27L0 13L16 21L11 3L26 -7Z','#ed8c23');
    oval(c,-11,0,3.2,5,'#6a492b');oval(c,10,0,3.2,5,'#6a492b');
    path(c,'M-5 10Q0 15 5 10',null,'#6a492b',3);
    glint(c,-45,-38,8+Math.cos(t*3)*2,'#fffce4');glint(c,51,13,6+Math.sin(t*4)*2,'#fffce4');c.restore()
  }
  function fan(c,x,y,k,a,color){
    place(c,x,y,k,a);
    path(c,'M0 7Q0 -1 -11 -2Q-11 -8 -5 -10L-3 -8L-3 -11Q-1 -12 0 -12L1 -7L2 -12Q10 -12 12 -4Q2 -2 0 7Z',color);
    path(c,'M0 10Q0 5 -2 0',null,color,1.14);c.restore()
  }
  function envelope(c,x,y,w,t=0){
    place(c,x,y,w/100);oval(c,1,0,46,6,'#92738341');
    c.translate(0,-36+Math.sin(t*3)*2);c.rotate(.034*Math.sin(t*3));
    path(c,'M-45 -32H45Q49 -32 49 -26V25Q49 31 44 31H-44Q-49 31 -49 25V-26Q-49 -32 -45 -32Z','#ffe8bc',ink,3.2);
    path(c,'M-47 28L-4 -3H4L47 28Z','#ffefcd','#c59068',2);
    path(c,'M-46 -30L-4 3Q0 6 4 3L46 -30Z','#fff9dd','#9a664d',2.4);
    for(let j=-2;j<=2;j++)line(c,j*17-4,-27,j*17+3,-27,j%2?'#77a5b6':'#ce624b',3);
    oval(c,0,6,14,14,'#a4382a');oval(c,-1,4,13,13,'#d74735');
    fan(c,0,5,.8,.28,'#ffd476');glint(c,45,-35,7,'#f79d33');c.restore()
  }
  function mailbox(c,x,y,w){
    place(c,x,y,w/100);oval(c,-1,0,55,8,'#84667744');
    path(c,'M-37 -126H37V-9H-37Z','#347769',ink,3.4);
    rect(c,-28,-124,19,111,'#4c917e');rect(c,22,-124,11,111,'#225655');
    path(c,'M-44 -120C-46 -178 45 -178 44 -120Z','#408775',ink,3.5);
    path(c,'M-43 -131C-34 -172 30 -172 43 -135Q26 -139 18 -134Q10 -129 -7 -136Q-24 -139 -43 -131','#fffafa');
    oval(c,0,-162,5,6,'#dba346',ink,2);
    path(c,'M-49 -126H49V-115H-49ZM-43 -13H43V0H-43Z','#22565b',ink,3);
    rect(c,-34,-112,69,3,'#e7b858');
    path(c,'M-29 -103H29V-85H-29Z','#ecbf75',ink,2);rect(c,-24,-98,48,8,ink);
    path(c,'M-23 -70H23V-38H-23Z','#fff4cd','#19454d',2.5);
    path(c,'M-23 -70L0 -53L23 -70M-22 -39L-5 -55M22 -39L5 -55',null,'#4a7b73',2.5);
    oval(c,0,-52,4,4,'#c65c42');
    rect(c,-34,-23,69,3,'#e7b858');
    path(c,'M-46 -2Q-35 -14 -22 -7Q-9 -12 1 -2Z','#fff7ef');c.restore()
  }
  // The canopy grows from individual snow-covered boughs. Their branches
  // remain in place throughout the change of season.
  const boughs=[
    [-34,-51,14,10,-.3],[-15,-48,14,9,.2],[12,-49,17,10,-.1],[34,-52,14,10,.1],
    [-4,-60,19,13,-.1],[-26,-65,16,12,-.2],[26,-64,18,13,.1],
    [-37,-72,11,9,.4],[39,-73,11,11,-.3],[5,-75,18,12,.4],
    [-21,-81,16,12,.2],[23,-84,16,10,-.1],[-6,-92,15,11,-.1],[11,-94,12,9,.32],[0,-101,8,5,.2]
  ];
  const wood='#65433b', bark='#8b5c44';
  function twig(c,x,y,u,v,width){
    line(c,x,y,u,v,wood,width);line(c,x-.3,y-.5,u-.25,v-.3,bark,width*.46)
  }
  function tree(c,x,y,w,progress=0,t=0){
    const phase=clip(progress);
    place(c,x,y,w/100);
    oval(c,-3,-1,31,5.2,'#9092b555');oval(c,4,-2,16,3.2,'#73658333');
    if(phase>.02){c.save();c.globalAlpha*=phase;wash(c,0,-63,84,77,'#ffce5490');c.restore()}
    path(c,'M-13 0Q-5 -5 -5 -14Q-3 -34 -6 -43L-17 -57Q-7 -54 -3 -49L-1 -76L5 -76L4 -55L13 -62Q5 -47 4 -38L5 -15Q5 -3 12 0Q3 -2 -13 0Z',wood);
    path(c,'M-7 -2Q-1 -11 -3 -30Q0 -39 -3 -47Q2 -41 1 -24Q-1 -10 1 -3Z',bark);
    path(c,'M-15 -1Q-10 -4 -6 -3Q-3 -6 4 -3Q13 -4 15 0Q-6 2 -15 -1','#fffcf2');
    path(c,'M-2 -26Q-10 -39 -23 -41Q-34 -45 -38 -56Q-29 -46 -21 -46Q-11 -45 -2 -35ZM2 -35Q14 -44 23 -43Q30 -44 36 -55Q36 -44 21 -40Q15 -39 2 -28Z',wood);
    path(c,'M-1 -53L-13 -72L-28 -83L-16 -78L-17 -90L-12 -79L2 -61Q8 -72 19 -78L31 -86L25 -78L37 -78L24 -75L15 -71L2 -48Z',wood);
    for(let j=0;j<boughs.length;j++){
      const [u,v,r]=boughs[j],x0=u*.49,y0=v+12+(j%3);
      if(j<7)twig(c,0,y0+7,x0,y0,2.5);
      else twig(c,0,y0+8, x0,y0,2);
      twig(c,x0,y0,u,v,1.7);
      twig(c,u,v,u-r*.68,v-4,1.15);
      twig(c,u,v,u+r*.69,v-6,1.19);
      twig(c,u+r*.4,v-3.5,u+r*.44,v-9,.78);
      twig(c,u-r*.31,v-2,u-r*.2,v-8,.69);
    }
    for(let j=0;j<boughs.length;j++){
      const [u,v,r,h,tilt]=boughs[j];
      const q=clip(phase*1.45-j*.031),k=q*q*(3-2*q);
      if(k<1){
        c.save();c.globalAlpha*=1-k;
        line(c,u-r*.59,v-4.8,u-.2,v-1.3,'#fffdfa',2);
        line(c,u+.6,v-1.4,u+r*.66,v-6.4,'#fffdfa',2.2);
        line(c,u+1.1,v-1.6,u+r*.64,v-6.3,'#e8e8f6',.8);
        oval(c,u-r*.6,v-5.3,1.7,.96,'#fffdfa');
        c.restore()
      }
      if(k<.001)continue;
      c.save();c.globalAlpha*=clip(2*k);c.translate(u,v);c.rotate(tilt);
      c.scale((.15+.85*k)*r/15,(.15+.85*k)*h/11);
      path(c,'M-15 -2Q-16 -8 -11 -7Q-10 -10 -7 -9Q-3 -13 1 -10Q6 -13 10 -7Q15 -8 14 -2Q17 1 13 4Q12 10 7 8Q4 12 -2 9Q-8 12 -11 6Q-16 6 -15 -2Z',['#e69023','#e9a12a','#d8811f'][j%3]);
      path(c,'M-15 -2Q-16 -8 -11 -7Q-10 -10 -7 -9Q-3 -13 1 -10Q6 -13 10 -7Q15 -8 14 -2Q13 3 8 3Q6 7 2 5Q-3 9 -9 4Q-14 4 -15 -2Z',['#f9b82a','#f9c13a','#ffcd43'][j%3]);
      path(c,'M-15 -2Q-16 -8 -11 -7Q-10 -10 -7 -9Q-3 -13 1 -10Q6 -13 10 -7Q15 -8 14 -2Q12 -4 8 -2Q6 -5 1 -4Q-3 0 -7 -5Q-10 -2 -15 -2Z',['#ffda56','#ffe578','#ffe175'][j%3]);
      c.restore();
      for(let z=0;z<6;z++){
        const a=z*2.4+j*.71;
        fan(c,u+r*Math.cos(a)*.74,v+h*Math.sin(a)*.75, (.16+.085*((j+z)%3))*k, a*.67+Math.PI+Math.sin(t*1.6+a)*.1,['#ffdd52','#ffe88d','#ec9820','#ffbd28'][z%4])
      }
      if(k>.83&&j%2===0)glint(c,u+r*.37,v+1,1.45+Math.sin(2.6*t+j*5)*1.05,'#fffce0');
    }
    if(phase>0)for(let j=0;j<12*phase;j++){
      const f=(t*.18+j*.237)%1;
      fan(c,35*Math.sin(2.51*j)+3*Math.sin(7*f+j),-53+f*48,.26,3.2*f+j,['#ffb423','#f9cc48','#e79820'][j%3])
    }
    c.restore()
  }
  window.Ch5={paint,telescope,star,envelope,mailbox,tree};
})();
