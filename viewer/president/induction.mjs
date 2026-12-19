import {spotlight} from './spotlight.mjs'
import {confirmRestart} from './lesson-save.mjs'
import {icon} from './art.mjs'
import {prefs,pretty} from './options.mjs'

const principal=`<svg aria-hidden="true" class="old-prof" viewBox="0 0 60 60">
<circle cx="30" cy="30" r="29" fill="#f5d494"/><path fill="#1c5f53" d="M8 56Q11 41 30 41T52 56Q30 65 8 56"/>
<path fill="#f7f4de" d="M21 43h18l-9 16z"/><path fill="#ac402b" d="M27 46h6l-1 4 2 5-4 5-4-5 2-5z"/>
<rect x="8" y="21" width="44" height="14" rx="7" fill="#dfa26d"/><rect x="12" y="8" width="36" height="37" rx="15" fill="#ffc890"/>
<path fill="#fffbe7" d="M11 26C2 6 26 0 37 6Q55 8 48 26L41 14Q38 6 28 14Q20 20 14 17Z"/>
<g stroke="#795032" stroke-width="1.8" fill="#ffffff55"><circle cx="21" cy="26" r="8"/><circle cx="39" cy="26" r="8"/><path d="M29 25h2"/></g>
<circle cx="22" cy="27" r="2.5" fill="#37251b"/><circle cx="38" cy="27" r="2.5" fill="#37251b"/>
<path d="M26 38q4 6 8 0" fill="#9e4b3b"/><path fill="#fffbe7" d="M19 37Q21 31 30 33Q39 31 41 37Q35 39 30 37Q25 39 19 37"/>
</svg>`

