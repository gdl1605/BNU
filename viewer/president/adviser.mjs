import {missions} from './missions.mjs'
import {guidance} from './correspondence.mjs'
import {sites,rankings,score,dimensions,weights,forecast,money,lock,project} from './sim.mjs'
import {academicChoose,candidates} from './academics.mjs'
import {eventFor,isMajor} from './events.mjs'
const signed=n=>(n>0?'+':'')+n.toFixed(2)
const action=(label,reason,btn,id=0,index=-1)=>({label,reason,btn,id,index})
export function target(s){
 const rows=rankings(s.official,Math.floor(s.t/2),s)
 const ahead=rows[s.rank-2]
 if(!ahead)return {brief:'保持全国第一',detail:'目前领先第二名 '+(s.official-rows[1].points).toFixed(2)+' 分。'}
 const gap=Math.max(0,ahead.points-s.official)
 return {brief:'距前一名 '+gap.toFixed(2)+' 分',detail:'上次放榜时，我们与第 '+ahead.rank+' 名的'+ahead.name+'相差 '+gap.toFixed(2)+' 分。'+(gap<.005?'同分时还需要再提高一些。':'')}
}
export function comparePlans(now,after,replace=false){
 const cash=after.cash-now.cash
 const verb=cash>0?'多结余 ':cash<0?'少结余 ':'结余不变'
 return '<div class="compare-plan"><small>'+(replace?'替换后':'预计')+' · 综合分 '+signed(after.points-now.points)+'</small><b>'+verb+(cash?money(Math.abs(cash)):'')+'</b></div>'
}
export function advice(s,f){
 if(!s.free&&s.t>=20)return null
 const urgent=guidance(f.dispatch)||guidance(s.history.at(-1)?.dispatch)
 if(urgent&&f.dispatch?.stage!==4)return urgent
 if(!s.decision&&isMajor(s))return action('先读重大来信','「'+eventFor(s).title+'」会影响之后的校务。可先比较三种批复的后续影响。','inbox',0,3)
 if(f.cash<2500)return action('核对本期预算','预计期末结余只有 '+money(f.cash)+'。先核对每学期要付的薪酬和维护费，考虑暂缓新工程。','finance')
 if(!s.care&&f.stats[5]<72)return action('倾听师生意见','预计满意度为 '+f.stats[5]+'%。可以安排一次师生活动，下一期再看是否好转。','peopletab',1,2)
 if(!f.mission?.qualifies){
   if(s.route===1&&f.cash>5100)return action('推进本期研究','科研专项有助于积累科研实力，也符合本校的年度方向。若在准备课题，可以先比较两种计划。','finance')
   if(s.route===2&&f.cash>4600)return action('建设师范课程','教育强校可用教学专项支持课堂建设。也可以引进教育学教师，达成同一期目标。','finance')
   if(s.route===3&&!lock(s,3))return action('打开国际交流窗口','京师学堂可以举办国际交流活动。另一个选择是到「模拟排名」里参与校际合作。','select',3,4)
   if(s.route===4&&!s.care)return action('听取学生提案','社团开放日和宿舍微改造都符合幸福校园的年度方向。','peopletab',1,2)
 }
 if(!s.job){
   for(const id of [13,14,15]){
     const next=academicChoose(s,'acadjob',id,forecast)
     if(next!==s&&forecast(next).cash>=1400&&(s.free||s.t<19))return action('把研究带进课堂','已有团队达到申报条件。课题本期立项，下学期末结题，论文可提升科研和国际影响。','acadtab',2,1)
   }
   if(s.acad.staff.length){
     for(const id of s.acad.staff){
       const school=Math.floor(id/3)
       if(!s.acad.levels[school]&&academicChoose(s,'acadjob',10+school,forecast)!==s){
         const name=['教育学','心理学','人工智能'][school]
         return action('发展'+name,'在聘教授可以带动'+name+'团队。建设一级学科，为课题申报做准备。','acadtab',1,1)
       }
     }
   }
   const picks=candidates(s).filter(c=>c&&!c.full&&academicChoose(s,'acadjob',c.id+1,forecast)!==s)
   const fit=c=>Object.entries(c.gain).reduce((x,[k,y])=>x+Math.min(100-f.stats[k],y)*weights[k]*(100-f.stats[k]),0)
   const teacher=picks.sort((a,b)=>fit(b)-fit(a))[0]
   if(teacher&&fit(teacher)>0){
     const k=Object.keys(teacher.gain).sort((a,b)=>f.stats[a]-f.stats[b])[0]
     return action('看看'+teacher.name+'教授','按现有计划，'+dimensions[k]+'预计为 '+f.stats[k]+'。'+teacher.name+'教授的'+teacher.subject+'方向能带动这项指标。签约后每期需支付 '+money(teacher.salary)+' 薪酬。','acadtab',0,0)
   }
 }
 if(!s.decision)return action('读一读校务来信','「'+eventFor(s).title+'」尚未批复。未处理时将采用默认方案。','inbox',0,3)
 if(!s.plan.length&&!s.plot){
   const picks=sites.filter(b=>!lock(s,b.id)).map(b=>{
     const next=forecast({...s,plan:[b.id]})
     return {b,next,gain:next.points-f.points}
   }).filter(x=>x.gain>.01&&x.next.cash>1400)
   const best=picks.sort((a,b)=>b.gain-a.gain)[0]
   if(best)return action('考察'+best.b.name,project(s,best.b.id).work+'预计给综合分带来 '+signed(best.gain)+'，建成后期末结余约 '+money(best.next.cash)+'。','select',best.b.id,4)
 }
 if(!s.care)return action('听听师生近况','本期还有一次师生事务机会，可以支持教师成长或安排学生发展活动。','people',0,2)
 return action('核对学期计划','现有安排预计可得 '+f.points.toFixed(2)+' 分。核对支出和来信后，再决定是否结算。','next')
}
export function briefing(s,f){
 const pick=advice(s,f)
 const t=target(s)
 return '<section class="advice-note"><small>本期建议</small><h2>'+pick.label+'</h2><p>'+pick.reason+'</p>'+
 '<button class="btn" data-action="'+pick.btn+'" data-id="'+pick.id+'">前往查看 →</button></section>'+
  '<button class="direction-link" data-action="routes">办学方向 · '+missions[s.route][0]+'　→</button>'+
  '<div class="row"><span>本期综合分</span><strong>'+score(s.stats).toFixed(2)+' → '+f.points.toFixed(2)+'</strong></div>'+
 '<div class="row"><span>预计期末结余</span><strong>'+money(f.cash)+'</strong></div>'+
 '<p>'+t.detail+(s.t%2?'按当前计划，预计春季末排第 '+f.newRank+' 名。':'本期为秋季，排名要到春季末才更新。')+'</p><p class="hint">人才引进、学科与课题共用一个名额。以上为本校计划的试算，可自行调整。</p>'
}
export function explain(s){
 const h=s.history.at(-1)
 if(!h)return ''
 const spring=h.t%2===1
 const from=spring?s.history.at(-2)?.before||h.before:h.before
 const shifts=h.stats.map((v,i)=>({label:dimensions[i],amount:(v-from[i])*weights[i]/100})).sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount))
 const best=shifts.filter(x=>x.amount).slice(0,2)
 const subtitle=best.length?'主要变化来自'+best.map(x=>x.label+' '+signed(x.amount)).join('、')+'。':'各项指标保持稳定。'
 const delta=h.points-score(from)
 let note=(spring?'本学年':'本学期')+'综合分 '+signed(delta)+'。'+subtitle
 if(!spring)note+='春季末才会放榜。'
 else{
   const year=s.t/2
   const previous=rankings(score(from),year-1,s)
   const current=rankings(h.points,year,s)
   const passed=previous.filter(x=>!x.self&&x.rank<h.oldRank&&current.find(y=>y.name===x.name).rank>h.rank)
   const fell=previous.filter(x=>!x.self&&x.rank>h.oldRank&&current.find(y=>y.name===x.name).rank<h.rank)
   if(passed.length)note+='本次超过'+passed[0].name+(passed.length>1?'等 '+passed.length+' 所学校':'')+'。'
   if(fell.length)note+=fell[0].name+(fell.length>1?'等 '+fell.length+' 所学校':'')+'本次排在我校之前。'
   if(!passed.length&&!fell.length)note+='与相邻高校的排位没有变化。'
   if(fell.length&&delta>=0){
     const other=fell[0]
     const gain=current.find(x=>x.name===other.name).points-other.points
     note+=other.name+'本学年提高了 '+gain.toFixed(2)+' 分。'
   }else if(passed.length&&delta<=0)note+='对方的综合分降幅更大。'
 }
 return '<p class="score-note">'+note+'</p>'
}
