// 京师 · 校舍。正交斜俯视，坐标以建筑左上角为原点，底边正中为可交互的门。
(() => {
  const ink='#533c42', deep='#373444', glass='#36566b', blue='#6396a5', ice='#c3ecdc', white='#fff4d5', sun='#ffce71';
  // ink, dark, half-light, light, glint
  const clay=['#663638','#9d4340','#bd5741','#df734d','#ffab68'],
        jade=['#2a4347','#315b5c','#397676','#57978b','#91c3a1'],
        slate=['#3c4051','#475570','#526f89','#6c99ab','#a5cfcd'],
        caramel=['#713f37','#a95b37','#ce773e','#eb9750','#ffcd70'],
        tile=['#393c49','#434654','#595b6a','#747984','#acac9f'];
  const sand=['#694542','#ab6c51','#d79b6b','#f2c483','#ffdfa2'],
        rose=['#693f42','#a75749','#c97755','#e3946b','#ffbf8c'],
        linen=['#665154','#ae8774','#d7af8e','#f9dca6','#ffefc8'],
        snow=['#594c54','#948184','#c0ac9f','#f5dfbf','#fff5da'];
  const bnu=[
    [20,20,117,22,20,20,52,85,23],
    [8,127,0,62,34,62,8,42,73],
    [32,63,100,127,117,117,55,36,68],
    [34,127,34,94,18,86,16,81,78],
    [8,8,8,127,8,20,20,34,65],
    [42,21,127,65,30,4,127,8,24]
  ];
  window.paintBuilding=function(ctx,b){
    const {id='',type:t,name=''}=b, W=Math.round(b.w),H=Math.round(b.h),M=W>>1;
    let seed=123; for(const ch of String(id)+name)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    const n=seed%13,rand=k=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296*k)|0;
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));
    ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
    const r=(x,y,w,h,c)=>{if(w>0&&h>0){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}},
      p=(x,y,c)=>r(x,y,1,1,c),
      frame=(x,y,w,h,line,bg)=>{r(x,y,w,h,line);r(x+1,y+1,w-2,h-2,bg)},
      centered=(x,y,w,h,c)=>r(x-(w>>1),y,w,h,c),
      label=(x,y)=>{for(let i=0;i<6;i++)bnu[i].forEach((bits,j)=>{for(let k=0;k<7;k++)if(bits&(64>>k))p(x-24+8*i+k,y+j,'#ac3935')})};
    // 屋面前坡以逐行瓦片铺就，屋脊转角下压。
    function roof(x,y,w,h,a,up=0){
      const slope=Math.max(1,Math.min(h-3,Math.floor(w/4))),edge=y+h;
      r(x+2,edge-1,w-4,3,a[0]);r(x+3,edge+1,w-6,2,'#422c3844');
      for(let j=0;j<h;j++){
        const q=Math.floor(slope*(1-j/h)),l=x+q,b=x+w-q,yy=y+j;
        r(l-1,yy,b-l+2,1,a[0]);r(l,yy,b-l,1,j%4===3?a[1]:a[2]);
        if(j%4<2)r(l,yy,b-l,1,a[3]);
        for(let i=x+3;i<x+w-2;i+=4)if(i>l&&i<b-1){
          p(i,yy,j%4===0?a[4]:a[j%4===3?1:3]);p(i+1,yy,a[(j%4<2)?2:1]);
          if(j%4===1&&rand(5)===0)p(i-1,yy,a[4]);
        }
        const d=Math.min(j+1,slope-q);
        r(l,yy,d,1,a[3]);r(b-d,yy,d,1,a[1]);
        p(l+d,yy,a[4]);p(b-d-1,yy,a[0]);p(b-d-2,yy,a[3]);
      }
      r(x,edge-2,w,2,a[0]);r(x+1,edge-2,w-2,1,a[3]);
      r(x+slope-2,y,w-slope*2+4,4,a[0]);r(x+slope-1,y+1,w-slope*2+2,2,a[3]);r(x+slope,y+1,w-slope*2,1,a[4]);
      for(let i=x+slope+2;i<x+w-slope;i+=5)r(i,y+1,1,2,a[2]);
      if(up){
        for(const i of [x,x+w-6]){
          r(i,edge-4,6,3,a[0]);r(i+1,edge-4,4,1,a[4]);r(i+2,edge-5,2,1,a[0]);
          r(i+1,edge-1,4,1,'#ae6141');r(i+2,edge,2,1,sun);
        }
      }
    }
    function cornice(x,y,w,a){r(x,y,w,3,a[0]);r(x+1,y,w-2,1,a[4]);r(x+1,y+1,w-2,1,a[2]);}
    function wall(x,y,w,h,a,brick=false){
      r(x,y,w,h,a[0]);r(x+1,y+1,w-2,h-2,a[3]);r(x+1,y+1,2,h-3,a[4]);r(x+w-5,y+1,4,h-2,a[2]);r(x+w-2,y+1,1,h-2,a[1]);
      r(x+1,y+1,w-2,3,a[1]);r(x+1,y+4,w-2,2,a[2]);
      for(let i=0;i<w*h/(brick?34:87);i++)r(x+3+rand(w-10),y+5+rand(h-10),2+rand(4),1,a[rand(5)===0?4:2]);
      r(x+1,y+h-5,w-2,4,a[1]);r(x+1,y+h-5,w-2,1,a[4]);r(x+2,y+h-3,w-5,1,a[2]);
      if(brick)for(let j=y+5;j<y+h-5;j+=4){r(x+1,j,4,1,a[2]);r(x+w-5,j,4,1,a[1]);}
    }
    function windowpane(x,y,w,h,lamp=false,detail=true){
      const lit=lamp||!rand(12);
      frame(x,y,w,h,deep,lit?'#df8751':glass);r(x+1,y+2,w-2,h-3,lit?sun:blue);
      r(x+1,y+2,w-3,1,lit?white:ice);r(x+1,y+3,1,h-5,lit?white:'#83c5c5');
      if(w>=5){r(x+w-2,y+3,1,h-4,lit?'#f7a34e':'#4a7485');p(x+2,y+3,lit?white:'#9fd5cb');}
      if(w>=8)r(x+(w>>1),y+1,1,h-2,deep);
      if(h>=9)r(x+1,y+4,w-2,1,glass);
      if(detail){r(x-1,y+h,w+2,2,'#916354');r(x-1,y+h,w+1,1,'#ffebbc');}
    }
    function floors(x,y,w,h,rows,cols,balcony=false,style=linen){
      const dx=(w-6)/cols,dy=(h-3)/rows,ww=Math.max(4,Math.floor(dx*.68)),wh=Math.max(5,Math.floor(dy*.63));
      for(let j=0;j<rows;j++){
        const top=Math.round(y+j*dy),bottom=Math.round(y+(j+1)*dy);
        for(let i=0;i<cols;i++){
          const left=Math.round(x+3+dx*i+(dx-ww)/2);
          windowpane(left,top+1,ww,wh);
          if(balcony&&dx>10&&!rand(4)){
            frame(left+ww-1,top+wh-2,5,4,ink,'#ddd1b1');r(left+ww+1,top+wh-1,2,2,'#948074');
          }
        }
        if(balcony&&j<rows-1){
          cornice(x+2,bottom-2,w-4,style);
          for(let i=x+4;i<x+w-3;i+=3)r(i,bottom-5,1,3,ink);
          r(x+2,bottom-5,w-4,1,ink);
          for(let i=0;i<cols/2;i++){
            let l=x+4+rand(w-11),c=['#f46d4e','#ffdf64','#82c8d8','#69b38f','#f3e9da'][rand(5)];
            r(l,bottom-6,4,3,c);r(l,bottom-6,1,3,'#fffbda77');r(l+1,bottom-3,3,1,'#644254');
          }
        }else if(j<rows-1&&dy>12){r(x+2,bottom-1,w-4,1,style[2]);r(x+2,bottom,w-4,1,style[4]);}
      }
    }
    function steps(cx,base,w,depth=5){
      for(let j=0;j<depth;j++){
        centered(cx,base-depth+j,w+2*j,1,j===depth-1?ink:'#997967');
        centered(cx,base-depth+j,w+2*j-2,1,j===depth-1?'#775c59':j%2?'#b49a83':'#ffdfb0');
      }
    }
    function entry(cx,base,w,h,a=linen,lit=false){
      const y=base-h,l=cx-(w>>1);
      frame(l-2,y-2,w+4,h+1,a[0],a[4]);frame(l,y,w,h,deep,'#36414a');
      r(l+1,y+1,w-2,2,lit?sun:blue);r(l+1,y+3,w-2,1,ink);
      for(let i of [l+2,cx+1]){
        r(i,y+4,(w>>1)-2,h-5,lit?'#b96642':'#447078');
        r(i,y+4,(w>>1)-3,h-8,lit?sun:'#6b9c9b');
        r(i,y+4,(w>>1)-3,1,lit?white:ice);
      }
      p(cx-1,base-4,sun);p(cx+1,base-4,sun);
      for(const left of [l-4,l+w+2]){r(left,y+1,2,4,ink);r(left,y+2,2,2,sun);}
    }
    function vent(x,y,w=9,h=8){
      r(x+2,y+h-2,w+3,3,'#34273866');frame(x,y,w,h,ink,'#ba8468');
      r(x+1,y+2,2,h-3,'#e5b488');r(x+w-3,y+2,2,h-3,'#8b5c52');
      frame(x-1,y,w+2,4,ink,'#ffd89c');r(x+1,y+2,w-2,1,'#84534b');
    }
    function shrub(x,y,z=1){
      r(x-5,y-3,10,4,'#47383c66');r(x-3,y-6,6,6,'#294e43');r(x-5,y-5,10,4,'#294e43');
      r(x-4,y-5,7,3,'#638a3c');r(x-2,y-7,4,4,'#84a843');r(x-3,y-6,3,2,'#bcc649');
      if(z){r(x+1,y-6,2,2,'#ed7940');p(x-3,y-4,'#ffe794');p(x+1,y-6,'#ffdc6e');}
    }
    function bushes(x,y,count){for(let i=0;i<count;i++)shrub(x+i*8,y-rand(2),rand(3));}
    function lantern(x,y){
      r(x-1,y,3,11,'#6e3431');r(x-2,y+1,5,8,'#78293a');r(x-3,y+2,7,6,'#a8322c');
      r(x-2,y+2,5,5,'#db3e2b');r(x-2,y+2,2,4,'#ff7b35');r(x-2,y+1,5,1,sun);r(x-1,y+8,3,1,sun);
      r(x,y+9,1,3,'#f69c36');
    }
    function vines(x,y,length=12){
      const amber=rand(3)===0;
      for(let j=0;j<length;j+=2){
        const l=x-3+rand(4),w=Math.max(2,Math.floor((length-j)*.36)+rand(3));
        r(l+1,y+j+1,w,3,'#502e3e77');r(l,y+j,w,3,amber?'#923f31':'#465938');
        r(l-1,y+j,w-1,2,amber?'#df6733':'#759542');r(l,y+j-1,2,1,amber?'#ffa447':'#b1ba4f');
      }
    }
    function pillars(x,y,w,h,qty,a=linen){
      for(let i=0;i<qty;i++){
        const l=x+Math.round((w-6)*i/(qty-1));
        r(l+1,y,5,h,a[0]);r(l+1,y,4,h,a[2]);r(l+1,y,2,h,a[4]);cornice(l-1,y,8,a);cornice(l-1,y+h-3,8,a);
      }
    }
    function clock(cx,y){
      ['..11111..','.1233321.','123343321','133343331','133344431','133333331','123333321','.1233321.','..11111..'].forEach((row,j)=>{for(let i=0;i<9;i++)if(row[i]!=='.')p(cx-4+i,y+j,[null,ink,sun,white,'#6d3c38'][+row[i]])});
    }
    function flag(cx,y){
      r(cx,y,2,16,ink);r(cx,y,1,16,white);r(cx-1,y-1,3,2,'#ffca4b');
      for(let i=0;i<14;i++){let j=y+(i>5?i>10?2:3:1);r(cx+1+i,j,1,8,'#b23937');r(cx+1+i,j,1,6,i<7?'#ed4b3d':'#de3d35');}
      r(cx+3,y+3,2,2,sun);p(cx+6,y+2,sun);
    }
    const floor=H-4;
    if(t==='gate'){
      const w=Math.min(62,W-12),k=M-(w>>1),top=6;
      for(const l of [1,W-18]){wall(l,H-17,17,16,snow);cornice(l-1,H-18,19,snow);windowpane(l+3,H-14,10,7);}
      for(const l of [k+2,k+w-12]){
        wall(l,top+12,10,H-top-13,snow);r(l+3,top+15,4,H-top-20,'#876452');r(l+3,top+16,1,H-top-21,sun);cornice(l-2,H-5,14,snow);
      }
      for(let l of [k-1,k+w-1]){r(l,2,2,H-3,'#9a7c61');r(l,1,1,H-3,white);p(l,0,sun);}
      wall(k,top,w,16,snow);cornice(k-2,top-2,w+4,snow);r(k+1,top+1,w-2,12,snow[3]);label(M,top+2);
      cornice(k-5,top-5,w+10,snow);cornice(k-9,top-6,w+18,snow);
      r(k+3,top+16,w-6,2,'#553d4055');shrub(4,H-1);shrub(W-5,H-1);
    } else if(t==='court'){
      const a=jade, ew=Math.round(W*.18), eh=Math.round(H*.25);
      r(6,7,W-12,H-16,'#795244');r(8,8,W-16,H-18,'#d79969');
      for(let i=10;i<W-8;i+=6)r(i,8,1,H-18,'#b58362');
      for(let j=10;j<H-8;j+=5)r(8,j,W-16,1,'#b58362');
      r(ew+5,eh+12,W-ew*2-10,H-eh*2-17,'#90a74e');
      for(let x of [ew+8,W-ew-8])for(let y of [eh+13,H-eh-8])bushes(x-4,y,2);
      centered(M,eh+4,12,H-eh*2,linen[3]);r(ew,(H>>1)+1,W-2*ew,9,linen[3]);
      for(const x of [2,W-ew-2]){
        wall(x+2,12,ew-4,H-26,rose);
        for(let j=13;j<H-31;j+=4){r(x,j,ew,4,a[0]);r(x+1,j,ew-3,3,a[2]);r(x+1,j,ew/2,3,a[3]);r(x+1,j,2,3,a[4]);r(x+(ew>>1)-2,j,3,4,a[0]);r(x+(ew>>1)-2,j,1,4,a[4]);}
      }
      for(let y of [0,H-eh-4]){
        const w=W-12;wall(8,y+12,w-4,eh-12,rose);
        floors(10,y+19,w-8,eh-19,1,Math.max(5,Math.floor(w/13)),false,rose);
        for(let i=10;i<W-8;i+=15)r(i,y+17,2,eh-18,'#972d26');
        roof(4,y,W-8,Math.round(eh*.51),a,1);
        entry(M,y+eh,18,12,rose,true);roof(M-19,y+7,38,eh-20,a,1);steps(M,y+eh+4,19,4);
        for(const x of [M-15,M+15])lantern(x,y+eh-12);
      }
      for(const x of [ew+14,W-ew-14])for(const y of [eh+25,H-eh-12])bushes(x-4,y,2);
      for(const x of [ew+19,W-ew-19])for(let j=0;j<4;j++)r(x-2+rand(7),eh+26+rand(13),2,1,sun);
      bushes(12,H-2,4);bushes(W-36,H-2,4);
    } else if(id==='hotel'){
      const left=Math.round(W*.2),wide=W-2*left;
      wall(left,5,wide,H-10,linen);cornice(left-2,4,wide+4,linen);
      for(let j=13;j<H-36;j+=12){
        for(let x=left+6;x<W-left-6;x+=9)windowpane(x,j,7,8,false,false);
        cornice(left+2,j+8,wide-4,linen);
      }
      for(let x of [4,W-left-8]){
        wall(x,38,left+4,H-42,snow);roof(x-3,26,left+10,15,jade);
        for(let i=0;i<3;i++)windowpane(x+4+i*9,45,9,H-56,false,false);
        for(let j=50;j<H-12;j+=10)r(x+4,j,27,2,snow[3]);
      }
      wall(left-4,H-42,wide+8,38,linen);roof(left-8,H-53,wide+16,17,jade);
      centered(M,H-34,wide+2,28,deep);entry(M,floor,23,18,linen,true);
      pillars(left-3,H-35,wide+6,29,6,linen);steps(M,H,wide,6);
      for(let x of [M-14,M+14])lantern(x,H-34);
      bushes(8,H-3,4);bushes(W-32,H-3,4);
    } else if(t==='main'){
      let lw=Math.floor(W*.67),l=M-(lw>>1),sy=Math.round(.51*H),a=snow;
      wall(l,19,lw,sy+17,a);
      floors(l+6,25,lw-12,sy-9,Math.max(3,Math.floor((sy-10)/9)),Math.floor((lw-15)/9),false,a);
      for(let i of [l+3,l+lw-9]){wall(i,18,6,sy+17,a);r(i+1,20,2,sy+11,white);}
      cornice(l-2,17,lw+4,a);cornice(l,14,lw,a);wall(M-31,4,62,13,a);r(M-30,4,60,12,a[4]);cornice(M-34,1,68,a);label(M,5);
      wall(3,sy,W-6,floor-sy-3,a);floors(5,sy+7,W-10,floor-sy-11,4,Math.floor(W/9),false,a);
      cornice(0,sy-2,W,a);r(3,sy-7,W-6,5,'#cfc3b3');r(5,sy-7,W-10,1,white);
      for(const x of [10,W-29]){
        wall(x,sy-21,19,H-sy+17,a);cornice(x-2,sy-21,23,a);
        for(let i=0;i<3;i++)windowpane(x+3+5*i,sy-15,4,H-sy+5,false,false);
        for(let j=sy-12;j<floor-4;j+=7)r(x+3,j,14,2,a[2]);
      }
      const wid=Math.round(W*.4),ht=Math.max(21,Math.round(H*.22));
      wall(M-(wid>>1),floor-ht,wid,ht,a);centered(M,floor-ht+3,wid-6,ht-5,deep);
      entry(M,floor-1,18,15,a,true);pillars(M-(wid>>1),floor-ht+2,wid,ht-3,6,a);
      cornice(M-(wid>>1)-3,floor-ht,wid+6,a);cornice(M-(wid>>1)-1,floor-ht-3,wid+2,a);
      flag(M,floor-ht-18);steps(M,H,wid,6);bushes(8,H-3,4);bushes(W-31,H-3,4);
    } else if(t==='gym'){
      const top=Math.floor(H*.56);
      wall(3,top-1,W-6,floor-top+1,snow);floors(4,top+5,W-8,28,1,Math.floor(W/12),false,snow);
      for(let j=0;j<top;j++){
        const q=Math.floor(6*(1-j/top)),yy=j+1;
        r(q,yy,W-2*q,1,slate[0]);r(q+2,yy,W-2*q-4,1,j<top*.22?ice:j<top*.72?'#91bbc3':slate[3]);
        if(j%4===0)r(q+2,yy,W-2*q-4,1,'#edfaff44');
        for(let i=11;i<W-7;i+=9){r(i,yy,2,1,slate[2]);p(i-1,yy,white);}
      }
      for(const x of [10,W-35]){for(let j=11;j<top-12;j+=8){windowpane(x,j,24,8,false,false);r(x+5,j+1,1,6,glass);r(x+18,j+1,1,6,glass);}}
      cornice(1,top,W-2,snow);cornice(2,top+4,W-4,snow);
      entry(M,floor,26,16,snow);roof(M-27,floor-26,54,9,slate);
      steps(M,H,38);bushes(7,H-3,4);bushes(W-32,H-3,4);
      for(let i=-2;i<=2;i++){r(M+i*7-2,floor-35+(i%2?2:0),6,5,ink);r(M+i*7-1,floor-34+(i%2?2:0),4,3,[blue,sun,white,'#7cc66c','#f1663b'][i+2]);}
      if(H>110)for(const x of [13,W-61])for(let j=0;j<6;j++)windowpane(x+j*8,H-27,8,14,false,false);
    } else if(t==='library'){
      const a=linen,L=Math.round(.25*W),top=Math.round(H*.16),k=H-8;
      wall(4,top,W-8,k-top,a);floors(5,top+5,W-10,k-top-11,5,Math.floor(W/13),false,a);
      roof(1,3,W-2,top,jade);cornice(2,top+3,W-4,a);
      for(let i of [10,W-22]){wall(i,3,12,k-1,a);windowpane(i+2,10,8,k-15);cornice(i-2,2,16,a);}
      wall(L,7,W-L*2,k-5,a);const ww=W-2*L-16;
      for(let i=0;i<7;i++)windowpane(L+8+i*(ww/7),20,Math.ceil(ww/7),k-25,false,false);
      for(let j=26;j<k-15;j+=9)r(L+8,j,ww,2,'#465469');
      for(let j of [L+8,L+12,W-L-14,W-L-10])r(j,18,2,k-21,white);
      for(let y=0;y<6;y++){centered(M,6+y*2,W-2*L+6-y*4,3,a[0]);centered(M,6+y*2,W-2*L+4-y*4,2,a[y%2?2:4]);}
      centered(M,0,30,14,a[0]);centered(M,1,28,12,jade[1]);
      for(let i=-8;i<=8;i++)r(M+i,4+Math.floor(Math.abs(i)*-.24),1,6,i?white:sun);
      entry(M,k,22,14,a,true);pillars(L+11,k-24,W-2*L-22,24,4,a);
      cornice(L+4,k-25,W-L*2-8,a);cornice(L+6,k-28,W-L*2-12,a);
      steps(M,H,W-L*2-18,9);bushes(8,H-6,5);bushes(W-40,H-6,5);
    } else {
      const shop=id==='shop',dorm=t==='dorm'||String(id).startsWith('red'),canteen=t==='canteen'||shop,bath=t==='bath',lab=t==='lab',nine=t==='nine',hall=t==='hall'&&!shop&&!dorm,teaching=t==='teaching',hospital=id==='hospital';
      const a=dorm?(String(id).startsWith('red')?rose:[rose,linen,sand,rose][n%4]):bath||hospital?snow:canteen?sand:nine?rose:lab?snow:hall?linen:n%2?linen:sand;
      const f=dorm?(String(id).startsWith('red')?clay:[clay,caramel,clay,clay,jade][n%5]):bath?slate:canteen?(shop?jade:n%2?clay:caramel):lab?slate:nine?tile:hall?jade:n%2?jade:clay;
      const y=Math.round(Math.min(H*.27,W*.19)),top=y+6;
      let rows=dorm?Math.max(2,Math.round((H-top-4)/16)):bath||canteen?(H>90?3:2):nine?7:Math.max(2,Math.round((H-top-7)/15));
      let cols=Math.max(3,Math.round((W-10)/(dorm?13:12)));
      wall(4,y,W-8,floor-y,a,true);floors(6,top,W-12,floor-top-1,rows,cols,dorm,a);
      roof(1,4,W-2,y-3,f,hall);
      for(const x of [7,W-10]){r(x,y+2,3,floor-y-3,a[0]);r(x,y+3,2,floor-y-4,a[4]);r(x+1,y+3,1,floor-y-4,a[2]);}
      if(dorm||bath||canteen||lab)vent(Math.floor(W*.73),1,9,Math.floor(y*.6));
      if(dorm||lab){vent(Math.floor(W*.23),5,11,Math.floor(y*.47));}
      if(lab){
        r(M,0,1,16,deep);r(M-4,3,9,1,deep);p(M,0,'#e33b33');
        for(let i=0;i<7;i++)r(M-14+i*4,9,3,9,slate[0]);
        for(let i=0;i<7;i++)r(M-14+i*4,10,2,6,ice);
      }
      if(dorm||hall||teaching||nine||lab){
        let mt=dorm?Math.min(H-40,Math.round(H*.43)):nine?3:6,tw=dorm?25:nine?29:34,l=M-(tw>>1),ta=dorm?linen:nine||hospital?linen:lab?sand:rose;
        wall(l,mt+10,tw,floor-mt-10,ta);
        if(!dorm){
          roof(l-3,mt,tw+6,14,f,hall);
          if(hospital){centered(M,mt+15,4,12,'#19876f');centered(M,mt+19,12,4,'#19876f');}
          else if(!lab)clock(M,mt+16);
          else windowpane(M-7,mt+16,14,9);
          const ht=floor-48-mt;
          if(ht>4)for(let i=-1;i<=1;i++)windowpane(M-2+i*6,mt+28,5,ht,false,false);
          for(let j=mt+37;j<floor-20;j+=10)r(M-8,j,17,2,ta[1]);
          for(let i of [l+1,l+tw-4])r(i,mt+15,3,floor-mt-16,ta[4]);
        }else{
          cornice(l-1,mt+9,tw+2,ta);
          r(l+3,mt+12,tw-6,floor-mt-15,ta[3]);
          for(let j=mt+14;j<floor-26;j+=10)windowpane(M-6,j,12,7);
        }
        entry(M,floor,dorm?12:16,13,ta,true);
        if(!dorm)pillars(l+2,floor-16,tw-4,16,2,ta);
        roof(l-2,floor-22,tw+4,7,dorm?jade:f,hall);steps(M,H,tw-5,5);
        if(hall){for(let x of [M-21,M+21])lantern(x,floor-18);}
        if(nine){
          for(let x of [9,W-17]){wall(x,y+1,9,floor-y-3,linen);cornice(x-2,y+2,13,linen);windowpane(x+2,y+7,5,floor-y-15,false,false);for(let j=y+8;j<floor-5;j+=9)r(x+2,j,5,1,linen[1]);}
          frame(M-7,floor-36,15,13,deep,jade[1]);
          for(let i of [-3,3]){
            for(let j=0;j<3;j++)r(M+i-j,(i>0?floor-26-j:floor-33+j),1+2*j,1,sun);
            r(M+i,floor-33,1,8,sun);
          }
        }
        if(!lab&&!hospital){
          let base=n%2?W-12:11;vines(base,y,12+rand(13));vines(base+(n%2?-5:5),y,6+rand(7));
          if(n%3===0)vines(W-base,y,14);
        }
      }else if(canteen){
        const aw=W-12,ly=floor-21;
        r(6,ly+3,aw,15,ink);for(let i=8;i<W-16;i+=10)windowpane(i,ly+6,10,11,true,false);
        entry(M,floor,16,14,rose,true);
        for(let i=5,j=0;i<W-6;i+=5,j++){
          let c=j%2?(shop?jade[2]:'#cf4c36'):'#ffdf9b';r(i,ly-3,5,9,ink);r(i,ly-3,5,6,c);r(i+1,ly+3,3,1,c);
          r(i,ly-3,5,1,j%2?'#ff9c65':white);
        }
        frame(M-13,ly-18,26,15,ink,'#a74430');r(M-11,ly-16,22,11,'#d75738');
        for(let i of [-3,0,3]){r(M+i,ly-15,1,3,sun);p(M+i+1,ly-16,white);}
        centered(M,ly-11,14,2,white);centered(M,ly-9,10,2,white);centered(M,ly-7,6,2,white);steps(M,H,19);
        if(shop){frame(M-13,ly-18,26,15,ink,jade[1]);frame(M-4,ly-16,9,8,sun,jade[1]);centered(M,ly-13,13,8,white);centered(M,ly-10,7,1,jade[2]);}
        else for(let x of [M-18,M+18])lantern(x,ly+5);
      }else if(bath){
        wall(M-13,y+3,26,floor-y-3,linen);roof(M-16,y-4,32,10,jade);
        frame(M-9,y+8,18,15,ink,'#448591');
        for(let i of [-4,0,4]){r(M+i,y+10,1,5,white);r(M+i-1,y+12,1,2,ice);}
        centered(M,y+16,12,2,ice);centered(M,y+18,8,2,ice);
        entry(M,floor,14,13,linen,true);roof(M-15,floor-21,30,7,jade);steps(M,H,17);
      }
      bushes(6,H-3,Math.max(1,Math.round(W/36)));bushes(W-8*Math.max(1,Math.round(W/36)),H-3,Math.max(1,Math.round(W/36)));
    }
    ctx.restore();
  };
})();
