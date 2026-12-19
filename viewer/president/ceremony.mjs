import {TERMS,sites,policies,dimensions,fmt,signed,score} from './sim.mjs'
import {icon} from './art.mjs'

const esc=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const print=`<style>
.ks-paper,.ks-album{--type:"STSong","Songti SC","SimSun",serif;--vermilion:#ae4229;--pine:#124c48;--faint:#c9bea1;line-height:1.5;color:#213f39;overflow-wrap:anywhere}
.ks-paper{background:radial-gradient(ellipse at 20% 5%,#fffef7 2%,#faf4df 94%);border:1px solid #dcd5bb;padding:12px 19px 13px;box-shadow:0 2px 4px #6446230f}
.ks-mast,.ks-colophon,.ks-brief,.ks-caption,.ks-lead,.ks-score{display:flex;justify-content:space-between;align-items:center;gap:6px}
.ks-mast{border-block:1px solid var(--pine);border-bottom:4px double var(--pine);font-size:12px;letter-spacing:1px;padding:5px 0 7px}
.ks-mast strong{font:900 32px/1.2 "STKaiti","KaiTi",var(--type);letter-spacing:.19em;text-indent:.19em}
.ks-number{display:flex;align-items:center;gap:8px}
.ks-number b{letter-spacing:0;padding:2px 5px;border-radius:1px;font-size:12px;line-height:1.35;background:var(--vermilion);color:#fff4df}
.ks-lead{padding:6px 0 0;align-items:stretch}
.ks-lead>div{display:flex;flex-direction:column;justify-content:center;padding:8px 0 10px;flex:1}
.ks-lead small{color:var(--vermilion);font-weight:700;letter-spacing:.12em}
.ks-lead strong{font:900 clamp(22px,3vw,29px)/1.4 var(--type);color:var(--pine);display:block;margin:3px 0}
.ks-paper p{font-size:13px;line-height:1.65;color:#394c44;margin:0}
.ks-lead p{text-wrap:balance}
.ks-lead svg{width:42%;height:auto;align-self:end}
.ks-lead .ks-gold{color:#994327}
.ks-ledger{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-block:1px solid var(--pine);padding:9px 0;background:#d4dbbf3d}
.ks-ledger div{text-align:center;min-width:0}
.ks-ledger div+div{border-left:1px solid var(--faint)}
.ks-ledger b{display:block;color:var(--pine);font-size:17px;line-height:1.35}
.ks-ledger small{color:#51645a;letter-spacing:.06em}
.ks-columns{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);padding:15px 0 10px;gap:14px}
.ks-columns>div+div{border-left:1px solid var(--faint);padding-left:14px}
.ks-caption{font:800 16px/1.4 var(--type);color:var(--pine);letter-spacing:.04em;margin-bottom:7px}
.ks-caption::after{content:"";height:3px;border-block:1px solid var(--faint);flex:1;margin-left:3px}
.ks-brief{font-size:12px;justify-content:start;gap:7px;margin-bottom:5px;color:var(--vermilion)}
.ks-brief b{font-weight:700;letter-spacing:.08em}
.ks-brief em{font-size:12px;opacity:.9}
.ks-brief+div{margin-bottom:10px}
.ks-brief+div:last-child{margin:0}
.ks-paper .ks-economy{font-size:12px;color:#5e6552;margin-top:3px}
.ks-chart{height:92px;margin:18px 12px 15px;position:relative}
.ks-chart svg{display:block;width:100%;height:100%;overflow:visible}
.ks-chart b,.ks-chart small{position:absolute;transform:translate(-50%,-102%);white-space:nowrap;font-size:11px;color:#3c635c}
.ks-chart small{top:100%;transform:translate(-50%,0);font-weight:500;color:#626b5a}
.ks-chart b:last-of-type{color:#ad4125}
.ks-line{animation:ks-ink 1.12s cubic-bezier(.21,.66,.32,1) both}
.ks-dot{position:absolute;width:7px;height:7px;transform:translate(-50%,-50%);background:#fff9e5;box-shadow:inset 0 0 0 2px #1c655a;border-radius:50%}
.ks-dot:last-of-type{background:#cf5033;box-shadow:0 0 0 2px #fcf5e1,0 0 0 3px #c14328}
.ks-colophon{border-top:1px solid var(--pine);padding-top:7px;font-size:11px;letter-spacing:.05em;color:#536a5f}
.ks-colophon strong{font-family:var(--type);letter-spacing:.17em;color:var(--pine)}
.ks-score{color:#ffebbc;background:radial-gradient(circle at 83% -50%,#307465,transparent 70%),#0c413e;padding:17px 21px;border-radius:14px;position:relative;overflow:hidden}
.ks-score::before{content:"";position:absolute;inset:5px;border:1px solid #efd3975c;border-radius:10px}
.ks-score strong{font:900 23px/1.35 var(--type);display:block;letter-spacing:.09em}
.ks-score small{color:#d8ead8;display:block;margin-top:4px}
.ks-score b{font:700 30px/1.3 Georgia,serif;color:#ffdb83}
.ks-score em{font-size:17px;color:#ffe5ae}
.ks-collection{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.ks-medal{border:1px solid #dcdfd0;border-radius:13px;text-align:center;padding:13px 9px 11px;background:linear-gradient(#f7f8f1,#fffdf5);min-width:0;--metal:#bec9c2;--shine:#f3f5ea;--jewel:#e6ebe3;--thread:#b2c2bb;--mark:#57736f}
.ks-medal.ks-earned{border-color:#d8bf85;background:linear-gradient(#fff3cf,#fffdf2);--metal:#cd903c;--shine:#ffe9a2;--jewel:#16695f;--thread:#be4c30;--mark:#fff6be}
.ks-disc{width:53px;height:53px;margin:0 auto 18px;border-radius:50%;isolation:isolate;display:grid;place-items:center;color:var(--mark);position:relative}
.ks-disc::before{content:"";position:absolute;inset:25px 8px -10px;z-index:-2;background:linear-gradient(90deg,var(--thread) 17%,var(--shine) 17% 23%,var(--thread) 23% 77%,var(--shine) 77% 83%,var(--thread) 83%);clip-path:polygon(15% 0,85% 0,100% 100%,74% 88%,57% 100%,50% 60%,43% 100%,26% 88%,0 100%)}
.ks-disc::after{position:absolute;content:"";inset:0;z-index:-1;background:radial-gradient(circle,var(--jewel) 49%,var(--shine) 50% 55%,var(--metal) 56% 60%,transparent 61%),conic-gradient(from 50deg,var(--metal),var(--shine),var(--metal),var(--shine),var(--metal));box-shadow:0 2px 0 var(--metal),0 3px 5px #40271236;border-radius:50%}
.ks-medal b{display:block;letter-spacing:.08em;font:900 17px/1.45 var(--type)}
.ks-medal small{display:block;color:#596b63;line-height:1.45;margin:3px 0 6px}
.ks-medal em{font-size:11px;letter-spacing:.08em;color:#42695c;font-weight:700}
.ks-earned em{color:#9a4922}
.ks-meter{height:4px;margin:4px auto 0;background:#dfe7dc;width:82%;overflow:hidden;border-radius:4px}
.ks-meter span{display:block;height:100%;background:#347461;border-radius:4px}
.ks-earned .ks-meter span{background:linear-gradient(90deg,#bf8134,#efc056,#be7732)}
@keyframes ks-ink{from{clip-path:inset(-5px 100% -5px -5px)}to{clip-path:inset(-5px)}}
@media(min-width:701px) and (max-height:820px){
.ks-score{padding:12px 18px}
.ks-collection{gap:7px;margin-top:8px}
.ks-disc{transform:scale(.8);margin:-5px auto 10px}
.ks-medal{padding:8px}
.ks-medal small{margin:1px 0}
}
@media(max-width:700px){
.ks-paper{padding:8px 11px 10px}
.ks-mast{font-size:11px;letter-spacing:0}
.ks-mast strong{font-size:26px;letter-spacing:.07em;text-indent:0}
.ks-number{gap:5px}
.ks-number b{font-size:11px;padding:2px 3px}
.ks-lead{display:block;position:relative}
.ks-lead>div{padding:4px 0 6px}
.ks-lead p{width:58%;min-height:57px;font-size:12px}
.ks-lead small{font-size:11px}
.ks-lead svg{position:absolute;right:-3px;bottom:3px;width:42%;max-height:67px}
.ks-ledger{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:8px;padding:7px 0}
.ks-ledger div:nth-child(3){border-left:0}
.ks-ledger b{font-size:15px}
.ks-ledger small{font-size:11px}
.ks-columns{grid-template-columns:minmax(0,1fr);gap:12px;padding:10px 0}
.ks-columns>div+div{border:0;padding-left:0}
.ks-columns>div+div{grid-row:1}
.ks-chart{height:79px}
.ks-paper p,.ks-brief{font-size:12px}
.ks-colophon{font-size:10px}
.ks-colophon strong{letter-spacing:.03em}
.ks-collection{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ks-medal{padding:10px 6px}
.ks-medal b{font-size:16px}
.ks-score{padding:15px}
.ks-score b{font-size:25px}
.ks-score strong{font-size:20px}
}
@media(max-width:420px){.ks-issue,.ks-colophon span:nth-child(2){display:none}}
@media(max-width:355px){.ks-mast strong{font-size:23px}.ks-number b{display:none}.ks-lead strong{font-size:19px}.ks-medal small{font-size:11px}.ks-score small{font-size:11px}}
@media(prefers-reduced-motion:reduce){.ks-line{animation:none}}
</style>`

