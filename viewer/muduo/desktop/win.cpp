// Minimal Win64 host. Linked against ordinary system DLL import libraries.
// Linux cross-build uses the x86-64 Microsoft ABI and UTF-16 wchar_t.
#include "mixer.h"
using H = void*;
using U = unsigned;
using B = unsigned char;
using W = wchar_t;
using CW = const wchar_t*;
using A = unsigned long long;
using L = long long;
using Size = __SIZE_TYPE__;
static_assert(sizeof(W)==2 && sizeof(H)==8);
struct Rect { int l,t,r,b; };
struct Point { int x,y; };
struct Msg { H hwnd; U message; A w; L l; U time; Point pt; U reserved; };
using Proc = L (*)(H,U,A,L);
struct WinClass { U size,style; Proc proc; int clsExtra,winExtra; H instance,icon,cursor,background; CW menu,name; H smallIcon; };
struct Paint { H dc; int erase; Rect area; int restore,update; B reserved[32]; };
struct Monitor { U size; Rect screen,work; U flags; };
struct Bitmap { U size; int w,h; unsigned short planes,bits; U compression,bytes; int xp,yp; U colors,important; };
struct PixelFormat {
    unsigned short size, version;
    U flags;
    B pixelType, colorBits, redBits, redShift, greenBits, greenShift, blueBits, blueShift;
    B alphaBits, alphaShift, accumBits, accumR, accumG, accumB, accumA, depthBits;
    B stencilBits, auxBuffers, layerType, reserved;
    U layerMask, visibleMask, damageMask;
};
static_assert(sizeof(PixelFormat)==40);
static_assert(sizeof(Msg)==48 && sizeof(WinClass)==80 && sizeof(Paint)==72 && sizeof(Monitor)==40 && sizeof(Bitmap)==40);

