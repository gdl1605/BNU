import {LAST_YEAR,start,restore,act,reason,forecast,cost,advance,buildings,disciplines,technologies,eras,eraFor,goalFor} from './rewind-sim.mjs'
import {rewindWorld} from './rewind-world.mjs'
import {icon} from './art.mjs'
const key='bnu.president.rewind.v1',access='bnu.president.rewind.unlocked'
let unlocked=false
try{unlocked=localStorage.getItem(access)==='yes'}catch{}
export function canRewind(s){
 if(s.t>=6&&!unlocked){
   unlocked=true
   try{localStorage.setItem(access,'yes')}catch{}
 }
 return unlocked
}
export function gate(s){
 const ok=canRewind(s)
 return '<button class="timegate" data-action="rewind" '+(ok?'':'disabled')+'>'+icon('history',22)+'<span><b>回溯模式 · 1902—1919</b><small>'+(ok?'独立存档 · 十八年办学之路':'完成第 6 学期后解锁 · '+s.t+'/6')+'</small></span>'+icon('chev',17)+'</button>'
}
const fmt=n=>n.toLocaleString('zh-CN')
const pay=n=>fmt(n)+' 万'
const signed=n=>(n>0?'+':'')+fmt(n)
const bt=(op,title,ic='',cl='')=>'<button data-rw="'+op+'" class="'+cl+'">'+(ic?icon(ic,18):'')+title+'</button>'
const line=(name,value)=>'<div class="row"><span>'+name+'</span><b>'+value+'</b></div>'
export function openRewind(done){
 const root=document.createElement('section')
 root.id='founding'
 root.innerHTML='<div class="field"><canvas aria-label="回溯校园 · 选择地块"></canvas></div><div id="archiveHUD"></div><div class="rw-result" role="status" hidden></div><dialog id="yearbook" aria-labelledby="rwTitle"></dialog>'
 document.body.append(root)
 const $=q=>root.querySelector(q),book=$('dialog'),note=$('.rw-result')
 let s=start(),selected=-1,scene,timer,bad=false,stale=false,saved=true

 try{
   const data=localStorage.getItem(key)
   if(data)s=restore(JSON.parse(data))
 }catch{bad=true}
 function save(){
   if(stale||bad)return
   try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
 }
 function changed(e){
   if(e.key===key){
     stale=true
     dialog('另一页更新了回溯存档','<p>为保留最新进度，请返回现代校园再重新进入。</p>',bt('leave','返回现代','undo','btn'))
   }
 }
 function leave(){
   clearTimeout(timer)
   window.removeEventListener('storage',changed)
   document.removeEventListener('keydown',keyDown,true)
   scene?.dispose();root.remove();done()
 }
 function keyDown(e){
   if(e.key==='Escape'&&!book.open){e.preventDefault();e.stopPropagation();exitPrompt()}
 }
 function exitPrompt(){
   dialog('回到现代校园',saved&&!bad?'<p>回溯进度独立保存。可随时回看这段校史，现代校园仍保留进入时的进度。</p>':'<p>此浏览器无法保留进度，离开可能丢失本次改动。</p>',bt('back','继续办学','','btn quiet')+bt('leave','返回现代','undo','btn'))
 }
 function toast(text){
   clearTimeout(timer);note.textContent=text;note.hidden=false
   timer=setTimeout(()=>note.hidden=true,2800)
 }
 function dialog(title,html,foot=bt('back','回到校园','check','btn')){
   book.innerHTML='<header><h2 id="rwTitle">'+icon('book',21)+title+'</h2>'+bt('back','关闭','close','x')+'</header><article>'+html+'</article><footer>'+foot+'</footer>'
   if(!book.open)book.showModal()
   book.querySelector('article').scrollTop=0
   book.querySelector('header button').focus({preventScroll:true})
 }
 const card=(a,id,name,desc,price=true)=>{
   const why=reason(s,a,id),amount=cost(s,a,id)
   const picked=a==='decision'&&id===(s.decision||3)
   return '<button class="rw-card" data-rw="'+a+'" data-num="'+id+'" '+(why?'disabled':'')+' aria-pressed="'+picked+'"><span><b>'+name+'</b><small>'+desc+'</small></span><em>'+(why||(picked?(s.decision?'已选':'默认'):price?pay(amount):'选择'))+'</em></button>'
 }
 function choose(i){
   if(s.complete)return finish()
   if(stale||bad||i<0||i>=16)return
   selected=i
   scene.update(s,i)
   const item=s.land[i],site=item&&buildings[item.type]
   const free=buildings.map(b=>card('build',i*10+b.id,b.name,b.desc)).join('')
   dialog('第 '+(i+1)+' 号地块',line('可用经费',pay(s.cash))+(site?'<h3>'+site.name+' · '+item.level+' 级</h3><p>'+site.desc+'</p>'+card('upgrade',i,'扩建'+site.name,'升级可扩大办学规模，最高三级。'):free),bt('back','换一块地','undo','btn quiet'))
 }
 function staff(){
   const f=forecast(s)
   dialog('师生与招生',line('在岗教师',fmt(s.teachers)+' / '+fmt(f.jobs))+line('在校学生',fmt(s.students)+' / '+fmt(f.capacity))+
    '<p class="hint">每年可招聘、招生各一次。学位受学舍容量和师资共同限制。学生四年后毕业，学校自动等额补录。</p>'+
    card('hire',0,'聘任教师','预计新聘 '+fmt(f.hire)+' 人')+card('admit',0,'招收学生','预计新招 '+fmt(f.admit)+' 人'))
 }
 function study(a){
   const major=a==='major',list=major?disciplines:technologies
   const have=major?s.majors:s.tech
   const sorted=list.slice().sort((x,y)=>Number(have.includes(x.id))-Number(have.includes(y.id)))
   dialog((major?'开办学科':'教育技术')+' · '+have.length+'/'+list.length,
     sorted.map(i=>card(a,i.id,i.name,i.desc)).join(''),bt(major?'research':'major',major?'教育技术':'开办学科','book','btn quiet')+bt('back','回到校园','check','btn'))
 }
 function incident(){
   const e=forecast(s).event
   dialog(s.year===LAST_YEAR?'1919 · 五四运动':'年度来信 · '+s.year,'<div class="rw-story"><small>'+e.category+' · 架空故事</small><h2>'+e.title+'</h2><p>'+e.story+'</p></div>'+
    e.choices.map((c,i)=>card('decision',i+1,c.name,c.desc+'　'+signed(c.money)+' 万 · 声望 '+signed(c.reputation),false)).join('')+
    (s.year===LAST_YEAR?'<p class="hint">时代背景参考<a href="https://sdxs.bnu.edu.cn/xsyj/237018.html" target="_blank" rel="noopener noreferrer">北师大校史研究室</a>。校内提案与经营结果为虚构。</p>':'')+
    '<p class="hint">回复在年末生效，声望受办学规模限制。尚未招生时保留经费。</p>',s.year===LAST_YEAR?bt('back','回到校园','undo','btn quiet')+bt('defaultChoice','采用免费方案','check','btn'):bt('back','回到校园','check','btn'))
 }
 function report(){
   if(s.complete)return finish()
   if(s.year===LAST_YEAR&&!s.decision)return incident()
   const f=forecast(s),e=f.event
   dialog('年度结算 · '+s.year,'<div class="rw-story"><small>年度来信 · '+(s.decision?'已选择':'默认处理')+'</small><h2>'+e.title+'</h2>'+bt('event',f.eventChoice.name+' · 修改回复','flag')+'</div>'+
   line('可用经费',pay(s.cash))+line('年度收入',pay(f.income))+line('年度支出',pay(f.expense))+line('年末结余',pay(f.cash))+
   line('年度声望',fmt(f.reputation)+' （'+signed(f.reputationGain)+'）')+f.notes.map(t=>'<p class="hint">'+t+'</p>').join(''),
   bt('back','返回调整','undo','btn quiet')+bt('advance',s.year===LAST_YEAR?'结算十八年':'进入 '+(s.year+1)+' 年','next','btn sun'))
 }
 function finish(){
   const h=s.history.at(-1)
   const title=s.reputation>=450&&(s.majors.length>=3||s.graduates>=650)?'木铎传声':s.reputation>=330?'书声远闻':s.graduates>=300?'桃李成行':s.students?'初立学堂':'未竟的学堂'
   const closing=['夜幕落下，学生点起一排灯。白天做工的街坊走进了课堂。','散学时，第一批白话读本已装订好，师范生把它们带往校外。','师生围坐在树荫下。有人翻开书，有人停下脚步听第一段故事。'][h.decision-1]||'师生合上最后一册教案，这段校史也写到了末页。'
   dialog('回溯终章 · 五四运动','<section class="rw-end"><small>一九〇二　·　京师　·　一九一九</small><h2>'+title+'</h2><b>十八年校史 · 1902—1919</b><p>'+closing+'</p></section>'+
     line('终章决定',h.choice)+line('办学声望',fmt(h.reputation))+line('在校学生 / 累计毕业',fmt(s.students)+' / '+fmt(s.graduates))+
     line('在岗教师',fmt(s.teachers)+' 人')+line('校舍 / 学科 / 技术',s.land.filter(Boolean).length+' / '+s.majors.length+' / '+s.tech.length)+
     line('经费结余',pay(s.cash))+'<p class="hint">本段回溯止于 1919 年。可留在校园查看成果，或在纪事里重开回溯。现代校园进度不变。</p>',
     bt('journal','十八年纪事','book','btn quiet')+bt('leave','返回现代','undo','btn'))
 }
 function journal(){
   const f=forecast(s),goal=goalFor(s)
   dialog('办学纪事','<div class="rw-story"><small>架空校史 · 独立存档</small><h2>'+goal.name+'</h2><p>'+goal.desc+'</p></div>'+
   line('当前声望上限',fmt(f.reputationLimit))+
   eras.map(e=>line(e.year+' · '+e.name,e.year<=s.year?'已开启':'未开启')).join('')+
   '<p>从空地建起学舍，再聘教师、招收学生，建立学科与技术体系。每年可做六项安排，来信不占名额。经费以游戏币万为单位。</p>'+
   s.history.slice().reverse().map(h=>line(h.year+' · '+h.event,h.choice+' · '+fmt(h.reputation))).join(''),
   bt('restart','重开回溯','undo','btn quiet')+bt('back','回到校园','check','btn'))
 }
 function render(){
   const era=eraFor(s.year),f=forecast(s),goal=goalFor(s),e=f.event
   const tasks=s.actions.filter(a=>a.action!=='decision').length
   const guide=s.complete?'1902—1919 · 回溯已完结':s.year===LAST_YEAR?'最后一年 · 阅读五四来信，结算十八年':!s.land.some(Boolean)?'点空地上的 ＋ 建第一间学舍':!s.teachers?'点「师生」聘任第一批教师':!s.students?'点「师生」招收学生':!s.majors.length?'开设第一门学科':s.reputation>=450?'声望已达标 · '+(LAST_YEAR-s.year)+' 年后结算':goal.name+'　'+fmt(s.reputation)+' / '+fmt(goal.target)
   const metric=(title,n)=>'<div><small>'+title+'</small><b>'+n+'</b></div>'
   $('#archiveHUD').innerHTML='<div class="rw-top"><button data-rw="journal" class="rw-time"><strong>'+s.year+'</strong><span><small>回溯 · 1902—1919</small><b>'+era.name+'</b></span></button>'+
    '<div class="rw-metrics">'+metric('可用经费',pay(s.cash))+metric('在校生',fmt(s.students))+metric('教师',fmt(s.teachers))+metric('声望',fmt(s.reputation))+'</div>'+
    bt('exit','返回现代','undo','rw-home')+'</div>'+
    '<div class="rw-hint">'+(saved?'':'未能自动存档 · ')+guide+'</div>'+
    '<div class="rw-zoom">'+bt('plus','放大','plus')+bt('minus','缩小','minus')+bt('reset','复位','reset')+'</div>'+
    '<div class="rw-bottom"><div class="rw-news">'+bt('event','<span><small>'+e.category+' · '+(s.decision?'已回复':'年度来信')+'</small><b>'+e.title+'</b></span>','flag')+'</div>'+
    '<nav>'+bt('staff','师生','users')+bt('major','学科','cap')+bt('research','技术','flask')+bt('journal','纪事','book')+
    '<button data-rw="undo" '+(s.actions.length?'':'disabled')+'>'+icon('undo',18)+'撤销</button></nav>'+
    '<button class="rw-next" data-rw="report"><span><small>安排 '+tasks+' / 6</small><b>'+(s.year===LAST_YEAR?'终章结算':'下一年')+'</b></span>'+icon('next',18)+'</button></div>'
   if(s.complete){
     $('.rw-bottom').innerHTML=bt('journal','十八年纪事','book','rw-home')+bt('finish','查看结局','trophy','rw-next')
   }
   scene.update(s,selected)
 }
 function init(){
   scene=rewindWorld($('canvas'),choose)
   render()
 }
 function ask(){
   dialog('重开回溯','<p>确认后将清除本机的回溯校史，从 1902 年的空地重新开始。三个现代档案均保留。</p>',bt('back','取消','','btn quiet')+bt('reset-year','确认重开','','btn danger'))
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-rw]')
   if(!b||b.disabled)return
   const op=b.dataset.rw,id=Number(b.dataset.num||0)
   if(op==='leave')return leave()
   if(stale)return leave()
   if(op==='back'){
     if(bad)return leave()
     return book.close()
   }
   if(op==='restart')return ask()
   if(op==='reset-year'){
     s=start();selected=-1;bad=false;book.close();save()
     if(!scene)init();else render()
     return
   }
   if(bad)return
   if(op==='exit')return exitPrompt()
   if(op==='journal')return journal()
   if(s.complete&&!['reset','minus','plus'].includes(op))return finish()
   if(op==='staff')return staff()
   if(op==='event')return incident()
   if(op==='report')return report()
   if(op==='defaultChoice'){s=act(s,'decision',3);save();render();return report()}
   if(op==='plus'||op==='minus'||op==='reset')return scene.control(op)
   if((op==='major'||op==='research')&&!b.hasAttribute('data-num'))return study(op)
   let message=''
   if(op==='advance'){
     const previous=eraFor(s.year)
     s=advance(s)
     const era=eraFor(s.year),h=s.history.at(-1)
     message=era===previous?s.year+' 年 · 声望 '+fmt(s.reputation)+' · 结余 '+pay(h.cash):'新时期 · '+era.name+'　'+era.desc
   }else{
     const next=act(s,op,id)
     if(next===s)return
     s=next
     message=({build:'新校舍已落成',upgrade:'扩建完成',undo:'已撤销上一步',major:'学科已开设',research:'已掌握新技术',decision:'来信已回复',hire:'教师已到岗',admit:'新生已入学'})[op]
   }
   if(book.open)book.close()
   selected=-1;save();render()
   if(s.complete){finish();return}
   if(op==='advance'&&s.year===LAST_YEAR){incident();return}
   toast(saved?message:'浏览器无法存档，离开前请检查可用空间。')
 })
 book.addEventListener('cancel',e=>{if(stale||bad){e.preventDefault();leave()}})
 document.addEventListener('keydown',keyDown,true)
 window.addEventListener('storage',changed)
 if(bad)dialog('回溯存档暂时无法读取','<p>原存档已保留。你可以返回现代校园，或重开回溯。</p>',bt('restart','重开回溯','','btn quiet')+bt('leave','返回现代','','btn'))
 else{
   try{init();if(s.complete)finish()}catch(error){leave();throw error}
 }
}
