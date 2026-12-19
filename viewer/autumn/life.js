// The forecast, errands and residents are deterministic across reloads and rooms.
export const weather=d=>['晴','风','雨','晴','风','晴','雨','风','晴','晴','雨','晴','风','晴'][(d-1)%14]
export const climate=d=>({晴:'sun',风:'wind',雨:'rain'}[weather(d)])
export const colors=['珊瑚红','蜂蜜黄','浅丁香']
export function migrate(s){
 const base={coins:24,canMax:3,can:3,seeds:[3,2,2],decor:[],bouquet:[s.flowers||0,0,0],photos:[],bonds:[0,0,0],gifts:[0,0,0],talk:[0,0,0],tilled:Array(6).fill(false),beds:[s.plot||null,null,null,null,null,null],album:[],bagged:[],signed:[],snacks:1}
 for(const [key,value] of Object.entries(base))s[key]??=value
 s.plot=s.beds[0]
 s.version=2
 return s
}
export function sunrise(s){
 const next=weather(s.day+1)
 for(let bed of s.beds)if(bed){
  if(bed.watered&&bed.stage<3)bed.stage++
  bed.watered=next==='雨'&&bed.stage<3
 }
 s.plot=s.beds[0];s.watered=s.beds.some(v=>v?.watered)
 s.tired=s.time>=1380;s.day++;s.time=440
 s.energy=Math.max(35,Math.min(100,(s.tired?58:90)+(s.meal?5:-8)+(s.clean?10:0)))
 if(s.clean)s.can=s.canMax
 s.leafBonus=0;s.alarm=true;s.packed=false;s.meal=false;s.fun=false;s.clean=false;s.line=s.queue=s.upstairs=null;s.signed=[];s.bagged=[];s.ride='walk'
}
export const residents=[
 {name:'小满',style:42,places:['d8','lib','canteen','garden','d8'],story:['新学期想给室友一枝红花。她总说自己收不到花。','我给那束花绑了根鞋带，室友说像刚跑完八百米。','以后你赶早八，我负责在楼下喊你。'],skill:'晨间叫醒，关掉赖床随机事件'},
 {name:'阿禾',style:20,places:['garden','geo','lequn','garden','plaza'],story:['金色花瓣混进银杏叶里，连蜜蜂都认错。','下雨时我会接住屋檐落下的水。玻璃瓶装满要七分钟。','我改了你的水壶。给你多装两格雨。'],skill:'水壶容量增加 2 格'},
 {name:'林澈',style:93,places:['court','main','canteen','lib','t9'],story:['我想拍暮色里的淡紫色。你有浅丁香吗？','上次借的花洗成底片了。你看，花瓣里藏着一栋主楼。','明天带你抄近道。看路口的白线，起步能多滑一段。'],skill:'出行冲刺冷却缩短'}
]
export function whereabouts(s){
 const B=window.Campus.byId,t=s.time,index=t<515?0:t<681?1:t<784?2:t<1080?3:4
 return residents.map((r,i)=>{
  const id=r.places[index],b=B[id];let dx=[-24,25,29][i]
  return {...r,id,i,x:b.X+dx,y:b.Y+4}
 })
}
export const subjects=[
 ['main','主楼的旗','main',0,0],['court','院子里的光','court',0,0],['lib','玻璃书脊','lib',0,0],
 ['cat','巡逻的橘子','d8',0,0],['evening','灯亮的那一刻','plaza',1080,0],['garden','献给秋天','garden',0,1],
 ['rain','雨落双操场','gym',0,2],['bird','银杏信使','t9',0,0]
]
export function available(s,a){return s.time>=a[3]&&(a[4]===1?s.flowers>0||s.beds.some(b=>b?.stage===3):a[4]===2?weather(s.day)==='雨':true)}
export function rewards(s){
 return [
  ['lamp','银杏小夜灯','拍下 3 个不同主题',s.photos.length,3],
  ['cat','猫咪软垫','累计 3 次签到',s.classes,3],
  ['press','压花画框','采摘 3 朵郁金香',s.flowers,3],
  ['fair','秋日展板','集齐三件寝室摆设，再给任一位同学送过花',s.decor.filter(a=>['lamp','cat','press'].includes(a)).length+Number(s.gifts.some(x=>x>0)),4]
 ]
}
export function updateRewards(s){
 const got=[]
 for(let [id,name,,value,goal] of rewards(s))if(value>=goal&&!s.decor.includes(id)){s.decor.push(id);got.push(name);if(id==='fair')s.coins+=30}
 return got
}
export function exchange(s,i){
 if(s.gifts[i]===s.day||s.bouquet[i]<1)return false
 s.gifts[i]=s.day;s.bouquet[i]--;s.bonds[i]++;s.coins+=9
 if(i===1&&s.bonds[i]===2){s.canMax+=2;s.can=s.canMax}
 return true
}
