import calls from './crow.json';
import {compose} from './score.js';
import {chamber} from './sound-room.js';
let scoreBus,bgm=true,recording,room,songBus;
let master=1,scoreGain=1;
function mixNow(){
 if(!ctx)return;
 const t=ctx.currentTime;
 out.gain.setTargetAtTime(sound?.55*master:0,t,.03);
 songBus.gain.setTargetAtTime(bgm?scoreGain:0,t,.052)
}
export function mix(total,song){
 master=Math.max(0,Math.min(1,total));
 scoreGain=Math.max(0,Math.min(1,song));
 mixNow()
}
export function roomTone(options){if(sound&&room)room.update(ctx.currentTime,options)}

export function music(v){bgm=v;scoreBus?.on(v);mixNow()}
export function score(level,stress,floor=false){if(sound&&bgm)scoreBus?.tick(level,stress,floor)}
let ctx,out,noise;
export let sound=true;
export function enable(on){
 sound=on;
 if(!window.AudioContext||window.navigator?.webdriver&&!window.__nwTestSurface?.check?.())return;
 if(!ctx&&sound){
 ctx=new AudioContext();out=ctx.createGain();out.gain.value=.55*master;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-14;limiter.ratio.value=7;limiter.attack.value=.004;out.connect(limiter).connect(ctx.destination);
 songBus=ctx.createGain();songBus.gain.value=bgm?scoreGain:0;songBus.connect(out);
 scoreBus=compose(ctx,songBus);scoreBus.on(bgm);
 const data=Uint8Array.from(atob(calls.ogg),c=>c.charCodeAt(0));
 ctx.decodeAudioData(data.buffer).then(buf=>{recording=buf}).catch(()=>console.warn('Ogg playback unavailable'));
 noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);let d=noise.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 room=chamber(ctx,out,noise);
 }
 if(ctx){if(on)ctx.resume().catch(()=>{});mixNow()}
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
let footstep=0;
export function step(left,place=1,running=false){
 const side=left?-.27:.27,drive=running?1.13:1;
 footstep=(footstep+1)%7;
 const rough=[1,.973,1.047,1.092,.959,1.027,.982][footstep];
 const slab=place===2,carpet=place===3;
 note(-(carpet?486:slab?954:686)*rough,carpet?.19:.26,(carpet?.36:.47)*drive,0,side);
 note((carpet?66:slab?94:78)*rough,.116,.109*drive,0,side*.3);
 note(-(slab?1400:820)*rough,.094,.093*drive,.056,side);
 if(slab)note(-530,.2,.081,.107,-side*.38)
}

// Synthesized jump-scare voice.
function cry(delay,pan){
 if(!sound||!ctx)return;
 const d=.86,t=ctx.currentTime+delay;
 const src=ctx.createBufferSource(),len=Math.ceil(ctx.sampleRate*d),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);
 let phase=0;
 for(let i=0;i<len;i++){
  const u=i/len,air=Math.random()*2-1;
  phase+=Math.PI*2*(210+560*Math.sin(2.85*u)+18*Math.sin(102*u))*(1+.115*air)/ctx.sampleRate;
  const voice=Math.sin(phase)+.32*Math.sin(phase*2.01)+.35*Math.sin(phase*3.08)+.17*Math.sin(phase*.5);
  a[i]=(.63*voice+.16*air)*Math.min(1,u*24)*Math.pow(1-u, .57)*(.72+.25*Math.sin(u*94))
 }
 src.buffer=b;
 const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(out);
 for(const [hz,q,vol] of ([[840,2.3,.4],[1830,3,.27],[3300,4,.17]])){
  const f=ctx.createBiquadFilter(),g=ctx.createGain();
  f.type='bandpass';f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(hz*.7,t+d);
  f.Q.value=q;g.gain.value=vol;src.connect(f).connect(g).connect(p)
 }
 src.start(t)
}
// G McGrane, American Crow (public domain). Clip individual calls with short fades.
export function flock(pan=0){
 if(!sound||!ctx)return;
 const take=(offset,dur,delay,speed,level,pos)=>{
  if(!recording)return;
  const t=ctx.currentTime+delay,end=t+dur/speed,src=ctx.createBufferSource(),env=ctx.createGain(),p=ctx.createStereoPanner();
  src.buffer=recording;src.playbackRate.value=speed;
  p.pan.setValueAtTime(pos,t);p.pan.linearRampToValueAtTime(pos*.42,end);
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+.028);
  env.gain.setValueAtTime(level,end-.062);env.gain.linearRampToValueAtTime(0,end);
  src.connect(env).connect(p).connect(out);src.start(t,offset);src.stop(end)
 };
 const rate=.87+Math.random()*.12;
 take(.065,.48,0,rate,.69,pan);
 take(2.11,.82,.27,rate+.035,.56,pan*.43+.37);
 take(4.48,.63,1.17,rate-.085,.48,-.51);
 take(4.48,.63,1.39,rate-.085,.095,.43);
 for(let i=0;i<13;i++)note(-420-i*49,.24,.35-i*.018,.104*i,pan*(1-i/9))
}
export function sting(){
 cry(.032,0);note(-1280,.46,.52);note(48,1.2,.38);note(44,1.48,.3,.04);note(-271,.78,.43,.23)
}
export function knock(n=2){
 for(let i=0;i<n;i++){note(-376,.18,.66,i*.32,-.65);note(136,.27,.18,i*.32,-.58);note(73,.34,.13,i*.32)}
}
