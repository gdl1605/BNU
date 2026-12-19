// All deadlines use the semester clock. A save recreates notices from decisions.
const matters={
 funds:['财务余量不足','期末结余低于 2,500 万。暂缓新建或选择增收方针，留出下期周转金。','finance',0,5,2,'学生满意度'],
 beds:['学生住宿紧张','扩招后住宿压力较大。升级宿舍、安排宿舍微改造，或改善食堂配套。','select',6,5,2,'学生满意度'],
 morale:['同学来访','满意度偏低。安排社团开放日、改善住宿或扩建食堂。','peopletab',1,4,2,'毕业发展'],
 science:['研究进展缓慢','科研实力偏低。安排科研专项、发展科研学科、申报课题或升级科技楼。','finance',0,0,1,'科研实力'],
 faculty:['教师希望面谈','有教师的留任意愿不足。安排教师发展日、个人支持或组建科研团队。','people',0,2,1,'师资力量']
}
function finding(s,f){
 const available=f.cash,care=s.care
 const warning=f.people.staff.some(x=>x.loyalty<38)
 const leaving=f.people.past.some(x=>x.ended===s.t&&x.reason==='未续聘')
 const pressure={
   funds:available<2500,
   beds:f.people.dorm<=61&&care!==3&&!s.plan.includes(6),
   morale:f.stats[5]<72&&![3,4].includes(care)&&!s.plan.some(i=>[6,7].includes(i)),
   science:f.stats[0]<60&&s.t>=4&&s.policy!==2&&!s.acad.project&&s.job<11&&!s.plan.includes(2)&&f.stats[0]<=s.stats[0],
   faculty:warning||leaving
 }
 return {pressure,leaving}
}
function mail(s,f){
 if(s.t<2)return null
 const h=s.history.at(-1)?.dispatch
 const {pressure,leaving}=finding(s,f)
 const old=h?.stage===1||h?.stage===2?h.key:''
 if(leaving)return {key:'faculty',stage:3,existing:true}
 if(old&&!pressure[old])return {key:old,stage:4}
 if(h?.stage===3||s.history.at(-2)?.dispatch?.stage===3)return null
 const key=old||['faculty','funds','beds','morale','science'].find(k=>pressure[k])
 if(!key)return null
 // Retention already has a departure rule. Never subtract a second time.
 const stage=key==='faculty'?(f.people.staff.some(x=>x.loyalty<=29)?2:1):old?h.stage+1:1
 return {key,stage}
}
function award(s,f){
 if(s.t<2||s.history.at(-1)?.dispatch?.story)return null
 const roll=(Math.imul((s.seed^(s.t+5)*1097)>>>0,2654435761)>>>0)%100
 const paper=!!s.acad.project
 const teacher=f.people.staff.some(p=>p.papers>0||p.years>=3)
 const grad=s.t%2&&f.people.employment>=61
 if(s.t===5)return ['故地重游','老校长回到京师广场，在第一封来信的背面写道，种一棵树需要耐心，办学也是一样。',1,1]
 if(s.t===13&&s.people.graduations>0)return ['一封返校信','当年在木铎下合影的学生回校试讲。她把第一届学生写给她的明信片留在了教师发展中心。',2,1]
 if(roll>=22+(s.support>=65?9:0)+(teacher?6:0))return null
 const eligible=[]
 if(paper)eligible.push(['青年学者新发现','项目组把课堂里的一处意外发现写成论文，受邀在学术年会报告。',0,2])
 if(teacher)eligible.push(['一节公开课','青年教师与学生共同备课，编写的案例被几所实习学校采用。',1,1])
 if(grad||s.care===1||s.care===2)eligible.push(['学生竞赛获奖','学生互助小组带着实践项目参赛，在国际学生创新竞赛中获奖。',3,2])
 if(s.people.fairs||s.care===4)eligible.push(['社团走出校园','同学们把社团活动办到了社区，毕业班多了一批实习伙伴。',4,1])
 if(s.levels[1]>1||s.t>=4&&s.support>=55)eligible.push(['校友捐赠','一位校友记得当年的阅览室，寄来一笔专项捐赠，支持学生购书。',-1,360])
 const recent=s.history.slice(-6).map(h=>h.dispatch?.story?.[0])
 const pool=eligible.filter(x=>!recent.includes(x[0]))
 return pool.length?pool[(s.t+(s.seed>>>4))%pool.length]:null
}
export function dispatch(s,f){
 if(s.t<s.welfareFrom||!s.free&&s.t>=20)return null
 const notice=mail(s,f)
 const story=notice?null:award(s,f)
 if(notice?.stage===3&&!notice.existing){
   const [,,,,k,n]=matters[notice.key]
   f.stats[k]=Math.max(0,f.stats[k]-n)
 }
 if(story){
   const [,,k,n]=story
   if(k<0)f.incoming['校友图书捐赠']=n
   else{
     const gain=Math.min(100-f.stats[k],n)
     if(gain<=0)return null
     story[3]=gain;f.stats[k]+=gain
   }
 }
 return notice||(story?{story}:null)
}
const labels=['科研实力','教学质量','师资力量','国际影响','毕业发展','学生满意度','校园环境']
export function guidance(d){
 if(!d?.key||d.stage>3)return null
 const [label,reason,btn,id]=matters[d.key]
 return {label,reason,btn,id,index:d.key==='faculty'||d.key==='morale'?2:d.key==='beds'?4:-1}
}
export function documentNote(d,planning=false,links=true){
 if(!d)return ''
 if(d.story){
   const [title,line,k,n]=d.story
   return '<div class="postmark"><b>'+(planning?'期末预计':'京师来信')+' · '+title+'</b><p>'+line+'</p><strong>'+(k<0?'经费 +'+n+' 万':labels[k]+' +'+n)+'</strong></div>'
 }
 const [subject,reason,btn,id,,loss,name]=matters[d.key]
 const head=['','校务提醒','限期改善','校务通报','问题已缓解'][d.stage]
 const consequence=d.key==='faculty'?'留任意愿低于 25 时将不续聘。':d.stage===3?name+' −'+loss+'。':(d.stage===1?'连续三学期未处理，':'下学期仍未处理，')+name+'将下降 '+loss+' 点。'
 const body=d.stage===4?'感谢您及时调整。本次提醒到此结束。':d.existing?'未续聘的教师下期起停发薪酬，师资变化已计入本期。':reason+consequence
 return '<section class="postmark '+(d.stage===4?'':'warning-post')+'"><b>'+(planning?'预计 · ':'')+head+'　'+subject+'</b><p>'+body+'</p>'+
   (links&&d.stage!==4?'<button data-action="'+btn+'" data-id="'+id+'">查看应对办法 →</button>':'')+'</section>'
}
export function titles(s){
 const h=s.history
 const streak=h.some((x,i)=>i>=3&&h.slice(i-3,i+1).every(row=>row.stats[5]>=90))
 const records=[
 ['桃李天下','累计三届毕业典礼',s.people.graduations>=3],
 ['伯乐校长','在任期间引进四位不同教授',new Set(h.filter(x=>x.job>0&&x.job<=9).map(x=>x.job)).size>=4],
 ['营建有方','完成十项建设',h.reduce((n,x)=>n+x.plan.length+Number(!!x.plot),0)>=10],
 ['学生之友','满意度连续四学期达 90%',streak],
 ['力挽狂澜','收到财务预警后恢复周转',h.some(x=>x.dispatch?.key==='funds'&&x.dispatch.stage===4)],
 ['一代名校长','登上全国榜首',h.some(x=>x.rank===1)]
 ]
 return records
}
export function hall(s){
 const list=titles(s)
 const letters=s.history.filter(h=>h.dispatch).slice(-6).reverse()
 return '<section class="principal-hall"><h3>校长题名录</h3><div>'+list.map(([name,reason,yes])=>'<section class="'+(yes?'earned':'')+'"><b>'+name+'</b><small>'+(yes?'已获授 · ':'')+reason+'</small></section>').join('')+'</div></section>'+
  (letters.length?'<details class="student-mail"><summary>近期函件 · 共 '+letters.length+' 封</summary>'+letters.map(h=>'<small>第 '+(h.t+1)+' 学期</small>'+documentNote(h.dispatch,false,false)).join('')+'</details>':'')
}
export function newly(s){
 const current=titles(s)
 const prev=titles({...s,history:s.history.slice(0,-1),people:{...s.people,graduations:s.people.graduations-Number(s.history.at(-1)?.care===5)}})
 const earned=current.filter((x,k)=>x[2]&&!prev[k][2]).map(x=>x[0])
 return earned.length?'<div class="postmark"><b>校长题名 · '+earned.join('、')+'</b><p>已收入成就馆的校长题名录。</p></div>':''
}
