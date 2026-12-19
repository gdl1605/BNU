import {prefs,pretty} from './options.mjs'

// Keycaps and the keyboard handler share one binding, including old custom layouts.
export function promptKey(el,action,title,verb){
 const label=document.createElement('span'),key=document.createElement('kbd')
 label.textContent=title
 key.textContent=pretty(prefs.keys[action])
 el.replaceChildren(label,key,document.createTextNode(verb))
 el.setAttribute('aria-label',title+'，'+key.textContent+' '+verb)
 el.dataset.binding=action
}
export function relabel(holder){
 for(const el of holder.querySelectorAll('[data-binding]')){
   const code=pretty(prefs.keys[el.dataset.binding])
   el.querySelector('kbd').textContent=code
   el.setAttribute('aria-label',el.firstElementChild.textContent+'，'+code+' '+el.lastChild.textContent)
 }
}

const actions='article button[data-action]:not(:disabled),footer button[data-action]:not(:disabled)'
const nav=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
export function walkMenu(modal,active){
 modal.onkeydown=null
 if(!active||modal.querySelector('.optgroup,input,textarea,select')||!modal.querySelector(actions))return
 const cue=document.createElement('div')
 cue.className='walk-keys'
 cue.innerHTML='<span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 确认</span><span><kbd>Esc</kbd> 返回</span>'
 modal.append(cue)
 function choices(){return Array.from(modal.querySelectorAll(actions)).filter(b=>b.getClientRects().length)}
 function focus(b){
   if(!b)return
   b.focus({preventScroll:true})
   b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 if(!matchMedia('(pointer: coarse)').matches)focus(choices()[0])
 modal.onkeydown=e=>{
   if(!modal.open||e.ctrlKey||e.metaKey||e.altKey)return
   const arrow=nav.indexOf(e.key)
   if(arrow<0&&e.key!=='Enter'&&e.key!=='Escape')return
   e.preventDefault();e.stopPropagation()
   if(e.repeat&&arrow<0)return
   if(e.key==='Escape'){modal.close();return}
   const all=choices(),i=all.indexOf(document.activeElement)
   if(e.key==='Enter'){
     if(e.target.closest('button'))e.target.closest('button').click()
     else focus(all[0])
     return
   }
   const n=all.length
   if(n)focus(all[i<0?0:(i+(arrow<2?-1:1)+n)%n])
 }
}
