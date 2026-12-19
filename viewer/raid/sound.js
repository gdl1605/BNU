// Short synthesized cues keep the first visit independent of audio downloads.
export function audio() {
  let ctx, noise;
  function start() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx=new AudioContext();
      noise=ctx.createBuffer(1,ctx.sampleRate*.3,ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    }
    if (ctx.state==='suspended') ctx.resume();
  }
  function note(from,to,seconds,volume,type='sine',delay=0) {
    const at=ctx.currentTime+delay;
    const node=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if (type==='noise') node.buffer=noise;
    else {
      node.type=type;
      node.frequency.setValueAtTime(from,at);
      node.frequency.exponentialRampToValueAtTime(to,at+seconds);
    }
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(.001,at);
    gain.gain.linearRampToValueAtTime(volume,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+seconds);
    node.connect(gain).connect(ctx.destination);
    node.start(at);node.stop(at+seconds);
  }
  function play(type) {
    if (!ctx) return;
    switch(type) {
      case 'fire': note(270,45,.18,.35,'triangle');note(0,0,.11,.14,'noise');break;
      case 'kill': note(0,0,.3,.24,'noise');note(135,32,.48,.34,'triangle');break;
      case 'hit': note(900,500,.09,.08);break;
      case 'damage': note(60,28,.42,.25,'sawtooth');break;
      case 'shot': note(780,154,.38,.07,'triangle');break;
      case 'alert': note(480,650,.13,.1);note(480,650,.13,.1,'sine',.16);break;
      case 'reload': note(0,0,.1,.1,'noise');note(0,0,.12,.075,'noise',.65);break;
      case 'heal': case 'loot': note(610,750,.16,.1);note(980,1200,.3,.09,'sine',.09);break;
      case 'win': [392,494,587,784].forEach((n,i)=>note(n,n,.74,.15,'triangle',i*.14));break;
      case 'lose': note(220,55,.98,.14,'triangle');break;
      default: note(620,900,.1,.07);
    }
  }
  return {start,play};
}