extern "C" {
void game_init();
void game_archive();
void game_frame(U*,U,int,int,B*,B*);

// The grouped declarations are also the list used to generate import libraries.
#define SYS(dll,ret,name,args) ret name args;
SYS(kernel32,H,GetModuleHandleW,(CW))
SYS(kernel32,H,GetProcAddress,(H,const char*))
SYS(kernel32,int,MultiByteToWideChar,(U,U,const char*,int,W*,int))
SYS(kernel32,U,GetModuleFileNameW,(H,W*,U))
SYS(kernel32,void,ExitProcess,(U))
SYS(kernel32,H,CreateFileW,(CW,U,U,H,U,U,H))
SYS(kernel32,int,GetFileSizeEx,(H,L*))
SYS(kernel32,int,ReadFile,(H,void*,U,U*,H))
SYS(kernel32,int,WriteFile,(H,const void*,U,U*,H))
SYS(kernel32,int,CloseHandle,(H))
SYS(kernel32,int,MoveFileExW,(CW,CW,U))
SYS(kernel32,int,DeleteFileW,(CW))
SYS(kernel32,void,Sleep,(U))
SYS(kernel32,H,CreateEventW,(H,int,int,CW))
SYS(kernel32,int,SetEvent,(H))
SYS(kernel32,H,CreateThread,(H,Size,U(*)(H),H,U,U*))
SYS(kernel32,U,WaitForSingleObject,(H,U))
SYS(kernel32,void,AcquireSRWLockExclusive,(H*))
SYS(kernel32,void,ReleaseSRWLockExclusive,(H*))
SYS(kernel32,int,QueryPerformanceCounter,(L*))
SYS(kernel32,int,QueryPerformanceFrequency,(L*))
SYS(shell32,int,SHGetFolderPathW,(H,int,H,U,W*))
SYS(user32,int,SetProcessDPIAware,())
SYS(user32,int,SystemParametersInfoW,(U,U,H,U))
SYS(user32,int,AdjustWindowRect,(Rect*,U,int))
SYS(user32,unsigned short,RegisterClassExW,(const WinClass*))
SYS(user32,H,LoadCursorW,(H,CW))
SYS(user32,H,LoadIconW,(H,CW))
SYS(user32,H,CreateWindowExW,(U,CW,CW,U,int,int,int,int,H,H,H,H))
SYS(user32,int,ShowWindow,(H,int))
SYS(user32,int,DestroyWindow,(H))
SYS(user32,H,MonitorFromWindow,(H,U))
SYS(user32,int,GetMonitorInfoW,(H,Monitor*))
SYS(user32,int,GetWindowRect,(H,Rect*))
SYS(user32,int,GetClientRect,(H,Rect*))
SYS(user32,int,IsZoomed,(H))
SYS(user32,int,IsIconic,(H))
SYS(user32,L,SetWindowLongPtrW,(H,int,L))
SYS(user32,int,SetWindowPos,(H,H,int,int,int,int,U))
SYS(user32,int,PeekMessageW,(Msg*,H,U,U,U))
SYS(user32,int,TranslateMessage,(const Msg*))
SYS(user32,L,DispatchMessageW,(const Msg*))
SYS(user32,L,DefWindowProcW,(H,U,A,L))
SYS(user32,H,BeginPaint,(H,Paint*))
SYS(user32,int,EndPaint,(H,const Paint*))
SYS(user32,H,GetDC,(H))
SYS(user32,int,ReleaseDC,(H,H))
SYS(user32,H,SetCapture,(H))
SYS(user32,int,ReleaseCapture,())
SYS(user32,int,GetCursorPos,(Point*))
SYS(user32,int,ClipCursor,(const Rect*))
SYS(user32,int,ClientToScreen,(H,Point*))
SYS(user32,int,SetCursorPos,(int,int))
SYS(user32,int,ShowCursor,(int))
SYS(user32,H,GetForegroundWindow,())
SYS(user32,short,GetAsyncKeyState,(int))
SYS(user32,int,ScreenToClient,(H,Point*))
SYS(user32,int,MessageBoxW,(H,CW,CW,U))
SYS(gdi32,int,ChoosePixelFormat,(H,const PixelFormat*))
SYS(gdi32,int,SetPixelFormat,(H,int,const PixelFormat*))
SYS(gdi32,int,SetStretchBltMode,(H,int))
SYS(gdi32,int,SetBrushOrgEx,(H,int,int,Point*))
SYS(gdi32,int,StretchDIBits,(H,int,int,int,int,int,int,int,int,const void*,const Bitmap*,U,U))
SYS(gdi32,int,PatBlt,(H,int,int,int,int,U))
SYS(winmm,U,waveOutOpen,(H*,U,const void*,A,A,U))
SYS(winmm,U,waveOutPrepareHeader,(H,H,U))
SYS(winmm,U,waveOutUnprepareHeader,(H,H,U))
SYS(winmm,U,waveOutWrite,(H,H,U))
SYS(winmm,U,waveOutPause,(H))
SYS(winmm,U,waveOutRestart,(H))
SYS(winmm,U,waveOutReset,(H))
SYS(winmm,U,waveOutClose,(H))
SYS(winmm,U,timeBeginPeriod,(U))
SYS(winmm,U,timeEndPeriod,(U))
SYS(opengl32,H,wglCreateContext,(H))
SYS(opengl32,int,wglDeleteContext,(H))
SYS(opengl32,int,wglMakeCurrent,(H,H))
SYS(opengl32,H,wglGetProcAddress,(const char*))
SYS(msvcrt,double,sin,(double))
SYS(msvcrt,double,cos,(double))
SYS(msvcrt,double,tan,(double))
SYS(msvcrt,double,atan,(double))
SYS(msvcrt,double,atan2,(double,double))
SYS(msvcrt,double,acos,(double))
SYS(msvcrt,double,asin,(double))
SYS(msvcrt,double,sqrt,(double))
SYS(msvcrt,double,pow,(double,double))
SYS(msvcrt,double,log,(double))
SYS(msvcrt,double,exp,(double))
SYS(msvcrt,double,floor,(double))
SYS(msvcrt,double,ceil,(double))
SYS(msvcrt,double,fmod,(double,double))
SYS(msvcrt,double,fabs,(double))
#undef SYS

// Use Windows' stable double-precision CRT exports on versions where the float
// variants are not exported. Keep the simulation free of static initializers.
#define NW_FLOAT(name) float name##f(float x){return float(name(double(x)));}
NW_FLOAT(sin) NW_FLOAT(cos) NW_FLOAT(tan) NW_FLOAT(atan)
NW_FLOAT(acos) NW_FLOAT(asin) NW_FLOAT(log)
NW_FLOAT(exp) NW_FLOAT(floor) NW_FLOAT(ceil)
#undef NW_FLOAT
float fabsf(float x){return __builtin_fabsf(x);}
float sqrtf(float x){return __builtin_sqrtf(x);}
float atan2f(float y,float x){return float(atan2(y,x));}
float powf(float x,float y){return float(pow(x,y));}
float fmodf(float x,float y){return float(fmod(x,y));}
double round(double x){return x<0?ceil(x-0.5):floor(x+0.5);}
float roundf(float x){return float(round(x));}
float fminf(float a,float b){return a<b?a:b;}
float fmaxf(float a,float b){return a>b?a:b;}
void sincosf(float x,float* s,float* c){*s=sinf(x);*c=cosf(x);}
void sincos(double x,double* s,double* c){*s=sin(x);*c=cos(x);}


// Freestanding C++ needs a handful of builtins for copying structs/arrays.
void* memcpy(void* dst,const void* src,Size n) {
    B* d=(B*)dst; const B* s=(const B*)src;
    __asm__ volatile ("rep movsb" : "+D"(d),"+S"(s),"+c"(n) : : "memory");
    return dst;
}
void* memmove(void* dst,const void* src,Size n) {
    if((A)dst <= (A)src || (A)dst-(A)src>=n) return memcpy(dst,src,n);
    while(n) { --n; ((B*)dst)[n]=((const B*)src)[n]; }
    return dst;
}
void* memset(void* dst,int value,Size n) {
    B* d=(B*)dst;
    __asm__ volatile ("rep stosb" : "+D"(d),"+c"(n) : "a"(value) : "memory");
    return dst;
}
int memcmp(const void* a,const void* b,Size n) {
    for(Size i=0;i<n;++i) { int diff=((const B*)a)[i]-((const B*)b)[i]; if(diff) return diff; }
    return 0;
}
Size strlen(const char* s) { Size n=0; while(s[n]) ++n; return n; }
int strcmp(const char* a,const char* b) { while(*a && *a==*b){++a;++b;} return (B)*a-(B)*b; }
int abs(int i) { return i<0 ? -i : i; }
}

