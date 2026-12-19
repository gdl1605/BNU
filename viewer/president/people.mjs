import {temperament} from './voices.mjs'
// People and campus life. Money is in 万元. Academic payroll belongs to academics.mjs.
// Each entry refers to the same permanent faculty id as its academic appointment.
// Career age, team records and honors follow the person across reappointments.
const teachers=[
 ['林知远','课程设计',43,160,'想在讲台旁边留一张听课的椅子。'],
 ['周晏','学习评价',49,230,'一张试卷能不能体现学生的进步？'],
 ['孟雨禾','教师教育',59,320,'希望再带一批师范生去县中。'],
 ['何清禾','发展心理',41,190,'我想追踪同一批孩子的十年。'],
 ['罗嘉木','认知神经',61,260,'脑成像实验需要一支稳定的队伍。'],
 ['许言','情绪调节',34,130,'让学生愿意推开咨询室的门。'],
 ['严屿','语言智能',55,300,'给方言留一个能聆听的模型。'],
 ['唐悦','机器视觉',37,160,'想做一块能读懂板书的白板。'],
 ['陆行舟','学习分析',46,240,'模型之外，还要听老师怎么说。']
].map(([name,field,age,salary,quote],id)=>({name,field,age,salary,quote,id,k:Math.floor(id/3)}))
const disciplines=['教育学','心理学','人工智能']
const teams=['课堂观察组','发展追踪组','智能学习组']
const special=['示范课堂','认知测评','学习算法']
const labels=['科研','教学','师资','国际影响','毕业发展','满意度','环境']
const alum=[
 ['沈素心','乡村中学校长','曾在操场给第一批学生上地理课。她愿意带毕业生回县里试讲。','上任时已联络','乡村教师见习站',{4:2},150],
 ['祁闻','教育纪录片导演','她的第一部片子，拍的是京师广场上招新的社团。','办过一届社团开放日','学生影像工作室',{5:1,3:1},185],
 ['谷承安','科研仪器工程师','他修好过科技楼的一台旧仪器，如今在做精密测量。','学校至少结题一项课题','校友共研实验台',{0:2},225],
 ['林青棠','国际中文教师','她从学堂的一场双语演讲起步，在海外开设了中文学校。','举办毕业典礼且签约就业达 60%','海外中文实习班',{3:2,4:1},210],
 ['钟未央','学习科学研究员','备考时受过高年级同学辅导，她决定把这一棒接下去。','考研录取率达 60%','研究生奖学金',{1:2,2:1},240],
 ['章行健','公益体育人','他把东操场的接力赛搬到了乡村小学。','举办运动会并升级东操场','校园体育支教营',{5:2,4:1},160]
].map(([name,role,story,goal,project,gain,award],id)=>({id,name,role,story,goal,project,gain,award}))
const enabled=s=>Number.isInteger(s.peopleFrom)&&s.peopleFrom>=0&&s.t>=s.peopleFrom
const ended=s=>s.t>=20&&!s.free
const year=t=>2026+Math.floor((t+1)/2)
const limit=(v,a=0,b=100)=>Math.max(a,Math.min(b,v))
const fmt=n=>n.toLocaleString('zh-CN')+' 万'
const signed=n=>(n>0?'+':'')+n
const codes={job:1,exam:2,dorm:3,clubs:4,commence:5,games:6,exhibit:7,benefits:8,team:9,mentor:12,fellow:21,visit:30}

