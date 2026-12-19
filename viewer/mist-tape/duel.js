import {courses,cases,electives} from './story.js'

const forms=[[0],[1,0,1],[2,1,0,2,0,1]]
const moves=[
 ['墨羽连刺','裂页','万卷焚身'],
 ['回授噪声','失真脉冲','全频啸叫'],
 ['震颤','余音索命','终焉鸣钟']
]
export const titles=[...courses.map(c=>c[1]),'普通攻击','防御','双轨合奏']
export const tells=['剪去上下文，只剩半句话。','持续的单频嗡鸣遮住了人声。','铜壳以固有频率振动。']
export const formAt=(day,turn)=>forms[day][(turn-1)%forms[day].length]
export function intent(day,turn){
 const heavy=turn%3===0
 return {name:moves[day][(turn-1)%3],heavy,damage:heavy?54+day*3:16+day*4}
}
export function initial(s){
 return {
  hp:100,sp:Math.min(24,9+s.bond[1]+(s.perfect?3:0)+(s.bonus||0)),
  enemy:cases[s.day].hp,turn:1,extra:false,used:[],known:s.perfect?[s.day]:[],
  resonance:Math.min(70,30+10*(s.bond[0]+s.bond[1])),breaks:0,actions:0,taken:0
 }
}
// Pure transition. The preview and the actual hit always use the same calculation.
export function resolve(s,q,id){
 const [lin,lu]=s.bond, form=formAt(s.day,q.turn)
 const skill=id<3, guard=id===4, duo=id===5, strike=id===3
 if(!Number.isInteger(id)||id<0||id>=titles.length)return null
 if(skill&&q.sp<3||duo&&q.resonance<100)return null
 const brk=skill&&id===form&&!q.extra
 const assist=brk&&(id!==0||q.hp<100)&&s.studied.includes(id)&&!q.used.includes(id)
 const boost=assist?electives[id].skill:''
 const damage=guard?0:(duo?46+2*(lin+lu):strike?16:brk?36+lin*3:13)
   +(q.extra?12:0)+(assist&&id===2?24:0)
 const enemy=Math.max(0,q.enemy-damage)
 const attack=intent(s.day,q.turn)
 const loss=brk||duo||!enemy?0:guard?Math.ceil(attack.damage*.15):attack.damage
 const heal=assist&&id===0?Math.min(100-q.hp,20):0
 const hp=Math.max(0,q.hp+heal-loss)
 const sp=Math.min(24,q.sp+(skill?-3:guard?4+lu:duo?0:2)+(assist&&id===1?5:0))
 const resonance=duo?0:Math.min(100,q.resonance+(brk?35:guard?25:15))
 const next={hp,sp,enemy,resonance,extra:brk&&enemy>0,
  turn:q.turn+(enemy&&hp&&!brk?1:0),
  used:assist?[...q.used,id]:q.used,known:brk&&!q.known.includes(form)?[...q.known,form]:q.known,
  breaks:q.breaks+Number(brk),actions:q.actions+1,taken:q.taken+Math.min(loss,q.hp)}
 const detail=[titles[id],brk?'击破'+courses[form][2]:'',brk&&lin?'林听追击 +'+3*lin:'',
  damage?'伤害 '+damage:'',boost,heal?'恢复 '+heal+' HP':'',
  duo&&enemy?'打断'+attack.name:'',loss?attack.name+' −'+loss+' HP':'',brk&&enemy?'追加行动':''].filter(Boolean).join(' · ')
 return {id,guard,duo,brk,boost,damage,loss,attack,heal,detail,next}
}
