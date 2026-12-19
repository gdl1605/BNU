import {schoolName} from './university.mjs'
import {missions} from './missions.mjs'
import {sites,policies,term,money,signed,fmt} from './sim.mjs'

// The original term remains a complete chapter even after choosing free play.
const works=h=>h.plan.length+Number(!!h.plot)
export function ending(s){
 const last=s.history[19]
 if(!last)return ''
 const first=s.history.slice(0,20)
 const [research,teaching,faculty,global,career,life,environment]=last.stats
 const builds=first.reduce((a,h)=>a+works(h),0)
 const best=first.reduce((v,h)=>Math.min(v,h.rank),Infinity)
 if(last.rank===1)return '京师登顶 · 第十学年，'+schoolName+'位列全国第一'
 if(best===1)return '逐浪争先 · 曾登顶全国，十年收官位列第 '+last.rank+' 名'
 if(last.cash>=110000)return '厚积薄发 · 留下逾十亿元经费，下一任有了充足的起点'
 if(builds>=19)return '校园筑梦人 · 十年建成 '+builds+' 项工程，海淀校园焕然一新'
 if(research>=88&&research>=teaching)return '问道前沿 · 科研实力达到 '+research+' 分，实验室的灯常亮到深夜'
 if(global>=82)return '学贯中西 · 国际影响达到 '+global+' 分，京师与世界相连'
 if(teaching>=86&&faculty>=75)return '桃李满园 · 教学质量达到 '+teaching+' 分，讲台成为名片'
 if(life>=91||environment>=91)return '宜学宜居 · 学生满意度 '+life+'%，校园环境 '+environment+' 分'
 if(career>=82)return '春风送远 · 毕业发展达到 '+career+' 分，学子走向更广阔的天地'
 if(last.rank<=10)return '跻身十强 · '+schoolName+'以全国第 '+last.rank+' 名结束十年任期'
 return '薪火相传 · 十年任期落幕，留下 '+builds+' 项工程与新一届学子'
}