static constexpr int WIDTH=1280, HEIGHT=720;
static constexpr U OVERLAPPED=0xcf0000, POPUP=0x80000000u, VISIBLE=0x10000000;
static constexpr CW TITLE=L"木铎疑声 · 拾铎社  |  3D v6";
static constexpr CW CLASS=L"Nightwalk3Dv1";
static H window;
static U exitCode;
static bool running=true, active=true, fullscreen, maximized, rendered, reacquire;
static Rect restore;
static B keys[256], presses[256];
static constexpr B movement[]={'W','A','S','D',16,17,37,38,39,40};
struct MinMaxInfo { Point reserved,maxSize,maxPosition,minTrack,maxTrack; };
static Point click;
static U pixels[WIDTH*HEIGHT];
static const Bitmap dib={sizeof(Bitmap),WIDTH,-HEIGHT,1,32,0,sizeof(pixels),0,0,0,0};
static W modulePath[32768],savePath[300],tempPath[300],routePath[300],routeTemp[300],newPath[300],newTemp[300],oldSeatPath[300],trialSeatPath[300];

static bool append(W* dst,U capacity,U n,CW name) {
    while(*name && n+1<capacity) dst[n++]=*name++;
    if(*name || n>=capacity) { dst[0]=0; return false; }
    dst[n]=0; return true;
}
static void initPaths() {
    U n=GetModuleFileNameW(nullptr,modulePath,32768);
    if(n && n<32768) {
        while(n && modulePath[n-1]!=L'\\' && modulePath[n-1]!=L'/') --n;
        if(n) append(modulePath,32768,n,L"assets.nw");
        else modulePath[0]=0;
    } else modulePath[0]=0;
    if(SHGetFolderPathW(nullptr,0x1c,nullptr,0,savePath)!=0) {savePath[0]=0;return;}
    n=0; while(savePath[n] && n<260) ++n;
    if(!n || n>=240) {savePath[0]=0;return;}
    memcpy(tempPath,savePath,2*n);
    memcpy(oldSeatPath,savePath,2*n);memcpy(trialSeatPath,savePath,2*n);
    append(oldSeatPath,300,n,L"\\Nightwalk3Dv2.dat");append(trialSeatPath,300,n,L"\\Nightwalk3Dv4Trial.dat");
    memcpy(routePath,savePath,2*n);memcpy(routeTemp,savePath,2*n);
    append(routePath,300,n,L"\\NightwalkMap6.dat");append(routeTemp,300,n,L"\\NightwalkMap6.tmp");
    memcpy(newPath,savePath,2*n);memcpy(newTemp,savePath,2*n);
    append(newPath,300,n,L"\\Nightwalk3Dv5.dat");
    append(newTemp,300,n,L"\\Nightwalk3Dv5.tmp");
    append(savePath,300,n,L"\\Nightwalk3Dv1.dat");
    append(tempPath,300,n,L"\\Nightwalk3Dv1.tmp");
}
static int readExact(CW path,void* dst,int n) {
    if(!*path || !dst || n<=0) return 0;
    H f=CreateFileW(path,0x80000000u,1,nullptr,3,0x80,nullptr);
    if(f==(H)-1) return 0;
    U count=0; L bytes=0;
    bool ok=GetFileSizeEx(f,&bytes) && bytes==n &&
            ReadFile(f,dst,(U)n,&count,nullptr) && count==(U)n;
    CloseHandle(f); return ok;
}
extern "C" int host_assets(void* dst,int n) {
    if(readExact(modulePath,dst,n)) return 1;
    MessageBoxW(window,L"游戏资源 assets.nw 缺失或版本不匹配。请先完整解压游戏，并将 Nightwalk.exe 与 assets.nw 放在同一文件夹内再启动。",TITLE,0x10);
    exitCode=1;
    running=false;
    return 0;
}
extern "C" int host_load(void* dst,int n) { if(n==96)return readExact(routePath,dst,n);
    if(n==76)return readExact(savePath,dst,n);
    return readExact(newPath,dst,n)||readExact(trialSeatPath,dst,n)||readExact(oldSeatPath,dst,n); }
