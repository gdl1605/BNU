import {rankings} from './sim.mjs'

// Keep this order aligned with the base scores in sim.mjs. All activity,
// fictional visiting scholars and scores are generated inside this save.
export const names=[
 '北京大学','清华大学','武汉大学','上海交通大学','浙江大学','南京大学','南方科技大学',
 '山东大学','中南大学','天津大学','北京航空航天大学','西安交通大学','复旦大学','中山大学',
 '东南大学','华东师范大学','华中科技大学','兰州大学','哈尔滨工业大学','四川大学'
]
const abroad=['牛津大学','麻省理工学院','斯坦福大学','剑桥大学','苏黎世联邦理工学院','东京大学','新加坡国立大学','哥伦比亚大学','首尔大学','墨尔本大学','多伦多大学','慕尼黑工业大学']
const fields=['教育学','心理学','人工智能']
const discipline=[1,2,0,2,1,0,2,0,1,2,2,2,1,1,2,0,1,0,2,1]
const speakers=['方明远','程思南','夏亦宁','秦海舟','田静言','杜星原','卢晴川','赵岳宁','沈文初','顾秋实','彭知遥','贺子安','梁云生','宋时雨','曹清月','许慕白','姜安然','徐以恒','温书衡','韩知夏']
const interests=['教师成长','认知与行为','智能课堂']
const topics=['师范生实践基地','青少年心理健康','教育大模型评测']
const activities=['延揽学者','启动课题','争取生源']
const tabs=['校际动态','全国','国际',...fields]
const measures=['科研','教学','师资','国际影响','毕业发展','满意度','校园环境']
const money=n=>n.toLocaleString('zh-CN')+' 万'
const points=n=>Math.round(Math.min(100,n)*100)/100
const done=s=>s.t>=20&&!s.free
const active=s=>s.t>=(s.rivalFrom??0)&&!done(s)
const empty=()=>({visits:[],wins:[0,0,0],ties:0})
export const rivalsStart=()=>({rivals:empty(),bid:0})

// A seeded rotation gives each school an independent, reproducible action.
// For a given term, the three lead schools represent different strategies.
function activity(s,t){
 const turn=((s.seed??0)%20+t*7)%20
 const list=[]
 for(let j=0;j<names.length;j++){
   const i=(turn+3*j)%20
   const k=(discipline[i]+Math.floor((t+i)/4))%3
   const type=(j+Math.floor(j/3)+t)%3
   list.push({i,k,type})
 }
 return list
}
const offers=s=>{
 const r=s.rivals??empty(),t=s.t
 const plans=activity(s,t)
 const [hire,lab,classroom]=activities.map((_,id)=>plans.find(m=>m.type===id))
 // A current visitor cannot be hired again by signing a new agreement.
 const guest=plans.find(m=>m.type===0&&!r.visits.some(v=>v.i===m.i))??hire
 const renewal=r.visits.find(v=>!v.renewed&&v.until===t+1)
 const items=[
   {id:1,i:guest.i,k:guest.k,title:'邀请'+speakers[guest.i],text:names[guest.i]+' · '+interests[guest.k],detail:'本期师资 +1，连续两学期'+measures[[1,0,3][guest.k]]+' +1',fee:1850+(guest.i%4)*150,stats:{2:1}},
   {id:2,i:lab.i,k:lab.k,title:'共建联合课题',text:names[lab.i]+' · '+topics[lab.k],detail:'科研 +1，国际影响 +1',fee:1450+lab.k*120,stats:{0:1,3:1}},
   {id:3,i:classroom.i,k:classroom.k,title:'设立拔尖班',text:names[classroom.i]+' 也在招募'+fields[classroom.k]+'新生',detail:'教学 +1，毕业发展 +1',fee:1350+classroom.k*100,stats:{1:1,4:1}}
 ]
 if(renewal){
   const {i,k}=renewal
   items.push({id:4,i,k,title:'续聘'+speakers[i],text:names[i]+' 邀请其返校，聘期本学期结束',detail:'续签两学期，每期'+measures[[1,0,3][k]]+' +1',fee:1150,stats:{}})
 }
 return items
}

