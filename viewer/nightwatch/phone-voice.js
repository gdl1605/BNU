// The optional voicemail uses in-game foley. A device can also read lines
// from the fictional script with an installed Chinese voice. The subtitles
// and timing are identical with sound off or without a compatible voice.
export function localLine(voices){
 return voices.filter(v=>v.localService===true&&/^(zh|cmn)(-|_|$)/i.test(v.lang))
  .sort((a,b)=>rank(b)-rank(a))[0]||null;
 function rank(v){
  return (/kangkang|康康|yunxi|yunyang/i.test(v.name)?8:0)+(/CN|hans/i.test(v.lang)?3:0)+(v.default?1:0)
 }
}
export function localSpeech(){
 const unattended=typeof window==='object'&&window.navigator?.webdriver;
 const api=typeof window==='object'&&(!unattended||window.__nwTestSurface?.check?.())?window.speechSynthesis:null;
 let current=null;
 const find=()=>{
  if(!api||typeof window.SpeechSynthesisUtterance!=='function')return null;
  try{return localLine(api.getVoices())}catch{return null}
 };
 function clear(){
  if(!current)return;
  const previous=current;current=null;previous.onend=previous.onerror=null;
  try{api.cancel()}catch{}
 }
 function speak(line,level,shade=0){
  if(!level||!line)return false;
  const voice=find();
  if(!voice)return false;
  if(api.speaking&&!current)return false;
  clear();
  try{
   const clip=new window.SpeechSynthesisUtterance(line);
   clip.voice=voice;clip.lang=voice.lang;
   clip.pitch=shade===1?.82:shade===2?.73:.94;
   clip.rate=shade===2?.83:.97;clip.volume=Math.min(1,Math.max(0,level*.69));
   clip.onend=clip.onerror=()=>{if(current===clip)current=null};
   current=clip;api.speak(clip);return true
  }catch{current=null;return false}
 }
 return {speak,clear,available:()=>!!find()}
}

export function playMessage(p){
 const direct=p.signal===1,saved=p.device===2;
 const intro=direct?'我在你枕头底下，找到一部手机。':'先别出声，你听上铺。';
 const ending=saved?'别删我。我也想回去。':p.reply===2?'灯都关了。谁在你床上？':'你的夜宵，还在门外。';
 const stream=[
  [0,'pair','接通　/　412'],
  [.27,'voice',intro,0],
  [2.94,direct?'ring':'linen',direct?'（铃声从上铺传来）':'（床板上有人翻身）'],
  [4.07,'breath','（第二个人在呼吸）'],
  [5.01,'voice',ending,saved?2:1],
  [7.62,'end','（挂断声）']
 ];
 let at=0,index=0;
 return {
  step(dt,pulse){
   at+=Math.min(.12,Math.max(0,dt));
   while(index<stream.length&&at>=stream[index][0]){
    const [,id,s,shade]=stream[index++];pulse(id,s,shade)
   }
   if(at>=8.05)return null;
   const cue=stream[Math.max(0,index-1)];
   return {time:at,frame:Math.floor(at*12),line:cue[2],dark:cue[3]===2,duration:8}
  }
 }
}
export function voicemailSound(note,id){
 const table={
  pair:[[411,.069,.051],[802,.074,.04,.09]],
  ring:[[204,.24,.12,0,-.52],[214,.2,.102,.11,-.62],[203,.15,.076,.42,-.55],[-1104,.43,.081,.12,-.5]],
  linen:[[-332,.441,.19,0,.59],[179,.35,.033,.21,.42],[-1420,.21,.092,.42,.21]],
  breath:[[-570,.58,.205,0,-.31],[-1100,.51,.091,.08,.16],[90,.58,.042,.11,.21]],
  end:[[378,.134,.061],[380,.116,.054,.185]]
 };
 for(const a of table[id]||[])note(...a)
}