export function guideTerm({state,demo,map,onExit,resume,remember,reopen}){
 const game=document.querySelector('#game'),modal=document.querySelector('#modal')
 const board=document.createElement('section')
 board.id='mentor';board.setAttribute('aria-live','polite')
 const light=spotlight(game,modal,board,map)
 const chapter=['办学目标','经费安排','图书馆','引进人才','师生事务','校务来信','校园漫游','学期结算']
 const lessons=[]
 const step=(unit,selector,text,key)=>lessons.push({unit,part:lessons.filter(a=>a.unit===unit).length,selector,text,key})
 const close=(unit,txt)=>step(unit,'exit',txt)
 const s=state()
 const budget=(s.cash/10000).toLocaleString('zh-CN',{maximumFractionDigits:2})+' 亿元'
 step(0,'#hud .metric[data-action=rank]','先看模拟排名。现在是全国第 '+s.rank+' 名。'+'你有十年时间，目标是在任期结束时拿到第一。')
 close(0,'每年春季末公布新榜。科研、教学等七项指标一起决定名次。先关掉榜单，我带你看账。')
 {
   step(1,'#hud .metric[data-action=finance]','学校账上有 '+budget+'。点开可用经费，看看这一学期的收支。')
   step(1,'#modal [data-action=policy][data-id="3"]','选「教学专项」，用 1,500 万支持小班课和实习指导。这个方针只管本学期。')
   close(1,'看一眼预计结余，再点「完成」。给教学留好预算，接下来就能替学生添座位了。')
 }
 {
   step(2,'library','走，我们去图书馆。还记得那位找不到座位的同学吗？点一下这栋楼，看看怎样多添些座位。')
   step(2,'#drawer [data-action=toggle][data-id="1"]','点「安排建设」。这笔 4,800 万先预留，学期末才完工。结算前还可以撤销。')
 }
 {
   step(3,'#hud .dock [data-action=acad]','有了阅览室，还得有好老师。打开学术发展，看看来校的几位教授。')
   step(3,'#modal [data-action=acadjob][data-id="1"]','林知远教授研究课程设计。点签约请他来，安家费付一次，薪酬每学期都要付。')
   step(3,'#modal [data-action=acadtab][data-id="1"]','再看看「学科建设」。引才、建设学科、申报课题共用一个名额。今天先看条件。')
   close(3,'林教授期末到岗。下一学期就能安排教育学建设。点「完成」就能保留刚才的聘任。')
 }
 {
   step(4,'#hud .dock [data-action=people]','接下来看看师生。请进来的老师要留得住，学生的升学和就业也得有人管。')
   step(4,'#modal [data-action=peopletab][data-id="1"]','点「学生发展」，那里列着同学们毕业后的去向。')
   step(4,'#modal [data-action=care][data-id="2"]','给准备深造的同学办一次木铎考研营。每学期可以安排一项师生活动。')
   close(4,'这一项记下了。关掉窗口，左边的校长待办会同步打勾。')
 }
 {
   step(5,'#hud .dock [data-action=inbox]','信箱里有一封来信。每局遇到的事情都可能不同，点进去读一读。')
   step(5,'#modal [data-action=decision][data-id="3"]','先读完三种方案。第一次我们选第三项，留点经费应对下一学期。')
   close(5,'批复已经记下了。重大来信还会有后续，别忘了看下一封。')
 }
 const roaming=!!map.walk
 if(roaming){
   step(6,'#hud [data-action=walk]','跟我到校园里走走。点上方的「校园漫步」，我们从京师广场出发。')
   step(6,'#walkUI [data-view="1"]','先点「第一人称」。教学结束后，移动鼠标就能环视，按住 Alt 再点界面。手机直接滑动转头。')
   const touch=matchMedia('(pointer: coarse)').matches
   const talk=prefs.keys.talk,visit=prefs.keys.visit
   step(6,'#walkUI .teacher-tag:not([hidden])',
     '林教授在前面。'+(touch?'轻触他头顶的提示':'按 '+pretty(talk))+'，和他打个招呼。',talk)
   step(6,'exit','以后也能在路上聘任老师、听学生说近况。'+(touch?'点「继续漫步」。':'按 Enter 继续漫步。'),'Enter')
   step(6,'#visit','这里是京师广场。'+(touch?'轻触右下角的建设提示':'按 '+pretty(visit))+'，看看这片广场能怎么改造。',visit)
   step(6,'exit',(touch?'先不动工。点「继续漫步」回到广场。':'方向键选方案，Enter 确认，Esc 返回。今天先不动工，按 Enter 回到广场。'),'Enter')
   step(6,'#walkUI [data-view="0"]','以后看到头顶的提示，就可以停下聊聊了。点「俯瞰」回到管理地图。')
 }
 step(7,'#hud .turn [data-action=next]','计划排好了。点「下一学期」，先核对办学支出和期末结余。')
 step(7,'#modal [data-action=confirm]','确定后就不能撤销了。现在点「确认结算」，看看图书馆和林教授的消息。')
 step(7,'#modal .ribbon','第一学期结束了！图书馆增添了座位，林教授也正式到岗。接下来的决定，就由你来做。')

 // Check the game's recorded decisions too. Reloading immediately after a
 // choice must never charge twice or toggle a construction plan back off.
 const done=[false,!!s.policy,s.plan.includes(1),!!s.job,!!s.care,!!s.decision]
 const paid=[0,2,1,1,2,1]
 let idx=Math.max(0,lessons.findIndex(a=>a.unit===resume?.unit&&a.part===resume.part))
 if(s.t===1)idx=lessons.length-1
 else{
   const current=lessons[idx]
   if(current.unit===7&&current.part>1)idx-=2
   if(resume?.unit===6&&!roaming)idx=lessons.findIndex(a=>a.unit===7)
   for(let u=1;u<6;u++){
     const start=lessons.findIndex(a=>a.unit===u)
     if(done[u]&&idx<=start+paid[u]){
       idx=u===2?start+2:start+paid[u]+1
       while(idx<lessons.length&&done[lessons[idx].unit]&&lessons[idx].unit>u)idx++
     }else if(!done[u]&&idx>start+paid[u]){idx=start;break}
   }
 }
 let target=null,timer=0,ended=false,waiting=false,turn=0,confirm=null
 const cancel=new AbortController()
 const capture={capture:true,signal:cancel.signal}
 function clear(){light.clear();target?.classList.remove('mentor-target');target?.removeAttribute('data-lesson-key');target=null;board.remove()}
 function quit(outcome){
   if(ended)return
   ended=true;clearTimeout(timer);cancel.abort();confirm?.remove()
   clear();document.body.classList.remove('guided')
   onExit(outcome)
 }
 function later(){
   if(ended||waiting)return
   waiting=true
   timer=setTimeout(()=>{waiting=false;idx++;turn=0;draw()},20)
 }
 function draw(){
   clear()
   const step=lessons[idx]
   if(!step)return quit("complete")
   target=step.selector==='library'?light.attach():step.selector==='exit'?
     modal.querySelector('footer [data-action=close]')||modal.querySelector('header [data-action=close]'):
     document.querySelector(step.selector)
   if(!target||target.disabled||!target.getClientRects().length){
     if(++turn<40){timer=setTimeout(draw,65);return}
     if(turn===40){reopen(step);timer=setTimeout(draw,70);return}
     if(turn<55){timer=setTimeout(draw,65);return}
     board.className=modal.open?'in-panel':'on-campus'
     board.innerHTML='<div><b>教学暂停</b><p>暂时无法显示这一步。可重试或重新开始教学。</p></div><button data-teach="retry">重试</button><button data-teach="restart">重新开始教学</button>'
     if(modal.open)modal.querySelector('header').after(board);else game.append(board)
     return
   }
   remember('guide',step.unit,step.part)
   const finish=idx===lessons.length-1
   const local=modal.open
   target.classList.add('mentor-target')
   if(step.key)target.dataset.lessonKey=step.key
   board.className=local?'in-panel':step.selector.startsWith('#drawer')?'with-building':step.unit===6&&map.walk?.mode?'with-walk':'on-campus'
   board.dataset.step=String(idx);board.dataset.unit=step.unit;board.dataset.part=step.part
   board.innerHTML=principal+'<div><b>老校长　·　'+chapter[step.unit]+'<small>'+(demo?'练习 · ':'')+(step.unit+1)+' / 8</small></b><p>'+step.text+'</p></div>'+
    (finish?'<button data-teach="finish">交接完成</button>':'<button data-teach="restart">'+icon('reset',14)+'重新开始教学</button>')
   if(local)modal.querySelector('header').after(board);else game.append(board)
   light.show(target)
   if(step.selector.startsWith('#hud')&&[3,4].includes(step.unit))map.highlight([0,0,1,3,6][step.unit])
   if(step.selector.startsWith('#hud')&&step.unit===5)map.control('reset')
   requestAnimationFrame(()=>{
     if(!target||ended)return
     if(local||step.selector.startsWith('#drawer'))target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
     if(target instanceof HTMLButtonElement)target.focus({preventScroll:true})
     light.sync()
   })
 }
 function click(e){
   if(ended)return
   if(confirm?.open)return
   const btn=e.target.closest('[data-teach]')
   if(btn){
     e.stopImmediatePropagation();e.preventDefault()
     if(waiting)return
     const op=btn.dataset.teach
     if(op==='finish'&&idx===lessons.length-1)quit('complete')
     else if(op==='restart')confirm=confirmRestart(()=>quit('restart'),demo)
     else if(op==='retry'){turn=0;reopen(lessons[idx]);draw()}
     return
   }
   const closePanel=modal.open&&target?.dataset.action==='close'&&e.target.closest('#modal [data-action=close]')
   if(!target||waiting||(!target.contains(e.target)&&!closePanel)||idx===lessons.length-1){
     e.preventDefault();e.stopImmediatePropagation()
     if(target)target.classList.add('mentor-target')
     return
   }
   later()
 }
 function keyboard(e){
   if(confirm?.open)return
   const expected=target?.dataset.lessonKey
   if(expected&&e.code===expected&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!(expected==='Enter'&&e.target.closest('[data-teach]'))){
     e.stopImmediatePropagation();e.preventDefault()
     if(!waiting&&!e.repeat)target.click()
     return
   }
   if(e.key==='Escape'||map.walk?.mode&&Object.values(prefs.keys).includes(e.code)){
     e.stopImmediatePropagation();e.preventDefault()
   }
 }
 document.body.classList.add('guided')
 document.addEventListener('click',click,capture)
 window.addEventListener('keydown',keyboard,capture)
 modal.addEventListener('cancel',e=>e.preventDefault(),capture)
 window.addEventListener('resize',()=>{
   if(!target||ended)return
   requestAnimationFrame(()=>{if(modal.open)target?.scrollIntoView({block:'center'})})
 },{signal:cancel.signal})
 if(resume||idx)reopen(lessons[idx])
 draw()
 return {stop:()=>quit('stop')}
}
