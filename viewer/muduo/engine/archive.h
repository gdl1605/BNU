// Narrative availability and physical possession are separate. The archive
// shares the existing 48-byte save. Bits 6..29 are the individual entries.
#include "propMotion.h"
static bool filed(int id){
 if(!available(id))return false;
 if(id%4==3)return (p.used&(1<<(id/4)))!=0;
 return (p.used&(1<<(id+6)))!=0;
}
static int heldArtifact(){
 int s=p.station;
 if(page==Prologue)return 0;
 if(page==Arrive&&!s)return p.beat==1&&photoBack()?1:0;
 if(page==Arrive&&p.beat==1){const int ids[]={1,6,8,14,16,20};return ids[s];}
 if(page==Examine){const int ids[]={2,4,9,12,17,21};return ids[s];}
 if(page==Deduction){const int ids[]={1,5,10,13,18,22};return ids[s];}
 return -1;
}
static int acquisitionCandidate(){
 if(page==Prologue)return -1;
 // Flipping for a second look changes only the visible face. Both catalogue
 // entries come from a single physical print acquired on the same beat.
 if(page==Arrive&&!p.station)return p.beat==1?1:-1;
 if(page==Examine&&p.beat!=beats(Examine)-1)return -1;
 return heldArtifact();
}
static void syncFiled(){
 p.used|=archiveMark;
 for(int id=0;id<24;id++){
  if(id%4==3||!available(id))continue;
  if(id/4<p.station||(page==Bench&&id!=18)||
     (page==Bench&&id==18&&sel)||
     ((page==Deduction||page==Decision||page==Epilogue||page==Credit)&&id!=heldArtifact())||
     page==Decision||page==Epilogue||page==Credit)
   p.used|=1<<(id+6);
 }
}
static void acquire(int id){
 if(id<0||id>=24)return;
 p.used|=archiveMark|(1<<(id+6));
 if(id==1)p.used|=1<<6;
 filingID=id;filedAt=now;
 if(displayID==id&&artifactW>0){
  fileX=artifactX;fileY=artifactY;fileW=artifactW;fileH=artifactH;
 }else{fileX=560;fileY=170;fileW=255;fileH=160;}
 using namespace PrintMotion;
 saved=id<=2?holding(id):Pose{fileX+fileW*.5f,fileY+fileH*.5f,float(fileW),0,0,0};
 savedFace=id<=1?(cosf(saved.turn)<0?1:0):id;
}
static void showArtifact(){
 int id=heldArtifact();
 if(id<0||!available(id)||(p.station&&page!=Prologue&&pinnedItem>=0&&filed(id)))return;
 if(filingID==id&&now-filedAt<PrintMotion::storeMs)return;
 if(!p.station&&id<=2){
  using namespace PrintMotion;
  Pose q=holding(id);
  Grip grip=pinch(plane(q),q);
  // Preserve the visible face through the edge-on frame. The reverse
  // cannot be opened through the reader until its line has been reached.
  id=id==2?2:(cosf(q.turn)<0?1:0);
  displayID=id;artifactX=int(q.x)-pw/2;artifactY=int(q.y)-ph/2;
  artifactW=pw;artifactH=ph;
  fingers(grip,false);
  bool hot=paint(id,q,grip);
  fingers(grip,true);
  if(page==Prologue&&p.beat==2)return;
  if(label(333,461,133,"查看原件",0,hot)||take(keyhit(1)&&hot))inspectCard(id);
  return;
 }
 // Bound volumes, folded letters and stacked pages at the other stops use
 // their original exhibit silhouette and thickness.
 int x=224,y=149+int((1-smooth(started,250))*10),w=448,h=280;
 displayID=id;artifactX=x;artifactY=y;artifactW=w;artifactH=h;
 objectExhibit(id,x,y,w,h);
 handPlate(p.role,x-224,y+h-65,257,235);
 if(hover(x,y,w,h))edge(x-2,y-2,w+4,h+4,paper);
 int tx=x+4,ty=y+h+28;
 rect(tx-3,ty-20,measure(14,"查看原件")+16,28,deep,222);
 text(tx+5,ty,"查看原件",14,cream);
 if(hit(x,y,w,h+30))inspectCard(id);
}
static void filingOverlay(){
 if(filingID<0)return;
 U elapsed=now-filedAt;
 if(elapsed>=PrintMotion::storeMs||page==Journal||page==Menu||page==Guide||page==Restart){
  filingID=-1;return;
 }
 // The current frame already contains the held print at the point of pickup.
 if(elapsed)PrintMotion::putAway(int(elapsed));
}