// A two-ink campus illustration, with the portico and rhythm of the Main Building.
function vignette(win){
 const row=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('')
 const crowns=['#668879','#bb5030','#e0a340','#306358']
 return `<svg viewBox="0 0 300 137" aria-hidden="true">
 <circle cx="201" cy="60" r="50" fill="${win?'#ffc85f':'#f5cd8b'}"/>
 <g stroke="#fff6d9" stroke-width="2">${row(8,i=>`<path d="M140 ${48+5*i}h123"/>`)}</g>
 <path fill="#d7ddc4" d="M0 80Q45 38 109 64T218 61Q255 54 300 72V132H0Z"/>
 <g stroke="#174b44" stroke-linecap="round" fill="none" stroke-width="1.5"><path d="M34 28q6-1 9 3q2-6 8-7m7-4q6-1 9 3q2-6 8-7m-8 17q4-1 8 2q1-4 6-5"/></g>
 <path d="M16 126V70h50V56h44V40h81v16h43v13h51v57" fill="#f0ddaf" stroke="#23524c" stroke-width="2"/>
 <path d="M11 73h55V58h39m90 0h40v15h54" fill="none" stroke="#1b4944" stroke-width="4"/>
 <g fill="#366159">${row(23,j=>row(5,i=>`<rect x="${26+j*11}" y="${78+i*9}" width="6" height="6"/>`))}</g>
 <path fill="#1d4a45" d="M101 43h98v81h-98z"/>
 <g fill="#ffebbe">${row(5,i=>`<rect x="104" y="${68+i*10}" width="91" height="1.8"/>`)}
 ${row(10,i=>`<rect x="${104+i*9.8}" y="48" width="4" height="76"/>`)}</g>
 <path d="M97 39h106v7H97zM98 48h104v17H98zM95 123h110v4H95zM91 128h118v4H91z" fill="#f4ddad" stroke="#174b44" stroke-width="1.8"/>
 <text x="150" y="60" text-anchor="middle" font-size="10" font-weight="bold" letter-spacing="3" fill="#8b3c26">北京师范大学</text>
 <path d="M150 39V7" stroke="#244a3f" stroke-width="1.7"/><path fill="#bf4427" d="M151 7q7-3 15 0t17 1v14q-9 2-17-1t-15 0z"/>
 ${row(12,i=>`<g transform="translate(${i<6?12+i*15:214+(i-6)*15} 132) scale(${[.95,.6,.53,.82,.4,.53][i%6]})">
 <path d="M-17-21Q-22-37-13-42Q-18-67-2-70Q14-67 11-52Q20-42 15-35Q24-14-4-14Z" fill="${crowns[i%4]}"/>
 <path d="M0 0V-53m0 29-11-12m11-4 7-7" stroke="#1f453b" stroke-width="2.7" fill="none"/></g>`)}
 <path d="M1 134h298" stroke="#174b44" stroke-width="3"/></svg>`
}

