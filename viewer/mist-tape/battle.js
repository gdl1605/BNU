import {courses,cases,electives} from './story.js'
import {fx} from './audio.js'
export function battle(s,ui,btn,retreat,won){
 const used=new Set()
 let scanned=!!s.perfect
 const c=cases[s.day], [lin,lu]=s.bond
 let hp=100,sp=9+lu+s.perfect*3+(s.bonus||0),enemy=c.hp,turn=1,extra=false,weak=s.day,log=c.reveal,locked=false
 const patterns=[[0,0,0],[1,0,1],[2,1,0,2,0,1]]
 const hints=['剪去上下文，只留下半句话。','持续的单频嗡鸣遮住人声。','厚重铜壳以固有频率振动。']
 const hit=()=>turn%3===0?54+s.day*3:16+s.day*4
 function draw(){
 ui.innerHTML=`<div class="fight">
 <div class="sunburst"></div><div class="orb"></div>
 <div class="enemy"><div class="mob"><img src="${TAPE_MEDIA['m'+s.day]}"></div></div>
 <div class="enemyName"><small>NO. 0${s.day+1}　/　${extra?'BREAK !':'TURN '+String(turn).padStart(2,'0')}</small>
 <h2>${c.mob}</h2><div class="bar"><i style="width:${enemy/c.hp*100}%"></i></div>${enemy} / ${c.hp}</div>
 <div class="affinity"><b>${extra?'破绽　/　追加行动':'形态　/　'+courses[weak][2]}</b><p>${extra?'这次行动不会再次触发击破。':hints[weak]}</p>
 <strong>${turn%3===0?'蓄力重击':'攻击预告'}　−${hit()} HP</strong></div>
 <div class="commands"></div>
 <div class="vitals"><b>我　/　录音员</b><div>HP　${hp} <span>SP　${sp}</span></div><div class="bar"><i style="width:${hp}%"></i></div></div>
 <div class="log">${log}</div><button class="leave">撤离</button></div>`
 ui.querySelector('.leave').onclick=()=>{if(!locked)retreat()}
 const root=ui.querySelector('.commands')
 const add=(txt,desc,id)=>btn('<b>'+(id+1)+'</b> '+txt+' <small>'+desc+'</small>',()=>act(id),'',root)
 courses.forEach(([name,skill,type],i)=>{
 let b=add(skill,name+' · 3 SP',i);b.disabled=sp<3;b.title=courses[i][3];b.setAttribute('aria-label',skill+' · 克制'+type);if(!extra&&s.studied.includes(i)&&!used.has(i))b.querySelector('small').textContent+=' ★'
 if(!extra&&scanned&&weak===i)b.classList.add('clue')
 })
 add('普通攻击','回 2 SP',3);add('防御','减伤 85% · 回能',4)
 }
 function act(id){
 if(locked)return;locked=true
 const guard=id===4,breaks=id===weak&&!extra,bonus=extra
 const proc=breaks&&(id!==0||hp<100)&&s.studied.includes(id)&&!used.has(id)
 let damage=guard?0:id===3?16:breaks?36+lin*3:13
 if(bonus&&!guard)damage+=12
 sp=Math.min(24,sp+(id<3?-3:guard?4+lu:2))
 if(proc){
  used.add(id)
  if(id===0)hp=Math.min(100,hp+20)
  if(id===1)sp=Math.min(24,sp+5)
  if(id===2)damage+=24
 }
 enemy=Math.max(0,enemy-damage)
 let lose=breaks||!enemy?0:guard?Math.ceil(hit()*.15):hit()
 hp=Math.max(0,hp-lose)
 log=(breaks?courses[id][1]+'击破！'+(lin?'林听追击 +'+lin*3+'。':''):guard?'及时防御。':bonus?'追加攻击！':id<3?'课程未克制。':'普通攻击。')+(damage?'造成 '+damage+' 伤害。':'')+(lose?'受到 '+lose+' 伤害。':'')
 if(proc)log+=' ★ '+electives[id].skill
 const pop=document.createElement('div');pop.className='damage'
 pop.textContent=guard?'GUARD':(breaks?'BREAK ! ':'')+'−'+damage
 ui.querySelector('.fight').append(pop)
 if(!guard)ui.querySelector('.mob').classList.add('struck')
 fx(2)
 if(breaks){
  scanned=false;extra=true;setTimeout(()=>fx(3),140)
  const cut=document.createElement('aside')
  cut.className='cutin '+(lu>lin||lu===lin&&turn%2===0?'boy':'girl')
  cut.innerHTML='<div></div><b>'+courses[id][1]+'！</b><i>'+courses[id][0]+'　×　'+courses[id][2]+'</i>'
  ui.querySelector('.fight').append(cut)
 }
 else if(enemy&&hp){turn++;extra=false;const seq=patterns[s.day];weak=seq[(turn-1)%seq.length]}
 setTimeout(()=>{
 locked=false
 if(!enemy||!hp){
 ui.innerHTML=`<div class="panel"><h1>${hp?'收录完成！':'磁带卡住了'} <small>${hp?'TRACK 0'+(s.day+1):'REWIND'}</small></h1><h2>${c.mob}　/　${turn} 回合</h2><p>${hp?log:'每三回合会遭遇重击。击破后也要留意攻击预告，追加行动可以用来防御。'}</p><div class="row"></div></div>`
 if(hp){fx(3);btn('播放磁带 ▶',won,'red',ui.querySelector('.row'))}
 else{btn('重新挑战',()=>battle(s,ui,btn,retreat,won),'red',ui.querySelector('.row'));btn('返回校园',retreat,'',ui.querySelector('.row'))}
 }else draw()
 },breaks?860:520)
 }
 draw()
}
