let ctx,out,noise,bed;
export let sound=true;
export function enable(on){
 sound=on;
 if(!window.AudioContext)return;
 if(!ctx&&sound){
 ctx=new AudioContext();out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination);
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
