import {schoolName} from './university.mjs'
import {icon} from './art.mjs'

const script=[
 ['开学日 · 京师广场','欢迎来到'+schoolName+'！听见钟声了吗？每年新生报到，我都喜欢到主楼前站一会儿。','走近老校长'],
 ['主楼前 · 老校长','看见那边抱着书的同学了吗？她问我，图书馆能不能多添座位。','听他讲下去'],
 ['交接簿 · 第一页','这是校园的钥匙，还有一本交接簿。我陪你办完第一个学期。咱们先从图书馆的座位说起。','接过交接簿'],
 ['老校长 · 临别寄语','往后十年，常和老师、同学们坐坐。等我回来看你，可得给我讲讲他们的故事。学校就交给你了。','接手校园']
]

export function playIntro(map,done,{first=0,last=3,progress=()=>{}}={}){
 const root=document.createElement('section')
 root.id='handover'
 root.setAttribute('aria-label','上任交接')
 root.innerHTML='<div class="scene-place">'+icon('school',18)+' '+schoolName+'　·　海淀校园</div><div class="scene-caption"><div aria-live="polite"><b></b><p></p></div><button data-scene="next"></button></div>'
 const game=document.getElementById('game')
 game.append(root);document.body.classList.add('in-story')
 const next=root.querySelector('[data-scene=next]')
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 let i=first,closed=false
 map.scene('begin',still)
 function draw(){
   progress(i)
   const [where,dialogue,action]=script[i]
   root.dataset.shot=String(i)
   root.querySelector('b').textContent=where
   root.querySelector('p').textContent=dialogue
   next.innerHTML=action+icon('chev',17)
   map.scene('cue',i)
 }
 function finish(){
   if(closed)return
   closed=true
   document.removeEventListener('keydown',keys,true)
   map.scene('stop');root.remove();document.body.classList.remove('in-story')
   done()
 }
 function step(){if(i===last)finish();else{i++;draw()}}
 function keys(e){
   if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation()}
   else if(e.key==='ArrowRight'||e.key==='Enter'){
     e.stopImmediatePropagation();e.preventDefault();step()
   }
 }
 document.addEventListener('keydown',keys,true)
 next.onclick=step
 draw();next.focus({preventScroll:true})
}
