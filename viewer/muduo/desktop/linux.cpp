// Linux x86-64 desktop port of Nightwalk. No SDL development headers needed.
// g++ -std=c++17 -O2 game.cpp linux.cpp -l:libSDL2-2.0.so.0 -ldl -o Nightwalk
#include "headless.cpp"
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <climits>
#include <unistd.h>

using Byte = unsigned char;
using U32 = uint32_t;
constexpr int W = 1280, H = 720;
static_assert(sizeof(unsigned)==4 && sizeof(void*)==8);

// Minimal public SDL 2.x ABI. Do not link this translation unit against SDL 3.
struct Window;
struct Renderer;
struct Texture;
struct RWops;
struct Rect { int x,y,w,h; };
struct AudioSpec {
    int freq;
    uint16_t format;
    Byte channels,silence;
    uint16_t samples,pad;
    U32 size;
    void (*callback)(void*,Byte*,int);
    void *userdata;
};
union Event {
    U32 type;
    struct { U32 type,time,win; Byte event; } window;
    struct { U32 type,time,win; Byte state,repeat,pad[2]; int scancode,sym; } key;
    struct { U32 type,time,win,which; Byte button,state,clicks,pad; int x,y; } mouse;
    struct { U32 type,time,win,which,state; int x,y,xrel,yrel; } motion;
    uint64_t padding[7];
};
static_assert(sizeof(Event)==56 && sizeof(AudioSpec)==32);
extern "C" {
int SDL_Init(U32);
int SDL_InitSubSystem(U32);
void SDL_Quit();
const char *SDL_GetError();
const char *SDL_GetCurrentVideoDriver();
int SDL_ShowSimpleMessageBox(U32,const char*,const char*,Window*);
const Byte *SDL_GetKeyboardState(int*);
int SDL_GetKeyFromScancode(int);
char *SDL_GetBasePath();
char *SDL_GetPrefPath(const char*,const char*);
void SDL_free(void*);
int SDL_GetDisplayUsableBounds(int, Rect*);
Window *SDL_CreateWindow(const char*,int,int,int,int,U32);
void SDL_DestroyWindow(Window*);
U32 SDL_GetWindowFlags(Window*);
void SDL_SetWindowMinimumSize(Window*,int,int);
int SDL_SetWindowFullscreen(Window*,U32);
void SDL_GetWindowSize(Window*,int*,int*);
Renderer *SDL_CreateRenderer(Window*,int,U32);
void SDL_DestroyRenderer(Renderer*);
int SDL_GetRendererOutputSize(Renderer*,int*,int*);
int SDL_SetHint(const char*,const char*);
Texture *SDL_CreateTexture(Renderer*,U32,int,int,int);
void SDL_DestroyTexture(Texture*);
int SDL_UpdateTexture(Texture*,const Rect*,const void*,int);
int SDL_SetTextureBlendMode(Texture*,int);
int SDL_RenderClear(Renderer*);
int SDL_RenderCopy(Renderer*,Texture*,const Rect*,const Rect*);
void SDL_RenderPresent(Renderer*);
int SDL_PollEvent(Event*);
U32 SDL_GetMouseState(int*,int*);
int SDL_SetRelativeMouseMode(int);
void SDL_SetWindowGrab(Window*,int);
void SDL_WarpMouseInWindow(Window*,int,int);
int SDL_ShowCursor(int);
U32 SDL_GetTicks();
void SDL_Delay(U32);
U32 SDL_OpenAudioDevice(const char*,int,const AudioSpec*,AudioSpec*,int);
void SDL_CloseAudioDevice(U32);
void SDL_LockAudioDevice(U32);
void SDL_UnlockAudioDevice(U32);
void SDL_PauseAudioDevice(U32,int);
RWops *SDL_RWFromConstMem(const void*,int);
AudioSpec *SDL_LoadWAV_RW(RWops*,int,AudioSpec*,Byte**,U32*);
void SDL_FreeWAV(Byte*);
void game_init();
void game_frame(unsigned*,unsigned,int,int,Byte*,Byte*);
}