// Split chart geometry from text so labels keep their size on a narrow screen.
function trajectory(years){
 const ranks=[years[0].oldRank,...years.map(h=>h.rank)]
 const pts=ranks.map((n,k)=>[100*k/(ranks.length-1),4+3.98*(n-1)])
 const line=pts.map(([x,y])=>x+','+y).join(' ')
 const label=ranks.map((v,i)=>(2026+i)+' 年第 '+v+' 名').join('，')
 return `<div class="ks-chart" role="img" aria-label="${label}">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 4h100M0 40h100M0 84h100" stroke="#bec5a7" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>
 <polygon points="0,96 ${line} 100,96" fill="#307563" opacity=".10"/>
 <polyline class="ks-line" points="${line}" stroke="#176457" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pathLength="100" fill="none"/>
 </svg>
 ${pts.map(([x,y],i)=>`<b style="left:${x}%;top:${y-5}%">${ranks[i]}</b><i class="ks-dot" style="left:${x}%;top:${y}%"></i>${i===0||i===pts.length-1||i%2===0&&i<pts.length-2?`<small style="left:${x}%">${2026+i}</small>`:''}`).join('')}
 </div>`
}
function bulletin(h){
 const projects=h.plan.map(p=>sites[p.id].name+' · '+esc(p.work))
 const details=[projects.join('、'),esc(h.academic),esc(h.decisionNote)].filter(Boolean)
 return `<div class="ks-brief"><b>${h.t%2?'春季':'秋季'}</b>${policies[h.policy].name}<em>净收支 ${signed(h.change)} 万</em></div>
 <div><p>${details.length?details.join('。'):'本学期保持日常教学与校园运行。'}</p></div>`
}
export function annualView(s){
 const years=s.history.filter(h=>h.t%2),end=years.at(-1),issue=years.length
 const win=end?.rank===1,done=!s.free&&issue===TERMS/2
 const mast=`${print}<section class="ks-paper">
 <div class="ks-mast"><strong>木铎校报</strong><div class="ks-number"><b>${done?'十年特刊':'学年特刊'}</b><span class="ks-issue">第 ${String(issue).padStart(2,'0')} 期</span></div>
 <span>${end?(2025+issue)+' — '+(2026+issue):'海淀校园'}</span></div>`
 if(!end)return mast+`<div class="ks-lead"><div><small>创刊预告</small><strong>第一份年报正在筹备</strong><p>春季学期结束后，来这里查看年度排名和两学期的校园新闻。</p></div>${vignette(false)}</div></section>`
 const autumn=s.history[end.t-1],diff=end.oldRank-end.rank
 const change=autumn.change+end.change
 const headline=win?(end.oldRank===1?'北师大蝉联全国第一':'北师大登顶全国榜首'):'北师大'+(diff>0?'升至':diff<0?'位列':'稳居')+'全国第 '+end.rank+' 名'
 const climb=diff?'较上年'+(diff>0?'上升':'下降')+Math.abs(diff)+'位':'与上年持平'
 const gains=end.stats.map((v,i)=>v-autumn.before[i])
 const rise=Math.max(...gains),area=dimensions[gains.indexOf(rise)]
 const points=Number((end.points-score(autumn.before)).toFixed(2))
 const projects=autumn.plan.length+end.plan.length
 const stats=[['综合分',end.points.toFixed(2)],['学生人数',fmt(end.count)],['学年净收支',signed(change)+' 万'],['期末余额',fmt(end.cash)+' 万']]
 return mast+`<div class="ks-lead"><div><small>${done?'十年任期落幕':'新榜公布'}　·　${climb}</small>
 <strong class="${win?'ks-gold':''}">${headline}</strong>
 <p>${points?'本学年综合分'+(points>0?'提高':'降低')+'了 '+Math.abs(points)+' 分':'本学年综合分保持不变'}。${rise>0?area+'进步最明显，提高了 '+rise+(area==='学生满意度'?' 个百分点':' 分')+'。':'学生满意度为 '+end.stats[5]+'%。'}</p></div>
 ${vignette(win)}</div>
 <div class="ks-ledger">${stats.map(([name,value])=>`<div><small>${name}</small><b>${value}</b></div>`).join('')}</div>
 <div class="ks-columns"><div><div class="ks-caption">校园纪事</div>${bulletin(autumn)}${bulletin(end)}</div>
 <div><div class="ks-caption">历年全国排名</div>${trajectory(years)}
 <p class="ks-economy">${projects?'本学年完成 '+projects+' 项校园建设，投入 '+fmt(autumn.spent+end.spent)+' 万元。':'本学年未安排新建设。'}${done?'十年间最高排名为全国第 '+Math.min(...years.map(h=>h.rank))+' 名。':''}</p></div></div>
 <div class="ks-colophon"><strong>学为人师　行为世范</strong><span>北京师范大学 · 海淀校园</span><span>模拟校报</span></div></section>`
}

