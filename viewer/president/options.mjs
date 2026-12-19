const defaults={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',sprint:'ShiftLeft',switch:'KeyV',talk:'KeyF',visit:'KeyE',home:'KeyR',map:'KeyM'}
const names={forward:'前进',back:'后退',left:'向左',right:'向右',sprint:'快跑',switch:'切换人称',talk:'与师生交谈',visit:'建筑建设',home:'回到广场',map:'返回俯瞰'}
const enabled=code=>/^(Key[A-Z]|Digit[0-9]|ShiftLeft|ShiftRight|Space)$/.test(code)
export const pretty=code=>({ShiftLeft:'左 Shift',ShiftRight:'右 Shift',Space:'空格'}[code]||code.replace(/^Key|^Digit/,''))
const key='bnu.president.controls'
export const prefs={keys:{...defaults},volume:65,music:50,ambience:45,ui:60,events:65,mouse:100,touch:100}
try{
 const o=JSON.parse(localStorage.getItem(key)||'{}')
 for(const k of ['volume','music','ambience','ui','events','mouse','touch']){
   const view=k==='mouse'||k==='touch'
   if(Number.isInteger(o[k])&&o[k]>=(view?25:0)&&o[k]<=(view?250:100))prefs[k]=o[k]
 }
 // Older saves had nine bindings. Preserve them even when F was reassigned.
 if(o.keys&&!o.keys.talk){
   const taken=new Set(Object.values(o.keys))
   o.keys.talk=[...'FGTHJKLYUIOP'].map(k=>'Key'+k).find(code=>!taken.has(code))
 }
 const codes=Object.keys(defaults).map(a=>o.keys?.[a])
 if(new Set(codes).size===codes.length&&codes.every(enabled))Object.keys(defaults).forEach(k=>prefs.keys[k]=o.keys[k])
}catch{}
export function controls(sound){
 const slider=(key,title,low,high)=>`<label class="slider"><span>${title}</span><input data-pref="${key}" type="range" min="${low}" max="${high}" step="5" value="${prefs[key]}"><output>${prefs[key]}%</output></label>`
 return `<section class="optgroup">
 <div class="opt-title"><b>声音设置</b><button data-action="sound" aria-pressed="${sound}">${sound?'音效已开启':'音效已关闭'}</button></div>
 ${slider('volume','总音量',0,100)}
 ${slider('music','背景音乐',0,100)}${slider('ambience','校园环境',0,100)}
 ${slider('ui','操作音效',0,100)}${slider('events','事件音效',0,100)}
 <div class="listen"><button data-listen="stamp">试听盖章</button><button data-listen="win">试听校钟</button><button data-listen="warn">试听预警</button></div>
 <div class="opt-title"><b>视角灵敏度</b></div>
 ${slider('mouse','鼠标转向',25,250)}${slider('touch','触屏转向',25,250)}
 <div class="opt-title"><b>漫游键位</b><button data-default>恢复默认键位</button></div>
 <div class="keygrid">${Object.keys(defaults).map(k=>`<button data-key="${k}">${names[k]}<kbd>${pretty(prefs.keys[k])}</kbd></button>`).join('')}</div>
 <p id="keyTip">按头顶提示交谈，按建筑提示查看建设。方向键选择，Enter 确认，Esc 返回。按住 Alt 显示鼠标。点选后按新键。可用字母、数字、Shift 或空格，Esc 取消。</p>
 </section>`
}
export const tips=()=>['forward','left','back','right'].map(k=>pretty(prefs.keys[k])).join('')+' 移动　'+pretty(prefs.keys.sprint)+' 快跑　'+pretty(prefs.keys.switch)+' 换视角　Alt 显示鼠标'
export function bindControls(modal,changed){
 const tip=modal.querySelector('#keyTip')
 function save(){
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{tip.textContent='仅在本次打开时生效，浏览器暂不支持存储。'}
   changed()
 }
 function display(){
   modal.querySelectorAll('[data-key]').forEach(b=>{
     b.classList.remove('binding');b.lastElementChild.textContent=pretty(prefs.keys[b.dataset.key])
   })
 }
 modal.querySelectorAll('[data-pref]').forEach(input=>{
   input.oninput=()=>{prefs[input.dataset.pref]=+input.value;input.nextElementSibling.textContent=input.value+'%';save()}
 })
 modal.querySelector('[data-default]').onclick=()=>{Object.assign(prefs.keys,defaults);display();tip.textContent='已恢复默认键位';save()}
 modal.querySelectorAll('[data-key]').forEach(b=>{
   b.onclick=()=>{display();b.focus({preventScroll:true});b.classList.add('binding');b.lastElementChild.textContent='按键…';tip.textContent='正在设置「'+names[b.dataset.key]+'」，按 Esc 取消。'}
   b.onblur=()=>{if(b.classList.contains('binding')){display();tip.textContent='已取消改键'}}
   b.onkeydown=e=>{
     if(!b.classList.contains('binding')||e.code==='Tab')return
     e.preventDefault();e.stopPropagation()
     if(e.code==='Escape'){display();tip.textContent='已取消改键';return}
     if(e.ctrlKey||e.altKey||e.metaKey||!enabled(e.code)){tip.textContent='请选择一个字母、数字、Shift 或空格。';return}
     const other=Object.keys(prefs.keys).find(k=>k!==b.dataset.key&&prefs.keys[k]===e.code)
     if(other){tip.textContent='已用于「'+names[other]+'」，请换一个按键。';return}
     prefs.keys[b.dataset.key]=e.code;display();tip.textContent='已设置「'+names[b.dataset.key]+'」为 '+pretty(e.code);save()
   }
 })
}
