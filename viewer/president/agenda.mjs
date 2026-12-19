import {icon} from './art.mjs'
import {isMajor} from './events.mjs'
import {candidates} from './academics.mjs'

const tray=document.createElement('aside')
tray.id='agenda'
document.getElementById('game').append(tray)
let folded=null,lastPanel=''
try{folded=JSON.parse(localStorage.getItem('bnu.agenda.fold')||'null')}catch{}
export function foldAgenda(){
 const compact=matchMedia('(max-width:1020px),(max-height:610px)').matches||document.body.classList.contains('walking')
 folded=!(folded??compact)
 try{localStorage.setItem('bnu.agenda.fold',JSON.stringify(folded))}catch{}
 display()
}
function display(){
 tray.className=folded==null?'':folded?'fold':'unfold'
 const title=tray.firstElementChild
 if(title)title.setAttribute('aria-expanded',String(getComputedStyle(tray.lastElementChild).display!=='none'))
}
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
  ['sites',0,'校园建设',s.plan.length||s.plot?'已安排':'选址与升级',!!(s.plan.length||s.plot),-1]
 ]
 return tasks.map(([action,id,name,info,done,site],index)=>({action,id,name,info,done,site,index}))
}
const trigger=t=>'data-action="'+t.action+'" data-id="'+t.id+'"'
export function panel(tasks){
 tray.hidden=!tasks.length
 if(!tasks.length){tray.innerHTML='';lastPanel='';return}
 const done=tasks.filter(t=>t.done).length
 const content='<button class="agenda-title" data-action="agenda" aria-controls="agendaList">'+icon('calendar',15)+'校长待办 <strong>'+done+'/'+tasks.length+'</strong>'+icon('chev',12)+'</button><div id="agendaList">'+
 tasks.map(t=>'<button '+trigger(t)+' title="'+t.name+' · '+t.info+'" class="todo '+(t.done?'checked':'')+'"><i>'+(t.done?'✓':'')+'</i>'+t.name+'<small>'+t.info+'</small></button>').join('')+
 '<p>引才 / 学术<br>二选一</p></div>'
 if(lastPanel!==content){tray.innerHTML=content;lastPanel=content}
 display()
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
