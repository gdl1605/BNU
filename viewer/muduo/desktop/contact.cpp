// Photograph the playable meshes themselves. Single channel, four prints.
#include "render.h"
#include <vector>
#include <cstdlib>
static unsigned frame[1280*720];
static std::vector<unsigned char> readFile(const char* path){
 FILE *f=fopen(path,"rb");if(!f)abort();
 fseek(f,0,SEEK_END);std::vector<unsigned char> a(ftell(f));rewind(f);
 if(fread(a.data(),1,a.size(),f)!=a.size())abort();
 fclose(f);return a;
}
int main(){
 auto world=readFile("cache/world.bin"),maps=readFile("cache/textures.bin");
 if(!R::init(world.data(),maps.data())){fprintf(stderr,"%s\n",R::err);return 1;}
 struct Exposure {V3 eye,aim;float lens,light;};
 Exposure exposures[]={
  {{-55.9f,1.83f,-11.6f},{-45.6f,7.7f,-11.6f},.46f,.98f},
  {{-84.7f,2.7f,-267.5f},{-85,3.55f,-270},.365f,.86f},
  {{-64.65f,1.77f,-254},{-71,1.74f,-254},.374f,.80f},
  {{497.6f,1.56f,-192.62f},{500.55f,1.31f,-198.25f},.50f,1.f}
 };
 FILE *f=fopen("cache/contact.raw","wb");if(!f)return 1;
 for(auto &e:exposures){
  Camera c;c.look(e.eye,e.aim,e.lens);R::render(c,frame,e.light);
  if(!R::triangleCount||R::GetError())abort();
  for(int y=0;y<720;y+=2)for(int x=0;x<1280;x+=2){
   unsigned gray=0;
   for(int i:{0,1,1280,1281}){
    unsigned rgb=frame[y*1280+x+i];
    gray+=77*(rgb>>16&255)+150*(rgb>>8&255)+29*(rgb&255);
   }
   putc(gray>>10,f);
  }
 }
 return fclose(f);
}
