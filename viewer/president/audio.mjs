import {prefs} from './options.mjs'

// Short, locally synthesised sounds. Sources end on their own audio clock.
export function soundDesk(){
 let ctx,master,ui,events,noise,enabled=false,cueBus
 const gain=(v,node)=>{
   if(!node)return
   node.gain.setTargetAtTime(v,ctx.currentTime,.014)
 }
 function mix(on){
   enabled=on
   if(!ctx)return
   gain(on&&!document.hidden?prefs.volume/100:0,master)
   gain(prefs.ui*.006,ui);gain(prefs.events*.0065,events)
   if(!on)cut()
 }
 function cut(){
   if(!cueBus)return
   const old=cueBus
   gain(0,old);cueBus=null
   setTimeout(()=>old.disconnect(),110)
 }
 function start(){
   if(!enabled||document.hidden||!prefs.volume)return false
   if(!ctx){
     ctx=new AudioContext()
     master=ctx.createGain();ui=ctx.createGain();events=ctx.createGain()
     master.gain.value=prefs.volume/100;ui.gain.value=prefs.ui*.006;events.gain.value=prefs.events*.0065
     ui.connect(master);events.connect(master);master.connect(ctx.destination)
     noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.32),ctx.sampleRate)
     const samples=noise.getChannelData(0)
     for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   return true
 }
 function play(name){
   if(!start())return
   const t=ctx.currentTime+.006
   const event=['bell','win','finish','warn','rare','fund','rise'].includes(name)
   if(event){
     cut();cueBus=ctx.createGain();cueBus.connect(events)
   }
   const dest=event?cueBus:ui
   function note(f,delay,length,amp,to=0,type='sine'){
     const o=ctx.createOscillator(),g=ctx.createGain(),at=t+delay
     o.type=type;o.frequency.setValueAtTime(f,at)
     if(to)o.frequency.exponentialRampToValueAtTime(to,at+length*.72)
     g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+Math.min(.009,length*.1))
     g.gain.exponentialRampToValueAtTime(.0001,at+length)
     o.connect(g).connect(dest)
     o.onended=()=>{g.disconnect();o.disconnect()}
     o.start(at);o.stop(at+length+.01)
   }
   function rustle(delay,length,pitch,amp){
     const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),at=t+delay
     src.buffer=noise;filter.type='bandpass';filter.frequency.value=pitch;filter.Q.value=1
     g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+length)
     src.connect(filter).connect(g).connect(dest)
     src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()}
     src.start(at,Math.random()*.05,length+.01)
   }
   if(name==='tap'){note(440,0,.085,.048,240);note(810,0,.05,.011);return}
   if(name==='stamp'||name==='sign'){
     const d=name==='stamp'?0:.24
     if(d)for(let i=0;i<3;i++)rustle(i*.069,.103,2180+i*670,.071)
     note(190,d,.16,.14,74);rustle(d,.098,1080,.18);note(620,d+.052,.078,.027,480)
     if(d)note(784,.35,.49,.052)
     return
   }
   if(name==='warn'){note(196,0,1.1,.104);return}
   if(name==='win'||name==='bell'){
     for(const d of (name==='win'?[0,1.14]:[0])){
       for(const [r,a] of [[1,.096],[2.006,.031],[2.707,.013],[4.02,.004]])note(293.66*r,d,3.3/r,a)
     }
     return
   }
   if(name==='rare'){rustle(0,.23,1030,.085);rustle(.115,.21,2140,.047);return}
   const tones={fund:[294,392],finish:[294,370,440],rise:[294,370,440,587],build:[330,440],ok:[392,494]}
   ;(tones[name]||tones.ok).forEach((f,j)=>note(f,j*.124,.89,.064))
 }
 document.addEventListener('visibilitychange',()=>{mix(enabled);if(document.hidden)cut()})
 return {mix,cut,cue(name){try{play(name)}catch{ /* optional audio */ }}}
}
