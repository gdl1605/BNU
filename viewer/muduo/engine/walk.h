static void walkingStart(bool fresh){
 using namespace Field;
 if(roam){spawn(freeView);return;}
 int station=(place==0&&state.route)?12:place;
 if(fresh||state.station!=place||!(state.lookY>=-1.53f&&state.lookY<=1.53f&&state.lookX>=-7&&state.lookX<=7)
 ||floorCm(state.posX,state.posZ)==-32768)spawn(station);
 else{
  cam.eye={state.posX,ground(state.posX,state.posZ)+1.67f,state.posZ};
  cam.yaw=state.lookX;cam.pitch=state.lookY;cam.slope=.59f;cam.axes();sceneTag=station;lastFrame=0;
 }
}
static void topbar3D(){
 using namespace Field;
 gradient(0,0,W,127,deep,217,0);
 rect(39,34,3,41,gold);
 if(roam){
  text(56,56,"校园漫游",2,light);
  text(56,80,"海淀校园      /      风过木铎   v2",0,cream);
  text(1240,53,"数字 1 – 6   六处调查点       7   主楼       8   学堂       9   图书馆       0   广场",0,light,2);
 }else{
  text(57,56,st_name[place],2,light);
  text(57,81,state.route?"B  /  夏满":"A  /  沈乔",0,gold);
  text(168,81,number(state.step+1,2),0,light);text(193,81,"/  06",0,light);
  text(1239,53,"Tab   案卷      V   校景      T   光照      Esc   暂停",0,light,2);
 }
 const S dirs[]={"北","东北","东","东南","南","西南","西","西北"};
 int sector=int(floorf(cam.yaw*1.27323954f+.5f))&7;
 text(640,47,dirs[sector],0,cream,1,2);
 for(int i=-5;i<=5;i++)if(i)rect(640+i*13+(i>0?21:-21),38,1,i%3==0?10:5,cream,170);
}
static bool visibleAt(int x,int y,V3 spot){
 if(x<1||x>=W-1||y<1||y>=H-1)return false;
 float z=1;
 R::BindFramebuffer(R::FBO,R::fbo[2]);
 R::ReadPixels(x,H-1-y,1,1,R::DEPTH,0x1406,&z);
 R::BindFramebuffer(R::FBO,R::fbo[3]);
 float viewZ=.0800183f/(1.0002285f-z);
 return viewZ+.85f>=dot(spot-Field::cam.eye,Field::cam.f);
}
static void camera(){
 using namespace Field;
 if(roam&&take(keyhit('G'))){change(Title);return;}
 if(roam)for(int i=0;i<=9;i++)if(take(keyhit('0'+i))){
  const int index[]={13,0,1,2,3,4,5,6,10,11};
  freeView=index[i];spawn(freeView);
 }
 if(take(keyhit('T')))daylight=daylight>.8f?.08f:daylight<.15f?.49f:1.f;
 if(take(keyhit('C')))clean=!clean;
 if(take(keyhit('H')))labels=!labels;
 if(take(keyhit('R')))walkingStart(true);
 move();
 int seen=state.seen[place];
 bool all=(seen&3)==3;
 int todo=roam?-1:next(place,seen,state.route);
 V3 nav=todo>=0?waypoint(place,todo):cam.eye;
 if(todo>=0&&(held['Q']||keyhit('Q')))aim(nav);
#ifdef __wasm32__
 composite3D=true;
 paint(cam,daylight,live);
 for(int j=0;j<W*H;j++)px[j]=0;
#else
 paint(cam,daylight,live);
 for(int j=0;j<W*H;j++)px[j]=live[j];
#endif
 if(!clean)topbar3D();
 if(roam){
  if(clean)return;
  gradient(0,600,W,120,deep,0,231);
  text(39,683,"WASD   行走      Shift   快走      鼠标   转向      Z   放大      T   光照      C   隐藏界面      R   复位",0,light);
  text(1240,683,"G   回标题       Esc   暂停",0,cream,2);
  return;
 }
 if(all&&take(keyhit('F'))){change(Puzzle);return;}
 bool show=held[32]||labels;
 int closest=-1,score=99999999;
 bool accessible=false;
 for(int k=0;k<3;k++){
  auto &a=clues3[place][k];
  int x,y;
  float dist=distance(cam.eye,a.p);
  bool got=seen&(1<<k);
  if(!sameSide(place,k)||dist>45||!cam.project(a.p,x,y)||x<10||x>W-10||y<12||y>H-12)continue;
  int dd=(x-640)*(x-640)+(y-360)*(y-360);
  bool focus=dd<9400;
  bool near=dist<a.range;
  if(focus&&dd<score&&(!near||!(keyhit(1)||keyhit(13)||keyhit('E'))||visibleAt(x,y,a.p))){closest=k;score=dd;accessible=near;}
  if(clean||(!focus&&!show&&got))continue;
  U col=got?sea:k==2?0x88e8de:gold;
  if(focus||show||todo==k){
   int cy=y<120?y+34:y-37;
   if(place==4&&k==0&&dist>9)cy=y+32;
   int w=measure(0,clues[place][k].name)+66;
   int cx=bound(x,w/2+9,W-9-w/2);
   if(dd<1300&&cy<y)cy=y-59;
   rect(cx-w/2,cy-16,w,31,deep,226);
   text(cx-w/2+10,cy+5,clues[place][k].name,0,col);
   text(cx+w/2-21,cy+5,number(int(dist+.5f)),0,light,2);text(cx+w/2-19,cy+5,"m",0,light);
  }
  if(dd>35){
   diamond(x,y,10,deep,228);diamond(x,y,8,col);if(!near||got)diamond(x,y,5,navy);
  }
 }
 if(closest>=0&&accessible&&take(keyhit(1)||keyhit('E')||keyhit(13))){
  spot=closest;state.seen[place]|=1<<spot;change(Inspect);return;
 }
 if(clean)return;
 ring(640,360,5,deep,230);ring(640,360,4,light);diamond(640,360,accessible?3:1,accessible?gold:deep);
 if(closest>=0&&(!all||accessible)){
  const auto&a=clues3[place][closest];
  float d=distance(cam.eye,a.p);
  S label=accessible?((seen&(1<<closest))?"E   再看一次":"E   核对证物"):"再靠近一些";
  rect(562,411,156,36,deep,218);text(640,435,label,0,accessible?gold:light,1);
  if(!accessible&&take(keyhit('E')||keyhit(1)))flash("走近一点，再核对细节。");
 }else if(take(keyhit('E')||keyhit(1)))flash(todo>=0?"按 Q 转向目标，靠近后瞄准标记。":"按 F 开始推理。");
 gradient(0,567,W,153,deep,0,241);
 for(int i=0;i<3;i++){
  int x=46+i*27;diamond(x,635,9,i==2?sea:gold);if(!(seen&(1<<i)))diamond(x,635,6,navy);
 }
 bool turn=todo>=0&&place==0&&todo!=2&&!sameSide(0,todo);
 text(127,642,all?"关键证物已齐":turn?"绕过围栏，从另一侧读题字":instruction[place][todo],1,light);
 if(all){
  rect(1027,611,208,47,gold);text(1131,642,"F    开始推理",1,navy,1);
 }else{
  V3 delta=nav-cam.eye;
  float side=dot(delta,cam.r),fwd=delta.x*cam.r.z-delta.z*cam.r.x;
  S dir=(fabsf(side)<.28f*fwd)?"前方":fwd<-.8f*fabsf(side)?(side<0?"左后方":"右后方"):side<0?"左侧":"右侧";
  text(1149,641,dir,1,gold,2);text(1211,641,number(int(.5f+distance(nav,cam.eye))),1,light,2);text(1218,641,"m",0,light);
 }
 text(39,689,"WASD   走动      Shift   快走      鼠标   转向      E   查看      Q   对准目标      空格   标记      Z   放大",0,light);
 text(1239,689,"R   返回起点      C   隐藏界面",0,cream,2);
}
static void closeUp(){
 using namespace Field;
 const auto&p=clues3[place][spot];
 Camera detail;
 V3 from=cam.eye;
 if(place==0&&spot<2)from={spot?-55.4f:-33.4f,2.22f,-11.6f};
 if(place==0&&spot==2)from={-34,1.43f,-1.18f};
 if(place==1&&spot==1)from={-227,1.45f,-210.68f};
 if(place==4&&spot==0)from={-4,1.84f,-307.34f};
 if(place==4&&spot==2)from={4,1.42f,-307.25f};
 if(place==5&&spot==1)from={115,1.25f,-128.38f};
 if(place==5&&spot==2)from={109,1.27f,-128.17f};
 if(place==1&&spot==0)from={-230,1.67f,-209.5f};
 if(place==2&&spot==0)from={-110.63f,1.42f,-266.4f};
 if(place==2&&spot==1)from={-108.4f,1.61f,-266.1f};
 if(place==2&&spot==2)from={-113.75f,1.62f,-265.8f};
 if(place==4&&spot==1)from={-.86f,1.7f,-306.5f};
 if(place==5&&spot==0)from={112,1.15f,-127.48f};
 if(place==3&&spot<2)from={p.p.x,1.65f,-40.4f};
 detail.look(from,p.p,p.focus);
 paint(detail,daylight,live);
 rect(0,0,W,H,navy);
 for(int j=0;j<H;j++)for(int i=550;i<W;i++)px[j*W+i]=live[j*W+i-275];
 gradient(550,0,80,H,navy,249,0,false);
}
