import {motto} from './university.mjs'
import {icon} from './art.mjs'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const awards=[[1,'首次位列全国第一'],[3,'首次跻身全国前三'],[5,'首次跻身全国前五'],[10,'首次跻身全国前十']]
export function headline(s){
 const h=s.history.at(-1)
 const victory=s.t===20&&!s.free&&s.rank===1
 const record=awards.find(([cut])=>h.rank<=cut&&h.oldRank>cut&&!s.history.slice(0,-1).some(x=>x.rank<=cut))
 if(victory||record)return ['gold',victory?'十年校务纪念':record[1],'win']
 if(h.dispatch?.stage===3)return ['risk','请留意校务通报','warn']
 if(h.dispatch?.stage===4)return ['good','校务来信 · 问题已缓解','finish']
 if(h.rank>h.oldRank)return ['risk','排名回落 · 关注办学短板','warn']
 if(h.academic?.includes('结题'))return ['rare','科研专刊 · 课题结项','rare']
 if(h.oldRank>h.rank)return ['rare','模拟排名 · 上升 '+(h.oldRank-h.rank)+' 名','rise']
 if(h.dispatch?.story)return ['good',h.dispatch.story[0],h.dispatch.story[2]<0?'fund':'rare']
 if(h.plan.length||h.plot)return ['good','工程竣工 · 校园焕新','finish']
 if(h.job&&h.job<=9)return ['good','新教授到岗','finish']
 if(h.change>0)return ['base','经费结余增加','fund']
 return ['base','校务归档','ok']
}
let timer,card
export function receipt(name,info,tier='base',img='check'){
 if(document.body.classList.contains('guided'))return
 clearTimeout(timer);card?.remove()
 const modal=document.getElementById('modal')
 card=document.createElement('div')
 card.className='receipt tier-'+tier
 card.setAttribute('role','status')
 const seal=img==='cap'?'聘书':img==='build'&&tier==='good'?'核准':tier==='risk'?'提示':img==='book'?'立项':'已阅'
 card.innerHTML='<span>'+seal+'</span><div><b></b><small></small></div>'
 card.querySelector('b').textContent=name
 card.querySelector('small').textContent=info
 ;(modal.open?modal:document.getElementById('game')).append(card)
 timer=setTimeout(()=>card.remove(),1840)
}
export function honour(modal,s,mixer,title){
 clearTimeout(timer);card?.remove()
 const [tier,label,sound]=headline(s)
 const h=s.history.at(-1),box=modal.querySelector('.ribbon'),gold=tier==='gold'
 const great=gold||tier==='rare'
 title.duck(gold?3400:1400);mixer.cue(sound)
 box.dataset.tier=tier
 const special=h.academic?.includes('结题')
 const paper=gold||special||h.t%2&&tier!=='risk'
 const mast=tier==='risk'?'校务通报':paper?'模拟校报':'学期纪要'
 box.querySelector('.token')?.remove()
 box.insertAdjacentHTML('afterbegin','<div class="honour-line"><b>'+mast+'</b><span>'+label+'</span></div>')
 const result=box.querySelector('h2')
 if(gold){
   result.textContent='我校位列全国第 '+h.rank+' 名'
   box.querySelector('p').textContent=motto
 }
 if(special&&h.t%2===0&&!gold)result.textContent=h.academic.split('，')[0]
 if(gold&&!s.history.slice(0,-1).some(x=>x.rank<=10)){
   box.insertAdjacentHTML('afterend','<div class="old-letter"><b>老校长来信</b>今日读到校报，得知学校又向前迈了一步，甚感欣慰。当年交到你手里的那串钥匙，如今看来，交对了人。<small>—— 老校长</small></div>')
 }
 if(reduced())return
 const target=box.querySelector('.ascend b:last-child')
 const stop=()=>{
   if(target)target.textContent=h.rank
   for(const a of box.getAnimations({subtree:true}))a.finish()
   box.querySelector('.fast-forward')?.remove()
 }
 if(target)target.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:610,easing:'ease-out'})
 if(great&&!document.body.classList.contains('guided')){
   const skip=document.createElement('button')
   skip.className='fast-forward';skip.setAttribute('aria-label','跳过揭榜')
   skip.innerHTML=icon('next',15)
   skip.onclick=()=>{stop();mixer.cut();title.duck(0)}
   box.append(skip);setTimeout(()=>skip.remove(),2500)
 }
}
