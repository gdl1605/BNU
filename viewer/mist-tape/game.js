import {people,places,opening,links,courses,cases,endings,electives} from './story.js'
import * as audio from './audio.js'
import {record} from './record.js'

const $=id=>document.getElementById(id),ui=$('overlay'),home=$('home'),saveKey='bnu.tape.1'
let recorder,W,boot,state,mode,advance,back,menu=0,timer
const btn=(txt,fn,cls='',root=ui)=>{
 const e=document.createElement('button');e.innerHTML=txt;e.className=cls
 e.onclick=()=>{audio.init();audio.fx(1);fn()};root.append(e);return e
}
function note(txt){$('note').textContent=txt;clearTimeout(timer);timer=setTimeout(()=>$('note').textContent='',2200)}
function wipe(){let w=$('wipe');w.className='';void w.offsetWidth;w.className='go'}
for (const id of ['lin','lu']) document.documentElement.style.setProperty('--'+id,'url('+TAPE_MEDIA[id]+')')
function soundUI(){$('sound').innerHTML='<i></i> '+(audio.on?'音效 ON':'静音 OFF')}
soundUI()
$('sound').onclick=()=>{audio.init();audio.toggle();audio.fx(1);soundUI()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('当前浏览器不支持全屏')}}
function read(){try{const s=JSON.parse(localStorage.getItem(saveKey));if(s&&cases[s.day]&&s.bond?.length===2)return s}catch{}}
function save(){
 if(!state||state.free)return
 if(W?.active)state.pos=W.position()
 try{localStorage.setItem(saveKey,JSON.stringify(state))}catch{note('浏览器未允许存档，本局仍可游玩')}
}
function show(m,html='',esc){
 if(W?.active)save()
 ui.battleKey=null;W?.pause();$('note').textContent='';mode=m;advance=null;back=esc;ui.innerHTML=html;home.hidden=m!=='home'
}
function choose(i){
 const rows=[...$('start').children];menu=(i+rows.length)%rows.length
 rows.forEach((el,j)=>el.classList.toggle('sel',menu===j))
}
$('credit').onclick=e=>{
 e.preventDefault()
 $('credits').showModal()
 $('credits').scrollTop=0
}
async function openFight(data,retreat,won){
 show('battle');audio.music(2)
 $('loading').hidden=false;$('progress').textContent='倒带中　/　进入异闻'
 try{
  const {battle}=await import('./battle.js')
  battle(data,ui,btn,retreat,won)
 }catch(e){
  console.error(e)
  show('error','<div class="panel"><h1>录音中断</h1><p>未能载入战斗资源，请检查网络连接。</p><div class="row"></div></div>')
  btn('重新加载',()=>location.reload(),'red',ui.querySelector('.row'))
 }finally{$('loading').hidden=true}
}
function practice(day){
 openFight({practice:true,day,bond:[2,2],studied:[0,1,2],perfect:1,bonus:2},training,training)
}
async function training(){
 show('loading')
 $('loading').hidden=false;$('progress').textContent='载入战斗演练'
 const {enemies}=await import('./enemies.js').catch(()=>({}))
 $('loading').hidden=true
 if(!enemies){title();note('演练资源未载入，请刷新重试');return}
 show('training','<div class="panel rehearsals"><h1>战斗演练 <small>SOUND CHECK</small></h1><p>同伴默契各 2 级，三门选修已解锁。演练不会改写剧情存档。</p><div class="opponents"></div><div class="row"></div></div>',title)
 audio.music(0)
 cases.forEach((c,i)=>btn('<img src="'+enemies[i]+'"><div><small>0'+(i+1)+' / '+c.hp+' HP</small><b>'+c.mob+'</b></div>',()=>practice(i),'',ui.querySelector('.opponents')))
 btn('返回标题',title,'red',ui.querySelector('.row'))
}
$('rehearse').onclick=()=>{audio.init();training()}
function title(){
 show('home');state=null;audio.music(0)
 const saved=read(),nav=$('start');nav.innerHTML=''
 function entry(label,small,fn){
 const i=nav.children.length,b=btn(label+'<small>'+small+'</small>',fn,'',nav)
 b.onmouseenter=()=>{if(menu!==i){audio.fx();choose(i)}}
 }
 if(saved)entry(saved.end!=null?'回看结局':'继续调查',saved.end!=null?'REPLAY':'10 / '+(16+saved.day),()=>begin(saved))
 entry('新的调查','NEW GAME',()=>saved?confirmNew():begin())
 entry('行动指南','HOW TO PLAY',()=>guide(title))
 if(!saved)entry('自由漫游','FREE WALK',()=>begin(null,true))
 choose(0)
}
function confirmNew(){
 show('confirm','<div class="panel"><h1>重录磁带？</h1><p>开始新的调查会覆盖这个浏览器里的剧情进度。</p><div class="row"></div></div>',title)
 btn('保留存档',title,'',ui.querySelector('.row'));btn('重新开始',()=>begin(),'red',ui.querySelector('.row'))
}
function guide(exit){
 show('guide',`<div class="panel"><h1>行动指南 <small>FIELD NOTES</small></h1><div class="paper">
 <p><b>01　第一人称</b>　WASD 移动，Shift 奔跑。拖动环视或单击锁定鼠标，Esc 释放。方向键也能前进和转身。触屏用左摇杆移动、右侧滑动环视。</p>
 <p><b>02　放学后</b>　按 M 或点小地图选同伴、快速移动。跟随黄色路线，走近 5 米内按 E 或点击互动。每天只能约一人，选项会改变默契。</p>
 <p><b>选修课</b>　地图里可接三门选修，答对解锁被动技能，不消耗赴约时段。</p>
 <p><b>03　黄昏与夜晚</b>　转动视角锁定两处声源，按 E 采音。手动录完额外获得 2 SP，也可自动采音。答对提高初始专注。观察敌人形态，选对课程能打断攻击并追加行动。防御可恢复专注。</p>
 <p><b>04　磁带存档</b>　剧情自动存到本浏览器，战斗从开局恢复。三天后，默契与最后的决定将导向三个结局。自由漫游独立于剧情。</p>
 </div><div class="row"></div></div>`,exit)
 const row=ui.querySelector('.row');btn('返回　ESC',exit,'red',row)
 if(!state)btn('自由漫游',()=>begin(null,true),'',row)
}
async function loadStep(fn,done){
 show('busy');$('loading').hidden=false;$('progress').textContent='装入磁带　/　正在进入海淀校区'
 try{
  if(!boot)boot=import('./walk.js').then(async m=>{W=m;await W.boot()})
  await boot;await fn();$('loading').hidden=true;wipe();done()
 }catch(e){
  console.error(e);$('loading').hidden=true;show('fail','<div class="panel"><h1>未能进入校园</h1><p>请使用支持 WebGL 2 的新版浏览器，通过启动器或静态网站访问。</p><p id="error"></p><div class="row"></div></div>')
  $('error').textContent=e.message;btn('重新载入',()=>location.reload(),'red',ui.querySelector('.row'))
 }
}
function begin(saved,free){
 state=saved||{day:0,bond:[0,0],phase:'social',goal:0,clips:[],perfect:0,free:!!free}
 if(state.end!=null){ending();return}
 state.studied??=[];loadStep(()=>W.go(target(),state.pos),()=>{
 if(!saved&&!free){setWorld();talk(opening,()=>{explore();note('M 打开地图，可改约陆白')})}
 else if(state.phase==='battle'){setWorld();fight()}
 else explore()
 })
}
function target(){return electives[state.study]?.place??state.goal}
function setWorld(){
 const s=state
 $('day').textContent='10/'+(16+s.day);$('week').textContent=['周五','周六','周日'][s.day]+'　'+(s.free?'漫游':s.phase==='social'?'放学后':s.phase==='battle'?'夜晚':'黄昏')
 W.start(target(),s.free?s.hour||0:s.phase==='social'?0:s.phase==='battle'?2:1,s.free?'自由漫游':s.study!=null?'选修 · '+electives[s.study].name:s.phase==='social'?'赴约 · '+people[s.goal%2]:'调查 · '+cases[s.day].title,interact)
}
function explore(){
 show('walk');audio.music(1);setWorld()
 if(!state.free)save()
}
function travel(i){
 delete state.study
 if(state.free||state.phase==='social'&&[state.day*2,state.day*2+1].includes(i))state.goal=i
 loadStep(()=>W.go(i),explore)
}
function mapUI(){
 const s=state,day=s.day
 const ids=s.free?places.map((_,i)=>i):s.phase==='social'?[day*2,day*2+1]:[cases[day].place]
 const order=[...ids,...places.map((_,i)=>i).filter(i=>!ids.includes(i))]
 show('map',`<div class="panel mapUI"><canvas width="1024" height="1152" id="plan"></canvas><div><h1>校园地图 <small>QUICK TRAVEL</small></h1><p class="sub">${s.free?'选择地点快速移动':s.phase==='social'?'选择赴约对象，走近互动后才消耗时段。':s.study!=null?'正在选修，点击主线地点可切回任务。':'红点是今晚的录音地点。'}　点击站点快移</p><div class="dest"></div><div class="row"></div><div class="sub">${s.free?'自由探索 · 不覆盖剧情存档':'林听 ♥ '+s.bond[0]+'　陆白 ♥ '+s.bond[1]+'　/　录音 '+s.clips.length+'/3'}</div></div></div>`,explore)
 W.draw($('plan'),false,order)
 $('plan').onclick=e=>{
 const r=e.target.getBoundingClientRect();let best=58,id
 for(const i of order){
 const a=places[i],d=Math.hypot(e.offsetX/e.target.clientWidth*1024-512-a[1],852-e.offsetY/e.target.clientHeight*1152-a[2])
 if(d<best){id=i;best=d}
 }
 if(id!=null)travel(id)
 }
 for(const i of order){
 const tag=s.free?'漫游':ids.includes(i)?s.phase==='social'?people[i%2]+' · '+(i%2?'回能':'追击'):'主线调查':''
 btn((i+1)+'　'+places[i][0]+'<span>'+tag+'　'+Math.round(W.distance(i))+' m</span>',()=>travel(i),s.goal===i?'gold':ids.includes(i)?'red':'',ui.querySelector('.dest'))
 }
 const row=ui.querySelector('.row')
 btn('返回 M',explore,'red',row);if(!s.free)btn('选修 '+s.studied.length+'/3',classes,'gold',row);btn('笔记',notes,'',row);btn('指南',()=>guide(mapUI),'',row)
 if(s.free)btn('换时段',()=>{s.hour=((s.hour||0)+1)%4;explore()},'',row)
 btn('标题',title,'',row)
}
function classes(){
 show('classes','<div class="panel"><h1>选修课 <small>EXTRA CREDIT</small></h1><p>任选一处去采音，不消耗时段。完成后，每场战斗可自动触发一次对应效果。</p><div class="dest optional"></div><div class="row"></div></div>',mapUI)
 electives.forEach((c,i)=>{
 const learned=state.studied.includes(i)
 btn('<div>'+(learned?'✓ ':'')+c.name+'　/　'+places[c.place][0]+'</div><span>'+c.effect+'</span>',()=>{
 state.study=i
 loadStep(()=>W.go(c.place),explore)
 },learned?'gold':'',ui.querySelector('.dest')).disabled=learned
 })
 btn('返回地图',mapUI,'red',ui.querySelector('.row'))
 if(state.study!=null)btn('恢复主线导航',()=>{delete state.study;explore()},'',ui.querySelector('.row'))
}
function electiveQuiz(){
 const s=state,i=s.study,c=electives[i]
 show('extraQuiz','<div class="panel"><h1>'+c.name+' <small>FIELD TEST</small></h1><div class="paper"><b>'+places[c.place][0]+'</b><p>'+c.question+'</p></div><div class="row"></div></div>',explore)
 c.answers.forEach((a,j)=>btn((j+1)+'　'+a,()=>{
 if(j!==c.right){note('再听一遍，试试另一个思路。');return}
 s.studied.push(i);delete s.study;save();audio.fx(3)
 show('learned','<div class="panel"><h1>习得 · '+c.skill+'</h1><div class="paper"><p>'+c.explain+'</p><b>'+c.effect+'，每战一次。</b></div><div class="row"></div></div>',explore)
 btn('继续探索',explore,'red',ui.querySelector('.row'))
 },'',ui.querySelector('.row')))
 btn('稍后再来',explore,'red',ui.querySelector('.row'))
}
function notes(){
 show('notes',`<div class="panel"><h1>随身笔记 <small>ON TAPE</small></h1><div class="paper">
 ${courses.map(([name,skill,type,desc],i)=>'<p><b>'+name+'　/　'+skill+'</b>　克制「'+type+'」<br>'+desc+'</p>').join('')}
 ${state.studied.map(i=>'<div>★ '+electives[i].skill+'　'+electives[i].effect+'</div>').join('')}<p>林听 ♥ ${state.bond[0]}　弱点击破后，每级追击 3 点。<br>陆白 ♥ ${state.bond[1]}　每级增加 1 点初始专注，防御回复额外 1 点。</p>
 ${state.clips.map(i=>'<p>♫ '+cases[i].finish+'</p>').join('')}</div><div class="row"></div></div>`,mapUI)
 btn('返回地图',mapUI,'red',ui.querySelector('.row'))
}
function talk(lines,done){
 let i=0
 function next(){
 if(i>=lines.length){done();return}
 const [id,text,options]=lines[i++]
 show('talk',`<div class="dialog">${id<2?'<img class="portrait" src="'+TAPE_MEDIA[id?'lu':'lin']+'">':''}<div class="speech"><b>${people[id]}</b><section>${text}</section><small>${options?'选择回答':'E　继续 ▶'}</small></div><div class="choices"></div></div>`)
 if(options)options.forEach(([label,fn],j)=>btn((j+1)+'　'+label,fn,'',ui.querySelector('.choices')))
 else {advance=next;ui.firstChild.onclick=()=>{audio.fx();next()}}
 }
 next()
}
function interact(){
 if(mode!=='walk')return
 const s=state
 if(W.distance(target())>5){note('沿标记靠近，或按 M 快速移动');return}
 if(s.free){mapUI();return}
 if(s.study!=null){electiveQuiz();return}
 if(s.phase==='case'){
 mode='record'
 recorder=record(W,s.day,s.goal,ui,manual=>{
  s.bonus=manual?2:0;investigate()
 })
 return
 }
 const id=s.goal%2,[line,a,b,fav,reply]=links[id][s.day]
 function result(choice){
 const n=choice===fav?2:1
 talk([[id,reply],[id,'「'+places[s.goal][0]+'」已收录。默契 +'+n+'　/　'+(id?'夜战初始专注 +':'弱点追击 +')+(id?n:n*3)+'。下一站，'+places[cases[s.day].place][0]+'。']],()=>{
 s.bond[id]+=n;s.phase='case';s.goal=cases[s.day].place;wipe();explore();note('黄昏　/　按 M 前往调查地点')
 })
 }
 talk([[id,line,[[a,()=>result(0)],[b,()=>result(1)]]]],explore)
}
function investigate(){
 const s=state,c=cases[s.day]
 talk([[s.day%2,c.line]],()=>{
 show('quiz',`<div class="panel"><h1>还原录音 <small>TRACK 0${s.day+1}</small></h1><div class="paper"><b>${places[c.place][0]}　/　${courses[s.day][0]}${s.bonus?'　手动收录 +2 SP':''}</b><p>${c.question}</p><div class="wave"></div></div><div class="row"></div></div>`)
 c.answers.forEach((a,i)=>btn((i+1)+'　'+a,()=>{
 const ok=i===c.right
 s.perfect=ok?1:0
 talk([[s.day%2,(ok?'录音清晰！初始专注 +3。':'录音失真。正确做法是「'+c.answers[c.right]+'」。')+c.reveal],[2,'第十三声铃响了。今晚，不许你再按停止键。']],()=>{
 s.phase='battle';save();wipe();setWorld();fight()
 })
 },'',ui.querySelector('.row')))
 })
}
function fight(){
 openFight(state,()=>{state.phase='case';explore()},()=>{
 const s=state
 talk([[2,cases[s.day].finish]],()=>{
 s.clips.push(s.day)
 if(s.day<2){
 s.day++;s.bonus=0;s.phase='social';s.goal=s.day*2;delete s.pos;save()
 show('next',`<div class="panel"><h1>10 / ${16+s.day} <small>${['','SAT','SUN'][s.day]}</small></h1><h2>${cases[s.day].title}</h2><p>今天去哪里录音？</p><div class="row"></div></div>`)
 for(let id=0;id<2;id++)btn(people[id]+'　/　'+places[s.day*2+id][0],()=>travel(s.day*2+id),id?'':'red',ui.querySelector('.row'))
 }else{
 const duo=s.bond.every(n=>n>=2)
 talk([[0,'明早的广播，最后这十三秒……你想怎么处理？',[
 ['抹掉整盘磁带',()=>finish(0)],['保留沉默，按下播放',()=>finish(1)],...(duo?[['三个人一起，打开直播',()=>finish(2)]]:[])
 ]]],title)
 }
 })
 })
}
function finish(i){state.end=i;save();ending()}
function ending(){
 const [titleText,body]=endings[state.end]
 audio.music(1);show('end',`<div class="ending"><h2>ENDING　0${state.end+1} / 03</h2><h1>${titleText}</h1><div class="paper"><p>${body}</p><br>林听 ♥ ${state.bond[0]}　陆白 ♥ ${state.bond[1]}　·　磁带已封存</div><div class="row"></div></div>`)
 btn('返回标题',title,'red',ui.querySelector('.row'))
}
$('quest').onclick=$('radar').onclick=mapUI;$('use').onclick=interact
addEventListener('keydown',e=>{
 if($('credits').open)return
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 const k=e.key.toLowerCase(),ok=['e','enter',' '].includes(k)
 if(mode==='battle'&&ui.battleKey){audio.init();ui.battleKey(e);return}
 if(e.target.tagName==='BUTTON'&&['enter',' '].includes(k))return
 if(mode==='home'){
 if(k==='b'){training();return}
 if(k==='arrowdown'||k==='arrowup'){choose(menu+(k==='arrowdown'?1:-1));audio.fx()}
 else if(ok)$('start').children[menu].click()
 }else if(mode==='record'){
 if(ok)recorder.take()
 if(k==='escape')recorder.skip()
 }else if(mode==='walk'){
 if(k==='m'||k==='escape')mapUI()
 else if(ok)interact()
 }else if((k==='escape'||mode==='map'&&k==='m')&&back)back()
 else if(advance&&ok){audio.fx();advance()}
 else if(/^[1-9]$/.test(k))ui.querySelectorAll('button')[+k-1]?.click()
})
setInterval(()=>{if(W?.active)save()},3500)
addEventListener('pagehide',()=>{if(W?.active)save()})
title()
const requested=location.hash.match(/^#battle(?:\/([1-3]))?$/)
if(requested)requested[1]?practice(Number(requested[1])-1):training()