extern "C" int host_save(const void* src,int n) {
    CW path=n==96?routePath:n==76?savePath:newPath, tmp=n==96?routeTemp:n==76?tempPath:newTemp;
    if(!*path || !*tmp || !src || n<=0) return 0;
    H f=CreateFileW(tmp,0x40000000u,0,nullptr,2,0x80,nullptr);
    if(f==(H)-1) return 0;
    U count=0;
    bool ok=WriteFile(f,src,(U)n,&count,nullptr) && count==(U)n;
    if(!CloseHandle(f)) ok=false;
    if(ok && MoveFileExW(tmp,path,9)) return 1;
    DeleteFileW(tmp);
    return 0;
}
extern "C" void host_quit() { running=false; }
// Four 11.6 ms buffers decouple audio from frame time. WAVE_MAPPER
// signals an auto-reset event when data is consumed. Only the worker writes
// to the device, and a zero-initialized SRW lock guards the mixer.
namespace output {
struct Format {
    unsigned short tag,channels;
    U hz,bytes;
    unsigned short block,bits,extra;
} __attribute__((packed));
struct Header {
    short *data;
    U bytes,recorded;
    A user;
    U flags,loops;
    H next;
    A reserved;
};
static_assert(sizeof(Format)==18 && sizeof(Header)==48);
constexpr U count=4,frames=256;
static Header queue[count];
static short pcm[count][frames*2];
static H device,event,thread,lock;
static bool stopping,paused;
static U prepared;
static nwAudio::Mixer mixer{};
static U pump(H){
    U i=0;
    while(WaitForSingleObject(event,~0u)==0){
        AcquireSRWLockExclusive(&lock);
        if(stopping){ReleaseSRWLockExclusive(&lock);break;}
        for(U n=0;n<count && !(queue[i].flags&0x10);++n){ // WHDR_INQUEUE
            mixer.render(pcm[i],frames);
            if(waveOutWrite(device,&queue[i],sizeof(Header)))break;
            i=(i+1)%count;
        }
        ReleaseSRWLockExclusive(&lock);
    }
    return 0;
}
static void close(){
    if(thread){
        AcquireSRWLockExclusive(&lock);
        stopping=true;
        ReleaseSRWLockExclusive(&lock);
        SetEvent(event);
        WaitForSingleObject(thread,~0u);
        CloseHandle(thread);thread=nullptr;
    }
    if(device){
        waveOutReset(device);
        while(prepared)waveOutUnprepareHeader(device,&queue[--prepared],sizeof(Header));
        waveOutClose(device);device=nullptr;
    }
    if(event){CloseHandle(event);event=nullptr;}
}
static void open(){
    const Format fmt={1,2,nwAudio::rate,nwAudio::rate*4,4,16,0};
    event=CreateEventW(nullptr,0,0,nullptr);
    if(!event)return;
    if(waveOutOpen(&device,~0u,&fmt,A(event),0,0x50000)){ // CALLBACK_EVENT
        device=nullptr;close();return;
    }
    for(U i=0;i<count;++i){
        queue[i].data=pcm[i];queue[i].bytes=sizeof(pcm[i]);
        if(waveOutPrepareHeader(device,&queue[i],sizeof(Header))){close();return;}
        ++prepared;
    }
    thread=CreateThread(nullptr,0,pump,nullptr,0,nullptr);
    if(thread)SetEvent(event);else close();
}
static void pause(bool value){
    if(!device || paused==value)return;
    paused=value;
    if(paused)waveOutPause(device);else waveOutRestart(device);
}
}
extern "C" void host_sound(const void* wav) {
    if(!output::device)return;
    AcquireSRWLockExclusive(&output::lock);
    output::mixer.music(wav);
    ReleaseSRWLockExclusive(&output::lock);
}
extern "C" void host_fx(const void* wav,int loop) {
    if(!output::device)return;
    AcquireSRWLockExclusive(&output::lock);
    output::mixer.effect(wav,loop);
    ReleaseSRWLockExclusive(&output::lock);
}