static bool running = true;
static int exitCode;
static Window *inputWindow;
static void showError(const char *msg){
    std::fprintf(stderr,"木铎疑声 3D: %s\n",msg);
    const char *driver=SDL_GetCurrentVideoDriver();
    if(driver&&std::strcmp(driver,"dummy")&&std::strcmp(driver,"offscreen"))
        SDL_ShowSimpleMessageBox(0x10,"木铎疑声 · 新馆门口见  |  3D",msg,inputWindow);
}
static char dataPath[PATH_MAX], savePath[PATH_MAX], newPath[PATH_MAX], oldSeatPath[PATH_MAX], oldCasePath[PATH_MAX];
static bool readExact(const char *name,void *dst,int n) {
    if(!name[0] || !dst || n<=0) return false;
    FILE *fp = std::fopen(name,"rb");
    if(!fp) return false;
    bool ok = std::fread(dst,1,n,fp)==size_t(n) && std::fgetc(fp)==EOF && !std::ferror(fp);
    std::fclose(fp);
    return ok;
}
extern "C" int host_assets(void *dst,int bytes) {
    if(readExact(dataPath,dst,bytes)) return 1;
    showError("游戏资源 assets.nw 缺失或版本不匹配。请先完整解压游戏，并将 Nightwalk 与 assets.nw 放在同一文件夹内再启动。");
    running=false;
    exitCode=1;
    return 0;
}
extern "C" int host_load(void *dst,int bytes) { return readExact(bytes==76?savePath:newPath,dst,bytes)||readExact(bytes==76?oldCasePath:oldSeatPath,dst,bytes); }
extern "C" int host_save(const void *src,int n) {
    const char *path=n==76?savePath:newPath;
    if(!path[0] || !src || n<=0) return 0;
    char tmp[PATH_MAX];
    if(std::snprintf(tmp,sizeof tmp,"%s.XXXXXX",path)>=int(sizeof tmp)) return 0;
    int fd = mkstemp(tmp);
    if(fd<0) return 0;
    FILE *fp = fdopen(fd,"wb");
    if(!fp){ close(fd); unlink(tmp); return 0; }
    bool ok = std::fwrite(src,1,n,fp)==size_t(n);
    ok = std::fclose(fp)==0 && ok;
    if(ok && std::rename(tmp,path)==0) return 1;
    unlink(tmp);
    return 0;
}
extern "C" void host_quit() { running=false; }

static U32 device, length, offset;
static Byte *samples;
static void loopAudio(void*,Byte *dst,int n) {
    if(!samples || !length) { std::memset(dst,0,n); return; }
    while(n>0) {
        U32 step = U32(n)<length-offset ? U32(n) : length-offset;
        std::memcpy(dst,samples+offset,step);
        dst+=step;
        n-=int(step);
        offset=(offset+step)%length;
    }
}
extern "C" void host_sound(const void *wav) {
    if(!device) return;
    Byte *decoded=nullptr;
    U32 count=0;
    if(wav) {
        U32 len;
        std::memcpy(&len,static_cast<const Byte*>(wav)+4,4);
        if(len>INT_MAX-8 || len<36) return;
        AudioSpec format{};
        auto *rw=SDL_RWFromConstMem(wav,int(len+8));
        if(!rw || !SDL_LoadWAV_RW(rw,1,&format,&decoded,&count)) return;
        if(format.format!=0x8010 || format.channels!=2 || format.freq!=22050 || !count) {
            SDL_FreeWAV(decoded);
            return;
        }
    }
    SDL_LockAudioDevice(device);
    Byte *prev=samples;
    samples=decoded;
    length=count;
    offset=0;
    SDL_UnlockAudioDevice(device);
    if(prev) SDL_FreeWAV(prev);
}

// SDL relative motion must be released before focus changes or the window closes.
static bool focused=true, minimized=false, requested=false, locked=false, relative=false;
static int mDX,mDY;
static void refreshCapture(){
    bool desired=requested&&focused&&!minimized&&inputWindow;
    if(desired==locked)return;
    mDX=mDY=0;
    locked=desired;
    if(desired){
        relative=SDL_SetRelativeMouseMode(1)==0;
        SDL_SetWindowGrab(inputWindow,1);
        if(!relative){
            int w,h;
            SDL_GetWindowSize(inputWindow,&w,&h);
            SDL_ShowCursor(0);
            SDL_WarpMouseInWindow(inputWindow,w/2,h/2);
        }
    }else{
        if(relative)SDL_SetRelativeMouseMode(0);
        else SDL_ShowCursor(1);
        SDL_SetWindowGrab(inputWindow,0);
        relative=false;
    }
}
extern "C" void host_capture(int enable){
    requested=enable!=0;
    refreshCapture();
}
extern "C" int host_dx(){return mDX;}
extern "C" int host_dy(){return mDY;}
extern "C" void host_gl_error(const char* reason){
    if(!running)return;
    host_capture(0);
    running=false;
    exitCode=1;
    char msg[2440]{};
    std::snprintf(msg,sizeof(msg),"三维场景初始化失败。请检查显卡驱动、EGL 和 OpenGL 3.3 支持。\n\n%s",reason?reason:"");
    showError(msg);
}

