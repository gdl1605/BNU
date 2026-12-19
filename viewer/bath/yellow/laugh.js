import {MathUtils} from 'three';
import {laughBeats} from './giggle.js';

const {smoothstep}=MathUtils;
export const laughDuration=4.36;

// The same arm loops as the resting model. The local section planes turn
// from vertical at the shoulder to almost parallel to the belly at the wrist.
// Each row is a centre and the two radius vectors of its elliptical section.
const hug=[
  [.840,2.824,.122,  .114,.19,.012,   .007,.094,.296],
  [.953,2.706,.264,  .150,.14,.016,   .010,.147,.241],
  [1.041,2.565,.407, .18,.092,.006,   .008,.174,.177],
  [1.072,2.406,.552, .188,.037,.020,  .003,.181,.148],
  [1.030,2.293,.705, .172,-.01,.10,   -.021,.187,.092],
  [.918,2.209,.855,  .126,-.042,.151, -.026,.189,.048],
  [.763,2.167,.970,  .076,-.077,.132, -.005,.167,.081],
  [.619,2.138,1.052, .056,-.082,.103, .018,.131,.090],
  [.484,2.12,1.103,  .041,-.092,.097, .028,.113,.094],
  [.391,2.105,1.135, .031,-.092,.099, .024,.113,.098]
];

export function hugSection(i,a,b) {
  const [x,y,z,ax,ay,az,bx,by,bz]=hug[i];
  return [x+ax*a+bx*b,y+ay*a+by*b,z+az*a+bz*b];
}

export function hugHand(x,y,z) {
  // Fold the fingers inward, thumb above, following the convex abdomen.
  const a=x-1.108,b=y-1.609,c=z-.273;
  return [.391+1.02*b+.19*a+.13*c,2.105+.15*b-.70*a+.79*c,
    1.135-.20*b+.74*a+.63*c];
}

// Positive pitch is a forward fold. The longer rocking motion spans several
// syllables, with a smaller recoil of the shoulders on each voiced attack.
const rocking=[
  [0,0],[.34,.105],[.74,-.632],[1.34,.54],[1.58,.33],
  [1.99,-.56],[2.58,.64],[2.84,.385],[3.19,-.365],
  [3.62,.345],[4.08,-.044],[laughDuration,0]
];

export function laughAt(t) {
  if(t<=0 || t>=laughDuration)return null;
  const hold=smoothstep(t,0,.55)*(1-smoothstep(t,3.72,laughDuration));
  const grin=smoothstep(t,.28,.56)*(1-smoothstep(t,3.72,4.21));
  let lean=0,beat=0;
  for(let i=1;i<rocking.length;i++) {
    const [start,a]=rocking[i-1], [end,b]=rocking[i];
    if(t<=end) {
      lean=a+(b-a)*smoothstep(t,start,end);
      break;
    }
  }
  for(const [start,duration,effort] of laughBeats) {
    const u=(t-start)/duration;
    if(u>=0 && u<1)beat=effort*Math.sin(Math.PI*u**.685)**2;
  }
  const fold=Math.max(0,lean);
  const sway=hold*Math.sin(4.4*t-.63);
  return {
    hold,beat,grin,fold,sway,
    pitch:lean+.061*beat,
    open:grin*(.69+.31*beat),
    crouch:hold*.063+.133*fold+.034*beat
  };
}