export function achievementsView(s){
 const best=Math.min(18,...s.history.map(h=>h.rank))
 const count=s.levels.reduce((acc,v)=>acc+v-1,0)
 const sat=Math.max(82,...s.history.map(h=>h.stats[5]))
 const a=s.acad
 const badges=[
  ['build','破土动工','完成第一项校园建设',count,1],
  ['users','名师相聚','引进三名教授',a?.staff.length??0,3],
  ['smile','深得人心','满意度达到 95%',sat,95],
  ['flask','探索前沿','完成两项科研课题',a?.grants??0,2],
  ['book','著述成林','累计发表五篇论文',a?.papers??0,5],
  ['cap','一流学科','一门学科升至三级',Math.max(0,...(a?.levels??[])),3],
  ['school','校园焕新','完成十五项校园建设',count,15],
  ['star','跻身十强','进入全国前十',Math.max(0,18-best),8,'最高第 '+best+' 名'],
  ['trophy','木铎之巅',s.free?'第 20 学期起曾获第一':'任期结束时排名第一',(s.free?s.history.slice(TERMS-1).some(h=>h.rank===1):s.t===TERMS&&s.rank===1)?1:0,1,!s.free&&s.t===TERMS?'任期结束':'第 '+(s.t+1)+' 学期']
 ]
 const earned=badges.filter(([, , ,n,goal])=>n>=goal).length
 return print+`<section class="ks-album"><div class="ks-score"><div><strong>京师荣誉册</strong><small>${earned===badges.length?'本届校长已集齐全部勋章':'记录本届任期，结算时授勋'}</small></div><b>${earned}<em> / ${badges.length}</em></b></div>
 <div class="ks-collection">${badges.map(([shape,name,desc,n,goal,progress])=>{
   const done=n>=goal
   return `<div class="ks-medal ${done?'ks-earned':''}"><div class="ks-disc">${icon(shape,25)}</div><b>${name}</b><small>${desc}</small>
   <em>${done?'已获得':progress??n+' / '+goal}</em><div class="ks-meter" aria-hidden="true"><span style="width:${Math.min(100,n/goal*100)}%"></span></div></div>`
 }).join('')}</div></section>`
}

