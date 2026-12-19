// 晨课之前 — an original, unhurried piano miniature in 3/4.
// Each bar has a left hand voicing, then pairs of [half-beat, melody note].
const score=[
 [[50,57,66], 2,69, 4,74],
 [[47,54,62], 0,78, 3,76, 4,74],
 [[43,50,59], 1,71, 4,69],
 [[45,52,62], 0,64],
 [[42,49,57], 0,66, 3,69, 5,71],
 [[43,50,59], 0,74, 4,76],
 [[45,52,61], 0,73, 2,71, 4,69],
 [[50,57,64], 0,66],
 [[47,54,62], 1,74, 3,78, 5,81],
 [[42,49,57], 0,76, 4,73],
 [[43,50,59], 1,71, 2,74, 5,78],
 [[50,57,66], 0,76, 3,74],
 [[40,47,55], 0,71, 3,69, 4,67],
 [[45,52,61], 1,64, 4,69],
 [[50,57,66], 0,74, 4,69],
 [[50,57], 0,66],
 [[43,50,59], 3,62, 4,66],
 [[50,57,64], 0,69, 3,71],
 [[40,47,55], 2,67, 4,64],
 [[45,52,62]],
 [[47,54,62], 2,71, 4,69],
 [[43,50,59], 0,67, 2,66, 4,62],
 [[45,52,61], 1,64],
 [[50,57,62]]
]
const hz=n=>440*2**((n-69)/12)

