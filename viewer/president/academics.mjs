// All edits are plans. Only a settlement changes the faculty, cohorts and research record.
// The replay log contains two small integer choices, never precomputed grants or stats.
const fields=[
 {name:'教育学',color:'#157769',symbol:'教',site:4,lab:'教学楼',stages:['师范生实践基地','课堂观察中心','教师发展研究院'],gain:{1:2,4:1},topic:'乡村课堂追踪调查'},
 {name:'心理学',color:'#7658a0',symbol:'心',site:1,lab:'图书馆',stages:['行为实验室','脑与认知中心','发展心理研究院'],gain:{0:1,5:2},topic:'青少年睡眠与记忆'},
 {name:'人工智能',color:'#2a6da3',symbol:'智',site:2,lab:'科技楼',stages:['机器学习工坊','智能交互中心','教育智能研究院'],gain:{0:2,3:1},topic:'个性化学习助手'}
]
const faculty=[
 ['林知远','课程设计',2200,160,2,{2:2,1:1}],
 ['周晏','学习评价',3400,230,3,{2:2,4:2}],
 ['孟雨禾','教师教育',4700,320,4,{2:3,3:2}],
 ['何清禾','发展心理',2800,190,2,{2:2,5:2}],
 ['罗嘉木','认知神经',4100,260,4,{2:2,0:2}],
 ['许言','情绪调节',2000,130,1,{2:1,5:2}],
 ['严屿','语言智能',4500,300,4,{2:2,0:2,3:1}],
 ['唐悦','机器视觉',2500,160,2,{2:2,4:1}],
 ['陆行舟','学习分析',3400,240,3,{2:2,0:2}]
].map(([name,subject,fee,salary,power,gain],id)=>({id,name,subject,fee,salary,power,gain}))
const names=['科研','教学','师资','国际影响','就业','满意度','环境']
const effects=v=>Object.entries(v).map(([k,n])=>names[k]+' '+(n>0?'+':'')+n).join(' · ')
const fmt=n=>n.toLocaleString('zh-CN')+' 万'
const sumPay=staff=>staff.reduce((n,id)=>n+faculty[id].salary,0)
const group=(a,k)=>a.staff.filter(id=>Math.floor(id/3)===k)
const available=(s,k)=>[0,1,2].map(i=>k*3+((s.t+i)%3)).find(id=>!s.acad.staff.includes(id))
const nextFee=[2600,3900,5700]
export function academics(){
 return {acad:{staff:[],levels:[0,0,0],cohorts:[],students:0,papers:0,grants:0,won:[0,0,0],project:null},job:0,intake:0}
}
// Panel criteria rotate predictably. Only completed facilities and appointments are eligible.
function review(s,k){
 const a=s.acad,team=group(a,k),f=fields[k],tier=a.won[k]
 const power=team.reduce((v,id)=>v+faculty[id].power,0)+a.levels[k]*2+s.levels[f.site]-1
 const line=4+(s.t+k*2)%3+2*tier
 const papers=power>=line+3?2:1
 return {line,power,papers,award:2600+600*tier+400*(papers-1),topic:f.topic}
}
function blocked(s,job,intake){
 if(!Number.isInteger(job)||job<0||job>15||!Number.isInteger(intake)||intake<0||intake>2)return '计划无效'
 if(!s.free&&s.t>=20)return '任期已结束'
 if(intake&&s.t%2)return '秋季开放招生'
 if(intake===2&&s.acad.cohorts.filter(t=>t>s.t).length>=s.levels[6])return '请先升级学生宿舍'
 if(!job)return ''
 const a=s.acad
 if(job<=9){
   const k=Math.floor((job-1)/3)
   if(group(a,k).length>=2)return '团队已满'
   if(available(s,k)!==job-1)return '候选人已更新'
 }else if(job<=12){
   const k=job-10
   if(a.levels[k]>=3)return '已达一流学科'
   if(a.levels[k]===1&&!group(a,k).length)return '需引进本学科教师'
   if(a.levels[k]===2&&!a.won[k])return '需完成本学科课题'
 }else{
   if(!s.free&&s.t===19)return '任期内无法结题'
   if(a.project)return '请先完成在研课题'
   const k=job-13,{line,power}=review(s,k)
   if(!group(a,k).length)return '需引进本学科教师'
   if(power<line)return '距立项还差 '+(line-power)+' 分'
 }
 return ''
}
const scholarship=s=>s.rank<=10?1000:1500
const intakeEffects=[{},{1:1,4:1},{5:-1,3:1}]
const intakeNames=['常规招生','拔尖奖学金','跨省扩招']
export function academicForecast(s){
 const job=s.job||0,intake=s.intake||0
 const prev=s.acad||academics().acad
 const a={...prev,staff:[...prev.staff],levels:[...prev.levels],won:[...prev.won],cohorts:prev.cohorts.filter(t=>t>s.t),project:null}
 const stats={},incoming={},outgoing={},note=[]
 const add=m=>{for(const k in m)stats[k]=(stats[k]||0)+m[k]}
 if(prev.project){
   const {k,award,papers,topic}=prev.project
   a.won[k]++;a.grants++;a.papers+=papers
   incoming['课题结项拨款']=award
   add({0:papers+1,3:papers})
   note.push('《'+topic+'》结题，发表 '+papers+' 篇论文，获 '+fmt(award))
 }
 if(job&&job<=9){
   const f=faculty[job-1]
   a.staff.push(f.id);outgoing['人才安家费']=f.fee;add(f.gain)
   note.push('聘任'+f.name+'教授')
 }else if(job>=10&&job<=12){
   const k=job-10,l=a.levels[k]++,f=fields[k]
   outgoing['学科建设']=nextFee[l];add(f.gain)
   if(l===2)add({3:2})
   note.push(f.stages[l]+'成立')
 }else if(job>=13){
   const k=job-13
   a.project={k,...review(s,k)}
   outgoing['课题启动费']=1600
   note.push('《'+a.project.topic+'》立项')
 }
 if(a.staff.length)outgoing['新聘教授薪酬']=sumPay(a.staff)
 if(intake){
   add(intakeEffects[intake]);note.push(intakeNames[intake])
   if(intake===1)outgoing['新生奖学金']=scholarship(s)
   if(intake===2){a.cohorts.push(s.t+8);outgoing['招生与安置']=200}
 }
 a.students=400*a.cohorts.length
 return {acad:a,incoming,outgoing,stats,note:note.join(' · ')}
}
function reason(s,job,intake,forecast){
 const message=blocked(s,job,intake)
 if(message)return message
 if(forecast({...s,job,intake}).cash<0)return '需更多经费'
 return ''
}
export function academicChoose(s,action,id,forecast){
 if(action!=='acadjob'&&action!=='acadintake')return s
 const job=action==='acadjob'?id:s.job,intake=action==='acadintake'?id:s.intake
 return reason(s,job,intake,forecast)?s:{...s,job,intake}
}
export function academicRestore(s,row,forecast){
 const {job=0,intake=0}=row
 if(job===0&&intake===0)return s
 if(reason(s,job,intake,forecast))throw Error('存档中的学术计划无效')
 return {...s,job,intake}
}

