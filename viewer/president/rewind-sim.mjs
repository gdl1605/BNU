// An alternate, fictional school history. Money is measured in 万 at constant game prices.
export const eras=[
 [1902,'木铎初鸣','从第一间学舍和第一堂师范课开始。',1],
 [1915,'格物求知','配备实验仪器，让课堂走进自然。',2],
 [1919,'书声未歇','回望十八年办学路。',2]
].map(([year,name,desc,scale],id)=>({id,year,name,desc,scale}))
export const eraFor=year=>eras.findLast(e=>e.year<=year)||eras[0]
export const buildings=[
 ['学舍',520,1902,3,90,4,12,'首栋必建。提供 90 个学位与 4 个教职岗位。'],
 ['师范讲堂',570,1902,2,50,7,15,'增设师范课堂和教职岗位，支持数学教育。'],
 ['藏书楼',640,1905,2,0,2,16,'提高年度学誉，支持语言文学与馆藏研究。'],
 ['宿舍',620,1908,2,130,0,12,'扩大住宿规模，增加 130 个学位。'],
 ['实验楼',870,1915,2,20,5,25,'增设实验课，解锁自然科学与仪器。'],
].map(([name,cost,year,limit,seats,jobs,upkeep,desc],id)=>({id,name,cost,year,limit,seats,jobs,upkeep,desc}))
export const disciplines=[
 ['教育学',180,1902,0,2,'从备课、听课到独立试讲。'],
 ['中国语言文学',255,1905,2,3,'校勘古籍，培养语文教师。'],
 ['数学',315,1907,1,4,'开设算术、几何和数学教法。'],
 ['地理科学',390,1915,4,6,'把实地测绘和地形分析带进课堂。'],
].map(([name,cost,year,site,teachers,desc],id)=>({id,name,cost,year,site,teachers,desc:desc+' 每年增加 4 点声望。'}))
export const technologies=[
 ['石印讲义',170,1902,0,1,'批量印刷课堂笔记。','teach'],
 ['幻灯示教',260,1909,2,1,'用图像演示抽象概念。','learn'],
 ['光学显微镜',365,1915,4,1,'开展微观观察。','study'],
].map(([name,cost,year,site,level,desc,kind],id)=>({id,name,cost,year,site,level,kind,
 desc:desc+({teach:'每名教师可多带 5 人。',learn:'校舍学位增加 10%。',study:'每年科研收入增加 42 万。',reach:'每年额外增加 3 点声望。'})[kind]+' 每年增加 3 点基础声望。'}))
export const goals=[
 [60,'初立学堂','让第一批学生顺利入学。'],
 [180,'桃李成行','扩大教学规模，开设更多学科。'],
 [330,'书声远闻','让教学成果走出校门。'],
 [450,'木铎传声','争取开设三门学科，或培养六百五十名毕业生。']
].map(([target,name,desc],id)=>({id,target,name,desc}))
export const goalFor=s=>goals.find(g=>g.target>s.reputation)||goals.at(-1)
// Each line is an original episode in the fictional chronology, in calendar order.
// 学 教育 / 活 生活 / 科 科学. The titles and settings are intentionally not historical claims.
const letters=`
学第一块黑板|木匠带来一块试做的黑板，先生们想开一堂公开示范课。
活一盏夜读灯|晚课后仍有学生借着门房的灯誊写笔记。
学手抄教案|一叠传阅多次的教案已经卷边，校外学堂也来借阅。
学第一箱旧书|书铺愿把一批蒙学读本送到校园，条件是列出完整目录。
科院里的雨量筒|一场雨后，学生想知道院子里究竟接住了多少水。
学算筹与几何|算学课上，同一道题有人用算筹，有人用图形作答。
活远道求学|几位住在城外的学生每天清早携带干粮出门。
科白墙上的山河|一位教员带着幻灯片来校，想借一面白墙演示山川地貌。
学第一本校刊|师范生想把第一次试讲的经验汇成一本小册子。
活操场的长绳|一根长绳引来三班同学，大家希望课间也有固定游戏。
科围墙外的树叶|几片形状相近的落叶，让学生有了制作本地植物图谱的念头。
学一封问字信|邻近小学寄来孩子们常写错的字，希望师范生帮忙整理。
活宿舍的热水壶|入冬后取水要排长队，学生推选代表来商议值日安排。
科镜片下的一滴水|自然课第一次观察池水，同学们画出了不同的微小生物。
学让孩子自己提问|实习教员记下整堂课，发现留给儿童发问的时间很短。
科经纬仪的借条|测绘班借到一台仪器，想在归还前测出校园平面图。
活合唱队的音叉|校园合唱队正在排练，却缺少统一音高的小工具。
`.trim().split('\n')
const options={
 学:['教育','开设示范课','安排教员整理教案，邀请同学观课。','小班试讲','借用一节研讨课，听取第一批反馈。','保存教案'],
 活:['生活','设立活动基金','补齐物资，让更多同学参加。','组织志愿队','由学生领队，先从一个班开始。','交班级讨论'],
 科:['科学','资助专项研究','添置必要器材，公开观察结果。','先行试验','使用现有设备完成一次验证。','列入研究备忘']
}
export const LAST_YEAR=1919
export function eventFor(s){
 if(s.year===LAST_YEAR)return null
 const [text,story]=letters[s.year-1902].split('|')
 const key=text[0],title=text.slice(1)
 const [category,large,desc,small,brief,standard]=options[key]
 const rate=eraFor(s.year).id,i=s.year-1902
 const choices=[
   {name:large,desc,money:-(75+rate*36+i%5*10),reputation:9+rate*2+i%3},
   {name:small,desc:brief,money:-(18+rate*8),reputation:3+rate},
   {name:standard,desc:'按原有条件处理，保留经费。',money:0,reputation:0}
 ]
 return {title,story,category,choices}
}
export const start=()=>({v:1,year:1902,cash:1200,students:0,teachers:0,reputation:0,land:Array(16).fill(null),
 majors:[],tech:[],decision:0,history:[],actions:[],classes:[0,0,0,0],graduates:0})
