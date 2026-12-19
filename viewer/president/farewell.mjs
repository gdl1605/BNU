import {schoolName,motto} from './university.mjs'
import {missions} from './missions.mjs'
import {icon} from './art.mjs'

const wishes=[
 '多听听不同院系的声音，许多好课，就是老师们在路上聊出来的。',
 '给年轻人留一张安静的实验桌，也给他们时间，慢慢把问题想明白。',
 '下次听试讲时，记得坐到最后一排，看看每个孩子能不能听懂。',
 '把世界请进课堂，也让从这里走出去的学生记得回家的路。',
 '食堂的热汤、宿舍的灯，都是同学们许多年后还会说起的事。'
]
export function memories(s){
 const first=s.history[0]?.oldRank??18
 const built=s.history.reduce((n,h)=>n+h.plan.length+Number(!!h.plot),0)
 const hires=s.history.filter(h=>h.job>0&&h.job<=9).length
 const graduates=s.people.graduates.toLocaleString('zh-CN')
 const highlights=[
   hires&&['引进教授',hires+' 人次'],
   s.acad.grants&&['结项课题',s.acad.grants+' 项'],
   s.acad.papers&&['发表论文',s.acad.papers+' 篇'],
   s.people.fairs&&['社团开放日',s.people.fairs+' 次'],
   ['在校学生',s.history.at(-1).count.toLocaleString('zh-CN')+' 人'],
   ['教学质量',s.stats[1]+' 分'],['师生满意度',s.stats[5]+'%']
 ].filter(Boolean).slice(0,3)
 const best=Math.max(...s.steps)
 const route=s.steps[s.route]===best?s.route:s.steps.indexOf(best)
 const rankLine=s.rank===1?'这一届的第一名，留在校史里就好。':s.rank<=5?'走到了全国前五，更要常去教室里坐坐。':
   s.rank<first?'这些年，我们往前走了 '+(first-s.rank)+' 名。':'还有些没办完的事，我都写在了最后一页。'
 const memory=s.levels[1]>1?'十年前，有个同学问我，图书馆能不能再添些座位。如今每次经过，我都会往窗里看一眼。':
   s.acad.grants?'最难忘的是第一个课题结项那晚。实验室的灯熄得很迟，老师们却比平时更有精神。':
   '记得上任那天，老校长就在这儿等我。十年过去，今天换我来等你了。'
 return [
  ['十载春秋',schoolName+' · 2026 至 2036 年',[
   ['全国排名','第 '+first+' 名 → 第 '+s.rank+' 名'],['建成项目',built+' 项'],['毕业生',graduates+' 人']]],
  ['京师广场 · 你对继任者说',memory,highlights],
  ['校务交接簿 · 最后一页','这把钥匙，我保管了十年。如今，交给你了。'],
  ['临别寄语 · '+missions[route][0],rankLine+wishes[route]],
  [schoolName,motto]
 ]
}
const lengths=[5.4,5.6,5,6.8,8.3]
const stillTime=[2.1,3.6,2.04,3.13,6.7]
export function playFarewell(map,s,audio,title,onEnd){
 const chapters=memories(s)
 const root=document.createElement('section')
 root.id='farewell'
 root.setAttribute('role','region');root.setAttribute('aria-label','任期交接')
 root.innerHTML='<div class="film-header"><span>'+icon('school',19)+' 京师校长 <i></i> 任期交接</span><div><button data-film="pause">暂停</button><button data-film="skip">跳过交接</button></div></div>'+
   '<div class="paper-key" aria-hidden="true"><b>校务交接簿</b><i></i></div>'+
   '<div class="closing-copy" aria-live="polite"></div>'+
   '<div class="film-foot"><span></span><div class="scene-line" aria-hidden="true">'+chapters.map(()=>'<i><b></b></i>').join('')+'</div><button data-film="next"></button></div>'
 const game=document.getElementById('game')
 const body=document.body
 body.classList.add('in-story');game.append(root)
 const get=action=>root.querySelector('[data-film="'+action+'"]')
 const next=get('next'),pause=get('pause'),skip=get('skip')
 const tracks=[...root.querySelectorAll('.scene-line b')],caption=root.querySelector('.closing-copy')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const timeline={index:0,time:0,clock:0,still}
 let index=0,elapsed=0,id=0,prev=null,ended=false,paused=still,signed=false
 function draw(){
   const [titleText,line,fields]=chapters[index]
   root.dataset.shot=String(index)
   root.querySelector('.film-foot span').textContent='0'+(index+1)+' / 05'
   caption.innerHTML='<b>'+titleText+'</b><p>'+line+'</p>'+(fields?
     '<dl>'+fields.map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>':'')
   if(!still&&index!==4)caption.animate?.([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:480})
   next.innerHTML=(index===4?'查看总结':'下一幕')+icon('chev',15)
   timeline.index=index;timeline.time=still?stillTime[index]:0
   elapsed=0;prev=null
   for(let j=0;j<tracks.length;j++)tracks[j].style.transform='scaleX('+Number(j<index||still&&j===index)+')'
   map.scene('cue',index)
   if(index===4){title.duck(4200);audio.cue('bell')}
   if(still&&index===2)audio.cue('sign')
 }
 function finish(quiet=false){
   if(ended)return
   ended=true;cancelAnimationFrame(id)
   document.removeEventListener('keydown',keys,true)
   document.removeEventListener('visibilitychange',visibility)
   map.scene('stop');audio.cut();title.duck(0)
   root.remove();body.classList.remove('in-story')
   onEnd(quiet)
 }
 function advance(){
   if(index===4)return finish()
   index++;draw()
 }
 function tick(now){
   if(paused||ended||document.hidden)return
   if(prev!==null){
     const dt=Math.max(0,Math.min(.14,(now-prev)/1000))
     elapsed+=dt;timeline.clock+=dt
   }
   prev=now
   if(elapsed>=lengths[index])advance()
   if(ended)return
   timeline.time=elapsed
   if(index===2&&!signed&&elapsed>=2.2){signed=true;audio.cue('sign')}
   tracks[index].style.transform='scaleX('+elapsed/lengths[index]+')'
   id=requestAnimationFrame(tick)
 }
 function visibility(){
   prev=null;cancelAnimationFrame(id)
   if(!paused&&!document.hidden)id=requestAnimationFrame(tick)
 }
 function toggle(){
   if(still)return
   paused=!paused;pause.textContent=paused?'继续':'暂停'
   root.style.setProperty('--film-state',paused?'paused':'running')
   if(paused)audio.cut()
   visibility()
 }
 function keys(e){
   if(e.altKey||e.metaKey||e.ctrlKey)return
   if(!['Escape','ArrowRight',' '].includes(e.key))return
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat)return
   if(e.key==='Escape')finish()
   else if(e.key==='ArrowRight'||still)advance()
   else toggle()
 }
 pause.hidden=still;pause.onclick=toggle
 skip.onclick=()=>finish();next.onclick=advance
 document.addEventListener('keydown',keys,true)
 document.addEventListener('visibilitychange',visibility)
 map.scene('farewell',timeline);draw();visibility()
 next.focus({preventScroll:true})
 return finish
}
