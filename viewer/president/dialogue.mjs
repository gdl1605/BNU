import {portrait} from './academics.mjs'
import {teachers,clubs} from './voices.mjs'
import {walker} from './yearbook.mjs'

// These identifiers outlive seasons, crowd density and the order of groups on screen.
const places=['club','snow','blossom','reading','chat','sport','books','class','meal','pair','garden','dusk','graduate']
export const studentId=(roster,i)=>1000+10*places.indexOf(roster)+i
function student(id){
 if(!Number.isInteger(id)||id<0)return
 if(id<1000)return walker(id)
 return clubs[places[Math.floor((id-1000)/10)]]?.[id%10]
}
const slotKey=slot=>'bnu.president.conversations.'+slot
const volatile=new Map()
function readBook(s,slot){
 const key=slotKey(slot)
 let stored=volatile.get(key)
 if(!stored)try{stored=JSON.parse(localStorage.getItem(key))}catch{}
 if(stored?.seed!==s.seed||!stored.records||typeof stored.records!=='object'||Array.isArray(stored.records)){
   return {seed:s.seed,records:{}}
 }
 return stored
}
function writeBook(book,slot){
 const key=slotKey(slot)
 try{localStorage.setItem(key,JSON.stringify(book));volatile.delete(key)}
 catch{volatile.set(key,book)}
}
export function copyBook(s,from,to){
 writeBook(readBook(s,from),to)
}
const safe=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9?n:0
// Only bounded counters and topic numbers are persisted, never player-facing HTML.
// Re-rendering a contract or switching topics does not count as another meeting.
function visit(s,slot,id){
 const book=readBook(s,slot),record=book.records[id]
 const count=safe(record?.count)+1,when=Date.now(),due=record?.due===true
 const previous=safe(record?.term)
 const entry={count,term:s.t,due:false,when,level:s.levels[1]}
 book.records[id]=entry;writeBook(book,slot)
 return {count,due,previous,upgraded:record?.level>0&&record.level<s.levels[1],ask(){
   if(entry.due)return
   const latest=readBook(s,slot)
   if(latest.records[id]?.when!==when)return
   entry.due=true;latest.records[id]=entry;writeBook(latest,slot)
 }}
}
export function recentStudents(s,slot){
 const book=readBook(s,slot)
 const rows=Object.entries(book.records).filter(([key,n])=>/^s\d{1,4}$/.test(key)&&safe(n?.count)&&student(Number(key.slice(1))))
   .sort((a,b)=>(Number(b[1].when)||0)-(Number(a[1].when)||0)).slice(0,6)
 if(!rows.length)return ''
 return '<details class="contacts"><summary>最近聊过的同学 <span>继续交谈</span></summary><div>'+rows.map(([key,n])=>{
   const id=Number(key.slice(1)),[name,major]=student(id)
   return '<button data-action="callStudent" data-id="'+id+'"><b>'+name+'</b><small>'+major+(n.due===true?' · 有下文':'')+'</small><span>›</span></button>'
 }).join('')+'</div></details>'
}
function card({person,subtitle,identity,tone,art,record,hello,topic,answer,ask,condition,extra='',s}){
 const label=record.count===1?'初次交谈':record.previous<s.t?'隔了 '+(s.t-record.previous)+' 学期 · 第 '+record.count+' 次见面':'第 '+record.count+' 次见面'
 const block='<section class="voice" style="--tone:'+tone+'"><div class="voice-id">'+art+
   '<div><h3>'+person+'<span>'+identity+'</span></h3><small>'+subtitle+'</small></div><em>'+label+'</em></div>'+
   '<div class="voice-letter"><p>'+hello+'</p><div aria-live="polite"></div></div>'+
   '<div class="voice-questions"><button data-action="ask" data-id="1" aria-pressed="false">'+topic+'</button>'+
   '<button data-action="ask" data-id="2" aria-pressed="false">'+ask+'</button></div>'+extra+'</section>'
 return {html:block,ask(root,n){
   if(!root||![1,2].includes(n))return
   const button=root.querySelector('[data-id="'+n+'"]')
   const expanded=button.getAttribute('aria-pressed')!=='true'
   root.querySelectorAll('button[data-action=ask]').forEach(b=>b.setAttribute('aria-pressed',String(b===button&&expanded)))
   const out=root.querySelector('[aria-live]')
   out.innerHTML=expanded?'<small>你问　'+(n===1?topic:ask)+'</small><p>'+(n===1?answer:condition)+'</p>':''
   if(expanded&&n===1)record.ask()
   if(expanded)button.scrollIntoView({block:'nearest'})
 }}
}

