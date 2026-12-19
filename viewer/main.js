import './autumn/vendor/peerjs.min.js'
import './autumn/sprites.js'
import './autumn/rooms.js'
import './autumn/plan.js'
import './autumn/buildings.js'
import './autumn/land.js'
import './autumn/sync.js'
import './autumn/net.js'
import {lettering,soundtrack} from './autumn/intro.js'
import {majors,fmt,weekend,weekday,courseList,lesson,liftQueue,lunchRush,bathWait,rate,rides,rideName,scoreDay,newStudent} from './autumn/rules.js'
import {makeWorld,near,lengthTo} from './autumn/world.js'
import cover from './autumn/cover.js'

const $=id=>document.getElementById(id),B=Campus.byId,bs=Campus.buildings
const esc=v=>String(v??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]))
const rnd=n=>Math.floor(Math.random()*n), uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
const icon=k=>k?'<canvas class="ic" width="20" height="20" data-icon="'+k+'" aria-hidden="true"></canvas>':''
const portrait=i=>'<canvas width="24" height="36" data-style="'+i+'"></canvas>'
const btn=(a,t,k='',cls='',ext='')=>'<button data-do="'+a+'" class="'+cls+'" '+ext+'>'+icon(k)+t+'</button>'
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',stack=(...a)=>'<div class="stack">'+a.join('')+'</div>'
const note=s=>'<div class="note">'+s+'</div>'
const opt=(v,t,on)=>'<option value="'+v+'" '+(on?'selected':'')+'>'+t+'</option>'
const titleKey='jingshi-autumn.single.v1',audio=soundtrack()
let s=null,mode='',style=0,dialog='',blocking=false,toastTimer,hub='',link=null,snap=null,room='',host=false,who='',linkStatus='',pulsing=false,pending=false,seq=0,applied=0,connected=false,lastEvent=0,lobbyToast='',manual='',lastHud=''
let saved=null
try{saved=JSON.parse(localStorage.getItem(titleKey));if(saved&&(!B[saved.home]||!majors[saved.major]))saved=null}catch{}
const map=makeWorld({state:()=>s,paused:()=>!$('veil').hidden,peers:()=>snap?.players.filter(p=>p.id!==snap.you)||[],plots:()=>link?snap?.plots||[]:s?.plot?[s.plot]:[],arrive,close,say,refresh,changed,chime:audio.win})
function paint(root){
 for(let el of root.querySelectorAll('[data-icon]'))paintIcon(el.getContext('2d'),el.dataset.icon,0,0)
 for(let el of root.querySelectorAll('[data-style]'))paintHero(el.getContext('2d'),12,35,+el.dataset.style)
}
function fill(id,txt){$(id).innerHTML=txt;paint($(id))}
function say(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2650)}
function show(id,name,k,content,scene='',props={},lock=false,wide=false){
 dialog=id;blocking=lock;map.stop()
 $('panel').className='card'+(wide?' wide':'');$('veil').hidden=false
 fill('panel','<h2 id="heading">'+icon(k)+name+'</h2>'+(!lock?btn('close','×','','close','aria-label="关闭"'):'')+(scene?'<canvas class="room" id="roomArt" width="256" height="88"></canvas>':'')+content)
 if(scene)paintRoom($('roomArt').getContext('2d'),scene,props)
 $('panel').scrollTop=0
}
function close(){if(blocking)return;if(dialog==='mini')clearInterval(mini);dialog='';$('veil').hidden=true;$('panel').innerHTML='';if(s)refresh(true)}
function save(){if(!s||link||mode==='multi')return;saved=JSON.parse(JSON.stringify(s));try{localStorage.setItem(titleKey,JSON.stringify(s))}catch{}}
function changed(){save();if(s)refresh(true)}
function advance(n,e=0){s.time=Math.min(1439,s.time+n);s.energy=Math.max(0,Math.min(100,s.energy+e));changed()}
function title(){
 link?.close();link=null;snap=null;room='';s=null;connected=false;hub='';mode='';blocking=false;close();map.stop()
 $('titleScene').hidden=false;$('world').hidden=$('hud').hidden=true
 $('titleScene').style.backgroundImage='url('+cover+')'
 fill('titleButtons',btn(saved?'continue':'new',saved?'继续生活':'开始游戏',saved?'book':'leaf','gold')+btn('multi','多人联机','group')+btn('atlas','校园地图','map'))
 fill('tools',btn('sound','',audio.live?'music':'mute','','aria-label="音乐开关" title="音乐开关"')+btn('info','?','','','aria-label="玩法说明" title="玩法说明"'))
}
function info(){
 show('info','校园生活指南','book',
 '<p>秋天的第一阵风把你的课表吹到了银杏树下。每天赶课、照顾花圃，或者干脆给自己放半天假。</p>'+
 note('点建筑或地图自动寻路。方向键或 WASD 自由行走，E 互动，M 打开地图，空格切换出行方式。时间随行动推进。')+
 '<p>迟到要消耗隐身符。路边拾取 3 片银杏叶，就能在背包换一张。教九电梯每趟限 6 人，也可以走楼梯。</p>'+
 '<p>工作日中午食堂最挤。15:00 开浴，22:00 后人多。每天给郁金香浇水，睡两晚就能看到花开。</p>'+
 '<p class="small">校园布局参照北师大平面地图。时间、课程、种植和排队规则为游戏设定。单人进度保存在本浏览器，联机为独立的新一局。</p>'+
 (saved&&!s?stack(btn('new','重新入学','seed')):'')+stack(btn('close','知道了','','gold')))
}
function signup(multi=false){
 map.ready()
 mode=multi?'multi':'solo';style=multi?rnd(6):0
 const code=new URLSearchParams(location.search).get('room')||''
 show('signup',multi?'和同学一起入学':'新生报到',multi?'group':'book',
 '<div class="avatars">'+Array.from({length:6},(_,i)=>btn('style:'+i,portrait(i),'',i===style?'selected':'','aria-label="形象 '+(i+1)+'"')).join('')+'</div>'+
 '<label for="nick">姓名</label><input id="nick" maxlength="8" value="'+(multi?['林秋','周野','小橘','阿枫','小葵','南风'][style]+rnd(90):'林秋')+'">'+
 '<div class="row"><div style="flex:1.6;min-width:175px"><label for="major">学院</label><select id="major">'+majors.map(([n],i)=>opt(i,n)).join('')+'</select></div><div style="min-width:105px"><label for="home">宿舍楼</label><select id="home">'+bs.filter(b=>/^d\d+$/.test(b.id)).map(b=>opt(b.id,b.name,b.id==='d8')).join('')+'</select></div></div>'+
 '<div class="note" id="firstClass"></div>'+
 (multi?'<label for="code">加入同学的房间时填写六位房间号</label><input autocomplete="off" maxlength="6" id="code" placeholder="例如 GINK88" value="'+esc(code.slice(0,6))+'">'+row(btn('host','创建房间','group','gold'),btn('join','加入房间','book'))+'<p class="small">2–8 人，房主在线期间有效。短码经 PeerJS 建立连接，仅与信任的同学分享房号。请保留房主页面。</p>':
 (saved?note('点击确认后，新的单人进度将替换上次记录。'):'')+stack(btn('start',saved?'确认重新入学':'领取校园卡','leaf','gold'))))
 function updateClass(){let t=newStudent('',0,+$('major').value,$('home').value),l=lesson(t);$('firstClass').textContent='周一 '+fmt(l.start)+'　'+l.name+' · '+B[l.id].name+'　步行约 '+Math.ceil(lengthTo(t,l.id)/rate.walk)+' 分钟'}
 $('major').onchange=$('home').onchange=updateClass;updateClass()
}
function begin(a){
 if(a==='continue'){s=JSON.parse(JSON.stringify(saved));mode='solo'}
 else{
 if(a==='join'&&!/^[a-z0-9]{6}$/i.test($('code').value.trim()))return say('请填写同学的六位房间号')
 let name=$('nick').value.trim().replace(/[<>&"']/g,'')
 if(!name)return say('给自己取个名字吧')
 s=newStudent(name,style,+$('major').value,$('home').value)
 if(mode==='multi'){
 host=a==='host';who=uid();room=host?Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join(''):$('code').value.toUpperCase()
 lastEvent=0;linkStatus='正在连线…';connected=false;manual='';lobbyToast='';pulsing=false;pending=false
 link=window.AutumnNet({host,room,serve:host?window.createRoom():null,onStatus:t=>{linkStatus=t;if($('status'))$('status').textContent=t}})
 pulse()
 }
 }
 $('titleScene').hidden=true;$('world').hidden=$('hud').hidden=false
 map.start();blocking=false;close();changed()
 if(link)group()
 else if(s.alarm)alarm()
 else say('欢迎回来，'+s.nick+'！')
}
function alarm(){
 let late=s.alarm==='late',l=lesson(s)
 show('alarm','秋日 '+s.day+' · 周'+weekday(s.day)+'　'+fmt(s.time),'clock',
 '<h3>'+(late?'猛地坐起来，闹钟已经响了三轮。':'叮铃铃！上铺传来翻身的声音。')+'</h3><p>'+
 (l?fmt(l.start)+' '+l.name+'，在'+B[l.id].name+'。'+B[s.home].name+'出发，步行约 '+Math.ceil(lengthTo(s,l.id)/32)+' 分钟。':'今天是周末。被子很软，银杏叶正落满操场。')+'</p>'+
 (late?stack(btn('wake','抓起书包出发','bike','gold')):row(btn('rise','努力起床','sun','gold'),btn('snooze','睡到 7:50','bed')))+
 (late?'':'<p class="small">昨晚'+(s.tired?'睡得有点晚，有 55%':'睡得不错，有 15%')+' 的概率按掉闹钟。</p>'),'dorm',{},true)
}
function wake(){s.alarm=false;blocking=false;close();changed();if(lesson(s))commute();else schedule()}
function commute(){
 let l=lesson(s);if(!l)return schedule()
 let dist=lengthTo(s,l.id)
 show('commute',fmt(l.start)+' · '+l.name,'book',
 '<p>'+B[l.id].name+'　'+l.n+' 人上课。'+(l.id==='t9'?'六楼，临上课电梯可能排长队。':'从正门进教室签到。')+'</p>'+
 note('现在 '+fmt(s.time)+'，以下是到达楼下的预计时间。')+
 stack(...rides.map(r=>btn('travel:'+r,rideName[r]+'　'+fmt(s.time+dist/rate[r])+' 到楼下',r,r==='bike'?'gold':'',!s.energy&&r!=='walk'?'disabled':'')),btn('close','先在校园里逛逛')))
}
function focus(){
 let l=lesson(s)
 if(s.alarm)return ['clock','闹钟响了','回到宿舍','alarm']
 if(l&&l.start-s.time<=92)return ['book',l.name,fmt(l.start)+' · '+B[l.id].name,'commute']
 if(!s.meal&&s.time>=570&&s.time<840)return ['food',s.packed?'回寝吃饭':'午饭时间',s.packed?B[s.home].name:'学五食堂 · 带饭','go:'+(s.packed?s.home:'canteen')]
 if(l)return ['book','下一节 · '+l.name,fmt(l.start)+' · '+B[l.id].name,'commute']
 if(!s.watered&&s.time<1220)return ['flower','照看郁金香','教九东侧 · 花圃','go:garden']
 if(!s.clean&&s.time>=900)return ['bath','去洗澡','22:00 后排长队','go:bath']
 return ['bed','回宿舍休息',B[s.home].name+' · 结束一天','go:'+s.home]
}
function refresh(force=false){
 if(!s)return
 let b=near(s),n=snap?.players.length||0,key=[Math.floor(s.time),s.ride,Math.floor(s.energy),b?.id,n,s.alarm].join()
 if(!force&&key===lastHud)return;lastHud=key
 let [k,h,t,a]=focus()
 fill('profile','<div class="face">'+portrait(s.style)+'</div><div><div class="small">'+icon(s.time>=1110?'moon':'sun')+'秋 '+s.day+' 日 · 周'+weekday(s.day)+'</div><div class="time">'+fmt(s.time)+'</div><div class="meter"><b><i style="width:'+s.energy+'%"></i></b>'+Math.floor(s.energy)+'</div></div>')
 $('profile').dataset.do='schedule'
 fill('mission',icon(k)+'<span>'+h+'<small>'+t+'</small></span>');$('mission').dataset.do=a
 $('nearby').hidden=!b
 if(b){$('nearby').dataset.do='interact';$('nearby').textContent=(matchMedia('(pointer:coarse)').matches?'':'E · ')+b.name}
 if(force||!$('dock').innerHTML){
 fill('corner',(link?btn('group',room+' · '+n+'人','group','online'):btn('group','','group','','aria-label="同学"'))+btn('minus','−','','zoom','aria-label="缩小"')+btn('plus','+','','zoom','aria-label="放大"')+btn('menu','☰','','','aria-label="菜单"'))
 fill('dock',btn('atlas','地图','map')+btn('schedule','课表','book')+btn('ride',rideName[s.ride],s.ride,'active')+btn('bag','背包','bag')+btn('phone','手机','phone')+btn('wait','时间','clock')+btn('go:'+s.home,'回寝','bed'))
 }
 $('moveHelp').textContent=s.day===1&&s.time<475?'点击建筑寻路 · WASD 移动 · E 互动 · M 地图':''
 $('moveHelp').hidden=!$('moveHelp').textContent
}
function atlas(){
 let l=s&&lesson(s),ids=[...new Set([l?.id,s?.home,'canteen','bath','garden','lib','t9','main','court','bio','plaza'].filter(Boolean))]
 const icons={garden:'flower',lib:'book',canteen:'food',bath:'bath'}
 show('atlas','北师大 · 海淀校园','map','<div class="routebox"><canvas id="atlas" aria-label="校园全图"></canvas><div class="routes"><div class="small">上北下南 · '+(s?'红点是你，点楼名即可前往。':'点击建筑查看地名，入学后可寻路。')+'</div>'+
 (s?ids.map(id=>btn('go:'+id,(id===l?.id?'上课 · ':id===s.home?'回寝 · ':'')+B[id].name,id===s.home?'bed':icons[id]||'map',id===l?.id?'gold':'')).join('')+'<select id="allPlaces" aria-label="全部地点"><option value="">全部地点…</option>'+bs.map(b=>opt(b.id,b.name)).join('')+'</select>':
 note('西南是学五食堂、学生宿舍与浴室。沿立身路往东，过四合院后就到教九和花圃。')+btn(saved?'continue':'new',saved?'继续生活':'去报到','leaf','gold'))+'</div></div>','',{},false,true)
 map.atlas($('atlas'));if($('allPlaces'))$('allPlaces').onchange=e=>{if(e.target.value)map.go(e.target.value)}
}
function schedule(){
 let courses=courseList(s)
 show('schedule','周'+weekday(s.day)+' · '+majors[s.major][1]+'课表','book',courses.map(l=>'<div class="times"><span>'+fmt(l.start)+'　'+l.name+'<br><small>'+B[l.id].name+' · '+l.n+' 人　'+(l.status|| (l.end<=s.time?'缺席':'待签到'))+'</small></span>'+btn('go:'+l.id,'前往','map')+'</div>').join('')+
 (!courses.length?note('周末没有课。去浇花、逛校园，或约同学一起吃饭。'):'')+
 '<div class="times">午餐 · 11:30–13:00 高峰'+btn('go:canteen','学五食堂')+'</div><div class="times">浴室 · 15:00 开放'+btn('go:bath','去浴室')+'</div>'+
 '<div class="times">秋季种植 · 每天浇水'+btn('go:garden','去花圃')+'</div>'+stack(btn('wait','安排时间','clock','gold')))
}
function waitMenu(){
 let times=[...new Set([s.time+15,s.time+60,...courseList(s).map(l=>l.start-12),700,900,1080,1320].map(Math.floor))].filter(n=>n>s.time&&n<=1439).sort((a,b)=>a-b)
 show('wait','现在 '+fmt(s.time),'clock','<p>坐一会儿，听听树上的喜鹊。等待期间课程照常开始。</p>'+stack(...times.map(t=>btn('pass:'+t,'等到 '+fmt(t)+(t===900?' · 开浴':t===1320?' · 晚高峰':t===700?' · 午餐':'')+(courseList(s).some(l=>t===l.start-12)?' · 课前 12 分钟':''),'clock')),btn('go:'+s.home,'回宿舍','bed','gold')))
}
function arrive(b){
 hub=b.id
 const l=lesson(s)
 if(l&&l.id===hub)return classroom()
 if(hub===s.home)return dorm()
 if(b.type==='canteen')return canteen()
 if(hub==='bath')return bath()
 if(hub==='garden')return garden()
 const stories={lib:'窗边有一排空座。书里掉下来一片压得平平的银杏叶。',main:'红旗的影子扫过台阶。三个穿学位服的学姐把相机递给了你。',court:'屋檐下的猫把尾巴绕在爪子上，像一枚逗号。',gym:'球鞋在木地板上发出一声轻响，有人朝你挥了挥拍子。',plaza:'喷泉边捡到一张明信片，背面写着「夜里去立身路看灯」。',bio:'一只喜鹊绕着池子跳了三圈，似乎在找它藏起来的东西。',south:'学院南路上，车铃响成一片。',shop:'货架边贴着手写告示，三片银杏叶可换一张隐身符。',t9:'电梯门缓缓合上。今天还没轮到你在这儿上课。'}
 let text=stories[hub]||(b.type==='dorm'?'窗台上晾着一排彩色球鞋，门口的同学在等外卖。':'风从楼前吹过，在背包带上留下一片秋色。')
 const fresh=!s.album.includes(hub)
 show('spot',b.name,'map','<p>'+text+'</p>'+note(fresh?'第一次来，留下纪念可以得到一片银杏叶。':'这里的秋天已经收藏在背包里。')+stack(fresh?btn('stamp','收下纪念 · 5 分钟','leaf','gold'):'',btn('rest','坐一会儿 · 20 分钟','sun'),btn('bag','打开背包','bag')))
}
function classroom(){
 const l=lesson(s)
 if(!l||l.id!==hub)return show('done','已经下课','book','<p>走廊里只剩下粉笔灰的味道。</p>'+stack(btn('schedule','看看下一站','book','gold')),'class')
 if(l.id==='t9'&&s.upstairs!==l.i){
 let q=liftQueue(s,l)
 if(!s.queue||s.queue.i!==l.i||s.queue.at!==s.time)s.queue={i:l.i,n:q,at:s.time}
 q=s.queue.n;let cycles=Math.floor(q/6)+1
 show('lift','教九楼 · 一层','clock','<h3>'+fmt(s.time)+'　前面有 '+q+' 人</h3><p>'+l.n+' 人的'+l.name+'在六楼。电梯每趟能上 6 人，每趟用时 2 分钟。</p>'+
 note('还需 '+cycles+' 趟，预计 '+fmt(s.time+cycles*2)+' 到教室。'+(s.time+cycles*2>=l.start+1?'可能迟到。':'赶得上签到。'))+
 stack(btn('lift',q>=6?'等一趟 · 前 6 人上楼':'乘电梯到六楼','clock','gold'),btn('stairs','跑楼梯 · 4 分钟，消耗 12 体力','run','',s.energy<12?'disabled':'')),'elevator',{count:q});return
 }
 let late=Math.floor(s.time)>l.start
 show('class',l.name+' · '+B[l.id].name,'book','<p>现在 '+fmt(s.time)+'，课程时间 '+fmt(l.start)+'–'+fmt(l.end)+'。</p>'+
 (late?note('老师已经关上前门。迟到入场需要一张隐身符，你还剩 '+s.charm+' 张。')+
 stack(s.charm?btn('sign','用隐身符悄悄进去','charm','gold'):btn('bag','用银杏叶换符','bag'),btn('skip','放弃这节课')):stack(btn('sign',s.time<l.start?'签到，等到上课':'准点签到','book','gold'),btn('skip','这节课先请假'))),'class')
}
function sign(){
 const l=lesson(s);if(!l||l.id!==hub)return
 let late=Math.floor(s.time)>l.start
 if(late){if(!s.charm)return say('隐身符用完了');s.charm--}
 s.signed[l.i]=late?'隐身入场':'已签到';s.classes++;s.queue=null;s.upstairs=null
 let order=rnd(2),answers=[l.right,l.wrong];if(order)answers.reverse()
 advance(l.end-s.time,-8);audio.win()
 show('question',late?'顺利入座':'签到成功','star','<p>'+l.q+'</p>'+stack(...answers.map((a,i)=>btn('quiz:'+(i===order?'yes':'no'),a)))+note('课堂小问答 · 答对获得一片银杏叶。'),'class')
}
function afterClass(ok){
 let l=courseList(s).filter(c=>c.status&&c.end<=s.time).at(-1)
 if(ok){s.leaves++;audio.win()}changed()
 show('result',ok?'回答正确':'下课铃响了','book','<p>答案是「'+l.right+'」。'+(ok?'你在课本里夹了一片银杏叶。':'同桌把这道题的笔记借给了你。')+'</p>'+
 stack(!s.meal?btn('go:canteen','去学五食堂','food','gold'):btn('go:garden','去种郁金香','flower','gold'),btn('schedule','查看今日安排','book'),btn('close','自由活动')))
}
function canteen(){
 const peak=lunchRush(s)
 if(s.time<630)return show('early','窗口还在备菜','food','<p>午餐 10:30 开始。工作日 11:30 到 13:00 排队的人最多。</p>'+stack(btn('lunch','等到 11:45 午高峰','clock','gold'),btn('early','等到 10:30 错峰吃饭','food')),'canteen')
 if(s.time>=1260)return show('canteen','窗口打烊了','food','<p>已经过了 21:00，明天早点来吧。</p>'+stack(btn('go:'+s.home,'回宿舍','bed')),'canteen')
 if(!s.line||s.line.id!==hub||s.line.at!==s.time)s.line={id:hub,at:s.time,minutes:peak?12+rnd(12):2+rnd(4),noSeat:Math.random()<(peak?.56:.06)}
 let q=s.line.minutes
 show('food',B[hub].name+' · '+fmt(s.time),'food','<p>'+(peak?'工作日午高峰，窗口前排起两条长队。':'窗口还空着，阿姨朝你招招手。')+'</p>'+
 note('排队约 '+q+' 分钟。堂食有 '+(peak?'56%':'6%')+' 的概率找不到座位。')+
 stack(s.packed?btn('go:'+s.home,'已经打包，回寝吃饭','bed','gold'):s.meal?note('今天已经吃过饭，可以帮同学带一份。'):btn('dine','排队堂食','food','gold')+btn('pack','打包带回宿舍','bag')+btn('phone','请同学帮带饭','phone'),'<div id="orders"></div>'),'canteen',{crowd:peak})
 orderArea()
}
function orderArea(){
 if(!$('orders'))return
 const others=snap?.orders.filter(o=>o.owner!==snap.you&&o.status==='open')||[]
 let html=others.map(o=>btn('fulfill:'+o.id,'帮 '+esc(o.nick)+' 带一份','food','green')).join('')
 if($('orders').dataset.last!==html){$('orders').dataset.last=html;fill('orders',html?stack(html):'')}
}
function eatHere(pack){
 const line=s.line;if(!line||s.meal||s.packed)return
 s.line=null;advance(line.minutes)
 if(!pack&&line.noSeat){
 s.packed=true;changed()
 show('noSeat','没有空位了','food','<p>绕了两圈，空椅子上都放着书包。饭已装进餐盒，可以打包走，也可以再等一会儿。</p>'+stack(btn('go:'+s.home,'带回宿舍','bed','gold'),btn('waitseat','等 15 分钟再堂食','clock')),'canteen',{crowd:true})
 }else if(pack){s.packed=true;changed();show('packed','饭盒还热着','food','<p>回到自己的宿舍就能打开餐盒。</p>'+stack(btn('go:'+s.home,'回'+B[s.home].name+'吃饭','bed','gold')),'canteen')}
 else finishMeal(18)
}
function finishMeal(t){
 s.packed=false;s.meal=true;advance(t,32);audio.win()
 show('meal','吃饱了','food','<p>热乎乎的饭菜，恢复了 32 点体力。现在是 '+fmt(s.time)+'。</p>'+stack(btn('schedule','看看课表','book'),btn('go:garden','去花圃','flower','gold'),btn('close','出门走走')))
}
function bath(){
 let wait=bathWait(s)
 show('bath',fmt(s.time)+' · 北师大浴室','bath',
 '<p>'+(wait===null?'门上挂着牌子「下午三点开放」。':wait>10?'已经过了晚上十点，排队的同学快站到学子超市门口了。':'热水刚好，能听见隔壁同学哼歌。')+'</p>'+
 (s.clean?note('今天已经洗过啦。')+stack(btn('go:'+s.home,'回寝休息','bed','gold')):wait===null?stack(btn('openbath','等到 15:00 开放','clock','gold')):stack(btn('shower','排队 '+wait+' 分钟，再洗 15 分钟','bath','gold')))+
 (s.time<1320&&!s.clean?stack(btn('latebath','等到 22:00 看看晚高峰','clock')):''),'bath',{crowd:wait>10})
}
function dorm(){
 show('dorm',B[s.home].name+' · '+fmt(s.time),'bed','<p>'+(s.time>=1320?'台灯还亮着，室友探出头来问：「再来一局？」':'拉开床帘，从这里能看见楼下的银杏树。')+'</p>'+
 stack(s.packed?btn('unpack','打开饭盒 · 吃饭','food','gold'):'',btn('scroll','躺着刷手机 · 30 分钟','phone'),btn('game','玩一局接银杏 · 45 分钟','game'),btn('phone','看看带饭消息','group'),btn('review','结束今天，准备睡觉','moon','gold')),'dorm',{night:s.time>=1110})
}
function review(){
 let n=scoreDay(s),miss=courseList(s).filter(l=>!l.status||l.status==='请假').length
 show('review','秋日 '+s.day+' · 睡前小记','moon',
 '<p>签到 '+s.signed.filter(v=>v&&v!=='请假').length+' 节'+(miss?'，有 '+miss+' 节没有签到':'')+'。'+(s.meal?'吃过饭了。':'忘了吃饭。')+(s.clean?'头发还有洗发水的香味。':'')+'</p>'+
 note('今天收获 '+n+' 颗星。'+(s.time>=1380?'熬夜了，明早容易睡过头。':'早点睡，明早更容易起床。')+(plot()?.watered?'郁金香明早会长大。':''))+
 row(btn('dorm','再待一会儿'),btn('sleep','睡到明早','moon','gold')),'dorm',{night:true})
}
async function sleep(){
 if(link&&plot()?.watered&&!await action('next'))return
 if(!link&&s.plot?.watered){s.plot.stage=Math.min(3,s.plot.stage+1);s.plot.watered=false}
 s.stars+=scoreDay(s);s.tired=s.time>=1380;s.day++;s.time=440;s.energy=s.tired?65:100
 Object.assign(s,{clean:false,meal:false,fun:false,watered:false,bagged:[],line:null,queue:null,signed:[],upstairs:null,alarm:true,ride:'walk',packed:false})
 changed();alarm()
}
let mini=0
function minigame(){
 let hits=0,round=0,lane=rnd(3);clearInterval(mini)
 show('mini','接银杏 · 0 / 8','game','<p>点亮起银杏叶的格子。接住 4 片，就能得到一张隐身符。</p><div id="pads" class="row"></div><div class="note" id="hits"></div>','dorm',{night:s.time>=1110})
 function draw(){fill('pads',Array.from({length:3},(_,i)=>btn('catch:'+i,i===lane?'':'·',i===lane?'leaf':'',i===lane?'gold':'','style="height:76px"')).join(''));$('hits').textContent='第 '+(round+1)+' 轮　接住 '+hits+' 片'}
 draw();$('pads').onclick=e=>{let b=e.target.closest('button');if(!b||lane<0)return;if(+b.dataset.do.split(':')[1]===lane){hits++;audio.tap()}lane=-1;draw()}
 mini=setInterval(()=>{if(dialog!=='mini'){clearInterval(mini);return}
 if(++round<8){lane=rnd(3);draw();return}
 clearInterval(mini);s.fun=true;if(hits>=4)s.charm++;advance(45,7);dorm();say('接住 '+hits+' 片！'+(hits>=4?'隐身符 +1':'室友说下次再战。'))
 },830)
}
const colors=['珊瑚红','蜂蜜黄','浅丁香'],stages=['空地','新芽','花苞','盛开']
function plot(){return link?snap?.plots.find(v=>v.owner===snap.you):s.plot}
function garden(){
 let v=plot(),n=v?.stage||0
 show('garden','教九东侧 · 郁金香花圃','flower',
 '<p>'+(n?'你的'+colors[v.color]+'郁金香 · '+stages[n]+'。'+(n===3?'终于等到它开了！':v.watered?'泥土湿润，睡一觉等它长大。':'今天还需要浇水。'):'领一颗球根，挑个喜欢的颜色。浇水后睡一晚长出花苞，再浇一次，第二天开花。')+'</p>'+
 (n?stack(n===3?btn('harvest','摘下留念','flower','gold'):v.watered?'':btn('water:mine','给它浇水','water','gold')):row(...colors.map((t,i)=>btn('plant:'+i,t,'seed'))))+
 '<div id="plots"></div>'+stack(btn('go:'+s.home,'回宿舍','bed'),btn('close','继续逛校园')),'garden',{stage:n})
 plotArea()
}
function plotArea(){
 if(!$('plots')||!snap)return
 let html=snap.plots.filter(p=>p.owner!==snap.you).map(v=>'<div class="times">'+esc(v.nick)+' · '+stages[v.stage]+(v.stage<3&&!v.watered?btn('water:'+v.owner,'帮浇水','water'):'<small>'+(v.watered?'已浇水':'花开了')+'</small>')+'</div>').join('')
 if($('plots').dataset.last!==html){$('plots').dataset.last=html;fill('plots',html)}
}
async function plantAction(a,v){
 let own=plot(),mine=v==='mine',target=mine?own?.owner:v
 if(link){if(!await action(a,{target,color:+v||0}))return}
 else if(a==='plant')s.plot={stage:1,color:+v,watered:false}
 else if(a==='water')s.plot.watered=true
 else s.plot=null
 if(a==='water'&&mine)s.watered=true
 if(a==='harvest'){s.flowers++;s.charm++;audio.win();say('收藏郁金香，隐身符 +1')}
 advance(5);garden()
}
function bag(){
 show('bag',esc(s.nick)+'的背包','bag','<p class="small">'+majors[s.major][0]+' · '+B[s.home].name+'</p>'+
 [['leaf','银杏叶',s.leaves+' 片'],['charm','隐身符',s.charm+' 张'],['flower','郁金香',s.flowers+' 朵'],['book','出勤记录',s.classes+' 节课'],['star','校园星',s.stars+' 颗']].map(([i,t,n])=>'<div class="times"><span style="display:flex;gap:8px">'+icon(i)+t+'</span><strong>'+n+'</strong></div>').join('')+
 stack(btn('trade','3 片银杏叶换隐身符','charm','gold',s.leaves<3?'disabled':''),s.packed?btn('go:'+s.home,'回寝吃打包饭','food'):'',btn('go:garden','查看我的花圃','flower'))+
 note('到访纪念 · '+(s.album.map(k=>B[k].name).join('、')||'去图书馆或四合院收集第一片叶子吧。')))
}
function phone(){
 show('phone','校园消息','phone','<p>带饭互助 · '+fmt(s.time)+'</p><div id="phoneBody"></div>'+stack(btn('go:canteen','去食堂接单','food'),btn('group','我的同学','group')))
 phoneArea()
}
function phoneArea(){
 if(!$('phoneBody'))return
 let o=snap?.orders.find(o=>o.owner===snap.you),t=''
 if(o)t=o.status==='done'?stack(btn('claim:'+o.id,'领取 '+esc(o.helperName)+' 带来的饭','food','gold')):note('已发到同学群，等同学去食堂接单。')+stack(btn('cancel:'+o.id,'取消请求'))
 else if(s.meal||s.packed)t=note(s.meal?'今天吃过了，可以在食堂帮同学带饭。':'饭盒在背包里，回寝趁热吃吧。')
 else if(s.time<630||s.time>=1260)t=note('10:30 到 21:00 可以请同学带饭。')
 else t=link?stack(btn('request','发到同学群 · 求带饭','group','gold')):note('室友小满正在去食堂的路上。')+stack(btn('friend','请小满带饭 · 等 20 分钟','food','gold'))
 if($('phoneBody').dataset.last!==t){fill('phoneBody',t);$('phoneBody').dataset.last=t}
}
function group(){
 if(!link)return show('group','和同学一起玩','group','<p>联机时能看到同学的位置、帮忙打饭、互相浇花。每个人有自己的课表和时间。</p>'+note('单人存档会保留，联机从新学期开始。')+stack(btn('multi','进入联机报到','group','gold'),btn('phone','给室友发消息','phone')))
 show('group',host?'我的房间':'同学的房间','group',
 '<div class="row"><span class="bigcode">'+room+'</span>'+btn('copy','复制邀请','phone')+'</div><p class="small" id="status">'+esc(linkStatus)+'</p><div id="members"></div><div id="events"></div>'+
 row(btn('say:一起去食堂吧','约吃饭','food'),btn('say:花圃见！','约浇花','flower'))+
 stack(btn('ready',s.alarm?'开始今天':'返回校园','sun','gold'),btn('direct','同一局域网直连'),btn('leave','退出联机')),'',{},!!s.alarm)
 livePanel()
}
function livePanel(){
 if($('members')){
 fill('members',(snap?.players||[]).map(p=>'<div class="times"><span>'+esc(p.nick)+(p.id===snap.you?'（我）':'')+'</span><small>'+esc(p.place)+' · '+fmt(p.time)+'</small></div>').join('')||note('等候连接…'))
 $('events').innerHTML=snap?.events?.length?note(snap.events.slice(-3).map(e=>esc(e.text)).join('<br>')):''
 }
 if($('status'))$('status').textContent=lobbyToast||linkStatus
 if($('orders'))orderArea();if($('plots'))plotArea();if($('phoneBody'))phoneArea()
}
async function transmit(action){
 let n=link,idx=++seq,old=snap?.players.length||0
 if(!n||!s)return false
 try{
 let msg=await n.send({room,uid:who,nick:s.nick,style:s.style,x:Math.round(s.x),y:Math.round(s.y),dir:s.dir,ride:s.ride,day:s.day,time:Math.floor(s.time),place:near(s)?.name||'校园路上',action})
 if(n!==link)return false
 if(msg.you&&idx>applied){
 const freshWater=dialog==='garden'&&!plot()?.watered&&msg.plots.some(v=>v.owner===msg.you&&v.watered)
 applied=idx;snap=msg;connected=true;lobbyToast=''
 let ev=snap.events.at(-1)
 if(ev&&ev.id>lastEvent){if(lastEvent&&dialog!=='group'&&!ev.text.startsWith(s.nick))say(ev.text);lastEvent=ev.id}
 let own=plot();if(own?.watered)s.watered=true
 if(freshWater)garden()
 if(old!==snap.players.length)refresh(true)
 livePanel()
 }
 if(msg.error){lobbyToast=String(msg.error);if(!snap||action)say(lobbyToast);livePanel();return false}
 return !!msg.you
 }catch(err){if(n===link){lobbyToast=err.message;connected=false;if(action)say(err.message);livePanel()}return false}
}
async function pulse(){if(pulsing||!link||pending)return;pulsing=true;await transmit();pulsing=false}
setInterval(pulse,350)
async function action(type,more={}){
 if(pending)return false
 pending=true;try{return await transmit({type,nonce:uid(),...more})}finally{pending=false}
}
function direct(){
 show('direct','局域网直连 · '+room,'group','<p class="small">双方先连同一 Wi-Fi，进入同一房号。仅与信任的同学交换连接码。</p>'+
 (host?stack(btn('invite','生成邀请','leaf','gold')):'')+
 '<label for="inputCode">'+(host?'粘贴同学的应答码':'粘贴房主的邀请')+'</label><textarea id="inputCode" spellcheck="false"></textarea>'+
 stack(btn(host?'accept':'answer',host?'确认应答':'生成应答','group'))+
 '<label for="outCode">'+(host?'我的邀请':'我的应答')+'</label><textarea readonly id="outCode">'+esc(manual)+'</textarea>'+row(btn('copyDirect','复制连接码'),btn('group','回房间')),'',{},true)
}
async function copy(text){try{await navigator.clipboard.writeText(text);say('已复制')}catch{show('manualCopy','长按复制','phone','<textarea id="copyText" readonly>'+esc(text)+'</textarea>'+stack(btn(manual?'direct':'group','完成')),'',{},true);$('copyText').select()}}
function menu(){
 show('menu','京师秋日','leaf',note(link?'联机局会在房主退出时结束。':'单人生活自动保存在本机浏览器。')+
 stack(btn('sound',audio.live?'关闭音乐':'打开音乐',audio.live?'music':'mute'),btn('info','玩法说明','book'),btn('leave','返回标题','bed'),btn('close','继续生活','leaf','gold')))
}
function quit(){show('leave','回到标题画面？','bed','<p>'+(link?(host?'房间将关闭，所有同学的本局进度都会结束。':'这次联机的角色进度将结束。'):'已保存单人进度，随时可以继续。')+'</p>'+row(btn(link?'group':'close','取消'),btn('quit','确认退出','','gold')),'',{},!!s.alarm)}
async function doIt(a,v){
 if(pending&&a!=='leave'&&a!=='quit')return
 audio.tap()
 switch(a){
 case 'close':return close()
 case 'sound':audio.toggle();if(!s)title();else menu();return
 case 'new':return signup()
 case 'multi':if(s){save();title()}return signup(true)
 case 'style':style=+v;document.querySelectorAll('.avatars button').forEach((b,i)=>b.classList.toggle('selected',i===style));return
 case 'start':case 'host':case 'join':case 'continue':return begin(a)
 case 'info':return info()
 case 'atlas':return atlas()
 case 'menu':return menu()
 case 'leave':return quit()
 case 'quit':save();return title()
 case 'plus':case 'minus':return map.magnify(a==='plus'?1.2:1/1.2)
 case 'schedule':return schedule()
 case 'wait':return waitMenu()
 case 'pass':advance(+v-s.time,4);close();say('现在是 '+fmt(s.time));return
 case 'ready':if(!connected)return say('请等房主连接，或使用局域网直连');blocking=false;close();if(s.alarm)alarm();return
 case 'alarm':return alarm()
 case 'rise':case 'snooze':
 if(a==='snooze'||Math.random()<(s.tired?.55:.15)){s.alarm='late';s.time=470;changed();return alarm()}return wake()
 case 'wake':return wake()
 case 'commute':return commute()
 case 'ride':s.ride=rides[(rides.indexOf(s.ride)+1)%3];if(!s.energy){s.ride='walk';changed();return say('体力见底，吃饭或坐一会儿再赶路吧。')}changed();return say('切换为'+rideName[s.ride])
 case 'travel':s.ride=v;changed();return map.go(lesson(s).id)
 case 'go':return map.go(v)
 case 'interact':if(near(s))return arrive(near(s));return say('走近建筑正门，或直接点击建筑')
 case 'stamp':if(!s.album.includes(hub)){s.album.push(hub);s.leaves++;advance(5);audio.win();say('已收藏，银杏叶 +1')}return close()
 case 'rest':advance(20,12);return close()
 case 'bag':return bag()
 case 'trade':if(s.leaves>=3){s.leaves-=3;s.charm++;changed();audio.win();bag()}return
 case 'lift':case 'stairs':{
 const l=lesson(s)
 if(!l)return classroom()
 if(a==='stairs'||s.queue.n<6){s.upstairs=l.i;s.queue=null}
 else{s.queue.n-=6;s.queue.at=s.time+2}
 advance(a==='stairs'?4:2,a==='stairs'?-12:0);return classroom()}
 case 'sign':return sign()
 case 'quiz':return afterClass(v==='yes')
 case 'skip':{let l=lesson(s);s.signed[l.i]='请假';s.upstairs=null;s.queue=null;changed();close();return say('已略过这节课，今天还有自己的安排。')}
 case 'early':case 'lunch':advance((a==='early'?630:705)-s.time);return canteen()
 case 'pack':case 'dine':return eatHere(a==='pack')
 case 'unpack':return finishMeal(15)
 case 'waitseat':return finishMeal(33)
 case 'friend':s.packed=true;advance(20);say('小满把饭放在了你的书桌上');return map.go(s.home)
 case 'openbath':case 'latebath':advance((a==='openbath'?900:1320)-s.time);return bath()
 case 'shower':s.clean=true;advance(bathWait(s)+15,25);audio.win();bath();return say('洗得香喷喷，体力 +25')
 case 'dorm':return dorm()
 case 'scroll':s.fun=true;advance(30,7);dorm();return say(['刷到室友发的猫图，发现自己也在背景里。','课群 99+，原来是大家在接龙「收到」。','有人给银杏树织了一条围巾。'][rnd(3)])
 case 'game':return minigame()
 case 'review':return review()
 case 'sleep':if(dialog==='review')return sleep();return
 case 'plant':case 'harvest':case 'water':return plantAction(a,v)
 case 'group':return group()
 case 'phone':return phone()
 case 'say':await action('say',{text:v});return
 case 'request':case 'cancel':if(await action(a,{target:v}))phone();return
 case 'claim':if(await action(a,{target:v})){s.packed=true;changed();say('饭已送到宿舍！');map.go(s.home)}return
 case 'fulfill':if(await action(a,{target:v})){advance(s.line?.minutes||4);s.leaves++;changed();say('帮同学带饭，银杏叶 +1');canteen()}return
 case 'copy':return copy((location.protocol.startsWith('http')?location.origin+location.pathname+'?room='+room+'  ':'')+'京师秋日 · 房间号 '+room)
 case 'direct':return direct()
 case 'invite':case 'answer':case 'accept':{
 let el=$('outCode'),net=link;el.value='正在准备连接码…'
 try{let res=await net[a]($('inputCode').value);if(net!==link||dialog!=='direct')return
 if(a==='accept'){manual='';group();return say('应答已确认')}
 manual=res;el.value=res;el.select()
 }catch(e){el.value='';say(e.message)}return}
 case 'copyDirect':if(manual)return copy(manual);return say('请先生成连接码')
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b||b.disabled||(!s&&b.closest('#hud')))return
 let [a,v]=b.dataset.do.split(':');doIt(a,v).catch(err=>{console.error(err);say('操作未完成，请重试')})
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(dialog)close();else if(s)menu();return}
 if(!s||dialog||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let a={KeyM:'atlas',KeyE:'interact',Space:'ride',KeyB:'bag',KeyP:'phone',KeyT:'wait'}[e.code]
 if(a){e.preventDefault();doIt(a)}
})
$('veil').onclick=e=>{if(e.target===$('veil'))close()}
window.addEventListener('pagehide',save)
lettering($('logotype'));title()
if(/^[A-Z0-9]{6}$/i.test(new URLSearchParams(location.search).get('room')||''))signup(true)
setTimeout(map.ready,500)
