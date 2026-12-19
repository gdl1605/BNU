// Linux build-time replacement for windres: make one standard .rsrc object,
// with an original miniature cassette icon at 16, 32, 48 and 64px.
#include <cstdint>
#include <cstdio>
#include <vector>
#include <algorithm>
using U=uint32_t;
using Bytes=std::vector<unsigned char>;
static void put(Bytes& b,U pos,U v,U len=4) {
    if (b.size()<pos+len) b.resize(pos+len);
    for(U k=0;k<len;++k) b[pos+k]=v>>(k*8);
}
static U color(double x,double y){
    // Coordinates run from 0..32. Dots on the two reels stay legible at 16px.
    auto sq=[](double d){return d*d;};
    auto roundRect=[&](double l,double t,double r,double b,double radius){
        return sq(x-std::clamp(x,l+radius,r-radius))+
               sq(y-std::clamp(y,t+radius,b-radius)) <= sq(radius);
    };
    const U navy=0x102532,teal=0x30626c,paper=0xffe5ae,orange=0xf58148;
    U c=0;
    if(roundRect(.5,1,31.5,31,6)) {
        c=0x071623;
        if(roundRect(1.4,1.7,30.6,29.6,5.5)) c=teal;
        if(roundRect(2,2.5,30,29,5)) c=navy;
        if(roundRect(2.8,6,29.2,23,2)) c=y<10?paper:y<13?orange:0xe35e3c;
        if(roundRect(4,12,28,21,4.4)) c=0x081620;
        if(x>=13 && x<=19 && y>=14.6 && y<=18.4)c=teal;
        for(int cx:{9,23}){
            double q=sq(x-cx)+sq(y-16.5);
            if(q<12.3)c=paper;
            if(q<3.3)c=navy;
        }
        double dx=(x>=16?x-16:16-x);
        if(y>=24 && y<28.6 && dx<=8+.42*(y-24))c=teal;
        if(y>=25 && y<28.6 && dx<=7+.45*(y-25))c=navy;
        if(sq(dx-5.5)+sq(y-26.6)<1.6)c=paper;
    }
    return c ? 0xff000000|c : 0;
}

static Bytes icon(U n){
    U pitch=(n+31)/32*4,mask=40+4*n*n;
    Bytes out(mask+pitch*n);
    put(out,0,40);put(out,4,n);put(out,8,2*n);
    put(out,12,1,2);put(out,14,32,2);put(out,20,4*n*n);
    for(U row=0;row<n;++row) for(U col=0;col<n;++col){
        U c=color((col+.5)*32/n,(n-row-.5)*32/n);
        put(out,40+(row*n+col)*4,c);
        if(!c) out[mask+row*pitch+col/8]|=0x80>>(col%8);
    }
    return out;
}

int main(){
    // PE resource directories: type, ID, neutral language, data entry.
    Bytes r(304),group(62);
    auto dirWord=[&](U addr,U count){put(r,addr+14,count,2);};
    auto dirChild=[&](U addr,U index,U name,U offset){
        put(r,addr+16+8*index,name);put(r,addr+20+8*index,0x80000000U|offset);
    };
    dirWord(0,2);dirChild(0,0,3,32);dirChild(0,1,14,80);
    dirWord(32,4);dirWord(80,1);dirChild(80,0,1,104+4*24);
    put(group,2,1,2);put(group,4,4,2);
    for(U k=0;k<5;++k) {
        U lang=104+k*24,entry=224+k*16;
        dirWord(lang,1);put(r,lang+20,entry);
        Bytes data;
        if(k<4) {
            U n=16*(k+1),p=6+k*14;
            data=icon(n);dirChild(32,k,101+k,lang);
            group[p]=n;group[p+1]=n;put(group,p+4,1,2);
            put(group,p+6,32,2);put(group,p+8,data.size());
            put(group,p+12,101+k,2);
        } else data=group;
        put(r,entry,r.size());put(r,entry+4,data.size());
        r.insert(r.end(),data.begin(),data.end());
        while(r.size()%4) r.push_back(0);
    }
    // COFF relocation records let the regular PE linker choose the section RVA.
    U rels=60+r.size(),sym=rels+50;
    Bytes obj(sym+18+4);
    put(obj,0,0x8664,2);put(obj,2,1,2);put(obj,8,sym);put(obj,12,1);
    for(U k=0;k<5;++k) {
        obj[20+k]=obj[sym+k]=".rsrc"[k];
        put(obj,rels+10*k,224+16*k);
        put(obj,rels+10*k+8,3,2); // IMAGE_REL_AMD64_ADDR32NB
    }
    put(obj,36,r.size());put(obj,40,60);put(obj,44,rels);
    put(obj,52,5,2);put(obj,56,0x40300040);
    std::copy(r.begin(),r.end(),obj.begin()+60);
    put(obj,sym+12,1,2);obj[sym+16]=3;put(obj,sym+18,4);
    return std::fwrite(obj.data(),1,obj.size(),stdout)==obj.size()?0:1;
}
