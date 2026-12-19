// A per-slot marker stores only the camera shot or chapter and step.
// The actual money, decisions and semester stay in the normal replayable save.
const key=i=>'bnu.induction.'+i
export function checkpoint(slot,s,scene,unit=0,part=0){
 try{
   if(scene)localStorage.setItem(key(slot),JSON.stringify({seed:s.seed,scene,unit,part}))
   else localStorage.removeItem(key(slot))
 }catch{}
}
export function pendingLesson(slot,s){
 if(s.t>1||s.free)return null
 try{
   const saved=JSON.parse(localStorage.getItem(key(slot)))
   if(saved===s.seed&&s.t===0)return {scene:'guide',unit:0,part:0}
   if(!saved||saved.seed!==s.seed)return null
   if(s.t===1)return saved.scene==='bye'?saved:{scene:'guide',unit:7,part:2}
   if(saved.scene==='intro')return {scene:'intro',unit:[0,1,2].includes(saved.unit)?saved.unit:0}
   if(saved.scene==='guide'&&Number.isInteger(saved.unit)&&saved.unit>=0&&saved.unit<=7&&Number.isInteger(saved.part)&&saved.part>=0&&saved.part<10)return saved
   return {scene:'guide',unit:0,part:0}
 }catch{return null}
}
export function confirmRestart(reset,practice){
 const box=document.createElement('dialog')
 box.id='lesson-reset'
 box.setAttribute('aria-labelledby','restart-title')
 box.innerHTML='<section><small>就任指导　/　第一学期</small><h2 id="restart-title">重新开始教学？</h2>'+
   '<p>老校长会从交接仪式重新讲起。'+(practice?'只重置这次练习，原来的校园存档不会改变。':'本次教学安排的建设、聘任和经费将重置。保留难度、办学方向和其他档案。')+'</p>'+
   '<div><button class="btn quiet" data-teach="stay" autofocus>继续教学</button><button class="btn" data-teach="again">确认重开</button></div></section>'
 document.body.append(box)
 box.oncancel=e=>{e.preventDefault();box.close()}
 box.addEventListener('close',()=>{box.remove();if(box.returnValue==='again')reset()},{once:true})
 box.onclick=e=>{const btn=e.target.closest('button');if(btn)box.close(btn.dataset.teach)}
 box.showModal()
 return box
}
