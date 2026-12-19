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
 // A half-finished music box phrase. The floor's reply is always one semitone low.
 const hall=[
  [35,71,null,78,77],[34,null,74,null,null],[31,67,null,74,null],[30,73,null,null,null],
  [35,71,70,null,66],[34,65,null,62,null],[28,59,null,66,65],[30,null,null,61,null],
  [35,83,null,78,null],[29,77,74,null,71],[28,null,70,null,66],[30,65,null,null,null]
 ];
 // A delayed response from the screen. In the plaza the intervals narrow
 // until the final D resolves into the brighter coda.
 const spool=[
  [33,64,0,65,0],[32,60,0,0,59],[29,57,0,64,0],[28,0,0,59,0],
  [33,64,69,0,70],[32,64,0,58,0],[29,57,0,0,0],[28,62,61,0,0]
 ];
 const splice=[
  [26,50,57,0,53],[30,57,58,0,61],[34,65,0,62,0],[33,61,0,0,0],
  [26,62,0,57,0],[25,61,0,53,0],[22,50,53,57,62],[21,61,0,0,0]
 ];
 const light=[
  [38,62,0,69,71],[35,66,0,62,0],[31,59,62,69,0],[33,64,61,0,0],
  [38,62,66,69,74],[35,71,0,66,0],[31,67,62,64,0],[38,66,0,0,0]
 ];
 let next=0,i=0,enabled=true,night=false;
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
  tick(level,stress,floor=false){
   if(!enabled)return;
   const now=ctx.currentTime;
   if(floor!==night){night=floor;i=0;next=now+.08}
   if(next<now-.18)next=now+.025;
   const bpm=night===3?44:night===4?62:night===5?56:night?48:54;
   const beat=60/(bpm+7*level+stress*14),theme=night===3?spool:night===4?splice:night===5?light:night?hall:bars;
   while(next<now+.35){
    const bar=theme[Math.floor(i/4)%theme.length],k=i%4,bass=bar[0],n=bar[k+1];
    if(k===0){
     voice(bass,next,beat*6,.067,.71,-.21,'triangle');
     voice(bass+12,next,beat*5,.039,.94,.37,'sine',12);
     voice(bass+19,next,beat*4,.027,1.15,-.28,'sine',-17)
    }
    if(n){
     const pan=.46*Math.sin(2.3*i);
     if(night===3){
      voice(n,next,3.42,.033,.18,pan,'triangle');
      voice(n+12,next,.94,.014,.01,pan);
      voice(n-.5,next+1.14,2.8,.02,.27,-pan,'sine',-7)
     }else if(night===4){
      voice(n,next,1.84,.045,.054,pan,'triangle');
      voice(n+7,next+beat*.5,2.68,.021,.23,-pan,'sine',7);
      if(level>0)voice(n-12,next+.22,1.04,.031,.048,-pan)
     }else if(night===5){
      voice(n,next,4.3,.061,.034,pan);
      voice(n+7,next+.16,3.33,.023,.092,-pan);
      voice(n+12,next,1.66,.019,.015,pan,'triangle')
     }else if(night){
      voice(n,next,2.88,.046,.012,pan);
      voice(n+12,next,.86,.017,.008,pan,'sine',-11);
      voice(n+29,next,.41,.009,.006,pan,'sine',27);
      if(k===0)voice(n-1,next+beat*.64,1.83,.021,.045,-pan,'triangle',6)
     }else{
     voice(n,next,3.65,.067,.016,pan);
     voice(n+12,next,1.64,.021,.011,pan,'sine',8);
     voice(n+19,next,.71,.013,.007,pan,'sine',16)
     }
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
