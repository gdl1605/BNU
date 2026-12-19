import {icon} from './art.mjs'
import {isMajor} from './events.mjs'
import {candidates} from './academics.mjs'

const tray=document.createElement('aside')
tray.id='agenda'
document.getElementById('game').append(tray)
tray.setAttribute('aria-label','校长待办')
const marks=['person','flask','users','press','build']
let lastPanel='',period='',completed=0
export function duties(s){
 if(s.t>=20&&!s.free)return []
 const n=candidates(s).filter(p=>p&&!p.full).length
 const staffed=s.job>0&&s.job<=9
 const enrolled=s.acad.staff.length
 const tasks=[
  ['acadtab',0,'人才引进',staffed?'已签约':s.job?'已选学术':n?n+' 位候选':'团队已满',!!s.job||!n,3],
  ['acadtab',enrolled?2:1,'学术发展',staffed?'已选引才':s.job?(s.job<13?'学科建设':'课题申报'):enrolled?'查看课题':'建设学科',!!s.job,2],
  ['people',0,'师生事务',s.care?'已安排':s.stats[5]<70?'关注满意度':'关怀与活动',!!s.care,6],
  ['inbox',0,isMajor(s)?'重大来信':'校务来信',s.decision?'已批复':isMajor(s)?'影响后续':'待批复',!!s.decision,0],
  ['sites',0,'校园建设',s.plan.length||s.plot?'已排 '+(s.plan.length+Number(!!s.plot))+' 项':'选址与升级',!!(s.plan.length||s.plot),-1]
 ]
 return tasks.map(([action,id,name,info,done,site],index)=>({action,id,name,info,done,site,index}))
}
const trigger=t=>'data-action="'+t.action+'" data-id="'+t.id+'"'
export function panel(tasks,pick,term){
 tray.hidden=!tasks.length
 if(!tasks.length){tray.innerHTML='';lastPanel=period='';completed=0;return}
 const done=tasks.filter(t=>t.done).length
 const mask=tasks.reduce((m,t)=>m|(t.done?1<<t.index:0),0)
 const label=pick?.label||'核对学期计划'
 const rows=tasks.map(t=>{
   const kind=t.done?'checked':pick?.index===t.index?'recommended':''
   const state=t.done?'已处理':kind?'建议先办':'可办理'
   const title=t.name+' · '+t.info+(t.index<2?'（引才和学术共用一个名额）':'')
   return '<button '+trigger(t)+' title="'+title+'" class="todo '+kind+'" aria-label="'+state+'，'+title+'">'+
     '<i>'+icon(t.done?'check':marks[t.index],14)+'</i>'+t.name+'<small>'+t.info+'</small></button>'
 }).join('')
 const content='<div class="agenda-title">'+icon('calendar',15)+'校长待办 <strong aria-live="polite">'+done+' / '+tasks.length+'</strong></div>'+
   '<div class="agenda-meter" aria-hidden="true"><div style="width:'+done*100/tasks.length+'%"></div></div>'+
   '<div id="agendaList">'+rows+'</div><button class="tip-link" data-action="advice" title="'+label+'"><b>本期建议</b><span>'+label+'</span>'+icon('chev',12)+'</button>'
 if(lastPanel!==content){
   tray.innerHTML=content;lastPanel=content
   if(term===period&&(mask&~completed)){
     const buttons=tray.querySelectorAll('.todo')
     tasks.forEach(t=>{if(t.done&&!(completed&(1<<t.index)))buttons[t.index].classList.add('just-done')})
   }
 }
 completed=mask;period=term
}
export function pending(tasks){
 const items=tasks.filter(t=>!t.done)
 if(!items.length)return '<p class="campus-note">本期校务均已安排。</p>'
 return '<section class="checklist"><b>还有可选事务</b><div>'+items.map(t=>'<button '+trigger(t)+'>'+t.name+icon('chev',12)+'</button>').join('')+'</div><small>引才和学术共用一个名额。可直接结算，未批复来信按默认方案处理。</small></section>'
}
export function bubble(tasks,id){
 const t=tasks.find(t=>!t.done&&t.site===id)
 if(!t)return ''
 return '<small class="pin-task" title="办理'+t.name+'" data-task="'+t.action+'" data-target="'+t.id+'">'+['引才','学术','师生','来信'][t.index]+'</small>'
}
