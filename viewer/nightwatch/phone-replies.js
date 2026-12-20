// The buttons are painted into the phone material. Hit-testing uses the same
// 640 x 1280 screen coordinates and the projected display, including touch.
export function replyTap(x,y,onlyMessage=false){
 if(x<31||x>609)return null;
 if(onlyMessage)return y>=925&&y<=1075?'message':null;
 if(y>=843&&y<=951)return 'reply1';
 if(y>=964&&y<=1072)return 'reply2';
 if(y>=727&&y<=830)return 'message';
 return null
}
export function responses(c,d){
 const {offer,recording,replay,mobile,localVoice}=d;
 if(!offer&&!replay&&!recording)return;
 const box=(x,y,w,h,col,r=9)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const write=(s,x,y,px,col,max=548)=>{
  c.fillStyle=col;c.font='bold '+px+'px "Microsoft YaHei",sans-serif';c.fillText(s,x,y,max)
 };
 if(recording){
  const {time,line,duration,dark}=recording;
  const white=dark?'#ffc3b3':'#d7f2e8';
  box(24,714,592,362,'#172a2b',14);
  box(24,714,5,362,'#ceae70');
  write(dark?'其他设备　/　原声':'牛牛　/　声音留言',56,775,34,white,388);
  write('0'+Math.floor(Math.min(8,time))+' / 08',448,773,29,'#deb976',124);
  for(let i=0;i<54;i++){
   const h=8+(Math.abs(Math.cos(i*1.719)+Math.sin(i*.704))*.45+.27*Math.abs(Math.sin(i*.73+time*4.87)))*55;
   box(55+9.86*i,841-h*.5,5,h,i/54<=time/duration?white:'#506765',2)
  }
  write(line,53,948,39,white,533);
  write((mobile?'轻点':'T')+'　挂断',53,1036,32,'#ffc091',204);
  write(localVoice?'本机合成语音':'声音字幕',353,1036,27,'#aac8bf',216);
  return
 }
 if(offer){
  const dangerous=offer.id==='device',start=replay?594:668;
  box(28,start,584,716-start+(replay?0:112),dangerous?'#3e2826':'#1b3031');
  write(offer.who+'　/　回复',55,start+41,26,dangerous?'#ffac94':'#a5c8bc');
  const t=offer.question;
  if(t.length>16&&!replay){
   const br=t.indexOf('，'),split=br>4&&br<15?br+1:Math.ceil(t.length/2);
   write(t.slice(0,split),55,start+90,36,'#f2f2e7',516);
   write(t.slice(split),55,start+135,36,'#f2f2e7',516)
  }else write(t,55,start+93,37,'#f2f2e7',516)
 }
 if(replay){
  const y=offer?727:925;
  box(29,y,582,offer?103:150,'#203d3d');
  write(mobile?'▷　听声音留言':'T　听声音留言',62,y+68,35,'#c7eddb',425);
  write('8″',529,y+68,33,'#e7c080',62);
  if(!offer){
   const h=d.crossed?'00:05 后，声音变了。':'这是发给我的，还是上铺的？';
   write(h,62,y+119,27,d.crossed?'#ffa28a':'#adc1ba',445)
  }
 }
 if(!offer)return;
 const other=offer.id==='device';
 for(let i=0;i<2;i++){
  const y=843+i*121;
  box(29,y,582,108,other?'#402e2c':'#254239',13);
  box(43,y+18,69,71,other?'#553935':'#37594a',11);
  write(mobile?'›':String(i+1),68,y+70,43,'#ffe3a9',38);
  write(offer.choices[i],133,y+69,d.large?43:38,other?'#ffbba6':'#e0f9ed',447)
 }
}