export function peopleStart(){
 return {care:0,people:{
   staff:[],past:[],teams:[0,0,0],employment:56,exam:48,study:24,dorm:64,clubs:32,
   careerDays:0,studyCamps:0,renovations:0,fairs:0,graduates:0,lastClass:null,
   graduations:0,sports:0,exhibition:null,festivals:[],
   alumni:[{id:0,found:-1,visit:null}]
 }}
}
const makeTeacher=(id,t,past)=>({
 id,age:teachers[id].age+year(t)-2026,joined:t,loyalty:past?78:67+id%4*3,
 papers:past?.papers||0,years:past?.years||0,fellow:!!past?.fellow,renewed:!!past,
 distinguished:past?.distinguished??null
})
// Bring a migrated save into alignment with actual employees, without retroactive pay or honors.
function current(s){
 const raw=s.people??peopleStart().people
 const p={...raw,teams:raw.teams.slice(),past:raw.past.map(x=>({...x})),
   alumni:raw.alumni.map(x=>({...x})),festivals:raw.festivals.slice()}
 const ids=new Set(s.acad?.staff??[])
 p.staff=[...ids].map(id=>{
   const present=raw.staff.find(x=>x.id===id)
   if(present)return {...present}
   const person=makeTeacher(id,s.t,raw.past.find(x=>x.id===id))
   const joined=s.history?.findLast(h=>h.job===id+1)
   if(joined){
     person.joined=joined.t
     person.years=Math.max(0,s.t-joined.t)
     person.papers=(s.acad?.won?.[teachers[id].k]||0)
   }
   return person
 })
 p.past=p.past.filter(x=>!ids.has(x.id))
 return p
}
const inTeam=(p,k)=>p.staff.filter(x=>teachers[x.id].k===k)
const nearRetirement=(person,t)=>person.age===64&&year(t+1)>year(t)
function eligibility(x,p){
 if(x.fellow)return '已当选院士'
 if(x.years<4)return '累计任教满 4 学期'
 if(!p.teams[teachers[x.id].k])return '需组建所在科研团队'
 if(x.papers<2)return '还需 '+(2-x.papers)+' 篇合作论文'
 if(x.loyalty<70)return '忠诚度需达 70'
 return ''
}
function offer(s,p,id){
 const spring=s.t%2===1
 const qty=(v,n)=>Math.max(0,n-v)
 const team=(i)=>inTeam(p,i)
 // A campus plan commits a fixed cost based on completed facilities, not queued projects.
 const place=(i)=>s.levels[i]-1
 const make=(name,cost,stats,desc,reason='')=>({id,name,cost,stats,desc,reason})
 switch(id){
 case 0:return make('暂不安排',0,{},'')
 case codes.job:return make('京师双选会',520-place(9)*60,{4:2},'新增签约岗位。京师广场每升级一次少支出 60 万。')
 case codes.exam:return make('木铎考研营',420-place(1)*45,{1:1,4:1},'组建真题讨论组。图书馆每升级一次少支出 45 万。')
 case codes.dorm:return make('宿舍微改造',580,{5:2,6:1},'加装隔音与洗衣设施。每级宿舍可开展一次。',p.renovations>=s.levels[6]?'需升级学生宿舍':'')
 case codes.clubs:return make('社团开放日',285,{5:1,4:1},'开放京师广场，扶持 4 个新社团。',p.clubs>=100?'社团席位已满':'')
 case codes.commence:return make('木铎毕业典礼',480-place(3)*45,{4:2,5:1},'京师学堂拨穗，校友给毕业班写一封信。',spring?'':'春季学期开放')
 case codes.games:return make('秋季运动会',360-place(5)*40,{5:2,6:1},'东操场院系接力，组织学生志愿者。',spring?'秋季学期开放':'')
 case codes.exhibit:return make('百年校庆回顾展',1260,{3:3,1:1,5:1},'在前主楼展出校史手稿、毕业照与老教具，每局限一次。',p.exhibition!==null?'已永久开放':'')
 case codes.benefits:return make('全校教师发展日',420+90*p.staff.length,{2:1},'为全体受聘教授排出研修日，忠诚度各增加 10。',!p.staff.length?'需先签约教授':'')
 }
 if(id>=codes.team&&id<codes.mentor){
   const k=id-codes.team,v=p.teams[k]
   return make((v?'扩建':'组建')+teams[k],650+360*v,{0:1,2:1},'成员忠诚度 +8。每次本学科课题结项，开放成果研讨。',!team(k).length?'需聘任本学科教师':!qty(v,3)?'团队已达 3 级':'')
 }
 if(id>=codes.mentor&&id<codes.visit){
   const badge=id>=codes.fellow,j=id-(badge?codes.fellow:codes.mentor),x=p.staff.find(a=>a.id===j)
   const name=teachers[j].name
   const why=!x?'未在职':nearRetirement(x,s.t)?'本期末退休':''
   return badge?make('推荐'+name+'参评院士',1650,{0:2,3:2,2:2},'按游戏评审条件当选院士，忠诚度 +20。',why||eligibility(x,p))
    :make(name+' · 留任支持',335,{2:1},'配备助教并保留独立研究时间，忠诚度 +24。',why)
 }
 if(id>=codes.visit&&id<codes.visit+alum.length){
   const a=alum[id-codes.visit],x=p.alumni.find(x=>x.id===a.id)
   return make(a.project,480,a.gain,'合作后第 2、4 个学期，分别收到 '+fmt(a.award)+' 校友捐赠。',!x?'尚未联络':x.visit!==null?'已达成合作':'')
 }
 return make('',0,{},'','未识别的安排')
}
function blocked(s,id,forecast){
 if(!enabled(s))return '本期尚未开放'
 if(ended(s))return '任期已结束'
 if(!Number.isInteger(id)||id<0||id>=codes.visit+alum.length)return '无效项目'
 const why=offer(s,current(s),id).reason
 if(why)return why
 if(forecast({...s,care:id}).cash<0)return '需更多经费'
 return ''
}

