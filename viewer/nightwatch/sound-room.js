// Original room tones. Keep the noise sources running on one audio clock
// and crossfade them when a cut changes the location of the recorder.
const unit=x=>Math.max(0,Math.min(1,x));
const follow=(p,next,t,tau=.19)=>p.setTargetAtTime(next,t,tau);

export function chamber(ctx,destination,noise){
 const send=ctx.createGain();
 send.gain.value=1;send.connect(destination);
 const bed=(kind,freq,q,rate,offset)=>{
  const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),amp=ctx.createGain(),pan=ctx.createStereoPanner();
  src.buffer=noise;src.loop=true;src.playbackRate.value=rate;
  band.type=kind;band.frequency.value=freq;band.Q.value=q;
  amp.gain.value=0;src.connect(band).connect(amp).connect(pan).connect(send);
  src.start(0,offset);
  return {f:band.frequency,g:amp.gain,p:pan.pan}
 };
 function hum(hz,type='sine'){
  const source=ctx.createOscillator(),gain=ctx.createGain();
  source.type=type;source.frequency.value=hz;gain.gain.value=0;
  source.connect(gain).connect(send);source.start();
  return gain.gain
 }
 const air=bed('lowpass',360,1.44,.874,.8);
 const leaves=bed('bandpass',1880,1.86,1.19,1.1);
 const vent=bed('bandpass',376,4,.83,1.64);
 const winding=bed('bandpass',1276,2.73,.794,2.68);
 const motor=hum(47.6,'triangle'),lamp=hum(99.7),buzz=hum(202.1,'triangle');
 const guide=hum(70.8),dark=hum(47.1);
 // Two perforations pass the gate at different levels. This is a cyclic
 // recording mechanism, never a substitute for the player's knock cue.
 const duration=2.4,track=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate);
 const samples=track.getChannelData(0);
 let seed=1931;
 for(let i=0;i<samples.length;i++){
  const pulse=i/samples.length*48,age=(pulse%1)*.05;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const envelope=Math.exp(-age*425)*Math.min(1,age*2000);
  const uneven=Math.floor(pulse)%2?.56:1;
  samples[i]=uneven*envelope*(.43*Math.sin(age*2601)+(seed/4294967296-.5)*.73)
 }
 const roll=ctx.createBufferSource(),room=ctx.createStereoPanner(),rollGain=ctx.createGain();
 roll.buffer=track;roll.loop=true;rollGain.gain.value=0;
 roll.connect(rollGain).connect(room).connect(send);roll.start();
 let next=-1,was='';
 function update(t,{place=0,stress=0,side=0,rolling=false,film=false,quiet=false,soft=false,day=0}={}){
  const key=place+'|'+rolling+'|'+film+'|'+quiet+'|'+soft;
  if(t<next&&key===was)return;
  was=key;next=t+.072;
  const wind=place===1?1:place===5?.62:0;
  const hall=place===2?1:0,booth=place===3?1:0,shop=place===4?1:0;
  const level=unit(stress)*(soft?.48:1),near=quiet?.37:1;
  const steam=1-.81*unit(day),azimuth=Math.max(-1,Math.min(1,side));
  const wave=.51+.21*Math.cos(.38*t)+.17*Math.sin(.779*t)+.084*Math.sin(2.31*t);
  const breeze=.48+.52*wave;
  follow(air.g,(.007+.055*wind*breeze+.018*level)*near,t);
  follow(air.f,270+wind*(211+285*wave)+44*level,t,.55);
  follow(air.p,.17*Math.sin(.33*t),t,.55);
  follow(leaves.g,wind*near*(.011+.044*wave*wave),t,.41);
  follow(leaves.f,1230+1030*wave+100*azimuth,t,.34);
  follow(leaves.p,.39*Math.sin(.238*t+.18)+azimuth*.21,t,.43);
  follow(vent.g,(.039*hall+.013*shop+.022*booth)*near,t);
  follow(vent.f,325+72*wave+141*shop,t,.35);
  follow(vent.p,.21*azimuth,t,.22);
  follow(lamp,(.0074*hall+.003*shop)*near,t);
  follow(buzz,(.0037*hall+.0017*shop)*near*(.72+wave*.38),t);
  follow(guide,place?(.0024+.004*level)*near*steam:0,t);
  follow(dark,place?(.003+.009*level)*near*steam:0,t);
  const running=rolling?booth+.5*shop:0;
  follow(motor,.011*running*near,t,.115);
  follow(rollGain.gain,.044*running*near,t,.09);
  follow(room.pan,.71*azimuth,t,.074);
  follow(winding.g,(.012*running+(film?.021:0))*near,t,.112);
  follow(winding.f,film?1810:950+120*wave,t,.082);
  follow(winding.p,film?.22:.42*azimuth,t,.12)
 }
 return {update}
}
