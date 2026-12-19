// Narrative availability and physical possession are separate. V4 uses bits 6..29
// of the existing 48-byte save; v2/v3 imports are marked with bit 30.
static bool filed(int id){
 if(!available(id))return false;
 if(id%4==3)return (p.used&(1<<(id/4)))!=0;
 return (p.used&(1<<(id+6)))!=0;
}
static int heldArtifact(){
 int s=p.station;
 if(page==Prologue)return 0;
 if(page==Arrive&&p.beat==1){const int ids[]={1,6,8,14,16,20};return ids[s];}
 if(page==Examine){const int ids[]={2,4,9,12,17,21};return ids[s];}
 if(page==Deduction){const int ids[]={1,5,10,13,18,22};return ids[s];}
 return -1;
}
static int acquisitionCandidate(){
 if(page==Prologue&&p.beat!=beats(Prologue)-1)return -1;
 // All three examination lines concern the same object.
 if(page==Examine&&p.beat!=beats(Examine)-1)return -1;
 // Both deduction lines may still refer to the original, but only the first
 // presents a new material. File it on the first completed line.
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
 filingID=id;filedAt=now;
 if(displayID==id&&artifactW>0){
  fileX=artifactX;fileY=artifactY;fileW=artifactW;fileH=artifactH;
 }else{fileX=560;fileY=170;fileW=255;fileH=160;}
}
static void showArtifact(){
 int id=heldArtifact();
 if(id<0||!available(id)||(page!=Prologue&&pinnedItem>=0&&filed(id)))return;
 // Keep the thing that the line is talking about close enough to examine, held
 // at the corner in first person. Once filed, it may be taken out again.
 int y=page==Prologue?91:149, x=page==Prologue?233:224;
 int w=page==Prologue?548:448,h=page==Prologue?343:280;
 int lift=int((1-smooth(started,250))*10);y+=lift;
 // A newly filed item should leave the hand instead of doubling on the screen.
 if(filingID==id&&now-filedAt<600)return;
 displayID=id;artifactX=x;artifactY=y;artifactW=w;artifactH=h;
 objectExhibit(id,x,y,w,h);
 int hx=x-224,hy=y+h-45;
 handPlate(p.role,hx,hy-20,257,235);
 const bool hot=hover(x,y,w,h);
 if(hot)edge(x-2,y-2,w+4,h+4,paper);
 int tx=x+4,ty=y+h+28;
 rect(tx-3,ty-20,measure(14,"查看原件")+16,28,deep,222);
 text(tx+5,ty,"查看原件",14,cream);
 if(hit(x,y,w,h+30)){inspectCard(id);}
}
static void filingOverlay(){
 if(filingID<0)return;
 U elapsed=now-filedAt;
 if(elapsed>=620){filingID=-1;return;}
 if(page==Journal||page==Menu||page==Guide||page==Restart){filingID=-1;return;}
 float t=clampf(float(elapsed)/470.f,0,1);
 float u=Field::ease(t);
 int x=int(fileX+(1088-fileX)*u),y=int(fileY+(34-fileY)*u-44*sinf(t*3.14159265f));
 int w=high(33,int(fileW+(33-fileW)*u)),h=high(20,int(fileH+(21-fileH)*u));
 if(t<1.f)objectExhibit(filingID,x,y,w,h);
 else{
  int a=bound(256-int(elapsed-470)*256/150,0,256);
  rect(1078,24,83,33,paper,a);
  text(1119,47,"已归档",14,ink,1);
 }
}
