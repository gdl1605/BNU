#pragma once
// Both native hosts consume the same little-endian PCM as sound/make.py.
// Assets live for the whole process. The editable comparison tape is stopped
// under the audio lock before game.cpp writes its next mix.
namespace nwAudio {
using Byte=unsigned char;
constexpr int rate=22050, unity=8192, slots=4;
inline unsigned u32(const Byte *p){
    return p[0]|(p[1]<<8)|(p[2]<<16)|(unsigned(p[3])<<24);
}
struct Voice {
    const Byte *wav;
    unsigned frames, cursor;
    int level;
    bool loop;
    static Voice read(const void *source){
        const auto *p=static_cast<const Byte*>(source);
        if(!p || u32(p)!=0x46464952 || u32(p+8)!=0x45564157 ||
           u32(p+12)!=0x20746d66 || u32(p+16)!=16 || u32(p+20)!=0x20001 ||
           u32(p+24)!=rate || u32(p+32)!=0x100004 || u32(p+36)!=0x61746164)
            return {};
        unsigned bytes=u32(p+40);
        if(!bytes || bytes%4 || bytes>rate*4*120 || bytes+36!=u32(p+4))return {};
        return {p,bytes/4,0,unity,false};
    }
    void add(int &left,int &right,int ramp=0){
        if(!wav)return;
        level+=ramp;
        if(level<=0){*this={};return;}
        if(level>unity)level=unity;
        const Byte *p=wav+44+4*cursor;
        left+=short(p[0]|(p[1]<<8))*level;
        right+=short(p[2]|(p[3]<<8))*level;
        if(++cursor==frames){
            if(loop)cursor=0;
            else *this={};
        }
    }
};
struct Mixer {
    Voice song, tail, outside, shot[slots];
    unsigned next;
    bool leaving;
    void music(const void *wav){
        if(!wav){*this={};return;} // mute, stop or isolate a comparison tape
        tail=song;
        song=Voice::read(wav);
        if(song.frames>rate*12){song.loop=true;song.level=0;}
    }
    void effect(const void *wav,int loop){
        if(loop){
            leaving=!wav;
            if(wav && outside.wav!=wav){
                outside=Voice::read(wav);
                outside.loop=true;outside.level=0;
            }
        }else if(wav){
            for(const auto& v:shot)if(v.wav==wav && v.cursor<unsigned(rate/16))return;
            // Use empty slots before replacing the oldest busy one.
            for(int i=0;i<slots && shot[next].wav;++i)next=(next+1)%slots;
            shot[next]=Voice::read(wav);
            next=(next+1)%slots;
        }
    }
    static short clip(int value){
        value/=unity;
        return short(value>32767?32767:value<-32768?-32768:value);
    }
    void render(short *dst,int frames){
        while(frames--){
            int l=0,r=0;
            song.add(l,r,1);tail.add(l,r,-1);
            outside.add(l,r,leaving?-1:1);
            for(auto &v:shot)v.add(l,r);
            *dst++=clip(l);*dst++=clip(r);
        }
    }
};
}
