// Original 16-bar cue. Schedule by audio time so frame drops cannot detune the music.
export function compose(ctx,out){
 const bus=ctx.createGain(),delay=ctx.createDelay(2),echo=ctx.createGain(),low=ctx.createBiquadFilter();
 bus.connect(out);delay.delayTime.value=.617;echo.gain.value=.31;low.frequency.value=2360;
 bus.connect(delay).connect(low).connect(echo);echo.connect(delay);echo.connect(out);
 const bars=[
  [38,62,null,69,70],[37,null,65,null,64],[34,57,null,null,61],[33,null,null,58,null],
  [38,74,73,null,69],[41,null,68,64,null],[34,62,null,57,null],[33,null,null,null,null],
  [38,50,null,57,58],[39,null,65,null,64],[31,63,62,null,57],[33,null,61,null,null],
  [34,70,null,69,65],[37,64,null,58,null],[38,null,57,null,56],[33,null,null,61,null]
 ];
 let next=0,i=0,enabled=true;
 function voice(key,start,len,gain,attack,pan,type='sine',cents=0){
  const src=ctx.createOscillator(),amp=ctx.createGain(),pos=ctx.createStereoPanner();
  src.type=type;src.frequency.value=440*Math.pow(2,(key-69)/12);
  src.detune.setValueAtTime(cents,start);src.detune.linearRampToValueAtTime(cents-7,start+len);
  pos.pan.value=pan;
  amp.gain.setValueAtTime(.00001,start);amp.gain.linearRampToValueAtTime(gain,start+attack);
  amp.gain.exponentialRampToValueAtTime(.00001,start+len);
  src.connect(amp).connect(pos).connect(bus);src.start(start);src.stop(start+len+.03)
 }
 return {
  on(v){enabled=v;bus.gain.setTargetAtTime(v?1:0,ctx.currentTime,.055);if(v)next=ctx.currentTime+.06},
  tick(level,stress){
   if(!enabled)return;
   const now=ctx.currentTime;
   if(next<now-.18)next=now+.025;
   const beat=60/(54+7*level+stress*14);
   while(next<now+.35){
    const bar=bars[Math.floor(i/4)%bars.length],k=i%4,bass=bar[0],n=bar[k+1];
    if(k===0){
     voice(bass,next,beat*6,.067,.71,-.21,'triangle');
     voice(bass+12,next,beat*5,.039,.94,.37,'sine',12);
     voice(bass+19,next,beat*4,.027,1.15,-.28,'sine',-17)
    }
    if(n){
     const pan=.46*Math.sin(2.3*i);
     voice(n,next,3.65,.067,.016,pan);
     voice(n+12,next,1.64,.021,.011,pan,'sine',8);
     voice(n+19,next,.71,.013,.007,pan,'sine',16)
    }
    if(level||stress>.3){
     if(k%2===0)voice(bass+25,next,beat*3,.009+.019*stress,.62,-.58,'triangle',-21);
     if(level>=2||stress>.6){
      voice(bass-12,next,.84,.083,.05,.09);
      voice(bass+12,next+.47*beat,.42,.042,.011,.22,'triangle',14)
     }
    }
    i++;next+=beat
   }
  }
 }
}