static int winKey(int sym,int sc) {
    if(sym>='a' && sym<='z') return sym-'a'+'A';
    if(sym>='0' && sym<='9') return sym;
    if(sc>=58 && sc<=69) return 112+sc-58; // F1..F12
    if(sc>=89 && sc<=97) return '1'+sc-89;
    switch(sc) {
        case 40: case 88:return 13;
        case 41:return 27; case 42:return 8; case 43:return 9;
        case 44:return 32; case 45:return 189; case 46:return 187;
        case 47:return 219; case 48:return 221; case 49:return 220;
        case 51:return 186; case 52:return 222; case 53:return 192;
        case 54:return 188; case 55:return 190; case 56:return 191;
        case 73:return 45; case 74:return 36; case 75:return 33;
        case 76:return 46; case 77:return 35; case 78:return 34;
        case 79:return 39; case 80:return 37; case 81:return 40; case 82:return 38;
        case 86:return 189; case 87:return 187; case 98:return '0';
        case 224:case 228:return 17;
        case 225:case 229:return 16;
        case 226:case 230:return 18;
        default:return 0;
    }
}
static Rect fit(int w,int h) {
    int width=w,height=w*H/W;
    if(height>h) { height=h; width=h*W/H; }
    return {(w-width)/2,(h-height)/2,width,height};
}
static void locate(char *dst,char *dir,const char *file) {
    if(!dir) return;
    if(std::snprintf(dst,PATH_MAX,"%s%s",dir,file)>=PATH_MAX) dst[0]=0;
    SDL_free(dir);
}

