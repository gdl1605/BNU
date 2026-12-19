import {MathUtils} from 'three';
import {laughDuration,voiceDelay,voiceDuration,voicePulse} from './laughTiming.js';

// Time is measured from the end of the clean, upright pause. Positive angles
// fold over the belly. The head follows the hips a few frames later.
const keys=[
  [0,0],[.32,.08],[.85,-.94],[1.17,-.88],
  [1.92,1],[2.13,.87],[2.78,-.67],[3.34,.49],[3.66,.29],[4.16,.62],
  [4.52,.22],[4.98,-.89],[5.33,-.78],[6.04,.94],[6.28,.84],
  [6.99,-.58],[7.55,.39],[7.94,.58],
  [8.26,.16],[8.71,-.83],[9.39,.56],[9.78,.30],[10.18,.48],
  [10.71,-.06],[laughDuration,0]
];
function rock(t) {
  for(let i=1;i<keys.length;i++){
    const [t0,a]=keys[i-1],[t1,b]=keys[i];
    if(t<=t1)return MathUtils.lerp(a,b,MathUtils.smoothstep(t,t0,t1));
  }
  return 0;
}

export function bathLaugh(t) {
  if(t<=0 || t>=laughDuration)return null;
  const {smoothstep}=MathUtils;
  const seconds=t-voiceDelay;
  const hold=smoothstep(t,0,.55)*(1-smoothstep(seconds,voiceDuration-.025,voiceDuration+.60));
  const grin=smoothstep(t,.28,.56)*(1-smoothstep(seconds,voiceDuration-.09,voiceDuration+.39));
  const beat=voicePulse(seconds);
  const sway=hold*Math.sin(4.4*t-.63);
  // Ease the jaw in the two short gaps before the next breath.
  const breath=Math.max(0,1-Math.abs(seconds-4.115)/.22,1-Math.abs(seconds-7.835)/.16);
  const lean=rock(t),fold=Math.max(0,lean),arch=Math.max(0,-lean);
  const waist=.470*lean+.027*beat;
  const neck=.526*rock(t-.052)+.051*beat;
  const close=MathUtils.smoothstep(fold,0,.40);
  const gather=smoothstep(t,2.27,2.83)*hold;
  const crouch=.059*hold+.089*fold+.034*arch+.033*beat;
  return {
    hold,grin,beat,sway,waist,neck,pitch:waist+neck,fold,
    // Shift weight over the heels on the throwing-back motion and open
    // the knees. At the deepest bow, the fingertips almost meet.
    hips:-.185*lean, stance:.128*hold, knees:.035*hold+.36*crouch, crouch,
    turn:-.55*hold+.22*gather, twist:-.126*hold+.095*sway,
    spread:.066+.146*arch-.086*close-.013*gather-.008*beat,
    lower:.041-.127*fold+.06*gather,
    open:grin*(.72+.28*beat-.31*breath)
  };
}