// Portraits are original illustrations for fictional professors.
function portrait(id,color){
 const glasses=[0,2,3,6,8].includes(id)
 const fringe=[1,2,4,6,7].includes(id)
 const hair=['#403433','#252f3e','#51382b','#2b2426','#525054','#433334','#252939','#593532','#474754'][id]
 const skin=['#f0ba90','#ffdab5','#f6c9a4'][id%3]
 return `<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
 <rect width="64" height="64" fill="${color}" opacity=".12"/>
 ${[2,3,5,7].includes(id)?'<path fill="'+hair+'" d="M16 20Q8 39 12 52H52Q51 19 43 17Z"/>':''}
 <path fill="${color}" d="M4 64Q8 44 32 44T60 64"/>
 <path fill="#fffdf4" d="M21 46L32 63 43 46 32 44Z"/>
 <path fill="${skin}" d="M26 36H38V46L32 52 26 46Z"/>
 <ellipse cx="32" cy="27" rx="15" ry="17" fill="${skin}"/>
 <path fill="${hair}" d="${fringe?'M16 29Q10 8 28 7Q51 3 48 31Q43 26 39 15Q31 24 19 22Z':'M16 32Q8 10 24 9Q31 3 43 9Q51 12 47 31L42 18Q29 22 21 17Z'}"/>
 <g fill="#31303a"><circle cx="25.5" cy="28" r="1.4"/><circle cx="38.5" cy="28" r="1.4"/></g>
 <g stroke="#39323b" stroke-width="1.25" fill="none" stroke-linecap="round">
 <path d="M29 35Q32 38 35 35"/>
 ${glasses?'<circle cx="25.5" cy="28" r="5"/><circle cx="38.5" cy="28" r="5"/><path d="M30.5 28h3"/>':''}
 </g></svg>`
}
const style=`<style>
.ac{--ac:#176d62;isolation:isolate}
.ac-nav{display:grid;grid-template-columns:repeat(4,1fr);background:#e6eee6;padding:4px;border-radius:12px;gap:3px;margin-bottom:12px}
.ac-nav button{font-size:14px;min-height:38px;border-radius:9px;font-weight:650}
.ac-nav button[aria-pressed=true]{background:#15544d;color:#fffef4;box-shadow:0 2px 5px #0a36243d}
.ac-nav button[aria-pressed=false]:hover{background:#fff8}
.ac-strip{display:grid;grid-template-columns:repeat(4,1fr);padding:13px 0;background:radial-gradient(ellipse at 85% -65%,#407e72,transparent 70%),linear-gradient(115deg,#123b3d,#205850);color:#fffdf5;border-radius:14px;text-align:center}
.ac-strip div+div{border-left:1px solid #ffffff32}
.ac-strip small{color:#c3e1da}
.ac-strip strong{display:block;font-size:18px;margin-top:4px}
.ac-strip div:last-child strong{color:#ffdf9b}
.ac-intro{display:flex;align-items:center;gap:9px;color:var(--ink);flex-wrap:wrap;margin:15px 0 10px}
.ac-intro b{font-size:15px}
.ac-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ac-card{border:1px solid #d9e1d9;background:#fff;border-radius:15px;display:flex;flex-direction:column;gap:11px;position:relative;overflow:hidden;padding:13px}
.ac-card.is-plan{border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac)}
.ac-face{display:flex;align-items:center;gap:10px}
.ac-face svg,.ac-seal{border-radius:50%;width:48px;height:48px;flex:none}
.ac-seal{display:grid;place-items:center;background:#f4f8f5;color:var(--ac);font:700 24px KaiTi,serif;box-shadow:inset 0 0 0 1px var(--ac)}
.ac-face b{font-size:16px;display:block;line-height:1.4}
.ac-face small{display:block;margin-top:3px;font-weight:600;color:var(--ac)}
.ac-card p{margin:0;font-size:13px;line-height:1.65}
.ac-info{margin-top:auto;border-top:1px solid #e5eae4;padding-top:8px;display:grid;gap:6px}
.ac-info span{display:flex;justify-content:space-between;gap:3px;font-size:12px;color:var(--muted)}
.ac-info b{font-size:13px;color:var(--ink)}
.ac-mark{background:#f3f7f4;color:var(--ac);border-radius:7px;display:block;line-height:1.6;font-size:12px;padding:6px 7px;font-weight:650}
.ac-line{display:flex;gap:4px;margin-bottom:7px}
.ac-line i{flex:1;border-radius:5px;height:5px;background:#e3e8e2}
.ac-line .fill{background:var(--ac)}
.ac-card button{padding:7px;font-size:13px;font-weight:650;min-height:39px;color:white;background:var(--ac);border-radius:9px}
.ac-card button:not(:disabled):hover{filter:brightness(1.15)}
.ac-card button[aria-pressed=true]{color:#fff1c6;background:#193f39}
.ac-card button:disabled{color:#687e79;background:#eef2ef;opacity:1}
.ac-record{margin-top:12px;border-radius:10px;background:#eaf2e6;font-size:13px;padding:10px 12px;line-height:1.6}
.ac-note{color:#8d602c;background:#fff1d2}
.ac-help{color:#586e66;font-size:12px;line-height:1.7;margin:9px 0 0}
@media(max-width:700px){
 .ac-nav{gap:1px;padding:3px}.ac-nav button{font-size:12px}
 .ac-grid{grid-template-columns:1fr;gap:8px}
 .ac-card{display:grid;grid-template-columns:1fr 1fr;gap:9px 10px;padding:11px}
 .ac-card>p,.ac-card .ac-line,.ac-card .ac-face,.ac-card .ac-mark{grid-column:1}
 .ac-info{grid-column:2;grid-row:1/span 2;border:0;padding:0;margin:0;align-content:center}
 .ac-card button{grid-column:2;grid-row:3;align-self:end}
 .ac-face{gap:6px}.ac-face b{font-size:14px}.ac-face small,.ac-strip small{font-size:11px}
 .ac-face svg,.ac-seal{width:36px;height:36px}.ac-seal{font-size:20px}
 .ac-strip{grid-template-columns:1fr 1fr 1fr 1.6fr;padding:10px 0}.ac-strip strong{font-size:13px}
 .ac-info b{font-size:12px}
 .ac-nav{position:sticky;top:0;z-index:1}
}
</style>`
const tabs=['人才引进','学科建设','科研项目','招生计划']
const heads=['本期候选人','学科梯队','项目评审','新生选拔']
const hints=['每学期换一批，每学科最多聘任两位教授','二级需要本学科教师，三级需要结题记录','签约教授可领衔申报，下一学期末结题','每年秋季可选一项，独立于学术名额']
const metric=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>'
const stat=(label,value)=>'<span>'+label+'<b>'+value+'</b></span>'
const person=id=>faculty[id].name
const gain=text=>'<div class="ac-mark">'+text+'</div>'
function head(f,title,subtitle,avatar){
 return '<div class="ac-face">'+(avatar||'<span class="ac-seal">'+f.symbol+'</span>')+'<div><b>'+title+'</b><small>'+subtitle+'</small></div></div>'
}
export function academicView(s,tab,forecast,compare){
 if(!tabs[tab])tab=0
 const a=s.acad,done=!s.free&&s.t>=20,f=done?null:forecast(s)
 const headline=metric('在聘教授',a.staff.length+' 人')+metric('结项课题',a.grants+' 项')+metric('论文成果',a.papers+' 篇')+metric(done?'任期结余':'预计期末结余',fmt(done?s.cash:f.cash))
 const nav=tabs.map((name,k)=>`<button data-action="acadtab" data-id="${k}" aria-pressed="${tab===k}">${name}</button>`).join('')
 function card(field,id,label,body,info){
   const admissions=tab===3,active=admissions?s.intake===id:s.job===id
   const action=admissions?'acadintake':'acadjob'
   const target=active?0:id
   const why=reason(s,admissions?s.job:target,admissions?target:s.intake,forecast)
   const text=why||(active?(id?'撤销计划':'已选常规招生'):!admissions&&s.job?'替换学术计划':label)
   return `<div class="ac-card ${active?'is-plan':''}" style="--ac:${field.color}">
    ${body}<div class="ac-info">${info}</div>
    ${!why&&!active&&compare?compare(f,forecast(admissions?{...s,intake:target}:{...s,job:target}),!!(admissions?s.intake:s.job)):''}
    <button data-action="${action}" data-id="${target}" aria-pressed="${active}" ${why||active&&!id?'disabled':''}>${text}</button></div>`
 }
 const grid=fields.map((field,k)=>{
   const staff=group(a,k),members=staff.map(person).join('、')
   if(tab===0){
     const id=available(s,k),p=faculty[id]
     return card(field,id+1,'签约 '+p.name,
       head(field,p.name,field.name+' · '+p.subject,portrait(id,field.color))+
       '<p>团队 '+staff.length+'/2　'+(members||'虚位以待')+'</p>'+gain(effects(p.gain)),
       stat('安家费',fmt(p.fee))+stat('每学期薪酬',fmt(p.salary))+stat('评审实力','+'+p.power+' 分'))
   }
   if(tab===1){
     const n=a.levels[k],line='<div class="ac-line">'+[1,2,3].map(i=>'<i class="'+(i<=n?'fill':'')+'"></i>').join('')+'</div>'
     return card(field,10+k,'发展至 '+(n+1)+' 级',
      head(field,field.name,['基础学科','重点学科','优势学科','一流学科'][n]+' · '+n+'/3')+
      '<div>'+line+(field.stages[n]||'已完成全部建设')+'</div>'+gain(n===3?'已达最高等级':effects(n===2?{...field.gain,3:(field.gain[3]||0)+2}:field.gain)),
      stat('学科建设费',n===3?'已建成':fmt(nextFee[n]))+stat('在聘教授',staff.length+' 人')+stat('课题结项',a.won[k]+' 项'))
   }
   if(tab===2){
     const r=review(s,k)
     return card(field,13+k,'申请立项',
       head(field,field.name,'本期门槛 '+r.line+' 分')+'<p>'+r.topic+'</p>'+
       gain('评审实力 '+r.power+' 分 · '+(members||'待引进教师')),
       stat('启动费','1,600 万')+stat('结项拨款',fmt(r.award))+stat('预计发表',r.papers+' 篇'))
   }
   const detail=[
    ['按原计划录取','维持现有办学规模，不占用专项经费。','收支与指标不变','0 万','不变','不变'],
    ['争取优质生源','资助拔尖新生。全国前十可获得校友联合资助，少支出 500 万。',effects(intakeEffects[1]),fmt(scholarship(s)),'不变','不变'],
    ['扩充生源覆盖','新生在校 8 学期。每级宿舍可同时接纳一届扩招学生。',effects(intakeEffects[2]),'200 万','+400 人','+72 万']
   ][k]
   return card(field,k,'选择'+intakeNames[k],
    head({...field,symbol:['校','奖','招'][k]},intakeNames[k],detail[0])+'<p>'+detail[1]+'</p>'+gain(detail[2]),
    stat('本期支出',detail[3])+stat('新增学生',detail[4])+stat('每期净增',detail[5]))
 }).join('')
 const info=[
  '签约后，薪酬从本学期扣至离任学期。现有团队每学期薪酬 '+fmt(sumPay(a.staff))+'，已计入财务处。',
  '每级学科增加 2 分评审实力。成为一流学科额外增加 2 点国际影响。',
  '评审实力由教授、学科等级与配套设施决定。教学楼、图书馆、科技楼每次升级分别为教育学、心理学、人工智能增加 1 分。超过门槛 3 分多发 1 篇论文。每篇增加 1 点科研和 1 点国际影响，结题另加 1 点科研。',
  '当前扩招学生 '+a.students+' 人。扩招名额 '+a.cohorts.filter(t=>t>s.t).length+' / '+s.levels[6]+' 届已使用。学宿费和教学成本随在校人数变化。'
 ]
 const plan=done?'任期结束，可在校长日志查看历年记录。':(f.academic||'本期还没有安排学术项目。')+' '+(s.job?'本期学术名额已用，另选项目将替换当前计划。':'人才、学科和科研共用一个名额。')+' 学期末结算。'
 return style+`<section class="ac">
 <div class="ac-nav">${nav}</div><div class="ac-strip">${headline}</div>
 <div class="ac-intro"><b>${heads[tab]}</b><small>${hints[tab]}</small></div>
 ${a.project?'<div class="ac-record ac-note">在研课题《'+a.project.topic+'》本学期末结题</div>':''}
 <div class="ac-grid">${grid}</div>
 <div class="ac-record" aria-live="polite">${plan}</div><div class="ac-help">${info[tab]}</div>
 </section>`
}

export function resident(s,id){
 if(!s.acad.staff.includes(id)||!faculty[id])return null
 return {...faculty[id],field:fields[Math.floor(id/3)],onStaff:true}
}
export function candidates(s){
 if(!s.free&&s.t>=20)return []
 return fields.map((field,k)=>({...faculty[available(s,k)],field,full:group(s.acad,k).length>=2}))
}
export function meetView(s,id,forecast){
 const p=candidates(s).find(x=>!x.full&&x.id===id)
 if(!p)return null
 const state=s.job===id+1
 return {p,state,why:reason(s,id+1,s.intake,forecast),profile:'<div class="meet">'+portrait(id,p.field.color)+'<div><small>来访教师 · '+p.field.name+'</small><h2>'+p.name+'</h2>'+p.subject+'</div></div><p>「您好，校长。我想在这里开设一门关于'+p.subject+'的课，也希望和同事一起研究'+p.field.topic+'。」</p>'}
}