const ideas=[
 '我想把课程设计课搬进真实教室。多留一点时间，让学生自己推翻第一版教案。',
 '给每个学生一次重写作业的机会。我想把两次作业并排放在桌上，看他究竟学会了什么。',
 '先给我联系一所实习学校，别挑最漂亮的那间教室。咱们明早带队出发。',
 '我想把第一次访谈做成一次散步，看看孩子愿意在哪个地方停下来。',
 '同一段材料，听一遍和看一遍，隔天各能记住多少？我会把猜想先封进信封。',
 '我想在课前留两分钟，让大家写下今天想放一放的事。写完自己收好就行。',
 '机器识得出“校”字了。下一步，得让它分清“校长”和“校对”到底怎么念。',
 '我想把一学期的板书连起来拍成一部短片，看一道难题怎么从满黑板变成一行字。',
 '我想跟着一位同学完整地上一天课，再为他设计一份他自己看得懂的学习报告。'
]
export function facultyVoice(s,slot,p,signed=false,session=null){
 const v=teachers[p.id],record=session||visit(s,slot,'p'+p.id)
 const person=s.people.staff.find(x=>x.id===p.id),k=Math.floor(p.id/3)
 const needBreak=p.onStaff&&person?.loyalty<56
 const working=p.onStaff&&s.acad.project?.k===k
 const condition=needBreak?v.concern:working?v.work:ideas[p.id]
 const hello=signed&&!p.onStaff?v.signed:record.due?v.later:p.onStaff?v.resident:record.count>1?v.again:v.meet
 const status=p.onStaff?(person?.fellow?'院士':'在聘教授'):signed?'期末到岗':'来访教师'
 const panel=card({person:p.name,subtitle:status+' · '+p.field.name+' / '+p.subject,identity:v.character,
   art:portrait(p.id,p.field.color),tone:p.field.color,record,s,hello,topic:v.topic,answer:v.answer,
   ask:needBreak?'最近忙得过来吗？':working?'课题进展如何？':'下一步想做什么？',condition})
 return {...panel,record}
}

