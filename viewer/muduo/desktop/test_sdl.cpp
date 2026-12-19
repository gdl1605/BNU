// Drive the desktop client through the real SDL event queue in a fresh profile.
#define main desktop_main
#define game_frame event_test
#include "linux.cpp"
#undef game_frame
#undef main
#include <filesystem>

extern "C" int SDL_PushEvent(Event*);
extern "C" void game_frame(unsigned*,unsigned,int,int,Byte*,Byte*);

static constexpr int legacy[19]={0x4E573301,4,1,0,3};
static bool passed;
static int tick;
static void require(bool ok,const char* message){
    if(!ok){
        std::fprintf(stderr,"SDL test frame %d: %s\n",tick,message);
        std::exit(1);
    }
}
static void tap(int scancode,int sym){
    Event key{};
    key.type=0x300;key.key.state=1;key.key.scancode=scancode;key.key.sym=sym;
    require(SDL_PushEvent(&key)==1,"keydown");
    key.type=0x301;key.key.state=0;
    require(SDL_PushEvent(&key)==1,"keyup");
}

extern "C" void event_test(unsigned* screen,unsigned,int x,int y,Byte* held,Byte* pressed){
    static bool inspected=false;
    // Each line has time to finish revealing. Leave one draw between taps
    // for transitions and the first depth buffer at the investigation site.
    game_frame(screen,3000u*++tick,x,y,held,pressed);
    require(tick<52,"timed out before the first deduction");
    if(tick==1){
        std::filesystem::path base=std::getenv("XDG_DATA_HOME");
        require(savePath==base/"Nightwalk/3Dv1/save.dat" &&
                newPath==base/"Nightwalk/3Dv5/seat.dat","isolated save paths");
        require(host_save(legacy,sizeof legacy),"seed legacy progress");
    }
    if(tick==1){tap(31,'2');return;}
    if(tick%2)return;
    if(tick==2){tap(40,'\r');return;} // title -> role selection
    if(tick==4){tap(30,'1');return;}  // school historian
    int record[12]{};
    static_assert(sizeof record==48 && sizeof legacy==76);
    require(host_load(record,sizeof record),"read the current case from disk");
    require(record[0]==0x53454132 && record[1]==0 && record[2]==0,
            "unexpected case, role or station");
    if(!inspected){
        if(!requested){
            require(record[3]==2 || record[3]==3,"expected prologue or arrival");
            require((record[10]&192)==0,"photograph filed before confirmation");
            if(record[3]==2 && record[4]==2 && !(record[11]&4096)){
                tap(31,'2'); // Find the chair. The next Enter continues.
            }else tap(40,'\r');
            return;
        }
        require(record[3]==4 && (record[10]&192)==192,"both sides filed on arrival");
        require(locked,"walk did not capture the mouse");
        tap(8,'e'); // the starting camera faces the first clue
        inspected=true;
        return;
    }
    require(record[8]==1,"unexpected clue mask");
    require(!requested && !locked,"dialogue did not release mouse capture");
    if(record[3]==5){ // Examine
        require(record[4]>=0 && record[4]<3,"invalid dialogue beat");
        tap(40,'\r');
        return;
    }
    require(record[3]==6,"expected the first deduction bench");
    require((record[10]&448)==448,"missing photograph or bell evidence");
    int old[19]{};
    require(host_load(old,sizeof old) && !std::memcmp(old,legacy,sizeof old),
            "the new case overwrote legacy progress");
    passed=true;
    host_quit();
}

int main(){
    static char profile[]="/tmp/muduo-sdl-XXXXXX";
    require(mkdtemp(profile)!=nullptr,"create temporary profile");
    std::atexit([]{std::error_code ec;std::filesystem::remove_all(profile,ec);});
    require(setenv("XDG_DATA_HOME",profile,1)==0 &&
            setenv("SDL_VIDEODRIVER","dummy",1)==0 &&
            setenv("SDL_AUDIODRIVER","dummy",1)==0,"configure SDL");
    int status=desktop_main();
    require(status==0 && passed,"client closed before completing the test");
    std::puts("PASS SDL role selection, chair, two-sided photo, bell inspection and isolated saves");
    return 0;
}
