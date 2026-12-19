import {icon} from './art.mjs'

const script=[
 ['开学日 · 京师广场','欢迎来到北师大！听见钟声了吗？每年新生报到，我都喜欢到主楼前站一会儿。','走近老校长'],
 ['主楼前 · 老校长','看见那边抱着书的同学了吗？昨天她问我，这学期图书馆能不能多添几个座位。','听他讲下去'],
 ['交接簿 · 第一页','这是校园的钥匙，还有我这些年记下的师生来信。第一封，就从图书馆的座位读起吧。','接过交接簿'],
 ['老校长 · 临别寄语','办学的成绩，写在榜单上，也写在学生每天走的路上。往后，这所学校就交给你了。','开始任期']
]

export function playIntro(map,done,{first=0,last=3}={}){
 const root=document.createElement('section')
 root.id='handover'
 root.setAttribute('aria-label','上任交接')
 root.innerHTML='<div class="scene-place">'+icon('school',18)+' 北京师范大学　·　海淀校园</div><button data-scene="skip">跳过剧情 '+icon('next',15)+'</button><div class="scene-caption"><div aria-live="polite"><b></b><p></p></div><button data-scene="next"></button></div>'
 const game=document.getElementById('game')
 game.append(root);document.body.classList.add('in-story')
 const next=root.querySelector('[data-scene=next]')
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 let i=first,closed=false
 map.scene('begin',still)
 function draw(){
   const [where,dialogue,action]=script[i]
   root.dataset.shot=String(i)
   root.querySelector('b').textContent=where
   root.querySelector('p').textContent=dialogue
   next.innerHTML=action+icon('chev',17)
   map.scene('cue',i)
 }
 function finish(skipped){
   if(closed)return
   closed=true
   document.removeEventListener('keydown',keys,true)
   map.scene('stop');root.remove();document.body.classList.remove('in-story')
   done(skipped)
 }
 function step(){if(i===last)finish(false);else{i++;draw()}}
 function keys(e){
   if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(true)}
   else if(e.key==='ArrowRight'||e.key==='Enter'&&document.activeElement!==root.querySelector('[data-scene=skip]')){
     e.stopImmediatePropagation();e.preventDefault();step()
   }
 }
 document.addEventListener('keydown',keys,true)
 root.querySelector('[data-scene=skip]').onclick=()=>finish(true)
 next.onclick=step
 draw();next.focus({preventScroll:true})
}