const count=(s,type)=>s.land.filter(b=>b?.type===type).length
const level=(s,type)=>s.land.reduce((max,b)=>b?.type===type?Math.max(max,b.level):max,0)
const cell=i=>Number.isInteger(i)&&i>=0&&i<16
const sum=obj=>Object.values(obj).reduce((n,x)=>n+x,0)
const rates=[1,1.6,2.4]
function resources(s){
 const era=eraFor(s.year),category=k=>s.tech.filter(i=>technologies[i].kind===k).length
 let seat=0,work=0,upkeep=0,quality=0
 for(const lot of s.land){
   if(!lot)continue
   const b=buildings[lot.type],rate=rates[lot.level-1]
   seat+=b.seats*rate;work+=b.jobs*rate;upkeep+=b.upkeep*(1+(lot.level-1)*.42)
   quality+=lot.level
 }
 const seats=Math.floor(seat*era.scale*(1+category('learn')*.1)),jobs=Math.floor(work*era.scale)
 const capacity=Math.min(seats,s.teachers*(25+category('teach')*5))
 const hire=Math.min(Math.max(0,jobs-s.teachers),Math.max(2,Math.ceil(jobs/7)))
 const admit=Math.min(Math.max(0,capacity-s.students),Math.max(40,Math.ceil(capacity/3)))
 return {era,seats,capacity,jobs,hire,admit,quality,upkeep:Math.round(upkeep),research:category('study'),reach:category('reach')}
}
export function cost(s,action,id=0){
 if(action==='build')return buildings[id%10]?.cost||0
 if(action==='upgrade'){
   const b=s.land[id]
   return b&&b.level<3?Math.round(buildings[b.type].cost*(b.level===1?.72:1.08)):0
 }
 if(action==='hire')return resources(s).hire?60+Math.ceil(28*Math.sqrt(resources(s).hire)):0
 if(action==='admit')return resources(s).admit?22+Math.ceil(5*Math.sqrt(resources(s).admit)):0
 if(action==='major')return disciplines[id]?.cost||0
 if(action==='research')return technologies[id]?.cost||0
 if(action==='decision')return -eventFor(s)?.choices[id-1]?.money||0
 return 0
}
export function forecast(s){return estimate(s)}
// Only a completed record written by an earlier version can contain a final
// reply. Recompute its settled balance, never offer it in a new school year.
function estimate(s,oldReply=0){
 const r=resources(s),event=eventFor(s),eventChoice=event?.choices[(s.decision||3)-1]??null
 const cost=eventChoice?-eventChoice.money:[0,131,26,0][oldReply]
 const credit=eventChoice?eventChoice.reputation:[0,13,4,0][oldReply]
 const incomeItems={'办学拨款':225+Math.floor(s.reputation/25),'学费收入':Math.floor(560*s.students/(s.students+680)),
   '学科合作':s.majors.length*32,'科研转化':r.research*42}
 const expenseItems={'教职薪酬':Math.floor(290*s.teachers/(s.teachers+55)),'校舍运维':r.upkeep}
 const gap=85+sum(expenseItems)-sum(incomeItems)
 if(gap>0)incomeItems['基础保障']=gap
 if(cost)expenseItems['年度事务']=cost
 const income=sum(incomeItems),expense=sum(expenseItems),change=income-expense
 const reputationLimit=s.students?Math.min(10000,220+s.majors.length*460+s.tech.length*340+Math.min(1700,Math.floor(s.students*.33))):0
 const raw=s.students?3+Math.floor(r.quality*.75)+s.majors.length*4+s.tech.length*3+r.reach*3+
   Math.floor(28*s.students/(s.students+2200))+credit:0
 const reputation=Math.min(reputationLimit,s.reputation+raw)
 const graduates=s.classes[(s.year-1902+1)%4]
 const notes=[]
 if(!s.students)notes.push(!s.land.some(Boolean)?'先在空地上建一间学舍。':!s.teachers?'聘任教师后才能招生。':'招收首批学生后开始积累声望。')
 if(graduates)notes.push(graduatesText(graduates))
 if(raw>reputation-s.reputation&&reputation<10000)notes.push('已达发展上限，开设学科、研究技术或扩大招生可提高上限。')
 if(s.reputation<goalFor(s).target&&reputation>=goalFor(s).target)notes.push('达成目标「'+goalFor(s).name+'」')
 const next=eraFor(s.year+1)
 if(s.year+1===LAST_YEAR)notes.push('下一年是最后一个办学年度，校舍和岗位容量保持不变。')
 else if(r.era.scale<next.scale)notes.push('次年进入「'+next.name+'」，校舍与岗位容量扩展。')
 const unlocked=[...buildings,...disciplines,...technologies].filter(b=>b.year===s.year+1)
 if(unlocked.length)notes.push('明年解锁 '+unlocked.map(x=>x.name).join('、'))
 return {...r,event,eventChoice,incomeItems,expenseItems,income,expense,change,cash:s.cash+change,
  students:s.students,teachers:s.teachers,reputation,reputationGain:reputation-s.reputation,reputationLimit,
  graduates,notes}
}
function graduatesText(n){return n.toLocaleString('zh-CN')+' 人毕业，按原额自动补录。'}
function apply(s,action,id){
 const next={...s}
 if(action==='decision'){
   next.decision=id
   next.actions=s.actions.filter(a=>a.action!=='decision')
   if(id)next.actions.push({action,id})
   return next
 }
 next.cash-=cost(s,action,id)
 next.actions=[...s.actions,{action,id}]
 if(action==='build'||action==='upgrade'){
   next.land=s.land.slice()
   if(action==='build')next.land[Math.floor(id/10)]={type:id%10,level:1}
   else next.land[id]={...s.land[id],level:s.land[id].level+1}
 }else if(action==='hire')next.teachers+=resources(s).hire
 else if(action==='admit'){
   const n=resources(s).admit
   next.classes=s.classes.slice()
   next.classes[(s.year-1902)%4]+=n
   next.students+=n
 }else if(action==='major')next.majors=[...s.majors,id]
 else if(action==='research')next.tech=[...s.tech,id]
 return next
}
export function reason(s,action,id=0){
 if(s.complete||s.year>LAST_YEAR)return '本段校史已完结'
 if(action==='undo')return s.actions.length?'':'本年尚未安排'
 if(!Number.isSafeInteger(id)||id<0)return '选择无效'
 if(action==='decision'){
   if(s.year===LAST_YEAR)return '本年没有待回复的来信'
   if(id>3)return '选择无效'
   if((id===1||id===2)&&!s.students)return '需先招收学生'
 }else{
   if(s.actions.filter(a=>a.action!=='decision').length>=6)return '本年已安排 6 项'
   if(action==='build'){
     const at=Math.floor(id/10),b=buildings[id%10]
     if(!b||!cell(at))return '地块或建筑无效'
     if(s.land[at])return '地块已使用'
     if(b.id&&!count(s,0))return '先建一座学舍'
     if(s.year<b.year)return b.year+' 年开放'
     if(count(s,b.id)>=b.limit)return '已达同类上限'
   }else if(action==='upgrade'){
     if(!cell(id)||!s.land[id])return '此处没有建筑'
     if(s.land[id].level>=3)return '已达最高等级'
   }else if(action==='hire'||action==='admit'){
     if(id!==0)return '选择无效'
     if(s.actions.some(a=>a.action===action))return action==='hire'?'本年已招聘':'本年已招生'
     const r=resources(s)
     if(!count(s,0))return '需先建学舍'
     if(action==='hire'&&!r.hire)return '需增加教职岗位'
     if(action==='admit'&&!r.admit)return s.students>=r.seats?'需扩大学位容量':'需先招聘教师'
   }else if(action==='major'||action==='research'){
     const major=action==='major',item=(major?disciplines:technologies)[id]
     if(!item)return '选择无效'
     if((major?s.majors:s.tech).includes(id))return major?'已开设':'已掌握'
     if(item.year>s.year)return item.year+' 年开放'
     if(level(s,item.site)<(item.level||1))return '需'+(item.level>1?item.level+' 级':'')+buildings[item.site].name
     if(!s.students)return '需先招收学生'
     if(major&&s.teachers<item.teachers)return '需 '+item.teachers+' 名教师'
   }else return '没有此项安排'
   if(s.cash<cost(s,action,id))return '可用经费不足'
 }
 if(forecast(apply(s,action,id)).cash<0)return '请预留年度事务支出'
 return ''
}
export function act(s,action,id=0){
 if(reason(s,action,id))return s
 if(action==='undo')return restore({...s,actions:s.actions.slice(0,-1)})
 if(action==='decision'&&s.decision===id)return s
 return apply(s,action,id)
}
export function advance(s){return settle(s)}
function settle(s,oldReply=0){
 if(s.complete||s.year>LAST_YEAR)return s
 const f=estimate(s,oldReply)
 if(f.cash<0)throw Error('请先调整年度支出')
 const actions=oldReply?[...s.actions,{action:'decision',id:oldReply}]:s.actions
 const entry={year:s.year,actions,decision:oldReply||s.decision,income:f.income,expense:f.expense,change:f.change,
  students:s.students,teachers:s.teachers,cash:f.cash,reputation:f.reputation,reputationGain:f.reputationGain,
  graduates:f.graduates,event:f.event?.title??'年度办学',choice:f.eventChoice?.name??'学年结算',notes:f.notes}
 return {...s,...(s.year===LAST_YEAR?{complete:true}:{year:s.year+1}),cash:f.cash,reputation:f.reputation,graduates:s.graduates+f.graduates,
  decision:0,actions:[],history:[...s.history,entry]}
}
// Replay the validated instructions, ignoring cached balances, building data and event text.
export function restore(data){
 // Pre-finale saves may include later years. Replay only the 18 settled years,
 // leaving the source record untouched until the player explicitly starts over.
 const historic=data?.year>LAST_YEAR&&data?.complete!==true
 if(data?.v!==1||!Array.isArray(data.history)||data.history.length+1902!==data.year+(data.complete===true?1:0)||data.complete===true&&data.year!==LAST_YEAR)throw Error('回溯存档格式不正确')
 function replay(s,steps,closed=false){
   if(!Array.isArray(steps)||steps.length>7)throw Error('年度安排超出范围')
   let oldReply=0
   for(const a of steps){
     if(!a||!Number.isInteger(a.id)||a.action==='undo')throw Error('回溯存档含无效操作')
     if(a.action==='decision'){
       if(a.id<1||a.id>3||s.decision||oldReply)throw Error('年度来信记录无效')
       if(s.year===LAST_YEAR){
         if(a.id!==3&&!s.students)throw Error('回溯存档含无效操作')
         oldReply=a.id
         continue
       }
     }
     if(reason(s,a.action,a.id))throw Error('回溯存档含无效操作')
     s=apply(s,a.action,a.id)
   }
   return closed?settle(s,oldReply):s
 }
 let state=start()
 for(const row of data.history.slice(0,LAST_YEAR-1902+1)){
   if(row?.year!==state.year)throw Error('回溯学年顺序无效')
   state=replay(state,row.actions,true)
 }
 if(state.complete){
   if(!historic&&(!Array.isArray(data.actions)||data.actions.length))throw Error('终章之后不能再安排名额')
   return state
 }
 return replay(state,data.actions)
}
