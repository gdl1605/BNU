(() => {
 'use strict';
 const scenes={
  "chapters": [
    {
      "title": "初雪出逃",
      "lines": [
        "雪人出生时\n秋天已经走了",
        "长椅底下\n还剩了一点"
      ]
    },
    {
      "title": "校园奇遇",
      "lines": [
        "我问橘猫\n秋天是什么颜色？",
        "它转过身\n把尾巴给我看"
      ]
    },
    {
      "title": "雪夜游园",
      "lines": [
        "天黑得真早",
        "还好\n我们都会发一点光"
      ]
    },
    {
      "title": "雪地奇想",
      "lines": [
        "听说春天一到\n雪人就要回家",
        "可该往哪边走呢？"
      ]
    },
    {
      "title": "星夜来信",
      "lines": [
        "我想写一封信\n给明年冬天的我",
        "写到住址那一行\n我停下了笔"
      ]
    }
  ],
  "levels": [
    {
      "moment": "原来秋天这么轻",
      "leaf": "我把三片叶子交给蓝帽子。它把叶子别在帽檐上，又往长椅那头挪了挪。"
    },
    {
      "moment": "身后多了一串脚印",
      "leaf": "体育老师在点名。我们挤在跑道边上听了半天，好想也答一声「到」。"
    },
    {
      "moment": "雪地有了一点暖色",
      "leaf": "教九楼前的第一张合影。快门响时，三个雪人正偷偷看着彼此笑。"
    },
    {
      "moment": "我一动不动，它便靠近了",
      "leaf": "学一门口，橘猫贴着我的肚子打了个盹。我忍住没去捡叶子，怕吵醒它。"
    },
    {
      "moment": "书页里也有秋天",
      "leaf": "我把银杏叶夹回书里，露出一点叶柄。下一位借书的同学，翻到这页就能捡到秋天。"
    },
    {
      "moment": "长椅那头，听见了吗？",
      "leaf": "最后一声钟响，大家都往家跑。蓝耳罩逆着人群跑来：「走呀，等你呢！」"
    },
    {
      "moment": "线那头，有谁拉了我一下？",
      "leaf": "我问风筝，在那么高的地方，能看见去年的秋天吗？它使劲点头，差点把我也带上了天。"
    },
    {
      "moment": "这次站着不动最容易",
      "leaf": "摄影师让我们再靠近一点。照片洗出来，三条围巾打了个结，谁也舍不得解开。"
    },
    {
      "moment": "一盏灯等到了另一盏",
      "leaf": "灯门底下，我们约好了：明年第一场雪，还在长椅旁见。谁先到，就给大家留个位子。"
    },
    {
      "moment": "嘘……雪球还在滚",
      "leaf": "九个球瓶都倒下了。最后一颗雪球滚到看台底下，我追过去，给它捏了个鼻子。"
    },
    {
      "moment": "原来脚印也会画画",
      "leaf": "这张邮票比信封大得多。大家又绕着银杏叶走了一圈，签名就留在雪地上了。"
    },
    {
      "moment": "我停下，它也停下",
      "leaf": "我往南走，它往北走。我问它哪边是回家的路。我们不约而同地指向对方。"
    },
    {
      "moment": "星星居然是凉的",
      "leaf": "六颗星星连起来，正好是一张长椅。我把靠树的位子指给蓝帽子。"
    },
    {
      "moment": "三秒前的我，替我盖了章",
      "leaf": "住址写好了。北京师范大学，银杏路，长椅靠树的那一头。"
    },
    {
      "moment": "一停下来，就听见了脚步声",
      "leaf": "满树金黄的时候，蓝帽子问我：「秋天好看吗？」我还没想好怎么答，它已经往旁边挪了挪。"
    }
  ],
  "ending": [
    "来年\n那封信比第一场雪早到一天",
    "下雪那天\n长椅旁多了一串脚印",
    "雪人不在家",
    "它去接你了"
  ]
};

 // A short environmental shot rather than a page. Empty time between captions
 // lets actions in the scene answer the words. Times in seconds on the story clock.
 const timing=[
   {length:9.2, beats:[[1.10,4.10],[4.75,8.24]]},
   {length:9.1, beats:[[1.05,4.10],[4.75,8.14]]},
   {length:9.0, beats:[[1.12,3.65],[4.40,8.06]]},
   {length:9.3, beats:[[.95,4.12],[4.80,8.34]]},
   {length:9.4, beats:[[1.10,4.38],[4.90,8.45]]},
   {length:16.5, beats:[[1.10,4.35],[5.00,8.48],[9.24,12.14],[13.24,15.68]]}
 ];
 const titles=['落在帽檐上','一半留给你','檐下的灯','谁在另一边','把秋天还给树','新雪又来'];
 // A small unscored discovery in each chapter, available on any replay.
 const hidden=[
  {
    "at": 0,
    "hint": "在银杏路的长椅旁，安静地停一会儿。",
    "text": "椅背上刻着两个小人。一个戴围巾，一个戴帽子。刻痕里也落了一点雪。"
  },
  {
    "at": 3,
    "hint": "学一门口，等橘猫跟上，再停一会儿。",
    "text": "它把尾巴绕在我的树枝上。原来猫也自带围巾。"
  },
  {
    "at": 8,
    "hint": "新春灯会，点亮一对灯笼后留步。",
    "text": "长椅那头有人朝我挥手。我也挥了挥，雪地里便多了两只摇晃的小影子。"
  },
  {
    "at": 11,
    "hint": "在镜湖，和倒影站稳后，再等一会儿。",
    "text": "我闭上眼，再睁开。它还在那里，等我先走。"
  },
  {
    "at": 14,
    "hint": "银杏路尽头，等刚醒来的伙伴走到身边。",
    "text": "等我的时候，蓝帽子总往旁边挪一挪。这条长椅，原来坐得下半个冬天。"
  }
];
 const $=id=>document.getElementById(id);
 function make({saved,persist,icon,resetInput,chapterTitle,levels,motion}){
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   const volume=(v,d)=>Number.isFinite(v)?clamp(v,0,1):d;
   const prior=saved.winter||{};
   // Show the new art on a player's next visit once; keep scores, notes and settings.
   const data=saved.winter={edition:5,music:volume(prior.music,.76),effects:volume(prior.effects,.78),
     captions:prior.captions!==false,automatic:prior.automatic!==false,
     seen:prior.edition===5?(prior.seen|0)&63:0,notes:(prior.notes|0)&31};
   const book=$('interlude'),skipBtn=$('storySkip'),poem=$('storyPoem'),art=$('storyArt'),ctx=art.getContext('2d');
   let reel=null;
   const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
   function sync(){Foley.configure({music:data.music,effects:data.effects})}
   sync();
   // Migrate legacy narration preference on first load, even without a new score.
   if(prior.edition!==5)persist();
   function skip(){
     if(!reel)return;
     const old=reel;reel=null;
     book.hidden=true;$('game').inert=false;poem.textContent='';resetInput();
     data.seen|=1<<old.ch;persist();
     if(old.review)Foley.theme(0);
     else if(old.ch===5)Foley.theme(4,true);
     if(old.focus?.isConnected)old.focus.focus({preventScroll:true});
     if(old.done)old.done();
   }
   skipBtn.onclick=skip;
   function show(ch,review=false,done=null){
     if(reel)return;
     resetInput();
     const lines=ch===5?scenes.ending:scenes.chapters[ch].lines,clock=timing[ch];
     const a=reel={ch,review,done,time:0,focus:document.activeElement,lines,clock,beat:-2};
     book.dataset.ch=ch;
     book.setAttribute('aria-label',ch===5?'长椅那一头 · 尾声':scenes.chapters[ch].title+' · 章序');
     $('game').inert=true;
     book.hidden=false;book.style.opacity=motion?'0':'1';
     poem.textContent='';poem.style.opacity=0;
     skipBtn.textContent=review?'回手记':ch===5?'收好回信':'跳过';
     skipBtn.focus({preventScroll:true});
     Foley.start();Foley.hush(false);Foley.theme(ch,review||ch===5);
     paint(0);
   }
   function paint(dt){
     const a=reel;if(!a||document.hidden)return;
     a.time+=dt;
     const u=a.time,end=a.clock.length;
     if(!a.painted||motion){WinterPlates.draw(ctx,a.ch,u,!motion);a.painted=true}
     // The landscape dissolves directly over the underlying game scene.
     // There is exactly one caption, never a stack of fading text.
     const beat=a.clock.beats.findIndex(([from,to])=>u>=from&&u<to);
     if(beat!==a.beat){a.beat=beat;poem.dataset.beat=String(beat);poem.textContent=beat>=0?a.lines[beat]:''}
     if(beat>=0){
       const [from,to]=a.clock.beats[beat];
       const alpha=motion?Math.min(smooth((u-from)/.68),smooth((to-u)/.55)):1;
       poem.style.opacity=alpha;
     }else poem.style.opacity=0;
     book.style.opacity=motion?Math.min(smooth(u/.84),smooth((end-u)/.78)):1;
     if(u>=end)skip();
   }
   function key(e){
     if(!reel)return false;
     if(e.code==='Tab'){e.preventDefault();skipBtn.focus();return true}
     if(['Enter','Space','Escape'].includes(e.code)){
       e.preventDefault();if(!e.repeat)skip();
     } else if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
       e.preventDefault();if(!e.repeat&&!reel.review&&reel.ch!==5){skip();return false}
     }
     return true;
   }
   const ink=$('littleStory');
   function clear(){
      ink.hidden=true;ink.textContent='';Foley.hush(false)
   }
   function discovered(n){return !!(data.notes&(1<<n))}
   function onStep(g,i,dt,moving,danger){
     Foley.hush(danger);
     if(!g.winter)g.winter={told:false,still:0,secret:0};
     const m=g.winter,n=Math.floor(i/3);
     const total=g.items.reduce((v,o)=>v+(o.done?1:0),0);
     const atEvent=i===4?g.book!=null:i===9?g.extra.shots>0:i===10?total>=9:i===14?g.items.some(o=>o.awake&&o.walk):total>0;
     if(!m.told&&atEvent){m.told=true;m.pending=scenes.levels[i].moment}
     if(i===hidden[n].at&&!discovered(n)){
       const ok=i===0?g.obstacles.some(o=>o.kind==='bench'&&Math.hypot(o.x-g.p.x,o.y-g.p.y)<143):
          i===3?g.friends.length>0:i===14?g.items.some(o=>o.awake&&Math.hypot(g.p.x-o.x,g.p.y-o.y)<125):total>0;
       m.still=ok&&!moving?m.still+dt:0;
       if(m.still>=.85){
         data.notes|=1<<n;persist();m.secret=1;
         Foley.play('page')
       }
     }
     if(danger||g.complete||g.caught||!data.captions){
       ink.hidden=true;return
     }
     if(m.left>0){
       m.left-=dt;ink.hidden=false;ink.style.opacity=motion?Math.min(smooth((3.3-m.left)/.55),smooth(m.left/.65)):1;
     }else if(m.pending||m.secret){
       ink.textContent=m.pending||'夹页已收入手记';
       if(m.pending)m.pending='';else m.secret=0;
       ink.hidden=false;ink.style.opacity=motion?0:1;m.left=3.3
     }else ink.hidden=true;
   }
   function reader(ch){
     let html='';
     for(let i=ch*3;i<ch*3+3;i++){
       if(!saved.records[i])continue;
       const note=scenes.levels[i];
       html+='<article><h3>'+levels[i].place+'</h3><p>'+note.leaf+'</p></article>'
     }
     if(!html)html='<p class="blankNote">通关后，雪人会把路上的事记在这里。</p>';
     const h=hidden[ch];
     return '<div class="notePage">'+html+'<aside><b>'+ (discovered(ch)?'长椅上的夹页':'夹页线索')+'</b><p>'+(discovered(ch)?h.text:h.hint)+'</p></aside></div>'
   }
   return {show,paint,skip,key,clear,onStep,reader,data,sync,discovered,titles,
      get active(){return !!reel},shouldShow(ch){return data.automatic&&!(data.seen&(1<<ch))},
      sentence:i=>scenes.levels[i].moment,
      line:i=>scenes.levels[i].leaf};
 }
 window.SnowTales={make};
})();
