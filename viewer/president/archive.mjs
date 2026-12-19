import {journalView,bindJournal} from './legacy.mjs'
import {restore,money} from './sim.mjs'

// Imported open-ended saves remain readable, including records after semester 20.
// A snapshot is taken only when the owner deliberately reuses a legacy slot.
const key=i=>'bnu.president.museum.'+i
export function keepOld(i,raw){
 if(!raw)return
 let parsed
 try{parsed=JSON.parse(raw)}catch{return}
 if(parsed?.free===true)localStorage.setItem(key(i),raw)
}
export function kept(i){
 try{
   const raw=localStorage.getItem(key(i))
   if(raw&&JSON.parse(raw).free===true)return restore(JSON.parse(raw))
 }catch{}
 return null
}
export function oldCard(i){
 const file=kept(i)
 if(!file)return ''
 return '<button class="past-slot" data-action="archive" data-id="'+i+'">旧档 '+(i+1)+' · '+file.t+' 学期 <span>只读回顾　›</span></button>'
}
export function archive(i,file,show,modal,cta){
 if(!file?.free)return
 const heading='<div class="mandate legacy-mandate"><div><small>校史存档 '+(i+1)+'　/　只读</small><b>全国第 '+file.rank+' 名</b><span>经费结余 '+money(file.cash)+'　·　引进教师 '+file.acad.staff.length+' 人在岗</span></div></div>'
 show('旧档回顾','history',heading+journalView(file),cta('slots','返回存档','undo','quiet')+cta('close','完成','check'),true)
 bindJournal(modal,file)
}