// Dedicated invisible CS_OWNDC window for WGL. The game renders to its own
// FBO and reads it back to the existing CPU layer. The visible window's GDI
// DC is never assigned an OpenGL pixel format.
static H glWindow, glDC, glContext, glDLL;
static bool glReady;
static void shutdownGL(){
    if(glContext){wglMakeCurrent(nullptr,nullptr); wglDeleteContext(glContext);}
    if(glWindow&&glDC)ReleaseDC(glWindow,glDC);
    if(glWindow)DestroyWindow(glWindow);
    glWindow=glDC=glContext=glDLL=nullptr;glReady=false;
}
extern "C" void *host_gl(const char* name){
    if(!name||!glDLL)return nullptr;
    H proc=wglGetProcAddress(name);
    if((A)proc<=3 || (A)proc==~A(0))proc=GetProcAddress(glDLL,name);
    return proc;
}
// The class stores a local callback address. A dllimport thunk itself is
// executable code, not a pointer variable in the import address table.
static L hiddenWindowProc(H window,U msg,A wp,L lp){
    return DefWindowProcW(window,msg,wp,lp);
}
static bool initGL(){
    glDLL=GetModuleHandleW(L"opengl32.dll");
    if(!glDLL)return false;
    H instance=GetModuleHandleW(nullptr);
    WinClass wc{};
    wc.size=sizeof(wc);wc.style=0x20;wc.proc=hiddenWindowProc;wc.instance=instance;
    wc.name=L"Nightwalk3Dv1_GL";
    if(!RegisterClassExW(&wc))return false;
    glWindow=CreateWindowExW(0,wc.name,TITLE,POPUP,0,0,1,1,nullptr,nullptr,instance,nullptr);
    if(!glWindow)return false;
    glDC=GetDC(glWindow);
    if(!glDC)return false;
    PixelFormat pf{};
    pf.size=sizeof(pf);pf.version=1;
    pf.flags=1|4|32; // PFD_DOUBLEBUFFER | PFD_DRAW_TO_WINDOW | PFD_SUPPORT_OPENGL
    pf.colorBits=32;pf.depthBits=24;pf.stencilBits=8;
    int id=ChoosePixelFormat(glDC,&pf);
    if(!id||!SetPixelFormat(glDC,id,&pf))return false;
    glContext=wglCreateContext(glDC);
    if(!glContext||!wglMakeCurrent(glDC,glContext))return false;
    using MakeContext=H (*)(H,H,const int*);
    auto create=(MakeContext)host_gl("wglCreateContextAttribsARB");
    if(create){
        // Prefer the compatibility profile; core also supports the FBO path.
        int opts[]={0x2091,3,0x2092,3,0x9126,2,0};
        H modern=create(glDC,nullptr,opts);
        if(!modern){opts[5]=1;modern=create(glDC,nullptr,opts);}
        if(modern){
            if(wglMakeCurrent(glDC,modern)){
                wglDeleteContext(glContext);
                glContext=modern;
            }else{
                wglDeleteContext(modern);
                if(!wglMakeCurrent(glDC,glContext))return false;
            }
        }
    }
    auto get=(void(*)(U,int*))host_gl("glGetIntegerv");
    int major=0,minor=0;
    if(get){get(0x821b,&major);get(0x821c,&minor);}
    return major>3||(major==3&&minor>=3);
}
extern "C" int host_init_gl(){
    if(glReady)return 1;
    if(initGL()){glReady=true;return 1;}
    shutdownGL();
    running=false;exitCode=1;
    MessageBoxW(window,L"需要支持 OpenGL 3.3 的显卡及驱动。请确认驱动正常后重新启动游戏。",TITLE,0x10);
    return 0;
}