export function rivalsForecast(s){
 const prev=s.rivals??empty()
 const result={rivals:prev,stats:{},incoming:{},outgoing:{},note:''}
 if(!active(s))return result
 const option=s.bid?offers(s).find(e=>e.id===s.bid):null
 const r={visits:prev.visits.map(v=>({...v})),wins:[...prev.wins],ties:prev.ties}
 result.rivals=r
 const notes=[]
 if(option){
   const {id,i,k,title,fee,stats}=option
   result.outgoing[['','访问学者经费','联合课题投入','拔尖班经费','访学续聘费'][id]]=fee
   Object.assign(result.stats,stats)
   if(id===1)r.visits.push({i,k,until:s.t+2,renewed:false})
   if(id===4){
     const visitor=r.visits.find(v=>v.i===i)
     visitor.renewed=true;visitor.until+=2
   }
   r.ties++;r.wins[k]++
   notes.push(title+' · '+fields[k]+'（'+money(fee)+'）')
 }
 for(const v of r.visits){
   const a=[1,0,3][v.k]
   result.stats[a]=(result.stats[a]||0)+1
   notes.push(speakers[v.i]+'授课，'+measures[a]+' +1'+(v.until===s.t+1?' · 访期结束':''))
 }
 r.visits=r.visits.filter(v=>v.until>s.t+1)
 result.note=notes.join(' · ')
 return result
}
function reason(s,id,forecast){
 if(!Number.isInteger(id)||id<0||id>4)return '无效方案'
 if(!active(s))return '本期已结束'
 if(id&&!offers(s).some(e=>e.id===id))return '暂无此机会'
 if(id===4&&s.t===19&&!s.free)return '任期即将结束'
 return forecast({...s,bid:id}).cash<0?'需更多经费':''
}
export function rivalsChoose(s,id,forecast){
 return id===s.bid||reason(s,id,forecast)?s:{...s,bid:id}
}
export function rivalsRestore(s,row,forecast){
 const bid=row.bid??0
 if(bid===0)return s
 if(reason(s,bid,forecast))throw Error('存档中的校际计划无效')
 return {...s,bid}
}

// The national table is always the official annual result. The other tables
// use settled academic decisions and the same annual points, never pending bids.
function board(s,tab){
 const year=Math.floor(s.t/2),rows=rankings(s.official,year,s)
 if(tab===1)return rows.map(r=>({...r,detail:r.self?'本校':r.news}))
 const k=tab-3,international=tab===2,a=s.acad
 const activityBonus=names.map(()=>0)
 // Limit the influence of recent spending to the last four semesters.
 for(let t=Math.max(s.rivalFrom??0,s.t-4);t<s.t;t++){
   for(const m of activity(s,t)){
     if(international?m.type===1:m.k===k)activityBonus[m.i]+=[1.15,1.3,.92][m.type]
   }
 }
 const table=rows.map(row=>{
   const i=names.indexOf(row.name)
   let pts,detail
   if(row.self){
     if(international){
       pts=.65*row.points+.25*s.stats[3]+.1*s.stats[0]
       detail='国际影响 '+s.stats[3]+' · 科研 '+s.stats[0]
     }else{
       const staff=a.staff.filter(j=>Math.floor(j/3)===k).length
       const wins=s.rivals?.wins[k]??0
       pts=row.points*.42+s.stats[k===0?1:0]*.23+s.stats[2]*.15+[14,11,6][k]+3*a.levels[k]+2*staff+1.5*a.won[k]+Math.min(5,wins)
       detail='学科 '+a.levels[k]+' 级 · 教授 '+staff+' 人 · 合作 '+wins+' 次'
     }
   }else{
     const bonus=activityBonus[i]??0
     pts=international?.92*row.points+(i*17%8)+bonus:.81*row.points+(discipline[i]===k?18:7)+(i*13+k*11)%6+bonus
     detail=(discipline[i]===k?'优势学科 · ':'')+'近期投入 +'+bonus.toFixed(1)
   }
   return {...row,points:points(pts),detail}
 })
 if(international)abroad.forEach((name,i)=>{
   const p=84-i*1.72+Math.min(13,year*(1.1+(i%5)*.13))+.84*Math.sin(i*11+year*2+(s.seed??0)%31)
   table.push({name,points:points(p),detail:'海外院校'})
 })
 return table.sort((a,b)=>b.points-a.points).map((r,i)=>({...r,rank:i+1}))
}

