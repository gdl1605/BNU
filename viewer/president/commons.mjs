// Places where the player can stop and listen. Positions use campus metres.
export function gather(s,season,phase){
 const groups=[],late=phase===2
 const add=(x,z,count,kind,title,line)=>groups.push({x,z,count,kind,title,line})
 const graduation=s.care===5||s.history.at(-1)?.care===5
 const seats=s.levels[1]-1
 if(graduation)add(0,44,9,'graduate','京师广场 · 毕业合影','老师，我在实习学校上了第一节课。下次回来，我想带自己的学生参观学堂。')
 if(!late){
   if(season===1)add(5,47,2,'snow','京师广场 · 初雪','围巾是我室友的，胡萝卜是从食堂要来的。我们给雪人起名叫小木铎。')
   else if(season===2)add(4,47,3,'blossom','木铎摄影社 · 春日采风','今天在牡丹园拍了毕业照，等冲洗出来，给守园的师傅也送一张。')
   else if(season===3)add(4,47,3,'reading','树荫读书会','下周的读书会移到图书馆，讲台留给第一次做领读的同学。')
   else add(4,47,3,'club','京师广场 · 社团招新',s.people.fairs?'上次开放日认识的新朋友，今天已经能独当一面了。':'我们在收集校园里的声音。您记得第一次听见木铎，是在哪儿吗？')
   add(-13,43,2,'chat','课间闲谈',s.stats[5]<72?'最近大家对生活设施有些意见，想请您也去宿舍走一走。':seats?'自习区扩建以后，周末也好找座了。谢谢您还记得那封信。':'最近图书馆自习区一早就坐满了。真希望多几个座位。')
   add(-119,18,2,'sport','东操场 · 课后训练',s.levels[5]>1?'跑道翻修以后，我们跑接力更踏实了。':'四百米最后一个弯道，听到队友加油真有劲。')
 }
 add(84,-10,late?2:2+seats*2,'books','图书馆 · 自习',seats?'我们把新阅览区靠窗的一排桌子留给了考研互助组。':'我们来得有些晚，今天又没找到两个相邻的座位。')
 if(phase===0)add(137,13,4,'class','教学楼 · 课间','刚才那节模拟课堂，老师把黑板让给了我们。')
 if(phase!==0)add(-50,158,late?2:5,'meal','学生食堂 · 晚餐',s.levels[7]>1?'新窗口的饭菜既实惠又热乎。':'晚课前总要排好久，要是能再开个窗口就好了。')
 if(phase!==0||season===2)add(8,54,2,'pair','木铎旁 · 散步的恋人','我们在社团开放日相识，约好了毕业后一起回母校拍照。')
 if(season===2&&!late)add(82,57,2,'blossom','牡丹园 · 赏花','去年春天在这里画过一张速写，今年花又开了。')
 if(late)add(-10,48,2,'chat','晚自习归来',seats?'刚从新阅览室出来，今晚把教案写完了。':'快到期末了。明早还要去图书馆排队。')
 return graduation?groups.filter(g=>g.kind==='graduate'||Math.abs(g.x)>10||g.z<39||g.z>59):groups
}
const replies=[
 '新开的校友中心，把毕业多年的师兄师姐又带回了学校。',
 '还记得我问过图书馆的座位吗？今天，我终于能吃完早饭再去自习了。谢谢您。',
 '第一次自己操作实验设备，反复核对了三遍数据。等出结果再给您写信。',
 '今天在学堂认识了来访的同学，我们正商量合办一次读书会。',
 '在新教室试讲时，我第一次看清了自己写板书时的小习惯。',
 '今晚练接力时，第一次把棒稳稳交到了队友手里。谢谢您关心操场。',
 '宿舍的学习角终于能坐下我们小组了。熄灯前，大家都把作业讨论完了。',
 '新窗口让晚课前的队伍短了许多。今天还赶上了热汤。',
 '牡丹园里多了几处适合观察花期的地方，我们的记录本写得更满了。',
 '周末的广场上，好几位毕业生留下来聊到傍晚。我听到了想去的行业。'
]
export function reply(h){
 if(!h)return ''
 const id=h.plan[0]?.id
 const msg=id!=null?(id===1&&!h.plan[0].work.includes('扩建')?'新的学习空间开放了。我们约好每周三在馆里做一次小组分享。':replies[id]):h.care===5?'拨穗时，老师对我说，下一次见面，就该喊你一声老师了。':h.care===4?'新社团有了第一批成员。下次开放日见！':h.stats[5]<70?'近期的住宿和学习条件还有些不便。希望您有空到宿舍听听大家的心声。':''
 return msg?'<details class="student-mail"><summary>师生来信 · '+(id!=null?h.plan[0].work:h.care===5?'毕业生手记':'校园近况')+'</summary><p>校长您好，'+msg+'</p><small>—— 一名京师学子</small></details>':''
}
export function colleague(s,p){
 const person=s.people.staff.find(x=>x.id===p.id)
 const k=Math.floor(p.id/3)
 const line=person?.loyalty<56?'最近课务有些重，想和同事们一起参加一次教师发展日。':s.acad.project?.k===k?'学生们正在校对数据，课题将在这学期末结题。':s.acad.levels[k]?'团队又有新进展，欢迎您来听下次的成果研讨。':'下一步，我想和同事们把'+p.field.name+'学科建起来，给学生多留一些实践机会。'
 return '<div class="hero"><small>'+p.field.name+' · '+p.subject+'</small><h2>'+p.name+'教授</h2></div><p class="old-letter">“'+line+'”</p><p class="hint">已任教 '+(person?.years||1)+' 学期　·　合作论文 '+(person?.papers||0)+' 篇</p>'
}
