// Desktop OpenGL offscreen context for both the Linux client and render tests.
// Link this file to test harnesses with -ldl. linux.cpp includes it directly.
// No GL/EGL development headers, windowing libraries or X server required here.
#include <dlfcn.h>
#include <cstdio>

#ifndef NIGHTWALK_SDL
// Standalone render and replay harnesses have no audio device.
extern "C" void host_fx(const void*,int) {}
#endif

namespace nwEgl {
using P=void*;
using U=unsigned;
static P libEgl, libGl, display, surface, context;
static P (*getProc)(const char*);
static U (*bind)(P,P,P,P);
static U (*destroySurface)(P,P), (*destroyContext)(P,P), (*terminate)(P);
static bool ready;

static void release() {
    ready=false;
    if(display){
        if(bind) bind(display,nullptr,nullptr,nullptr);
        if(context && destroyContext) destroyContext(display,context);
        if(surface && destroySurface) destroySurface(display,surface);
        if(terminate) terminate(display);
    }
    display=surface=context=nullptr;
    getProc=nullptr;
    if(libGl) dlclose(libGl);
    if(libEgl) dlclose(libEgl);
    libGl=libEgl=nullptr;
}
static int fail(const char *what){
    std::fprintf(stderr,"木铎疑声 3D: cannot initialize EGL desktop OpenGL 3.3 (%s).\n",what);
    release();
    return 0;
}
}
extern "C" void* host_gl(const char* name){
    if(!name) return nullptr;
    void* ptr = nwEgl::getProc?nwEgl::getProc(name):nullptr;
    return ptr?ptr:(nwEgl::libGl?dlsym(nwEgl::libGl,name):nullptr);
}

extern "C" int host_init_gl(){
    using namespace nwEgl;
    if(ready)return bind(display,surface,surface,context)!=0;
    libEgl=dlopen("libEGL.so.1",RTLD_NOW|RTLD_LOCAL);
    if(!libEgl)return fail("libEGL.so.1");
    libGl=dlopen("libGL.so.1",RTLD_NOW|RTLD_LOCAL);
    P (*defaultDisplay)(P);
    U (*init)(P,int*,int*);
    U (*bindAPI)(U);
    U (*choose)(P,const int*,P*,int,int*);
    P (*pbuffer)(P,P,const int*);
    P (*create)(P,P,P,const int*);
#define EGL_ENTRY(var,fn) do {var=reinterpret_cast<decltype(var)>(dlsym(libEgl,#fn)); if(!var) return fail(#fn);}while(0)
    EGL_ENTRY(getProc,eglGetProcAddress);
    EGL_ENTRY(defaultDisplay,eglGetDisplay);
    EGL_ENTRY(init,eglInitialize);
    EGL_ENTRY(bindAPI,eglBindAPI);
    EGL_ENTRY(choose,eglChooseConfig);
    EGL_ENTRY(pbuffer,eglCreatePbufferSurface);
    EGL_ENTRY(create,eglCreateContext);
    EGL_ENTRY(bind,eglMakeCurrent);
    EGL_ENTRY(destroySurface,eglDestroySurface);
    EGL_ENTRY(destroyContext,eglDestroyContext);
    EGL_ENTRY(terminate,eglTerminate);
#undef EGL_ENTRY
    // EGL_PLATFORM_SURFACELESS_MESA enables Mesa/llvmpipe without a display.
    // On a desktop, prefer the default driver and its hardware acceleration.
    using Platform=P (*)(U,P,const int*);
    auto platform=reinterpret_cast<Platform>(getProc("eglGetPlatformDisplayEXT"));
    display=defaultDisplay(nullptr);
    if(!display||!init(display,nullptr,nullptr)){
        display=platform?platform(0x31dd,nullptr,nullptr):nullptr;
        if(!display||!init(display,nullptr,nullptr))return fail("display");
    }
    if(!bindAPI(0x30a2))return fail("desktop GL");
    const int options[]={0x3033,1,0x3040,8,0x3024,8,0x3023,8,0x3022,8,0x3038};
    int n=0;P config=nullptr;
    if(!choose(display,options,&config,1,&n)||n!=1)return fail("config");
    const int dims[]={0x3057,1,0x3056,1,0x3038};
    surface=pbuffer(display,config,dims);
    if(!surface)return fail("pbuffer");
    const int compat[]={0x3098,3,0x30fb,3,0x30fd,2,0x3038};
    const int core[]={0x3098,3,0x30fb,3,0x30fd,1,0x3038};
    context=create(display,config,nullptr,compat);
    if(!context)context=create(display,config,nullptr,core);
    if(!context)context=create(display,config,nullptr,nullptr);
    if(!context||!bind(display,surface,surface,context))return fail("context");
    auto get=reinterpret_cast<void(*)(U,int*)>(host_gl("glGetIntegerv"));
    int major=0,minor=0;
    if(get){ get(0x821b,&major); get(0x821c,&minor); }
    if(major<3||(major==3&&minor<3))return fail("version");
    ready=true;
    return 1;
}
