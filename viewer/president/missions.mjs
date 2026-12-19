// Each plan follows the school year. No points or outcomes are accepted from a save.
export const missions=[
 ['综合发展','兼顾教学、研究与学生生活','本期建设、学术、师生事务至少安排两类',240,6,'跨院通识周','学生用一门跨院课程把社区调查、数据分析与教学实践串在了一起。','共育之校','毕业生记得那间对所有院系敞开的教室。'],
 ['科研强校','用团队和仪器支持长期研究','安排科研专项、科技楼建设或课题立项与结题',340,0,'青年学者论坛','研究生第一次走上论坛讲台，展示独立完成的研究。','求真之校','实验室里，后来者正接着上一届的观察记录写下去。'],
 ['教育强校','从师范生的第一堂课开始','教学专项、教学楼、教育学引才或学科建设',310,1,'乡村教学实践周','实习学校寄来一摞学生手写的听课笔记，邀请师范生再次试讲。','木铎之声','当年的实习教师，如今已是许多孩子的班主任。'],
 ['国际名校','让不同文化的学者互相走近','升级京师学堂、参与校际合作或取得课题成果',380,3,'多语种课堂','来访学者和学生把同一堂课写成三种语言，寄给了合作院校。','四海同窗','从远方寄来的明信片，已经在学堂里贴满一面墙。'],
 ['幸福校园','照顾生活中的小事','建设宿舍、食堂、操场、牡丹园或安排关怀活动',260,5,'学生议事会','同学们和后勤老师围坐一圈，把生活提案逐一落实。','可亲之校','毕业生回校第一件事，还是到熟悉的小窗口点一份晚饭。']
]
const stats=['科研实力','教学质量','师资力量','国际影响','毕业发展','学生满意度','校园环境']
const meets=(s,id)=>{
 const build=(...ids)=>s.plan.some(n=>ids.includes(n))
 switch(id){
 case 0:return Number(!!(s.plan.length||s.plot))+Number(!!s.job)+Number(!!s.care)>=2
 case 1:return !!(s.policy===2||build(2)||s.job>=13||s.acad.project)
 case 2:return !!(s.policy===3||build(4)||s.job>0&&s.job<=3||s.job===10)
 case 3:return !!(build(3)||s.bid||s.acad.project)
 case 4:return !!(build(5,6,7,8)||[3,4,5,6,8].includes(s.care))
 }
 return false
}
export function missionResult(s,values,incoming){
 if(s.t<s.routeFrom||!s.free&&s.t>=20)return null
 const id=s.route||0,[name,,,fund,k,title,text]=missions[id]
 const qualifies=meets(s,id)
 const progress=(s.steps?.[id]||0)+Number(qualifies)
 const issue=qualifies&&progress%3===0
 const gain=issue?Math.max(0,Math.min(2,100-values[k])):0
 if(qualifies)incoming['办学专项 · '+name]=fund
 if(gain)values[k]+=gain
 return {id,qualifies,progress,fund:qualifies?fund:0,gain,event:issue?title:'',text:issue?text:''}
}
export function missionSteps(s,r){
 const counts=[...s.steps]
 if(r?.qualifies)counts[r.id]++
 return counts
}
export function switchRoute(s,id,forecast){
 if(!Number.isInteger(id)||!missions[id]||!s.free&&s.t>=20||s.t%2||s.routeFrom>s.t)return s
 if(s.route===id)return s
 const next={...s,route:id}
 return forecast(next).cash<0?s:next
}
export function routeStatus(r,preview=false){
 if(!r)return ''
 const [name,,goal,,k]=missions[r.id]
 const badge=r.qualifies?(preview?'预计获专项经费 ':'专项经费 +')+r.fund+' 万':'本期未获专项'
 return '<section class="route-strip"><b>'+name+' · '+badge+'</b><span>'+(r.qualifies?'已达标 '+r.progress+' 期，距离下一次活动还需 '+(3-r.progress%3)+' 期。':goal+'。')+'</span>'+
 (r.event?'<p><strong>'+r.event+'</strong>　'+r.text+' '+(r.gain?stats[k]+' +'+r.gain:'相关指标已满')+'</p>':'')+'</section>'
}
export function chooseView(s,forecast,locked){
 const alt=missions.map(([name,desc,need,fund,k,event],id)=>{
   const active=id===s.route,short=!active&&!locked&&switchRoute(s,id,forecast)===s
   return '<button data-action="chooseRoute" data-id="'+id+'" aria-pressed="'+active+'" '+(locked||short?'disabled':'')+'>'+
    '<b>'+name+'<strong>'+(active?'当年方向':short?'请先调整预算':'每期 +'+fund+' 万')+'</strong></b>'+
    '<small>'+desc+'。'+need+'可获专项经费 '+fund+' 万。</small><span>累计 '+s.steps[id]+' 期 · '+event+' · '+stats[k]+' +2</span></button>'
 }).join('')
 return '<p class="hint">'+(locked?'本学年方向已定，下一个秋季可重新选择。':'秋季可以调整方向，春季沿用同一方向。')+'每条路线每累计达标三期会举办一次专属活动。更换方向保留进度。任期目标仍为全国第一。</p><div class="route-grid">'+alt+'</div>'
}
export function routeEpilogue(s){
 const best=Math.max(...s.steps)
 if(best<1)return '<div class="route-strip">校园纪事 · 十年后，新的校长将接过钥匙。</div>'
 const id=s.steps[s.route]===best?s.route:s.steps.indexOf(best)
 const route=missions[id]
 return '<section class="route-strip"><b>任期寄语 · '+route[7]+'</b><span>'+route[0]+'路线累计达标 '+best+' 期</span><p>'+route[8]+'</p></section>'
}
