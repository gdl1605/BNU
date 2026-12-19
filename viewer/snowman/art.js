// 北师大冬景。建筑、雪道和标题都在矢量坐标中绘制。
(() => {
  'use strict';
  let c;
  const ink='#353440', snow='#fcf6ed', shade='#b9c2d9', edge='#e7ddd5';
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function shape(d,f,s,l=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}}
  const oval=(x,y,w,h,color,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()};
  function panes(x,y,w,h,lit,v){
    r(x-5,y-6,w+10,h+8,'#b3604b');
    r(x-5,y-9,w+10,9,'#f1d9c4');r(x,y,w,h,'#464b59');
    r(x+5,y+4,w-10,h-7,lit?'#edb776':['#8392ac','#7d889f','#98a4b6'][v%3]);
    shape('M'+(x+5)+' '+(y+h*.55)+'l'+(w-10)+' '+(-h*.35)+'v'+(h*.8-3)+'h'+(10-w)+'Z',lit?'#ffdb98':'#ffffff18');
    r(x+w*.48,y,4,h,'#4a4d5a');r(x,y+h*.36,w,4,'#494c58');
    r(x-7,y+h,w+14,9,'#e4cbbb');r(x-7,y+h,w+14,3,'#fffaf1');
  }
  function hall(base,stage,door){
    c.save(); c.translate(door,base);
    for(let k=-5;k<=5;k++){
      const x=k*410-205;
      r(x,-830,411,796,['#bd6851','#b97860','#b66756'][stage]);
      r(x,-246,410,10,'#a45948'); r(x,-252,410,8,'#e2c0ad');
      r(x,-340,20,311,'#aa5341');r(x,-340,13,311,'#cc7760');r(x,-37,410,37,'#d6c2b5');
      r(x,-43,410,8,'#edddce');
      for(let j=0;j<3;j++) {
        const xx=x+47+j*124;
        panes(xx,-195,68,125,stage===2&&(j+k+7)%3!==0,k+5+j);
        panes(xx,-404,68,119,stage===2&&(j-k+7)%2===0,k+5+j);
      }
      for(let j=0;j<15;j++){
        let bx=x+30+((j*207+63*k+800)%357),by=-58-(j*47+11*k+274)%163;
        if((bx-x-30)%124>92)r(bx,by,15,4,'#83433419');
      }
    }
    r(-130,-420,260,420,'#ab5746'); r(-112,-420,224,420,'#cf795f');
    for(const s of [-1,1]) {
      c.save(); c.scale(s,1);
      r(98,-420,21,391,'#f2dac2');r(112,-420,7,399,'#c49c8a');
      r(90,-69,42,69,'#e9d5c6');r(86,-74,48,9,'#f4e4d2');
      c.restore();
    }
    r(-84,-218,168,193,'#f0d4b6');r(-76,-211,152,190,'#62423f');
    r(-69,-205,138,177,'#543d3b');
    for(let i=0;i<4;i++){
      r(-63+33*i,-198,28,38,stage===2?'#ffc470':'#8591a3');
      r(-63+33*i,-153,27,91,stage===2?'#edb674':'#697a90');
    }
    r(-8,-91,3,18,'#d0a77d');r(5,-91,3,18,'#d0a77d');
    r(-97,-225,194,14,'#a9503f');r(-149,-240,298,18,'#ebd6c0');
    r(-158,-246,316,7,'#fffbf2');
    for(let i=0;i<4;i++){
      let w=96+i*12;
      r(-w,-36+i*12,w*2,13,'#c2afa6');r(-w,-36+i*12,w*2,6,'#f4e6d8');
    }
    c.restore();
  }
  function track(){
    r(-1300,-700,4040,914,'#c8d5df');
    for(let j=-5;j<12;j++){
      let x=j*226;
      r(x,18+(j%3)*17,208,181,'#b4bccc');
      for(let k=0;k<6;k++)r(x+17+30*k,49+(j%3)*17,19,115,'#8f9db4');
    }
    r(-1300,170,4060,58,'#8796a1');r(-1300,171,4060,10,'#f6f0ec');
    for(let j=0;j<4;j++){r(-1300,188+j*12,4060,6,'#c4ccda')}
    for(let j=-36;j<65;j++)r(j*44,130,3,100,'#566474');
    r(-1300,130,4040,4,'#647585');
    for(let j=-3;j<7;j++){
      c.save();c.translate(96+305*j,211);c.scale(1,.82);
      for(let i=0;i<5;i++){oval(i*62,0,40,33,'#617474');oval(i*62,-12,40,26,'#faf6ee')}
      c.restore();
    }
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(-1220,325+26*i);c.lineTo(778,325+26*i);
      c.ellipse(778,525,351-i*29,200-i*26,0,-Math.PI/2,Math.PI/2);
      c.lineTo(-1260,725-i*26);
      c.lineWidth=25.6;c.strokeStyle=['#d99882','#dfa48b','#dfa48b','#d99882'][i];c.stroke();
    }
    shape('M-1000 245H249Q579 277 508 312Q462 337 363 326Q195 312 98 352Q-60 400 -1000 384Z',snow);
    shape('M1230 520Q1040 529 1023 562T926 610Q847 622 889 642Q991 683 1047 661Q1103 617 1215 609Z',snow);
  }
  function school(ctx,stage,menu=false) {
    c=ctx;c.save();c.lineJoin='round';c.lineCap='round';
    r(-1400,-1040,4400,3040,snow);
    if(stage===1) track();
    else {
      if(menu){
        shape('M1000 150 L1136 158 Q1148 289 1444 352 L2200 376 V592 C1382 524 1296 410 1006 372 Q862 339 577 343 L-1400 345 V282 L649 278 Q941 280 1000 150Z','#b1bdd3');
        shape('M-960 280H674Q842 280 901 245Q808 272 598 270H-960Z',edge);
        shape('M987 365 Q1375 430 1433 514 L2200 558 V575L1433 528 Q1330 436 987 365Z','#e7dcd1');
        hall(174,0,1083);
      }else{
        shape(stage===0?'M857 172H999Q1027 371 1340 414L2499 533V729C1453 621 1188 520 901 518H-1260V394H561 Q810 392 857 172Z':'M373 213H519 Q553 369 889 427 C1202 466 1364 474 2577 480 L2597 597 L900 582 Q547 556 371 726 L305 1200 H-50 Q90 680 344 521Q170 459 -943 456V357 L123 374 Q383 370 373 213Z','#b8c3d9');
        shape(stage===0?'M-1080 384L523 384Q745 383 807 304Q748 394 523 396L-1080 396Z':'M-1080 348 L123 364 Q378 369 364 247Q394 373 123 375 L-1080 357Z',edge);
        hall(205,stage,stage===0?930:440);
      }
    }
    for(let i=-9;i<23;i++){
      let x=73*i+13,y=menu?180:218;
      if(Math.abs(x-(menu?1083:stage===0?930:440))<152||stage===1)continue;
      oval(x,y-4,44,10,'#e5e2e4');oval(x-4,y-7,44,11,'#fbf5ec')
    }
    if(!menu){
      shape('M-1500 848Q-52 790 136 830Q204 846 303 836Q566 813 711 835 Q1150 874 1390 816L2700 823V1900H-1500Z','#e1e5ed');
      shape('M-1500 866Q-41 804 138 844Q274 864 303 850Q568 826 705 849Q1150 887 1395 829L2700 831V1900H-1500Z','#faf4ed');
    }
    for(let i=0;i<76;i++){
      let x=(i*383)%1979-220,y=(i*227)%642+217;
      if(menu&&x<760&&x>40&&y<650&&y>303)continue;
      const k=4+(i*31%8);
      oval(x,y,k,k*.33,'#8a94aa24',-.07);
      if(i%4===2)Props.leaf(c,x,y-1,k+2,1.3+i*1.6);
    }
    c.restore();
  }
  function prints(ctx,x,y,dir,size,opacity=1){
    c=ctx;c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=opacity;
    oval(0,0,12,5.8,'#aeb8ce',dir);oval(-1,2,10,4.4,'#c7cede',dir);c.restore()
  }
  // 手写片名字形，按笔画独立绘制。
  const glyphs=[
    ['M20 5Q45 4 81 4M51 6L50 43M8 35L10 19L93 17L91 33M23 30L34 30M23 42L34 42M67 30L77 29M66 42L77 41M18 56Q53 55 82 55L81 91M23 73L77 72M15 91L81 90',-0.062,1],
    ['M51 8C52 56 29 77 7 88M51 32Q59 64 92 87',0.085,4],
    ['M12 15Q52 14 88 12M61 15Q44 51 8 66M50 38L50 91M67 43Q81 50 93 65',-0.075,6],
    ['M10 25L89 23M43 7Q30 39 6 56M25 40L24 91M44 55L86 54M64 37L63 88M37 89L92 88',0.045,-1],
    ['M48 5L54 12M10 33L11 22L91 20L90 31M28 36L75 35M46 37Q35 48 13 52M43 43Q67 61 55 88Q52 96 39 92M49 52Q35 65 12 70M54 66Q33 85 12 88M83 47L62 61Q77 80 94 84',-0.045,-3]
  ];
  function logo(ctx,x,y,scale){
    c=ctx;c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.038);
    c.lineCap='round';c.lineJoin='round';
    for(let pass=0;pass<3;pass++){
      glyphs.forEach(([d,a,b],i)=>{
        c.save();c.translate((i-2)*108,b+(pass===0?5:0));c.rotate(a);c.translate(-50,-50);
        shape(d,null,pass===0?'#cec4b8':pass===1?'#fffcf3':ink,(i===1?15:i===4||i===0?9.4:11.9)+[9,9,0][pass]);
        c.restore();
      });
    }
    c.save();c.translate(-108,-39);c.rotate(.27);
    Props.leaf(c,4,-29,47,.26);c.restore();
    c.save();c.translate(234,-72);c.rotate(.23);
    shape('M-1 6Q-4 -4 1 -12M11 11L23 -3M18 21L31 19',null,'#c65940',5.1);c.restore();
    c.restore();
  }
  function menu(ctx,time){
    c=ctx;
    const draw=(...args)=>Props.draw(ctx,...args);
    draw('tree',669,247,375,3);
    draw('rack',874,244,161);
    draw('tree',-6,270,488,1);
    draw('hedge',344,225,165);
    draw('tree',1512,250,338,3);
    draw('tree',1290,562,765,2);
    draw('drift',1310,579,158);
    draw('bench',1141,669,357);
    draw('drift',1518,756,312);
    draw('tree',-199,687,768,2);
    draw('hedge',-58,837,340);
    draw('drift',714,899,244);
    draw('hedge',1427,885,426);
    for(let i=0;i<17;i++){
      let v=i/16;prints(ctx,186+v*600,845-v*153+Math.sin(v*6.9)*23+13*(i%2),-.35+.3*Math.sin(v*5),1.38-.39*v,.85)
    }
    for(const [x,y,w,a] of [[184,683,35,.96],[607,760,34,2.1],[732,690,24,-.6],[1214,735,40,.7],[945,762,31,-2],[106,358,28,-.9],[114,702,24,-1],[1354,613,24,.3]])Props.leaf(c,x,y,w,a);
  }
  function flakes(ctx,t,w,h,s=1){
    c=ctx;
    for(let i=0;i<152;i++){
      let z=(i*43%19)/18;
      const x=((i*0.618)%1)*w+Math.sin(t*.61+i*17)*16*s;
      let y=((i*.17+t*.026*(.75+z))%1)*h;
      oval(x,y,(1+z*2)*s,(1+z*2.6)*s,'rgba(255,255,255,'+(.47+z*.45)+')',.51)
    }
  }
  window.Art={school,prints,logo,menu,flakes};
})();