// No new audio context. The caller owns sound preferences and activation.
export function fanfare(ctx,win,output=ctx?.destination){
 if(!ctx||ctx.state==='closed')return
 const melody=win?[[0,0],[.13,4],[.27,7],[.54,14],[.76,12],[.89,9],[1.1,12],[1.1,4],[1.1,-5]]:[[0,0],[.13,7],[.33,9],[.56,7],[.56,4]]
 for(const [at,n] of melody){
   const start=ctx.currentTime+.014+at
   const osc=ctx.createOscillator(),vol=ctx.createGain()
   osc.type=n<0?'triangle':'sine'
   osc.frequency.value=392*2**(n/12)
   vol.gain.setValueAtTime(.0001,start)
   vol.gain.exponentialRampToValueAtTime(.047,start+.016)
   vol.gain.exponentialRampToValueAtTime(.0001,start+.69)
   osc.connect(vol).connect(output)
   osc.onended=()=>{osc.disconnect();vol.disconnect()}
   osc.start(start);osc.stop(start+.71)
 }
}

export function celebrate(element,win){
 if(!element||!element.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 element.querySelector('.ks-confetti')?.remove()
 const layer=document.createElement('div')
 layer.className='ks-confetti';layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:12'
 element.append(layer)
 const width=layer.clientWidth,height=layer.clientHeight
 const colors=['#ffc24c','#ffdb83','#eb7147','#188a78','#ffd66f','#69bb9d']
 for(let j=0;j<(win?52:23);j++){
   const strip=document.createElement('i')
   strip.style.cssText=`position:absolute;top:-16px;left:${Math.random()*100}%;width:${4+j%4}px;height:${7+j%6}px;border-radius:${j%4===0?'50%':'1px'};background:${colors[j%colors.length]}`
   layer.append(strip)
   const x=(Math.random()-.5)*width*.32,spin=(j%2?1:-1)*(330+j*11)
   strip.animate([
     {transform:'translate3d(0,0,0) rotate(0deg)',opacity:1},
     {transform:`translate3d(${x}px,${height*.38}px,0) rotate(${spin*.53}deg) rotateX(225deg)`,opacity:.95},
     {transform:`translate3d(${-x*.35}px,${height+30}px,0) rotate(${spin}deg) rotateX(540deg)`,opacity:0}
   ],{duration:1200+Math.random()*650,delay:Math.random()*(win?530:220),easing:'ease-out',fill:'both'})
 }
 setTimeout(()=>layer.remove(),2440)
}