export function peopleChoose(s,id,forecast){
 if(id===s.care||blocked(s,id,forecast))return s
 return {...s,care:id}
}
export function peopleRestore(s,row,forecast){
 const id=row.care===undefined?0:row.care
 if(id===0)return s
 if(blocked(s,id,forecast))throw Error('存档中的师生计划无效')
 return {...s,care:id}
}

// Career paths refer to disjoint groups. Half the graduating class applies for further study.
// Occupancy and program counts, not a raw roll, determine the student life display.
function updateStudents(s,p,id,stats,note){
 const built=i=>s.levels[i]-1+Number(s.plan?.includes(i))
 const {job,exam,dorm,clubs,commence,games,exhibit}=codes
 if(id===job)p.careerDays++
 if(id===exam)p.studyCamps++
 if(id===dorm)p.renovations++
 if(id===clubs){p.fairs++;p.clubs=Math.min(100,p.clubs+4)}
 if(id===commence)p.graduations++
 if(id===games)p.sports++
 if(id===exhibit)p.exhibition=s.t
 if([commence,games,exhibit].includes(id))p.festivals=[...p.festivals.slice(-5),{id,t:s.t}]
 p.dorm=limit(64+built(6)*5+p.renovations*9+built(7)*2-(s.acad?.cohorts?.length||0)*3-(s.intake===2?3:0))
 const teach=s.stats[1]+(stats[1]||0)
 const employ=s.stats[4]+(stats[4]||0)
 p.exam=limit(48+Math.floor((teach-60)/3)+built(1)*2+7*p.studyCamps,10,82)
 p.study=Math.round(p.exam/2)
 const prospects=56+Math.floor((employ-60)/4)+built(9)+3*p.careerDays+p.graduations+Math.floor(p.fairs/2)
 p.employment=limit(prospects,10,98-p.study)
 if(s.t%2===1){
   const students=24680+720*built(4)+960*built(6)+(s.acad?.students||0)
   const size=Math.round(students/4)
   const hired=Math.round(size*p.employment/100),postgrad=Math.round(size*p.study/100)
   p.graduates+=size
   p.lastClass={year:year(s.t),size,hired,postgrad,seeking:size-hired-postgrad,ceremony:id===commence}
   if(id===commence)note.push(size.toLocaleString('zh-CN')+' 人毕业，其中 '+postgrad.toLocaleString('zh-CN')+' 人升学')
 }
}
function support(s,p,action,stats,note,retired){
 const id=action.id
 const active=s.acad?.project
 if(id>=codes.team&&id<codes.mentor)p.teams[id-codes.team]++
 const created=id>=codes.team&&id<codes.mentor?id-codes.team:-1
 const currentTeam=active?inTeam(p,active.k):[]
 if(active&&currentTeam.length&&p.teams[active.k]){
   const n=p.teams[active.k]
   stats[0]=(stats[0]||0)+(n===3?2:1)
   if(n>=2)stats[1]=(stats[1]||0)+1
   note.push(teams[active.k]+'举办成果研讨')
 }
 for(const x of p.staff){
   const {name,k}=teachers[x.id]
   const completed=active?.k===k
   const old=x.loyalty
   const promotion=id===codes.fellow+x.id
   const bonus=id===codes.benefits?10:id===codes.mentor+x.id?24:promotion?20:created===k?8:0
   const adjustment=completed?6:0
   const decay=Math.max(1,4-p.teams[k]-Number(x.fellow))
   x.loyalty=limit(old+bonus+adjustment-decay)
   if(completed)x.papers+=active.papers
   if(promotion){x.fellow=true;x.distinguished=s.t;note.push(name+'当选院士')}
   const retirement=nearRetirement(x,s.t)
   x.years++
   x.age+=year(s.t+1)-year(s.t)
   if(retirement||x.loyalty<25){
     x.reason=retirement?'退休':'未续聘'
     x.ended=s.t
     p.past.push({...x})
     retired.push(x.id)
     note.push(name+x.reason+'，下期起停发薪酬')
     if(!retirement)stats[2]=(stats[2]||0)-1
   }else if(old>=35&&x.loyalty<35)note.push(name+'有离任意向')
 }
 p.staff=p.staff.filter(x=>!retired.includes(x.id))
 const recruit=s.job-1
 if(recruit>=0&&recruit<teachers.length&&!p.staff.some(x=>x.id===recruit)&&!retired.includes(recruit)){
   const person=makeTeacher(recruit,s.t+1,p.past.find(x=>x.id===recruit))
   person.joined=s.t
   person.years++ // Payroll starts in the signing term.
   p.past=p.past.filter(x=>x.id!==recruit)
   p.staff.push(person)
   if(person.renewed)note.push(teachers[recruit].name+'返聘到岗')
 }
}
function alumni(s,p,id,incoming,note){
 if(id>=codes.visit){
   const alumnus=p.alumni.find(x=>x.id===id-codes.visit)
   if(alumnus)alumnus.visit=s.t
 }
 let amount=0
 for(const a of p.alumni){
   if(a.visit!==null&&[2,4].includes(s.t-a.visit))amount+=alum[a.id].award
 }
 if(amount){
   incoming['校友项目捐赠']=amount
   note.push('杰出校友捐赠 '+fmt(amount))
 }
 const awards=[true,p.fairs>0,!!(s.acad?.grants||s.acad?.project),p.graduations>0&&p.employment>=60,
   p.exam>=60,p.sports>0&&(s.levels[5]>1||s.plan?.includes(5))]
 awards.forEach((ok,k)=>{
   if(ok&&!p.alumni.some(x=>x.id===k)){
     p.alumni.push({id:k,found:s.t,visit:null})
     note.push('联络杰出校友'+alum[k].name)
   }
 })
}
export function peopleForecast(s){
 const stats={},incoming={},outgoing={},retired=[],note=[]
 if(!enabled(s)||ended(s))return {people:s.people,stats,incoming,outgoing,note:'',retired}
 const p=current(s)
 let action=offer(s,p,s.care||0)
 if(action.reason)action=offer(s,p,0)
 const id=action.id
 if(id){
   Object.assign(stats,action.stats)
   outgoing['师生专项']=action.cost
   if(id<codes.fellow||id>=codes.visit)note.push(action.name)
 }
 support(s,p,action,stats,note,retired)
 updateStudents(s,p,id,stats,note)
 alumni(s,p,id,incoming,note)
 return {people:p,stats,incoming,outgoing,note:note.join(' · '),retired}
}

