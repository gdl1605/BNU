let ac,out,noise,next=0,count=0,track=0
export let on=true
export function init(){
 if(!window.AudioContext)return
 if(ac){if(ac.state==='suspended')ac.resume();return}
 ac=new AudioContext();out=ac.createGain();out.connect(ac.destination);out.gain.value=on?.32:0
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
 const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 next=ac.currentTime+.1
 setInterval(schedule,55)
}
export function toggle(){on=!on;if(ac)out.gain.setTargetAtTime(on?.32:0,ac.currentTime,.025)}
export function music(i){if(i===track)return;track=i;count=0;if(ac)next=ac.currentTime+.06}
function voice(t,n,d,v,w='sine',slide=0){
 const a=ac.createGain(),o=n?ac.createOscillator():ac.createBufferSource()
 if(n){o.type=w;o.frequency.value=440*2**((n-69)/12);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d)}
 else{o.buffer=noise}
 a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(v,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(a);a.connect(out);o.start(t);o.stop(t+d+.01)
}
export function fx(kind=0){
 if(!ac||!on)return
 const t=ac.currentTime
 if(kind===2){voice(t,0,.16,.39);voice(t,63,.25,.6,'triangle',42)}
 else if(kind===3)[64,71,76,83].forEach((n,i)=>voice(t+i*.082,n,.8,.32))
 else{voice(t,kind?76:88,.12,.17,'triangle');voice(t+.045,kind?83:82,.14,.1)}
}
const chords=[[38,53,60,64,69],[43,53,59,64,69],[36,52,59,62,67],[45,55,61,65,71]]
function schedule(){
 if(ac.state!=='running')return
 const hot=track===2,beat=60/(hot?142:track?92:110)/2
 if(next<ac.currentTime)next=ac.currentTime+.01
 while(next<ac.currentTime+.16){
 const s=count%8,j=(count>>3)%4,c=chords[j],t=next+(s%2?.12*beat:0)
 if(on&&!document.hidden){
 if([0,3,5,7].includes(s))voice(t,c[0]+[0,0,0,7,0,12,0,j===3?-1:5][s],.38,.42,'triangle')
 if(s===0||s===5||hot&&s===4)voice(t,51,.24,.58,'sine',37)
 if(s===2||s===6)voice(t,0,.15,.105)
 voice(t,0,s===7?.1:.048,s%2?.048:.026)
 if([0,3,6].includes(s))c.slice(1).forEach((n,i)=>voice(t+i*.012,n,s?.28:.78,.095,'sine'))
 if(hot||count%16<9&&s%3!==0)voice(t,c[[4,3,1,2,3,1,4,2][s]]+(hot?12:0),beat*1.65,.095,'triangle')
 }
 next+=beat;count++
 }
}

// Stereo cue for the fictional field recorder. No microphone is accessed.
export function ping(pan,pitch){
 if(!ac||!on||document.hidden)return
 const t=ac.currentTime,g=ac.createGain(),p=ac.createStereoPanner(),osc=ac.createOscillator()
 p.pan.value=pan;osc.frequency.value=pitch
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.31,t+.009)
 g.gain.exponentialRampToValueAtTime(.0001,t+.24)
 osc.connect(g);g.connect(p);p.connect(out);osc.start(t);osc.stop(t+.25)
}

// Each discipline has its own short cue. The music bus controls master mute.
export function battleSound(id){
 if(!ac||!on)return
 const t=ac.currentTime
 if(id===0){voice(t,0,.12,.23);voice(t,79,.18,.27,'triangle',160)}
 if(id===1)for(let i=0;i<4;i++)voice(t+i*.047,58+7*i,.13,.27,'square')
 if(id===2)[57,69,76,81].forEach((n,i)=>voice(t+i*.02,n,.7,.29))
 if(id===3)voice(t,0,.18,.32)
 if(id===4){voice(t+.2,46,.35,.7,'triangle',82);voice(t+.2,78,.36,.22)}
 if(id===5)[50,57,65,69,74,81,88].forEach((n,i)=>voice(t+i*.035,n,.6,.29,'triangle'))
 if(id===6){voice(t,56,.38,.6,'triangle',29);voice(t+.22,0,.19,.3)}
}
