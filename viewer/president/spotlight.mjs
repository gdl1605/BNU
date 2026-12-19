// One non-interactive veil follows the current step. Keep it inside an open
// dialog so focus, scrolling and hit testing stay with the original controls.
export function spotlight(game,modal,board,map){
 const veil=document.createElement('div'),site=document.createElement('button')
 veil.className='lesson-veil';veil.setAttribute('aria-hidden','true')
 site.id='lesson-library'
 site.dataset.action='select';site.dataset.id='1'
 site.innerHTML='<span>图书馆 · 查看</span>'
 site.setAttribute('aria-label','查看图书馆建设方案')
 let target,root,release,frame=0,until=0
 const watch=new ResizeObserver(()=>sync())
 function align(){
   frame=0
   if(!target?.isConnected||target===site)return
   const r=target.getBoundingClientRect(),v=veil.getBoundingClientRect()
   const scroller=target.closest('article,#drawer')
   const clip=scroller?.getBoundingClientRect()||v
   const left=Math.max(v.left,clip.left,r.left-5)-v.left
   const right=Math.min(v.right,clip.right,r.right+5)-v.left
   const top=Math.max(v.top,clip.top,r.top-5)-v.top
   const bottom=Math.min(v.bottom,clip.bottom,r.bottom+5)-v.top
   if(right>left&&bottom>top){
     const a=Math.min(14,(bottom-top)/2,(right-left)/2)
     // Rounded cut-out. Scroll changes the hole, never the button itself.
     const hole='M '+(left+a)+' '+top+' H '+(right-a)+' Q '+right+' '+top+' '+right+' '+(top+a)+
       ' V '+(bottom-a)+' Q '+right+' '+bottom+' '+(right-a)+' '+bottom+' H '+(left+a)+
       ' Q '+left+' '+bottom+' '+left+' '+(bottom-a)+' V '+(top+a)+' Q '+left+' '+top+' '+(left+a)+' '+top+' Z'
     veil.style.clipPath='path(evenodd, "M0 0 H'+v.width+' V'+v.height+' H0 Z '+hole+'")'
   }else veil.style.clipPath='none'
   if(performance.now()<until)sync()
 }
 function sync(){if(!frame&&target&&target!==site)frame=requestAnimationFrame(align)}
 function locate({x,y,w,h}){
   site.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px'
   veil.style.maskImage='radial-gradient(ellipse '+w*.84+'px '+h*.82+'px at '+x+'px '+y+'px,transparent 58%,#000 98%)'
 }
 function clear(){
   cancelAnimationFrame(frame);frame=0
   watch.disconnect();root?.removeEventListener('scroll',sync,true)
   release?.();release=null
   site.remove();veil.remove();veil.removeAttribute('style')
   document.body.classList.remove('lesson-site')
   target=null
 }
 function attach(){
   game.append(site)
   document.body.classList.add('lesson-site')
   return site
 }
 function show(el){
   target=el;root=modal.open?modal:game
   root.append(veil)
   if(el===site){
     release=map.showcase(1,locate)
     return
   }
   watch.observe(target);watch.observe(root);watch.observe(board)
   root.addEventListener('scroll',sync,true)
   until=performance.now()+320
   sync()
 }
 return {clear,show,attach,sync}
}
