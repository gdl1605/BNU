export function newProfile() {
  return {operatorId:'guide',gun:0,credits:0,escapes:0,runs:0,kills:0,best:0,history:[],sound:true};
}

export function buy(profile,upgrade) {
  if (profile[upgrade.id] || profile.credits<upgrade.price) return;
  profile.credits-=upgrade.price;
  profile[upgrade.id]=true;
}

export function settle(profile,match) {
  const win=match.result==='撤离成功';
  const earned=win?match.value:0;
  profile.credits+=earned;
  profile.runs++;
  profile.kills+=match.kills;
  if (win) profile.escapes++;
  profile.best=Math.max(profile.best,earned);
  profile.history.unshift({result:match.result,earned,kills:match.kills,time:match.time});
  profile.history.length=Math.min(profile.history.length,6);
  return {win,earned};
}
