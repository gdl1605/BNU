// Mouse capture is scoped to an active desktop walk. Browser menus, the
// tutorial, dialogs, touch controls and the overview never need a lock.
export function mouseLook(canvas,inWalk,rotate,leave,stop){
 const body=document.body,modal=document.getElementById('modal')
 const touch=matchMedia('(pointer: coarse)')
 let alt=false,suspended=false,touching=touch.matches,aiming=false
 let owned=false,unlocking=false,requesting=false,ignoreWarp=false
 function allowed(){
   return inWalk()&&!alt&&!suspended&&!modal.open&&!document.hidden&&
     !touching&&!body.classList.contains('guided')&&!body.classList.contains('in-story')
 }
 function release(){
   if(document.pointerLockElement===canvas&&!unlocking){
     unlocking=true
     document.exitPointerLock()
   }
 }
 function capture(){
   if(document.pointerLockElement||requesting||unlocking||!canvas.requestPointerLock)return
   requesting=true
   try{
     // If a browser needs a new click, ordinary mouse motion is still
     // handled below. Clicking on the campus can then restore full rotation.
     canvas.requestPointerLock()?.catch(()=>{requesting=false})
   }catch{requesting=false}
 }
 function sync(){
   aiming=allowed()
   body.classList.toggle('free-look',aiming)
   if(aiming)capture()
   else release()
 }
 document.addEventListener('pointerlockerror',()=>{requesting=false})
 document.addEventListener('pointerlockchange',()=>{
   const was=owned,explicit=unlocking
   owned=document.pointerLockElement===canvas
   requesting=false
   if(owned){
     if(!allowed())release()
     else ignoreWarp=false
   }else{
     unlocking=false
     if(explicit&&allowed())capture()
     else if(was&&!explicit&&allowed()&&document.hasFocus())leave()
   }
 })
 window.addEventListener('keydown',e=>{
   if(e.key!=='Alt'||!inWalk()||e.ctrlKey||e.metaKey)return
   if(!modal.open)e.preventDefault()
   if(!alt){alt=true;stop();sync()}
 },true)
 window.addEventListener('keyup',e=>{
   if(e.key!=='Alt'||!alt)return
   e.preventDefault();alt=false;ignoreWarp=true;sync()
 },true)
 document.addEventListener('mousemove',e=>{
   if(!aiming||!allowed()||e.altKey||e.ctrlKey||e.metaKey||unlocking)return
   if(ignoreWarp){ignoreWarp=false;return}
   if(e.movementX||e.movementY)rotate(e.movementX,e.movementY,false)
 },true)
 document.addEventListener('pointerdown',e=>{
   touching=e.pointerType==='touch'||e.pointerType==='pen'
   if(!inWalk())return
   if(e.target===canvas)suspended=false
   if(touching||e.target===canvas)sync()
 },true)
 function pause(){suspended=true;alt=false;stop();sync()}
 function resume(){
   suspended=false
   if(inWalk()){ignoreWarp=true;sync()}
 }
 window.addEventListener('blur',pause)
 window.addEventListener('focus',resume)
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
 new MutationObserver(()=>{
   if(modal.open)stop()
   sync()
 }).observe(modal,{attributes:true,attributeFilter:['open']})
 return {
   change(){
     if(!inWalk()){alt=false;suspended=false}
     sync()
   },
   get holding(){return alt},
   get aiming(){return aiming},
   get touch(){return touching}
 }
}
