import {courses,cases,electives,places} from './story.js'
import {enemies} from './enemies.js'
import {init,fx,battleSound} from './audio.js'
import {initial,resolve,titles,formAt,intent,tells} from './duel.js'
import {glyph,waves} from './effects.js'

import artwork from 'art:fighters'
// Reuse object URLs rather than copying megabytes of data into the HUD every turn.
const sprite=uri=>{
 const raw=atob(uri.split(',')[1]),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
}
const art=Object.fromEntries(Object.entries(artwork).map(([k,v])=>[k,sprite(v)]))
const foes=enemies.map(sprite)
const pad=n=>String(n).padStart(2,'0')
const meter=(id,color)=>`<div class="meterLine" id="${id}" style="--color:${color}"><i></i><b></b></div>`
const meterSet=(root,id,v,max,future=v)=>{
 const m=root.querySelector('#'+id)
 m.style.setProperty('--fill',100*v/max+'%')
 m.style.setProperty('--future',100*future/max+'%')
}
const phaseNotes=['字句被裁断','窄带噪声','铜壳振动']
const cost=['−3 SP','−3 SP','−3 SP','+2 SP','回能','共鸣']


export function battle(s,ui,btn,retreat,won){
 const c=cases[s.day], [lin,lu]=s.bond, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const touch=matchMedia('(pointer:coarse)').matches
 let q=initial(s), selected=s.perfect?s.day:3, busy=false, popup='',history=[],armed=-1
 const wait=ms=>new Promise(done=>setTimeout(done,reduced?Math.min(ms,65):ms))
 const root=document.createElement('div')
 root.className='fight stage'+s.day
 ui.replaceChildren(root)
 root.innerHTML=`
 <div class="backdrop"></div><div class="film"></div>
 <div class="seal"><div></div><i></i><b></b></div><div class="shadowFoil"></div>
 <div class="mob"><img src="${foes[s.day]}" alt="${c.mob}"></div>
 <div class="playerSprite"><img src="${art.hero}" alt="录音员"><img src="${art.brace}" alt="格挡"></div>
 <canvas class="rain"></canvas><div class="impact"></div>
 <div class="turnStamp"><strong>01</strong><div><i>TURN</i><b></b></div></div>
 <div class="order"></div>
 <section class="foeHud"><div><small><span>NO. 0${s.day+1}　/　</span>${s.day===2?'BOSS':'ECHO'}</small><strong>${c.mob}</strong><em></em></div>
 ${meter('foeLife','#ff3036')}<footer><span>${places[c.place][0]}　/　${c.title}</span><b></b></footer></section>
 <aside class="intent"></aside>
 <div class="team"></div>
 <div class="deck">
  <section class="playerHud">
   <header><b>录音员</b><small>PLAYER　01</small><i>● REC</i></header>
   <div class="stat"><b>HP</b>${meter('life','#58f5d4')}<strong></strong><small>/100</small></div>
   <div class="stat"><b>SP</b>${meter('focus','#ffd333')}<strong></strong><small>/24</small></div>
  </section>
  <section class="tactical">
   <div class="preview" aria-live="polite"></div>
   <div class="commands"></div>
  </section>
  <div class="bottomline">
   <div class="utility"><button data-panel="intel"><kbd>R</kbd> 分析</button><button data-panel="log"><kbd>L</kbd> 记录</button><button data-panel="exit"><kbd>Esc</kbd> 撤离</button></div>
   <div class="log"></div>
  </div>
 </div>
 <div class="shade" hidden></div>`
 const $=sel=>root.querySelector(sel)
 $('.backdrop').style.backgroundImage='url('+art.plaza+')'
 root.addEventListener('pointerdown',init,{once:true})
 const launch=waves(root,reduced)
 const cards=titles.map((name,i)=>{
  const b=document.createElement('button')
  b.innerHTML=`<span><i>${i+1}</i>${glyph(i)}<b>${name}</b><small></small></span>`
  b.dataset.id=i
  b.onpointerenter=e=>{if(e.pointerType==='mouse')select(i)}
  b.onfocus=()=>{if(!touch)select(i)}
  b.onclick=e=>{
   if(busy||popup)return
   if((touch||e.pointerType==='touch')&&armed!==i){armed=i;select(i);return}
   act(i)
  }
  $('.commands').append(b)
  return b
 })
 function updateBars(n=q){
  meterSet(root,'foeLife',q.enemy,c.hp,n.enemy)
  meterSet(root,'life',q.hp,100,n.hp)
  meterSet(root,'focus',q.sp,24,n.sp)
 }
 function timeline(result){
  const order=$('.order')
  const ending=result&&!result.next.enemy
  const actors=ending?['我','终结']:result?.brk?['我','追','敌','我']:
   result?.duo?[q.extra?'追':'我','打断','我','敌']:[q.extra?'追':'我','敌','我','敌']
  const key=[q.turn,...actors].join()
  if(order.dataset.key===key)return
  order.dataset.key=key
  order.innerHTML='<small>行动预测</small>'+actors.map((label,n)=>{
   const foe=['敌','打断','终结'].includes(label)
   const heavy=label==='敌'&&intent(s.day,q.turn+Number(n===3)).heavy
   const end=label==='打断'||label==='终结'
   return '<div class="'+(foe?'foeSlot':'ourSlot')+(heavy?' heavy':'')+(end?' interrupted':'')+'"><img src="'+(foe?foes[s.day]:art.hero)+'"><b>'+(heavy?'重击':label)+'</b></div>'
  }).join('<i>›</i>')
 }
 function select(i,silent=false){
  if(busy||popup)return
  if(!silent&&selected!==i)fx()
  selected=i
  const result=resolve(s,q,i),form=formAt(s.day,q.turn)
  const unknown=i<3&&!q.extra&&!q.known.includes(form)
  cards.forEach((b,j)=>{
   b.classList.toggle('picked',j===i)
   b.setAttribute('aria-pressed',String(j===i))
  })
  const ability=courses[i]?.[0]||['普攻','防御','合奏'][i-3]
  let desc=''
  if(!result)desc=i===5?'共鸣达到 100 后可打断敌方并造成伤害':'专注不足，普攻或防御可回能'
  else if(unknown)desc='克制「'+courses[i][2]+'」 · '+phaseNotes[form]+'，命中弱点可追加行动'
  else{
   const n=result.next
   desc=[result.guard?'减伤 85%':(result.brk?'击破 ':result.duo?'打断 ':'伤害 ')+result.damage,
    result.loss?'受击 −'+result.loss+' HP':n.enemy?result.brk?'追加行动':'免受反击':'终结',
    result.heal?'回复 '+result.heal+' HP':'',
    result.boost||'',!n.hp?'危险！':''].filter(Boolean).join('　')
  }
  timeline(unknown?null:result)
  $('.preview').innerHTML='<b>'+ability+'</b><span>'+desc+'</span><i>'+(touch?(armed===i?'再点确认':'点按预览'):'← →　选招')+'</i>'
  updateBars(!result||unknown?q:result.next)
 }
 function redraw(){
  const f=formAt(s.day,q.turn),a=intent(s.day,q.turn),known=q.known.includes(f)
  root.classList.toggle('danger',q.hp<=30)
  root.classList.toggle('bonus',q.extra)
  $('.turnStamp strong').textContent=pad(q.turn)
  $('.turnStamp b').textContent=q.extra?'追加行动':'我方行动'
  $('.foeHud em').textContent=q.extra?'破绽':courses[f][2]
  $('.foeHud footer b').innerHTML='HP　'+q.enemy+' <small>/ '+c.hp+'</small>'
  $('.intent').className='intent'+(a.heavy?' heavy':'')
  $('.intent').innerHTML='<small>'+(a.heavy?'⚠ 重击预警':'敌方意图')+'</small><strong>'+a.name+'</strong><span>−'+a.damage+' HP</span>'
  $('.team').innerHTML=['林听','陆白'].map((name,i)=>`<button data-panel="intel" class="link${i}"><i></i><div>${name} <b>♥ ${s.bond[i]}</b><small>${i?'防御回能 +'+lu:'击破追击 +'+3*lin}</small></div></button>`).join('')
  const numbers=root.querySelectorAll('.stat strong')
  numbers[0].textContent=q.hp;numbers[1].textContent=q.sp
  $('.log').textContent=history.at(-1)?.detail||tells[f]
  cards.forEach((b,i)=>{
   const hint=known&&!q.extra&&f===i
   const available=!!resolve(s,q,i)
   b.classList.toggle('weak',hint)
   b.classList.toggle('notReady',!available)
   b.classList.toggle('charged',i===5&&available)
   b.setAttribute('aria-label',titles[i]+(available?'':' · 暂不可用'))
   b.querySelector('small').textContent=i===5?(available?'可以发动':'共鸣 '+q.resonance+'%'):i===4?'+'+(4+lu)+' SP':cost[i]
   if(i===5)b.style.setProperty('--charge',q.resonance+'%')
  })
  armed=-1
  select(q.extra?3:selected,true)
 }
 function close(){popup='';root.querySelectorAll('.deck,.team').forEach(x=>x.inert=false);$('.shade').hidden=true;$('.shade').replaceChildren()}
 function panel(type){
  if(busy)return
  if(type===popup){close();return}
  popup=type
  root.querySelectorAll('.deck,.team').forEach(x=>x.inert=true)
  const f=formAt(s.day,q.turn),shade=$('.shade')
  let html=''
  if(type==='intel'){
   html='<h2>'+c.mob+'　/　'+courses[f][2]+'</h2><p>'+tells[f]+'</p>'
   html+='<div class="analysisGrid">'+courses.map(([subject,skill,form,info],i)=>
    '<section class="'+(i===f?'current':'')+'"><b>'+form+'　×　'+skill+'</b><small>'+subject+'</small><p>'+info+'</p><small>'+
    (s.studied.includes(i)?(q.used.includes(i)?'已触发 · ':'已习得 · ')+electives[i].effect:'选修未习得 · '+electives[i].name)+'</small></section>').join('')+'</div>'
   html+='<p>击破后追加一次行动，期间不能再次击破。敌人每三回合重击，追加时可以防御。林听每级增加 3 点追击伤害，陆白每级增加 1 点初始专注与防御回能。</p><p>击破积累 35 共鸣，防御积累 25，其他攻击积累 15。满 100 时发动双轨合奏，造成 '+(46+2*(lin+lu))+' 点基础伤害并取消当次反击。</p>'
  }else if(type==='log'){
   html='<h2>战斗记录　/　'+q.actions+' 次行动</h2><p>'+c.reveal+'</p>'+history.slice().reverse().map(h=>'<p><b>TURN '+pad(h.turn)+'</b>　'+h.detail+'</p>').join('')
  }else html='<h2>确认撤离？</h2><p>'+(s.practice?'结束本场演练，返回选敌画面。':'返回黄昏的调查现场，本次战斗进度将重置。')+'</p>'
  shade.hidden=false
  shade.innerHTML='<div class="dossier"><header><b>'+({intel:'异闻分析',log:'磁带回放',exit:'撤离确认'}[type])+'</b><button data-panel="close">返回 ×</button></header><article>'+html+'</article></div>'
  if(type==='exit')btn('确认撤离',retreat,'red',shade.querySelector('article'))
  shade.querySelector('header button').focus({preventScroll:true})
 }
 root.addEventListener('click',e=>{
  if(popup&&!e.target.closest('.shade'))return
  const type=e.target.closest('[data-panel]')?.dataset.panel
  if(type==='close'||e.target===$('.shade'))close()
  else if(type)panel(type)
 })
 ui.battleKey=e=>{
  if(busy)return
  const key=e.key.toLowerCase()
  if(key==='escape'){popup?close():panel('exit');return}
  if(key==='r'||key==='l'){panel(key==='r'?'intel':'log');return}
  if(popup)return
  if(/^[1-6]$/.test(key))act(Number(key)-1)
  else if(key==='arrowleft'||key==='arrowright'){
   e.preventDefault();select((selected+(key==='arrowleft'?5:1))%6)
  }else if(['enter',' ','e'].includes(key)&&!e.target.closest('[data-panel]')){
   e.preventDefault();act(selected)
  }
 }
 function floating(side,label){
  const b=document.createElement('strong');b.className='hitValue '+side;b.textContent=label
  $('.impact').append(b)
  setTimeout(()=>b.remove(),800)
 }
 async function act(id){
  if(busy||popup)return
  select(id,true)
  const a=resolve(s,q,id);if(!a){fx();return}
  busy=true;root.classList.add('busy')
  const n=a.next
  history.push({turn:q.turn,detail:a.detail})
  $('.log').textContent=a.detail
  $('.preview span').textContent=(a.brk?'命中弱点！':a.guard?'架起防御':a.duo?'阻断敌方行动':titles[id]+'！')
  $('.preview i').textContent=''
  if(a.duo||a.brk){
   const cut=document.createElement('aside')
   cut.className='cutin '+(a.duo?'both':lin?'girl':'boy')
   cut.innerHTML='<div></div><b>'+titles[id]+'！</b><i>'+(a.duo?'DUET　/　同伴合奏':courses[id][0]+'　×　'+courses[id][2])+'</i>'
   root.append(cut);fx(3);await wait(625);cut.remove()
  }
  root.classList.add(a.guard?'bracing':'firing')
  meterSet(root,'focus',n.sp,24)
  if(!a.guard){
   launch(id);battleSound(id);await wait(255)
   $('.mob').classList.add('struck')
   floating('outgoing',(a.brk?'BREAK!  ':a.duo?'DUET!  ':'')+'−'+a.damage)
   meterSet(root,'foeLife',n.enemy,c.hp)
   if(a.heal)floating('recover','+'+a.heal)
   fx(2);await wait(310)
  }
  if(a.loss){
   $('.intent').classList.add('attacking')
   $('.mob').classList.add('rush');launch(a.guard?4:6)
   battleSound(a.guard?4:6);await wait(265)
   root.classList.add('receiving');floating('incoming',(a.guard?'GUARD  ':'')+'−'+a.loss)
   meterSet(root,'life',n.hp,100);await wait(395)
  }
  root.classList.remove('bracing','firing','receiving','busy')
  $('.mob').classList.remove('struck','rush')
  q=n;busy=false
  if(!q.enemy||!q.hp){finish();return}
  redraw()
 }
 function finish(){
  ui.battleKey=null
  const win=q.hp>0
  ui.innerHTML=`<div class="panel resultStage"><div class="resultArt"><img src="${win?art.hero:art.brace}"></div>
  <div class="resultText"><small>TRACK 0${s.day+1}　/　${c.mob}</small><h1>${win?'收录完成！':'磁带卡住了'}</h1>
  <div class="results">${[['回合',q.turn],['击破',q.breaks],['承伤',q.taken],['剩余 HP',q.hp]].map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')}</div>
  <p>${win?history.at(-1).detail:'敌人每三回合重击。利用防御或双轨合奏抵消大部分伤害。'}</p><div class="row"></div></div></div>`
  const row=ui.querySelector('.row')
  if(win){fx(3);btn(s.practice?'返回选敌':'播放磁带 ▶',won,'red',row)}
  if(!win||s.practice)btn(win?'再次演练':'重新挑战',()=>battle(s,ui,btn,retreat,won),win?'':'red',row)
  if(!win)btn(s.practice?'返回选敌':'返回校园',retreat,'',row)
 }
 redraw()
}
