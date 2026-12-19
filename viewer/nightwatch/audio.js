let ctx,out,noise,bed;
export let sound=true;
export function enable(on){
 sound=on;
 if(!window.AudioContext)return;
 if(!ctx&&sound){
 ctx=new AudioContext();out=ctx.createGain();out.gain.value=.55;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-14;limiter.ratio.value=7;limiter.attack.value=.004;out.connect(limiter).connect(ctx.destination);
 noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);let d=noise.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 bed=ctx.createBufferSource();bed.buffer=noise;bed.loop=true;
 let f=ctx.createBiquadFilter();f.frequency.value=355;f.Q.value=1.7;
 let g=ctx.createGain();g.gain.value=.085;bed.connect(f).connect(g).connect(out);bed.start();
 for(let hz of [48,48.21,71.87,96.1]){
 const osc=ctx.createOscillator(),amp=ctx.createGain();amp.gain.value=.023;osc.frequency.value=hz;
 osc.connect(amp).connect(out);osc.start()}
 }
 if(ctx){if(on)ctx.resume().catch(()=>{});out.gain.setTargetAtTime(on?.55:0,ctx.currentTime,.03)}
}
export function note(hz,duration=.5,amp=.16,delay=0,pan=0){
 if(!sound||!ctx)return;
 const t=ctx.currentTime+delay,s=hz>0?ctx.createOscillator():ctx.createBufferSource(),a=ctx.createGain(),p=ctx.createStereoPanner();
 p.pan.value=pan;
 if(hz>0){s.frequency.value=hz;s.connect(a)}
 else{const f=ctx.createBiquadFilter();f.frequency.value=-hz;s.buffer=noise;s.connect(f).connect(a)}
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(amp,t+.018);a.gain.exponentialRampToValueAtTime(.0001,t+duration);
 a.connect(p).connect(out);s.start(t);s.stop(t+duration+.01)
}
export function chime(h=175){[1,2.01,2.71,4.09,5.32].forEach((x,i)=>note(x*h,3.6-i*.34,.19/(i+1)))}
export function buzz(){note(113,.26,.18);note(115,.3,.16,.23)}
export function step(left){note(-680,.26,.52,0,left?-.3:.3);note(78,.11,.13)}

// Irregular vocal folds, moving formants and wing beats. No external samples.
function cry(crow,delay,pan){
 if(!sound||!ctx)return;
 const d=crow?.46:.86,t=ctx.currentTime+delay;
 const src=ctx.createBufferSource(),len=Math.ceil(ctx.sampleRate*d),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);
 let phase=0;
 for(let i=0;i<len;i++){
  const u=i/len,air=Math.random()*2-1;
  phase+=Math.PI*2*(crow?430+165*Math.sin(4.6*u)+41*Math.sin(31*u):210+560*Math.sin(2.85*u)+18*Math.sin(102*u))*(1+.115*air)/ctx.sampleRate;
  const voice=Math.sin(phase)+.32*Math.sin(phase*2.01)+.35*Math.sin(phase*3.08)+.17*Math.sin(phase*.5);
  a[i]=(.63*voice+.16*air)*Math.min(1,u*24)*Math.pow(1-u, .57)*(.72+.25*Math.sin(u*(crow?131:94)))
 }
 src.buffer=b;
 const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(out);
 for(const [hz,q,vol] of (crow?[[1190,2.6,.37],[2420,2.1,.26]]:[[840,2.3,.4],[1830,3,.27],[3300,4,.17]])){
  const f=ctx.createBiquadFilter(),g=ctx.createGain();
  f.type='bandpass';f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(hz*.7,t+d);
  f.Q.value=q;g.gain.value=vol;src.connect(f).connect(g).connect(p)
 }
 src.start(t)
}
export function flock(){
 cry(true,0,-.62);cry(true,.27,.45);cry(true,1.08,-.17);
 for(let i=0;i<11;i++)note(-410-i*53,.25,.52-i*.031,.115*i,-.8+.135*i)
}
export function sting(){
 cry(false,.032,0);note(-1280,.46,.52);note(48,1.2,.38);note(44,1.48,.3,.04);note(-271,.78,.43,.23)
}
export function knock(n=2){
 for(let i=0;i<n;i++){note(-376,.18,.66,i*.32,-.65);note(136,.27,.18,i*.32,-.58);note(73,.34,.13,i*.32)}
}
