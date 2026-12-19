// Simulated letters. The reply stays editable until settlement. All money is in 万元.
const labels=['科研','教学','师资','国际影响','毕业发展','满意度','环境']
const desks=[
 ['校园生活','学生工作处','#1c7563','#e3f3e6'],
 ['教学科研','学术委员会','#66518f','#f0ebf8'],
 ['资源配置','校务委员会','#a45c2e','#fff0d8'],
 ['社会合作','对外联络处','#27658a','#e2f1fb']
]
const choice=(name,desc,money=0,stats={})=>({name,desc,money,stats})
const cases=[
 [
  ['八分钟的午饭','午间换课只有二十分钟，食堂排队平均用了十二分钟。学生代表带着连续两周的排队记录来找你。',
   choice('增开平价窗口','补贴学生套餐，给高峰班组增派人手。',-1100,{5:3}),
   choice('引进连锁餐厅','收取档口租金，平价餐位随之减少。',1200,{5:-2}),
   choice('按现有班次供餐','先公开高峰时段，方便同学错峰就餐。')],
  ['社团借不到舞台','合唱团、话剧社和舞蹈团都想在同一周演出。礼堂只有两晚空档，学生会提议办一场草坪艺术节。',
   choice('搭建露天舞台','开放演出，邀请周边居民到校园观演。',-1500,{5:2,6:1}),
   choice('借用两间大教室','腾出排练厅，原定的公开课转到线上。',0,{5:2,1:-1}),
   choice('按顺序轮演','由社团自行协调下一轮演出时间。')],
  ['宿舍楼的第六层','搬入高楼层的同学发现，提着行李上下楼很不方便。改造团队提出了两套不同的无障碍方案。',
   choice('增装无障碍电梯','在宿舍外侧建设电梯和连廊。',-2300,{5:3,6:1}),
   choice('一层宿舍优先调配','把底层活动室改成无障碍宿舍。',-400,{5:2,6:-1}),
   choice('延续换宿服务','宿管站按需提供调宿与搬运协助。')],
  ['写给深夜的信','校长邮箱里有一封凌晨三点的来信。写信的同学说，预约心理咨询要等十天，自己只想找个人聊一会儿。',
   choice('增设晚间咨询门诊','聘请驻校咨询师，增加可预约时段。',-1800,{2:1,5:3}),
   choice('开设同伴支持小组','请教师带队培训志愿者，占用部分教研时间。',-300,{5:2,0:-1}),
   choice('保留现行预约','继续提供校外转介和全天候热线信息。')],
  ['跑道边的灯','校队傍晚训练时，操场也挤满了来夜跑的师生。跑团和田径队一同提交了分时使用提案。',
   choice('拓宽健身步道','增铺缓冲地面，把散步与训练路线分开。',-1250,{6:2,5:1}),
   choice('接受赛事冠名','赞助款支持场地维护，周末优先办赛。',1500,{5:-2}),
   choice('沿用分时开放','公布训练时段，为夜跑人群保留外圈。')],
  ['一百盏自习灯','考试周前，图书馆门口又排起了长队。学生会提出把有插座的公共空间改成夜间自习区。',
   choice('开放通宵自习区','增设台灯、值班人员和夜间校车。',-950,{1:1,5:2}),
   choice('共享教师研讨室','允许学生晚间预约，压缩教师讨论时间。',0,{1:2,2:-1}),
   choice('维持原有开放时间','把各楼剩余座位统一显示在预约页面。')]
 ],
 [
  ['只差一次实验','青年团队已通过自然科学基金初评，却还缺一组关键对照实验。负责老师带来了最后一笔仪器报价。',
   choice('拨付实验专项','补齐样本和机时，支持独立完成研究。',-2200,{0:3,2:1}),
   choice('联合校外实验室','共享国际团队设备，让出部分研究课时。',-400,{3:2,1:-1}),
   choice('等待下一轮申报','保留现有数据，按原计划继续研究。')],
  ['教授的第二封邀请函','一名学科带头人收到了外校的研究院邀约。她希望留下继续指导学生，但团队还缺两名研究助理。',
   choice('组建专职团队','为团队聘请助理并改善研究条件。',-2100,{2:3,0:1}),
   choice('批准双聘','保留本校研究合作，部分课程改由其他教师承担。',0,{3:2,1:-1}),
   choice('尊重现有聘约','按现有条件续谈，做好课程交接安排。')],
  ['获奖课件该如何分享','一套课堂案例获得全国教学创新奖。出版社来询问独家授权，县中教师却希望能免费使用整套资源。',
   choice('开放案例库','为资源补做字幕、教案和无障碍版本。',-1300,{1:2,3:1}),
   choice('签署独家授权','获得版税，校内学生也需限时借阅。',1700,{5:-1,1:-1}),
   choice('仅供校内使用','保持现有授权，继续服务本校教学。')],
  ['沉睡的实验设备','资产清查发现，三个学院都在购买同类设备，有些高价仪器每月只使用十小时。共享平台能否改变现状？',
   choice('共建仪器中心','统一培训和维护，让研究生能独立预约。',-1600,{0:2,1:1}),
   choice('出租空闲机时','获得服务收入，本校实验可能需要排队。',1400,{0:-1,5:-1}),
   choice('维持学院管理','按需协调跨院借用，暂不整合设备。')],
  ['跨院课程缺一位主讲','心理学与人工智能团队想联开一门课。学生报名很踊跃，主讲教师却恰好要去海外访学。',
   choice('请两位教授联合执教','支付跨院课酬，并安排研究生助教。',-1400,{1:2,2:1}),
   choice('派教师参加访学','课程推迟一学期，争取新的国际伙伴。',-350,{3:2,5:-1}),
   choice('保留原来的选修课','待主讲教师回校后再讨论新课。')],
  ['给年轻教师的第一间实验室','一名青年教师带回了有潜力的新课题。实验场地只剩一间旧教室，团队愿意自己负责改造设计。',
   choice('资助青年课题组','改建实验间并购买第一批设备。',-1850,{0:2,2:2}),
   choice('借用公共实践教室','提前启动课题，减少学生实践课时。',-250,{0:2,1:-1}),
   choice('加入场地等候名单','团队先开展不依赖新设备的工作。')]
 ],
 [
  ['校友会的一笔捐赠','毕业三十年的校友想给母校留下一份礼物。他们提出两种条件，一是学校配套奖学金，二是为活动场地冠名。',
   choice('共同设立助学金','按约投入配套资金，支持家庭困难的学生。',-1200,{5:2,4:1}),
   choice('接受冠名捐赠','获得可用资金，广场将长期保留商业标识。',2500,{6:-2,5:-1}),
   choice('暂不接受附加条件','感谢校友支持，保留现行命名和资助方案。')],
  ['预算里的一度电','财务处发现，老实验楼耗电量连续攀升。后勤团队建议改换设备，或者缩短大楼夜间开放时间。',
   choice('升级节能设施','更换照明和通风设备，改善室内环境。',-1350,{6:2,5:1}),
   choice('压缩夜间机时','节省运营经费，部分实验被迫重新排期。',1100,{0:-1,5:-1}),
   choice('沿用常规预算','继续按需开放，逐月核查异常用量。')],
  ['一排老树的去留','教学楼旁的老树给课间留下了难得的树荫。新通道要从这里穿过，校园规划师带来了三种方案。',
   choice('让新路绕个弯','修建透水步道，保留全部树木。',-1050,{6:2,5:1}),
   choice('采用最短路线','减少工程支出，部分树木需要移栽。',950,{6:-2}),
   choice('保持现有通道','搁置新路线，继续使用原来的道路。')],
  ['失修的老礼堂','老礼堂的屋顶开始渗水。文艺团体希望把这里变成公共舞台，合作机构却提出长租办展。',
   choice('修缮并向师生开放','恢复原有立面，增设小型展演空间。',-2050,{6:3,5:1}),
   choice('委托机构长期运营','取得租金，但师生能预约的场次减少。',1800,{5:-2}),
   choice('只做例行维护','封闭渗漏区域，安排原有检修队处理。')],
  ['印刷间最后一台机器','学校印刷间即将更新设备。教材团队希望建立数字工坊，财务处则建议把印刷业务交给外部机构。',
   choice('改成数字教材工坊','让教师自主制作交互式教材。',-1450,{1:2,2:1}),
   choice('外包印刷服务','节约设备与人员费用，临时加印需等待。',1200,{1:-1,5:-1}),
   choice('按原计划维护','保留小批量印刷服务。')],
  ['校园书店能留下吗','租约到期，独立书店无力承担新租金。竞标者中还有一家便利店，愿意支付更高的场地费用。',
   choice('设立校园阅读基金','支持书店保留，并邀请作者来校交流。',-900,{1:1,5:1}),
   choice('按市场价格出租','获得更多租金，校园失去一处阅读空间。',1100,{5:-1,6:-1}),
   choice('短期按原价续租','保留书店，继续观察经营情况。')]
 ],
 [
  ['县中校长的十二个岗位','一位县中校长带来十二份教师岗位说明书。他希望师范生到当地实习，但往返车票和住宿是一笔负担。',
   choice('全额资助驻校实习','承担交通住宿费，让导师定期带队。',-1600,{4:3,1:1}),
   choice('设立线上试讲周','增加远程招聘机会，压缩普通选修课。',-200,{4:2,1:-1}),
   choice('保留常规招聘','将岗位送入就业中心的常规发布名单。')],
  ['国际会议临时换址','一场教育国际会议的原定会场临时停用。组委会邀请北师大接手，三个月后就要迎接各国同行。',
   choice('承办线下年会','承担会务支出，为青年学者预留专场。',-2400,{3:3,0:1}),
   choice('借用学生中心','节省场地成本，暂停一轮社团活动。',-600,{3:2,5:-1}),
   choice('照常派代表参会','继续以参会高校身份参与学术交流。')],
  ['实习生还是正式员工','一家科技企业愿意来校招聘，也希望学院为企业单独开班。学生关心的是，毕业时能有多少正式岗位。',
   choice('共建带薪实习基地','学校承担部分辅导成本，争取转正机会。',-1550,{4:2,5:1}),
   choice('接受企业定向班','企业拨付培养费，但部分选修课要让路。',1200,{4:1,1:-2}),
   choice('保留双向选择','照常举行招聘宣讲，由学生自主报名。')],
  ['乡村学校的云端教室','合作小学来信说，孩子们第一次用视频上了天文课。还有十几所学校希望加入，网络和师资从哪里来？',
   choice('建设共享课堂','补齐设备，为师范生提供真实课堂实践。',-1800,{1:2,4:2}),
   choice('借用科研网络时段','减少投入，研究数据传输需要错峰。',-250,{1:2,0:-1}),
   choice('先稳定现有课堂','保障原有学校按时开课。')],
  ['双学位交换提案','海外合作院校来访，想共办一个双学位项目。学生最在意学分互认和能否负担第二年的学费。',
   choice('提供联合培养奖学金','为交换生提供补贴并聘请课程协调员。',-2200,{3:2,4:2}),
   choice('开放自费交换名额','更快达成合作，但部分学生无力参与。',0,{3:2,5:-1}),
   choice('保留短期交换','继续按已有协议互派学生。')],
  ['社区里的第二课堂','社区希望校内实验室周末开放，给中小学生办科学工作坊。实验员和志愿者需要一份可持续的排班方案。',
   choice('设立科普实践岗','给志愿者提供培训，给实验员补贴。',-1150,{4:2,1:1}),
   choice('缩短研究开放时段','安排学生志愿讲解，减少科研机时。',0,{4:2,0:-1}),
   choice('沿用每年开放日','继续以预约方式接待社区参观团。')]
 ]
]

