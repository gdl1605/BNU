// Re-rendered studies from 《风过木铎》v2. See 校园资料.txt.
static int photoIndex=-1;

static void photo(int index,int x,int y,int w,int h){
 const B*src=raw+plates[index];
 for(int row=0;row<h;row++){
  const B*r=src+(row*576/h)*1024*3;
  U*d=px+(y+row)*W+x;
  for(int i=0;i<w;i++){
   const B*t=r+(i*1024/w)*3;d[i]=(U(t[2])<<16)|(U(t[1])<<8)|t[0];
  }
 }
}
static void openAlbum(){
 int focus[]={10,1,-1,-1,3,-1};
 photoIndex=mode==Explore?focus[place]:-1;

 layer(Album);
}
static void album(){
 rect(0,0,W,H,navy);
 if(photoIndex<0){
  text(53,58,"海淀校景底片",3);text(302,55,"《风过木铎》    /    12 个三维机位",0,gold);
  for(int i=0;i<12;i++){
   int x=52+297*(i%4),y=101+175*(i/4);
   photo(i,x,y,283,159);gradient(x,y+84,283,75,deep,0,236);
   text(x+16,y+138,number(i+1,2),0,gold);text(x+55,y+138,plateName[i],1,cream);
   if(hover(x,y,283,159))edge(x,y,283,159,gold);
   if(hit(x,y,283,159)){photoIndex=i;return;}
  }
  text(54,668,"选取画面查看大图。数字重建仅作空间参照，故事中的日期另由物证核对。",0,fog);
 }else{
  int n=photoIndex;
  text(55,55,cameraName[n],2,light);text(548,54,"模型机位",0,sea);
  text(639,54,number(n+1,2),0,gold);text(676,54,lens[n],0,fog);
  photo(n,128,79,1024,576);
  if(button(40,334,62,57,"←",37))photoIndex=(n+11)%12;
  if(button(1177,334,62,57,"→",39))photoIndex=(n+1)%12;
  if(button(851,23,169,41,"全部机位",'G'))photoIndex=-1;
 }
 if(button(1044,23,181,41,"返回调查    V",0))resume();
 text(1223,695,"Xiang-Sanshan   /   风过木铎 v2.0.0   ·   CC BY 4.0",0,fog,2);
}
static void finding(){
 rect(0,0,W,H,navy);
 text(54,68,"第一张底片",3);text(274,65,"出发前   /   校园定位",0,gold);
 text(1220,61,"《风过木铎》    v2    /    模型取景",0,fog,2);
 photo(0,53,121,661,372);
 text(57,544,"这张特写，拍自哪幅全景？",2,cream);
 para(57,587,647,"两封信都夹了铜面局部照。把横圈、铜球和上窄下宽的轮廓对上，确定今晚从哪里开始。",1,light,32);
 int candidates[]={9,10,4};
 for(int i=0;i<3;i++){
  int y=113+177*i;
  photo(candidates[i],774,y,293,165);
  bool over=hover(771,y-2,437,169);
  rect(1067,y,141,165,over?0x234444:0x132834);
  if(over)edge(774,y,434,165,gold);
  text(1136,y+58,number(i+1,2),0,gold,1);
  text(1136,y+103,plateName[candidates[i]],1,light,1);
  if(hit(774,y,434,165,'1'+i)){
   if(i==1){change(Explore);return;}
   flash(i?"园中的石景缺少金属镂空。":"主楼的悬挑屋顶是背景。找一找楼前的铜制立体结构。");
  }
 }
 text(54,686,"取景依据    /    Xiang-Sanshan · 风过木铎 v2.0.0    /    CC BY 4.0",0,fog);
}
static int reportChoices[3]={-1,-1,-1};
static void report(){
 back(11);rect(0,0,W,H,deep,200);
 chapt(68,81,"交付一张准确的展签","展前夜     /     最后校对");
 S rows[]={"地点","时间","用途"};
 S lines[][3]={
  {"同一扇门的两面","不同年份的两座馆","一人在公交车上录制"},
  {"学生先说了八秒","教师晚到了七秒","两人同时开口"},
  {"剪给学生听的点名练习","原样保存的重逢实录","事后由旁人代为答到"}
 };
 for(int r=0;r<3;r++){
  int y=204+109*r;text(73,y+41,rows[r],2,gold);
  for(int i=0;i<3;i++){
   int x=187+343*i;
   if(button(x,y,324,68,lines[r][i],'1'+r*3+i,false,reportChoices[r]==i))reportChoices[r]=i;
  }
 }
 if(button(69,569,187,55,"回看证物",9))layer(Notebook);
 if(button(888,565,312,58,"封存展签    →",13,true)){
  if(reportChoices[0]==1&&reportChoices[1]==2&&reportChoices[2]==0){change(Memory);return;}
  if(reportChoices[0]<0||reportChoices[1]<0||reportChoices[2]<0)flash("每一行都需要选择一项。");
  else if(reportChoices[0]!=1)flash("回看旧图星号与典礼请柬。两个人各自看到的是什么？");
  else if(reportChoices[1]!=2)flash("只比较长嘀与第一句话之间的时间。");
  else flash("剪辑单上的“周一”指向什么场合？");
 }
 text(68,675,"依据案卷补全三行。每一项都要能在证物中找到依据。",0,fog);
}