const colors=['#067d69','#b56533','#536bb8']
const totals=h=>[h.income,h.expense+h.spent,h.change]
const labels=['收入','总支出','净收支']
const pageSize=20
function graph(history,index){
 const start=Math.floor(index/pageSize)*pageSize
 const rows=history.slice(start,start+pageSize)
 const data=rows.map(totals)
 const hi=Math.max(1,...data.flat()),lo=Math.min(0,...data.flat())
 const tick=Math.max(1,Math.ceil((hi-lo)/4/1000))*1000
 const top=Math.ceil(hi/tick)*tick,bottom=Math.floor(lo/tick)*tick
 const x=j=>rows.length===1?300:10+580*j/(rows.length-1)
 const y=value=>10+(top-value)*130/(top-bottom)
 const pct=v=>100*v/150+'%'
 const axis=[],lines=[]
 for(let n=bottom;n<=top;n+=tick){
   axis.push(`<span style="top:${pct(y(n))}">${fmt(n)}</span>`)
   lines.push(`<path d="M0 ${y(n)}H600" stroke="${n?'#dde6df':'#9eb9ac'}" stroke-dasharray="${n?'4 4':'none'}"/>`)
 }
 const curves=colors.map((c,k)=>{
   const points=data.map((v,j)=>x(j)+','+y(v[k])).join(' ')
   const dots=rows.length<=7?data.map((v,j)=>`<circle cx="${x(j)}" cy="${y(v[k])}" r="3.5" fill="${c}"/>`).join(''):''
   return `<polyline points="${points}" stroke="${c}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" fill="none"/>${dots}`
 }).join('')
 const area='M'+x(0)+' '+y(0)+' L'+data.map((v,j)=>x(j)+' '+y(v[2])).join(' L')+' L'+x(rows.length-1)+' '+y(0)+'Z'
 const ticks=[...new Set([0,Math.floor((rows.length-1)/2),rows.length-1])].map(j=>`<small style="left:${x(j)/6}%">${start+j+1}</small>`).join('')
 return `<div class="jr-y">${axis.join('')}</div><div class="jr-plot" data-y="${data.map(v=>v.map(n=>y(n)/1.5).join(',')).join('|')}">
 <svg viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="第 ${start+1} 至 ${start+rows.length} 学期收支曲线，单位万元">
 <defs><linearGradient id="jr-wash" x2="0" y2="1"><stop stop-color="#617fe1" stop-opacity=".21"/><stop offset="1" stop-color="#617fe1" stop-opacity=".035"/></linearGradient></defs>
 ${lines.join('')}<path d="${area}" fill="url(#jr-wash)"/>${curves}</svg>${ticks}
 <div class="jr-cursor">${colors.map(c=>'<i style="background:'+c+'"></i>').join('')}</div></div>`
}
const metrics=(name,value)=>`<div><small>${name}</small><b>${value}</b></div>`
function detail(h){
 const n=h.oldRank-h.rank
 const diff=n>0?'升 '+n+' 位':n<0?'降 '+(-n)+' 位':'持平'
 const jobs=h.plan.map(p=>sites[p.id].name+' · '+p.work)
 if(h.plot&&!h.landNote)jobs.push('新校区建设')
 const direction=h.mission&&missions[h.mission.id][0]+' · '+(h.mission.qualifies?'获专项 '+money(h.mission.fund):'未领专项')+(h.mission.event?' · '+h.mission.event:'')
 const items=[['方向',direction],['建设',jobs.join('，')],['新校区',h.landNote],['学术',h.academic],['校务',h.decisionNote],['校际',h.bidNote],['师生',h.peopleNote]]
 const entries=items.filter(([,text])=>text).map(([key,text])=>`<div><b>${key}</b><span>${text}</span></div>`).join('')
 return `<div class="jr-event"><div class="jr-title"><strong>${term(h.t)}</strong><b>全国第 ${h.rank} 名 · ${diff}</b></div>
 <div class="jr-caption">${policies[h.policy].name}　综合分 ${h.points.toFixed(2)}　学生 ${fmt(h.count)} 人</div>
 <div class="jr-list">${entries||'<div><b>日常</b><span>本学期按原计划开展教学，未安排新工程。</span></div>'}</div>
 <div class="jr-caption">运营支出 ${money(h.expense)}　建设支出 ${money(h.spent)}　期末余额 ${money(h.cash)}</div></div>`
}
function figures(h){
 return totals(h).map((value,i)=>`<div style="--series:${colors[i]}"><small>${labels[i]}</small><b>${i===2?signed(value):fmt(value)}</b></div>`).join('')
}
const css=`<style>
.jr{font-size:13px;line-height:1.55;font-variant-numeric:tabular-nums}
.jr-summary,.jr-metrics{display:grid;grid-template-columns:repeat(3,1fr);text-align:center}
.jr-summary{padding:12px 0;color:#fff9e5;border-radius:14px;background:radial-gradient(ellipse at 85% -10%,#548776,transparent 62%),#144942}
.jr-summary div+div{border-left:1px solid #ffffff33}
.jr-summary b,.jr-metrics b{display:block;font-size:17px}
.jr-summary small{font-size:12px;color:#cae7d9}
.jr-summary div:last-child b{color:#ffdfa4}
.jr-empty{padding:36px 8px;text-align:center;color:#576f65}
.jr-chart{background:#fffef9;border:1px solid #d9e4db;border-radius:14px;padding:12px;margin:10px 0}
.jr-title{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px}
.jr-title strong{font-size:16px}.jr-title b{font-size:13px;color:#1a6b56}
.jr-caption,.jr-title small{font-size:12px;color:#536e62}
.jr-metrics{margin:9px 0 6px}.jr-metrics b{color:var(--series)}
.jr-metrics small{color:#425853;font-size:12px}.jr-metrics small:before{content:"";display:inline-block;width:12px;height:3px;margin:0 5px 3px 0;background:var(--series);border-radius:3px}
.jr-graph{display:grid;grid-template-columns:47px minmax(0,1fr);gap:6px;margin:4px 9px 22px 0}
.jr-plot,.jr-y{height:clamp(105px,20dvh,155px);position:relative;font-size:11px;color:#62766d}
.jr-y span{position:absolute;right:0;transform:translateY(-50%)}
.jr-plot svg{display:block;width:100%;height:100%;cursor:crosshair;overflow:visible}
.jr-plot small{position:absolute;transform:translateX(-50%);font-size:11px;top:100%}
.jr-cursor{position:absolute;pointer-events:none;top:0;bottom:0;width:1px;background:#1b534868}
.jr-cursor i{position:absolute;width:10px;height:10px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px #16362d55;transform:translate(-50%,-50%)}
.jr-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.jr-controls button{border:1px solid #cadace;background:#edf4eb;border-radius:9px;padding:7px 11px;min-height:36px;font-size:12px;font-weight:650}
.jr-controls button:disabled{opacity:.45}.jr-controls button:not(:disabled):hover{filter:brightness(.95)}
.jr-controls [data-jr=play]{background:#15584f;border-color:#15584f;color:white;min-width:78px}
.jr-controls output{margin-left:auto;font-weight:650}
.jr input[type=range]{display:block;width:100%;margin:2px 0 0;height:25px;cursor:pointer;accent-color:#146456;touch-action:pan-y}
.jr-event{background:#edf3e9;border-radius:13px;padding:13px 15px}
.jr-list{display:grid;gap:6px;margin:9px 0;padding:9px 0;border-block:1px solid #d3dfd0}
.jr-list div{display:flex;gap:8px;align-items:baseline}
.jr-list b{font-size:11px;border-radius:5px;color:#1a6356;background:#d6e8dc;min-width:44px;padding:2px 3px;text-align:center}
@media(max-width:540px){
 .jr-summary b,.jr-metrics b{font-size:14px}
 .jr-summary small,.jr-caption,.jr-title small{font-size:11px}
 .jr-title strong{font-size:14px}.jr-title b{font-size:12px}
 .jr-graph{grid-template-columns:40px minmax(0,1fr)}
 .jr-chart,.jr-event{padding:9px}.jr-controls{gap:4px}
 .jr-controls button{padding:6px 7px;font-size:11px}
 .jr-controls [data-jr=play]{min-width:58px}
 .jr-controls output{font-size:11px}
}
</style>`

