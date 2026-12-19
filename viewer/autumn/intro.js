// Custom lettering with carved edges and a pair of ginkgo leaves.
export function lettering(canvas){
 const g=canvas.getContext('2d'),mask=new Set()
 function rect(x,y,w,h){for(let j=0;j<h;j++)for(let i=0;i<w;i++)mask.add((j+y)*264+x+i)}
 function line(x,y,X,Y,w,h=w){let n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)rect(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),w,h)}
 rect(53,12,9,6);rect(33,20,49,6);rect(40,30,35,6);rect(40,31,7,13);rect(68,31,7,13);rect(40,41,35,5)
 rect(54,46,7,16);rect(48,58,11,5);line(42,50,36,55,7,6);line(66,50,73,55,7,6)
 rect(90,20,6,26);rect(101,14,6,34);line(101,46,94,57,6,6);rect(113,16,31,6);rect(125,18,6,44);rect(113,28,31,6);rect(113,30,6,24);rect(138,30,6,23);rect(135,49,7,5)
 line(156,18,170,13,5,6);rect(162,18,6,44);rect(153,28,23,6);line(162,33,153,46,6,6);line(166,34,172,41,5,6)
 rect(186,13,6,26);line(186,37,176,56,6,6);line(186,37,197,55,6,6);line(176,23,178,31,5,6);line(197,21,194,30,5,6)
 rect(211,16,35,6);rect(211,16,7,45);rect(239,16,7,45);rect(211,35,35,6);rect(211,53,35,6)
 function f(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function outline(s,dy,c){g.fillStyle=c;for(let k of mask)g.fillRect(k%264-s,(k/264|0)-s+dy,1+s*2,1+s*2)}
 outline(3,5,'#4f302a');outline(3,2,'#4f302a');outline(3,0,'#4f302a');outline(1,5,'#a54f29');outline(1,2,'#e8902c');outline(1,0,'#723827')
 for(let k of mask){let x=k%264,y=k/264|0;let cl=y<34?'#fff9ce':y<48?'#ffe295':'#ffcf64';if(!mask.has(k+264))cl='#f8a634';if(!mask.has(k-264)||!mask.has(k-1))cl='#fffde6';f(x,y,1,1,cl)}
 const leaf=['...3333..333..','..35555335553.','.3555566555553','35555565545553','35545555545543','3545455544543.','.34544544443..','..334444433...','....33443.....','.......33.....','........33....','.........33...']
 for(let y=0;y<leaf.length;y++)for(let x=0;x<leaf[y].length;x++){let i=+leaf[y][x];if(i)f(4+x*2,28+y*2,2,2,['','','','#804329','#f6a82d','#ffd94d','#fffca3'][i])}
 for(let [x,y] of [[23,19],[249,10],[81,54],[147,22],[206,59]]){f(x-1,y-4,2,9,'#fff4a0');f(x-4,y-1,8,2,'#fff4a0');f(x-2,y-2,4,4,'#fffdef')}
}
export function soundtrack(){
 let ac,live=false,beat=0
 function tone(f,d=.23,level=.038,after=0,kind='sine'){
 if(!live||!ac||document.hidden)return
 let t=ac.currentTime+after,o=ac.createOscillator(),v=ac.createGain();o.type=kind;o.frequency.value=f
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(level,t+.018);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d+.02)
 }
 setInterval(()=>{if(!live||document.hidden)return
 let i=beat++%32,r=[0,4,7,11,14,11,7,4,-3,0,4,7,12,11,7,4,-5,0,4,7,9,7,4,0,-7,-3,2,4,7,4,2,-3][i]
 if(i%4===0)tone(165*Math.pow(2,([0,-3,-5,-7][i>>3])/12),1.6,.042)
 tone(329.63*2**(r/12),.88,.029,0,'triangle')
 if(i%3===1)tone(659.26*2**(r/12),1,.012,.03)
 },310)
 return {get live(){return live},toggle(){ac??=new AudioContext();ac.resume();live=!live;tone(660)},tap(){tone(720,.1,.032)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.42,.052,i*.085))}}
}