// This context never owns or changes any game audio. Only called after a
// gesture. A tiny scheduling window lets the score breathe even on slow GPUs.
export function titleMusic(){
 let session=null,level=.55,airLevel=.55
 const volume=(percent,environment=percent)=>{
   airLevel=Math.max(0,Math.min(1,environment/100))
   if(!Number.isFinite(+percent))return
   level=Math.max(0,Math.min(1,percent/100))
   if(session&&!session.closing){
     const {ctx,out}=session
     out.gain.setTargetAtTime(level,ctx.currentTime,.055)
     session.ambient.gain.setTargetAtTime(airLevel,ctx.currentTime,.055)
   }
 }
 function free(s){
   if(s!==session)return
   session=null
   clearInterval(s.timer);clearTimeout(s.closing)
   s.out.disconnect();s.ambient.disconnect()
   if(s.ctx.state!=='closed')s.ctx.close().catch(()=>{})
 }
 function stop(){
   const s=session
   if(!s||s.closing)return
   clearInterval(s.timer)
   if(s.ctx.state!=='running'){free(s);return}
   s.ambient.gain.setTargetAtTime(0,s.ctx.currentTime,.082)
   s.out.gain.setTargetAtTime(0,s.ctx.currentTime,.082)
   s.closing=setTimeout(()=>free(s),530)
 }
 function compose(s){
   const {ctx,out,ambient}=s
   // The soundboard loses upper partials first. The short felt attack
   // has its own envelope over a longer, slightly detuned string.
   const felt=ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.28,.19,.11,.037,.016]))
   const string=ctx.createPeriodicWave(new Float32Array(4),new Float32Array([0,1,.155,.047]))
   const room=ctx.createDelay(.5),damping=ctx.createBiquadFilter(),wet=ctx.createGain()
   room.delayTime.value=.193;damping.frequency.value=1700;wet.gain.value=.133
   room.connect(damping).connect(wet).connect(out)
   function voice(t,f,amp,attack,life,wave,endPitch){
     const osc=ctx.createOscillator(),g=ctx.createGain()
     if(wave)osc.setPeriodicWave(wave)
     osc.frequency.setValueAtTime(f,t)
     if(endPitch)osc.frequency.exponentialRampToValueAtTime(endPitch,t+life*.57)
     g.gain.setValueAtTime(0,t)
     g.gain.linearRampToValueAtTime(amp,t+attack)
     g.gain.exponentialRampToValueAtTime(.00002,t+life)
     g.gain.linearRampToValueAtTime(0,t+life+.025)
     osc.connect(g);if(endPitch)g.connect(ambient);else{g.connect(out);g.connect(room)}
     osc.onended=()=>{osc.disconnect();g.disconnect()}
     osc.start(t);osc.stop(t+life+.03)
   }
   function note(t,n,strength){
     const f=hz(n),a=strength*(.94+.06*Math.random())
     voice(t,f,a*.69,.022,4.4-(n-48)*.038,string)
     voice(t+.001,f*1.0016,a*.31,.011,.59,felt)
   }
   function bell(t,f){
     voice(t,f,.026,.047,5.7)
     voice(t,f*2.006,.007,.035,4.5)
     voice(t,f*2.71,.0028,.016,2.19)
   }
   function birds(t){
     const f=1220+Math.random()*370
     voice(t,f,.008,.038,.23,null,f*1.36)
     voice(t+.165,f*1.23,.006,.022,.19,null,f*.985)
     if(Math.random()<.48)voice(t+.52,f*1.09,.004,.036,.26,null,f*1.3)
   }
   // Low, band-limited air through the trees. Two slow swells avoid a
   // conspicuous pulse and the noise loop has a tapered seam.
   const buf=ctx.createBuffer(1,5*ctx.sampleRate,ctx.sampleRate),samples=buf.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.min(1,i/220,(samples.length-i-1)/220)
   const air=ctx.createBufferSource(),low=ctx.createBiquadFilter(),wind=ctx.createGain()
   air.buffer=buf;air.loop=true
   low.type='bandpass';low.frequency.value=435;low.Q.value=.92
   air.connect(low).connect(wind).connect(ambient)
   wind.gain.value=.053
   for(const f of [.086,.139]){
     const sway=ctx.createOscillator(),depth=ctx.createGain()
     sway.frequency.value=f;depth.gain.value=.016
     sway.connect(depth).connect(wind.gain);sway.start()
   }
   air.start()
   let index=0,beat=60/69,next=ctx.currentTime+.1,bird=next+5.7
   s.tick=()=>{
     const now=ctx.currentTime
     if(ctx.state!=='running'||s.closing)return
     if(next<now)next=now+.05
     if(bird<now)bird=now+3
     if(bird<now+2.5){birds(bird);bird+=12+18*Math.random()}
     if(next>=now+2.5)return
     const j=index%score.length,[chord,...melody]=score[j]
     const quiet=Math.floor(index/score.length)%2===1
     const breath=(j===7||j===15||j===23)?1.1:1
     beat=(.862+.019*Math.sin(index*.81))*breath
     if(j===0||j===15)bell(next+.04,j===0?hz(74):hz(69))
     chord.forEach((n,i)=>{
       if(quiet&&i===2&&j%2)return
       note(next+i*beat*.56,n,[.068,.042,.036][i])
     })
     for(let i=0;i<melody.length;i+=2){
       if(quiet&&j>=16&&i>0)continue
       note(next+melody[i]*beat*.5+.032,melody[i+1],quiet?.064:.081)
     }
     next+=3*beat+(j===23?1.86:0)
     index++
   }
 }
 async function start(){
   try{
     if(!session||session.ctx.state==='closed'){
       const ctx=new AudioContext({latencyHint:'playback'}),out=ctx.createGain()
       out.gain.value=0;out.connect(ctx.destination)
       const ambient=ctx.createGain();ambient.gain.value=0;ambient.connect(ctx.destination)
       session={ctx,out,ambient,timer:null,closing:null}
       compose(session)
     }
     const s=session
     if(s.closing){clearTimeout(s.closing);s.closing=null;s.timer=null}
     if(s.ctx.state!=='running')await s.ctx.resume()
     if(s!==session||s.closing)return false
     if(!s.timer){
       s.ambient.gain.setTargetAtTime(airLevel,s.ctx.currentTime,.32)
       s.out.gain.setTargetAtTime(level,s.ctx.currentTime,.32)
       s.tick();s.timer=setInterval(s.tick,830)
     }
     return true
   }catch{
     if(session&&!session.timer)free(session)
     return false
   }
 }
 return {start,stop,volume}
}
