/* Hand-pixelled place vignettes. Native resolution 256 x 88. */
(function(){
"use strict";
window.paintRoom=function(ctx,type,opt={}){
  const c=ctx, I='#483346', wine='#6b4050', nut='#975446', wood='#bd7045', gold='#eea94f', brass='#ffcb69', cream='#fff2bf', white='#fff9e6', leaf='#347563', teal='#387783';
  c.save(); c.imageSmoothingEnabled=false;
  c.beginPath(); c.rect(0,0,256,88); c.clip();
  let state=109;
  const rand=n=>Math.floor(((state=(1664525*state+1013904223)>>>0)/4294967296)*n);
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
  function box(x,y,w,h,col,s=I){r(x,y,w,h,s);r(x+1,y+1,w-2,h-2,col)}
  function oval(x,y,w,h,col){
    for(let j=0;j<h;j++){
      const k=Math.round((1-Math.sqrt(1-((2*j+1)/h-1)**2))*w/2);
      r(x+k,y+j,w-2*k,1,col)
    }
  }
  function l(x,y,u,v,col,t=1){let n=Math.max(1,Math.abs(u-x),Math.abs(v-y));for(let j=0;j<=n;j++)r(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),t,t,col)}
  function stripe(x1,x2,y1,y2,s,col){for(let y=y1;y<y2;y++)r(x1+(y-y1)*s,y,x2-x1,1,col)}
  function shine(x,y,col=white){r(x,y-2,1,5,col);r(x-1,y,3,1,col)}
  function wall(y,col='#f8d994'){
    r(0,0,256,y,col);r(0,0,256,4,'#7f46522e');
    for(let i=0;i<135;i++)r(rand(256),rand(y),rand(4)+1,1,'#90404619');
    r(0,y-6,256,6,wine);r(0,y-5,256,3,wood);r(0,y-6,256,1,cream)
  }
  function floor(y,col='#dfa462',minor='#bb7152',hi='#f9c273'){
    r(0,y,256,88-y,col);
    for(let j=0;j<10;j++){
      const yy=y+j*5+Math.floor(j*j*.65);
      if(yy>=88)break;
      r(0,yy,256,1,minor);r(0,yy+1,256,1,hi);
      for(let x=j%2?-12:10;x<256;x+=40+j*5)l(x,yy,x+Math.round((x-128)/34),yy+5+j,minor);
      for(let i=0;i<40;i++)r(rand(256),yy+2+rand(3+j),2+rand(8),1,'#95535521')
    }
    r(0,y,256,3,'#9c505029')
  }
  function tree(x,y,d,a=0){
    const p=[['#b8573e','#eb7b32','#ffab32','#ffdd59'],['#bf742c','#eea62d','#ffcc3d','#fff079'],['#676d3b','#9ca548','#cad549','#e2e372']][a];
    r(x-1,y,3,d+7,'#795045');l(x,y+d-2,x-d*.6,y+1,'#795045',2);
    for(let k=0;k<10;k++){
      let xx=x+rand(d)-d/2,yy=y+rand(d)-d/2;
      oval(xx-d/2,yy-d/2,d,d,p[0]);oval(xx-d/2,yy-d/2,d,d*.8,p[1]);
      oval(xx-d/2+1,yy-d/2,d*.7,d*.48,p[2]);
      for(let j=0;j<10;j++)r(xx-d/2+rand(d),yy-d/2+rand(d),1+rand(3),1,p[rand(4)])
    }
  }
  function windowPane(x,y,w,h,night=false){
    box(x-3,y-3,w+6,h+7,wood,wine);
    r(x-2,y-2,w+4,h+2,cream);r(x-1,y-1,w+2,h+2,wine);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    r(x,y,w,h,night?'#334066':'#81d6e7');r(x,y+9,w,h,night?'#504e80':'#b9eef0');
    if(night){
      for(let i=0;i<30;i++)r(x+rand(w),y+rand(h),1,1,'#fff4cb');
      oval(x+w*.7,y+6,10,10,cream);oval(x+w*.7+3,y+5,9,9,'#41456d');
    }else{
      for(let j=0;j<w/20;j++){let xx=x+rand(w),yy=y+rand(14);r(xx,yy,18,2,white);r(xx+5,yy-2,8,2,white)}
    }
    for(let i=0;i<w;i+=22){
      let yy=y+h-14-rand(9);
      r(x+i,yy,23,27,night?'#273357':'#edcc95');r(x+i,yy,22,3,night?'#202644':nut);
      for(let b=0;b<3;b++)for(let a=0;a<3;a++)r(x+i+3+a*6,yy+5+b*6,4,4,night?(rand(3)?'#373959':gold):'#7ca2a7');
    }
    for(let i=-6;i<w+10;i+=12)tree(x+i,y+h-7-rand(8),11,rand(3));
    if(night)r(x,y,w,h,'#242451a8');
    stripe(x+w*.4,x+w*.4+7,y,y+h,-.65,'#ffffff40');stripe(x+w*.4+10,x+w*.4+12,y,y+h,-.65,'#ffffff40');
    c.restore();
    for(let i=22;i<w-3;i+=23){r(x+i-1,y,4,h,wine);r(x+i,y,2,h,cream)}
    r(x,y+12,w,3,wine);r(x,y+12,w,1,cream);
    box(x-5,y+h+1,w+10,4,gold,wine);r(x-4,y+h+1,w+8,1,cream)
  }
  function plant(x,y,size=1){
    c.save();c.translate(x,y);c.scale(size,size);
    oval(-9,-3,20,4,'#5b385952');
    for(let i=0;i<10;i++){
      let dx=rand(18)-9,dy=-11-rand(13);
      l(0,-6,dx,dy,'#356050');oval(dx-3,dy-3,6,7,'#29544a');
      oval(dx-3,dy-3,6,5,i%2?'#528b47':'#7dac49');r(dx-2,dy-2,3,1,'#d2e370')
    }
    box(-5,-9,10,9,'#cf6341');r(-4,-7,6,5,'#f6904a');r(-4,-7,2,5,'#ffb966');
    box(-6,-10,12,4,'#de7844');r(-5,-9,8,1,brass);
    c.restore()
  }
  function books(x,y,n){
    const p=['#63827c','#c25145','#efac42','#5490ac','#bdd987','#fdefc4','#d58169'];
    for(let i=0;i<n;i++){let w=3+rand(4),h=7+rand(8);box(x,y-h,w+1,h+1,p[rand(p.length)],wine);r(x+1,y-h+2,w-1,1,cream);r(x+1,y-2,w-1,1,'#94514d77');x+=w}
  }
  function note(x,y,w,h,co=cream){
    box(x,y,w,h,co,nut);r(x+2,y+2,w-4,2,'#d66b49');
    for(let b=5;b<h-1;b+=2)r(x+2,y+b,w-5-rand(w/4),1,'#955848a6')
  }
  function clock(x,y){
    oval(x-7,y-7,15,15,I);oval(x-6,y-6,13,13,wood);oval(x-5,y-5,11,11,cream);
    l(x,y,x,y-4,wine);l(x,y,x+3,y+1,wine);r(x,y,1,1,'#ca5336')
  }
  const coats=[['#d57535','#ffbb42'],['#385d84','#66a1c0'],['#a4454d','#eb6c58'],['#458471','#8dc089'],['#90648c','#d7a7c9'],['#bf9471','#fff4ce']];
  function student(x,y,i,face='back',scale=1){
    let [lo,hi]=coats[i%6],[hair,hairLight]=[[I,'#634554'],['#763946','#aa5542'],['#342d44','#534254'],['#543445','#81514e'],['#484052','#79607a']][i%5];
    c.save();c.translate(x,y);c.scale(face==='left'?-scale:scale,scale);
    oval(-9,-3,19,5,'#522e4a54');
    for(let u of [-5,1]){
      r(u,-9,4,9,I);r(u,-8,3,5,'#55516a');r(u,-2,5,2,I);r(u+1,-2,3,1,cream)
    }
    box(-6,-16,12,10,lo);r(-5,-16,9,7,hi);r(-5,-15,2,7,lo);r(5,-14,2,6,I);
    r(5,-12,1,3,hi);r(5,-9,1,2,'#ffcb94');
    oval(-7,-29,15,14,I);oval(-6,-28,13,12,hair);r(-7,-25,14,6,hair);
    r(-4,-27,8,2,hairLight);r(-5,-26,2,3,hairLight);r(0,-26,3,1,'#ffbf9259');
    if(face==='back'){
      if(i%3===0){r(-7,-20,14,5,hair);r(-5,-18,11,4,hair);r(-6,-17,2,2,hairLight)}
      if(i%3===1){oval(-3,-32,7,6,hair);r(-2,-28,5,1,gold)}
      box(-4,-15,9,9,i%2?nut:'#475270');r(-3,-14,7,2,i%2?gold:'#7481a4');r(-2,-10,5,2,i%2?wood:'#8283a6');r(0,-11,1,2,cream);
    }else{
      r(1,-23,6,6,'#ffcd96');r(3,-24,3,2,'#ffcd96');r(7,-22,1,3,I);r(5,-22,1,2,I);r(2,-20,2,1,'#e17c60');
      r(0,-23,2,3,hair);r(-1,-21,2,2,'#ffbd81');r(3,-18,4,1,'#f29a65');r(1,-17,6,1,I);
      box(-8,-15,6,9,i%2?'#4d687d':wood);r(-7,-14,3,2,i%2?'#79acae':gold);
      r(0,-14,2,5,lo);r(2,-10,3,2,hi);r(5,-10,2,2,'#ffca94');
      if(i%3===0){oval(-10,-24,6,11,hair);r(-7,-24,2,3,gold)}
    }
    c.restore()
  }
  function dorm(){
    const night=!!opt.night;
    wall(72,'#ffd99b');floor(72);
    r(0,0,256,4,wine);r(0,1,256,2,wood);
    windowPane(175,7,74,47,night);
    for(let x of [168,240]){
      box(x,1,14,55,'#43857a',teal);r(x+3,1,3,52,'#82bb8d');r(x+9,1,2,53,'#76a884');
      for(let j=0;j<6;j++)r(x+1,10*j+3,12,1,'#a5cb9566');
      r(x-1,34,16,3,brass)
    }
    box(-3,4,40,78,wood);r(0,6,34,73,wine);
    for(let j=0;j<4;j++){
      books(0,21+j*18,6);
      if(j===2){box(9,45,22,12,'#80a48e');r(11,46,17,2,'#c9dab2');box(16,49,7,4,cream)}
      box(-2,22+j*18,39,4,wood);r(0,22+j*18,34,1,brass)
    }
    for(let x of [41,154]){box(x,5,6,78,wood);r(x+1,6,2,74,brass)}
    r(47,38,107,34,'#e0a068');r(47,39,107,8,'#b67556');r(47,47,107,5,'#cc8257');
    box(45,29,111,9,'#ce7852');r(46,30,109,2,'#ffd47c');
    box(47,24,107,6,'#ebd9ad');r(48,25,102,2,white);
    box(47,8,5,19,wood);oval(50,17,27,10,'#e5ba8d');oval(51,17,23,8,white);
    // A sleepy student lit by the phone screen.
    oval(55,10,22,16,I);oval(57,10,18,12,'#593c49');oval(62,13,15,11,'#ffcb93');
    r(60,12,11,4,I);r(59,14,7,5,I);r(60,12,6,1,'#ab6858');r(67,17,3,1,I);r(73,16,2,1,I);r(67,19,2,1,'#ed896e');r(72,20,2,1,wine);
    oval(74,18,21,8,'#eb8a4b');l(76,19,82,13,'#ffca89',3);
    box(81,7,6,10,I);r(82,8,3,6,'#81e5dc');r(82,8,2,3,white);r(82,14,3,2,'#ffcd85');
    oval(86,15,62,15,'#4d8381');r(88,18,61,11,'#43818d');
    for(let j=0;j<4;j++){let x=87+j*15;oval(x,14+rand(3),18,11,'#77b2a1');r(x+4,17,5,1,'#9dd4b7');r(x+7,20,3,2,cream);r(x+4,25,4,2,'#82c2ad')}
    r(91,15,3,14,'#e7cb8c');r(99,15,1,14,'#e7cb8c');
    box(90,21,65,3,wood);r(91,22,63,1,brass);
    for(let x=91;x<155;x+=15)box(x,23,3,8,wood);
    // Desk, study lamp and pinboard.
    note(86,43,15,12);note(103,41,10,11,'#ffc879');
    box(52,57,83,5,wood);r(53,57,81,2,brass);box(53,61,21,18,'#d38856');r(75,61,3,18,wine);r(128,61,4,18,wine);
    for(let j=0;j<3;j++){r(54,62+j*5,19,1,nut);r(61,64+j*5,6,1,cream)}
    books(54,56,5);
    box(81,47,24,10,I);r(83,48,20,8,'#5b94b0');r(84,49,17,1,'#bdeddf');r(85,51,7,2,'#ffc989');r(85,54,14,1,'#a9d9cc');r(79,56,28,1,'#d1dfd4');
    l(121,56,124,45,I,2);l(124,45,115,43,I,2);
    oval(110,41,9,6,'#d05741');r(109,46,10,2,brass);r(110,47,8,1,white);
    box(86,64,21,10,'#527d72');r(87,65,19,2,'#8bbb90');r(88,74,3,9,I);r(103,74,3,9,I);
    for(let y=33;y<=80;y+=8){let u=135-(y-33)/6;box(u,y,16,4,wood);r(u,y,16,1,brass)}
    for(let x of [134,149]){l(x,31,x-8,84,I,4);l(x+1,31,x-7,83,'#e7a15f',2)}
    plant(198,55);books(212,55,4);
    box(176,65,87,16,'#338386');r(177,66,80,3,'#77b3a2');
    for(let x=177;x<256;x+=21){box(x,69,20,12,'#50998a');r(x+7,71,6,2,brass)}
    oval(175,58,25,9,nut);oval(185,57,15,9,'#f7a448');r(186,54,4,6,'#d9793a');r(196,54,4,6,'#d9793a');r(188,60,3,1,I);r(194,60,3,1,I);r(191,62,2,1,cream);
    plant(245,82,1.5);plant(15,89,1.3);
    for(let j=0;j<13;j++){let x=41+j*10,y=2+Math.round(Math.sin(j*.28)*3);r(x,y,10,1,wine);r(x+4,y+1,2,3,I);oval(x+3,y+2,4,4,brass);r(x+4,y+3,2,2,white)}
    if(night){
      r(0,0,256,88,'#271d4f87');
      for(let [x,y,s] of [[113,49,20],[80,14,9],[92,53,8]]){
        for(let j=4;j>=1;j--)oval(x-j*s/2,y-j*s/3,s*j,j*s*.75,'#ffb05322')
      }
      r(110,46,9,2,'#fff6ad');r(82,9,3,5,'#baf8eb')
    }else{
      stripe(191,211,7,88,-.72,'#ffffb926');stripe(214,221,7,88,-.72,'#ffffce30');
    }
  }
  function canteen(){
    wall(53);floor(53,'#e5bf89','#bb8c6b','#f4d7a2');windowPane(-6,-1,44,41);
    for(let j=0;j<3;j++){
      const x=41+j*72;
      box(x,10,72,42,'#508381');r(x+3,13,66,24,'#96b5a1');
      r(x+4,21,64,1,cream);
      for(let k=0;k<9;k++){r(x+6+k*7,17+rand(2),5,4,['#e49356','#df5239','#f5cf7a'][rand(3)]);r(x+6+k*7,16,4,1,white)}
      for(let k=0;k<2;k++){
        const u=x+13+k*32;
        oval(u-6,23,16,13,white);oval(u-3,18,11,10,nut);oval(u-2,19,9,8,'#ffc983');
        oval(u-4,15,13,6,white);r(u-4,20,14,1,'#9ac8c2');r(u,22,1,2,I);r(u+5,22,1,2,I);r(u-1,24,8,3,'#b2dacf');
        r(u-2,28,9,7,j%2?leaf:'#bd5040');
      }
      box(x+2,27,68,12,'#547773');
      for(let k=0;k<4;k++){
        const u=x+4+k*16;
        box(u,30,16,7,'#c5cdc1');r(u+1,31,13,4,'#83574b');
        for(let t=0;t<14;t++)r(u+2+rand(11),30+rand(5),2,2,[[brass,gold,wood],['#aacf55','#548347','#fcce57'],['#d64b34','#f58634',cream],[white,cream,'#e8bd89']][(k+j)%4][rand(3)]);
        r(u+1,36,14,1,white)
      }
      r(x+3,28,66,1,white);stripe(x+16,x+21,28,37,-.7,'#ffffe83d');
      box(x-1,37,74,5,wood);r(x,38,72,1,brass);
      for(let k=0;k<9;k++){r(x+k*8+2,43,1,7,'#2f6865');r(x+k*8+3,43,1,7,'#79ad95')}
      box(x,0,72,15,'#a03b38');r(x+1,1,70,11,'#db5640');
      for(let k=0;k<8;k++){let u=x+1+k*9; oval(u,9,8,8,I);oval(u,8,8,8,k%2?'#f9cf7c':'#ca493a');r(u,4,8,8,k%2?cream:'#f27849')}
      box(x+15,-2,42,12,'#ffe19a',wine);
      for(let k=0;k<4;k++){oval(x+18+9*k,1,8,7,wine);oval(x+19+9*k,2,6,5,[gold,leaf,'#e66a3f',white][(k+j)%4]);r(x+20+9*k,3,3,1,cream)}
    }
    plant(18,57,1.5);student(80,56,1);student(220,56,3);
    if(opt.crowd){
      for(let k=0;k<3;k++)for(let j=0;j<4;j++)student(60+72*k+j*12,56+j*4,2*j+k,j<1?'back':'left');
      student(24,70,0,'right');student(43,73,5,'right')
    }else student(156,58,4);
    for(let x of [-10,87,185]){
      for(let y of [67,81])for(let n of [9,44]){r(x+n,y,3,9,wine);box(x+n-6,y-2,17,5,'#44938a');r(x+n-5,y-2,15,1,'#9bd7aa')}
      box(x+6,74,5,13,nut);box(x+49,74,5,13,nut);box(x,67,60,11,wood);r(x+1,68,58,6,'#f4ae62');r(x+1,68,58,1,cream);
      for(let u of [x+5,x+34]){box(u,68,18,6,'#bf6045');oval(u+2,68,8,5,white);oval(u+11,68,5,5,'#7aab46');r(u+9,69,4,2,gold)}
      box(x+24,64,5,7,leaf);r(x+25,63,3,4,white);
    }
    student(69,91,5,'left',1.15);student(192,95,0,'back',1.2);
    stripe(18,34,0,81,.7,'#fff9ae22')
  }
  function lift(){
    wall(61,'#ffd68c');floor(61,'#eec187','#d5946e','#ffdc9b');
    for(let x=0;x<256;x+=26)r(x,0,1,55,'#d59967');
    r(0,31,256,25,'#a76e58');r(0,30,256,2,'#874f4c');r(0,30,256,1,cream);
    for(let x of [23,147]){
      box(x,7,84,55,'#695364');box(x+2,9,80,52,'#c39d81');r(x+4,10,75,2,'#ffcf91');
      box(x+6,12,72,50,'#392e45');
      let opening= x===147 && opt.count>0;
      if(opening){
        box(x+9,14,65,45,'#277076');r(x+14,16,56,32,'#87b6a1');
        r(x+13,16,58,4,'#dbebbe');r(x+20,17,44,2,white);r(x+13,42,58,1,'#fce3a0');
        for(let k=0;k<3;k++)student(x+28+k*14,55,1+k,'left',.8)
      }
      for(let j=0;j<2;j++){
        const w=opening?11:34,u=x+8+j*(68-w);
        box(u,14,w,47,'#93aab0');r(u+2,15,w-4,45,'#b8cbbe');r(u+2,15,2,45,'#d5dcbc');
        c.save();c.beginPath();c.rect(u+1,15,w-2,45);c.clip();
        for(let i of [0,4,18])stripe(u+15+i,u+17+i+(i===4?6:0),14,60,-.65,'#fff3cb68');
        c.restore();r(u+1,55,w-2,4,'#799098');r(u+1,15,w-2,2,'#65808b')
      }
      box(x+31,1,22,9,'#292e46');let a=x+38,b=x===23?'#ff6951':'#98f3a3';
      for(let j=0;j<3;j++)r(a-j,x===23?4+j:6-j,j*2+1,1,b);
      r(a+6,3,4,1,b);r(a+6,5,4,1,b);r(a+6,7,4,1,b);r(a+6,3,1,5,b);r(a+9,5,1,3,b);
      r(x+4,61,76,2,'#827078');r(x+6,61,72,1,cream)
    }
    box(124,24,9,19,'#809799');r(125,25,6,16,'#cbd0b7');
    for(let i of [28,35]){oval(126,i,5,5,wine);oval(127,i+1,3,3,i===28?'#ff6d3d':'#ecb773')}
    note(109,11,12,17);note(134,12,11,14);plant(9,64,1.3);plant(246,65,1.5);
    for(let i=0;i<Math.min(12,Math.max(0,opt.count??5));i++)student(197-16*i,68+Math.floor(i*1.55),i%5,i===0?'back':'right',1+i*.012);
    for(let x of [10,82,154,226]){oval(x-5,84,12,3,I);box(x-1,71,4,14,'#9ba9ac');oval(x-2,68,6,6,wine);oval(x-1,69,4,3,brass);if(x<226){l(x+4,73,x+36,76,'#ae343d',2);l(x+36,76,x+70,73,'#ae343d',2)}}
  }
  function classroom(){
    wall(51);floor(51);windowPane(-4,1,47,39);
    box(50,2,155,40,wood);box(53,5,149,34,'#245958');r(54,6,147,3,'#214b4f');
    for(let i=0;i<200;i++)r(55+rand(141),8+rand(30),1+rand(6),1,'#9cd9a01c');
    for(let y of [12,19,26,33]){
      let x=63;
      for(let n=0;n<9;n++){let w=2+rand(5);r(x,y,w,1,'#b5d5b5');if(rand(3))l(x+1,y+1,x+w-1,y-3,'#b5d5b5');else r(x,y-2,w-1,1,brass);x+=w+2}
    }
    l(139,33,139,10,white);l(139,33,189,33,white);
    l(141,12,178,30,'#dceec6');l(142,29,183,11,'#fcb663');r(160,21,2,2,white);
    for(let i=0;i<4;i++)r(160,23+i*3,1,1,cream);
    r(176,38,9,2,wood);r(66,38,6,1,white);r(51,40,153,1,brass);clock(230,10);note(212,18,15,20);note(231,21,12,11,'#a8d1b4');
    plant(24,54,1.3);plant(244,54,1.2);
    student(139,53,1,'right',1.1);l(145,42,164,21,brass);
    box(99,41,47,16,nut);box(98,40,49,5,wood);box(104,46,37,9,wood,nut);r(99,41,47,1,brass);r(105,38,14,2,cream);r(105,37,14,1,'#d45845');
    for(let j=0;j<2;j++){
      let y=56+20*j;
      for(let i=0;i<4;i++){
        let x=-5+j*3+i*66;
        box(x,y,60,16,nut);box(x,y,60,9,wood);r(x+1,y+1,58,5,'#efa857');r(x+1,y+1,58,1,cream);
        for(let u of [x+7,x+36]){box(u,y+1,14,5,cream,nut);r(u+7,y+1,1,4,wood);r(u+8,y+2,4,1,'#ab9086')}
        for(let k=0;k<2;k++){
          let u=x+13+k*29;
          if(i+j+k!==3)student(u,y+20,(i*3+k*2+j)%6,'back',j===0?.95:1.14);
          box(u-9,y+14,19,8,wood);r(u-8,y+15,17,1,brass)
        }
      }
    }
    stripe(-18,11,1,88,.85,'#fff6a933');stripe(15,22,0,88,.85,'#ffffb626');
  }
  function bath(){
    wall(59,'#b5dfd5');floor(59,'#96c6b6','#6d9e9b','#cae4ca');
    for(let j=0;j<8;j++)for(let i=0;i<25;i++){let x=i*11,y=j*7;r(x,y,11,1,'#f8f3d6');r(x,y,1,7,'#f8f3d6');if(!rand(6))r(x+1,y+1,10,6,'#81c2bc')}
    for(let j=0;j<4;j++)for(let k=0;k<2;k++){
      let x=3+19*j,y=5+26*k;
      box(x,y,20,27,teal);r(x+2,y+2,16,23,j%2?'#56a499':'#5597a3');r(x+2,y+2,15,1,'#c9f0da');
      for(let v=0;v<3;v++)r(x+5,y+5+2*v,10,1,'#2e6976');
      r(x+14,y+13,2,6,I);r(x+14,y+13,2,3,cream);r(x+4,y+13,6,4,cream);r(x+5,y+15,4,1,wood)
    }
    box(104,7,85,53,wood);box(107,10,79,50,'#244158');
    windowPane(208,2,50,37);plant(245,65,1.4);
    r(109,13,75,45,'#477d8d');r(115,16,62,39,'#80c9c4');
    r(107,50,77,8,'#397e8b');r(107,51,77,3,'#bce6d2');
    for(let i=0;i<36;i++)oval(110+rand(62),30+rand(21),10+rand(14),6+rand(8),'#f6f7dd6b');
    box(99,6,95,4,wood);r(101,7,91,1,brass);
    for(let i=0;i<4;i++){
      let x=105+21*i;
      box(x,8,20,27,'#32698b');r(x+1,9,15,23,'#4589a1');r(x+2,10,3,21,'#5899b0');
      r(x+1,30,18,2,'#ffdaa3');r(x+1,28,18,1,cream)
    }
    // Three plumes of steam embroidered on the door curtain.
    oval(135,19,23,8,cream);oval(137,18,19,6,'#4589a1');
    for(let x of [140,146,152])for(let i=0;i<9;i++)r(x+Math.round(Math.sin(i*.72)),12+i,2,1,cream);
    note(84,10,13,19);clock(199,12);
    if(opt.crowd)for(let i=0;i<7;i++)student(149-17*i,63+Math.floor(i*1.6),i,i===0?'back':'right');
    student(196,68,4,'left');
    for(let i=0;i<3;i++){
      let x=6+i*103,y=74;
      box(x,y,49,6,wood);r(x+1,y+1,47,1,brass);r(x+4,80,4,8,wine);r(x+41,80,4,8,wine);
      for(let j=0;j<3;j++){let u=x+9+j*6,h=7+rand(6);box(u,y-h,6,h,[white,'#e78c63',brass][j]);r(u+1,y-h-2,4,3,leaf)}
      box(x+6,y-7,24,8,i%2?'#e68461':'#5ba4af');r(x+7,y-6,22,1,cream);for(let k=0;k<5;k++)r(x+9+4*k,y-4,2,3,teal);
      for(let j=0;j<2;j++){box(x+31,y-4-j*4,16,5,j?cream:'#e39b8b');r(x+33,y-3-j*4,9,1,white)}
    }
    oval(79,79,14,8,'#ed9c28');oval(79,78,13,6,'#ffde54');oval(86,73,8,9,'#ffde54');r(91,75,1,2,I);r(93,77,4,2,'#de5c31');r(81,80,6,1,cream);
    for(let i=0;i<10;i++){let x=85+rand(116),y=24+rand(49);oval(x,y,5,5,'#ffffe77a');oval(x+1,y+1,3,3,'#5ba8c48c');r(x+1,y+1,1,1,white)}
  }
  function garden(){
    const stage=opt.stage??0;
    r(0,0,256,88,'#77c8df');r(0,9,256,29,'#9cdeea');r(0,17,256,25,'#cef0e5');
    for(let i=0;i<9;i++){
      let x=rand(230),y=rand(20);r(x,y,24,3,cream);oval(x+3,y-3,11,6,cream);oval(x+8,y-5,10,8,cream)
    }
    // Main building, back garden view.
    for(let i=0;i<3;i++){
      let x=[67,151,106][i],y=i===2?10:21,w=i===2?46:40;
      r(x,y,w,29,'#bd815e');r(x+1,y+2,w-3,28,'#ffe2a2');
      r(x-2,y-2,w+4,4,'#485666');r(x-1,y-2,w+2,2,'#60908b');
      for(let j=0;j<3;j++)for(let k=0;k<Math.floor(w/6);k++){
        let u=x+3+k*6,v=y+5+7*j;
        r(u,v,4,6,'#fff1c6');r(u,v,3,5,'#53727b');r(u,v+2,3,1,'#a3c1bb')
      }
    }
    r(128,0,1,9,wine);r(129,1,9,4,'#cf4b37');r(136,2,4,4,'#e06f3b');
    for(let x=0;x<270;x+=17)tree(x,35+rand(4),13,rand(3));
    for(let x of [9,34,56,208,228,250])tree(x,17+rand(10),17+rand(10),rand(2));
    for(let i=0;i<2;i++){let x=i?240:11;r(x-5,7,9,46,nut);r(x-4,14,3,40,wood);l(x,31,x+(i?-24:24),5,nut,4);tree(x,4,34,i)}
    r(0,43,256,45,'#839443');r(0,48,256,33,'#b7bc51');
    for(let i=0;i<500;i++)r(rand(256),43+rand(45),rand(4)+1,1,['#809042','#d0ce63','#ecb53f','#e3d87a'][rand(4)]);
    for(let y of [39,44]){r(0,y,256,4,nut);r(0,y,256,2,'#f4bc66');r(0,y,256,1,cream)}
    for(let x=0;x<262;x+=17){box(x,36,6,15,'#d48849',nut);r(x+1,36,3,13,'#ffce6b');r(x+1,35,4,2,cream)}
    for(let i=0;i<42;i++){
      let x=rand(255),y=rand(51);
      r(x,y,3,1,i%2?gold:'#ffec81');r(x+1,y-1,2,1,i%2?'#dd6e2f':brass)
    }
    for(let j=0;j<3;j++){
      let y=53+12*j,x=47-j*16,w=164+j*32;
      r(x-2,y-2,w+4,10,nut);r(x,y-3,w,9,'#8f5038');r(x-2,y-2,w+4,1,'#d87a42');
      r(x-2,y+5,w+4,3,wood);r(x-2,y+5,w+4,1,brass);
      for(let i=0;i<100;i++)r(x+rand(w),y-1+rand(6),1+rand(4),1,['#654039','#c37744','#a75933'][rand(3)]);
      for(let i=7;i<w-2;i+=14+j*2){
        let u=x+i,v=y+2;
        oval(u-5,v-2,11,4,'#583739');
        if(stage===0)continue;
        const h=stage===1?3:stage===2?5+j:9+j*2+rand(3);
        l(u,v,u-1,v-h,'#437635',2);
        for(let k of [-1,1]){
          let d=stage===1?3:5+j;
          l(u,v-1,u+k*d,v-d-1,'#345f37',2);l(u,v-1,u+k*d,v-d-2,k<0?'#a8cf45':'#72ae37',2)
        }
        if(stage===1)continue;
        const [lo,me,hi]=[['#bd3c3b','#ef5251','#ff9c69'],['#d77328','#ffb022','#ffed6f'],['#bc5362','#e9768a','#ffc8a6'],['#d49669','#ffe5ad','#fffdd8']][rand(4)];
        v-=h;
        if(stage===2){oval(u-2,v-5,5,6,lo);r(u-1,v-5,2,4,me);r(u-1,v-5,1,2,hi)}
        else{
          oval(u-4,v-6,9,7,lo);r(u-4,v-7,2,4,me);r(u+3,v-7,2,5,lo);r(u-1,v-7,3,5,me);
          oval(u-3,v-5,6,5,me);r(u-3,v-6,2,3,hi);r(u-1,v-6,2,1,hi);r(u+1,v-4,2,2,hi)
        }
      }
    }
    for(let x of [5,241])for(let j=0;j<19;j++){
      let u=x+rand(14)-5,y=52+rand(36);
      r(u,y,2,6,leaf);oval(u-2,y-2,5,5,j%2?cream:gold);r(u,y,2,1,wood)
    }
    // Turquoise watering can.
    oval(7,80,30,6,'#4f462a88');oval(6,68,13,12,I);oval(7,69,11,10,'#65b798');oval(9,71,7,6,'#829643');
    l(24,78,36,66,I,4);l(24,78,36,66,'#75c2a0',2);l(34,64,40,70,I,2);
    box(13,69,16,13,teal);r(14,70,10,10,'#5ab096');r(15,71,3,8,'#a0dcac');r(14,70,14,1,cream);r(14,80,14,1,'#377975');
    shine(54,33);shine(170,14);shine(209,50);
  }
  const scenes={dorm,canteen,elevator:lift,'class':classroom,bath,garden};
  (scenes[type]||dorm)();
  c.restore();
};
})();