// One letter from each desk per two-year block. Draw without replacement.
function deck(seed){
 let n=seed>>>0
 const perm=arr=>{
   for(let i=arr.length-1;i>0;i--){
     n=(Math.imul(n,1664525)+1013904223)>>>0
     const j=Math.floor(n/4294967296*(i+1))
     ;[arr[i],arr[j]]=[arr[j],arr[i]]
   }
   return arr
 }
 const order=perm([0,1,2,3])
 const groups=cases.map(list=>perm([...list]))
 return groups[0].flatMap((_,round)=>order.map(k=>[k,groups[k][round]]))
}
export function eventFor(s){
 const t=Math.max(0,Math.min(19,s.t|0))
 const [k,[title,story,...choices]]=deck(s.seed)[t]
 const [category,sender,color,tint]=desks[k]
 return {title,story,choices,category,sender,color,tint}
}
export function eventResult(s){
 if(!Number.isInteger(s.decision)||s.decision<1||s.decision>3||s.t>=20)return {stats:{},money:0,note:''}
 const {title,choices}=eventFor(s)
 const {name,stats,money}=choices[s.decision-1]
 return {stats:{...stats},money,note:title+' · '+name}
}
export function eventChoose(s,id,forecast){
 if(!Number.isInteger(id)||id<0||id>3||s.t>=20)return s
 const next={...s,decision:id}
 return forecast(next).cash>=0?next:s
}
const signed=n=>(n>0?'+':'')+n.toLocaleString('zh-CN')
const style=`<style>
.ev{isolation:isolate}
.ev-letter{background:linear-gradient(130deg,#153d3d,#1f6057);color:#fffdf2;position:relative;padding:16px 18px;border-radius:15px;overflow:hidden;isolation:isolate}
.ev-letter svg{position:absolute;top:-22px;right:-25px;transform:rotate(14deg);opacity:.12;z-index:-1}
.ev-letter b{display:block;font-size:21px;margin:7px 0;letter-spacing:.02em}
.ev-letter small{color:#ffe19a;font-weight:650;letter-spacing:.04em}
.ev-letter p{color:#ebf5ef;margin:0;line-height:1.75}
.ev-options{margin:11px 0;display:grid;gap:8px}
.ev-options button{border:1px solid #dce4d8;border-radius:12px;background:white;display:grid;grid-template-columns:29px 1fr;gap:5px 10px;padding:11px 13px;text-align:left;align-items:start}
.ev-options button:not(:disabled):hover{border-color:var(--ev)}
.ev-options button[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--ev);background:var(--ev-bg);border-color:var(--ev)}
.ev-options button:disabled{opacity:.75}
.ev-icon{grid-row:1 / span 3;background:var(--ev-bg);border-radius:50%;color:var(--ev);font-weight:bold;font-size:14px;display:grid;place-items:center;width:29px;height:29px}
.ev-options [aria-pressed=true] .ev-icon{background:var(--ev);color:white}
.ev-options button>strong{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;font-size:15px}
.ev-options small{font-size:12px;line-height:1.55}
.ev-options strong small{font-weight:bold;color:var(--ev)}
.ev-options button:disabled strong small{color:#a44927}
.ev-cost{display:flex;gap:5px;flex-wrap:wrap}
.ev-cost em{font-size:12px;line-height:1.5;font-weight:650;border-radius:5px;background:#edf1ea;color:#63736b;padding:2px 6px}
.ev-cost .ev-plus{color:#116145;background:#dcf2e5}
.ev-cost .ev-minus{color:#a14b29;background:#ffebd9}
.ev-caption{font-size:12px;line-height:1.65;color:var(--muted)}
@media(max-width:430px){.ev-letter{padding:13px}.ev-letter b{font-size:18px}.ev-options button{padding:10px;gap:5px 7px;grid-template-columns:22px 1fr}.ev-icon{width:22px;height:22px;font-size:12px}.ev-options button>strong{font-size:14px}.ev-options button>.ev-cost{grid-column:1/-1}}
</style>`
const chip=(name,n,unit='')=>'<em class="'+(n>0?'ev-plus':'ev-minus')+'">'+name+' '+signed(n)+unit+'</em>'
export function eventView(s,forecast){
 const ev=eventFor(s),done=s.t>=20
 const controls=ev.choices.map((c,index)=>{
   const id=index+1,active=!done&&s.decision===id,auto=!done&&!s.decision&&id===3
   const target=active?0:id
   const balance=done?0:forecast({...s,decision:target}).cash
   const disabled=done||balance<0
   const flag=done?'任期结束':balance<0?'缺 '+signed(-balance).slice(1)+' 万':active?'已批复 · 撤销':auto?'默认处理':''
   const tags=Object.entries(c.stats).map(([k,n])=>chip(labels[k],n))
   tags.unshift(c.money?chip('经费',c.money,' 万'):'<em>经费不变</em>')
   if(!Object.keys(c.stats).length)tags.push('<em>指标不变</em>')
   return `<button type="button" data-action="decision" data-id="${target}" aria-pressed="${active||auto}" ${disabled?'disabled':''}>
    <span class="ev-icon">${active?'✓':'ABC'[index]}</span><strong>${c.name}<small>${flag}</small></strong>
    <small>${c.desc}</small><span class="ev-cost">${tags.join('')}</span></button>`
 }).join('')
 return style+`<section class="ev" style="--ev:${ev.color};--ev-bg:${ev.tint}">
 <div class="ev-letter">
 <svg width="146" height="124" viewBox="0 0 146 124" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5"><rect x="6" y="14" width="134" height="96" rx="10"/><path d="M9 18L73 70 138 18M10 106L56 58M136 106L90 58"/></svg>
 <small>${ev.sender}　/　${ev.category}</small><b>${ev.title}</b><p>${ev.story}</p></div>
 <div class="ev-options">${controls}</div>
 <div class="ev-caption">${done?'任期已结束。':'未批复时按第三项处理。选择可以修改，学期末生效，指标上限为 100。'}</div></section>`
}
