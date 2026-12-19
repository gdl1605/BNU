import {runnerState, rushCourse, advance, changeLane, jump, slide} from './core.mjs';

export const COUNTDOWN = 3;
export const speeds = [1, 1.5, 2];
export const course = rushCourse(83);
export const hz = 60;
export const raceTime = (seconds, speed) => seconds <= 0 ? seconds : seconds * speed;
export const newMatch = (speed=1) => ({speed,frame:0,players:[runnerState(),runnerState()]});
export const finished = match => match.players.every(p => p.phase !== 'running');
export const winner = ([a,b]) => Math.sign(b.coins - a.coins);

export function control(p,key){
  if(p.phase!=='running')return;
  if(key==='left')changeLane(p,-1);
  if(key==='right')changeLane(p,1);
  if(key==='jump')jump(p);
  if(key==='slide')slide(p);
}

// Both views and the referee use identical physics steps, even on a slow frame.
export function advanceRace(match,t){
  const target=Math.floor(t*hz);
  while(match.frame<target && !finished(match)){
    for(const p of match.players)advance(p,1/hz,course,match.speed);
    match.frame++;
  }
}

// Only nearby pickups and obstacles can still appear behind a runner.
export function snapshotRace(match){
  return {speed:match.speed,frame:match.frame, players:match.players.map(p=>{
    const nearby=course.filter(i=>i.d>=p.distance-9 && i.d<=p.distance+2);
    const ids=set=>nearby.filter(i=>set.has(i.id)).map(i=>i.id);
    return {...p,collected:ids(p.collected),resolved:ids(p.resolved)};
  })};
}

export function restoreRace(match){
  for(const p of match.players){
    p.collected=new Set(p.collected);
    p.resolved=new Set(p.resolved);
  }
  return match;
}
