import {schoolName,domestic as rivals} from './university.mjs'
import {missions,missionResult,missionSteps} from './missions.mjs'
import {dispatch} from './correspondence.mjs'
import {peopleStart,peopleForecast,peopleRestore} from './people.mjs'
import {plotCost,landForecast,landRestore} from './expansion.mjs'
import {rivalsStart,rivalsForecast,rivalsRestore} from './rivals.mjs'
import {eventResult} from './events.mjs'
import {college} from './competition.mjs'
import {academics,academicForecast,academicRestore} from './academics.mjs'
// All money amounts are in 万元. Semester 0 is autumn, 1 is spring.
export const TERMS=20
export const dimensions=['科研实力','教学质量','师资力量','国际影响','毕业发展','学生满意度','校园环境']
export const weights=[25,20,15,15,10,10,5]
const base=[54,60,55,42,60,82,68]
export const sites=[
 // key, name, icon, colour, construction, upkeep, annualised benefits per semester, student capacity, stats, works, photo
 ['hall','前主楼','school','jade',7400,180,1020,0,{2:4,3:1},['校友发展中心','师资发展中心','全球校友联络处'],'10'],
 ['library','图书馆','book','blue',4800,230,0,0,{1:6,5:2},['扩建自习阅览区','数字文献中心','跨学科研究书库'],'04'],
 ['science','科技楼','flask','violet',8900,460,650,0,{0:8,2:2},['开放共享实验室','建设交叉研究平台','组建重点实验室'],''],
 ['academy','京师学堂','globe','violet',6400,260,120,0,{3:8,2:3},['举办京师国际论坛','设立访问学者中心','国际合作研究院'],'02'],
 ['class','教学楼','cap','blue',5400,320,0,720,{1:4,4:4},['更新多媒体教室','建设微格教室','未来教师实训中心'],''],
 ['stadium','东操场','ball','coral',3900,200,60,0,{5:4,6:3,3:2},['翻新田径跑道','夜间运动照明','大学生运动中心'],'07'],
 ['home','学生宿舍','bed','coral',5300,260,0,960,{5:5,4:3},['改造学生公寓','增建研习空间','新建国际学生公寓'],''],
 ['cafe','学生食堂','food','coral',3500,170,350,0,{5:4,1:2},['增设平价窗口','建设智慧餐厅','开设深夜食堂'],''],
 ['park','牡丹园','flower','green',2800,120,0,0,{6:7,5:2,0:1},['修缮园林步道','增设植物观察站','共建植物研究基地'],'05'],
 ['square','京师广场','flag','jade',4300,150,230,0,{4:5,3:3,6:2},['举办校友返校日','建设就业服务站','举办全球人才交流会'],'11']
].map(([key,name,icon,color,cost,upkeep,income,students,stats,works,pic],id)=>({key,name,icon,color,cost,upkeep,income,students,stats,works,pic,id}))
export const policies=[
 {name:'均衡发展',money:0,stats:{},desc:'保持常规拨款，无额外收支'},
 {name:'校企合作',money:1900,stats:{5:-3},desc:'获得企业赞助，部分场地改为商业活动使用'},
 {name:'科研专项',money:-2100,stats:{0:2,2:1},desc:'补贴青年课题，吸引研究人才'},
 {name:'教学专项',money:-1500,stats:{1:1,4:2,5:1},desc:'开设小班课，增加实习与指导机会'}
]
const rivalScore=[75,73,71.7,70.2,69,68,67.2,66.4,65.1,64.1,62.9,62.3,61.2,60.5,59.9,59.1,58.4,57.1,56,55.3]
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const money=n=>n.toLocaleString('zh-CN')+' 万'
export const signed=n=>(n>0?'+':'')+n.toLocaleString('zh-CN')
export const term=t=>(2026+Math.floor((t+1)/2))+' 年 · '+(t%2?'春季':'秋季')
export const fmt=n=>n.toLocaleString('zh-CN')
export const score=stats=>Math.round(stats.reduce((s,v,i)=>s+v*weights[i],0))/100
export function rankings(points,year,game={}){
  const rows=rivals.map((name,i)=>college(name,rivalScore[i],i,year,game.seed??0,game.rulesFrom??0))
  rows.push({name:schoolName,self:true,points})
  return rows.sort((a,b)=>b.points-a.points).map((x,i)=>({...x,rank:i+1}))
}
export const rank=(p,y,game)=>rankings(p,y,game).find(r=>r.self).rank
export const start=(seed=crypto.getRandomValues(new Uint32Array(1))[0],rulesFrom=0,difficulty=1,free=false,route=0)=>({v:1,route,routeFrom:0,steps:[0,0,0,0,0],support:55,difficulty,free,seed,rulesFrom,crisisFrom:0,peopleFrom:0,welfareFrom:0,...peopleStart(),rivalFrom:0,land:[],plot:null,...rivalsStart(),decision:0,...academics(),t:0,cash:[28000,20000,15000][difficulty],stats:base.slice(),levels:sites.map(()=>1),plan:[],policy:0,history:[],rank:rank(score(base),0),official:score(base)})
export const cost=(s,id)=>Math.round(sites[id].cost*[1,1.28,1.65][s.levels[id]-1]/10)*10
export const price=s=>plotCost(s)+s.plan.reduce((a,id)=>a+cost(s,id),0)
export const students=s=>24680+(s.acad?.students||0)+sites.reduce((v,b)=>v+b.students*(s.levels[b.id]-1),0)
export function project(s,id){
  const b=sites[id],lvl=s.levels[id]
  return {work:b.works[lvl-1],amount:cost(s,id),stats:b.stats}
}
export function forecast(s){
  const levels=s.levels.slice(),stats=s.stats.slice(),policy=policies[s.policy]
  function add(mod){for(const k in mod)stats[k]+=mod[k]}
  for(const id of s.plan){levels[id]++;add(sites[id].stats)}
  add(policy.stats)
  const event=eventResult(s);add(event.stats)
  const l=landForecast(s);add(l.stats)
  const r=rivalsForecast(s);add(r.stats)
  const a=academicForecast(s);add(a.stats)
  const person=peopleForecast(s)
  add(person.stats)
  if(person.retired.length)a.acad.staff=a.acad.staff.filter(id=>!person.retired.includes(id))
  stats.forEach((v,i)=>stats[i]=clamp(v,0,100))
  const count=students({levels,acad:a.acad})
  const upkeep=sites.reduce((v,b)=>v+(levels[b.id]-1)*b.upkeep,0)
  const returns=sites.reduce((v,b)=>v+(levels[b.id]-1)*b.income,0)
  const incoming={'常规拨款':11800+(18-s.rank)*120,'学宿费':Math.round(count*.30),'场馆与合作收入':returns}
  const outgoing={'教职工薪酬':9400,'教学与服务':Math.round(count*.12),'校园运维':1700+upkeep}
  if(event.money>0)incoming['校务专项']=event.money
  if(event.money<0)outgoing['校务支出']=-event.money
  if(policy.money>0)incoming[policy.name]=policy.money
  if(policy.money<0)outgoing[policy.name]=-policy.money
  Object.assign(incoming,a.incoming);Object.assign(outgoing,a.outgoing)
  Object.assign(incoming,r.incoming);Object.assign(outgoing,r.outgoing)
  if(l.income)incoming['新校区运营']=l.income
  if(l.upkeep)outgoing['新校区运维']=l.upkeep
  Object.assign(incoming,person.incoming);Object.assign(outgoing,person.outgoing)
  if(s.difficulty===0)incoming['发展补贴']=1000
  if(s.difficulty===2)outgoing['专项统筹']=900
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
  const mission=missionResult(s,stats,incoming)
  const notice=dispatch(s,{cash:s.cash+sum(incoming)-sum(outgoing)-price(s),stats,people:person.people,incoming})
  const income=sum(incoming),expense=sum(outgoing),spent=price(s)
  const change=income-expense-spent, cash=s.cash+change
  const points=score(stats),year=Math.floor((s.t+1)/2)
  const newRank=s.t%2?rank(points,year,s):s.rank
  return {mission,dispatch:notice,support:(s.support??55)+(event.sentimentDelta??0),people:person.people,peopleNote:person.note,land:l.land,landNote:l.note,rivals:r.rivals,bidNote:r.note,decisionNote:event.note,acad:a.acad,academic:a.note,levels,stats,count,points,upkeep,incoming,outgoing,income,expense,spent,change,cash,newRank}
}
export function lock(s,id){
  if(!s.free&&s.t>=TERMS)return '任期已结束'
  if(s.plan.includes(id))return ''
  if(s.levels[id]>=4)return '已达最高等级'
  if(s.plan.length>=2)return '本学期已安排两项建设'
  if(cost(s,id)>s.cash-price(s))return '可用经费不足'
  if(forecast({...s,plan:[...s.plan,id]}).cash<0)return '请预留学期运营费'
  return ''
}
export function toggle(s,id){
  if(!sites[id]||lock(s,id))return s
  return {...s,plan:s.plan.includes(id)?s.plan.filter(i=>i!==id):[...s.plan,id]}
}
export function choose(s,i){
  const next={...s,policy:i}
  return policies[i]&&(s.free||s.t<TERMS)&&forecast(next).cash>=0?next:s
}
export function advance(s){
  if(!s.free&&s.t>=TERMS)return s
  const f=forecast(s)
  if(f.cash<0)throw Error('本学期结余不足，请调整预算')
  const entry={mission:f.mission,dispatch:f.dispatch,care:s.care,peopleNote:f.peopleNote,plot:s.plot,landNote:f.landNote,bid:s.bid,bidNote:f.bidNote,decision:s.decision,decisionNote:f.decisionNote,job:s.job,intake:s.intake,academic:f.academic,t:s.t,policy:s.policy,plan:s.plan.map(i=>({id:i,...project(s,i)})),stats:f.stats,before:s.stats,
    oldRank:s.rank,rank:f.newRank,points:f.points,cash:f.cash,change:f.change,spent:f.spent,income:f.income,expense:f.expense,count:f.count}
  return {v:1,routeFrom:s.routeFrom,route:s.route,steps:missionSteps(s,f.mission),welfareFrom:s.welfareFrom,support:f.support,difficulty:s.difficulty,free:s.free,people:f.people,care:0,peopleFrom:s.peopleFrom,land:f.land,plot:null,rivals:f.rivals,bid:0,rivalFrom:s.rivalFrom,crisisFrom:s.crisisFrom,seed:s.seed,rulesFrom:s.rulesFrom,decision:0,acad:f.acad,job:0,intake:0,t:s.t+1,levels:f.levels,stats:f.stats,cash:f.cash,plan:[],policy:0,history:[...s.history,entry],
    rank:f.newRank,official:s.t%2?f.points:s.official}
}
// Replay decisions when restoring so an interrupted write cannot supply invalid balances.
export function restore(data){
  if(data?.v!==1||!Array.isArray(data.history)||data.t!==data.history.length||(data.t>TERMS&&data.free!==true))throw Error('无法读取存档')
  function apply(state,row){
    if(!Array.isArray(row.plan)||row.plan.length>2||!Number.isInteger(row.policy))throw Error('存档格式错误')
    const choice=row.decision??0
    if(!Number.isInteger(choice)||choice<0||choice>3)throw Error('无效校务决策')
    const done=!state.free&&state.t>=TERMS
    if(!policies[row.policy]||done&&(choice||row.policy||row.plan.length))throw Error('存档中的计划无效')
    // A donation can fund another choice. Replay all validated choices before testing solvency.
    const reserve=game=>({spent:price(game),cash:0})
    for(const id of row.plan){
      if(!Number.isInteger(id)||!sites[id]||state.plan.includes(id)||state.levels[id]>=4)throw Error('存档中的工程无效')
      state.plan.push(id)
    }
    const route=row.route??state.route
    if(!Number.isInteger(route)||!missions[route]||route!==state.route&&(state.t%2||state.t<state.routeFrom||done))throw Error('办学年度或方向无效')
    let plan=academicRestore({...state,route,policy:row.policy,decision:choice},row,reserve)
    plan=rivalsRestore(plan,row,reserve)
    plan=landRestore(plan,row,reserve)
    plan=peopleRestore(plan,row,reserve)
    if(price(plan)>state.cash||!done&&forecast(plan).cash<0)throw Error('存档中的预算无效')
    return plan
  }
  const old=data.seed===undefined
  if(!old&&(!Number.isInteger(data.seed)||data.seed<0||data.seed>4294967295||!Number.isInteger(data.rulesFrom)||data.rulesFrom<0||data.rulesFrom>data.t))throw Error('存档版本错误')
  let s=old?start(undefined,data.t):start(data.seed,data.rulesFrom,[0,1,2].includes(data.difficulty)?data.difficulty:1,data.free===true)
  // Old decisions keep their original rules, including an already planned semester.
  s.routeFrom=Number.isInteger(data.routeFrom)?clamp(data.routeFrom,0,data.t+1):data.t
  s.welfareFrom=Number.isInteger(data.welfareFrom)?clamp(data.welfareFrom,0,data.t+1):data.t+1
  s.crisisFrom=Number.isInteger(data.crisisFrom)?clamp(data.crisisFrom,0,20):Math.min(data.t+1,20)
  s.peopleFrom=Number.isInteger(data.peopleFrom)?clamp(data.peopleFrom,0,data.t):data.t
  s.rivalFrom=Number.isInteger(data.rivalFrom)?clamp(data.rivalFrom,0,data.t):data.t
  for(const h of data.history)s=advance(apply(s,{route:h.mission?.id,care:h.care,plot:h.plot,bid:h.bid,decision:h.decision,job:h.job,intake:h.intake,policy:h.policy,plan:h.plan.map(x=>x.id)}))
  return apply(s,data)
}
