// North-up case map, with geographic footprints from campus v2.
// Pins identify investigation zones. Dashed segments record order, not walking directions.
#include "plan.h"
static void mapLink(PlanPoint p,PlanPoint q,int d,U color,int width){
 int dx=q.x-p.x,dy=q.y-p.y,n=high(diff(dx),diff(dy));if(!n)return;
 for(int i=0;i<=n;i++){
  if(d&&i%(d+4)>=d)continue;
  int x=p.x+dx*i/n,y=p.y+dy*i/n;
  rect(x-width/2,y-width/2,width,width,color);
 }
}
static void drawPlan(){
 constexpr U paper=0xdddac8,asphalt=0xb5b9ac,wall=0x879993,outline=0x72867f,label=0x405c57;
 rect(48,100,748,510,paper);
 for(int i=56;i<790;i+=32)rect(i,101,1,508,outline,26);
 for(int i=110;i<607;i+=32)rect(49,i,746,1,outline,26);
 for(auto b:blocksNW){
  int x=b.x,y=b.y,w=b.w,h=b.h;
  if(b.kind==0){
   rect(x,y,w,h,0xc1d1b5);
   edge(x,y,w,h,0xa4b79f);
   for(int j=y+6;j<y+h-4;j+=9)for(int i=x+6+(j%3)*2;i<x+w-3;i+=9)rect(i,j,2,2,0x98b19a,137);
   continue;
  }
  if(b.kind==1){rect(x,y,w,h,asphalt);continue;}
  rect(x,y,w,h,b.kind==2?0xc0c3b6:0xa6b5ac);edge(x,y,w,h,b.kind==2?0x9ca99f:wall);
  if(w>=12&&h>=10){
   rect(x+2,y+1,w-4,1,0xe2e0cf);
   rect(x+1,y+h-3,w-2,2,outline,157);
   if(w>=36&&h>=24)edge(x+4,y+4,w-8,h-9,0x96a79c);
  }
 }
 // The court and plaza are open spaces within the corresponding layout bounds.
 rect(181,338,94,87,paper);edge(181,338,94,87,wall);edge(194,350,68,62,0xc4c8b8);
 for(int j=0;j<4;j++)for(int i=0;i<4;i++)diamond(396+i*19,351+j*22,4,0x99b194);
 rect(479,438,124,154,0xd0cdbb);
 for(int i=487;i<604;i+=12)rect(i,439,1,152,0xe2e0d0);
 for(int j=446;j<587;j+=12)rect(480,j,122,1,0xe2e0d0);
 for(int r=13;r<40;r+=9)ring(541,505,r,0x95aaa4);
 text(541,407,"主 楼",0,label,1);
 text(539,333,"后主楼",0,label,1);
 text(217,387,"四合院",0,label,1);
 text(541,464,"京师广场",0,label,1);
 text(414,333,"教八",0,label,1);
 text(666,333,"教四",0,label,1);
 text(670,455,"教二",0,label,1);
 text(409,461,"教十",0,label,1);
 text(211,144,"科技楼",0,label,1);
 text(408,548,"英东楼",0,label,1);
 text(540,128,"乐 育 路",0,label,1);
 text(390,258,"教七",0,label);
 text(120,291,"晨 曦 路",0,label,1);
 text(759,251,"新",0,label,1);text(759,276,"街",0,label,1);text(759,301,"口",0,label,1);
 text(759,326,"外",0,label,1);text(759,351,"大",0,label,1);text(759,376,"街",0,label,1);
 for(int j=0;j<3;j++)text(270,223+j*23,j==0?"京":j==1?"师":"学",0,label,1);
 text(270,286,"堂",0,label,1);
 // Compass.
 ring(88,154,25,label);text(88,122,"北",0,navy,1);
 for(int j=0;j<15;j++){rect(88-j/2,138+j,1+j,1,navy);rect(88-j/2,168-j,1+j,1,outline);}
 edge(48,100,748,510,0xe3dbc6);
}
static void mapview(){
 rect(0,0,W,H,navy);drawPlan();
 int target=route(state.step+1);
 constexpr int slots[]={5,1,4,2,0,3};
 constexpr int left[]={432,128,348,583,547,614};
 constexpr int top[]={549,246,164,520,162,398};
 constexpr int width[]={114,116,112,119,121,111};
 text(49,65,"海淀校园",3);text(206,63,"调查路线",1,sea);
 text(793,62,state.route?"B 面   /   夏满的足迹":"A 面   /   沈乔的足迹",0,gold,2);
 int hot=-1;
 for(int i=0;i<6;i++){
  PlanPoint p=pointsNW[i];
  if(hover(left[i],top[i],width[i],42)||hover(p.x-19,p.y-19,39,39))hot=i;
 }
 for(int j=0;j<state.step;j++){
  PlanPoint p=pointsNW[route(j)],q=pointsNW[route(j+1)];
  mapLink(p,q,7,0x994826,3);
 }
 for(int j=0;j<6;j++){
  int i=slots[j],x=left[i],y=top[i],w=width[i];
  auto p=pointsNW[i];bool focus=hot==i||(help&&target==i),seen=state.seen[i]!=0;
  U fill=focus?gold:i==place?0x903f26:seen?0x24665c:0x142c36;
  U ink=focus?navy:cream;
  mapLink(p,{bound(p.x,x+6,x+w-6),bound(p.y,y+5,y+36)},0,navy,2);
  if(i==place||focus)ring(p.x,p.y,13+diff(int(now/90%8)-4),focus?navy:0xa24127);
  diamond(p.x,p.y,10,navy);diamond(p.x,p.y,8,focus?gold:i==place?0xf9ac61:seen?sea:cream);diamond(p.x,p.y,3,navy);
  rect(x+2,y+3,w,42,navy,49);rect(x,y,w,42,fill);edge(x,y,w,42,navy);
  text(x+16,y+27,number(j+1),0,focus?navy:gold,1);
  rect(x+31,y+9,1,24,ink,90);text(x+(w+32)/2,y+28,st_short[i],1,ink,1);
  if(take(keyhit('1'+j)||(pressed[1]&&hot==i))){
   if(i==target){state.step++;change(Explore);return;}
   flash(seen?"这个地点已调查过。":"再看一遍路谜，或按 H 查看地标提示。");
  }
 }
 text(48,643,"点选地标或按 1–6 抵达下一站。红色虚线表示调查顺序。",0,cream);
 text(48,680,"《风过木铎》v2 布局示意   /   调查点为估位，仅供推理",0,fog);
 int preview=hot>=0?hot:help?target:place;
 text(836,64,"下一站在哪里？",3);
 text(1223,63,number(state.step+2,2),1,gold,2);
 rect(836,103,28,2,gold);
 text(878,110,"路 谜",0,gold);
 para(836,158,386,st_riddle[target],2,light,34);
 image(preview,836,281,387,215);
 gradient(836,394,387,102,deep,0,247);
 text(852,439,preview==place?"当前位置":state.seen[preview]?"已调查":help&&preview==target?"带路提示":"候选地点",0,gold);
 text(852,474,st_name[preview],1,light);
 if(button(836,535,185,52,help?"收起提示   H":"带路提示   H",'H'))help=!help;
 if(button(1038,535,185,52,"校景相册"))openAlbum();
 if(button(836,633,387,51,"回到上站",0))change(place==4?Interview:Solved);
}
