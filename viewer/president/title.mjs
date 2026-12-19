import {schoolName,schoolEnglish,motto} from './university.mjs'
import {icon,crest} from './art.mjs'
import {prefs} from './options.mjs'
import {titleMusic} from './title-music.mjs'

export function titleScreen(){
 const root=document.createElement('section')
 root.id='title-screen';root.setAttribute('aria-label','游戏主菜单')
 const music=titleMusic()
 const item=(action,caption,ic,cl='')=>'<button data-action="'+action+'" class="'+cl+'">'+icon(ic,22)+'<span>'+caption+'</span>'+icon('chev',16)+'</button>'
 root.innerHTML='<div class="title-mast">'+crest+'<div>'+schoolName+'<small>'+schoolEnglish+'</small></div></div>'+
 '<button class="title-sound" data-action="sound"></button>'+
 '<div class="title-center"><h1>京师校长</h1><div class="motto">'+motto+'</div>'+
 '<nav aria-label="选择游戏">'+item('resume','继续游戏','next')+item('newGame','开始新游戏','school')+
 item('loadGames','读取存档','save')+item('rewind','回溯模式','history')+
 '<div class="title-links">'+item('settings','游戏设置','gear')+item('about','关于游戏','book')+'</div></nav></div>'+
 '<div class="title-place">'+icon('leaf',15)+'海淀校园　·　京师广场</div>'+
 '<div class="title-fiction">非官方创作 · 校名、人物与排名均为虚构</div>'
 document.getElementById('game').append(root)
 let enabled=false,listening=false,low=false,reset
 function volume(){
   const scale=prefs.volume/100*(low?.21:1)
   music.volume(prefs.music*scale*(root.hidden?.44:1),prefs.ambience*scale)
 }
 function duck(ms=2100){
   clearTimeout(reset);low=ms>0;volume()
   if(ms)reset=setTimeout(()=>{low=false;volume()},ms)
 }
 const get=id=>root.querySelector('[data-action="'+id+'"]')
 function sync(){
   volume()
   const play=enabled&&!document.hidden&&!document.getElementById('founding')
   if(play&&listening)music.start()
   else music.stop()
 }
 function unlock(){listening=true;sync()}
 document.addEventListener('pointerdown',unlock,{once:true,capture:true})
 document.addEventListener('keydown',unlock,{once:true,capture:true})
 document.addEventListener('visibilitychange',sync)
 function audio(sound,level){
   enabled=sound
   volume()
   get('sound').innerHTML=icon(sound?'sound':'mute',18)+'<span>'+(sound?'声音已开':'开启声音')+'</span>'
   get('sound').setAttribute('aria-pressed',String(sound))
   sync()
 }
 function show({hasGame,info,rewind,sound,volume,archived=false}){
   root.hidden=false
   document.body.classList.add('on-title')
   const resume=get('resume'),newGame=get('newGame')
   resume.disabled=!hasGame
   resume.querySelector('span').innerHTML=(archived?'旧档回顾':'继续游戏')+(hasGame?'<small>'+info+'</small>':'')
   resume.title=hasGame?info:'还没有存档'
   resume.classList.toggle('primary',hasGame&&!archived)
   newGame.classList.toggle('primary',!hasGame||archived)
   const past=get('rewind')
   past.disabled=!rewind
   past.querySelector('span').innerHTML='回溯模式<small>'+(rewind?'1902 — 1919':'第 6 学期结束后解锁')+'</small>'
   audio(sound,volume)
 }
 function hide(){
   root.hidden=true;document.body.classList.remove('on-title');sync()
 }
 return {show,hide,audio,sync,volume,duck}
}