export function journalView(s){
 const history=s.history,n=history.length,h=history.at(-1)
 const summary=metrics('已完成学期',n+' 期')+metrics('建成项目',history.reduce((v,h)=>v+works(h),0)+' 项')+
  metrics('最高排名','第 '+history.reduce((v,h)=>Math.min(v,h.rank),history[0]?.oldRank??s.rank)+' 名')
 const intro=css+'<section class="jr"><div class="jr-summary">'+summary+'</div>'
 if(!n)return intro+'<div class="jr-empty">第一学期结束后，这里会记录校园的发展和每一笔学期收支。</div></section>'
 return intro+`<div class="jr-chart">
 <div class="jr-title"><strong>收支走势</strong><small>万元 · 总支出含建设费用</small></div>
 <div class="jr-metrics">${figures(h)}</div>
 <div class="jr-graph">${graph(history,n-1)}</div>
 <div class="jr-controls">
 <button type="button" data-jr="prev" aria-label="上一学期">上一期</button>
 <button type="button" data-jr="play">从头回放</button>
 <button type="button" data-jr="next" aria-label="下一学期">下一期</button>
 <output>第 ${n} / ${n} 期</output></div>
 <input type="range" min="1" max="${n}" step="1" value="${n}" aria-label="查看学期记录"></div>
 <div class="jr-record">${detail(h)}</div></section>`
}
export function bindJournal(modal,s){
 const root=modal.querySelector('.jr'),rows=s.history,last=rows.length-1
 if(!root||last<0)return
 const $=sel=>root.querySelector(sel)
 const track=$('input'),play=$('[data-jr=play]'),graphic=$('.jr-graph')
 const abort=new AbortController(),opts={signal:abort.signal}
 let i=last,timer=null
 function render(next){
   const p=Math.floor(i/pageSize)
   i=Math.max(0,Math.min(last,next))
   if(Math.floor(i/pageSize)!==p)graphic.innerHTML=graph(rows,i)
   const j=i%pageSize,count=Math.min(pageSize,rows.length-i+j)
   const cursor=$('.jr-cursor')
   cursor.style.left=count===1?'50%':(10+580*j/(count-1))/6+'%'
   const positions=$('.jr-plot').dataset.y.split('|')[j].split(',')
   positions.forEach((y,k)=>cursor.children[k].style.top=y+'%')
   $('.jr-metrics').innerHTML=figures(rows[i])
   $('.jr-record').innerHTML=detail(rows[i])
   track.value=String(i+1);track.setAttribute('aria-valuetext',term(rows[i].t))
   $('output').textContent='第 '+(i+1)+' / '+rows.length+' 期'
   $('[data-jr=prev]').disabled=i===0
   $('[data-jr=next]').disabled=i===last
   play.disabled=track.disabled=last===0
   play.textContent=timer?'暂停':i===last?'从头回放':i===0?'播放':'继续播放'
 }
 function stop(){clearInterval(timer);timer=null}
 function seek(n){stop();render(n)}
 function cleanup(){stop();abort.abort();observer.disconnect()}
 const observer=new MutationObserver(()=>{if(!modal.contains(root)||!modal.open)cleanup()})
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']})
 modal.addEventListener('close',()=>{if(!modal.open)cleanup()},opts)
 root.addEventListener('click',e=>{
   const action=e.target.closest('[data-jr]')?.dataset.jr
   if(action==='prev')seek(i-1)
   if(action==='next')seek(i+1)
   if(action==='play'){
     if(timer){seek(i);return}
     timer=setInterval(()=>{
       if(!modal.open||!root.isConnected){cleanup();return}
       if(document.hidden)return
       if(i+1>=last)stop()
       render(i+1)
     },2200)
     render(i===last?0:i)
   }
   if(e.target.closest('.jr-plot')){
     const rect=$('.jr-plot').getBoundingClientRect(),start=i-i%pageSize
     const f=Math.max(0,Math.min(1,((e.clientX-rect.left)*600/rect.width-10)/580))
     seek(start+Math.round(f*Math.min(pageSize-1,last-start)))
   }
 },opts)
 track.addEventListener('input',()=>seek(Number(track.value)-1),opts)
 render(last)
 return cleanup
}
