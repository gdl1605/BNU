import {interiorEngine} from './autumn/interior.js'
import {dormScene} from './autumn/dorm.js'
import {diningScene} from './autumn/dining.js'
import {gardenScene} from './autumn/garden.js'
import {liftScene} from './autumn/lift.js'
import {classScene} from './autumn/classroom.js'
import {bathScene} from './autumn/bath.js'
import {migrate,weather,climate,whereabouts,colors,subjects,rewards,updateRewards,exchange,sunrise} from './autumn/life.js'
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
let saved=null,photoDest=null,storageWarning=false
try{saved=JSON.parse(localStorage.getItem(titleKey));if(saved&&(!B[saved.home]||!majors[saved.major]))saved=null}catch{}
const indoor=interiorEngine({paused:()=>!!dialog,exit:leaveRoom,info:roomInfo,tap:audio.tap,fill,esc,icon,say,
 peers:()=>snap?.players.filter(p=>p.id!==snap.you&&p.indoor?.name===indoor.name&&p.indoor.zone===hub)||[]})
const map=makeWorld({state:()=>s,paused:()=>!!dialog||indoor.active,indoor:()=>indoor.active,beforeGo,talk,peers:()=>snap?.players.filter(p=>p.id!==snap.you&&!p.indoor)||[],plots:()=>link?snap?.plots||[]:s?.beds||[],arrive,close,say,refresh,changed,chime:audio.win})
function paint(root){
 for(let el of root.querySelectorAll('[data-icon]'))paintIcon(el.getContext('2d'),el.dataset.icon,0,0)
 for(let el of root.querySelectorAll('[data-style]'))paintHero(el.getContext('2d'),12,35,+el.dataset.style)
}
function fill(id,txt){$(id).innerHTML=txt;paint($(id))}
function say(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2650)}
function show(id,name,k,content,scene='',props={},lock=false,wide=false){
 dialog=id;blocking=lock;map.stop();indoor.stop()
 $('panel').className='card'+(wide?' wide':'');$('veil').hidden=false
 fill('panel','<h2 id="heading">'+icon(k)+name+'</h2>'+(!lock?btn('close','×','','close','aria-label="关闭"'):'')+(scene?'<canvas class="room" id="roomArt" width="256" height="88"></canvas>':'')+content)
 if(scene)paintRoom($('roomArt').getContext('2d'),scene,props)
 $('panel').scrollTop=0
}
function close(){if(blocking)return;if(dialog==='mini')clearInterval(mini);dialog='';$('veil').hidden=true;$('panel').innerHTML='';if(s)refresh(true)}
function save(){if(!s||link||mode==='multi')return;saved=JSON.parse(JSON.stringify(s));try{localStorage.setItem(titleKey,JSON.stringify(s))}catch{if(!storageWarning){storageWarning=true;say('浏览器存储空间不足，暂时只保留本次进度。')}}}
function changed(){
 if(!s)return
 const unlocked=updateRewards(s)
 if(unlocked.length){audio.win();setTimeout(()=>say('新布置 · '+unlocked.join(' / ')+'，快去看看！'),600)}
 save();refresh(true)
}
function advance(n,e=0){s.time=Math.min(1439,s.time+n);s.energy=Math.max(0,Math.min(100,s.energy+e));changed()}
function title(){
 indoor.leave();map.trail.toggle(false);photoDest=null;link?.close();link=null;snap=null;room='';s=null;connected=false;hub='';mode='';blocking=false;close();map.stop()
 $('titleScene').hidden=false;$('world').hidden=$('hud').hidden=true
 $('titleScene').style.backgroundImage='url('+cover+')'
 fill('titleButtons',btn(saved?'continue':'new',saved?'继续生活':'开始游戏',saved?'book':'leaf','gold')+btn('multi','多人联机','group')+btn('atlas','校园地图','map'))
 fill('tools',btn('sound','',audio.live?'music':'mute','','aria-label="音乐开关" title="音乐开关"')+btn('info','?','','','aria-label="玩法说明" title="玩法说明"'))
}
function leaveRoom(){
 if(!indoor.active)return
 const where=indoor.name
 indoor.leave();map.stop();s.inside=false
 if(where==='dorm'&&s.time<550&&lesson(s)){
   map.guideTo(lesson(s).id);say('跟着虚线去'+B[lesson(s).id].name+' · 空格换车，Shift 冲刺')
 }
 changed()
}
function beforeGo(){if(indoor.active)leaveRoom();if(map.trail.camera)map.trail.toggle(false)}
const builders={dorm:dormScene,garden:gardenScene,lift:liftScene,food:diningScene,class:classScene,bath:bathScene}
function enter(key){
 const l=lesson(s)
 if((key==='class'||key==='lift')&&(!l||l.id!==hub)){leaveRoom();say('这节课已经结束了。');return}
 blocking=false;close();map.stop();map.trail.toggle(false)
 const unit=builders[key]
 const api={s,lesson:l,name:B[hub]?.name,weather:weather(s.day),tomorrow:weather(s.day+1),
    peak:lunchRush(s),online:!!link,say,sound:audio.win,advance,changed,exit:leaveRoom,open:place=>{
      if(place==='returnHome')map.go(s.home)
      else if(place==='class')enter('class')
      else doIt(place)
    },
    me:()=>snap?.you,plots:()=>snap?.plots||[],act:action,orders:()=>snap?.orders.filter(o=>o.owner!==snap.you&&o.status==='open')||[],fulfill:id=>action('fulfill',{target:id})}
 s.inside=key;indoor.enter(key,unit(api));changed()
}
function roomInfo(){
 if(!s)return ''
 return '<b>'+icon(climate(s.day))+'秋 '+s.day+' · 周'+weekday(s.day)+'</b><b>'+icon('clock')+fmt(s.time)+'</b><b>'+icon('heart')+Math.floor(s.energy)+'</b><b>'+icon('coin')+s.coins+'</b>'
}
function roomResume(){
 if(!s.inside)return
 hub=near(s)?.id
 if(s.inside==='dorm'&&hub===s.home||s.inside==='garden'&&hub==='garden'||s.inside==='food'&&B[hub]?.type==='canteen'||s.inside==='bath'&&hub==='bath'||['lift','class'].includes(s.inside)&&lesson(s)&&lesson(s).id===hub)enter(s.inside)
 else s.inside=false
}
function tailor(initial){
 const c=Math.floor(initial/6)%6,k=Math.floor(initial/36)
 return '<div class="wardrobe"><div class="model" id="look">'+portrait(initial)+'</div><div><label for="coat">外套</label><select id="coat">'+['原色','樱桃红','海盐蓝','薄荷绿','杏仁白','银杏黄'].map((n,i)=>opt(i,n,c===i)).join('')+'</select></div><div><label for="extra">配饰</label><select id="extra">'+['轻装','圆框眼镜','银杏发夹','暖红围巾'].map((n,i)=>opt(i,n,k===i)).join('')+'</select></div></div>'
}
function previewLook(){style=style%6+6*Number($('coat').value)+36*Number($('extra').value);fill('look',portrait(style))}
function wireLook(){$('coat').onchange=$('extra').onchange=previewLook}
function dress(){
 style=s.style
 show('dress','寝室衣柜','bag',tailor(style)+stack(btn('wear','穿这一套','leaf','gold')))
 wireLook()
}
function rollCall(){
 const l=lesson(s)
 if(l&&l.id===hub){
  if(hub==='t9'&&s.upstairs!==l.i){
   if(!s.queue||s.queue.i!==l.i||s.queue.at!==s.time)s.queue={n:liftQueue(s,l),at:s.time,i:l.i}
   return enter('lift')
  }
  return enter('class')
 }
}
function goOutside(){blocking=false;close();beforeGo()}
function talk(i){
 const a=whereabouts(s)[i];if(!a)return
 const n=s.bonds[i],given=s.gifts[i]===s.day
 let first=s.talk[i]!==s.day
 if(first){s.talk[i]=s.day;s.leaves++;changed()}
 show('talk',a.name+' · '+B[a.id].name,'heart','<div class="wardrobe"><div class="model">'+portrait(a.style)+'</div><p class="bubble" style="flex:1">'+a.story[Math.min(n,2)]+'</p></div>'+
 note((first?'碰面礼 · 银杏叶 +1。':'')+'累计赠花 '+n+' 次 · '+(n>=2?'已解锁':'两次后解锁')+'「'+a.skill+'」。')+
 stack(given?note('今天已经收到你的花啦，明天见。'):btn('give:'+i,'送'+colors[i]+' · 剩余 '+s.bouquet[i]+' 朵','flower','gold',!s.bouquet[i]?'disabled':''),btn('go:garden','去花圃','seed'),btn('close','一会儿见')))
}
function journal(tab='goal'){
 const friend=whereabouts(s)
 const pages=row(btn('journal:goal','秋日展','star',tab==='goal'?'gold':''),btn('journal:friend','同学','heart',tab==='friend'?'gold':''),btn('journal:photos','相册','camera',tab==='photos'?'gold':''))
 let body
 if(tab==='goal'){
  body=note('今天'+weather(s.day)+'，明天'+weather(s.day+1)+'。'+({晴:'日照很好，适合在主楼前取景。',风:'风把银杏叶吹成了箭头，路过时冲刺能借力。',雨:'花田已经浇透，赶路要当心水洼。'}[weather(s.day)]))+
  '<h3>把秋天留在寝室</h3>'+rewards(s).map(([id,name,rule,n,needed])=>'<div class="times"><span>'+name+'<br><small>'+rule+'</small></span><b class="goal">'+(s.decor.includes(id)?'已布置':n+' / '+needed)+'</b></div>').join('')+
  (s.decor.includes('fair')?stack(btn('go:plaza','去京师广场看秋日展','lantern','gold')):note('集齐三个摆件、给同学送过花，京师广场就会挂起你的作品，另得 30 枚校园币。'))+
  row(btn('schedule','今天的课','book'),btn('go:garden','照顾花田','flower'))
 }else if(tab==='friend'){
  body=note('同学们会按作息换地点，靠近后按 E 聊天。送一枝对方喜欢的花，收到 9 枚校园币。')+
  friend.map(a=>'<div class="times"><span>'+a.name+' · '+colors[a.i]+' × '+s.bouquet[a.i]+'<br><small>'+a.skill+' · '+Math.min(s.bonds[a.i],2)+'/2</small></span>'+btn('find:'+a.i,B[a.id].name,'map')+'</div>').join('')
 }else{
  body=note('到取景地附近打开相机，拖动画面或按方向键对准光点，再按空格。新主题奖励 6 枚校园币。')+
  '<div class="albumGrid">'+subjects.map(([id,n,where,t,condition])=>{
   const pic=s.photos.find(a=>a.id===id)
   let req=condition===1?'采花或花开后':condition===2?'雨天':t?'18:00 后':'全天'
   return '<div class="photo">'+(pic&&/^data:image\/(webp|png);base64,/.test(pic.img)?'<img src="'+esc(pic.img)+'" alt="'+n+'">':'<div class="empty">'+req+'</div>')+n+'<br><small>'+(pic?'秋 '+pic.day+' · '+esc(pic.time):B[where].name)+'</small>'+stack(btn('frame:'+id,pic?'重新取景':'去拍照','camera'))+'</div>'
  }).join('')+'</div>'
 }
 show('journal','秋日手账','album',pages+body)
}
function store(){
 show('market','学子超市 · '+s.coins+' 枚校园币','coin','<p>签到后的课堂挑战、校园摄影和给同学送花都可以赚到校园币。</p>'+
 stack(...colors.map((c,i)=>btn('buy:'+i,c+'种球 · 3 枚','seed'+i,'',s.coins<3?'disabled':'')),btn('buy:snack','红豆面包 · 4 枚','food','',s.coins<4?'disabled':''),s.canMax<8?btn('buy:water','水壶扩容 1 格 · 12 枚','water','',s.coins<12?'disabled':''):'',btn('close','离开超市','walk')))
}
function purchase(v){
 const price=v==='water'?12:v==='snack'?4:3
 if(s.coins<price)return
 if(v==='water'){if(s.canMax>=8)return;s.canMax++;s.can++}
 else if(v==='snack')s.snacks++
 else s.seeds[+v]++
 s.coins-=price;changed();audio.win();store();say('放进背包了。')
}
function canteen(){
 if(s.time<630)return show('early','窗口还在备菜','food','<p>10:30 开饭。午高峰可以帮朋友带饭，也可以端盘找座。</p>'+stack(btn('lunch','等到 11:45 午高峰','clock','gold'),btn('early','等到 10:30 错峰吃饭','food'),btn('close','等会再来')),'canteen')
 if(s.time>=1260)return show('canteen','窗口打烊了','food','<p>已经过了 21:00，明天早点来吧。</p>'+stack(btn('go:'+s.home,'回宿舍','bed')),'canteen')
 return enter('food')
}
function bath(){
 if(s.time<900)return show('bath','浴室 · 15:00 开放','bath','<p>挂钟指向 '+fmt(s.time)+'。要不要先去做点别的？</p>'+stack(btn('openbath','等到 15:00','clock','gold'),btn('latebath','等到 22:00 晚高峰','clock'),btn('close','等会儿再来')),'bath')
 return enter('bath')
}
function dorm(){if(indoor.name==='dorm')close();else{hub=s.home;enter('dorm')}}
function garden(){return enter('garden')}
function plot(){return link?snap?.plots.find(v=>v.owner===snap.you):s.beds.find(v=>v?.watered)||s.beds.find(Boolean)}
async function sleep(){
 if(link&&plot()?.watered&&!await action('next'))return
 leaveRoom()
 s.stars+=scoreDay(s);s.packedPower=null;sunrise(s)
 if(link&&weather(s.day)==='雨'&&plot()&&plot().stage<3){
  if(await action('water',{target:snap.you}))s.watered=true
 }
 changed();alarm()
}
function bag(){
 show('bag',esc(s.nick)+'的背包','bag','<p class="small">'+majors[s.major][0]+' · '+B[s.home].name+'</p>'+
 [['coin','校园币',s.coins],['leaf','银杏叶',s.leaves+' 片'],['charm','隐身符',s.charm+' 张'],['flower','鲜花 · 红 / 黄 / 紫',s.bouquet.join(' / ')],['book','累计签到',s.classes+' 节课'],['star','校园星',s.stars+' 颗']].map(([i,t,n])=>'<div class="times"><span style="display:flex;gap:8px">'+icon(i)+t+'</span><strong>'+n+'</strong></div>').join('')+
 stack(btn('trade','3 片银杏叶换隐身符','charm','gold',s.leaves<3?'disabled':''),btn('snack','红豆面包 × '+s.snacks+' · 恢复 20 体力','food','',!s.snacks?'disabled':''),s.packed?btn('go:'+s.home,'回寝吃打包饭','food'):'',btn('go:shop','去学子超市','coin'),btn('journal','打开手账','album'))+
 note('到访纪念 · '+(s.album.map(k=>B[k]?.name).filter(Boolean).join('、')||'去图书馆或四合院收集第一片叶子吧。')))
}