static bool requested,locked,sizing;
static Point lastCenter,deltaMouse;
static void unlockMouse(){
    if(locked){ClipCursor(nullptr);ShowCursor(1);locked=false;}
    deltaMouse={};
}
extern "C" void host_gl_error(const char* reason){
    if(!running)return; // Context creation or asset loading already reported a failure.
    unlockMouse();
    running=false;exitCode=1;
    static W msg[2440];
    constexpr W intro[]=L"三维场景初始化失败。请检查显卡驱动及 OpenGL 3.3 支持。\n\n";
    memcpy(msg,intro,sizeof(intro));
    if(reason) MultiByteToWideChar(65001,0,reason,-1,msg+sizeof(intro)/2-1,2201);
    MessageBoxW(window,msg,TITLE,0x10);
}
static bool mayLock(){
    return requested&&active&&window&&!sizing&&!IsIconic(window)&&GetForegroundWindow()==window;
}
static void sampleMouse(){
    deltaMouse={};
    if(!mayLock()){unlockMouse();return;}
    Rect r{}; Point pos{},a{},b{};
    if(!GetClientRect(window,&r)||r.r<2||r.b<2){unlockMouse();return;}
    b={r.r,r.b};
    if(!ClientToScreen(window,&a)||!ClientToScreen(window,&b)){unlockMouse();return;}
    Point center={a.x+r.r/2,a.y+r.b/2};
    if(locked&&center.x==lastCenter.x&&center.y==lastCenter.y&&GetCursorPos(&pos)){
        deltaMouse={pos.x-center.x,pos.y-center.y};
    }else{
        Rect clip={a.x,a.y,b.x,b.y};
        if(!ClipCursor(&clip)){unlockMouse();return;}
    }
    if(!locked){ShowCursor(0);locked=true;}
    lastCenter=center;
    if(!SetCursorPos(center.x,center.y))unlockMouse();
}
extern "C" void host_capture(int enable){
    requested=enable!=0;
    if(!requested)unlockMouse();
    else if(!locked)sampleMouse();
}
extern "C" int host_dx(){return deltaMouse.x;}
extern "C" int host_dy(){return deltaMouse.y;}

