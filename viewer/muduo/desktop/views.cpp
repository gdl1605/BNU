#include "render.h"
#include <vector>
#include <cstdlib>
#include <ctime>
static unsigned frame[1280*720];
static std::vector<unsigned char> read(const char*name){
 auto*f=fopen(name,"rb");if(!f)abort();fseek(f,0,2);std::vector<unsigned char> a(ftell(f));rewind(f);
 if(fread(a.data(),1,a.size(),f)!=a.size())abort();fclose(f);return a;
}
int main(int argc,char**argv){
 auto scene=read("cache/world.bin"),maps=read("cache/textures.bin");
 if(!R::init(scene.data(),maps.data())){fprintf(stderr,"GL error: %s\n",R::err);return 1;}
 struct Pair{V3 from,to;float half;};
 Pair views[]={
 {{-42,2.5f,14},{-53,4.8f,-24},.42f},
 {{-32,1.69f,-10},{-44.4f,6.45f,-11.6f},.57f},
 {{-53,1.7f,-12},{-44,6.0f,-11.6f},.62f},
 {{-233,1.7f,-201},{-230,2.8f,-215},.48f},
 {{-111,1.7f,-264.7f},{-111,1.7f,-271},.49f},
 {{156,1.7f,-34},{156,1.4f,-45},.51f},
 {{-10,1.7f,-323},{-1,7,-300},.56f},
 {{112,1.7f,-119},{112,2,-131},.51f},
 {{0,1.7f,-24},{0,14,-108},.47f},
 {{-240,1.7f,-212},{-240,4.4f,-226},.51f},
 {{-14,1.7f,23},{-21,8,-9},.45f},
 {{-52,1.7f,18},{-39,5,-62},.47f}
 };
 for(int i=0;i<int(sizeof views/sizeof *views);i++){
  if(argc>1&&atoi(argv[1])!=i)continue;
  Camera cam;auto r=views[i];cam.look(r.from,r.to,r.half);R::render(cam,frame,argc>2?atof(argv[2]):1);
  char path[90];snprintf(path,sizeof path,"cache/v%02d.ppm",i);
  FILE*f=fopen(path,"wb");fprintf(f,"P6\n1280 720\n255\n");
  for(unsigned c:frame){putc(c>>16&255,f);putc(c>>8&255,f);putc(c&255,f);}fclose(f);
  fprintf(stderr,"view %d tris %d GLerr %x\n",i,R::triangleCount,R::GetError());
 }
}