const daytime=[
 ['我把银杏叶夹进书里，想留到来年春天。','夕阳照在金色叶子上，连影子都有一点暖色。','晚自习出来，脚下全是脆脆的落叶声。'],
 ['雪地上有两行车辙，走到路口，一条通向食堂，一条通向图书馆。','落日把雪染成了暖橙色。我和室友刚拍了一张。','下着雪，从宿舍带出来的那杯热水正好暖手。'],
 ['花瓣落了我一书包，回去打开，没准还有几片。','傍晚的花开得真好。再走一圈，应该还赶得上晚自习。','晚上认不出花的颜色，路过园子的时候倒闻得很清楚。'],
 ['这场雨来得真巧，晒了一上午的石阶终于凉了。','刚才天边还亮着呢，伞面上全是细细的雨点。','这么晚还有人把伞放在楼门口，贴了张“用完放回”的小纸条。']
]
function news(s,id,group,member,season,phase,n){
 const sport=group?.kind==='sport'||(id>=384&&id<480)
 const meal=group?.kind==='meal'||(id>=544&&id<576)
 const library=group?.kind==='books'||(id>=480&&id<512)
 const day=daytime[season][phase]
 if(s.stats[5]<68)return id%2?'同学们最近聊得最多的是宿舍。您去听一听吧，晚自习回来连张写字的桌子都不好找。':'大家攒了一肚子话。能不能约一次见面，聊聊住宿和吃饭的事？'
 if(group&&member===0&&n===1)return group.line
 if(sport)return s.levels[5]>1?'跑道翻修后，原先只在看台上等我的室友也跟着跑起来了。':'有几条老跑道快看不清线了。要是翻修，接力队一定第一个报名试跑。'
 if(meal)return s.levels[7]>1?'新窗口把人流分开了。我今天端着热饭坐下的时候，朋友还没下课呢。':'最怕晚课前排到楼梯口。食堂要是能多开个窗口，咱们就能坐下来慢慢吃了。'
 if(library)return s.levels[1]>1?'以前一早就得跑去占座。现在去吃完早饭，还能找到靠窗的位置。':'有时在书架间走了三圈也没找到空位。真盼着图书馆再扩一扩。'
 const last=s.history.at(-1)
 if(last&&last.rank<last.oldRank&&(n+id)%3===0)return '今年学校往前走了 '+(last.oldRank-last.rank)+' 名。家里比我还先知道，消息一出，电话就来了。'
 if(group&&n%2===0&&member===0)return group.line
 if((id+n)%3===0&&s.people.fairs)return '上次社团开放日认识的几位朋友，还在每周一起吃晚饭。'
 if(s.plan.includes(1)&&id%2===0)return '听说这学期安排了图书馆的工程。等完工那天，我们打算一起去看看。'
 if(s.levels[1]>1&&(id+n)%3===1)return '新阅览区里多了几张大桌子，我们的小组终于可以围坐在一起了。'
 if((id+n)%4===0&&s.levels[6]>1)return '宿舍改造以后，大家约在学习角一起改教案，连隔壁寝室都来听过一回。'
 return day
}
// Original, deterministic miniatures. No textures or per-frame portrait rendering.
function cameo(id,tone){
 const hair=['#453e3b','#252e32','#5e382e','#433029'][id%4]
 const skin=['#f6c69b','#efb88d','#e8a87e'][id%3]
 const fringe=['M15 26Q12 7 32 8Q52 7 49 31L41 19Q35 23 22 19L16 32Z','M16 32Q9 10 29 9Q49 4 49 31L44 25L38 17Q36 22 18 25Z','M16 29Q11 17 20 13Q25 5 32 9Q44 5 46 15Q54 20 48 31L43 22L40 25L36 21L30 24L26 20L20 23Z'][id%3]
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="'+tone+'" opacity=".12"/>'+
   (id%5===0?'<circle cx="39" cy="11" r="9" fill="'+hair+'"/>':id%2?'<path fill="'+hair+'" d="M17 20L10 52H53L47 18Z"/>':'')+
   '<path d="M3 66Q6 44 32 44T61 66" fill="'+tone+'"/><path fill="'+skin+'" d="M27 40H37V49L32 52 27 49Z"/>'+
   '<ellipse cx="32" cy="29" rx="15" ry="16" fill="'+skin+'"/><path fill="'+hair+'" d="'+fringe+'"/>'+
   '<path d="M22 47L31 54 42 47M26 52V60M38 52V60" fill="none" stroke="#fff6df" stroke-width="1.6"/>'+
   '<g fill="#352629"><circle cx="26" cy="30" r="1.55"/><circle cx="38" cy="30" r="1.55"/></g>'+
   (id%3===0?'<path fill="none" stroke="#503239" stroke-width="1.2" d="M20 27H30V32Q25 37 20 32ZM34 27H44V32Q39 37 34 32ZM30 29H34"/>':'')+
   (id%2?'<path fill="#a85349" d="M27 36Q32 44 37 36Z"/>':'<path fill="none" stroke="#984539" stroke-linecap="round" stroke-width="1.3" d="M28 36Q32 39 36 36"/>')+'</svg>'
}
const tones=['#276e65','#9f5040','#406f94','#825776','#9c601a','#487446','#395a7e']
export function studentVoice(s,slot,id,season,phase,g=null,member=0){
 const info=student(id)
 if(!info)return null
 const [person,major,identity,intro,a,b,c]=info,record=visit(s,slot,'s'+id),tone=tones[id%tones.length]
 const topic=c?a:['再讲讲？','还有什么趣事？','愿意多说两句吗？','能多讲一点吗？'][id%4]
 const answer=c?b:a,follow=c||b
 const condition=news(s,id,g,member,season,phase,record.count)
 const welcome=record.upgraded&&(g?.kind==='books'||g?.kind==='chat'||id>=480&&id<512)
 const hello=record.due?follow:welcome?'您还记得图书馆的座位吗？这回我和朋友终于能坐在一起了。':
   record.count===1?intro:record.count%3===2?'校长，又见面了。'+intro:record.count%3===0?follow:answer
 const extra=g?.count>1?'<button class="another-voice" data-action="nextStudent"><span>同行 '+(member+1)+' / '+g.count+'</span>听听另一位同学　›</button>':''
 return card({person,subtitle:major+' · '+(g?.kind==='graduate'?'毕业生':'同学'),identity,tone,art:cameo(id,tone),
   record,hello,topic,answer,ask:'最近校园怎么样？',condition,extra,s})
}