struct View { int x,y,w,h; };
static View view(int width,int height) {
    if(width<=0||height<=0) return {};
    int w=width,h=w*HEIGHT/WIDTH;
    if(h>height) {h=height;w=h*WIDTH/HEIGHT;}
    return {(width-w)/2,(height-h)/2,w,h};
}
static void present(H hw,H dc) {
    Rect r{};
    if(!dc || !GetClientRect(hw,&r)) return;
    View v=view(r.r,r.b);
    if(!v.w || !v.h) return;
    constexpr U BLACKNESS=0x42,SRCCOPY=0xcc0020;
    if(!rendered) {PatBlt(dc,0,0,r.r,r.b,BLACKNESS);return;}
    if(v.y) PatBlt(dc,0,0,r.r,v.y,BLACKNESS);
    if(r.b>v.y+v.h) PatBlt(dc,0,v.y+v.h,r.r,r.b-v.y-v.h,BLACKNESS);
    if(v.x) PatBlt(dc,0,0,v.x,r.b,BLACKNESS);
    if(r.r>v.x+v.w) PatBlt(dc,v.x+v.w,0,r.r-v.x-v.w,r.b,BLACKNESS);
    if(v.w!=WIDTH || v.h!=HEIGHT) {
        SetStretchBltMode(dc,4); // HALFTONE
        SetBrushOrgEx(dc,0,0,nullptr);
    }
    StretchDIBits(dc,v.x,v.y,v.w,v.h,0,0,WIDTH,HEIGHT,pixels,&dib,0,SRCCOPY);
}
static Point mousePosition() {
    if(locked)return {WIDTH/2,HEIGHT/2};
    Point p{};
    if(presses[1] || presses[2]) p=click;
    else if(!GetCursorPos(&p) || !ScreenToClient(window,&p)) return {-1,-1};
    Rect r{};
    GetClientRect(window,&r);
    View v=view(r.r,r.b);
    int x=p.x-v.x,y=p.y-v.y;
    if(x<0 || x>=v.w || y<0 || y>=v.h) return {-1,-1};
    return {x*WIDTH/v.w,y*HEIGHT/v.h};
}
static void toggle(H hw) {
    unlockMouse();
    if(!fullscreen) {
        Monitor monitor{};monitor.size=sizeof(monitor);
        if(!GetMonitorInfoW(MonitorFromWindow(hw,2),&monitor)) return;
        maximized=IsZoomed(hw)!=0;
        if(maximized) ShowWindow(hw,9);
        if(!GetWindowRect(hw,&restore)) return;
        Rect s=monitor.screen;
        SetWindowLongPtrW(hw,-16,POPUP|VISIBLE);
        SetWindowPos(hw,nullptr,s.l,s.t,s.r-s.l,s.b-s.t,0x20);
    } else {
        SetWindowLongPtrW(hw,-16,OVERLAPPED|VISIBLE);
        SetWindowPos(hw,nullptr,restore.l,restore.t,restore.r-restore.l,restore.b-restore.t,0x20);
        if(maximized) ShowWindow(hw,3);
    }
    fullscreen=!fullscreen;
}
static L windowProc(H hw,U msg,A wp,L lp) {
    // Treat Num Lock digits and +/- like the number row, matching the SDL port.
    if(msg==0x100 || msg==0x101) {
        if(wp>=96 && wp<=105) wp=wp-96+48;
        else if(wp==107) wp=187;
        else if(wp==109) wp=189;
    }
    switch(msg) {
      case 0x02: unlockMouse();running=false;window=nullptr;return 0; // destroy
      case 0x03: case 0x05: unlockMouse();break; // move / resize
      case 0x211: case 0x231: sizing=true;unlockMouse();break; // menu / resize start
      case 0x212: case 0x232: sizing=false;break;
      case 0x07: active=true;reacquire=true;return 0;
      case 0x08: // kill focus
        active=false;unlockMouse();
        if(keys[1] || keys[2])ReleaseCapture();
        memset(keys,0,sizeof(keys));
        memset(presses,0,sizeof(presses));
        return 0;
      case 0x0f: {
        Paint paint{};
        H dc=BeginPaint(hw,&paint);present(hw,dc);EndPaint(hw,&paint);
        return 0;
      }
      case 0x14: return 1; // erase is unnecessary
      case 0x24: { // keep the window large enough to use the controls
        auto* sizing=(MinMaxInfo*)lp;
        if(sizing) sizing->minTrack={656,400};
        return 0;
      }
      case 0x100: // key down
        if(wp<256 && !(lp&(1LL<<30))) {
            if(wp==122) toggle(hw); // F11
            else {keys[wp]=1;presses[wp]=1;}
        }
        return 0;
      case 0x101:
        if(wp<256) keys[wp]=0;
        return 0;
      case 0x201: case 0x204: { // left/right down
        int k=msg==0x201 ? 1 : 2;
        click={(short)lp,(short)(lp>>16)};
        presses[k]=keys[k]=1; SetCapture(hw);return 0;
      }
      case 0x202: case 0x205: {
        int k=msg==0x202 ? 1 : 2;keys[k]=0;
        if(!keys[1] && !keys[2]) ReleaseCapture();
        return 0;
      }
      case 0x215: keys[1]=keys[2]=0;return 0; // capture changed
    }
    return DefWindowProcW(hw,msg,wp,lp);
}
static bool createWindow() {
    SetProcessDPIAware();
    H instance=GetModuleHandleW(nullptr);
    WinClass wc{};
    wc.size=sizeof(wc);wc.style=3;wc.proc=windowProc;wc.instance=instance;
    wc.icon=LoadIconW(instance,(CW)1);
    if(!wc.icon) wc.icon=LoadIconW(nullptr,(CW)32512);
    wc.cursor=LoadCursorW(nullptr,(CW)32512);
    wc.name=CLASS;
    if(!RegisterClassExW(&wc)) return false;
    Rect area={0,0,WIDTH,HEIGHT},extra{};
    SystemParametersInfoW(48,0,&area,0);
    AdjustWindowRect(&extra,OVERLAPPED,0);
    int dx=extra.r-extra.l,dy=extra.b-extra.t;
    int aw=area.r-area.l,ah=area.b-area.t;
    View v=view(aw-dx-20,ah-dy-20);
    int w=(v.w<WIDTH?v.w:WIDTH)+dx,h=(v.h<HEIGHT?v.h:HEIGHT)+dy;
    window=CreateWindowExW(0,CLASS,TITLE,OVERLAPPED,area.l+(aw-w)/2,area.t+(ah-h)/2,
                           w,h,nullptr,nullptr,instance,nullptr);
    return window!=nullptr;
}
static L counter() {L t=0; QueryPerformanceCounter(&t);return t;}
extern "C" void WinMainCRTStartup() {
    initPaths();
    if(!createWindow()) {
        MessageBoxW(nullptr,L"无法创建游戏窗口。",TITLE,0x10);
        ExitProcess(1);return;
    }
    output::open();
    game_init();
    if(running)game_archive();
    if(running) ShowWindow(window,5);
    L freq=0;QueryPerformanceFrequency(&freq);
    L elapsed=0, prev=counter();
    bool timer=timeBeginPeriod(1)==0;
    while(running) {
        Msg msg{};
        while(running && PeekMessageW(&msg,nullptr,0,0,1)) {
            if(msg.message==0x12) running=false;
            else {TranslateMessage(&msg);DispatchMessageW(&msg);}
        }
        if(!running) break;
        if(!active || IsIconic(window)) {output::pause(true);unlockMouse();Sleep(32);prev=counter();continue;}
        output::pause(false);
        if(reacquire && GetForegroundWindow()==window){
            // Restore held movement on Alt+Tab, never fabricate a button press.
            for(B k:movement)
                if(GetAsyncKeyState(k)&0x8000) keys[k]=1;
            reacquire=false;
        }
        L now=counter();
        L delta=now-prev;
        prev=now;
        elapsed+=delta<freq/4 ? delta : freq/4;
        sampleMouse();
        Point p=mousePosition();
        // A short movement tap can arrive entirely between two expensive draws.
        // Carry it through one simulation tick without changing key-up state.
        B frameKeys[256];
        memcpy(frameKeys,keys,sizeof(keys));
        for(B k:movement) frameKeys[k]|=presses[k];
        game_frame(pixels,(U)(elapsed*1000/freq),p.x,p.y,frameKeys,presses);
        memset(presses,0,sizeof(presses));
        if(!running) break;
        rendered=true;
        H dc=GetDC(window);
        if(dc) {present(window,dc);ReleaseDC(window,dc);}
        L left=freq/60-(counter()-now);
        if(left>0) Sleep((U)((left*1000+freq/2)/freq));
    }
    unlockMouse();shutdownGL();
    if(timer) timeEndPeriod(1);
    output::close();
    if(window) DestroyWindow(window);
    ExitProcess(exitCode);
}
