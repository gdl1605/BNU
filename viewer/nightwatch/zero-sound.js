import {enable,roomTone,note,score} from './audio.js';
import {localSpeech} from './phone-voice.js';

// All room and prop sounds use the same volume and damped master bus as
// the four main nights. Voice playback is limited to a local Chinese voice.
export function roomAudio(prefs){
 const reader=localSpeech();
 const n=(hz,d,a,p=0,wait=0)=>note(hz,d,a*(prefs.low?.68:1),wait,p);
 let active=false,lastPulse=-1;
 function set(v){
  active=v;
  if(!v)reader.clear();
  enable(v&&prefs.volume)
 }
 function cue(name,sign=0){
  if(name==='hang')reader.clear();
  if(!active||!prefs.volume)return;
  const p=sign*.66;
  switch(name){
   case 'move':n(-450,.37,.12,-.27);n(73,.14,.068,.15,.082);break;
   case 'tap':n(-580,.173,.435,p);n(142,.212,.108,p);n(82,.243,.094,p);n(-374,.16,.09,-p,.092);break;
   case 'inside':n(-467,.135,.32,p*.34);n(116,.212,.155,0);n(61,.38,.074,0);n(-1340,.128,.083,.18,.22);break;
   case 'focus':n(-1768,.142,.081,p);n(190,.1,.031,p,.045);break;
   case 'lens':n(-294,.19,.154);n(-1082,.19,.084,.05,.043);break;
   case 'tape':n(-850,.41,.194);n(151,.41,.045,-.23);n(154,.5,.048,.09,.043);break;
   case 'tear':n(-1800,.37,.14,.32);n(-1382,.126,.102,.29,.17);n(-542,.14,.134,.22,.263);break;
   case 'paper':n(-1376,.38,.12,.36);n(-2301,.19,.078,.21,.17);break;
   case 'linen':n(-641,.68,.159,-.3);n(-1154,.287,.102,.19,.193);n(175,.66,.032,-.14,.08);break;
   case 'switch':n(-1861,.074,.244,.18);n(307,.08,.047,.13,.053);n(-643,.13,.158,.02,.065);break;
   case 'pickup':n(-1430,.123,.142,p);n(131,.2,.07,p,.077);break;
   case 'overhead':
    for(const d of [0,.31,1.43,1.74]){
     n(584,.219,.056,-.67,d);n(734,.183,.034,-.55,d+.013);n(-324,.22,.12,-.48,d+.04)
    }break;
   case 'dial':reader.available();n(402,.172,.057,-.13);n(478,.15,.036,.2);n(186,.194,.097,p,.47);n(195,.21,.047,p,.51);break;
   case 'hang':n(366,.121,.043,p);n(368,.121,.039,p,.153);break;
   case 'latch':n(-1488,.182,.163,p);n(159,.24,.048,p);n(-670,.12,.185,p,.095);break;
   case 'shutter':n(-1763,.13,.27,p);n(-400,.25,.264);n(-2214,.151,.12,p,.11);break;
   case 'door':n(-357,.74,.34,p);n(112,1.21,.057,-.62,.3);n(118,.95,.048,.11,.43);n(-181,.8,.33,.13,.41);break;
   case 'step':n(-539,.31,.186,p);n(68,.19,.121,p);n(-620,.33,.238,p*.52,.49);n(77,.21,.14,p*.52,.49);break;
   case 'rewind':n(-2190,.76,.134);n(54,1.7,.12);n(58,2,.103);break
  }
 }
 function update(g){
  score(g.inLens?1:0,g.locked?.76:g.inLens?.36:.07,2);
  roomTone({place:2,stress:g.inLens?.41:.076,side:g.side*.64,rolling:g.film,film:g.film,quiet:!!g.caller||g.beats.length>0,soft:g.low,day:0});
  for(const e of g.events.splice(0)){
   if(e.kind==='cue')cue(e.name,e.side);
   if(e.kind==='voice'&&active&&prefs.volume)reader.speak(e.s,prefs.volumeLevel,e.shade??(e.side===g.trueSide?0:1));
  }
  if(g.rattle&&g.spot==='bed'&&lastPulse+2.9<=g.elapsed&&g.stir>.62){
   n(-663,.43,.096,-.45);n(116,.35,.031,-.12,.093);lastPulse=g.elapsed
  }
 }
 return {set,cue,update,clear:()=>reader.clear()}
}
