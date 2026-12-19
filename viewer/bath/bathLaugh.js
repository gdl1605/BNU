import {MathUtils} from 'three';
import {laughAt} from './yellow/laugh.js';

// Time is measured from the end of the clean, upright pause. Positive angles
// fold over the belly. The head follows the hips a few frames later.
const keys=[
  [0,0],[.32,.08],[.72,-.97],[.99,-.91],
  [1.43,1.06],[1.64,.92],[2.02,-.93],[2.23,-.82],
  [2.69,.68],[2.95,.57],[3.18,.29],[3.55,.69],
  [3.8,.45],[4.15,-.065],[4.36,0]
];
function rock(t) {
  for(let i=1;i<keys.length;i++){
    const [t0,a]=keys[i-1],[t1,b]=keys[i];
    if(t<=t1)return MathUtils.lerp(a,b,MathUtils.smoothstep(t,t0,t1));
  }
  return 0;
}

export function bathLaugh(t) {
  const pose=laughAt(t);
  if(!pose)return null;
  const {hold,beat,grin,sway}=pose;
  const lean=rock(t),fold=Math.max(0,lean),arch=Math.max(0,-lean);
  const waist=.51*lean+.039*beat;
  const neck=.61*rock(t-.052)+.064*beat;
  const close=MathUtils.smoothstep(fold,0,.63);
  return {
    ...pose, waist, neck, pitch:waist+neck, fold,
    // Shift weight over the heels on the throwing-back motion and open
    // the knees. At the deepest bow, the fingertips almost meet.
    hips:-.245*lean, stance:.128*hold, knees:.094*hold,
    crouch:.096*hold+.139*fold+.061*arch+.041*beat,
    turn:-.454*hold, twist:-.115*hold+.092*sway,
    spread:.065+.139*arch-.10*close-.008*beat,
    lower:.049+.054*close,
    open:grin*(.76+.24*beat)
  };
}
