// 第二章 · 校园小事。坐标使用 1440 × 840 的游戏画布。
(() => {
  'use strict';
  const ink='#403740', milk='#fffaf0', orange='#ea943e', stripe='#b65b2e';
  const paths = new Map();
  function path(c,d,fill,stroke,width=2){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function oval(c,x,y,rx,ry,fill,stroke,width=2,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function r(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function pos(c,x,y,k,mirror=1){
    c.save();c.lineJoin=c.lineCap='round';c.translate(x,y);c.scale(k*mirror,k)
  }
  function shadow(c,w){oval(c,-3,-1,w,w*.135,'#8992b45f')}
  function cat(c,x,y,h,o={}){
    const t=o.t||0,walk=Math.max(0,Math.min(1,o.walk||0)),p=t*12;
    const joy=!!o.happy;
    pos(c,x,y,h/100,o.dir<0?-1:1);
    shadow(c,66);
    // Tip of the tail follows the slower swing at its base.
    c.save();c.translate(-40,-34);c.rotate(-.12+.22*Math.sin(t*2.1)+walk*.3);
    for(const [col,w] of [[ink,22],[orange,16]])path(c,'M4 3C-39 8 -23 -38 -44 -39',null,col,w);
    path(c,'M-37 -36L-44 -39',null,milk,15);
    path(c,'M-30 -18L-18 -23M-25 -7L-13 -14',null,stripe,5);c.restore();
    for(const rear of [true,false]){
      for(let j=0;j<2;j++){
        const phase=p+j*Math.PI+(rear?Math.PI:0);
        c.save();c.translate((j?27:-36)+(rear?13:0),-27);
        c.rotate(walk*.56*Math.sin(phase));
        c.scale(1,1-.25*walk*Math.max(0,Math.cos(phase)));
        path(c,'M-9 -5L-6 20Q-5 26 6 26H10Q18 22 8 15L10 -4Z',rear?'#bd6c37':orange,ink,3);
        path(c,'M-5 15L7 14Q19 24 6 24Q-6 25 -5 15Z',rear?'#e2d2bd':milk);
        c.restore()
      }
      if(rear){
        c.save(); c.translate(0,-Math.abs(Math.sin(p))*walk*3);
        path(c,'M-51 -15C-63 -43 -40 -61 -13 -58Q12 -58 23 -70Q53 -72 55 -39C51 -15 32 -11 1 -15Q-28 -10 -51 -15Z',orange,ink,3);
        path(c,'M-31 -55Q-30 -42 -22 -40Q-20 -40 -23 -57M-14 -57Q-14 -41 -7 -39Q-4 -39 -5 -56',stripe);
        path(c,'M-4 -15Q30 -18 19 -56L50 -51Q52 -35 36 -20Q26 -12 -4 -15Z',milk);
        c.restore()
      }
    }
    path(c,'M-44 -33Q-39 -44 -29 -34L-32 -22L-44 -22Z M18 -35H37L35 -22H19Z',orange);
    c.translate(32,-56-Math.abs(Math.sin(p))*walk*4+Math.sin(t*3)*1.2);
    c.rotate(.04*Math.cos(t*2.5)+(joy?-.16:0));
    path(c,'M-27 -11Q-34 -42 -29 -44Q-25 -46 -11 -32Q1 -35 14 -31Q30 -45 33 -41L32 -13C46 31 -33 37 -29 -6Z',orange,ink,3.1);
    path(c,'M-25 -20L-27 -37L-15 -28Z M21 -27L30 -35L28 -21Z','#ee9079');
    path(c,'M-12 -30L-9 -20Q-6 -16 -5 -31M-3 -31Q2 -9 5 -31M7 -30Q8 -13 14 -29',stripe);
    path(c,'M-24 9Q-19 -6 -6 -5Q6 -4 8 -13Q11 -3 21 -4Q30 -4 31 3Q14 32 -15 16Z',milk);
    for(const i of [-1,1]){
      c.save();c.translate(6+i*13,-9);
      if(joy||Math.sin(t*2.76)>.994)path(c,'M-4 0Q0 -6 4 0',null,ink,3);
      else oval(c,0,0,2.7,4,ink);
      c.restore()
    }
    path(c,'M4 -3H12L8 2Z',ink);
    path(c,'M0 4Q4 9 8 2Q11 8 15 4M-16 3L-35 0M-15 7L-32 11M26 1L40 -1M26 6L39 10',null,ink,1.8);
    if(joy)path(c,'M3 6Q8 16 13 6Q8 3 3 6','#ec8d82');
    c.restore()
  }
  function dish(c,x,y,w){
    pos(c,x,y,w/100);shadow(c,58);
    path(c,'M-41 -30L-49 -9C-52 5 51 5 49 -9L41 -30Z','#c25340',ink,2.8);
    oval(c,0,-30,42,12,milk,ink,2.8);
    oval(c,0,-30,35,8,'#964331');
    for(let i=0;i<18;i++)oval(c,Math.sin(i*2.31)*26,-30-((i*7)%11),5.2,4.1,i%2?'#d98244':'#aa5a33');
    path(c,'M-11 -9C-10 -16 4 -16 6 -12L14 -15V-6L7 -9Q-2 -3 -11 -9Z',milk);
    oval(c,-6,-11,1.5,1.5,ink);c.restore()
  }
  // Paired books and bins have matching emblems even in grayscale.
  const stamps=new Map();
  function stamp(c,color,id){
    if(!stamps.has(color))stamps.set(color,stamps.size%3);
    const i=(id??stamps.get(color))%3;
    if(i===0)path(c,'M0 -11L3 -4L11 -3L5 3L7 11L0 7L-7 11L-5 3L-11 -3L-3 -4Z',color);
    else if(i===1)oval(c,0,0,9,9,color);
    else path(c,'M0 -11L10 8H-10Z',color)
  }
  function book(c,x,y,w,color='#c45346',id){
    pos(c,x,y,w/100);shadow(c,49);
    c.translate(-2,-58);c.rotate(-.16);
    path(c,'M-39 -50H38V49H-28Q-42 48 -42 37V-40Q-42 -46 -39 -50Z',color,ink,4);
    path(c,'M-27 32H36V44H-29Q-38 43 -36 38Q-35 33 -27 32Z',milk);
    path(c,'M-42 38Q-42 29 -30 28H40V-50H-29Q-42 -50 -42 -39Z',color,ink,3.6);
    r(c,-34,-48,9,77,'#00000026');
    path(c,'M-17 -36H29V8H-17Z',milk);
    c.save();c.translate(6,-15);c.scale(1.55,1.55);stamp(c,color,id);c.restore();
    path(c,'M8 35H22V54L15 49L8 54Z','#efa932',ink,1.5);
    c.restore()
  }
  function box(c,x,y,w,color='#c45346',id){
    pos(c,x,y,w/100);shadow(c,53);
    r(c,-40,-15,11,14,ink);r(c,29,-15,11,14,ink);
    path(c,'M-43 -9V-103Q-43 -114 -32 -114H32Q43 -114 43 -103V-9Z',color,ink,2.8);
    r(c,-42,-94,8,84,'#0002');r(c,-33,-22,70,3,'#0002');
    path(c,'M-34 -87H34V-70H-34Z',ink);
    path(c,'M-31 -78H31V-72H-31Z','#fff4da');
    path(c,'M-47 -101Q-44 -123 -20 -119Q-8 -126 9 -119Q35 -122 44 -110Q56 -98 38 -99C15 -103 8 -95 -6 -98Q-25 -103 -38 -98Q-49 -95 -47 -101Z','#fffaf5',ink,2.3);
    oval(c,0,-46,17,17,milk);c.translate(0,-46);stamp(c,color,id);
    c.restore()
  }
  function chime(c,x,y,w,color='#be5442'){
    pos(c,x,y,w/100);shadow(c,58);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path(c,'M29 -98H39V-9H29Z M24 -10H43L47 -2H20Z','#80503d',ink,2.5);
      r(c,29,-86,9,13,color);r(c,29,-73,9,3,'#e8ad4b');c.restore()
    }
    path(c,'M-46 -103H46V-93H-46ZM-49 -109Q-21 -102 -11 -110Q-2 -116 10 -110Q26 -103 49 -109L46 -101Q21 -94 10 -101Q0 -107 -12 -101Q-21 -94 -46 -101Z',color,ink,2.4);
    path(c,'M0 -91V-78M0 -33V-14',null,ink,4);oval(c,0,-16,4,6,color,ink,2);
    path(c,'M-19 -56Q-19 -78 0 -78Q19 -78 19 -56L21 -36L26 -30Q0 -19 -26 -30L-21 -36Z','#d89a3b',ink,3);
    path(c,'M-16 -53Q-15 -71 0 -75Q-8 -70 -7 -38H-18ZM-21 -34Q0 -30 21 -34L23 -30Q0 -23 -22 -30Z','#ffda78');
    path(c,'M-17 -60Q0 -55 17 -60M-19 -42Q0 -37 19 -42',null,'#9e6124',2);
    path(c,'M0 -55L7 -49L0 -43L-7 -49Z',color);
    c.restore()
  }
  function stairs(c,x,w){
    for(let i=0;i<4;i++){
      const k=w*.5+i*12;
      r(c,x-k,169+11*i,k*2,11,'#b0a6a1');r(c,x-k,169+11*i,k*2,6,'#ece2d6');
    }
  }
  function doors(c,x,lit){
    pos(c,x,0,1);
    r(c,-110,-61,220,238,'#4c4441');
    for(let i=-2;i<2;i++){
      const xx=i*52;
      r(c,xx+4,-48,47,68,lit?'#d9a465':'#708599');
      r(c,xx+4,26,47,112,lit?'#efd29a':'#8ba2b0');
      r(c,xx+7,34,4,94,'#fff2dd35');
      r(c,xx+4,140,47,20,'#ffffff0b');
    }
    for(let s of [-9,6])r(c,s,92,4,24,'#ddb975');
    c.restore();
  }
  function lantern(c,x,y){
    pos(c,x,y,1);
    r(c,-1,-16,2,21,'#6f4a3e');r(c,-5,-4,10,5,'#825339');
    oval(c,0,12,15,16,'#c8523c');oval(c,0,12,8,16,'#e06443');
    r(c,-5,26,10,4,'#f4bb53');r(c,-1,30,2,6,'#915631');r(c,-2,34,4,12,'#b74a35');
    c.restore();
  }
  function dining(c){
    r(c,-1450,-1200,4450,1389,'#c77557');
    r(c,-1450,159,4450,40,'#d8b698');
    r(c,-1450,157,4450,7,'#f5e0bf');
    for(let i=-11;i<15;i++){
      const x=93+i*228;
      if(i===3)continue;
      pos(c,x,0,1);
      r(c,-91,-338,182,280,'#654940');r(c,-84,-324,168,258,'#9990a0');
      r(c,-92,-21,184,168,'#64483d');
      r(c,-86,-14,172,155,'#e9b576');
      path(c,'M-85 112L85 23V141H-85Z','#f5c886');
      for(let j=0;j<2;j++){
        const x=-48+j*91;
        r(c,x-2,0,4,63,'#6e4939');r(c,x-8,55,16,10,'#5f4941');
        path(c,j?'M27 76L37 63H49L59 76Z':'M-64 76L-54 63H-42L-32 76Z','#98523a');
        oval(c,x,77,11,3,'#ffeca4');
      }
      r(c,-3,-10,6,151,'#765441');r(c,-97,143,194,9,'#f8e1c7');
      path(c,'M-96 143Q-82 134 -58 140Q-26 139 -18 143M18 143Q68 132 94 143Z','#fff9ee');
      r(c,-106,13,211,33,'#64352629');
      for(let k=0;k<7;k++){
        const col=k%2?'#f6dfbd':'#a14b39';
        r(c,k*30-105,-8,30,33,col);oval(c,k*30-90,25,15,11,col)
      }
      path(c,'M-105 4Q-62 -10 -27 0Q19 -8 41 1Q94 -4 105 3V-18H-105Z','#fffbf6');
      c.restore()
    }
    const x=777;
    doors(c,x,true);
    pos(c,x,0,1);
    for(let a of [-149,110]){r(c,a,-60,39,251,'#f4dcbe');r(c,a+29,-60,10,251,'#d9aa83')}
    r(c,-176,-150,352,210,'#934635');r(c,-176,56,352,7,'#f6ce8c');
    path(c,'M-190 -5H190V9Q136 13 100 7T11 9T-91 7T-190 10Z','#fcf4e7');
    path(c,'M-27 31Q-24 50 0 50Q24 50 27 31Z','#f9deb0');
    path(c,'M-28 29H28M-11 26Q-7 22 -12 17M1 26Q7 21 2 15M12 26Q17 22 13 18',null,'#f9deb0',3.3);
    lantern(c,-133,77);lantern(c,133,77);c.restore();stairs(c,x,237);
    Props.draw(c,'tree',197,220,309,2);Props.draw(c,'tree',1256,214,285,1);
    for(const a of [376,1076])Props.draw(c,'hedge',a,214,151);
  }
  function library(c){
    r(c,-1450,-1220,4450,1421,'#8798ab');
    r(c,-1450,-209,4450,390,'#465568');
    for(let j=-22;j<38;j++){
      let x=80*j;
      r(c,x+3,-187,73,198,'#758fa0');
      r(c,x+3,17,73,121,['#91a7ba','#a9b8c2','#869daf'][Math.abs(j)%3]);
      path(c,'M'+(x+3)+' 107l73 -67v48l-73 50Z','#fff7df2a');
      if(j%3===0){
        r(c,x+4,94,72,42,'#637789');
        for(let n=0;n<9;n++)r(c,x+6+n*8,105+n%3*4,6,29-n%3*4,['#cf9070','#bfc1b8','#a2a89a'][n%3]);
        r(c,x+3,91,73,6,'#435567')
      }
    }
    r(c,-1450,135,4450,9,'#4e627a');r(c,-1450,144,4450,9,'#c4cee4');r(c,-1450,144,4450,3,'#fffaf5');
    for(let j=-10;j<21;j++){
      const x=j*160;
      r(c,x-15,-430,30,630,'#dbd9d0');r(c,x+4,-430,11,630,'#a9abae');
    }
    doors(c,560,false);
    for(let x of [388,661]){
      r(c,x,-140,71,311,'#d1d3d3');r(c,x+51,-140,20,311,'#a0a8b0');r(c,x,-131,9,302,'#e6e5dd')
    }
    pos(c,560,0,1);
    path(c,'M-202 8H202L237 48H-237Z','#c3cbd0');r(c,-237,47,474,19,'#717f8f');r(c,-237,47,474,9,'#f0f0ea');
    path(c,'M-233 47Q-224 34 -186 39Q-132 35 -103 44Q-49 40 11 47M94 47Q114 31 144 40Q169 29 209 46Z','#fff9ec');
    r(c,-100,66,200,8,'#916744');r(c,-30,0,60,46,'#435b74');
    path(c,'M-19 11Q-10 9 -2 14V36Q-11 30 -19 32ZM2 14Q12 9 19 11V32Q10 30 2 36Z','#fff9e9');
    c.restore();stairs(c,560,324);
    Props.draw(c,'tree',43,225,258,3);Props.draw(c,'tree',1148,223,328,2);
    for(const a of [202,901,1373])Props.draw(c,'hedge',a,213,158)
  }
  function square(c){
    r(c,-1450,-1270,4450,1501,'#bfcfdf');
    for(let i=-6;i<=10;i++){
      const x=262*i;
      let y=5+Math.abs(i%3)*24;
      r(c,x,y,261,180-y,'#c28265');r(c,x-2,y-7,265,14,'#8a6259');r(c,x-2,y-7,265,5,'#fff9ee');
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        r(c,x+12+j*42,y+19+k*51,24,36,'#686573');
        r(c,x+14+j*42,y+21+k*51,20,31,'#a0afc2');
        r(c,x+23+j*42,y+21+k*51,2,31,'#74737b');
      }
    }
    r(c,-1450,177,4450,38,'#a39891');
    for(let x=-1300;x<2780;x+=80){
      r(c,x,161,13,52,'#d2c2ac');oval(c,x+6,161,9,6,'#fff9eb')
    }
    r(c,-1450,171,4450,8,'#dfd1bd');r(c,-1450,169,4450,5,'#fff9ee');
    for(let j=-2;j<10;j++){
      let x=j*178;
      if(x>540&&x<860)continue;
      oval(c,x,191,95,19,'#617b78');oval(c,x,181,95,16,'#f4f0e8')
    }
    pos(c,715,0,1);
    // Broad eaves shelter a bronze handbell with its tall wooden clapper.
    path(c,'M-211 43Q-132 54 -98 25L-41 -14H41L98 25Q132 54 211 43L186 66H-186Z','#4a525f');
    path(c,'M-211 43Q-132 50 -98 19L-41 -20H41L98 19Q132 50 211 43L203 51Q121 56 88 32L43 -2H-43L-88 32Q-121 56 -203 51Z','#fffaf2');
    r(c,-149,64,298,13,'#814432');r(c,-162,59,324,9,'#994e3d');
    for(const x of [-139,112]){
      r(c,x,72,27,114,'#9a4738');r(c,x+3,72,6,114,'#c1694e');r(c,x-7,166,42,19,'#b1a19a');
      r(c,x-6,71,39,10,'#e5ad62')
    }
    path(c,'M-6 76H6V98H-6Z','#6f4634');oval(c,0,99,17,7,'#867653',ink);
    path(c,'M-52 148Q-37 135 -37 116Q-35 99 0 99Q34 99 37 117Q38 136 52 148L52 154Q0 168 -52 154Z','#8c754d','#544838',3);
    path(c,'M-35 114Q-16 118 37 114M-44 143Q0 151 44 143M-49 150Q0 157 49 150',null,'#d2b979',4);
    path(c,'M-23 120L-24 139L-9 141L-10 121Z','#a18e63');
    oval(c,0,164,6,8,'#67452e');
    c.restore();stairs(c,715,321);
    Props.draw(c,'tree',215,218,353,3);Props.draw(c,'tree',1175,218,320,1)
  }
  function paint(c,idx){
    c.save();c.lineCap=c.lineJoin='round';
    const snow=['#fff4e5','#f3f6f8','#faf5eb'][idx-3]||'#faf5eb';
    r(c,-1500,-1400,4500,3700,snow);
    if(idx===3){
      path(c,'M679 183H863C861 302 738 354 877 412Q971 450 1187 391Q1422 328 2600 379V510Q1465 465 1224 539C918 628 627 552 551 460Q504 404 235 554Q43 658 -1300 760V574Q41 509 202 408C457 251 677 360 679 183Z','#c7c3cd');
      path(c,'M552 493Q701 619 1089 578Q863 639 638 564Z M456 354Q350 338 199 432Q335 365 456 354Z','#fff4e598');
      dining(c);
    }else if(idx===4){
      path(c,'M382 170H728Q728 413 987 413H3000V561H962C718 558 575 729 474 1890H-257Q269 603 182 560H-1550V415H3C286 413 382 337 382 170Z','#b5c8d8');
      path(c,'M-52 410H51Q149 404 212 384M781 340Q849 404 1022 409H1603M698 620Q789 561 959 565H1550',null,'#d3dce2',9);
      library(c);
    }else{
      path(c,'M574 207H851Q868 292 1097 378Q1280 449 2710 432V596Q1366 576 1121 659Q867 752 856 1950H530Q602 810 333 672Q162 590 -1280 610V436Q223 442 415 355Q554 295 574 207Z','#c4c8d4');
      oval(c,713,506,457,224,'#c4c8d4');
      oval(c,713,506,423,193,null,'#dde0e7',7);
      oval(c,713,506,394,177,null,'#d9dce5',3);
      oval(c,713,506,282,125,'#d3d5dd');
      square(c);
    }
    for(let j=-9;j<29;j++){
      const x=j*68+8;
      if(Math.abs(x-[777,560,715][idx-3])<195)continue;
      oval(c,x,215,46,9,'#94a1ad33');oval(c,x,211,47,9,snow)
    }
    path(c,'M-1300 847Q-10 780 216 831Q421 814 618 846Q887 883 1068 821Q1196 790 1424 826L3000 832V2000H-1300Z','#dfe3eb');
    path(c,'M-1300 860Q-10 798 216 847Q421 830 618 862Q887 894 1068 836Q1196 806 1424 841L3000 845V2000H-1300Z',snow);
    for(let j=0;j<69;j++){
      const x=((383*j+idx*72)%1939)-206, y=(j*163+idx*22)%582+227, w=3+(j*23)%9;
      oval(c,x,y,w,w*.31,'#7886a027');
      if(j%6===0)Props.leaf(c,x,y-1,w+5,j*.53)
    }
    c.restore()
  }
  window.Ch2={paint,cat,dish,book,box,chime};
})();