const style=`<style>
.rv{font-size:13px;--emerald:#165c50;line-height:1.55;isolation:isolate;font-variant-numeric:tabular-nums}
.rv-nav{display:grid;grid-template-columns:1.35fr .8fr .8fr 1fr 1fr 1.22fr;background:#e4eee6;padding:4px;border-radius:13px;gap:3px;position:sticky;top:0;z-index:2}
.rv-nav button{min-height:36px;white-space:nowrap;font-size:13px;font-weight:650;border-radius:10px}
.rv-nav button:hover{background:#fff9}
.rv-nav button[aria-pressed=true]{background:var(--emerald);color:white;box-shadow:0 2px 4px #18382e30}
.rv-lead{margin:10px 0;display:flex;align-items:center;justify-content:space-between;gap:9px;padding:14px 18px;background:radial-gradient(circle at 77% -100%,#447969,transparent 58%),linear-gradient(128deg,#103934,#1c5d54);color:#fff9e9;border-radius:15px;overflow:hidden;position:relative}
.rv-lead strong{display:block;color:#ffe2a1;font-size:22px}
.rv-lead>div:last-child{text-align:right}
.rv-lead small{color:#c7e2d7;display:block;font-size:12px}
.rv-offers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.rv-card{display:flex;flex-direction:column;align-items:stretch;gap:7px;padding:12px;border-radius:14px;border:1px solid #d8e0d3;background:#fffefa;--hue:#166d62}
.rv-card:nth-child(2){--hue:#416886}.rv-card:nth-child(3){--hue:#855f3a}
.rv-card.is-bid{box-shadow:inset 0 0 0 1px var(--hue);border-color:var(--hue)}
.rv-card .rv-name{display:flex;align-items:center;gap:7px;font-size:15px;color:var(--hue)}
.rv-letter{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;color:white;background:var(--hue);font:700 17px KaiTi,serif;flex:none}
.rv-card .rv-gain{padding:6px 8px;background:#eef5ed;color:var(--hue);font-weight:600;border-radius:8px;margin-top:auto;font-size:12px}
.rv-fee{display:flex;justify-content:space-between;align-items:center;gap:4px}
.rv-card button{color:white;background:var(--hue);border-radius:9px;min-height:38px;font-weight:650}
.rv-card button:disabled{color:#6e7b75;background:#efeee7;opacity:1}
.rv-card button:not(:disabled):hover{filter:brightness(1.13)}
.rv-renew{display:grid;grid-template-columns:1fr 140px;gap:5px 12px;background:#fff1cf;--hue:#986329;margin:0 0 10px}
.rv-renew .rv-name,.rv-renew .rv-copy,.rv-renew .rv-gain{grid-column:1}
.rv-renew .rv-gain{background:none;padding:0}.rv-renew .rv-fee{grid-column:2;grid-row:1}
.rv-renew button{grid-column:2;grid-row:2/span 2}
.rv-note{background:#edf4eb;color:#245747;border-radius:9px;padding:9px 11px;margin:11px 0}
.rv small.rv-help{display:block;color:#596f69;font-size:12px;margin:9px 0;line-height:1.65}
.rv-sub{display:flex;justify-content:space-between;align-items:center;gap:5px;font-size:14px;margin:13px 0 8px}
.rv-sub small{font-size:12px;color:#5b7468}
.rv-row{display:grid;align-items:center;grid-template-columns:32px minmax(0,1fr) minmax(0,.9fr) 54px;gap:9px;padding:8px;border-bottom:1px solid #e2e7dd}
.rv-order{color:#65716a;font-weight:650;text-align:center}
.rv-row:nth-child(-n+3) .rv-order{background:#fae8c4;border-radius:20px;color:#93631d}
.rv-row strong,.rv-card strong{color:#184e47;text-align:right}
.rv-row.rv-self{background:#daefdf;border-radius:10px;border-bottom:0}
.rv-row small{font-size:11px;display:block;color:#5e706b}
.rv-track{height:6px;background:#e4e9e2;border-radius:8px;overflow:hidden}
.rv-track i{display:block;height:100%;background:linear-gradient(90deg,#87b49c,#3d8474);border-radius:8px}
.rv-self .rv-track i{background:#db9134}
.rv-news{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px}
.rv-story{display:flex;gap:7px;align-items:center;border-bottom:1px solid #e5e6dd;padding:7px 0}
.rv-story small{color:#517368;margin-left:auto;font-size:12px}
.rv-story span{min-width:32px;text-align:center;background:#e5eee5;color:#22614e;border-radius:6px;font-size:11px;padding:2px 3px}
.rv-story:nth-child(3n+2) span{background:#e4edf4;color:#365d7d}
.rv-story:nth-child(3n) span{background:#f4e9d9;color:#86633f}
@media(max-width:700px){
 .rv-nav{grid-template-columns:repeat(3,1fr);gap:1px}.rv-nav button{font-size:12px;min-height:32px}
 .rv-lead{padding:10px 11px;font-size:12px}.rv-lead strong{font-size:17px}
 .rv-lead small{font-size:11px}.rv-offers,.rv-news{grid-template-columns:1fr}
 .rv-card{display:grid;grid-template-columns:1fr 92px;gap:5px 8px;padding:10px;font-size:12px}
 .rv-card .rv-name{font-size:14px}.rv-name,.rv-copy,.rv-gain{grid-column:1}
 .rv-card .rv-fee{grid-column:2;grid-row:1;justify-content:flex-end}.rv-fee small{display:none}
 .rv-card button{grid-column:2;grid-row:2/span 2;font-size:12px;align-self:center}
 .rv-card .rv-gain{padding:3px 5px}.rv-row{grid-template-columns:24px 1fr 45px 42px;gap:5px;font-size:12px;padding:7px 3px}
}
</style>`
const heading=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>'
const lead=(a,b)=>'<div class="rv-lead">'+a+b+'</div>'
function standings(s,tab){
 const list=board(s,tab),self=list.find(r=>r.self)
 const ahead=list[self.rank-2]
 const detail=tab===1?'每年春季结束后更新，与校长日志同步。':
   tab===2?'每学期更新。北师大国际得分由年度综合分 65%、国际影响 25% 和科研实力 10% 构成。':
   '每学期更新。综合分、师资和教学或科研实力构成基础分。提升本学科等级、引进教师、结题和校际合作均可加分。'
 const rows=list.map(r=>`<div class="rv-row ${r.self?'rv-self':''}"><div class="rv-order">${r.rank}</div><div><b>${r.name}</b><small>${r.detail}</small></div><div class="rv-track"><i style="width:${r.points}%"></i></div><strong>${r.points.toFixed(2)}</strong></div>`).join('')
 return lead(heading('北京师范大学 · '+tabs[tab],'第 '+self.rank+' 名'),heading(ahead?'距 '+ahead.name:'当前领先',''+(ahead?(ahead.points-self.points).toFixed(2): (self.points-list[1].points).toFixed(2))+' 分'))+
   '<small class="rv-help">'+detail+'</small><div>'+rows+'</div>'
}
function exchange(s,forecast){
 const r=s.rivals??empty(),items=offers(s),final=done(s)
 const f=final?null:forecast(s)
 const intro=lead(heading('访问学者 · 历次合作',r.visits.length+' 人 · '+r.ties+' 次'),heading(final?'任期结余':'预计期末结余',money(final?s.cash:f.cash)))
 const note=r.visits.map(v=>speakers[v.i]+' · '+fields[v.k]+'，剩 '+(v.until-s.t)+' 学期').join('　')
 if(final)return intro+'<div class="rv-note">本届任期已结束。可查看各榜单和校长日志。</div>'
 function card(item){
   const {id,title,detail,text,fee,k}=item,on=s.bid===id,target=on?0:id
   const why=reason(s,target,forecast)
   const label=why||(on?'撤销安排':s.bid?'替换计划':id===4?'同意续聘':['','发出邀请','参与研究','开设班级'][id])
   return `<div class="rv-card ${on?'is-bid':''} ${id===4?'rv-renew':''}">
   <b class="rv-name"><span class="rv-letter">${['教','心','智'][k]}</span>${title}</b>
   <div class="rv-copy">${text}</div><div class="rv-gain">${detail}</div>
   <div class="rv-fee"><small>本期支出</small><strong>${money(fee)}</strong></div>
   <button data-action="bid" data-id="${target}" aria-pressed="${on}" ${why?'disabled':''}>${label}</button></div>`
 }
 const news=activity(s,s.t).map(({i,k,type})=>`<div class="rv-story"><span>${['人才','科研','招生'][type]}</span><b>${names[i]}</b><small>${fields[k]} · ${activities[type]}</small></div>`).join('')
 return intro+(note?'<div class="rv-note">'+note+'</div>':'')+
  '<div class="rv-sub"><b>本期机会</b><small>任选一项，学期末生效</small></div>'+
  (items[3]?card(items[3]):'')+'<div class="rv-offers">'+items.slice(0,3).map(card).join('')+'</div>'+
  '<div aria-live="polite" class="rv-note">'+(s.bid?'已安排'+items.find(x=>x.id===s.bid).title+'，费用已计入财务处。':'访学名额独立于正式教授，交流期满可选择续聘一次。')+'</div>'+
  '<div class="rv-sub"><b>高校动向</b><small>近四学期的投入影响分榜</small></div><div class="rv-news">'+news+'</div>'
}
export function rivalsView(s,tab,forecast){
 if(!Number.isInteger(tab)||!tabs[tab])tab=0
 const nav=tabs.map((name,i)=>`<button data-action="rivaltab" data-id="${i}" aria-pressed="${tab===i}">${name}</button>`).join('')
 return style+'<section class="rv"><div class="rv-nav">'+nav+'</div><small class="rv-help">游戏模拟 · 仅校名取自现实，人物、动向、分数和排名均为虚构。</small>'+(tab?standings(s,tab):exchange(s,forecast))+'</section>'
}
