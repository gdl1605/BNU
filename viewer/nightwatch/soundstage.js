import {buzz,note,chime} from './audio.js';
import {clamp} from './engine.js';

// Diegetic sounds are on the effects bus, separate from the score.
export function soundstage({name,pan=0,count=1},low=false){
 pan=clamp(pan,-1,1);
 const ping=(hz,d,a,delay=0,p=pan)=>note(hz,d,a,delay,p);
 switch(name){
  case 'knock':
   for(let i=0;i<count;i++){
    const t=.356*i;
    ping(-640,.11,.37,t);ping(187,.135,.143,t);ping(82,.26,.165,t);
    ping(-291,.245,.098,t+.086,-pan*.38)
   }
   break;
  case 'motor':
   ping(64,4.92,.037);ping(123.2,4.9,.022);ping(-412,4.1,.058);
   for(let i=0;i<16;i++){
    const t=i*.116;
    ping(-1804,.056,.055,t);if(i%3===0)ping(103,.118,.025,t)
   }
   break;
  case 'snap':
   ping(-2606,.079,.35);ping(327,.091,.061);ping(-623,.22,.38,.072);ping(116,.31,.116,.099);break;
  case 'click':ping(-1373,.12,.24);ping(243,.11,.035,.034);break;
  case 'step':ping(-541,.29,.45);ping(71,.194,.14);ping(-803,.17,.16,.082);break;
  case 'focus':ping(734,.137,.047);ping(731,.13,.05,.13);break;
  case 'alarm':ping(511,.14,.082);ping(331,.43,.081,.083);ping(-1834,.52,.115,.2);break;
  case 'whisper':
   for(let i=0;i<3;i++){
    ping(-1321+i*280,.61,.078+.025*i,.23*i);
    ping(-362,.36,.054,.15+i*.24,pan*.51)
   }
   ping(112,1.09,.034,.32);break;
  case 'rustle':ping(-1886,.53,.104);ping(-701,.32,.148,.18);ping(-1201,.26,.07,.39);break;
  case 'hit':ping(48,.96,low?.126:.352);ping(-197,.69,.25);ping(96,.3,.117);break;
  case 'rewind':
   for(let i=0;i<11;i++){
    ping(-1230-i*145,.102,.067,i*.052,pan-.25+.035*i);
    ping(312+i*23,.136,.017,i*.054)
   }
   ping(-643,.37,.27,.55);break;
  case 'metal':ping(237,.54,.114);ping(471,.36,.077);ping(746,.83,.034);ping(-460,.28,.47);break;
  case 'beat':ping(57,.26,.152);ping(48,.25,.117,.18);break;
  case 'buzz':buzz();break;
  case 'chime':chime(236);break;
  case 'bell':
   // Large suspended bell; the upper partials fade long before the hum.
   for(const [f,t,g] of [[97.7,8,.127],[196,7,.183],[232,5,.054],[293,6.2,.068],[391,4.6,.091],[536,3.9,.06],[751,2.5,.029],[1131,1.3,.025]]){
    ping(f,t,g);ping(f*.997,t*.87,g*.48,.086,-.34)
   }
   ping(-463,.218,.224);break;
  case 'resolve':
   [196,293.66,369.99,440,493.88,587.33].forEach((n,i)=>{ping(n,3.82,.078,.39*i);ping(n*2,2.01,.016,.39*i)});break
 }
}