// Compact, self-contained panel. The host owns the dialog and forwards button ids.
const names=['师资团队','学生发展','杰出校友','校园庆典']
const style=`<style>
.ps{--p:#15594f;--sage:#e8f1e8;--sep:#dfe5d9;font-size:13px;isolation:isolate}
.ps small{font-size:12px;line-height:1.55}
.ps-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:4px;background:#e6eee6;border-radius:12px;gap:3px;position:sticky;top:0;z-index:2}
.ps-tabs button{min-height:37px;border-radius:9px;font-weight:650}
.ps-tabs button[aria-pressed=true]{background:var(--p);color:#fffdf4;box-shadow:0 2px 5px #0a36243d}
.ps-tabs button[aria-pressed=false]:hover{background:#fff8}
.ps-hero{margin:10px 0;border-radius:15px;overflow:hidden;position:relative;padding:17px;background:linear-gradient(115deg,#133d3b,#227366);color:#fffef4;isolation:isolate}
.ps-hero svg{position:absolute;bottom:0;right:-10px;z-index:-1;width:260px}
.ps-hero>small{letter-spacing:.12em;color:#f7d795;display:block}
.ps-hero>b{font-size:21px;line-height:1.5;display:block;margin:4px 0}
.ps-hero>span{color:#dbefe8;display:block;max-width:67%;line-height:1.6}
.ps-receipt{background:#fff0d5;display:flex;align-items:center;justify-content:space-between;color:#824d1d;gap:9px;line-height:1.65;padding:9px 12px;border-radius:10px;margin:8px 0}
.ps-receipt button{font-weight:700;font-size:12px;min-height:30px;border:1px solid #ae875f6b;padding:4px 10px;border-radius:8px}
.ps-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0}
.ps-three{grid-template-columns:repeat(3,minmax(0,1fr))}
.ps-cards:not(.ps-three)>.ps-card:last-child:nth-child(odd){grid-column:1/-1}
.ps-card{background:#fff;border:1px solid var(--sep);border-radius:14px;padding:13px;display:flex;flex-direction:column;gap:8px;min-width:0}
.ps-card.is-plan{border-color:var(--p);box-shadow:inset 0 0 0 1px var(--p);background:#f8fcf7}
.ps-lead{display:flex;align-items:center;gap:9px}
.ps-lead>i{background:var(--sage);color:var(--p);font:700 22px KaiTi,serif;flex:none;border-radius:50%;height:38px;width:38px;display:grid;place-items:center}
.ps-lead.noted>i{background:#ffefca;color:#99662d}
.ps-lead b,.ps-card>strong{font-size:15px;line-height:1.45}
.ps-lead small{display:block;line-height:1.5}
.ps-meter{display:grid;gap:5px}
.ps-meter span{display:flex;gap:4px;align-items:center;justify-content:space-between;line-height:1.5;font-size:12px}
.ps-meter>i,.ps-cohort{display:flex;height:6px;overflow:hidden;border-radius:8px;background:#e7efe4}
.ps-meter>i i,.ps-cohort i{background:#327f6b;border-radius:inherit}
.ps-meter.warn>i i{background:#d28440}
.ps-meter.warn b{color:#a34a33}
.ps-highlight{padding:6px 8px;background:var(--sage);color:var(--p);font-size:12px;line-height:1.6;border-radius:7px;font-weight:650}
.ps-tip{color:#596e67;line-height:1.7;margin:7px 0;font-size:12px}
.ps-intro{margin:15px 0 8px;color:#163e38;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:5px}
.ps-intro b{font-size:15px}
.ps-controls{display:flex;gap:6px;margin-top:auto;align-items:stretch}
.ps-controls button{flex:1;min-height:37px;line-height:1.5;padding:6px 8px;font-weight:650;font-size:12px;border-radius:9px;background:var(--p);color:white}
.ps-controls button[aria-pressed=true]{background:#183b37;color:#ffd783}
.ps-controls button:disabled{background:#edf1ec;opacity:1;color:#637873}
.ps-controls button:not(:disabled):hover{filter:brightness(1.13)}
.ps-line{display:flex;gap:10px;justify-content:space-between;align-items:center;background:#eff4e9;margin-bottom:8px;border-radius:11px;padding:9px 12px}
.ps-line small{display:block}.ps-line .ps-controls{flex:none;margin:0}
.ps-quote{line-height:1.6;color:#5a6d63}
.ps-cohort{height:11px;margin:9px 0;border-radius:6px;background:#eee8d8}
.ps-cohort i{border-radius:0}
.ps-cohort i+i{background:#daa253}
.ps-details{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;font-size:12px;margin-bottom:8px}
.ps-fest{margin-top:-13px;margin-left:-13px;margin-right:-13px;border-radius:13px 13px 0 0;position:relative;overflow:hidden;min-height:90px;color:#fff7db;padding:14px;isolation:isolate}
.ps-fest>svg{position:absolute;bottom:0;right:-10px;width:145px;z-index:-1}
.ps-fest small{color:#ffdf9f;font-size:11px}
.ps-fest strong{font-size:17px;display:block;margin-top:2px}
@media(max-width:700px){
 .ps-tabs{font-size:12px;padding:3px;gap:1px}
 .ps-hero{padding:12px}.ps-hero>b{font-size:18px}.ps-hero>span{font-size:12px;max-width:100%}
 .ps-hero svg{opacity:.3;width:190px}
 .ps-three{grid-template-columns:1fr}
 .ps-card{padding:11px;gap:7px}
 .ps-fest{min-height:68px;margin:-11px -11px 0}
 .ps-controls button{min-height:38px}
 .ps-line{flex-wrap:wrap}
}
@media(max-width:530px){.ps-cards{grid-template-columns:1fr}.ps-fest>svg{width:155px}.ps-card{gap:7px}.ps-details{gap:4px}}
</style>`
function skyline(kind){
 const scene=[
  '<path d="M10 102V57H73V43H96V33H142V43H166V57H230V102M1 102H238M97 43H141M77 53H162"/><path d="M20 66H63M20 81H63M176 66H220M176 81H220M83 60V100M95 60V100M108 60V100M130 60V100M143 60V100M155 60V100" stroke-width="5" stroke-dasharray="6 5"/><path d="M117 32V9L139 15L117 22Z" fill="#ffe4a6"/>',
  '<ellipse cx="118" cy="87" rx="106" ry="26"/><ellipse cx="118" cy="87" rx="88" ry="19"/><ellipse cx="118" cy="87" rx="73" ry="15"/><g stroke-width="5" stroke-linecap="round"><path d="M100 54L119 42 136 52 159 35M126 46L108 68 82 66 68 53M108 68L135 75 139 95"/><circle cx="135" cy="28" r="7" fill="#ffe4a6"/></g>',
  '<path d="M27 86Q61 77 115 99Q157 78 206 86V38Q166 30 115 52Q65 30 27 38ZM115 52V99M18 46V94Q72 90 115 107Q159 90 215 94V46M46 53L99 64M46 67L93 78M140 64L192 53M140 78L192 67"/><path d="M126 33L160 6L156 30L135 36L153 14Z" fill="#ffe4a6"/>',
  '<path d="M34 40L115 12 198 40 115 68Z" fill="#e6b868" fill-opacity=".52"/><path d="M60 51L65 82Q118 112 166 82L172 51M194 41V84M186 93L194 77L201 93Z"/><g stroke-width="4"><path d="M36 71L27 86M179 16L187 4M12 22L23 31M218 58L226 69M128 99L134 109"/></g>'
 ][kind]
 return '<svg viewBox="0 0 240 112" fill="none" stroke="#fff2c9" opacity=".55" stroke-width="2" aria-hidden="true">'+scene+'</svg>'
}
const tag=(text)=>'<div class="ps-highlight">'+text+'</div>'
const tip=text=>'<div class="ps-tip">'+text+'</div>'
const head=(a,b='')=>'<div class="ps-intro"><b>'+a+'</b><small>'+b+'</small></div>'
const effects=m=>Object.entries(m).map(([i,n])=>labels[i]+' '+signed(n)).join(' · ')
const avatar=(letter,title,caption,noted=false)=>`<div class="ps-lead ${noted?'noted':''}"><i>${letter}</i><div><b>${title}</b><small>${caption}</small></div></div>`
function meter(title,value,after,unit='%',warn=false){
 return `<div class="ps-meter ${warn?'warn':''}"><span>${title}<b>${value}${unit}${value!==after?' → '+after+unit:''}</b></span><i><i style="width:${limit(value)}%"></i></i></div>`
}
export function peopleView(s,tab,forecast,contacts=''){
 if(!Number.isInteger(tab)||!names[tab])tab=0
 const p=current(s),done=ended(s),active=enabled(s)&&!done
 const price=id=>offer(s,p,id)
 const choice=price(active?s.care||0:0)
 const predicted=active?peopleForecast(s).people:p
 const estimate=active?forecast(s).cash:s.cash
 const intro=(headline,subtitle,kind=tab)=>`<div class="ps-hero">
   ${skyline(kind)}<small>京师手记　 /　 ${names[tab]}</small><b>${headline}</b><span>${subtitle}</span></div>`
 function action(id,label='安排'){
   const selected=active&&s.care===id
   const idForButton=selected?0:id
   const why=blocked(s,idForButton,forecast)
   const text=why||(selected?'撤销计划':label+' · '+fmt(price(id).cost))
   return `<button data-action="care" data-id="${idForButton}" aria-pressed="${selected}" ${why?'disabled':''}>${text}</button>`
 }
 const group=(...controls)=>'<div class="ps-controls">'+controls.join('')+'</div>'
 const card=(ids,body)=>'<div class="ps-card '+(active&&ids.includes(s.care)?'is-plan':'')+'">'+body+'</div>'
 const basic=(id,additional='',label='安排')=>{
   const a=price(id)
   return card([id],'<strong>'+a.name+'</strong><small>'+a.desc+'</small>'+additional+tag(effects(a.stats))+group(action(id,label)))
 }
 function staff(){
   const atRisk=p.staff.filter(x=>x.loyalty<35).length
   const staffCards=p.staff.map(x=>{
     const f=teachers[x.id],supportId=codes.mentor+x.id,fellowId=codes.fellow+x.id
     const next=predicted.staff.find(t=>t.id===x.id)
     const after=next||predicted.past.find(t=>t.id===x.id)||x
     const caption=f.field+' · '+x.age+' 岁 · '+(x.renewed?'返聘':'在聘')+' · 累计 '+x.years+' 学期'
     const career=x.fellow?'院士':'教授'
     const info=next?(x.loyalty<35?'有离任意向，建议安排留任支持。':f.quote):
       (after.reason==='退休'?'本期满 65 岁，荣休后可返聘。':'预计期末未续聘，可安排留任支持。')
     return card([supportId,fellowId],avatar(f.name[0],f.name+' '+career,caption,x.fellow)+
       '<div class="ps-quote">'+info+'</div>'+
       '<button class="talk-staff" data-action="facultyNews" data-id="'+x.id+'">'+temperament(x.id)+' · 聊聊近况　›</button>'+
       meter('忠诚度',x.loyalty,after.loyalty,'',!next||x.loyalty<35)+
       '<small>'+disciplines[f.k]+' · 论文 '+x.papers+' 篇 · 薪酬 '+fmt(f.salary)+'/期</small>'+
       group(action(supportId,'留任'),action(fellowId,'荐为院士')))
   }).join('')
   const labCards=teams.map((title,k)=>{
     const x=price(codes.team+k),level=p.teams[k],members=inTeam(p,k)
     const staff=members.map(m=>teachers[m.id].name).join('、')
     return card([x.id],avatar(disciplines[k][0],title,level?'团队等级 '+level+'/3':'等待组建')+
       '<small>'+special[k]+' · '+(staff||'暂缺研究成员')+'</small>'+tag(effects(x.stats))+
       group(action(x.id,level?'扩建':'组建')))
   }).join('')
   const past=p.past.map(x=>teachers[x.id].name+' · '+x.reason+'（'+year(x.ended+1)+'）').join('　')
   return intro('在聘 '+p.staff.length+' 人　院士 '+p.staff.filter(x=>x.fellow).length+' 人',
    atRisk?'有 '+atRisk+' 位教师希望重新商议聘约。':'让每位教师找到一群能一起做研究的人。')+
    (staffCards?
      `<div class="ps-line"><div><b>教师发展日</b><small>全员忠诚度 +10 · 师资 +1</small></div>${group(action(codes.benefits))}</div>
      <div class="ps-cards">${staffCards}</div>`+
      tip('留任支持增加 24 忠诚度与 1 点师资。当选院士增加 20 忠诚度，科研、师资、国际影响各加 2。任教满 4 学期、团队已成立、合作论文至少 2 篇且忠诚度达 70 即可推荐。'):
      `<div class="ps-line"><div><b>从第一位教授开始</b><small>到学术发展签约，次学期即可安排团队。</small></div>${group('<button data-action="acad">去引进人才</button>')}</div>`)+
    (past?tip('离任档案　'+past+'。可在学术发展再次签约。'):'')+
    head('科研团队','每个学科可组建一支团队')+'<div class="ps-cards ps-three">'+labCards+'</div>'+
    tip('组建或扩建使成员忠诚度 +8。本学科课题结项时，成员获得合作论文与 6 点忠诚度。团队另获科研 +1，二级起教学 +1，三级科研改为 +2。')+
    tip('每期忠诚度自然下降 4 点，每级团队或院士头衔各减缓 1 点，最低下降 1 点。低于 25 时离任，师资减 1。满 65 岁时退休，离任次学期起停发薪酬。人物与院士评审均为游戏设定。')
 }
 function students(){
   const other=100-p.study-p.employment,latest=p.lastClass
   const report=latest?`<div class="ps-line"><div><b>${latest.year} 届 · ${latest.size.toLocaleString('zh-CN')} 人毕业</b><small>签约 ${latest.hired} 人　升学 ${latest.postgrad} 人　其他去向 ${latest.seeking} 人</small></div></div>`:''
   return intro('已送别 '+p.graduates.toLocaleString('zh-CN')+' 名毕业生','春季统计毕业去向，学生服务每学期都可安排。',2)+contacts+
    head('本届毕业去向估计','签约就业与升学分别统计')+
    `<div class="ps-cohort"><i style="width:${p.employment}%"></i><i style="width:${p.study}%"></i></div>
    <div class="ps-details"><b>签约就业 ${p.employment}%</b><b>升学 ${p.study}%</b><span>其他去向 ${other}%</span></div>`+report+
    '<div class="ps-cards">'+
      basic(1,meter('签约就业',p.employment,predicted.employment),'办双选会')+
      basic(2,meter('考研录取率',p.exam,predicted.exam),'开设营队')+
      basic(3,meter('宿舍舒适度',p.dorm,predicted.dorm)+'<small>已改造 '+p.renovations+' / '+s.levels[6]+' 次</small>','改善住宿')+
      basic(4,meter('活跃社团',p.clubs,predicted.clubs,' 个'),'办开放日')+'</div>'+
    tip('模拟每届一半学生考研，录取者计入升学，其余学生参与就业。图书馆与教学投入提高录取率，双选会与京师广场改善签约机会。扩招会增加住宿压力。')+
    tip('毕业去向和活动辅导数据从本功能启用起统计。箭头显示已安排计划在期末的预计变化。')
 }
 function graduates(){
   const list=alum.map(a=>{
     const x=p.alumni.find(x=>x.id===a.id)
     const id=codes.visit+a.id
     const award=x?.visit
     const remaining=award!=null?[2,4].filter(n=>n+award>=s.t):[]
     const status=!x?'联络条件 · '+a.goal:award==null?'可邀返校 · '+a.project:remaining.length?
       '下笔捐赠 · '+formatTerm(award+remaining[0])+' '+fmt(a.award):'已获捐赠 '+fmt(2*a.award)
     return card([id],avatar(a.name[0],a.name,a.role,!!x)+'<div class="ps-quote">'+a.story+'</div>'+
       tag(status)+'<small>'+a.project+' · '+effects(a.gain)+'</small>'+group(action(id,'邀请返校')))
   }).join('')
   const count=p.alumni.filter(x=>x.visit!==null).length
   return intro('联络 '+p.alumni.length+' / '+alum.length+' 人　共建 '+count+' 项','每位校友可合作一次。签约后第 2 和第 4 个学期各捐赠一笔经费。',2)+
    '<div class="ps-cards">'+list+'</div>'+tip('每学期末核对联络条件。杰出校友为虚构角色，项目捐赠可在财务处查看。')
 }
 function festivals(){
   const items=[
     [5,'春季 · '+p.graduations+' 届',3,'#63504b','#a47447'],
     [6,'秋季 · '+p.sports+' 届',1,'#13534e','#338171'],
     [7,'1902 — 2002 · 纪念展',0,'#733842','#b14c38']
   ]
   return intro('校园里的大日子','把一次典礼、一场接力和几代人的记忆留在这座校园。',3)+
    '<div class="ps-cards ps-three">'+items.map(([id,season,kind,left,right])=>{
      const a=price(id)
      const poster=`<div class="ps-fest" style="background:linear-gradient(125deg,${left},${right})">${skyline(kind)}
      <small>${season}</small><strong>${a.name}</strong></div>`
      return card([id],poster+'<small>'+a.desc+'</small>'+tag(effects(a.stats))+group(action(id,id===7?'布展':'举办')))
    }).join('')+'</div>'+
    (p.exhibition!==null?tag('校史回顾展 · '+formatTerm(p.exhibition)+' 开幕，常设于前主楼。'):'')+
    head('校园剪影','保留最近六次活动')+
    (p.festivals.length?[...p.festivals].reverse().map(x=>'<div class="ps-line"><b>'+price(x.id).name+'</b><small>'+formatTerm(x.t)+'</small></div>').join(''):
       tip('第一场活动结束后，校园剪影会记录举办时间。'))+
    tip('春季照常毕业。举办典礼会额外改善毕业发展，升级京师学堂和东操场可分别降低典礼与运动会的费用。百年校庆为校史回顾展。')
 }
 const receipt=choice.id?`<div class="ps-receipt"><div><b>已安排　${choice.name}</b><br>师生专项 ${fmt(choice.cost)} · 预计期末 ${fmt(estimate)}</div><button data-action="care" data-id="0">撤销</button></div>`:
  tip(done?'任期已结束。':'每学期一项师生计划，另选将替换当前安排，学期末生效。预计期末结余 '+fmt(estimate)+'。')
 const nav=names.map((title,k)=>`<button data-action="peopletab" data-id="${k}" aria-pressed="${tab===k}">${title}</button>`).join('')
 return style+`<section class="ps"><div class="ps-tabs">${nav}</div>${receipt}${[staff,students,graduates,festivals][tab]()}</section>`
}
function formatTerm(t){
 return year(t)+' 年'+(t%2?'春':'秋')
}
