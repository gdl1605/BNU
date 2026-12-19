import {schoolName,motto} from './university.mjs'
import {archive,oldCard,keepOld,kept} from './archive.mjs'
import {start,sites,weights,policies,dimensions,TERMS,term,score,rankings,signed,money,fmt,project,students,price,lock,choose,forecast,advance,toggle,restore} from './sim.mjs'
import {ending,journalView,bindJournal} from './legacy.mjs'
import {peopleChoose,peopleView} from './people.mjs'
import {plotName,plotCost,landChoose,openExpansion} from './expansion.mjs'
import {rivalsChoose,rivalsView} from './rivals.mjs'
import {controls,bindControls,prefs,pretty} from './options.mjs'
import {walkMenu} from './keyboard.mjs'
import {annualView,achievementsView} from './ceremony.mjs'
import {honour,receipt,headline} from './feedback.mjs'
import {soundDesk} from './audio.mjs'
import {eventFor,eventChoose,eventView,isMajor,sentiment} from './events.mjs'
import {openRewind,gate,canRewind} from './rewind.mjs'
import {checkpoint,pendingLesson} from './lesson-save.mjs'
import {guideTerm} from './induction.mjs'
import {playFarewell} from './farewell.mjs'
import {playIntro} from './handover.mjs'
import {titleScreen} from './title.mjs'
import {advice,briefing,comparePlans,target,explain} from './adviser.mjs'
import {panel,duties,pending,bubble} from './agenda.mjs'
import {missions,chooseView,switchRoute,routeStatus,routeEpilogue} from './missions.mjs'
import {documentNote,hall,newly} from './correspondence.mjs'
import {gather,reply} from './commons.mjs'
import {studentId,facultyVoice,studentVoice,copyBook,recentStudents} from './dialogue.mjs'
import {academicChoose,academicView,meetView,resident} from './academics.mjs'
import {setupMap} from './map.mjs'
import {icon as i,token,crest} from './art.mjs'
const $=id=>document.getElementById(id)
const modal=$('modal'),drawer=$('drawer')
const slotNames=['bnu.president.v1','bnu.president.v1.b','bnu.president.v1.c']
const modes=['轻松','标准','困难']
const keySlot='bnu.president.active'
let slot=0
try{slot=[0,1,2][Number(localStorage.getItem(keySlot))]??0}catch{}
let storeKey=slotNames[slot]
let s=start(),selected=-1,sound=false,labels=true,canSave=true,delay,flat=false
const title=titleScreen()
let home=true,hasSave=false,lesson=null,practice=null
let phase=0,climateKey='',seasonStarted=0,late=false
const foliage=['金秋','冬雪','春樱','盛夏'],sunlight=['日间','落日','夜景']
// The season belongs to this game and semester. Changing the light never advances it.
const seasonDuration=60000
const termKey=(index,game)=>'bnu.term.'+game.seed+'.'+game.t+(index?'.'+index:'')
function loadTerm(){
 const next=termKey(slot,s)
 if(next===climateKey)return
 climateKey=next;seasonStarted=Date.now();late=final()
 try{
   const stamp=Number(localStorage.getItem(next))
   if(stamp===-1)late=true
   else if(stamp>0)seasonStarted=stamp
   else localStorage.setItem(next,String(seasonStarted))
 }catch{}
 checkSeason(false)
}
function checkSeason(refresh=true){
 if(home||practice||$('handover')||!climateKey||late)return
 let already=false
 try{already=localStorage.getItem(climateKey)==='-1'}catch{}
 if(!already&&Date.now()-seasonStarted<seasonDuration)return
 late=true
 try{localStorage.setItem(climateKey,'-1')}catch{}
 if(refresh){
   const el=$('seasonName')
   if(el)el.textContent=foliage[scenery()]
   document.body.dataset.season=scenery()
   map.update(s,selected,scenery(),phase)
 }
}
const scenery=()=>final()?3:((s.t%2?2:0)+(late?1:0))
setInterval(checkSeason,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSeason()})
const final=()=>!s.free&&s.t>=TERMS
const available=()=>s.cash-price(s)
const bill=n=>Math.abs(n)>=10000&&n%100===0?(n/10000).toFixed(2)+' 亿':money(n)
const digit=n=>Number(n.toFixed(2))
const delta=n=>n?'<em class="'+(n<0?'red':'pos')+'">'+signed(n)+'</em>':''
const close='<button class="x" aria-label="关闭" data-action="close">'+i('close',21)+'</button>'
const year=()=>Math.floor((final()?19:s.t)/2)+1
const period=()=>final()?'任期结束':term(s.t)
const button=(a,label,icon,title,extra='')=>'<button type="button" data-action="'+a+'" class="'+extra+'" title="'+title+'" aria-label="'+title+'">'+i(icon,22)+label+'</button>'
const badge=(b,n=18)=>'<span class="badge '+b.color+'">'+i(b.icon,n)+'</span>'
const row=(a,b,c='')=>'<div class="row '+c+'"><span>'+a+'</span><strong>'+b+'</strong></div>'
const heading=(icon,title)=>'<h3>'+i(icon,18)+title+'</h3>'
const kpi=(a,b,c='')=>'<div class="kpi"><small>'+a+'</small><b>'+b+'</b>'+c+'</div>'
const cta=(a,text,icon='arrow',extra='')=>'<button class="btn '+extra+'" data-action="'+a+'">'+text+i(icon,19)+'</button>'
const hint=text=>'<p class="hint">'+text+'</p>'
const chips=stats=>Object.entries(stats).map(([k,v])=>'<span class="chip '+(v<0?'loss':'')+'">'+dimensions[k]+' '+signed(v)+'</span>').join('')
function toast(message){
 clearTimeout(delay)
 $('notice').textContent=message;$('notice').classList.add('show')
 delay=setTimeout(()=>$('notice').classList.remove('show'),2800)
}
try{
 const data=localStorage.getItem(storeKey)
 if(data){s=restore(JSON.parse(data));hasSave=true}
 sound=localStorage.getItem('bnu.audio')==='on'
}catch{canSave=false}
function save(){
 if(practice||s.free)return
 try{localStorage.setItem(storeKey,JSON.stringify(s));canSave=true}
 catch{canSave=false;toast('浏览器未允许存档，请勿刷新或关闭页面')}
}
const soundBoard=soundDesk()
soundBoard.mix(sound)
$('retry').onclick=()=>location.reload()
setTimeout(()=>{if(!$('loading').hidden){
 $('progress').textContent='校园资源加载较慢，可继续等待或重试'
 $('retry').hidden=false
}},12000)
const map=setupMap(select,staticMap=>{
 flat=staticMap;$('loading').hidden=true
 if(!canSave)toast('存档不可用，本局已从新任期开始')
 else if(flat)toast('使用备用地图，仍可经营。在设置中可重试三维地图。')
})
function hud(){
 if(!home&&!practice)loadTerm()
 canRewind(s)
 const f=forecast(s),count=s.plan.length
 const tasks=duties(s)
 panel(tasks,advice(s,f),slot+'-'+s.seed+'-'+s.t)
 const dot='<sup class="waiting" aria-label="待安排"></sup>'
 const metric=(name,val,ic,action)=>`<button class="metric" data-action="${action}" aria-label="${name} ${val}">${token(ic)}<span><small>${name}</small><b>${val}</b></span></button>`
 $('hud').innerHTML=`
 <button class="brand shell" data-action="guide" title="校长手册">${crest}<span><b>京师校长</b><small>${schoolName}</small></span></button>
 <div class="belt shell">
 ${metric('可用经费',bill(available()),'money','finance')}
 ${metric('在校学生',fmt(students(s)),'cap','stats')}
 ${metric('学生满意度',s.stats[5]+'%','smile','stats')}
 ${metric('模拟排名','第 '+s.rank+' 名','trophy','rank')}</div>
 <div class="tools">
 <div class="weather shell">
 <span class="season-read" title="学期开始 60 秒后自动换季，春入夏，秋入冬">${i('leaf',16)}<span id="seasonName" aria-live="polite">${foliage[scenery()]}</span></span>
 <button data-action="sky" title="切换日间、落日与夜景">${i(['sun','sunset','moon'][phase],17)}${sunlight[phase]}</button></div>
 ${button('photo','','camera','切换观景模式','round shell')}${button('sound','',sound?'sound':'mute',sound?'关闭音效':'开启音效','round shell')}${button('settings','','gear','游戏设置','round shell')}</div>
 <button class="quest" data-action="guide">
 <span class="mission">${i('flag',16)} ${final()?'任期目标':target(s).brief}${i('chev',16)}</span>
 <strong>${final()?(s.rank===1?'全国第一，功成身退':'任期届满，查看成绩'):'带领'+schoolName+'登顶'}</strong>
 <span class="track"><span style="width:${final()?100:(s.t%20)*5}%"></span></span>
 <span class="goal-foot"><span>${final()?'任期完成':'任期第 '+year()+' / 10 年'}</span><span>${s.t}/20 学期</span></span></button>
 <button class="walk-launch shell" data-action="walk" aria-label="校园漫步，进入第三人称">${i('walk',18)}校园漫步</button>
 <div class="controls">
  <button class="compass round shell" data-action="north" title="正北朝上" aria-label="正北朝上"><span id="north"><b>N</b><svg viewBox="0 0 26 32"><path fill="#dc5742" d="m13 0 9 17-9-4-9 4Z"/><path fill="#245650" d="m13 32 9-15-9 4-9-4Z"/></svg></span></button>
  <div class="stack shell">${button('plus','','plus','放大')}${button('minus','','minus','缩小')}</div>
  <div class="stack shell">${button('turn','','turn','旋转地图')}${button('flat','','flat','切换俯视')}${button('labels','','labels',labels?'隐藏地标':'显示地标',labels?'':'off')}${button('reset','','reset','回到全校视角')}</div>
 </div>
 <nav class="dock shell">
 ${button('sites','校园建设'+(count||s.plot?'<sup>'+(count+Number(!!s.plot))+'</sup>':''),'build','校园建设')}
 ${button('acad','学术发展'+(s.job?'<sup>✓</sup>':!final()?dot:''),'cap','学术发展')}
 ${button('people','师生'+(s.care?'<sup>✓</sup>':!final()?dot:''),'users','师生发展')}
 ${button('inbox',(!final()&&isMajor(s)?'重大校务':'校务来信')+(!final()&&!s.decision?'<sup>1</sup>':''),'flag','校务来信')}
 ${button('finance','财务处','wallet','财务处')}
 ${button('rank','模拟排名','trophy','模拟排名')}
 ${button('history','校长日志','history','校长日志')}</nav>
 <div class="turn shell"><button class="season" data-action="history">${token(((final()?19:s.t)%2)?'spring':'fall')}<span><b>${period()}</b><small>${final()?'十年任期已完成':'本学期建设　'+count+' / 2'}</small></span></button>
 <button data-action="${final()?'report':'next'}" class="next">${final()?'任期总结':'下一学期'}${i('next',21)}</button></div>
 ${!final()&&(count||s.plot)?'<button data-action="sites" class="queue">'+i('build',16)+s.plan.map(n=>sites[n].name).concat(s.plot?['新校区']:[]).join(' · ')+'　已预留 '+money(f.spent)+i('chev',14)+'</button>':''}
 ${!canSave?'<span class="no-save">未自动保存</span>':''}`
 $('markers').innerHTML=sites.map(b=>{
   const id=b.id,inPlan=s.plan.includes(id)
   return `<button data-action="select" data-id="${id}" class="pin ${b.color} ${inPlan?'pending':''} ${id===selected?'chosen':''}" title="${b.name} · Lv.${s.levels[id]}" aria-label="${b.name} 等级${s.levels[id]}"><span>${i(inPlan?'build':b.icon,17)}<b>${b.name}</b>${inPlan?'<em>筹建</em>':s.levels[id]>1?'<em>Lv.'+s.levels[id]+'</em>':''}</span><u></u>${bubble(tasks,id)}</button>`
 }).join('')
 document.body.classList.toggle('spring',!final()&&s.t%2===1)
 if(document.body.classList.contains('scenic'))$('hud').querySelector('[data-action=photo]')?.setAttribute('aria-label','退出观景模式')
 document.body.dataset.season=scenery()
 document.body.dataset.phase=phase
 map.update(s,selected,scenery(),phase)
}
function select(id){
 if(document.body.classList.contains('scenic'))return
 $('notice').classList.remove('show')
 if(modal.open)modal.close()
 if(id<0){hideDrawer();return}
 selected=id
 const b=sites[id],l=s.levels[id],planned=s.plan.includes(id),blocked=lock(s,id)
 const p=project(s,id),benefit=b.income+Math.round(b.students*.18)-b.upkeep
 const body=l===4||final()?'<div class="finish">'+i('trophy',26)+'<b>'+(l===4?'已达最高等级':'任期结束')+'</b></div>':
 `<div class="upgrade">
   <small>下一项建设　 Lv.${l} → Lv.${l+1}</small>
   <h2>${p.work}</h2>
   <div class="chips">${chips(b.stats)}${b.students?'<span class="chip">在校学生 +'+b.students+'</span>':''}</div>
   ${row('建设费用',money(p.amount))}
   ${row('每学期维护费',money(b.upkeep))}
   ${b.income?row('每学期新增收入',money(b.income)):''}
   ${b.students?row('学宿费及教学净增','约 '+money(Math.round(b.students*.18))):''}
   ${row('每学期净收益',signed(benefit)+' 万','sum')}
 </div>
  ${blocked||planned?'':comparePlans(forecast(s),forecast(toggle(s,id)))}
 ${planned?'<p class="chosen-info">'+i('check',18)+'已预留经费，学期末建成</p>':hint('本学期末生效，指标上限为 100。')}
 <button class="btn wide ${planned?'quiet':''}" data-action="toggle" data-id="${id}" ${blocked?'disabled':''}>${planned?i('undo')+'撤销建设计划':blocked||i('build')+'安排建设　'+money(p.amount)}</button>`
 if(map.walk?.mode){
   map.walk.release();selected=-1
   show(b.name+' · Lv.'+l,b.icon,body,cta('close','继续漫步','walk','quiet')+cta('sites','校园建设','build'))
   return
 }
 drawer.innerHTML=`<section><header class="building-head ${b.pic?'photo':''}" ${b.pic?'style="background-image:linear-gradient(0deg,#0d302fe6,transparent 98%),var(--shot-'+Number(b.pic)+',none)"':''}>
 ${close}<h2>${badge(b,20)}${b.name}<small>Lv.${l}</small></h2></header>
 <div class="inside">
 ${body}
 <button data-action="sites" class="text-btn">${i('school',16)}全部建筑 · ${s.plan.length}/2 项已安排${i('chev',15)}</button>
 </div></section>`
 drawer.hidden=false
 drawer.scrollTop=0
 document.body.classList.add('inspecting')
 hud();map.focus(id)
}
function hideDrawer(){
 if(selected<0)return
 selected=-1;drawer.hidden=true
 document.body.classList.remove('inspecting');hud()
}
function show(title,icon,html,foot='',wide=false){
 if(map.walk?.mode)map.walk.release()
 hideDrawer()
 modal.className=wide?'large':''
 modal.innerHTML=`<header><h2 id="mtitle">${i(icon,23)}${title}</h2>${close}</header><article>${html}</article>${foot?'<footer>'+foot+'</footer>':''}`
 const done=modal.querySelector('footer [data-action="close"]')
 if(done?.textContent.trim()==='完成')modal.querySelector('header .x')?.remove()
 if(!modal.open)modal.showModal()
 modal.querySelector('article').scrollTop=0
 walkMenu(modal,map.walk?.mode&&!document.body.classList.contains('guided'))
}
function list(){

 const cards=sites.map(b=>{
   const n=b.id,queued=s.plan.includes(n),l=s.levels[n],p=project(s,n)
   return `<button data-action="select" data-id="${n}" class="site ${queued?'picked':''}">
     ${badge(b,21)}<span><b>${b.name} <small>Lv.${l}</small></b><small>${l===4?'满级':final()?'任期结束':p.work}</small></span>
     <strong>${queued?'已安排':l<4&&!final()?money(p.amount):''}</strong>${i('chev',16)}</button>`
 }).join('')
 show('校园建设','build',`<div class="summary">${kpi('本学期已安排',s.plan.length+' / 2 项')}${kpi('可用经费',money(available()))}${kpi('建设预留',money(price(s)))}</div><button class="letter-line campus-link" data-action="expandCampus">${i('school',21)}新校区 · ${s.plot?plotName(s.plot)+' 筹建中':'自由选址'}<small>已建 ${s.land.length} / 9</small>${i('chev',18)}</button><div class="sites">${cards}</div>`,hint(final()?'任期届满，可查看各建筑等级。':'点击建筑查看效果或撤销计划。建设费用在本学期末扣除。')+cta(final()?'report':'next',final()?'查看总结':'学期结算'),true)
}
let acadPage=0
function academicPanel(tab=0,scroll=0){
 acadPage=tab
 show('学术发展','cap',academicView(s,tab,forecast,comparePlans),cta('close','完成','check'),true)
 modal.querySelector('article').scrollTop=scroll
}
function finance(scroll=0){

 const f=forecast(s)
 const entries=o=>Object.entries(o).map(([k,v])=>row(k,money(v))).join('')
 const ledger=final()?s.history.at(-1):f
 show('财务处','wallet',`
 <div class="summary">${kpi(final()?'期末结余':'期初资金',money(s.cash))}${kpi('建设支出',money(ledger.spent))}${kpi(final()?'最后一期净收支':'预计期末余额',final()?signed(ledger.change)+' 万':money(f.cash))}</div>
 ${final()?hint('任期已结束。可在校长日志回顾每一学期的收支。'):`
 <div class="accounts"><div>${heading('wallet','本期收入')}${entries(f.incoming)}${row('收入合计',money(f.income),'sum')}</div>
 <div>${heading('chart','本期支出')}${entries(f.outgoing)}${row('校园建设',money(f.spent))}${row('支出合计',money(f.expense+f.spent),'sum')}</div></div>
 ${heading('flag','本学期预算方针')}
 <div class="policy">${policies.map((p,k)=>`<button data-action="policy" data-id="${k}" aria-pressed="${k===s.policy}" class="${s.policy===k?'picked':''}" ${choose(s,k).policy===k?'':'disabled'}>
 <span><b>${p.name}</b><strong class="${p.money<0?'red':'pos'}">${signed(p.money)} 万</strong></span>
 <small>${p.desc}</small><div class="chips">${chips(p.stats)}</div></button>`).join('')}</div>
 ${hint('选择后自动保存，仅影响本学期。每提升一名，下学期常规拨款增加 120 万。')}`}`,
 final()?cta('history','校长日志'):row('本期净收支',signed(f.change)+' 万')+cta('close','完成','check'),true)
 modal.querySelector('article').scrollTop=scroll
}
function stats(){
 const f=forecast(s)
 show('办学指标','chart',`<div class="summary">${kpi('综合分',score(s.stats))}${kpi('在校学生',fmt(students(s)),delta(f.count-students(s)))}${kpi('满意度',s.stats[5]+'%',delta(f.stats[5]-s.stats[5]))}</div>
 ${row('校园口碑',sentiment(s)+' / 100','opinion')}
 ${heading('chart','七项排名指标')}
 <div class="statbars">${dimensions.map((name,j)=>`<div><label>${name}<small>权重 ${weights[j]}%</small></label><div><span style="width:${s.stats[j]}%"></span></div><strong>${s.stats[j]}${delta(f.stats[j]-s.stats[j])}</strong></div>`).join('')}</div>
 ${hint('综合分为各项指标的加权平均。彩色数字为本学期预计变化，春季学期末按综合分更新全国模拟榜。')}`,row('预计综合分',f.points.toFixed(2))+cta('rank','模拟排名'))
}
let peopleTab=0
function peoplePanel(tab=0,y=0){
 peopleTab=tab
 show('师生与校友','users',peopleView(s,tab,forecast,tab===1?recentStudents(s,slot):''),row('预计期末',money(final()?s.cash:forecast(s).cash))+cta('close','返回校园','check'),true)
 modal.querySelector('article').scrollTop=y
}
function competitors(tab=0,y=0){
 show('校际交流 · 模拟榜单','globe',rivalsView(s,tab,forecast),cta('rank','名次升降','chart','quiet')+cta('close','返回校园','check'),true)
 modal.querySelector('article').scrollTop=y
}
function league(){
 const years=Math.floor(s.t/2)
 const list=rankings(s.official,years,s)
 const last=rankings(s.history[years*2-3]?.points??score(start(0).stats),Math.max(0,years-1),s)
 const movement=r=>{
   const jump=last.find(x=>x.name===r.name).rank-r.rank
   return jump?'<em class="'+(jump>0?'pos':'red')+'">'+(jump>0?'↑':'↓')+Math.abs(jump)+'</em>':'—'
 }
 const diff=(list[0].points-s.official).toFixed(2)
 show('全国高校模拟榜','trophy',`<div class="scoreline">${token('trophy')}<div><small>${years?2026+years+' 年度榜单':'上任时榜单'} · ${schoolName}</small><h2>全国第 ${s.rank} 名</h2><p>${s.rank===1?'已登顶，保持到任期结束即可获胜':'距本期榜首还有 '+diff+' 分'}</p></div>
 <span><small>模拟综合分</small><b>${s.official.toFixed(2)}</b></span></div>
 <p class="score-note">${target(s).detail}</p>
 <div class="issues">${button('rivals','校际合作','users','校际合作')}${button('global','世界与学科榜','globe','世界与学科榜')}</div>
 <div class="ranks rivals"><div class="thead"><span>名次</span><span>高校动态</span><span>升降</span><span>综合分</span></div>
 ${list.map(r=>`<div class="${r.self?'own':''}" style="--jump:${Math.max(-3,Math.min(3,last.find(x=>x.name===r.name).rank-r.rank))}"><span><b>${r.rank}</b></span><span>${r.name}${r.self?'<em>本校</em>':'<small>'+r.news+'</small>'}</span><span>${movement(r)}</span><span>${r.points.toFixed(2)}</span></div>`).join('')}</div>`,
 hint('每年春季末更新。校名均为虚构，排名与动态仅供游戏模拟。')+cta('stats','评分详情'))
}
let nextLetter=false
modal.addEventListener('close',()=>{
 if(!nextLetter||modal.open||finishFilm)return
 nextLetter=false
 if(!final()&&isMajor(s)&&!s.decision)inbox()
})
function inbox(scroll=0){
 nextLetter=false
 if(final())return history()
 show(isMajor(s)?'重大校务 · 请批示':'校务来信','flag',eventView(s,forecast),row('预计结余',money(forecast(s).cash))+cta('close','返回校园','check'),true)
 modal.querySelector('article').scrollTop=scroll
}
const issueButtons=()=>'<div class="issues">'+button('annual','京师年报','press','查看最新年报')+button('medals','成就馆','medal','查看任期成就')+'</div>'
function annual(){
 show('京师年报','press',annualView(s),cta('history','校长日志','history','quiet')+cta('medals','成就馆','medal'),true)
}
function medals(){
 show('校长成就馆','medal',hall(s)+achievementsView(s),cta('history','校长日志','history','quiet')+cta('annual','京师年报','press'),true)
}
function routes(){
 const locked=final()||s.t%2===1||s.routeFrom>s.t
 show('办学方向','flag',final()?routeEpilogue(s):routeStatus(forecast(s).mission,true)+chooseView(s,forecast,locked),cta('history','校长日志','history','quiet')+cta('close','返回校园','check'),true)
}
function history(){
 show('校长日志','history',gate(s)+button('routes','办学方向 · '+missions[s.route][0],'flag','查看或调整办学方向','direction-link')+issueButtons()+journalView(s),cta('slots','游戏存档','save','quiet')+(s.t?cta('report',final()?'任期总结':'上期简报'):cta('guide','校长手册')),true)
 bindJournal(modal,s)
}
function next(){
 if(final())return report()
 const f=forecast(s)
 const projects=s.plan.map(n=>row(sites[n].name+' · '+project(s,n).work,money(project(s,n).amount))).join('')
 show('确认学期计划','calendar',`<div class="topline"><b>${period()}</b><em>${s.t%2?'本期更新模拟排名':'下学期末更新排名'}</em></div>
 ${documentNote(f.dispatch,true,!lesson)}${routeStatus(f.mission,true)}
 ${pending(duties(s))}
 ${heading('build','本期建设　'+s.plan.length+'/2')}
 ${projects||(s.plot?'':'<p class="warning">这学期还没有安排建设。可以保留经费，也可以返回校园选择建筑。</p>')}
 ${s.plot?row('新校区 · '+plotName(s.plot),money(plotCost(s))):''}
 ${row('预算方针',policies[s.policy].name)}
 ${f.academic?'<p class="campus-note">'+f.academic+'</p>':'<button class="text-btn" data-action="acad">进入学术发展安排本期计划 '+i('chev',15)+'</button>'}
 <button data-action="inbox" class="letter-line">${i('flag',17)}${f.decisionNote||eventFor(s).title+' · 按常规处理'}${i('chev',16)}</button>
 ${f.peopleNote?'<p class="campus-note">'+f.peopleNote+'</p>':''}
 ${f.bidNote?'<p class="campus-note">'+f.bidNote+'</p>':''}
 ${heading('wallet','经费结算')}
 ${row('期初经费',money(s.cash))}${row('运营收支',signed(f.income-f.expense)+' 万')}${row('建设投入',money(f.spent))}
 ${row('预计结余',money(f.cash),'sum')}${row('综合分',score(s.stats).toFixed(2)+' → '+f.points.toFixed(2))}
 ${hint('确认后本期计划立即生效，进度自动保存，无法撤销。')}`,
 cta('close','返回调整','undo','quiet')+cta('confirm',s.t===19?'结束任期':'确认结算','next','sun'))
}
let finishFilm=null
function handOn(first=false){
 if(!final()||finishFilm)return
 nextLetter=false;modal.close();hideDrawer()
 map.walk?.set(0)
 map.update(s,-1,scenery(),1)
 title.duck(31000)
 finishFilm=playFarewell(map,s,soundBoard,title,quiet=>{
   finishFilm=null
   map.update(s,-1,scenery(),phase);map.control('reset')
   if(quiet)return
   report()
   if(first)honour(modal,s,soundBoard,title)
 })
}
function settle(){
 const previous=s,seasonBefore=scenery()
 s=advance(s);save();hud()
 if(final())return handOn(true)
 const h=s.history.at(-1)
 const projects=h.plan.map(p=>sites[p.id].name+' · '+p.work)
 const festival=({5:'毕业典礼',6:'校运动会',7:'百年校庆回顾展'})[h.care]
 const [tier,lead]=headline(s)
 const special=tier==='gold'||tier==='rare'
 const isNews=special||festival||projects.length||h.academic
 const finish=()=>{
   nextLetter=!final()&&isMajor(s)
   report()
   honour(modal,s,soundBoard,title)
 }
 if(lesson||!isNews||flat||matchMedia('(prefers-reduced-motion: reduce)').matches){map.control('reset');finish();return}
 modal.close()
 title.duck(2500)
 const graduation=h.care===5
 const compare=h.plan.length&&!festival&&!special
 map.update(compare?{...s,levels:previous.levels}:s,-1,seasonBefore,phase)
 if(graduation)map.ceremony(true)
 const film=document.createElement('div')
 film.className='reveal film-'+tier
 film.innerHTML='<div class="headline"><small>'+i('press',19)+term(h.t)+'　京师快讯 · 模拟新闻</small><b>'+(graduation?'木铎毕业典礼 · 广场留影':special?lead:festival||projects.join('　/　')||h.academic)+'</b></div><button data-action="skip">跳过 '+i('next',16)+'</button>'
 document.body.classList.add('filming')
 $('hud').inert=true;$('game').append(film)
 map.highlight(({5:3,6:5,7:0})[h.care]??h.plan[0]?.id??(h.academic?.includes('结题')?2:3))
 film.querySelector('button').focus({preventScroll:true})
 let change
 if(compare){
   const site=h.plan[0].id,label=film.querySelector('.headline small')
   label.textContent='建成前 · '+sites[site].name+' Lv.'+previous.levels[site]
   change=setTimeout(()=>{
     map.update(s,-1,seasonBefore,phase)
     label.textContent='建成后 · '+sites[site].name+' Lv.'+s.levels[site]
   },1140)
 }
 const end=setTimeout(()=>finishFilm?.(),graduation?3350:compare?2800:1950)
 finishFilm=(quiet=false)=>{
   clearTimeout(change);clearTimeout(end);finishFilm=null
   if(graduation)map.ceremony(false)
   map.update(s,-1,scenery(),phase)
   film.remove();$('hud').inert=false;document.body.classList.remove('filming')
   map.control('reset')
   if(!quiet)finish()
 }
}
function report(){
 const h=s.history.at(-1)
 if(!h)return history()
 const done=final(),diff=h.oldRank-h.rank
 const top=done?(s.rank===1?'任期圆满，问鼎全国！':'十年任满 · 全国第 '+s.rank+' 名'):h.t%2?'模拟榜公布 · 全国第 '+h.rank+' 名':'秋季学期顺利结束'
 show(done?'任期总结':'学期简报',done?'trophy':'calendar',`
 <div class="ribbon">${done||h.t%2?token('trophy'):token('fall')}${diff?'<div class="ascend"><b>'+h.oldRank+'</b>'+i('arrow')+'<b>'+h.rank+'</b></div>':''}<small>${done?'2026 — 2036':term(h.t)}</small><h2>${top}</h2><p>${done?'上任时全国第 18 名，共完成 '+(s.land.length+s.levels.reduce((a,v)=>a+v-1,0))+' 项建设':h.t%2?(diff?'较上期'+(diff>0?'提升 ':'下降 ')+Math.abs(diff)+' 名':'较上期排名不变'):'春季学期末将更新模拟排名'}</p></div>
  ${done?button('farewell','回看交接典礼','history','回看交接典礼','farewell-replay'):''}
 <div class="summary">${kpi('学期综合分',h.points.toFixed(2),delta(digit(h.points-score(h.before))))}${kpi('在校学生',fmt(h.count))}${kpi('期末余额',money(h.cash))}</div>
 ${documentNote(h.dispatch,false,!done&&!lesson)}${done?routeEpilogue(s):h.mission?.qualifies?routeStatus(h.mission):''}${explain(s)}${newly(s)}${reply(h)}
 ${s.t===6?gate(s):''}
 ${h.t%2||done?issueButtons():''}
 ${heading('build',done?'最后一学期':'本期成果')}
 ${h.plan.map(p=>row(sites[p.id].name,p.work)).join('')||(h.plot?'':hint('本期没有新建项目。'))}
 <div class="chips">${chips(Object.fromEntries(h.stats.map((v,k)=>[k,v-h.before[k]]).filter(([,v])=>v)))}</div>
 ${h.academic?'<p class="campus-note">'+h.academic+'</p>':''}
 ${h.decisionNote?'<p class="campus-note">'+h.decisionNote+'</p>':''}
 ${h.peopleNote?'<p class="campus-note">'+h.peopleNote+'</p>':''}
 ${h.landNote?'<p class="campus-note">'+h.landNote+'</p>':''}
 ${h.bidNote?'<p class="campus-note">'+h.bidNote+'</p>':''}
 ${row('学期净收支',signed(h.change)+' 万','sum')}
 ${done?'<p class="endcard">'+ending(s)+'</p>':''}
 ${done&&s.rank>1?hint('未达成全国第一的任期目标。可以回看校长日志，或重新规划下一段十年。'):''}`,
 cta(done?'history':'stats',done?'校长日志':'办学指标','chart','quiet')+cta(done?'resetGame':'close',done?'再来一局':'进入'+term(s.t).replaceAll(' ','')))
}
function guide(){
 show('校长手册','book',`
 <div class="hero"><small>${schoolName} · 海淀校园</small><h2>十年任期，争取全国第一</h2></div>
 ${button('routes','办学方向 · '+missions[s.route][0],'flag','查看或调整办学方向','direction-link')}
 ${heading('school','01　安排建设')}${hint('点击地图上的建筑或「校园建设」，安排最多两项工程。经费会先预留，结算前可随时撤销。每栋楼最多升至 4 级。进入「校园建设 → 新校区」后，每学期还可以在九个地块中自选一处增建场馆。')}
 ${heading('cap','02　发展学术')}${hint('在学术发展中，每学期可引进一名教授、建设一个学科或申报一项课题。漫步时看师生头顶提示，按 '+pretty(prefs.keys.talk)+' 交谈。靠近建筑按 '+pretty(prefs.keys.visit)+' 查看建设方案。用方向键选择，Enter 确认，Esc 关闭。手机直接轻触提示。教授每期领取薪酬，课题下一学期结题。秋季还能另选招生计划。')}
 ${heading('wallet','03　决定预算')}${hint('在财务处选择本学期的预算方针。新项目在当期结算时就会产生收益和维护费。想积攒经费时，可以不建设直接结算。')}
 ${heading('trophy','04　迎接新榜')}${hint('秋季、春季各一回合。每年春季末，全国模拟榜按七项指标的加权总分排列，榜上还有 20 所虚构高校。每所学校会自主投入、取得突破或遭遇延期。从「师生」可组织校园庆典、支持教师和学生发展，邀请杰出校友返校。每学期还会收到一封校务来信，重大事件会在学期简报关闭后弹出，影响将延续到后续学期。选择处理方式能影响经费和排名指标。第 20 学期结束时排名第一即获胜。开新档时可选择经营难度和办学方向。完成第六学期后可在校长日志中进入独立的回溯模式，从 1902 年起办学，到 1919 年回顾十八年办学成果。五四运动单独设有史实纪念页。')}
 ${heading('flag','05　校务预警')}${hint('前两学期不触发新增惩罚。财务、宿舍、满意度和科研问题先提醒、再预警，连续三期未处理才扣分。结算前可以补救。教师留任按个人意愿判断，已有流失不会重复扣分。校长日志的成就馆可查看题名与近期函件。')}
 ${heading('flat','地图操作')}${hint('拖动地图平移，滚轮或双指缩放。右键拖动旋转，点击准星复位。点击上方的「校园漫步」进入第三人称。移动鼠标即可环视，按住 Alt 操作界面，松开继续环视。手机用左侧摇杆移动，滑动画面转头。在顶部切换视角，齿轮中可调整按键和灵敏度。点击顶部数字查看详情。学期开学 60 秒后，春季自动入夏，秋季自动入冬。同一学期不能倒退。右上角太阳按钮可自由切换日间、落日和夜景。相机按钮可隐藏界面，按 Esc 或再次点击退出。按 Esc 关闭面板。')}
 `,cta('sites','查看建设项目','build','quiet')+cta('close','返回校园'))
}
function settings(){
 map.walk?.release()
 const y=modal.open&&modal.querySelector('.optgroup')?modal.querySelector('article').scrollTop:0
 show('游戏设置','gear',`
 ${map.walk?.mode||home?'':gate(s)}
 ${controls(sound)}
 <div class="prefs">
 ${flat?button('retry','重新加载三维地图','reset','重试下载模型'):button('power',map.economy?'省电模式 · 已开启':'省电模式 · 已关闭','leaf','调整渲染精度和人群帧率')}
 ${button('labels',labels?'隐藏地标名称':'显示地标名称','labels','地标显示')}
 ${document.fullscreenEnabled?button('screen',document.fullscreenElement?'退出全屏':'全屏显示','expand','全屏切换'):''}
 ${map.walk?.mode?'':button('slots','游戏存档','save','游戏存档')}
 ${map.walk?.mode||home?'':button('guide','校长手册','book','校长手册')}
 ${map.walk?.mode?'':button('practice','重温交接与教学','book','重温交接与教学（独立练习）')}
 ${home?'':button('mainMenu','返回主菜单','school','返回主菜单')}
 ${map.walk?.mode||home?'':button('resetGame','重新开始任期','undo','重新开始任期','red')}
 </div>
 ${hint(canSave?'当前使用本机浏览器自动存档。请用同一浏览器和地址访问，清除站点数据会删除进度。':'当前浏览器不支持自动存档。')}
 <details><summary>关于游戏与模型来源</summary>
 <p>《京师校长》是非官方校园经营游戏。所有校名、角色、校务与榜单均为虚构。校园经过缩尺和重新布局。</p>
 <p>前主楼、京师学堂、科技楼和部分配图基于 Xiang-Sanshan 的<a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0">《风过木铎》v2.0.0</a> 与校园共建项目，已简化、重排、重新着色。原作可授权部分及对应改编模型遵循 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>。其他权利见原作许可。引擎 Three.js。</p></details>`)
 bindControls(modal,()=>{
   title.volume();soundBoard.mix(sound)
   map.walk?.refreshTips()
 })
 for(const b of modal.querySelectorAll('[data-listen]')){
   b.disabled=!sound
   b.onclick=()=>{title.duck(1250);soundBoard.cue(b.dataset.listen)}
 }
 for(const input of modal.querySelectorAll('[data-pref]')){
   const tone={volume:'ok',events:'bell',ui:'stamp'}[input.dataset.pref]
   if(tone)input.onchange=()=>soundBoard.cue(tone)
 }
 modal.querySelector('article').scrollTop=y
}
let freshSlot=0,freshLevel=1,freshRoute=0
function saved(i){
 try{
   const text=localStorage.getItem(slotNames[i])
   return text?restore(JSON.parse(text)):null
 }catch{return false}
}
function slotMenu(){
 const cards=slotNames.map((_,i)=>{
   const game=i===slot&&!home?s:saved(i)
   return '<div class="savecard '+(i===slot&&game?'current':'')+'"><div><strong>档案 '+(i+1)+(i===slot&&game?(home?' · 上次游玩':' · 当前'):'')+'</strong><small>'+
       (game?modes[game.difficulty]+' · '+(game.free?'历史档案 · 只读':'十年任期')+' · 第 '+game.rank+' 名':game===false?'读取失败，原记录已保留':'空存档')+'</small>'+
       (game?'<span>'+game.t+' 学期 · '+money(game.cash)+'</span>':'')+'</div><div>'+
       (game&&(home||i!==slot)?'<button class="btn quiet" data-action="loadslot" data-id="'+i+'">'+(game.free?'回顾':'继续')+'</button>':'')+
       (!home&&!game&&game!==false?'<button class="btn quiet" data-action="clone" data-id="'+i+'">另存</button>':'')+
       '<button class="btn" data-action="newslot" data-id="'+i+'">新开局</button></div></div>'
 }).join('')
 show('游戏存档','save',hint(home?'选择档案继续，或在空位开启新游戏。':'每个档案独立自动保存。另存可复制当前进度，用于尝试另一条发展路线。')+cards+slotNames.map((_,i)=>oldCard(i)).join('')+hint('只保存在此浏览器与站点。清除站点数据会移除存档。'),cta('close',home?'返回主菜单':'返回校园','check'))
}
function drawTitle(){
 title.show({hasGame:hasSave,archived:!!s.free,info:'档案 '+(slot+1)+' · '+(s.t?'已过 '+s.t+' 学期':'就任之初'),rewind:canRewind(s),sound,volume:prefs.volume})
}
function mainMenu(){
 if(modal.open)modal.close()
 map.walk?.set(0);hideDrawer()
 home=true;map.menu(true);drawTitle()
}
function about(){
 show('关于游戏','book','<div class="hero"><small>'+motto+'</small><h2>京师校长</h2></div><p>用十年时间带领学校争取全国第一。第六学期结束后，你也可以回到 1902 年，书写一段独立的十八年校史。</p><p>本游戏为非官方创作。京师大学和其他院校、人物、校务及排名均为虚构。回溯中的史实纪念页另附资料来源。游戏在当前浏览器本地保存进度。</p><p>校园素材来自校园共建项目和 Xiang-Sanshan 的<a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0">《风过木铎》</a>，经过简化、重排及重新着色。授权部分及改编模型遵循 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。</p>',cta('close','返回主菜单','undo'))
}
function remember(scene,unit,part){
 if(!practice)checkpoint(slot,s,scene,unit,part)
}
function enterGame(fresh){
 home=false;hasSave=true;title.hide();map.menu(false)
 modal.close()
 const savedStep=fresh?null:pendingLesson(slot,s)
 if(fresh||savedStep?.scene==='intro')return opening(savedStep?.unit||0)
 hud();map.control('reset')
 if(savedStep?.scene==='bye')return endLesson('complete')
 if(savedStep)return beginLesson(savedStep)
 map.flyover()
}
function rehearse(){
 if(practice||lesson||map.walk?.mode)return
 practice={s,home,hasSave,phase,climateKey,seasonStarted,late,canSave,nextLetter}
 modal.close();title.hide();map.menu(false)
 home=false;s=start(1902);late=false;nextLetter=false
 opening()
}
function endLesson(outcome){
 lesson=null
 const letter=nextLetter
 nextLetter=false
 if(map.walk?.mode)map.walk.set(0)
 if(modal.open)modal.close()
 hideDrawer()
 if(outcome==='stop')return
 if(outcome==='restart'){
   s=start(s.seed,0,s.difficulty,false,s.route)
   if(!practice){
     try{localStorage.removeItem(termKey(slot,s))}catch{}
     save()
   }
   map.control('reset')
   return opening()
 }
 function back(){
   remember(null)
   if(practice){
     const restoreMenu=practice.home
     ;({s,home,hasSave,phase,climateKey,seasonStarted,late,canSave,nextLetter}=practice)
     practice=null
     if(restoreMenu){mainMenu();return}
     hud();map.control('reset');toast('练习结束，已回到原来的校园。')
     return
   }
   hud();map.control('reset')
   if((letter||s.t===1)&&!final()&&isMajor(s)&&!s.decision)inbox()
 }
 playIntro(map,back,{first:3,last:3,progress:()=>remember('bye')})
}
// Reconstruct an open panel without re-applying the player's choice.
function reopen({unit,part}){
 if(modal.open)modal.close()
 hideDrawer()
 if(unit===0&&part)league()
 if(unit===1&&part)finance()
 if(unit===2&&part)select(1)
 if(unit===3&&part)academicPanel(part===3?1:0)
 if(unit===4&&part)peoplePanel(part>=2?1:0)
 if(unit===5&&part)inbox()
 if(unit===6&&part&&map.walk){
   map.walk.set(part===1?3:1)
   if(part===3)meet(0)
   if(part===5)select(9)
 }
 if(unit===7&&part===1)next()
 if(unit===7&&part===2)report()
}
function beginLesson(resume){
 lesson=guideTerm({map,state:()=>s,demo:!!practice,resume,remember,reopen,onExit:endLesson})
}
function opening(first=0){
 phase=0;climateKey='';late=false
 map.update(s,-1,0,0)
 playIntro(map,()=>{
   hud();map.control('reset');map.flyover()
   beginLesson()
 },{first,last:2,progress:i=>remember('intro',i)})
}
function activate(i,game,saveNew,fresh=false){
 if(!game||i<0||i>2)return
 if(game.free)return archive(i,game,show,modal,cta)
 try{
   if(saveNew){
     if(fresh)checkpoint(i,game,'intro')
     if(game===s)localStorage.setItem(termKey(i,game),String(late?-1:seasonStarted))
     keepOld(i,localStorage.getItem(slotNames[i]))
     localStorage.setItem(slotNames[i],JSON.stringify(game))
   }
   localStorage.setItem(keySlot,String(i))
 }catch{if(!fresh||canSave){show('未能保存','save',hint('请检查浏览器的可用空间。'),cta('close','返回'));return}}
 if(saveNew&&game===s&&i!==slot)copyBook(s,slot,i)
 nextLetter=false;slot=i;storeKey=slotNames[i];s=game;canSave=true
 enterGame(fresh);if(!fresh)toast('档案 '+(i+1)+' · '+modes[s.difficulty]+' · 十年任期')
}
function configure(){
 const option=(action,k,title,body,yes)=>'<button data-action="'+action+'" data-id="'+k+'" aria-pressed="'+yes+'"><b>'+title+'</b><small>'+body+'</small></button>'
 const previous=saved(freshSlot),taken=previous!==null
 show('新开局 · 档案 '+(freshSlot+1),'school',
 '<div class="mandate"><div><small>2026 秋　—　2036 春</small><b>十年任期</b><span>20 个学期，带领'+schoolName+'登顶</span></div>'+crest+'</div>'+
 heading('chart','经营难度')+'<div class="mode-row levels">'+modes.map((v,j)=>option('difficulty',j,v,['2.8 亿起步，每学期补贴 1,000 万','2 亿起步，常规拨款','1.5 亿起步，每学期额外支出 900 万'][j],j===freshLevel)).join('')+'</div>'+
 heading('flag','办学方向')+
 '<div class="initial-route">'+missions.map(([name],k)=>'<button data-action="freshRoute" data-id="'+k+'" aria-pressed="'+(freshRoute===k)+'">'+name+'</button>').join('')+'</div>'+
 '<p id="route-description">'+missions[freshRoute][2]+'。达标当期获专项 '+missions[freshRoute][3]+' 万。每年秋季可调整。</p>'+
 (previous?.free?hint('原有记录将保留在「旧档回顾」，可以随时查阅。'):taken?'<p class="warning">档案 '+(freshSlot+1)+' 已有进度。确认覆盖后，原记录将无法恢复。</p>':hint('不影响其他存档，保留现有键位、声音和灵敏度。')),
 cta('slots','取消','undo','quiet')+cta('createSlot',previous?.free?'保留旧档并开局':taken?'确认覆盖并开局':'开始经营','next',taken?'danger':'sun'))
}
function resetGame(){
 show('重新开始任期','undo','<p>这会清除当前档案的全部进度和校长日志，重新从 2026 年秋季开始。此操作无法撤销。</p>',cta('close','取消','close','quiet')+cta('restart','确认重开','undo','danger'))
}
let conversation=null
function meet(id,panel=false,returning=false){
 const m=meetView(s,id,forecast)
 if(!m)return
 const {p,state,why}=m
 // The handover rehearsal must not write to the player's contact book.
 const tutorial=document.body.classList.contains('guided')
 const voice=facultyVoice(s,slot,p,state,tutorial?{count:1,previous:s.t,ask(){}}:returning?conversation?.record:null)
 conversation={...voice,panel}
 const after=forecast({...s,job:id+1})
 const action=state?'已签约 · 期末到岗':why||(s.job?'替换计划并任用':'签约任用')
 show(panel?'人才面谈':'校园相遇','users',voice.html+row('安家费',money(p.fee))+row('每学期薪酬',money(p.salary))+row('科研评审实力','+'+p.power)+
 '<div class="chips">'+chips(p.gain)+'</div>'+row('预计本期结余',money(after.cash),'sum')+
 (!state&&!why?comparePlans(forecast(s),after,!!s.job):'')+
 (s.job&&!state?'<p class="warning">签约会替换本学期已有的引才、学科或课题计划。</p>':hint('每学期一个学术名额。签约后在学期末正式到岗，可在学术发展里调整。')),
 (panel?cta('acad','返回引才','undo','quiet'):cta('close','继续漫步','walk','quiet'))+'<button class="btn sun" data-action="appoint" data-id="'+id+'" '+(why||state?'disabled':'')+'>'+action+'</button>')
}
function staffTalk(id,panel){
 const p=resident(s,id)
 if(!p)return
 const person=s.people.staff.find(x=>x.id===id)
 conversation=facultyVoice(s,slot,p)
 show('故园重逢','cap',conversation.html+
   row('累计任教',(person?.years||1)+' 学期')+row('合作论文',(person?.papers||0)+' 篇')+
   (person?row('忠诚度',person.loyalty+' / 100'):''),
   panel?cta('people','返回师资团队','undo','quiet')+cta('close','完成','check'):
   cta('close','继续漫步','walk','quiet')+cta('people','教师发展','users'))
}
function studentTalk(id,g=null,member=0,panel=false){
 if(g)id=studentId(g.roster,member)
 const voice=studentVoice(s,slot,id,scenery(),phase,g,member)
 if(!voice)return
 conversation={...voice,g,member}
 show(panel?'同学近况':g?.title||'校园偶遇','users',voice.html+
   hint('学生满意度 '+s.stats[5]+'%　·　'+foliage[scenery()]+' '+sunlight[phase]),
   panel?cta('recentStudents','返回学生发展','undo','quiet')+cta('close','完成','check'):
   cta('close','继续漫步','walk','quiet')+cta('recentStudents','学生发展','users'))
}
function launchRewind(){
 if(!canRewind(s)||$('founding')||map.walk?.mode)return
 const pendingLetter=nextLetter
 nextLetter=false
 modal.close()
 document.body.classList.add('in-rewind')
 const game=$('game')
 game.inert=true
 map.pause(true)
 openRewind(()=>{
   document.body.classList.remove('in-rewind')
   game.inert=false;map.pause(false);title.sync()
   hud()
   if(pendingLetter&&!final()&&isMajor(s))inbox()
 })
 title.sync()
}
function response(action,old){
 if(old===s||['decision','job','policy','care','intake','bid'].every(k=>old[k]===s[k]))return
 const hire=s.job!==old.job&&s.job>0&&s.job<=9
 const move=s.job>=13&&action==='acadjob'
 const who=hire?forecast(s).academic.match(/聘任([^·]+?)教授/)?.[1]:''
 const caption=hire?(who||'新')+'教授 · 已签约':move?'课题申报已安排':{
   decision:s.decision?'批复已记录':'已撤回批复',care:s.care?'师生事务已安排':'已撤销安排',
   acadjob:s.job?'学科建设已安排':'已撤销学术计划',acadintake:'招生计划已更新',
   policy:policies[s.policy].name+' · 已生效',bid:s.bid?'校际合作已安排':'已撤回合作计划'
 }[action]
 const diff=forecast(s).cash-forecast(old).cash
 soundBoard.cue(hire?'sign':move?'build':'stamp')
 receipt(caption,(hire?'期末到岗 · ':'')+(diff?(diff>0?'预计多结余 ':'预计少结余 ')+money(Math.abs(diff)):'预计结余不变'),move?'rare':hire?'good':'base',hire?'cap':move?'book':'check')
}
function handle(action,id){
 if(finishFilm){if(action==='skip')finishFilm();return}
 const listed=modal.open
 if(!['sound','confirm','toggle','decision','appoint','care','bid','acadjob','acadintake','policy'].includes(action))soundBoard.cue('tap')
 const before=s
 switch(action){
 case 'rewind':launchRewind();break
 case 'resume':if(hasSave)activate(slot,saved(slot)||s,false);break
 case 'mainMenu':mainMenu();break
 case 'practice':rehearse();break
 case 'newGame':{
   const open=slotNames.findIndex((_,i)=>saved(i)===null)
   if(open<0){slotMenu();break}
   freshSlot=Math.max(0,open);freshLevel=1;freshRoute=0;configure();break
 }
 case 'loadGames':slotMenu();break
 case 'about':about();break
 case 'facultyVisit':case 'meet':meet(id,action==='facultyVisit');break
 case 'facultyNews':case 'colleague':staffTalk(id,action==='facultyNews');break
 case 'ask':conversation?.ask(modal.querySelector('.voice'),id);break
 case 'passerby':case 'callStudent':studentTalk(id,null,0,action==='callStudent');break
 case 'campusTalk':{
   const g=gather(s,scenery(),phase)[id]
   if(g)studentTalk(null,g)
   break
 }
 case 'nextStudent':{
   const g=conversation?.g
   if(g)studentTalk(null,g,(conversation.member+1)%g.count)
   break
 }
 case 'recentStudents':{
   peoplePanel(1)
   const contacts=modal.querySelector('.contacts')
   if(contacts)contacts.open=true
   break
 }
 case 'appoint':{
   const next=academicChoose(s,'acadjob',id+1,forecast)
   if(next!==s){s=next;save();hud();meet(id,conversation?.panel,true);response(action,before)}
   break
 }
 case 'select': select(id);break
 case 'close': if(listed)modal.close();else hideDrawer();break
 case 'toggle':{
   const remove=s.plan.includes(id)
   const changed=toggle(s,id)
   if(s===changed){soundBoard.cue('warn');receipt('暂时无法建设',lock(s,id),'risk','flag');return}
   s=changed;save();if(listed)modal.close();hideDrawer();hud();if(!map.walk?.mode)map.control('reset')
   soundBoard.cue(remove?'tap':'stamp')
   receipt(sites[id].name+(remove?' · 撤销建设':' · 建设获批'),(remove?'释放':'预留')+money(project(before,id).amount)+(remove?'':' · 学期末完工'),remove?'base':'good','build')
   break
 }
 case 'photo':document.body.classList.toggle('scenic');break
 case 'sky':phase=(phase+1)%3;hud();break
 case 'walk':hideDrawer();map.control('walk');break
 case 'expandCampus':
   openExpansion(modal,s,forecast,plot=>{
     s=landChoose(s,plot,forecast);save();hud();toast(s.plot?'新校区 · '+plotName(s.plot)+' 已列入计划':'已撤销新校区建设')
   });break
 case 'sites':list();break
 case 'guide':guide();break
 case 'advice':
   if(!final())show('办学建议','book',briefing(s,forecast(s)),cta('rank','模拟排名','trophy','quiet')+cta('close','返回校园','check'))
   break
 case 'inbox':inbox();break
 case 'decision':{
   const y=modal.querySelector('article').scrollTop
   s=eventChoose(s,id,forecast);save();hud();inbox(y);response(action,before);break
 }
 case 'acad':academicPanel();break
 case 'acadtab':academicPanel(id);break
 case 'acadjob':case 'acadintake':{
   const y=modal.querySelector('article').scrollTop
   s=academicChoose(s,action,id,forecast);save();hud();academicPanel(acadPage,y);response(action,before);break
 }
 case 'finance':finance();break
 case 'stats':stats();break
 case 'annual':annual();break
 case 'medals':medals();break
 case 'history':history();break
 case 'people':peoplePanel();break
 case 'peopletab':peoplePanel(id);break
 case 'care':{
   const y=modal.querySelector('article').scrollTop
   s=peopleChoose(s,id,forecast);save();hud();peoplePanel(peopleTab,y);response(action,before);break
 }
 case 'rivals':competitors();break
 case 'global':competitors(2);break
 case 'rivaltab':competitors(id);break
 case 'bid':{
   const y=modal.querySelector('article').scrollTop
   s=rivalsChoose(s,id,forecast);save();hud();competitors(0,y);response(action,before);break
 }
 case 'rank':league();break
 case 'settings':settings();break
 case 'next':next();break
 case 'report':report();break
 case 'farewell':handOn();break
 case 'policy':
   s=choose(s,id);save();hud();finance(modal.querySelector('article').scrollTop);response(action,before);break
 case 'confirm':
   if(!listed||final())return
   settle();break
 case 'slots':slotMenu();break
 case 'loadslot':activate(id,saved(id),false);break
 case 'clone':if(saved(id)===null)activate(id,s,true);else slotMenu();break
 case 'newslot':freshSlot=id;freshLevel=1;freshRoute=0;configure();break
 case 'freshRoute':{
   const scroll=modal.querySelector('article').scrollTop
   freshRoute=id;configure();modal.querySelector('article').scrollTop=scroll;break
 }
 case 'routes':routes();break
 case 'chooseRoute':{
   const next=switchRoute(s,id,forecast)
   if(next!==s){s=next;save();hud();routes();receipt('年度方向 · '+missions[id][0],'春季将沿用这一选择','base','check')}
   break
 }
 case 'archive':archive(id,kept(id),show,modal,cta);break
 case 'difficulty':freshLevel=id;configure();break
 case 'createSlot':activate(freshSlot,start(undefined,0,freshLevel,false,freshRoute),true,true);break
 case 'resetGame':resetGame();break
 case 'restart':
   nextLetter=false;s=start(undefined,0,s.difficulty,false,s.route);save();modal.close();opening();break
 case 'sound':
   sound=!sound;try{localStorage.setItem('bnu.audio',sound?'on':'off')}catch{}
   soundBoard.mix(sound);soundBoard.cue('ok');title.audio(sound,prefs.volume);hud();if(listed)settings();else toast(sound?'已开启音效':'已关闭音效');break
 case 'power':map.control('power');settings();break
 case 'retry':location.reload();break
 case 'screen':
   (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(settings).catch(()=>toast('浏览器暂不支持全屏'));break
 case 'labels':
   labels=map.control(action);hud();if(listed)settings();break
 default:map.control(action)
 }
}
document.addEventListener('click',e=>{
 const task=e.target.closest('[data-task]')
 if(task){handle(task.dataset.task,Number(task.dataset.target));return}
 const b=e.target.closest('button[data-action]')
 if(b&&!b.disabled)handle(b.dataset.action,Number(b.dataset.id))
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
})
document.addEventListener('keydown',e=>{
 if(home||lesson||$('founding')||$('handover'))return
 if(finishFilm){if(e.key==='Escape')finishFilm();return}
 if(document.body.classList.contains('scenic')){if(e.key==='Escape')document.body.classList.remove('scenic');return}
 if(modal.open||map.walk?.mode)return
 if(e.key==='Escape')hideDrawer()
 else if(['=','+','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey)map.control(e.key==='0'?'reset':e.key==='-'?'minus':'plus')
})
window.addEventListener('storage',e=>{
 if(e.key!==storeKey||!e.newValue)return
 try{if(JSON.parse(e.newValue)?.free===true){location.reload();return}}catch{return}
 if(practice){try{practice.s=restore(JSON.parse(e.newValue));practice.hasSave=true}catch{}return}
 if(lesson||$('handover')||!home&&pendingLesson(slot,saved(slot)||s)){location.reload();return}
 try{s=restore(JSON.parse(e.newValue));hasSave=true;if(home)drawTitle();finishFilm?.(true);if($('handover'))return;if(modal.open)modal.close();hideDrawer();hud();toast('已同步其他窗口的进度')}catch{}
})
hud()

if(!hasSave){
 const existing=slotNames.map((_,i)=>saved(i)).findIndex(Boolean)
 if(existing>=0){slot=existing;storeKey=slotNames[slot];s=saved(slot);hasSave=true;hud()}
}
drawTitle()