function info(){
 show('info','校园生活指南','book',
 '<p>秋天的第一阵风把你的课表吹到了银杏树下。每天赶课、照顾花圃，或者干脆给自己放半天假。</p>'+
 note('点地面移动，点物件走近操作。WASD 移动，E 互动，数字键选工具。户外空格换车、Shift 冲刺、C 相机、J 手账，M 打开地图。户外时间持续推进，打开面板暂停。')+
 '<p>迟到要消耗隐身符。路边拾取 3 片银杏叶，就能在背包换一张。教九电梯每趟限 6 人，也可以走楼梯。</p>'+
 '<p>工作日中午食堂最挤。15:00 开浴，22:00 后人多。花圃里先松土、选种球、再浇水。收花送给同学，或用相机为校园拍一组秋日照片。</p>'+
 '<p class="small">校园布局参照北师大平面地图。时间、课程、种植和排队规则为游戏设定。单人进度保存在本浏览器，联机为独立的新一局。</p>'+
 (saved&&!s?stack(btn('new','重新入学','seed')):'')+stack(btn('close','知道了','','gold')))
}
function signup(multi=false){
 map.ready()
 mode=multi?'multi':'solo';style=multi?rnd(6):0
 const code=new URLSearchParams(location.search).get('room')||''
 show('signup',multi?'和同学一起入学':'新生报到',multi?'group':'book',
 '<div class="avatars">'+Array.from({length:6},(_,i)=>btn('style:'+i,portrait(i),'',i===style?'selected':'','aria-label="形象 '+(i+1)+'"')).join('')+'</div>'+
 tailor(style)+'<label for="nick">姓名</label><input id="nick" maxlength="8" value="'+(multi?['林秋','周野','小橘','阿枫','小葵','南风'][style]+rnd(90):'林秋')+'">'+
 '<div class="row"><div style="flex:1.6;min-width:175px"><label for="major">学院</label><select id="major">'+majors.map(([n],i)=>opt(i,n)).join('')+'</select></div><div style="min-width:105px"><label for="home">宿舍楼</label><select id="home">'+bs.filter(b=>/^d\d+$/.test(b.id)).map(b=>opt(b.id,b.name,b.id==='d8')).join('')+'</select></div></div>'+
 '<div class="note" id="firstClass"></div>'+
 (multi?'<label for="code">加入同学的房间时填写六位房间号</label><input autocomplete="off" maxlength="6" id="code" placeholder="例如 GINK88" value="'+esc(code.slice(0,6))+'">'+row(btn('host','创建房间','group','gold'),btn('join','加入房间','book'))+'<p class="small">2–8 人，房主在线期间有效。短码经 PeerJS 建立连接，仅与信任的同学分享房号。请保留房主页面。</p>':
 (saved?note('点击确认后，新的单人进度将替换上次记录。'):'')+stack(btn('start',saved?'确认重新入学':'领取校园卡','leaf','gold'))))
 wireLook()
 function updateClass(){let t=newStudent('',0,+$('major').value,$('home').value),l=lesson(t);$('firstClass').textContent='周一 '+fmt(l.start)+'　'+l.name+' · '+B[l.id].name+'　步行约 '+Math.ceil(lengthTo(t,l.id)/rate.walk)+' 分钟'}
 $('major').onchange=$('home').onchange=updateClass;updateClass()
}
function begin(a){
 if(a==='continue'){
  s=JSON.parse(JSON.stringify(saved));mode='solo'
  if(!s.version)try{localStorage.setItem(titleKey+'.backup',JSON.stringify(saved))}catch{}
 }
 else{
 if(a==='join'&&!/^[a-z0-9]{6}$/i.test($('code').value.trim()))return say('请填写同学的六位房间号')
 let name=$('nick').value.trim().replace(/[<>&"']/g,'')
 if(!name)return say('给自己取个名字吧')
 s=newStudent(name,style,+$('major').value,$('home').value)
 if(mode==='multi'){
 migrate(s)
 host=a==='host';who=uid();room=host?Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join(''):$('code').value.toUpperCase()
 lastEvent=0;linkStatus='正在连线…';connected=false;manual='';lobbyToast='';pulsing=false;pending=false
 link=window.AutumnNet({host,room,serve:host?window.createRoom():null,onStatus:t=>{linkStatus=t;if($('status'))$('status').textContent=t}})
 pulse()
 }
 }
 migrate(s);$('titleScene').hidden=true;$('world').hidden=$('hud').hidden=false
 map.start();blocking=false;close();changed()
 if(link)group()
 else if(s.alarm)alarm()
 else {roomResume();say('欢迎回来，'+s.nick+'！')}
}
function alarm(){
 let late=s.alarm==='late',l=lesson(s)
 show('alarm','秋日 '+s.day+' · 周'+weekday(s.day)+'　'+fmt(s.time),'clock',
 '<h3>'+(late?'猛地坐起来，闹钟已经响了三轮。':'叮铃铃！上铺传来翻身的声音。')+'</h3><p>'+
 (l?fmt(l.start)+' '+l.name+'，在'+B[l.id].name+'。'+B[s.home].name+'出发，步行约 '+Math.ceil(lengthTo(s,l.id)/32)+' 分钟。':'今天是周末。被子很软，银杏叶正落满操场。')+'</p>'+
 (late?stack(btn('wake','抓起书包出发','bike','gold')):row(btn('rise','努力起床','sun','gold'),btn('snooze','睡到 7:50','bed')))+
 note('今天'+weather(s.day)+' · 明天'+weather(s.day+1)+'　'+(s.bonds[0]>=2?'小满今天负责叫你起床。':late?'踩准教九的楼梯节奏，最快 2 分钟登楼。':s.tired?'昨晚睡太晚，容易赖床。':'出门前可先在宿舍摸猫、换装。')),'dorm',{},true)
}
function wake(){
 s.alarm=false;blocking=false;close();changed()
 if(s.x!==B[s.home].X||s.y!==B[s.home].Y){s.x=B[s.home].X;s.y=B[s.home].Y}
 dorm()
}
function commute(){let l=lesson(s);if(!l)return schedule();map.go(l.id)}
function focus(){
 let l=lesson(s)
 if(s.alarm)return ['clock','闹钟响了','回到宿舍','alarm']
 if(l&&l.start-s.time<=92)return ['book',l.name,fmt(l.start)+' · '+B[l.id].name,'commute']
 if(!s.meal&&s.time>=570&&s.time<840)return ['food',s.packed?'回寝吃饭':'午饭时间',s.packed?B[s.home].name:'学五食堂 · 带饭','go:'+(s.packed?s.home:'canteen')]
 if(l)return ['book','下一节 · '+l.name,fmt(l.start)+' · '+B[l.id].name,'commute']
 if((!s.watered||s.beds.some(b=>b?.stage===3))&&s.time<1220)return ['flower','照看郁金香','教九东侧 · 花圃','go:garden']
 if(!s.clean&&s.time>=900)return ['bath','去洗澡','22:00 后排长队','go:bath']
 return ['bed','回宿舍休息',B[s.home].name+' · 结束一天','go:'+s.home]
}
function refresh(force=false){
 if(!s)return
 let pal=map.buddy(),b=near(s),n=snap?.players.length||0,key=[Math.floor(s.time),s.ride,Math.floor(s.energy),b?.id,pal?.i,n,s.alarm].join()
 if(!force&&key===lastHud)return;lastHud=key
 let [k,h,t,a]=focus()
 fill('profile','<div class="face">'+portrait(s.style)+'</div><div><div class="small">'+icon(s.time>=1110?'moon':climate(s.day))+'秋 '+s.day+' 日 · 周'+weekday(s.day)+'</div><div class="time">'+fmt(s.time)+'</div><div class="meter"><b><i style="width:'+s.energy+'%"></i></b>'+Math.floor(s.energy)+'</div></div>')
 $('profile').dataset.do='schedule'
 fill('mission',icon(k)+'<span>'+h+'<small>'+t+'</small></span>');$('mission').dataset.do=a
 $('nearby').hidden=!b&&!pal
 if(b||pal){$('nearby').dataset.do='interact';$('nearby').textContent=(matchMedia('(pointer:coarse)').matches?'':'E · ')+(pal?'和'+pal.name+'说话':b.name)}
 if(force||!$('dock').innerHTML){
 fill('corner',(link?btn('group',room+' · '+n+'人','group','online'):btn('group','','group','','aria-label="同学"'))+btn('minus','−','','zoom','aria-label="缩小"')+btn('plus','+','','zoom','aria-label="放大"')+btn('menu','☰','','','aria-label="菜单"'))
 fill('dock',btn('atlas','地图','map')+btn('schedule','课表','book')+btn('ride',rideName[s.ride],s.ride,'active')+btn('bag','背包','bag')+btn('camera','相机','camera')+btn('journal','手账','album')+btn('phone','手机','phone')+btn('wait','时间','clock')+btn('go:'+s.home,'回寝','bed'))
 }
 $('moveHelp').textContent=s.day===1&&s.time<475?'WASD 移动 · 空格切换出行 · Shift 借风 · E 互动':''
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
 if(photoDest&&photoDest===b.id){photoDest=null;map.trail.toggle(true);return}
 photoDest=null
 const l=lesson(s)
 if(l&&l.id===hub)return rollCall()
 if(hub==='shop')return store()
 if(hub==='plaza'&&s.decor.includes('fair'))return show('fair','京师秋日展','lantern','<p>银杏叶装进信封，灯挂在广场。有人在留言本写下「这张照片里，我刚好赶上了早八」。</p><div class="albumGrid">'+s.photos.map(a=>'<div class="photo"><img src="'+esc(a.img)+'">'+esc(a.name)+'</div>').join('')+'</div>'+stack(btn('close','去看看夜色','moon')))
 if(hub===s.home)return dorm()
 if(b.type==='canteen')return canteen()
 if(hub==='bath')return bath()
 if(hub==='garden')return garden()
 const stories={lib:'窗边有一排空座。书里掉下来一片压得平平的银杏叶。',main:'红旗的影子扫过台阶。三个穿学位服的学姐把相机递给了你。',court:'屋檐下的猫把尾巴绕在爪子上，像一枚逗号。',gym:'球鞋在木地板上发出一声轻响，有人朝你挥了挥拍子。',plaza:'喷泉边捡到一张明信片，背面写着「夜里去立身路看灯」。',bio:'一只喜鹊绕着池子跳了三圈，似乎在找它藏起来的东西。',south:'学院南路上，车铃响成一片。',shop:'货架边贴着手写告示，三片银杏叶可换一张隐身符。',t9:'电梯门缓缓合上。今天还没轮到你在这儿上课。'}
 let text=stories[hub]||(b.type==='dorm'?'窗台上晾着一排彩色球鞋，门口的同学在等外卖。':'风从楼前吹过，在背包带上留下一片秋色。')
 const fresh=!s.album.includes(hub)
 show('spot',b.name,'map','<p>'+text+'</p>'+note(fresh?'第一次来，留下纪念可以得到一片银杏叶。':'这里的秋天已经收藏在背包里。')+stack(fresh?btn('stamp','收下纪念 · 5 分钟','leaf','gold'):'',btn('rest','坐一会儿 · 20 分钟','sun'),btn('bag','打开背包','bag')))
}
function finishMeal(t){
 let gain=s.packedPower??32;s.packedPower=null;s.packed=false;s.meal=true;advance(t,gain);audio.win()
 show('meal','吃饱了','food','<p>热乎乎的饭菜，恢复了 '+gain+' 点体力。现在是 '+fmt(s.time)+'。</p>'+stack(btn('schedule','看看课表','book'),btn('go:garden','去花圃','flower','gold'),btn('close','继续休息')))
}
function review(){
 let n=scoreDay(s),miss=courseList(s).filter(l=>!l.status||l.status==='请假').length
 show('review','秋日 '+s.day+' · 睡前小记','moon',
 '<p>签到 '+s.signed.filter(v=>v&&v!=='请假').length+' 节'+(miss?'，有 '+miss+' 节没有签到':'')+'。'+(s.meal?'吃过饭了。':'忘了吃饭。')+(s.clean?'头发还有洗发水的香味。':'')+'</p>'+
 note('今天收获 '+n+' 颗星。'+(s.time>=1380?'熬夜了，明早容易睡过头。':'早点睡，明早更容易起床。')+(plot()?.watered?'郁金香明早会长大。':''))+
 row(btn('dorm','再待一会儿'),btn('sleep','睡到明早','moon','gold')),'dorm',{night:true})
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
 if($('phoneBody'))phoneArea()
}
async function transmit(action){
 let n=link,idx=++seq,old=snap?.players.length||0
 if(!n||!s)return false
 try{
 const inner=indoor.active?{name:indoor.name,zone:hub,...indoor.player}:null
 let msg=await n.send({room,indoor:inner,uid:who,nick:s.nick,style:s.style,x:Math.round(s.x),y:Math.round(s.y),dir:s.dir,ride:s.ride,day:s.day,time:Math.floor(s.time),place:near(s)?.name||'校园路上',action})
 if(n!==link)return false
 if(msg.you&&idx>applied){

 applied=idx;snap=msg;connected=true;lobbyToast=''
 let ev=snap.events.at(-1)
 if(ev&&ev.id>lastEvent){if(lastEvent&&dialog!=='group'&&!ev.text.startsWith(s.nick))say(ev.text);lastEvent=ev.id}
 let own=plot();if(own?.watered)s.watered=true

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
 case 'style':style=+v;previewLook();document.querySelectorAll('.avatars button').forEach((b,i)=>b.classList.toggle('selected',i===style%6));return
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
 if(a==='snooze'||s.bonds[0]<2&&Math.random()<(s.tired?.55:.15)){s.alarm='late';s.time=470;changed();return alarm()}return wake()
 case 'wake':return wake()
 case 'commute':return commute()
 case 'ride':s.ride=rides[(rides.indexOf(s.ride)+1)%3];if(!s.energy){s.ride='walk';changed();return say('体力见底，吃饭或坐一会儿再赶路吧。')}changed();return say('切换为'+rideName[s.ride])

 case 'go':return map.go(v)
 case 'interact':if(map.buddy())return talk(map.buddy().i);if(near(s))return arrive(near(s));return say('走近建筑正门，或直接点击建筑')
 case 'stamp':if(!s.album.includes(hub)){s.album.push(hub);s.leaves++;advance(5);audio.win();say('已收藏，银杏叶 +1')}return close()
 case 'rest':advance(20,12);return close()
 case 'bag':return bag()
 case 'trade':if(s.leaves>=3){s.leaves-=3;s.charm++;changed();audio.win();bag()}return
 case 'dash':return map.trail.dash()
 case 'camera':goOutside();return map.trail.toggle(true)
 case 'camoff':return map.trail.toggle(false)
 case 'shutter':return map.trail.shoot()
 case 'journal':return journal(v)
 case 'frame':{let a=subjects.find(a=>a[0]===v);photoDest=a[2];return map.go(a[2])}
 case 'find':{goOutside();map.approach(+v);return}
 case 'give':if(exchange(s,+v)){changed();audio.win();talk(+v);say('送花成功，校园币 +9。')}return
 case 'buy':return purchase(v)
 case 'snack':if(s.snacks>0){s.snacks--;advance(3,20);say('甜甜的红豆面包，体力 +20');return bag()}return
 case 'dress':return dress()
 case 'wear':s.style=style;changed();close();return say('换好啦！')
 case 'early':case 'lunch':advance((a==='early'?630:705)-s.time);return canteen()

 case 'unpack':return finishMeal(15)

 case 'friend':s.packedPower=null;s.packed=true;advance(20);say('小满把饭放在了你的书桌上');return map.go(s.home)
 case 'openbath':case 'latebath':advance((a==='openbath'?900:1320)-s.time);return bath()

 case 'dorm':return dorm()
 case 'scroll':s.fun=true;advance(30,7);dorm();return say(['刷到室友发的猫图，发现自己也在背景里。','课群 99+，原来是大家在接龙「收到」。','有人给银杏树织了一条围巾。'][rnd(3)])
 case 'game':return minigame()
 case 'review':return review()
 case 'sleep':if(dialog==='review')return sleep();return

 case 'group':return group()
 case 'phone':return phone()
 case 'say':await action('say',{text:v});return
 case 'request':case 'cancel':if(await action(a,{target:v}))phone();return
 case 'claim':if(await action(a,{target:v})){s.packedPower=null;s.packed=true;changed();say('饭已送到宿舍！');map.go(s.home)}return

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
 if(e.defaultPrevented)return
 if(indoor.active&&!dialog)return
 if(map.trail.camera){
   if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)map.trail.shoot()}
   if(['Escape','KeyC'].includes(e.code))map.trail.toggle(false)
   return
 }
 if(e.key==='Escape'){if(dialog)close();else if(s)menu();return}
 if(!s||dialog||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let a={KeyC:'camera',KeyJ:'journal',ShiftLeft:'dash',ShiftRight:'dash',KeyM:'atlas',KeyE:'interact',Space:'ride',KeyB:'bag',KeyP:'phone',KeyT:'wait'}[e.code]
 if(a){e.preventDefault();doIt(a)}
})
$('veil').onclick=e=>{if(e.target===$('veil'))close()}
window.addEventListener('pagehide',save)
lettering($('logotype'));title()
if(/^[A-Z0-9]{6}$/i.test(new URLSearchParams(location.search).get('room')||''))signup(true)
setTimeout(map.ready,500)