int main() {
    if(SDL_Init(0x20)) { std::fprintf(stderr,"Video: %s\n",SDL_GetError()); return 1; }
    locate(dataPath,SDL_GetBasePath(),"assets.nw");
    locate(oldSeatPath,SDL_GetPrefPath("Nightwalk","3Dv2"),"seat.dat");
    locate(newPath,SDL_GetPrefPath("Nightwalk","3Dv4-Trial"),"seat.dat");
    locate(oldCasePath,SDL_GetPrefPath("Nightwalk","3Dv1"),"save.dat");
    locate(savePath,SDL_GetPrefPath("Nightwalk","3Dv4-Trial"),"case1.dat");
    Rect desk{};
    int w=W,h=H;
    if(!SDL_GetDisplayUsableBounds(0,&desk) && (w>desk.w || h+60>desk.h)) {
        Rect smaller=fit(desk.w*9/10,desk.h*9/10);
        w=smaller.w;h=smaller.h;
    }
    const int center=0x2fff0000;
    Window *win=SDL_CreateWindow("木铎疑声 · 第十三个座位  |  3D Demo v4 Trial",center,center,w,h,0x24);
    if(win) SDL_SetWindowMinimumSize(win,640,360);
    SDL_SetHint("SDL_RENDER_SCALE_QUALITY","linear");
    // Keep SDL presentation on the CPU, or its renderer could replace the
    // current EGL context while we are still issuing detector/scene draws.
    Renderer *r=win?SDL_CreateRenderer(win,-1,1):nullptr;
    Texture *tex=r?SDL_CreateTexture(r,0x16362004,1,W,H):nullptr; // SDL_PIXELFORMAT_ARGB8888
    if(!tex) { showError(SDL_GetError()); SDL_Quit(); return 1; }
    SDL_SetTextureBlendMode(tex,0);
    if(!SDL_InitSubSystem(0x10)) {
        AudioSpec want{};
        want.freq=22050; want.format=0x8010; want.channels=2;
        want.samples=512; want.callback=loopAudio;
        device=SDL_OpenAudioDevice(nullptr,0,&want,nullptr,0);
        if(device) SDL_PauseAudioDevice(device,0);
    }
    static unsigned pixels[W*H];
    Byte down[256]{};
    inputWindow=win;
    game_init();
    U32 prev=SDL_GetTicks(),elapsedGame=0;
    bool suspended=false, reacquire=false;
    while(running) {
        const U32 tick=SDL_GetTicks();
        U32 delta=tick-prev;
        prev=tick;
        mDX=mDY=0;
        Byte press[256]{};
        int x,y;
        SDL_GetMouseState(&x,&y);
        bool clicked=false;
        Event e{};
        while(SDL_PollEvent(&e)) {
            if(e.type==0x100 || (e.type==0x200 && e.window.event==14)) running=false;
            if(e.type==0x200){
                if(e.window.event==7)minimized=true;
                if(e.window.event==8||e.window.event==9){minimized=false;reacquire=true;}
                if(e.window.event==12){focused=true;reacquire=true;}
                if(e.window.event==13)focused=false;
                refreshCapture();
            }
            if(!focused||minimized) {
                std::memset(down,0,sizeof down);
                std::memset(press,0,sizeof press);
                continue;
            }
            if(e.type==0x400 && locked&&relative){
                mDX+=e.motion.xrel; mDY+=e.motion.yrel;
            }
            if(e.type==0x300 || e.type==0x301) {
                int k=winKey(e.key.sym,e.key.scancode);
                if(!k || e.key.repeat) continue;
                if(e.type==0x300) {
                    if(k==122) {
                        bool restore=requested;
                        host_capture(0);
                        SDL_SetWindowFullscreen(win,(SDL_GetWindowFlags(win)&1)?0:0x1001);
                        host_capture(restore);
                        continue;
                    }
                    if(!down[k]) press[k]=1;
                    down[k]=1;
                } else down[k]=0;
            }
            if(e.type==0x401 || e.type==0x402) {
                int k=e.mouse.button==1?1:e.mouse.button==3?2:e.mouse.button==2?4:0;
                if(!k) continue;
                if(e.type==0x401) {
                    x=e.mouse.x; y=e.mouse.y; clicked=true;
                    down[k]=press[k]=1;
                } else down[k]=0;
            }
        }
        if(!running) break;
        if(!focused||minimized){
            if(!suspended&&device)SDL_PauseAudioDevice(device,1);
            suspended=true;
            SDL_Delay(32);
            continue;
        }
        if(suspended){
            if(device)SDL_PauseAudioDevice(device,0);
            delta=0;suspended=false;
        }
        if(reacquire) {
            int count=0;
            const Byte* state=SDL_GetKeyboardState(&count);
            // Resume only movement keys, and use the same keyboard layout
            // mapping as regular SDL key events to avoid a stuck key.
            for(int sc=0;state && sc<count;sc++) if(state[sc]){
                int key=winKey(SDL_GetKeyFromScancode(sc),sc);
                if(key=='W'||key=='A'||key=='S'||key=='D'||key==16||key==17||
                   (key>=37&&key<=40))down[key]=1;
            }
            reacquire=false;
        }
        elapsedGame+=delta<250?delta:250;
        if(!clicked||locked) SDL_GetMouseState(&x,&y);
        SDL_GetWindowSize(win,&w,&h);
        Rect area=fit(w,h);
        if(locked){
            if(!relative){
                mDX=x-w/2;mDY=y-h/2;
                SDL_WarpMouseInWindow(win,w/2,h/2);
            }
            x=W/2;y=H/2;
        } else if(x<area.x || y<area.y || x>=area.x+area.w || y>=area.y+area.h) {
            x=y=-1;
        } else {
            x=(x-area.x)*W/area.w;
            y=(y-area.y)*H/area.h;
        }
        Byte frameKeys[256];
        std::memcpy(frameKeys,down,sizeof down);
        constexpr Byte movement[]={'W','A','S','D',16,17,37,38,39,40};
        for(Byte k:movement)frameKeys[k]|=press[k];
        game_frame(pixels,elapsedGame,x,y,frameKeys,press);
        if(!running)break;
        SDL_GetRendererOutputSize(r,&w,&h);
        area=fit(w,h);
        SDL_UpdateTexture(tex,nullptr,pixels,W*4);
        SDL_RenderClear(r);
        SDL_RenderCopy(r,tex,nullptr,&area);
        SDL_RenderPresent(r);
        U32 elapsed=SDL_GetTicks()-tick;
        if(elapsed<16) SDL_Delay(16-elapsed);
    }
    host_capture(0);
    inputWindow=nullptr;
    nwEgl::release();
    if(device) SDL_CloseAudioDevice(device);
    if(samples) SDL_FreeWAV(samples);
    SDL_DestroyTexture(tex);
    SDL_DestroyRenderer(r);
    SDL_DestroyWindow(win);
    SDL_Quit();
    return exitCode;
}
