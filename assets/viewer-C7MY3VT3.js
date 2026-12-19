/*!
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/var rr="srgb",Ui="srgb-linear",ho="linear",ot="srgb",Hl="300 es",wn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let a=i.indexOf(t);a!==-1&&i.splice(a,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let a=0,o=i.length;a<o;a++)i[a].call(this,e);e.target=null}}},Wt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wl=1234567,aa=Math.PI/180,da=180/Math.PI;function Fi(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Wt[r&255]+Wt[r>>8&255]+Wt[r>>16&255]+Wt[r>>24&255]+"-"+Wt[e&255]+Wt[e>>8&255]+"-"+Wt[e>>16&15|64]+Wt[e>>24&255]+"-"+Wt[t&63|128]+Wt[t>>8&255]+"-"+Wt[t>>16&255]+Wt[t>>24&255]+Wt[n&255]+Wt[n>>8&255]+Wt[n>>16&255]+Wt[n>>24&255]).toLowerCase()}function $e(r,e,t){return Math.max(e,Math.min(t,r))}function yl(r,e){return(r%e+e)%e}function Vh(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function Gh(r,e,t){return r!==e?(t-r)/(e-r):0}function oa(r,e,t){return(1-t)*r+t*e}function Hh(r,e,t,n){return oa(r,e,1-Math.exp(-t*n))}function Wh(r,e=1){return e-Math.abs(yl(r,e*2)-e)}function Xh(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function qh(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function jh(r,e){return r+Math.floor(Math.random()*(e-r+1))}function Kh(r,e){return r+Math.random()*(e-r)}function Yh(r){return r*(.5-Math.random())}function $h(r){r!==void 0&&(Wl=r);let e=Wl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Zh(r){return r*aa}function Jh(r){return r*da}function Qh(r){return(r&r-1)===0&&r!==0}function eu(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function tu(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function ru(r,e,t,n,i){let a=Math.cos,o=Math.sin,s=a(t/2),c=o(t/2),l=a((e+n)/2),u=o((e+n)/2),h=a((e-n)/2),d=o((e-n)/2),p=a((n-e)/2),v=o((n-e)/2);switch(i){case"XYX":r.set(s*u,c*h,c*d,s*l);break;case"YZY":r.set(c*d,s*u,c*h,s*l);break;case"ZXZ":r.set(c*h,c*d,s*u,s*l);break;case"XZX":r.set(s*u,c*v,c*p,s*l);break;case"YXY":r.set(c*p,s*u,c*v,s*l);break;case"ZYZ":r.set(c*v,c*p,s*u,s*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Mi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Yt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}var Ir={DEG2RAD:aa,RAD2DEG:da,generateUUID:Fi,clamp:$e,euclideanModulo:yl,mapLinear:Vh,inverseLerp:Gh,lerp:oa,damp:Hh,pingpong:Wh,smoothstep:Xh,smootherstep:qh,randInt:jh,randFloat:Kh,randFloatSpread:Yh,seededRandom:$h,degToRad:Zh,radToDeg:Jh,isPowerOfTwo:Qh,ceilPowerOfTwo:eu,floorPowerOfTwo:tu,setQuaternionFromProperEuler:ru,normalize:Yt,denormalize:Mi},Ze=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),a=this.x-e.x,o=this.y-e.y;return this.x=a*n-o*i+e.x,this.y=a*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Hr=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,a,o,s){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3],d=a[o+0],p=a[o+1],v=a[o+2],g=a[o+3];if(s===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(s===1){e[t+0]=d,e[t+1]=p,e[t+2]=v,e[t+3]=g;return}if(h!==g||c!==d||l!==p||u!==v){let m=1-s,f=c*d+l*p+u*v+h*g,M=f>=0?1:-1,S=1-f*f;if(S>Number.EPSILON){let b=Math.sqrt(S),y=Math.atan2(b,f*M);m=Math.sin(m*y)/b,s=Math.sin(s*y)/b}let _=s*M;if(c=c*m+d*_,l=l*m+p*_,u=u*m+v*_,h=h*m+g*_,m===1-s){let b=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=b,l*=b,u*=b,h*=b}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,a,o){let s=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=a[o],d=a[o+1],p=a[o+2],v=a[o+3];return e[t]=s*v+u*h+c*p-l*d,e[t+1]=c*v+u*d+l*h-s*p,e[t+2]=l*v+u*p+s*d-c*h,e[t+3]=u*v-s*h-c*d-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,a=e._z,o=e._order,s=Math.cos,c=Math.sin,l=s(n/2),u=s(i/2),h=s(a/2),d=c(n/2),p=c(i/2),v=c(a/2);switch(o){case"XYZ":this._x=d*u*h+l*p*v,this._y=l*p*h-d*u*v,this._z=l*u*v+d*p*h,this._w=l*u*h-d*p*v;break;case"YXZ":this._x=d*u*h+l*p*v,this._y=l*p*h-d*u*v,this._z=l*u*v-d*p*h,this._w=l*u*h+d*p*v;break;case"ZXY":this._x=d*u*h-l*p*v,this._y=l*p*h+d*u*v,this._z=l*u*v+d*p*h,this._w=l*u*h-d*p*v;break;case"ZYX":this._x=d*u*h-l*p*v,this._y=l*p*h+d*u*v,this._z=l*u*v-d*p*h,this._w=l*u*h+d*p*v;break;case"YZX":this._x=d*u*h+l*p*v,this._y=l*p*h+d*u*v,this._z=l*u*v-d*p*h,this._w=l*u*h-d*p*v;break;case"XZY":this._x=d*u*h-l*p*v,this._y=l*p*h-d*u*v,this._z=l*u*v+d*p*h,this._w=l*u*h+d*p*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],a=t[8],o=t[1],s=t[5],c=t[9],l=t[2],u=t[6],h=t[10],d=n+s+h;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-c)*p,this._y=(a-l)*p,this._z=(o-i)*p}else if(n>s&&n>h){let p=2*Math.sqrt(1+n-s-h);this._w=(u-c)/p,this._x=.25*p,this._y=(i+o)/p,this._z=(a+l)/p}else if(s>h){let p=2*Math.sqrt(1+s-n-h);this._w=(a-l)/p,this._x=(i+o)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+h-n-s);this._w=(o-i)/p,this._x=(a+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,a=e._z,o=e._w,s=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+o*s+i*l-a*c,this._y=i*u+o*c+a*s-n*l,this._z=a*u+o*l+n*c-i*s,this._w=o*u-n*s-i*c-a*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,a=this._z,o=this._w,s=o*e._w+n*e._x+i*e._y+a*e._z;if(s<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,s=-s):this.copy(e),s>=1)return this._w=o,this._x=n,this._y=i,this._z=a,this;let c=1-s*s;if(c<=Number.EPSILON){let p=1-t;return this._w=p*o+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*a+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,s),h=Math.sin((1-t)*u)/l,d=Math.sin(t*u)/l;return this._w=o*h+this._w*d,this._x=n*h+this._x*d,this._y=i*h+this._y*d,this._z=a*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*i,this.y=a[1]*t+a[4]*n+a[7]*i,this.z=a[2]*t+a[5]*n+a[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,a=e.elements,o=1/(a[3]*t+a[7]*n+a[11]*i+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*i+a[12])*o,this.y=(a[1]*t+a[5]*n+a[9]*i+a[13])*o,this.z=(a[2]*t+a[6]*n+a[10]*i+a[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,a=e.x,o=e.y,s=e.z,c=e.w,l=2*(o*i-s*n),u=2*(s*t-a*i),h=2*(a*n-o*t);return this.x=t+c*l+o*h-s*u,this.y=n+c*u+s*l-a*h,this.z=i+c*h+a*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i,this.y=a[1]*t+a[5]*n+a[9]*i,this.z=a[2]*t+a[6]*n+a[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,a=e.z,o=t.x,s=t.y,c=t.z;return this.x=i*c-a*s,this.y=a*o-n*c,this.z=n*s-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Go.copy(this).projectOnVector(e),this.sub(Go)}reflect(e){return this.sub(Go.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Go=new F,Xl=new Hr,Xe=class r{constructor(e,t,n,i,a,o,s,c,l){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,a,o,s,c,l)}set(e,t,n,i,a,o,s,c,l){let u=this.elements;return u[0]=e,u[1]=i,u[2]=s,u[3]=t,u[4]=a,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,a=this.elements,o=n[0],s=n[3],c=n[6],l=n[1],u=n[4],h=n[7],d=n[2],p=n[5],v=n[8],g=i[0],m=i[3],f=i[6],M=i[1],S=i[4],_=i[7],b=i[2],y=i[5],T=i[8];return a[0]=o*g+s*M+c*b,a[3]=o*m+s*S+c*y,a[6]=o*f+s*_+c*T,a[1]=l*g+u*M+h*b,a[4]=l*m+u*S+h*y,a[7]=l*f+u*_+h*T,a[2]=d*g+p*M+v*b,a[5]=d*m+p*S+v*y,a[8]=d*f+p*_+v*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],a=e[3],o=e[4],s=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*s*l-n*a*u+n*s*c+i*a*l-i*o*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],a=e[3],o=e[4],s=e[5],c=e[6],l=e[7],u=e[8],h=u*o-s*l,d=s*c-u*a,p=l*a-o*c,v=t*h+n*d+i*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/v;return e[0]=h*g,e[1]=(i*l-u*n)*g,e[2]=(s*n-i*o)*g,e[3]=d*g,e[4]=(u*t-i*c)*g,e[5]=(i*a-s*t)*g,e[6]=p*g,e[7]=(n*c-l*t)*g,e[8]=(o*t-n*a)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,a,o,s){let c=Math.cos(a),l=Math.sin(a);return this.set(n*c,n*l,-n*(c*o+l*s)+o+e,-i*l,i*c,-i*(-l*o+c*s)+s+t,0,0,1),this}scale(e,t){return this.premultiply(Ho.makeScale(e,t)),this}rotate(e){return this.premultiply(Ho.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ho.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ho=new Xe;function oh(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function uo(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function nu(){let r=uo("canvas");return r.style.display="block",r}var ql={};function pa(r){r in ql||(ql[r]=!0,console.warn(r))}function iu(r,e,t){return new Promise(function(n,i){function a(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}var jl=new Xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Kl=new Xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function au(){let r={enabled:!0,workingColorSpace:Ui,spaces:{},convert:function(i,a,o){return this.enabled===!1||a===o||!a||!o||(this.spaces[a].transfer===ot&&(i.r=sn(i.r),i.g=sn(i.g),i.b=sn(i.b)),this.spaces[a].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[a].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ot&&(i.r=Ti(i.r),i.g=Ti(i.g),i.b=Ti(i.b))),i},workingToColorSpace:function(i,a){return this.convert(i,this.workingColorSpace,a)},colorSpaceToWorking:function(i,a){return this.convert(i,a,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===""?ho:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,a=this.workingColorSpace){return i.fromArray(this.spaces[a].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,a,o){return i.copy(this.spaces[a].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,a){return pa("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(i,a)},toWorkingColorSpace:function(i,a){return pa("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(i,a)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Ui]:{primaries:e,whitePoint:n,transfer:ho,toXYZ:jl,fromXYZ:Kl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:rr},outputColorSpaceConfig:{drawingBufferColorSpace:rr}},[rr]:{primaries:e,whitePoint:n,transfer:ot,toXYZ:jl,fromXYZ:Kl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:rr}}}),r}var et=au();function sn(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Ti(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var ri,Ps=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ri===void 0&&(ri=uo("canvas")),ri.width=e.width,ri.height=e.height;let i=ri.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=ri}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=uo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),a=i.data;for(let o=0;o<a.length;o++)a[o]=sn(a[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(sn(t[n]/255)*255):t[n]=sn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ou=0,fa=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ou++}),this.uuid=Fi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let a;if(Array.isArray(i)){a=[];for(let o=0,s=i.length;o<s;o++)i[o].isDataTexture?a.push(Wo(i[o].image)):a.push(Wo(i[o]))}else a=Wo(i);n.url=a}return t||(e.images[this.uuid]=n),n}};function Wo(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Ps.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var su=0,Xo=new F,nr=class r extends wn{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=1001,i=1001,a=1006,o=1008,s=1023,c=1009,l=r.DEFAULT_ANISOTROPY,u=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:su++}),this.uuid=Fi(),this.name="",this.source=new fa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Xo).x}get height(){return this.source.getSize(Xo).y}get depth(){return this.source.getSize(Xo).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nr.DEFAULT_IMAGE=null;nr.DEFAULT_MAPPING=300;nr.DEFAULT_ANISOTROPY=1;var Mt=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,a=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*a,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*a,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*a,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,a,o=e.elements,s=o[0],c=o[4],l=o[8],u=o[1],h=o[5],d=o[9],p=o[2],v=o[6],g=o[10];if(Math.abs(c-u)<.01&&Math.abs(l-p)<.01&&Math.abs(d-v)<.01){if(Math.abs(c+u)<.1&&Math.abs(l+p)<.1&&Math.abs(d+v)<.1&&Math.abs(s+h+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let f=(s+1)/2,M=(h+1)/2,S=(g+1)/2,_=(c+u)/4,b=(l+p)/4,y=(d+v)/4;return f>M&&f>S?f<.01?(n=0,i=.707106781,a=.707106781):(n=Math.sqrt(f),i=_/n,a=b/n):M>S?M<.01?(n=.707106781,i=0,a=.707106781):(i=Math.sqrt(M),n=_/i,a=y/i):S<.01?(n=.707106781,i=.707106781,a=0):(a=Math.sqrt(S),n=b/a,i=y/a),this.set(n,i,a,t),this}let m=Math.sqrt((v-d)*(v-d)+(l-p)*(l-p)+(u-c)*(u-c));return Math.abs(m)<.001&&(m=1),this.x=(v-d)/m,this.y=(l-p)/m,this.z=(u-c)/m,this.w=Math.acos((s+h+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ls=class extends wn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t);let i={width:e,height:t,depth:n.depth},a=new nr(i);this.textures=[];let o=n.count;for(let s=0;s<o;s++)this.textures[s]=a.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,a=this.textures.length;i<a;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new fa(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Wr=class extends Ls{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},po=class extends nr{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Is=class extends nr{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},hn=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(wr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(wr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=wr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let o=0,s=a.count;o<s;o++)e.isMesh===!0?e.getVertexPosition(o,wr):wr.fromBufferAttribute(a,o),wr.applyMatrix4(e.matrixWorld),this.expandByPoint(wr);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ca.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ca.copy(n.boundingBox)),Ca.applyMatrix4(e.matrixWorld),this.union(Ca)}let i=e.children;for(let a=0,o=i.length;a<o;a++)this.expandByObject(i[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,wr),wr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Vi),Ra.subVectors(this.max,Vi),ni.subVectors(e.a,Vi),ii.subVectors(e.b,Vi),ai.subVectors(e.c,Vi),pn.subVectors(ii,ni),fn.subVectors(ai,ii),Dn.subVectors(ni,ai);let t=[0,-pn.z,pn.y,0,-fn.z,fn.y,0,-Dn.z,Dn.y,pn.z,0,-pn.x,fn.z,0,-fn.x,Dn.z,0,-Dn.x,-pn.y,pn.x,0,-fn.y,fn.x,0,-Dn.y,Dn.x,0];return!qo(t,ni,ii,ai,Ra)||(t=[1,0,0,0,1,0,0,0,1],!qo(t,ni,ii,ai,Ra))?!1:(Ua.crossVectors(pn,fn),t=[Ua.x,Ua.y,Ua.z],qo(t,ni,ii,ai,Ra))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,wr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(wr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Kr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Kr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Kr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Kr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Kr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Kr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Kr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Kr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Kr),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Kr=[new F,new F,new F,new F,new F,new F,new F,new F],wr=new F,Ca=new hn,ni=new F,ii=new F,ai=new F,pn=new F,fn=new F,Dn=new F,Vi=new F,Ra=new F,Ua=new F,Pn=new F;function qo(r,e,t,n,i){for(let a=0,o=r.length-3;a<=o;a+=3){Pn.fromArray(r,a);let s=i.x*Math.abs(Pn.x)+i.y*Math.abs(Pn.y)+i.z*Math.abs(Pn.z),c=e.dot(Pn),l=t.dot(Pn),u=n.dot(Pn);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>s)return!1}return!0}var lu=new hn,Gi=new F,jo=new F,Tn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):lu.setFromPoints(e).getCenter(n);let i=0;for(let a=0,o=e.length;a<o;a++)i=Math.max(i,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Gi.subVectors(e,this.center);let t=Gi.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Gi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(jo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Gi.copy(e.center).add(jo)),this.expandByPoint(Gi.copy(e.center).sub(jo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Yr=new F,Ko=new F,Da=new F,mn=new F,Yo=new F,Pa=new F,$o=new F,Ns=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Yr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Yr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Yr.copy(this.origin).addScaledVector(this.direction,t),Yr.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ko.copy(e).add(t).multiplyScalar(.5),Da.copy(t).sub(e).normalize(),mn.copy(this.origin).sub(Ko);let a=e.distanceTo(t)*.5,o=-this.direction.dot(Da),s=mn.dot(this.direction),c=-mn.dot(Da),l=mn.lengthSq(),u=Math.abs(1-o*o),h,d,p,v;if(u>0)if(h=o*c-s,d=o*s-c,v=a*u,h>=0)if(d>=-v)if(d<=v){let g=1/u;h*=g,d*=g,p=h*(h+o*d+2*s)+d*(o*h+d+2*c)+l}else d=a,h=Math.max(0,-(o*d+s)),p=-h*h+d*(d+2*c)+l;else d=-a,h=Math.max(0,-(o*d+s)),p=-h*h+d*(d+2*c)+l;else d<=-v?(h=Math.max(0,-(-o*a+s)),d=h>0?-a:Math.min(Math.max(-a,-c),a),p=-h*h+d*(d+2*c)+l):d<=v?(h=0,d=Math.min(Math.max(-a,-c),a),p=d*(d+2*c)+l):(h=Math.max(0,-(o*a+s)),d=h>0?a:Math.min(Math.max(-a,-c),a),p=-h*h+d*(d+2*c)+l);else d=o>0?-a:a,h=Math.max(0,-(o*d+s)),p=-h*h+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Ko).addScaledVector(Da,d),p}intersectSphere(e,t){Yr.subVectors(e.center,this.origin);let n=Yr.dot(this.direction),i=Yr.dot(Yr)-n*n,a=e.radius*e.radius;if(i>a)return null;let o=Math.sqrt(a-i),s=n-o,c=n+o;return c<0?null:s<0?this.at(c,t):this.at(s,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,a,o,s,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,i=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,i=(e.min.x-d.x)*l),u>=0?(a=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(a=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||a>i||((a>n||isNaN(n))&&(n=a),(o<i||isNaN(i))&&(i=o),h>=0?(s=(e.min.z-d.z)*h,c=(e.max.z-d.z)*h):(s=(e.max.z-d.z)*h,c=(e.min.z-d.z)*h),n>c||s>i)||((s>n||n!==n)&&(n=s),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Yr)!==null}intersectTriangle(e,t,n,i,a){Yo.subVectors(t,e),Pa.subVectors(n,e),$o.crossVectors(Yo,Pa);let o=this.direction.dot($o),s;if(o>0){if(i)return null;s=1}else if(o<0)s=-1,o=-o;else return null;mn.subVectors(this.origin,e);let c=s*this.direction.dot(Pa.crossVectors(mn,Pa));if(c<0)return null;let l=s*this.direction.dot(Yo.cross(mn));if(l<0||c+l>o)return null;let u=-s*mn.dot($o);return u<0?null:this.at(u/o,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},rt=class r{constructor(e,t,n,i,a,o,s,c,l,u,h,d,p,v,g,m){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,a,o,s,c,l,u,h,d,p,v,g,m)}set(e,t,n,i,a,o,s,c,l,u,h,d,p,v,g,m){let f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=i,f[1]=a,f[5]=o,f[9]=s,f[13]=c,f[2]=l,f[6]=u,f[10]=h,f[14]=d,f[3]=p,f[7]=v,f[11]=g,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/oi.setFromMatrixColumn(e,0).length(),a=1/oi.setFromMatrixColumn(e,1).length(),o=1/oi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,a=e.z,o=Math.cos(n),s=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(a),h=Math.sin(a);if(e.order==="XYZ"){let d=o*u,p=o*h,v=s*u,g=s*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=p+v*l,t[5]=d-g*l,t[9]=-s*c,t[2]=g-d*l,t[6]=v+p*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*u,p=c*h,v=l*u,g=l*h;t[0]=d+g*s,t[4]=v*s-p,t[8]=o*l,t[1]=o*h,t[5]=o*u,t[9]=-s,t[2]=p*s-v,t[6]=g+d*s,t[10]=o*c}else if(e.order==="ZXY"){let d=c*u,p=c*h,v=l*u,g=l*h;t[0]=d-g*s,t[4]=-o*h,t[8]=v+p*s,t[1]=p+v*s,t[5]=o*u,t[9]=g-d*s,t[2]=-o*l,t[6]=s,t[10]=o*c}else if(e.order==="ZYX"){let d=o*u,p=o*h,v=s*u,g=s*h;t[0]=c*u,t[4]=v*l-p,t[8]=d*l+g,t[1]=c*h,t[5]=g*l+d,t[9]=p*l-v,t[2]=-l,t[6]=s*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,p=o*l,v=s*c,g=s*l;t[0]=c*u,t[4]=g-d*h,t[8]=v*h+p,t[1]=h,t[5]=o*u,t[9]=-s*u,t[2]=-l*u,t[6]=p*h+v,t[10]=d-g*h}else if(e.order==="XZY"){let d=o*c,p=o*l,v=s*c,g=s*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=d*h+g,t[5]=o*u,t[9]=p*h-v,t[2]=v*h-p,t[6]=s*u,t[10]=g*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cu,e,hu)}lookAt(e,t,n){let i=this.elements;return or.subVectors(e,t),or.lengthSq()===0&&(or.z=1),or.normalize(),gn.crossVectors(n,or),gn.lengthSq()===0&&(Math.abs(n.z)===1?or.x+=1e-4:or.z+=1e-4,or.normalize(),gn.crossVectors(n,or)),gn.normalize(),La.crossVectors(or,gn),i[0]=gn.x,i[4]=La.x,i[8]=or.x,i[1]=gn.y,i[5]=La.y,i[9]=or.y,i[2]=gn.z,i[6]=La.z,i[10]=or.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,a=this.elements,o=n[0],s=n[4],c=n[8],l=n[12],u=n[1],h=n[5],d=n[9],p=n[13],v=n[2],g=n[6],m=n[10],f=n[14],M=n[3],S=n[7],_=n[11],b=n[15],y=i[0],T=i[4],E=i[8],w=i[12],x=i[1],A=i[5],U=i[9],N=i[13],G=i[2],O=i[6],L=i[10],k=i[14],z=i[3],D=i[7],B=i[11],$=i[15];return a[0]=o*y+s*x+c*G+l*z,a[4]=o*T+s*A+c*O+l*D,a[8]=o*E+s*U+c*L+l*B,a[12]=o*w+s*N+c*k+l*$,a[1]=u*y+h*x+d*G+p*z,a[5]=u*T+h*A+d*O+p*D,a[9]=u*E+h*U+d*L+p*B,a[13]=u*w+h*N+d*k+p*$,a[2]=v*y+g*x+m*G+f*z,a[6]=v*T+g*A+m*O+f*D,a[10]=v*E+g*U+m*L+f*B,a[14]=v*w+g*N+m*k+f*$,a[3]=M*y+S*x+_*G+b*z,a[7]=M*T+S*A+_*O+b*D,a[11]=M*E+S*U+_*L+b*B,a[15]=M*w+S*N+_*k+b*$,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],a=e[12],o=e[1],s=e[5],c=e[9],l=e[13],u=e[2],h=e[6],d=e[10],p=e[14],v=e[3],g=e[7],m=e[11],f=e[15];return v*(+a*c*h-i*l*h-a*s*d+n*l*d+i*s*p-n*c*p)+g*(+t*c*p-t*l*d+a*o*d-i*o*p+i*l*u-a*c*u)+m*(+t*l*h-t*s*p-a*o*h+n*o*p+a*s*u-n*l*u)+f*(-i*s*u-t*c*h+t*s*d+i*o*h-n*o*d+n*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],a=e[3],o=e[4],s=e[5],c=e[6],l=e[7],u=e[8],h=e[9],d=e[10],p=e[11],v=e[12],g=e[13],m=e[14],f=e[15],M=h*m*l-g*d*l+g*c*p-s*m*p-h*c*f+s*d*f,S=v*d*l-u*m*l-v*c*p+o*m*p+u*c*f-o*d*f,_=u*g*l-v*h*l+v*s*p-o*g*p-u*s*f+o*h*f,b=v*h*c-u*g*c-v*s*d+o*g*d+u*s*m-o*h*m,y=t*M+n*S+i*_+a*b;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/y;return e[0]=M*T,e[1]=(g*d*a-h*m*a-g*i*p+n*m*p+h*i*f-n*d*f)*T,e[2]=(s*m*a-g*c*a+g*i*l-n*m*l-s*i*f+n*c*f)*T,e[3]=(h*c*a-s*d*a-h*i*l+n*d*l+s*i*p-n*c*p)*T,e[4]=S*T,e[5]=(u*m*a-v*d*a+v*i*p-t*m*p-u*i*f+t*d*f)*T,e[6]=(v*c*a-o*m*a-v*i*l+t*m*l+o*i*f-t*c*f)*T,e[7]=(o*d*a-u*c*a+u*i*l-t*d*l-o*i*p+t*c*p)*T,e[8]=_*T,e[9]=(v*h*a-u*g*a-v*n*p+t*g*p+u*n*f-t*h*f)*T,e[10]=(o*g*a-v*s*a+v*n*l-t*g*l-o*n*f+t*s*f)*T,e[11]=(u*s*a-o*h*a-u*n*l+t*h*l+o*n*p-t*s*p)*T,e[12]=b*T,e[13]=(u*g*i-v*h*i+v*n*d-t*g*d-u*n*m+t*h*m)*T,e[14]=(v*s*i-o*g*i-v*n*c+t*g*c+o*n*m-t*s*m)*T,e[15]=(o*h*i-u*s*i+u*n*c-t*h*c-o*n*d+t*s*d)*T,this}scale(e){let t=this.elements,n=e.x,i=e.y,a=e.z;return t[0]*=n,t[4]*=i,t[8]*=a,t[1]*=n,t[5]*=i,t[9]*=a,t[2]*=n,t[6]*=i,t[10]*=a,t[3]*=n,t[7]*=i,t[11]*=a,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),a=1-n,o=e.x,s=e.y,c=e.z,l=a*o,u=a*s;return this.set(l*o+n,l*s-i*c,l*c+i*s,0,l*s+i*c,u*s+n,u*c-i*o,0,l*c-i*s,u*c+i*o,a*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,a,o){return this.set(1,n,a,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,a=t._x,o=t._y,s=t._z,c=t._w,l=a+a,u=o+o,h=s+s,d=a*l,p=a*u,v=a*h,g=o*u,m=o*h,f=s*h,M=c*l,S=c*u,_=c*h,b=n.x,y=n.y,T=n.z;return i[0]=(1-(g+f))*b,i[1]=(p+_)*b,i[2]=(v-S)*b,i[3]=0,i[4]=(p-_)*y,i[5]=(1-(d+f))*y,i[6]=(m+M)*y,i[7]=0,i[8]=(v+S)*T,i[9]=(m-M)*T,i[10]=(1-(d+g))*T,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,a=oi.set(i[0],i[1],i[2]).length(),o=oi.set(i[4],i[5],i[6]).length(),s=oi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(a=-a),e.x=i[12],e.y=i[13],e.z=i[14],Tr.copy(this);let c=1/a,l=1/o,u=1/s;return Tr.elements[0]*=c,Tr.elements[1]*=c,Tr.elements[2]*=c,Tr.elements[4]*=l,Tr.elements[5]*=l,Tr.elements[6]*=l,Tr.elements[8]*=u,Tr.elements[9]*=u,Tr.elements[10]*=u,t.setFromRotationMatrix(Tr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,i,a,o,s=2e3,c=!1){let l=this.elements,u=2*a/(t-e),h=2*a/(n-i),d=(t+e)/(t-e),p=(n+i)/(n-i),v,g;if(c)v=a/(o-a),g=o*a/(o-a);else if(s===2e3)v=-(o+a)/(o-a),g=-2*o*a/(o-a);else if(s===2001)v=-o/(o-a),g=-o*a/(o-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+s);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,a,o,s=2e3,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-i),d=-(t+e)/(t-e),p=-(n+i)/(n-i),v,g;if(c)v=1/(o-a),g=o/(o-a);else if(s===2e3)v=-2/(o-a),g=-(o+a)/(o-a);else if(s===2001)v=-1/(o-a),g=-a/(o-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+s);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=v,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},oi=new F,Tr=new rt,cu=new F(0,0,0),hu=new F(1,1,1),gn=new F,La=new F,or=new F,Yl=new rt,$l=new Hr,Nr=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,a=i[0],o=i[4],s=i[8],c=i[1],l=i[5],u=i[9],h=i[2],d=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin($e(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-o,a)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(s,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,a),this._z=0);break;case"ZXY":this._x=Math.asin($e(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,a));break;case"ZYX":this._y=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,a)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin($e(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,a)):(this._x=0,this._y=Math.atan2(s,p));break;case"XZY":this._z=Math.asin(-$e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(s,a)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Yl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return $l.setFromEuler(this),this.setFromQuaternion($l,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Nr.DEFAULT_ORDER="XYZ";var fo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},uu=0,Zl=new F,si=new Hr,$r=new rt,Ia=new F,Hi=new F,du=new F,pu=new Hr,Jl=new F(1,0,0),Ql=new F(0,1,0),ec=new F(0,0,1),tc={type:"added"},fu={type:"removed"},li={type:"childadded",child:null},Zo={type:"childremoved",child:null},Dt=class r extends wn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:uu++}),this.uuid=Fi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new F,t=new Nr,n=new Hr,i=new F(1,1,1);function a(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new rt},normalMatrix:{value:new Xe}}),this.matrix=new rt,this.matrixWorld=new rt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.multiply(si),this}rotateOnWorldAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.premultiply(si),this}rotateX(e){return this.rotateOnAxis(Jl,e)}rotateY(e){return this.rotateOnAxis(Ql,e)}rotateZ(e){return this.rotateOnAxis(ec,e)}translateOnAxis(e,t){return Zl.copy(e).applyQuaternion(this.quaternion),this.position.add(Zl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Jl,e)}translateY(e){return this.translateOnAxis(Ql,e)}translateZ(e){return this.translateOnAxis(ec,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4($r.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ia.copy(e):Ia.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Hi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$r.lookAt(Hi,Ia,this.up):$r.lookAt(Ia,Hi,this.up),this.quaternion.setFromRotationMatrix($r),i&&($r.extractRotation(i.matrixWorld),si.setFromRotationMatrix($r),this.quaternion.premultiply(si.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tc),li.child=e,this.dispatchEvent(li),li.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(fu),Zo.child=e,this.dispatchEvent(Zo),Zo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),$r.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),$r.multiply(e.parent.matrixWorld)),e.applyMatrix4($r),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tc),li.child=e,this.dispatchEvent(li),li.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let a=0,o=i.length;a<o;a++)i[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hi,e,du),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hi,pu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let a=0,o=i.length;a<o;a++)i[a].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(s=>({...s,boundingBox:s.boundingBox?s.boundingBox.toJSON():void 0,boundingSphere:s.boundingSphere?s.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(s=>({...s})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function a(s,c){return s[c.uuid]===void 0&&(s[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=a(e.geometries,this.geometry);let s=this.geometry.parameters;if(s!==void 0&&s.shapes!==void 0){let c=s.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];a(e.shapes,h)}else a(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let s=[];for(let c=0,l=this.material.length;c<l;c++)s.push(a(e.materials,this.material[c]));i.material=s}else i.material=a(e.materials,this.material);if(this.children.length>0){i.children=[];for(let s=0;s<this.children.length;s++)i.children.push(this.children[s].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let s=0;s<this.animations.length;s++){let c=this.animations[s];i.animations.push(a(e.animations,c))}}if(t){let s=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),h=o(e.shapes),d=o(e.skeletons),p=o(e.animations),v=o(e.nodes);s.length>0&&(n.geometries=s),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),v.length>0&&(n.nodes=v)}return n.object=i,n;function o(s){let c=[];for(let l in s){let u=s[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};Dt.DEFAULT_UP=new F(0,1,0);Dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Er=new F,Zr=new F,Jo=new F,Jr=new F,ci=new F,hi=new F,rc=new F,Qo=new F,es=new F,ts=new F,rs=new Mt,ns=new Mt,is=new Mt,Wn=class r{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Er.subVectors(e,t),i.cross(Er);let a=i.lengthSq();return a>0?i.multiplyScalar(1/Math.sqrt(a)):i.set(0,0,0)}static getBarycoord(e,t,n,i,a){Er.subVectors(i,t),Zr.subVectors(n,t),Jo.subVectors(e,t);let o=Er.dot(Er),s=Er.dot(Zr),c=Er.dot(Jo),l=Zr.dot(Zr),u=Zr.dot(Jo),h=o*l-s*s;if(h===0)return a.set(0,0,0),null;let d=1/h,p=(l*c-s*u)*d,v=(o*u-s*c)*d;return a.set(1-p-v,v,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Jr)===null?!1:Jr.x>=0&&Jr.y>=0&&Jr.x+Jr.y<=1}static getInterpolation(e,t,n,i,a,o,s,c){return this.getBarycoord(e,t,n,i,Jr)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(a,Jr.x),c.addScaledVector(o,Jr.y),c.addScaledVector(s,Jr.z),c)}static getInterpolatedAttribute(e,t,n,i,a,o){return rs.setScalar(0),ns.setScalar(0),is.setScalar(0),rs.fromBufferAttribute(e,t),ns.fromBufferAttribute(e,n),is.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(rs,a.x),o.addScaledVector(ns,a.y),o.addScaledVector(is,a.z),o}static isFrontFacing(e,t,n,i){return Er.subVectors(n,t),Zr.subVectors(e,t),Er.cross(Zr).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Er.subVectors(this.c,this.b),Zr.subVectors(this.a,this.b),Er.cross(Zr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,a){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,a)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,a=this.c,o,s;ci.subVectors(i,n),hi.subVectors(a,n),Qo.subVectors(e,n);let c=ci.dot(Qo),l=hi.dot(Qo);if(c<=0&&l<=0)return t.copy(n);es.subVectors(e,i);let u=ci.dot(es),h=hi.dot(es);if(u>=0&&h<=u)return t.copy(i);let d=c*h-u*l;if(d<=0&&c>=0&&u<=0)return o=c/(c-u),t.copy(n).addScaledVector(ci,o);ts.subVectors(e,a);let p=ci.dot(ts),v=hi.dot(ts);if(v>=0&&p<=v)return t.copy(a);let g=p*l-c*v;if(g<=0&&l>=0&&v<=0)return s=l/(l-v),t.copy(n).addScaledVector(hi,s);let m=u*v-p*h;if(m<=0&&h-u>=0&&p-v>=0)return rc.subVectors(a,i),s=(h-u)/(h-u+(p-v)),t.copy(i).addScaledVector(rc,s);let f=1/(m+g+d);return o=g*f,s=d*f,t.copy(n).addScaledVector(ci,o).addScaledVector(hi,s)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},sh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},vn={h:0,s:0,l:0},Na={h:0,s:0,l:0};function as(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var xe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=et.workingColorSpace){return this.r=e,this.g=t,this.b=n,et.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=et.workingColorSpace){if(e=yl(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let a=n<=.5?n*(1+t):n+t-n*t,o=2*n-a;this.r=as(o,a,e+1/3),this.g=as(o,a,e),this.b=as(o,a,e-1/3)}return et.colorSpaceToWorking(this,i),this}setStyle(e,t=rr){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let a,o=i[1],s=i[2];switch(o){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let a=i[1],o=a.length;if(o===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rr){let n=sh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=sn(e.r),this.g=sn(e.g),this.b=sn(e.b),this}copyLinearToSRGB(e){return this.r=Ti(e.r),this.g=Ti(e.g),this.b=Ti(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rr){return et.workingToColorSpace(Xt.copy(this),e),Math.round($e(Xt.r*255,0,255))*65536+Math.round($e(Xt.g*255,0,255))*256+Math.round($e(Xt.b*255,0,255))}getHexString(e=rr){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(Xt.copy(this),t);let n=Xt.r,i=Xt.g,a=Xt.b,o=Math.max(n,i,a),s=Math.min(n,i,a),c,l,u=(s+o)/2;if(s===o)c=0,l=0;else{let h=o-s;switch(l=u<=.5?h/(o+s):h/(2-o-s),o){case n:c=(i-a)/h+(i<a?6:0);break;case i:c=(a-n)/h+2;break;case a:c=(n-i)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(Xt.copy(this),t),e.r=Xt.r,e.g=Xt.g,e.b=Xt.b,e}getStyle(e=rr){et.workingToColorSpace(Xt.copy(this),e);let t=Xt.r,n=Xt.g,i=Xt.b;return e!==rr?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(vn),this.setHSL(vn.h+e,vn.s+t,vn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vn),e.getHSL(Na);let n=oa(vn.h,Na.h,t),i=oa(vn.s,Na.s,t),a=oa(vn.l,Na.l,t);return this.setHSL(n,i,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*i,this.g=a[1]*t+a[4]*n+a[7]*i,this.b=a[2]*t+a[5]*n+a[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xt=new xe;xe.NAMES=sh;var mu=0,En=class extends wn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Fi(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new xe(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(a){let o=[];for(let s in a){let c=a[s];delete c.metadata,o.push(c)}return o}if(t){let a=i(e.textures),o=i(e.images);a.length>0&&(n.textures=a),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let a=0;a!==i;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},An=class extends En{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Et=new F,za=new Ze,gu=0,wt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:gu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,a=this.itemSize;i<a;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)za.fromBufferAttribute(this,t),za.applyMatrix3(e),this.setXY(t,za.x,za.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Mi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Yt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Mi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Mi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Mi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Mi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),n=Yt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),n=Yt(n,this.array),i=Yt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,a){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),n=Yt(n,this.array),i=Yt(i,this.array),a=Yt(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},ma=class extends wt{constructor(e,t,n){super(new Uint16Array(e),t,n)}},mo=class extends wt{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Le=class extends wt{constructor(e,t,n){super(new Float32Array(e),t,n)}},vu=0,fr=new rt,os=new Dt,ui=new F,sr=new hn,Wi=new hn,It=new F,it=class r extends wn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vu++}),this.uuid=Fi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(oh(e)?mo:ma)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let a=new Xe().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return fr.makeRotationFromQuaternion(e),this.applyMatrix4(fr),this}rotateX(e){return fr.makeRotationX(e),this.applyMatrix4(fr),this}rotateY(e){return fr.makeRotationY(e),this.applyMatrix4(fr),this}rotateZ(e){return fr.makeRotationZ(e),this.applyMatrix4(fr),this}translate(e,t,n){return fr.makeTranslation(e,t,n),this.applyMatrix4(fr),this}scale(e,t,n){return fr.makeScale(e,t,n),this.applyMatrix4(fr),this}lookAt(e){return os.lookAt(e),os.updateMatrix(),this.applyMatrix4(os.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ui).negate(),this.translate(ui.x,ui.y,ui.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,a=e.length;i<a;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Le(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let a=e[i];t.setXYZ(i,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let a=t[n];sr.setFromBufferAttribute(a),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,sr.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,sr.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(sr.min),this.boundingBox.expandByPoint(sr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(sr.setFromBufferAttribute(e),t)for(let a=0,o=t.length;a<o;a++){let s=t[a];Wi.setFromBufferAttribute(s),this.morphTargetsRelative?(It.addVectors(sr.min,Wi.min),sr.expandByPoint(It),It.addVectors(sr.max,Wi.max),sr.expandByPoint(It)):(sr.expandByPoint(Wi.min),sr.expandByPoint(Wi.max))}sr.getCenter(n);let i=0;for(let a=0,o=e.count;a<o;a++)It.fromBufferAttribute(e,a),i=Math.max(i,n.distanceToSquared(It));if(t)for(let a=0,o=t.length;a<o;a++){let s=t[a],c=this.morphTargetsRelative;for(let l=0,u=s.count;l<u;l++)It.fromBufferAttribute(s,l),c&&(ui.fromBufferAttribute(e,l),It.add(ui)),i=Math.max(i,n.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new wt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),s=[],c=[];for(let E=0;E<n.count;E++)s[E]=new F,c[E]=new F;let l=new F,u=new F,h=new F,d=new Ze,p=new Ze,v=new Ze,g=new F,m=new F;function f(E,w,x){l.fromBufferAttribute(n,E),u.fromBufferAttribute(n,w),h.fromBufferAttribute(n,x),d.fromBufferAttribute(a,E),p.fromBufferAttribute(a,w),v.fromBufferAttribute(a,x),u.sub(l),h.sub(l),p.sub(d),v.sub(d);let A=1/(p.x*v.y-v.x*p.y);isFinite(A)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(h,-p.y).multiplyScalar(A),m.copy(h).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(A),s[E].add(g),s[w].add(g),s[x].add(g),c[E].add(m),c[w].add(m),c[x].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let E=0,w=M.length;E<w;++E){let x=M[E],A=x.start,U=x.count;for(let N=A,G=A+U;N<G;N+=3)f(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let S=new F,_=new F,b=new F,y=new F;function T(E){b.fromBufferAttribute(i,E),y.copy(b);let w=s[E];S.copy(w),S.sub(b.multiplyScalar(b.dot(w))).normalize(),_.crossVectors(y,w);let x=_.dot(c[E])<0?-1:1;o.setXYZW(E,S.x,S.y,S.z,x)}for(let E=0,w=M.length;E<w;++E){let x=M[E],A=x.start,U=x.count;for(let N=A,G=A+U;N<G;N+=3)T(e.getX(N+0)),T(e.getX(N+1)),T(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new wt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let i=new F,a=new F,o=new F,s=new F,c=new F,l=new F,u=new F,h=new F;if(e)for(let d=0,p=e.count;d<p;d+=3){let v=e.getX(d+0),g=e.getX(d+1),m=e.getX(d+2);i.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),o.fromBufferAttribute(t,m),u.subVectors(o,a),h.subVectors(i,a),u.cross(h),s.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),s.add(u),c.add(u),l.add(u),n.setXYZ(v,s.x,s.y,s.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,p=t.count;d<p;d+=3)i.fromBufferAttribute(t,d+0),a.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,a),h.subVectors(i,a),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(s,c){let l=s.array,u=s.itemSize,h=s.normalized,d=new l.constructor(c.length*u),p=0,v=0;for(let g=0,m=c.length;g<m;g++){s.isInterleavedBufferAttribute?p=c[g]*s.data.stride+s.offset:p=c[g]*u;for(let f=0;f<u;f++)d[v++]=l[p++]}return new wt(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let s in i){let c=i[s],l=e(c,n);t.setAttribute(s,l)}let a=this.morphAttributes;for(let s in a){let c=[],l=a[s];for(let u=0,h=l.length;u<h;u++){let d=l[u],p=e(d,n);c.push(p)}t.morphAttributes[s]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let s=0,c=o.length;s<c;s++){let l=o[s];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},a=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){let p=l[h];u.push(p.toJSON(e.data))}u.length>0&&(i[c]=u,a=!0)}a&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let s=this.boundingSphere;return s!==null&&(e.data.boundingSphere=s.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let u=i[l];this.setAttribute(l,u.clone(t))}let a=e.morphAttributes;for(let l in a){let u=[],h=a[l];for(let d=0,p=h.length;d<p;d++)u.push(h[d].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let s=e.boundingBox;s!==null&&(this.boundingBox=s.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},nc=new rt,Ln=new Ns,Oa=new Tn,ic=new F,Fa=new F,Ba=new F,ka=new F,ss=new F,Va=new F,ac=new F,Ga=new F,ct=class extends Dt{constructor(e=new it,t=new An){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,a=n.length;i<a;i++){let o=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=i}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,a=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let s=this.morphTargetInfluences;if(a&&s){Va.set(0,0,0);for(let c=0,l=a.length;c<l;c++){let u=s[c],h=a[c];u!==0&&(ss.fromBufferAttribute(h,e),o?Va.addScaledVector(ss,u):Va.addScaledVector(ss.sub(t),u))}t.add(Va)}return t}raycast(e,t){let n=this.geometry,i=this.material,a=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oa.copy(n.boundingSphere),Oa.applyMatrix4(a),Ln.copy(e.ray).recast(e.near),!(Oa.containsPoint(Ln.origin)===!1&&(Ln.intersectSphere(Oa,ic)===null||Ln.origin.distanceToSquared(ic)>(e.far-e.near)**2))&&(nc.copy(a).invert(),Ln.copy(e.ray).applyMatrix4(nc),!(n.boundingBox!==null&&Ln.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ln)))}_computeIntersections(e,t,n){let i,a=this.geometry,o=this.material,s=a.index,c=a.attributes.position,l=a.attributes.uv,u=a.attributes.uv1,h=a.attributes.normal,d=a.groups,p=a.drawRange;if(s!==null)if(Array.isArray(o))for(let v=0,g=d.length;v<g;v++){let m=d[v],f=o[m.materialIndex],M=Math.max(m.start,p.start),S=Math.min(s.count,Math.min(m.start+m.count,p.start+p.count));for(let _=M,b=S;_<b;_+=3){let y=s.getX(_),T=s.getX(_+1),E=s.getX(_+2);i=Ha(this,f,e,n,l,u,h,y,T,E),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let v=Math.max(0,p.start),g=Math.min(s.count,p.start+p.count);for(let m=v,f=g;m<f;m+=3){let M=s.getX(m),S=s.getX(m+1),_=s.getX(m+2);i=Ha(this,o,e,n,l,u,h,M,S,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let v=0,g=d.length;v<g;v++){let m=d[v],f=o[m.materialIndex],M=Math.max(m.start,p.start),S=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let _=M,b=S;_<b;_+=3){let y=_,T=_+1,E=_+2;i=Ha(this,f,e,n,l,u,h,y,T,E),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let v=Math.max(0,p.start),g=Math.min(c.count,p.start+p.count);for(let m=v,f=g;m<f;m+=3){let M=m,S=m+1,_=m+2;i=Ha(this,o,e,n,l,u,h,M,S,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function _u(r,e,t,n,i,a,o,s){let c;if(e.side===1?c=n.intersectTriangle(o,a,i,!0,s):c=n.intersectTriangle(i,a,o,e.side===0,s),c===null)return null;Ga.copy(s),Ga.applyMatrix4(r.matrixWorld);let l=t.ray.origin.distanceTo(Ga);return l<t.near||l>t.far?null:{distance:l,point:Ga.clone(),object:r}}function Ha(r,e,t,n,i,a,o,s,c,l){r.getVertexPosition(s,Fa),r.getVertexPosition(c,Ba),r.getVertexPosition(l,ka);let u=_u(r,e,t,n,Fa,Ba,ka,ac);if(u){let h=new F;Wn.getBarycoord(ac,Fa,Ba,ka,h),i&&(u.uv=Wn.getInterpolatedAttribute(i,s,c,l,h,new Ze)),a&&(u.uv1=Wn.getInterpolatedAttribute(a,s,c,l,h,new Ze)),o&&(u.normal=Wn.getInterpolatedAttribute(o,s,c,l,h,new F),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:s,b:c,c:l,normal:new F,materialIndex:0};Wn.getNormal(Fa,Ba,ka,d.normal),u.face=d,u.barycoord=h}return u}var Cn=class r extends it{constructor(e=1,t=1,n=1,i=1,a=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:a,depthSegments:o};let s=this;i=Math.floor(i),a=Math.floor(a),o=Math.floor(o);let c=[],l=[],u=[],h=[],d=0,p=0;v("z","y","x",-1,-1,n,t,e,o,a,0),v("z","y","x",1,-1,n,t,-e,o,a,1),v("x","z","y",1,1,e,n,t,i,o,2),v("x","z","y",1,-1,e,n,-t,i,o,3),v("x","y","z",1,-1,e,t,n,i,a,4),v("x","y","z",-1,-1,e,t,-n,i,a,5),this.setIndex(c),this.setAttribute("position",new Le(l,3)),this.setAttribute("normal",new Le(u,3)),this.setAttribute("uv",new Le(h,2));function v(g,m,f,M,S,_,b,y,T,E,w){let x=_/T,A=b/E,U=_/2,N=b/2,G=y/2,O=T+1,L=E+1,k=0,z=0,D=new F;for(let B=0;B<L;B++){let $=B*A-N;for(let Q=0;Q<O;Q++){let ne=Q*x-U;D[g]=ne*M,D[m]=$*S,D[f]=G,l.push(D.x,D.y,D.z),D[g]=0,D[m]=0,D[f]=y>0?1:-1,u.push(D.x,D.y,D.z),h.push(Q/T),h.push(1-B/E),k+=1}}for(let B=0;B<E;B++)for(let $=0;$<T;$++){let Q=d+$+O*B,ne=d+$+O*(B+1),re=d+($+1)+O*(B+1),fe=d+($+1)+O*B;c.push(Q,ne,fe),c.push(ne,re,fe),z+=6}s.addGroup(p,z,w),p+=z,d+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Di(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function $t(r){let e={};for(let t=0;t<r.length;t++){let n=Di(r[t]);for(let i in n)e[i]=n[i]}return e}function xu(r){let e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function lh(r){let e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}var zs={clone:Di,merge:$t},Mu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ir=class extends En{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mu,this.fragmentShader=yu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Di(e.uniforms),this.uniformsGroups=xu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},go=class extends Dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new rt,this.projectionMatrix=new rt,this.projectionMatrixInverse=new rt,this.coordinateSystem=2e3,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},_n=new F,oc=new Ze,sc=new Ze,Zt=class extends go{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=da*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(aa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return da*2*Math.atan(Math.tan(aa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){_n.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_n.x,_n.y).multiplyScalar(-e/_n.z),_n.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_n.x,_n.y).multiplyScalar(-e/_n.z)}getViewSize(e,t){return this.getViewBounds(e,oc,sc),t.subVectors(sc,oc)}setViewOffset(e,t,n,i,a,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=a,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(aa*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,a=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;a+=o.offsetX*i/c,t-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}let s=this.filmOffset;s!==0&&(a+=e*s/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},di=-90,pi=1,Os=class extends Dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Zt(di,pi,e,t);i.layers=this.layers,this.add(i);let a=new Zt(di,pi,e,t);a.layers=this.layers,this.add(a);let o=new Zt(di,pi,e,t);o.layers=this.layers,this.add(o);let s=new Zt(di,pi,e,t);s.layers=this.layers,this.add(s);let c=new Zt(di,pi,e,t);c.layers=this.layers,this.add(c);let l=new Zt(di,pi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,a,o,s,c]=t;for(let l of t)this.remove(l);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),s.up.set(0,1,0),s.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),s.up.set(0,-1,0),s.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[a,o,s,c,l,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,a),e.setRenderTarget(n,1,i),e.render(t,o),e.setRenderTarget(n,2,i),e.render(t,s),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,i),e.render(t,u),e.setRenderTarget(h,d,p),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},vo=class extends nr{constructor(e=[],t=301,n,i,a,o,s,c,l,u){super(e,t,n,i,a,o,s,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Fs=class extends Wr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new vo(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Cn(5,5,5),a=new ir({name:"CubemapFromEquirect",uniforms:Di(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let o=new ct(i,a),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new Os(1,10,this).update(e,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let a=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(a)}},Dr=class extends Dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Su={type:"move"},sa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,a=null,o=null,s=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let g of e.hand.values()){let m=t.getJointPose(g,n),f=this._getHandJoint(l,g);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),p=.02,v=.005;l.inputState.pinching&&d>p+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=p-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(c.matrix.fromArray(a.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,a.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(a.linearVelocity)):c.hasLinearVelocity=!1,a.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(a.angularVelocity)):c.hasAngularVelocity=!1));s!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&a!==null&&(i=a),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,this.dispatchEvent(Su)))}return s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Dr;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},_o=class r{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new xe(e),this.density=t}clone(){return new r(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},Bs=class extends Dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nr,this.environmentIntensity=1,this.environmentRotation=new Nr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Jn=class extends nr{constructor(e=null,t=1,n=1,i,a,o,s,c,l=1003,u=1003,h,d){super(null,o,s,c,l,u,i,a,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xo=class extends wt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},fi=new rt,lc=new rt,Wa=[],cc=new hn,bu=new rt,Xi=new ct,qi=new Tn,yr=class extends ct{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,bu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new hn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fi),cc.copy(e.boundingBox).applyMatrix4(fi),this.boundingBox.union(cc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fi),qi.copy(e.boundingSphere).applyMatrix4(fi),this.boundingSphere.union(qi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,a=n.length+1,o=e*a+1;for(let s=0;s<n.length;s++)n[s]=i[o+s]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Xi.geometry=this.geometry,Xi.material=this.material,Xi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qi.copy(this.boundingSphere),qi.applyMatrix4(n),e.ray.intersectsSphere(qi)!==!1))for(let a=0;a<i;a++){this.getMatrixAt(a,fi),lc.multiplyMatrices(n,fi),Xi.matrixWorld=lc,Xi.raycast(e,Wa);for(let o=0,s=Wa.length;o<s;o++){let c=Wa[o];c.instanceId=a,c.object=this,t.push(c)}Wa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new xo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Jn(new Float32Array(i*this.count),i,this.count,1028,1015));let a=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let s=this.geometry.morphTargetsRelative?1:1-o,c=i*e;a[c]=s,a.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ls=new F,wu=new F,Tu=new Xe,Fr=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=ls.subVectors(n,t).cross(wu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ls),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Tu.getNormalMatrix(e),i=this.coplanarPoint(ls).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},In=new Tn,Eu=new Ze(.5,.5),Xa=new F,Pi=class{constructor(e=new Fr,t=new Fr,n=new Fr,i=new Fr,a=new Fr,o=new Fr){this.planes=[e,t,n,i,a,o]}set(e,t,n,i,a,o){let s=this.planes;return s[0].copy(e),s[1].copy(t),s[2].copy(n),s[3].copy(i),s[4].copy(a),s[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3,n=!1){let i=this.planes,a=e.elements,o=a[0],s=a[1],c=a[2],l=a[3],u=a[4],h=a[5],d=a[6],p=a[7],v=a[8],g=a[9],m=a[10],f=a[11],M=a[12],S=a[13],_=a[14],b=a[15];if(i[0].setComponents(l-o,p-u,f-v,b-M).normalize(),i[1].setComponents(l+o,p+u,f+v,b+M).normalize(),i[2].setComponents(l+s,p+h,f+g,b+S).normalize(),i[3].setComponents(l-s,p-h,f-g,b-S).normalize(),n)i[4].setComponents(c,d,m,_).normalize(),i[5].setComponents(l-c,p-d,f-m,b-_).normalize();else if(i[4].setComponents(l-c,p-d,f-m,b-_).normalize(),t===2e3)i[5].setComponents(l+c,p+d,f+m,b+_).normalize();else if(t===2001)i[5].setComponents(c,d,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),In.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),In.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(In)}intersectsSprite(e){In.center.set(0,0,0);let t=Eu.distanceTo(e.center);return In.radius=.7071067811865476+t,In.applyMatrix4(e.matrixWorld),this.intersectsSphere(In)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Xa.x=i.normal.x>0?e.max.x:e.min.x,Xa.y=i.normal.y>0?e.max.y:e.min.y,Xa.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Xa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ga=class extends nr{constructor(e,t,n,i,a,o,s,c,l){super(e,t,n,i,a,o,s,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Mo=class extends nr{constructor(e,t,n=1014,i,a,o,s=1003,c=1003,l,u=1026,h=1){if(u!==1026&&u!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,i,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new fa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},yo=class extends nr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Li=class r extends it{constructor(e=1,t=1,n=1,i=32,a=1,o=!1,s=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:a,openEnded:o,thetaStart:s,thetaLength:c};let l=this;i=Math.floor(i),a=Math.floor(a);let u=[],h=[],d=[],p=[],v=0,g=[],m=n/2,f=0;M(),o===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(u),this.setAttribute("position",new Le(h,3)),this.setAttribute("normal",new Le(d,3)),this.setAttribute("uv",new Le(p,2));function M(){let _=new F,b=new F,y=0,T=(t-e)/n;for(let E=0;E<=a;E++){let w=[],x=E/a,A=x*(t-e)+e;for(let U=0;U<=i;U++){let N=U/i,G=N*c+s,O=Math.sin(G),L=Math.cos(G);b.x=A*O,b.y=-x*n+m,b.z=A*L,h.push(b.x,b.y,b.z),_.set(O,T,L).normalize(),d.push(_.x,_.y,_.z),p.push(N,1-x),w.push(v++)}g.push(w)}for(let E=0;E<i;E++)for(let w=0;w<a;w++){let x=g[w][E],A=g[w+1][E],U=g[w+1][E+1],N=g[w][E+1];(e>0||w!==0)&&(u.push(x,A,N),y+=3),(t>0||w!==a-1)&&(u.push(A,U,N),y+=3)}l.addGroup(f,y,0),f+=y}function S(_){let b=v,y=new Ze,T=new F,E=0,w=_===!0?e:t,x=_===!0?1:-1;for(let U=1;U<=i;U++)h.push(0,m*x,0),d.push(0,x,0),p.push(.5,.5),v++;let A=v;for(let U=0;U<=i;U++){let N=U/i*c+s,G=Math.cos(N),O=Math.sin(N);T.x=w*O,T.y=m*x,T.z=w*G,h.push(T.x,T.y,T.z),d.push(0,x,0),y.x=G*.5+.5,y.y=O*.5*x+.5,p.push(y.x,y.y),v++}for(let U=0;U<i;U++){let N=b+U,G=A+U;_===!0?u.push(G,G+1,N):u.push(G+1,G,N),E+=3}l.addGroup(f,E,_===!0?1:2),f+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ks=class r extends Li{constructor(e=1,t=1,n=32,i=1,a=!1,o=0,s=Math.PI*2){super(0,e,t,n,i,a,o,s),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s}}static fromJSON(e){return new r(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Vs=class r extends it{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let a=[],o=[];s(i),l(n),u(),this.setAttribute("position",new Le(a,3)),this.setAttribute("normal",new Le(a.slice(),3)),this.setAttribute("uv",new Le(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function s(M){let S=new F,_=new F,b=new F;for(let y=0;y<t.length;y+=3)p(t[y+0],S),p(t[y+1],_),p(t[y+2],b),c(S,_,b,M)}function c(M,S,_,b){let y=b+1,T=[];for(let E=0;E<=y;E++){T[E]=[];let w=M.clone().lerp(_,E/y),x=S.clone().lerp(_,E/y),A=y-E;for(let U=0;U<=A;U++)U===0&&E===y?T[E][U]=w:T[E][U]=w.clone().lerp(x,U/A)}for(let E=0;E<y;E++)for(let w=0;w<2*(y-E)-1;w++){let x=Math.floor(w/2);w%2===0?(d(T[E][x+1]),d(T[E+1][x]),d(T[E][x])):(d(T[E][x+1]),d(T[E+1][x+1]),d(T[E+1][x]))}}function l(M){let S=new F;for(let _=0;_<a.length;_+=3)S.x=a[_+0],S.y=a[_+1],S.z=a[_+2],S.normalize().multiplyScalar(M),a[_+0]=S.x,a[_+1]=S.y,a[_+2]=S.z}function u(){let M=new F;for(let S=0;S<a.length;S+=3){M.x=a[S+0],M.y=a[S+1],M.z=a[S+2];let _=m(M)/2/Math.PI+.5,b=f(M)/Math.PI+.5;o.push(_,1-b)}v(),h()}function h(){for(let M=0;M<o.length;M+=6){let S=o[M+0],_=o[M+2],b=o[M+4],y=Math.max(S,_,b),T=Math.min(S,_,b);y>.9&&T<.1&&(S<.2&&(o[M+0]+=1),_<.2&&(o[M+2]+=1),b<.2&&(o[M+4]+=1))}}function d(M){a.push(M.x,M.y,M.z)}function p(M,S){let _=M*3;S.x=e[_+0],S.y=e[_+1],S.z=e[_+2]}function v(){let M=new F,S=new F,_=new F,b=new F,y=new Ze,T=new Ze,E=new Ze;for(let w=0,x=0;w<a.length;w+=9,x+=6){M.set(a[w+0],a[w+1],a[w+2]),S.set(a[w+3],a[w+4],a[w+5]),_.set(a[w+6],a[w+7],a[w+8]),y.set(o[x+0],o[x+1]),T.set(o[x+2],o[x+3]),E.set(o[x+4],o[x+5]),b.copy(M).add(S).add(_).divideScalar(3);let A=m(b);g(y,x+0,M,A),g(T,x+2,S,A),g(E,x+4,_,A)}}function g(M,S,_,b){b<0&&M.x===1&&(o[S]=M.x-1),_.x===0&&_.z===0&&(o[S]=b/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function f(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.details)}},Gs=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),a=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),a+=n.distanceTo(i),t.push(a),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,a=n.length,o;t?o=t:o=e*n[a-1];let s=0,c=a-1,l;for(;s<=c;)if(i=Math.floor(s+(c-s)/2),l=n[i]-o,l<0)s=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(a-1);let u=n[i],h=n[i+1]-u,d=(o-u)/h;return(i+d)/(a-1)}getTangent(e,t){let n=e-1e-4,i=e+1e-4;n<0&&(n=0),i>1&&(i=1);let a=this.getPoint(n),o=this.getPoint(i),s=t||(a.isVector2?new Ze:new F);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,i=[],a=[],o=[],s=new F,c=new rt;for(let p=0;p<=e;p++){let v=p/e;i[p]=this.getTangentAt(v,new F)}a[0]=new F,o[0]=new F;let l=Number.MAX_VALUE,u=Math.abs(i[0].x),h=Math.abs(i[0].y),d=Math.abs(i[0].z);u<=l&&(l=u,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),d<=l&&n.set(0,0,1),s.crossVectors(i[0],n).normalize(),a[0].crossVectors(i[0],s),o[0].crossVectors(i[0],a[0]);for(let p=1;p<=e;p++){if(a[p]=a[p-1].clone(),o[p]=o[p-1].clone(),s.crossVectors(i[p-1],i[p]),s.length()>Number.EPSILON){s.normalize();let v=Math.acos($e(i[p-1].dot(i[p]),-1,1));a[p].applyMatrix4(c.makeRotationAxis(s,v))}o[p].crossVectors(i[p],a[p])}if(t===!0){let p=Math.acos($e(a[0].dot(a[e]),-1,1));p/=e,i[0].dot(s.crossVectors(a[0],a[e]))>0&&(p=-p);for(let v=1;v<=e;v++)a[v].applyMatrix4(c.makeRotationAxis(i[v],p*v)),o[v].crossVectors(i[v],a[v])}return{tangents:i,normals:a,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function Sl(){let r=0,e=0,t=0,n=0;function i(a,o,s,c){r=a,e=s,t=-3*a+3*o-2*s-c,n=2*a-2*o+s+c}return{initCatmullRom:function(a,o,s,c,l){i(o,s,l*(s-a),l*(c-o))},initNonuniformCatmullRom:function(a,o,s,c,l,u,h){let d=(o-a)/l-(s-a)/(l+u)+(s-o)/u,p=(s-o)/u-(c-o)/(u+h)+(c-s)/h;d*=u,p*=u,i(o,s,d,p)},calc:function(a){let o=a*a,s=o*a;return r+e*a+t*o+n*s}}}var qa=new F,cs=new Sl,hs=new Sl,us=new Sl,Ii=class extends Gs{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new F){let n=t,i=this.points,a=i.length,o=(a-(this.closed?0:1))*e,s=Math.floor(o),c=o-s;this.closed?s+=s>0?0:(Math.floor(Math.abs(s)/a)+1)*a:c===0&&s===a-1&&(s=a-2,c=1);let l,u;this.closed||s>0?l=i[(s-1)%a]:(qa.subVectors(i[0],i[1]).add(i[0]),l=qa);let h=i[s%a],d=i[(s+1)%a];if(this.closed||s+2<a?u=i[(s+2)%a]:(qa.subVectors(i[a-1],i[a-2]).add(i[a-1]),u=qa),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,v=Math.pow(l.distanceToSquared(h),p),g=Math.pow(h.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(u),p);g<1e-4&&(g=1),v<1e-4&&(v=g),m<1e-4&&(m=g),cs.initNonuniformCatmullRom(l.x,h.x,d.x,u.x,v,g,m),hs.initNonuniformCatmullRom(l.y,h.y,d.y,u.y,v,g,m),us.initNonuniformCatmullRom(l.z,h.z,d.z,u.z,v,g,m)}else this.curveType==="catmullrom"&&(cs.initCatmullRom(l.x,h.x,d.x,u.x,this.tension),hs.initCatmullRom(l.y,h.y,d.y,u.y,this.tension),us.initCatmullRom(l.z,h.z,d.z,u.z,this.tension));return n.set(cs.calc(c),hs.calc(c),us.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new F().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}},Qn=class r extends Vs{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,a,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Xr=class r extends it{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let a=e/2,o=t/2,s=Math.floor(n),c=Math.floor(i),l=s+1,u=c+1,h=e/s,d=t/c,p=[],v=[],g=[],m=[];for(let f=0;f<u;f++){let M=f*d-o;for(let S=0;S<l;S++){let _=S*h-a;v.push(_,-M,0),g.push(0,0,1),m.push(S/s),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let M=0;M<s;M++){let S=M+l*f,_=M+l*(f+1),b=M+1+l*(f+1),y=M+1+l*f;p.push(S,_,y),p.push(_,b,y)}this.setIndex(p),this.setAttribute("position",new Le(v,3)),this.setAttribute("normal",new Le(g,3)),this.setAttribute("uv",new Le(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}},un=class r extends it{constructor(e=1,t=32,n=16,i=0,a=Math.PI*2,o=0,s=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:a,thetaStart:o,thetaLength:s},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+s,Math.PI),l=0,u=[],h=new F,d=new F,p=[],v=[],g=[],m=[];for(let f=0;f<=n;f++){let M=[],S=f/n,_=0;f===0&&o===0?_=.5/t:f===n&&c===Math.PI&&(_=-.5/t);for(let b=0;b<=t;b++){let y=b/t;h.x=-e*Math.cos(i+y*a)*Math.sin(o+S*s),h.y=e*Math.cos(o+S*s),h.z=e*Math.sin(i+y*a)*Math.sin(o+S*s),v.push(h.x,h.y,h.z),d.copy(h).normalize(),g.push(d.x,d.y,d.z),m.push(y+_,1-S),M.push(l++)}u.push(M)}for(let f=0;f<n;f++)for(let M=0;M<t;M++){let S=u[f][M+1],_=u[f][M],b=u[f+1][M],y=u[f+1][M+1];(f!==0||o>0)&&p.push(S,_,y),(f!==n-1||c<Math.PI)&&p.push(_,b,y)}this.setIndex(p),this.setAttribute("position",new Le(v,3)),this.setAttribute("normal",new Le(g,3)),this.setAttribute("uv",new Le(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},va=class r extends it{constructor(e=1,t=.4,n=12,i=48,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:a},n=Math.floor(n),i=Math.floor(i);let o=[],s=[],c=[],l=[],u=new F,h=new F,d=new F;for(let p=0;p<=n;p++)for(let v=0;v<=i;v++){let g=v/i*a,m=p/n*Math.PI*2;h.x=(e+t*Math.cos(m))*Math.cos(g),h.y=(e+t*Math.cos(m))*Math.sin(g),h.z=t*Math.sin(m),s.push(h.x,h.y,h.z),u.x=e*Math.cos(g),u.y=e*Math.sin(g),d.subVectors(h,u).normalize(),c.push(d.x,d.y,d.z),l.push(v/i),l.push(p/n)}for(let p=1;p<=n;p++)for(let v=1;v<=i;v++){let g=(i+1)*p+v-1,m=(i+1)*(p-1)+v-1,f=(i+1)*(p-1)+v,M=(i+1)*p+v;o.push(g,m,M),o.push(m,f,M)}this.setIndex(o),this.setAttribute("position",new Le(s,3)),this.setAttribute("normal",new Le(c,3)),this.setAttribute("uv",new Le(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},Qt=class extends En{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new xe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ni=class extends En{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Hs=class extends En{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ws=class extends En{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},So=class extends Dt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new xe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},bo=class extends So{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ds=new rt,hc=new F,uc=new F,Xs=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ze(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new rt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pi,this._frameExtents=new Ze(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;hc.setFromMatrixPosition(e.matrixWorld),t.position.copy(hc),uc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(uc),t.updateMatrixWorld(),ds.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ds,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ds)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wo=class extends go{constructor(e=-1,t=1,n=1,i=-1,a=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=a,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,a,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=a,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,a=n-e,o=n+e,s=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=l*this.view.offsetX,o=a+l*this.view.width,s-=u*this.view.offsetY,c=s-u*this.view.height}this.projectionMatrix.makeOrthographic(a,o,s,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},qs=class extends Xs{constructor(){super(new wo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},To=class extends So{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.target=new Dt,this.shadow=new qs}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},js=class extends Zt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};function dc(r,e,t,n){let i=Au(n);switch(t){case 1021:return r*e;case 1028:return r*e/i.components*i.byteLength;case 1029:return r*e/i.components*i.byteLength;case 1030:return r*e*2/i.components*i.byteLength;case 1031:return r*e*2/i.components*i.byteLength;case 1022:return r*e*3/i.components*i.byteLength;case 1023:return r*e*4/i.components*i.byteLength;case 1033:return r*e*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(r,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(r,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(r/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(r/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Au(r){switch(r){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function ch(){let r=null,e=!1,t=null,n=null;function i(a,o){t(a,o),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){r=a}}}function Cu(r){let e=new WeakMap;function t(s,c){let l=s.array,u=s.usage,h=l.byteLength,d=r.createBuffer();r.bindBuffer(c,d),r.bufferData(c,l,u),s.onUploadCallback();let p;if(l instanceof Float32Array)p=r.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=r.HALF_FLOAT;else if(l instanceof Uint16Array)s.isFloat16BufferAttribute?p=r.HALF_FLOAT:p=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=r.SHORT;else if(l instanceof Uint32Array)p=r.UNSIGNED_INT;else if(l instanceof Int32Array)p=r.INT;else if(l instanceof Int8Array)p=r.BYTE;else if(l instanceof Uint8Array)p=r.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:s.version,size:h}}function n(s,c,l){let u=c.array,h=c.updateRanges;if(r.bindBuffer(l,s),h.length===0)r.bufferSubData(l,0,u);else{h.sort((p,v)=>p.start-v.start);let d=0;for(let p=1;p<h.length;p++){let v=h[d],g=h[p];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++d,h[d]=g)}h.length=d+1;for(let p=0,v=h.length;p<v;p++){let g=h[p];r.bufferSubData(l,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(s){return s.isInterleavedBufferAttribute&&(s=s.data),e.get(s)}function a(s){s.isInterleavedBufferAttribute&&(s=s.data);let c=e.get(s);c&&(r.deleteBuffer(c.buffer),e.delete(s))}function o(s,c){if(s.isInterleavedBufferAttribute&&(s=s.data),s.isGLBufferAttribute){let u=e.get(s);(!u||u.version<s.version)&&e.set(s,{buffer:s.buffer,type:s.type,bytesPerElement:s.elementSize,version:s.version});return}let l=e.get(s);if(l===void 0)e.set(s,t(s,c));else if(l.version<s.version){if(l.size!==s.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,s,c),l.version=s.version}}return{get:i,remove:a,update:o}}var Ru=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Uu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Du=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Lu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Iu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT )
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN )
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,zu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ou=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Fu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ku=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Gu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Hu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Wu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Xu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ju=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ku=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Yu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$u=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Zu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ju=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ed=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,td=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,rd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,nd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,id=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ad="gl_FragColor = linearToOutputTexel( gl_FragColor );",od=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ld=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif

#endif`,cd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ud=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,dd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,pd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,md=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_d=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Md=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,yd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Sd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Td=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ed=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ad=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ud=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Pd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ld=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Id=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Nd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,zd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Od=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Fd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,jd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Kd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$d=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Zd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Jd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ep=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,tp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,np=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ip=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ap=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,op=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;

		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,up=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,dp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,pp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,fp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_p=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ep=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ap=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Up=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ip=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Np=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,zp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Op=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Fp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Bp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Hp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,jp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Yp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$p=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Qp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ef=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,tf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,nf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,af=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,of=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,lf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,qe={alphahash_fragment:Ru,alphahash_pars_fragment:Uu,alphamap_fragment:Du,alphamap_pars_fragment:Pu,alphatest_fragment:Lu,alphatest_pars_fragment:Iu,aomap_fragment:Nu,aomap_pars_fragment:zu,batching_pars_vertex:Ou,batching_vertex:Fu,begin_vertex:Bu,beginnormal_vertex:ku,bsdfs:Vu,iridescence_fragment:Gu,bumpmap_pars_fragment:Hu,clipping_planes_fragment:Wu,clipping_planes_pars_fragment:Xu,clipping_planes_pars_vertex:qu,clipping_planes_vertex:ju,color_fragment:Ku,color_pars_fragment:Yu,color_pars_vertex:$u,color_vertex:Zu,common:Ju,cube_uv_reflection_fragment:Qu,defaultnormal_vertex:ed,displacementmap_pars_vertex:td,displacementmap_vertex:rd,emissivemap_fragment:nd,emissivemap_pars_fragment:id,colorspace_fragment:ad,colorspace_pars_fragment:od,envmap_fragment:sd,envmap_common_pars_fragment:ld,envmap_pars_fragment:cd,envmap_pars_vertex:hd,envmap_physical_pars_fragment:yd,envmap_vertex:ud,fog_vertex:dd,fog_pars_vertex:pd,fog_fragment:fd,fog_pars_fragment:md,gradientmap_pars_fragment:gd,lightmap_pars_fragment:vd,lights_lambert_fragment:_d,lights_lambert_pars_fragment:xd,lights_pars_begin:Md,lights_toon_fragment:Sd,lights_toon_pars_fragment:bd,lights_phong_fragment:wd,lights_phong_pars_fragment:Td,lights_physical_fragment:Ed,lights_physical_pars_fragment:Ad,lights_fragment_begin:Cd,lights_fragment_maps:Rd,lights_fragment_end:Ud,logdepthbuf_fragment:Dd,logdepthbuf_pars_fragment:Pd,logdepthbuf_pars_vertex:Ld,logdepthbuf_vertex:Id,map_fragment:Nd,map_pars_fragment:zd,map_particle_fragment:Od,map_particle_pars_fragment:Fd,metalnessmap_fragment:Bd,metalnessmap_pars_fragment:kd,morphinstance_vertex:Vd,morphcolor_vertex:Gd,morphnormal_vertex:Hd,morphtarget_pars_vertex:Wd,morphtarget_vertex:Xd,normal_fragment_begin:qd,normal_fragment_maps:jd,normal_pars_fragment:Kd,normal_pars_vertex:Yd,normal_vertex:$d,normalmap_pars_fragment:Zd,clearcoat_normal_fragment_begin:Jd,clearcoat_normal_fragment_maps:Qd,clearcoat_pars_fragment:ep,iridescence_pars_fragment:tp,opaque_fragment:rp,packing:np,premultiplied_alpha_fragment:ip,project_vertex:ap,dithering_fragment:op,dithering_pars_fragment:sp,roughnessmap_fragment:lp,roughnessmap_pars_fragment:cp,shadowmap_pars_fragment:hp,shadowmap_pars_vertex:up,shadowmap_vertex:dp,shadowmask_pars_fragment:pp,skinbase_vertex:fp,skinning_pars_vertex:mp,skinning_vertex:gp,skinnormal_vertex:vp,specularmap_fragment:_p,specularmap_pars_fragment:xp,tonemapping_fragment:Mp,tonemapping_pars_fragment:yp,transmission_fragment:Sp,transmission_pars_fragment:bp,uv_pars_fragment:wp,uv_pars_vertex:Tp,uv_vertex:Ep,worldpos_vertex:Ap,background_vert:Cp,background_frag:Rp,backgroundCube_vert:Up,backgroundCube_frag:Dp,cube_vert:Pp,cube_frag:Lp,depth_vert:Ip,depth_frag:Np,distanceRGBA_vert:zp,distanceRGBA_frag:Op,equirect_vert:Fp,equirect_frag:Bp,linedashed_vert:kp,linedashed_frag:Vp,meshbasic_vert:Gp,meshbasic_frag:Hp,meshlambert_vert:Wp,meshlambert_frag:Xp,meshmatcap_vert:qp,meshmatcap_frag:jp,meshnormal_vert:Kp,meshnormal_frag:Yp,meshphong_vert:$p,meshphong_frag:Zp,meshphysical_vert:Jp,meshphysical_frag:Qp,meshtoon_vert:ef,meshtoon_frag:tf,points_vert:rf,points_frag:nf,shadow_vert:af,shadow_frag:of,sprite_vert:sf,sprite_frag:lf},de={common:{diffuse:{value:new xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xe}},envmap:{envMap:{value:null},envMapRotation:{value:new Xe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xe},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0},uvTransform:{value:new Xe}},sprite:{diffuse:{value:new xe(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}}},Br={basic:{uniforms:$t([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:qe.meshbasic_vert,fragmentShader:qe.meshbasic_frag},lambert:{uniforms:$t([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new xe(0)}}]),vertexShader:qe.meshlambert_vert,fragmentShader:qe.meshlambert_frag},phong:{uniforms:$t([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new xe(0)},specular:{value:new xe(1118481)},shininess:{value:30}}]),vertexShader:qe.meshphong_vert,fragmentShader:qe.meshphong_frag},standard:{uniforms:$t([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag},toon:{uniforms:$t([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new xe(0)}}]),vertexShader:qe.meshtoon_vert,fragmentShader:qe.meshtoon_frag},matcap:{uniforms:$t([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:qe.meshmatcap_vert,fragmentShader:qe.meshmatcap_frag},points:{uniforms:$t([de.points,de.fog]),vertexShader:qe.points_vert,fragmentShader:qe.points_frag},dashed:{uniforms:$t([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qe.linedashed_vert,fragmentShader:qe.linedashed_frag},depth:{uniforms:$t([de.common,de.displacementmap]),vertexShader:qe.depth_vert,fragmentShader:qe.depth_frag},normal:{uniforms:$t([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:qe.meshnormal_vert,fragmentShader:qe.meshnormal_frag},sprite:{uniforms:$t([de.sprite,de.fog]),vertexShader:qe.sprite_vert,fragmentShader:qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qe.background_vert,fragmentShader:qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xe}},vertexShader:qe.backgroundCube_vert,fragmentShader:qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qe.cube_vert,fragmentShader:qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qe.equirect_vert,fragmentShader:qe.equirect_frag},distanceRGBA:{uniforms:$t([de.common,de.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qe.distanceRGBA_vert,fragmentShader:qe.distanceRGBA_frag},shadow:{uniforms:$t([de.lights,de.fog,{color:{value:new xe(0)},opacity:{value:1}}]),vertexShader:qe.shadow_vert,fragmentShader:qe.shadow_frag}};Br.physical={uniforms:$t([Br.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xe},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xe},sheen:{value:0},sheenColor:{value:new xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xe},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xe},attenuationDistance:{value:0},attenuationColor:{value:new xe(0)},specularColor:{value:new xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xe},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xe}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag};var ja={r:0,b:0,g:0},Nn=new Nr,cf=new rt;function hf(r,e,t,n,i,a,o){let s=new xe(0),c=a===!0?0:1,l,u,h=null,d=0,p=null;function v(S){let _=S.isScene===!0?S.background:null;return _&&_.isTexture&&(_=(S.backgroundBlurriness>0?t:e).get(_)),_}function g(S){let _=!1,b=v(S);b===null?f(s,c):b&&b.isColor&&(f(b,1),_=!0);let y=r.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(r.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function m(S,_){let b=v(_);b&&(b.isCubeTexture||b.mapping===306)?(u===void 0&&(u=new ct(new Cn(1,1,1),new ir({name:"BackgroundCubeMaterial",uniforms:Di(Br.backgroundCube.uniforms),vertexShader:Br.backgroundCube.vertexShader,fragmentShader:Br.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(y,T,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),Nn.copy(_.backgroundRotation),Nn.x*=-1,Nn.y*=-1,Nn.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Nn.y*=-1,Nn.z*=-1),u.material.uniforms.envMap.value=b,u.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(cf.makeRotationFromEuler(Nn)),u.material.toneMapped=et.getTransfer(b.colorSpace)!==ot,(h!==b||d!==b.version||p!==r.toneMapping)&&(u.material.needsUpdate=!0,h=b,d=b.version,p=r.toneMapping),u.layers.enableAll(),S.unshift(u,u.geometry,u.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new ct(new Xr(2,2),new ir({name:"BackgroundMaterial",uniforms:Di(Br.background.uniforms),vertexShader:Br.background.vertexShader,fragmentShader:Br.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=et.getTransfer(b.colorSpace)!==ot,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||d!==b.version||p!==r.toneMapping)&&(l.material.needsUpdate=!0,h=b,d=b.version,p=r.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function f(S,_){S.getRGB(ja,lh(r)),n.buffers.color.setClear(ja.r,ja.g,ja.b,_,o)}function M(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return s},setClearColor:function(S,_=1){s.set(S),c=_,f(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,f(s,c)},render:g,addToRenderList:m,dispose:M}}function uf(r,e){let t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null),a=i,o=!1;function s(x,A,U,N,G){let O=!1,L=h(N,U,A);a!==L&&(a=L,l(a.object)),O=p(x,N,U,G),O&&v(x,N,U,G),G!==null&&e.update(G,r.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,_(x,A,U,N),G!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function c(){return r.createVertexArray()}function l(x){return r.bindVertexArray(x)}function u(x){return r.deleteVertexArray(x)}function h(x,A,U){let N=U.wireframe===!0,G=n[x.id];G===void 0&&(G={},n[x.id]=G);let O=G[A.id];O===void 0&&(O={},G[A.id]=O);let L=O[N];return L===void 0&&(L=d(c()),O[N]=L),L}function d(x){let A=[],U=[],N=[];for(let G=0;G<t;G++)A[G]=0,U[G]=0,N[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:U,attributeDivisors:N,object:x,attributes:{},index:null}}function p(x,A,U,N){let G=a.attributes,O=A.attributes,L=0,k=U.getAttributes();for(let z in k)if(k[z].location>=0){let D=G[z],B=O[z];if(B===void 0&&(z==="instanceMatrix"&&x.instanceMatrix&&(B=x.instanceMatrix),z==="instanceColor"&&x.instanceColor&&(B=x.instanceColor)),D===void 0||D.attribute!==B||B&&D.data!==B.data)return!0;L++}return a.attributesNum!==L||a.index!==N}function v(x,A,U,N){let G={},O=A.attributes,L=0,k=U.getAttributes();for(let z in k)if(k[z].location>=0){let D=O[z];D===void 0&&(z==="instanceMatrix"&&x.instanceMatrix&&(D=x.instanceMatrix),z==="instanceColor"&&x.instanceColor&&(D=x.instanceColor));let B={};B.attribute=D,D&&D.data&&(B.data=D.data),G[z]=B,L++}a.attributes=G,a.attributesNum=L,a.index=N}function g(){let x=a.newAttributes;for(let A=0,U=x.length;A<U;A++)x[A]=0}function m(x){f(x,0)}function f(x,A){let U=a.newAttributes,N=a.enabledAttributes,G=a.attributeDivisors;U[x]=1,N[x]===0&&(r.enableVertexAttribArray(x),N[x]=1),G[x]!==A&&(r.vertexAttribDivisor(x,A),G[x]=A)}function M(){let x=a.newAttributes,A=a.enabledAttributes;for(let U=0,N=A.length;U<N;U++)A[U]!==x[U]&&(r.disableVertexAttribArray(U),A[U]=0)}function S(x,A,U,N,G,O,L){L===!0?r.vertexAttribIPointer(x,A,U,G,O):r.vertexAttribPointer(x,A,U,N,G,O)}function _(x,A,U,N){g();let G=N.attributes,O=U.getAttributes(),L=A.defaultAttributeValues;for(let k in O){let z=O[k];if(z.location>=0){let D=G[k];if(D===void 0&&(k==="instanceMatrix"&&x.instanceMatrix&&(D=x.instanceMatrix),k==="instanceColor"&&x.instanceColor&&(D=x.instanceColor)),D!==void 0){let B=D.normalized,$=D.itemSize,Q=e.get(D);if(Q===void 0)continue;let ne=Q.buffer,re=Q.type,fe=Q.bytesPerElement,q=re===r.INT||re===r.UNSIGNED_INT||D.gpuType===1013;if(D.isInterleavedBufferAttribute){let Y=D.data,oe=Y.stride,he=D.offset;if(Y.isInstancedInterleavedBuffer){for(let ge=0;ge<z.locationSize;ge++)f(z.location+ge,Y.meshPerAttribute);x.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ge=0;ge<z.locationSize;ge++)m(z.location+ge);r.bindBuffer(r.ARRAY_BUFFER,ne);for(let ge=0;ge<z.locationSize;ge++)S(z.location+ge,$/z.locationSize,re,B,oe*fe,(he+$/z.locationSize*ge)*fe,q)}else{if(D.isInstancedBufferAttribute){for(let Y=0;Y<z.locationSize;Y++)f(z.location+Y,D.meshPerAttribute);x.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=D.meshPerAttribute*D.count)}else for(let Y=0;Y<z.locationSize;Y++)m(z.location+Y);r.bindBuffer(r.ARRAY_BUFFER,ne);for(let Y=0;Y<z.locationSize;Y++)S(z.location+Y,$/z.locationSize,re,B,$*fe,$/z.locationSize*Y*fe,q)}}else if(L!==void 0){let B=L[k];if(B!==void 0)switch(B.length){case 2:r.vertexAttrib2fv(z.location,B);break;case 3:r.vertexAttrib3fv(z.location,B);break;case 4:r.vertexAttrib4fv(z.location,B);break;default:r.vertexAttrib1fv(z.location,B)}}}}M()}function b(){E();for(let x in n){let A=n[x];for(let U in A){let N=A[U];for(let G in N)u(N[G].object),delete N[G];delete A[U]}delete n[x]}}function y(x){if(n[x.id]===void 0)return;let A=n[x.id];for(let U in A){let N=A[U];for(let G in N)u(N[G].object),delete N[G];delete A[U]}delete n[x.id]}function T(x){for(let A in n){let U=n[A];if(U[x.id]===void 0)continue;let N=U[x.id];for(let G in N)u(N[G].object),delete N[G];delete U[x.id]}}function E(){w(),o=!0,a!==i&&(a=i,l(a.object))}function w(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:E,resetDefaultState:w,dispose:b,releaseStatesOfGeometry:y,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:m,disableUnusedAttributes:M}}function df(r,e,t){let n;function i(l){n=l}function a(l,u){r.drawArrays(n,l,u),t.update(u,n,1)}function o(l,u,h){h!==0&&(r.drawArraysInstanced(n,l,u,h),t.update(u,n,h))}function s(l,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let d=0;for(let p=0;p<h;p++)d+=u[p];t.update(d,n,1)}function c(l,u,h,d){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let v=0;v<l.length;v++)o(l[v],u[v],d[v]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,u,0,d,0,h);let v=0;for(let g=0;g<h;g++)v+=u[g]*d[g];t.update(v,n,1)}}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s,this.renderMultiDrawInstances=c}function pf(r,e,t,n){let i;function a(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(T){return!(T!==1023&&n.convert(T)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function s(T){let E=T===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==1009&&n.convert(T)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==1015&&!E)}function c(T){if(T==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),v=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_TEXTURE_SIZE),m=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),f=r.getParameter(r.MAX_VERTEX_ATTRIBS),M=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),S=r.getParameter(r.MAX_VARYING_VECTORS),_=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),b=v>0,y=r.getParameter(r.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:v,maxTextureSize:g,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:_,vertexTextures:b,maxSamples:y}}function ff(r){let e=this,t=null,n=0,i=!1,a=!1,o=new Fr,s=new Xe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let p=h.length!==0||d||n!==0||i;return i=d,n=h.length,p},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,p){let v=h.clippingPlanes,g=h.clipIntersection,m=h.clipShadows,f=r.get(h);if(!i||v===null||v.length===0||a&&!m)a?u(null):l();else{let M=a?0:n,S=M*4,_=f.clippingState||null;c.value=_,_=u(v,d,S,p);for(let b=0;b!==S;++b)_[b]=t[b];f.clippingState=_,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,p,v){let g=h!==null?h.length:0,m=null;if(g!==0){if(m=c.value,v!==!0||m===null){let f=p+g*4,M=d.matrixWorldInverse;s.getNormalMatrix(M),(m===null||m.length<f)&&(m=new Float32Array(f));for(let S=0,_=p;S!==g;++S,_+=4)o.copy(h[S]).applyMatrix4(M,s),o.normal.toArray(m,_),m[_+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function mf(r){let e=new WeakMap;function t(o,s){return s===303?o.mapping=301:s===304&&(o.mapping=302),o}function n(o){if(o&&o.isTexture){let s=o.mapping;if(s===303||s===304)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new Fs(c.height);return l.fromEquirectangularTexture(r,o),e.set(o,l),o.addEventListener("dispose",i),t(l.texture,o.mapping)}else return null}}return o}function i(o){let s=o.target;s.removeEventListener("dispose",i);let c=e.get(s);c!==void 0&&(e.delete(s),c.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}var Si=4,pc=[.125,.215,.35,.446,.526,.582],Xn=20,ps=new wo,fc=new xe,fs=null,ms=0,gs=0,vs=!1,Vn=(1+Math.sqrt(5))/2,mi=1/Vn,mc=[new F(-Vn,mi,0),new F(Vn,mi,0),new F(-mi,0,Vn),new F(mi,0,Vn),new F(0,Vn,-mi),new F(0,Vn,mi),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],gf=new F,Eo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100,a={}){let{size:o=256,position:s=gf}=a;fs=this._renderer.getRenderTarget(),ms=this._renderer.getActiveCubeFace(),gs=this._renderer.getActiveMipmapLevel(),vs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,i,c,s),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_c(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(fs,ms,gs),this._renderer.xr.enabled=vs,e.scissorTest=!1,Ka(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),fs=this._renderer.getRenderTarget(),ms=this._renderer.getActiveCubeFace(),gs=this._renderer.getActiveMipmapLevel(),vs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:Ui,depthBuffer:!1},i=gc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=gc(e,t,n);let{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=vf(a)),this._blurMaterial=_f(a,e,t)}return i}_compileMaterial(e){let t=new ct(this._lodPlanes[0],e);this._renderer.compile(t,ps)}_sceneToCubeUV(e,t,n,i,a){let o=new Zt(90,1,t,n),s=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],l=this._renderer,u=l.autoClear,h=l.toneMapping;l.getClearColor(fc),l.toneMapping=0,l.autoClear=!1,l.state.buffers.depth.getReversed()&&(l.setRenderTarget(i),l.clearDepth(),l.setRenderTarget(null));let d=new An({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),p=new ct(new Cn,d),v=!1,g=e.background;g?g.isColor&&(d.color.copy(g),e.background=null,v=!0):(d.color.copy(fc),v=!0);for(let m=0;m<6;m++){let f=m%3;f===0?(o.up.set(0,s[m],0),o.position.set(a.x,a.y,a.z),o.lookAt(a.x+c[m],a.y,a.z)):f===1?(o.up.set(0,0,s[m]),o.position.set(a.x,a.y,a.z),o.lookAt(a.x,a.y+c[m],a.z)):(o.up.set(0,s[m],0),o.position.set(a.x,a.y,a.z),o.lookAt(a.x,a.y,a.z+c[m]));let M=this._cubeSize;Ka(i,f*M,m>2?M:0,M,M),l.setRenderTarget(i),v&&l.render(p,o),l.render(e,o)}p.geometry.dispose(),p.material.dispose(),l.toneMapping=h,l.autoClear=u,e.background=g}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===301||e.mapping===302;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=_c()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=vc());let a=i?this._cubemapMaterial:this._equirectMaterial,o=new ct(this._lodPlanes[0],a),s=a.uniforms;s.envMap.value=e;let c=this._cubeSize;Ka(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,ps)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let i=this._lodPlanes.length;for(let a=1;a<i;a++){let o=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),s=mc[(i-a-1)%mc.length];this._blur(e,a-1,a,o,s)}t.autoClear=n}_blur(e,t,n,i,a){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,i,"latitudinal",a),this._halfBlur(o,e,n,n,i,"longitudinal",a)}_halfBlur(e,t,n,i,a,o,s){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new ct(this._lodPlanes[i],l),d=l.uniforms,p=this._sizeLods[n]-1,v=isFinite(a)?Math.PI/(2*p):2*Math.PI/(2*Xn-1),g=a/v,m=isFinite(a)?1+Math.floor(u*g):Xn;m>Xn&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Xn}`);let f=[],M=0;for(let T=0;T<Xn;++T){let E=T/g,w=Math.exp(-E*E/2);f.push(w),T===0?M+=w:T<m&&(M+=2*w)}for(let T=0;T<f.length;T++)f[T]=f[T]/M;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=o==="latitudinal",s&&(d.poleAxis.value=s);let{_lodMax:S}=this;d.dTheta.value=v,d.mipInt.value=S-n;let _=this._sizeLods[i],b=3*_*(i>S-Si?i-S+Si:0),y=4*(this._cubeSize-_);Ka(t,b,y,3*_,2*_),c.setRenderTarget(t),c.render(h,ps)}};function vf(r){let e=[],t=[],n=[],i=r,a=r-Si+1+pc.length;for(let o=0;o<a;o++){let s=Math.pow(2,i);t.push(s);let c=1/s;o>r-Si?c=pc[o-r+Si-1]:o===0&&(c=0),n.push(c);let l=1/(s-2),u=-l,h=1+l,d=[u,u,h,u,h,h,u,u,h,h,u,h],p=6,v=6,g=3,m=2,f=1,M=new Float32Array(g*v*p),S=new Float32Array(m*v*p),_=new Float32Array(f*v*p);for(let y=0;y<p;y++){let T=y%3*2/3-1,E=y>2?0:-1,w=[T,E,0,T+2/3,E,0,T+2/3,E+1,0,T,E,0,T+2/3,E+1,0,T,E+1,0];M.set(w,g*v*y),S.set(d,m*v*y);let x=[y,y,y,y,y,y];_.set(x,f*v*y)}let b=new it;b.setAttribute("position",new wt(M,g)),b.setAttribute("uv",new wt(S,m)),b.setAttribute("faceIndex",new wt(_,f)),e.push(b),i>Si&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function gc(r,e,t){let n=new Wr(r,e,t);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ka(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function _f(r,e,t){let n=new Float32Array(Xn),i=new F(0,1,0);return new ir({name:"SphericalGaussianBlur",defines:{n:Xn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:bl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function vc(){return new ir({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:bl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function _c(){return new ir({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:bl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function bl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xf(r){let e=new WeakMap,t=null;function n(s){if(s&&s.isTexture){let c=s.mapping,l=c===303||c===304,u=c===301||c===302;if(l||u){let h=e.get(s),d=h!==void 0?h.texture.pmremVersion:0;if(s.isRenderTargetTexture&&s.pmremVersion!==d)return t===null&&(t=new Eo(r)),h=l?t.fromEquirectangular(s,h):t.fromCubemap(s,h),h.texture.pmremVersion=s.pmremVersion,e.set(s,h),h.texture;if(h!==void 0)return h.texture;{let p=s.image;return l&&p&&p.height>0||u&&p&&i(p)?(t===null&&(t=new Eo(r)),h=l?t.fromEquirectangular(s):t.fromCubemap(s),h.texture.pmremVersion=s.pmremVersion,e.set(s,h),s.addEventListener("dispose",a),h.texture):null}}}return s}function i(s){let c=0,l=6;for(let u=0;u<l;u++)s[u]!==void 0&&c++;return c===l}function a(s){let c=s.target;c.removeEventListener("dispose",a);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Mf(r){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&pa("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function yf(r,e,t,n){let i={},a=new WeakMap;function o(h){let d=h.target;d.index!==null&&e.remove(d.index);for(let v in d.attributes)e.remove(d.attributes[v]);d.removeEventListener("dispose",o),delete i[d.id];let p=a.get(d);p&&(e.remove(p),a.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function s(h,d){return i[d.id]===!0||(d.addEventListener("dispose",o),i[d.id]=!0,t.memory.geometries++),d}function c(h){let d=h.attributes;for(let p in d)e.update(d[p],r.ARRAY_BUFFER)}function l(h){let d=[],p=h.index,v=h.attributes.position,g=0;if(p!==null){let M=p.array;g=p.version;for(let S=0,_=M.length;S<_;S+=3){let b=M[S+0],y=M[S+1],T=M[S+2];d.push(b,y,y,T,T,b)}}else if(v!==void 0){let M=v.array;g=v.version;for(let S=0,_=M.length/3-1;S<_;S+=3){let b=S+0,y=S+1,T=S+2;d.push(b,y,y,T,T,b)}}else return;let m=new(oh(d)?mo:ma)(d,1);m.version=g;let f=a.get(h);f&&e.remove(f),a.set(h,m)}function u(h){let d=a.get(h);if(d){let p=h.index;p!==null&&d.version<p.version&&l(h)}else l(h);return a.get(h)}return{get:s,update:c,getWireframeAttribute:u}}function Sf(r,e,t){let n;function i(d){n=d}let a,o;function s(d){a=d.type,o=d.bytesPerElement}function c(d,p){r.drawElements(n,p,a,d*o),t.update(p,n,1)}function l(d,p,v){v!==0&&(r.drawElementsInstanced(n,p,a,d*o,v),t.update(p,n,v))}function u(d,p,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,a,d,0,v);let g=0;for(let m=0;m<v;m++)g+=p[m];t.update(g,n,1)}function h(d,p,v,g){if(v===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)l(d[f]/o,p[f],g[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,a,d,0,g,0,v);let f=0;for(let M=0;M<v;M++)f+=p[M]*g[M];t.update(f,n,1)}}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function bf(r){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,o,s){switch(t.calls++,o){case r.TRIANGLES:t.triangles+=s*(a/3);break;case r.LINES:t.lines+=s*(a/2);break;case r.LINE_STRIP:t.lines+=s*(a-1);break;case r.LINE_LOOP:t.lines+=s*a;break;case r.POINTS:t.points+=s*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function wf(r,e,t){let n=new WeakMap,i=new Mt;function a(o,s,c){let l=o.morphTargetInfluences,u=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(s);if(d===void 0||d.count!==h){let v=function(){w.dispose(),n.delete(s),s.removeEventListener("dispose",v)};var p=v;d!==void 0&&d.texture.dispose();let g=s.morphAttributes.position!==void 0,m=s.morphAttributes.normal!==void 0,f=s.morphAttributes.color!==void 0,M=s.morphAttributes.position||[],S=s.morphAttributes.normal||[],_=s.morphAttributes.color||[],b=0;g===!0&&(b=1),m===!0&&(b=2),f===!0&&(b=3);let y=s.attributes.position.count*b,T=1;y>e.maxTextureSize&&(T=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let E=new Float32Array(y*T*4*h),w=new po(E,y,T,h);w.type=1015,w.needsUpdate=!0;let x=b*4;for(let A=0;A<h;A++){let U=M[A],N=S[A],G=_[A],O=y*T*4*A;for(let L=0;L<U.count;L++){let k=L*x;g===!0&&(i.fromBufferAttribute(U,L),E[O+k+0]=i.x,E[O+k+1]=i.y,E[O+k+2]=i.z,E[O+k+3]=0),m===!0&&(i.fromBufferAttribute(N,L),E[O+k+4]=i.x,E[O+k+5]=i.y,E[O+k+6]=i.z,E[O+k+7]=0),f===!0&&(i.fromBufferAttribute(G,L),E[O+k+8]=i.x,E[O+k+9]=i.y,E[O+k+10]=i.z,E[O+k+11]=G.itemSize===4?i.w:1)}}d={count:h,texture:w,size:new Ze(y,T)},n.set(s,d),s.addEventListener("dispose",v)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(r,"morphTexture",o.morphTexture,t);else{let v=0;for(let m=0;m<l.length;m++)v+=l[m];let g=s.morphTargetsRelative?1:1-v;c.getUniforms().setValue(r,"morphTargetBaseInfluence",g),c.getUniforms().setValue(r,"morphTargetInfluences",l)}c.getUniforms().setValue(r,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:a}}function Tf(r,e,t,n){let i=new WeakMap;function a(c){let l=n.render.frame,u=c.geometry,h=e.get(c,u);if(i.get(h)!==l&&(e.update(h),i.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",s)===!1&&c.addEventListener("dispose",s),i.get(c)!==l&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;i.get(d)!==l&&(d.update(),i.set(d,l))}return h}function o(){i=new WeakMap}function s(c){let l=c.target;l.removeEventListener("dispose",s),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:a,dispose:o}}var hh=new nr,xc=new Mo(1,1),uh=new po,dh=new Is,ph=new vo,Mc=[],yc=[],Sc=new Float32Array(16),bc=new Float32Array(9),wc=new Float32Array(4);function Bi(r,e,t){let n=r[0];if(n<=0||n>0)return r;let i=e*t,a=Mc[i];if(a===void 0&&(a=new Float32Array(i),Mc[i]=a),e!==0){n.toArray(a,0);for(let o=1,s=0;o!==e;++o)s+=t,r[o].toArray(a,s)}return a}function Pt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function Lt(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function No(r,e){let t=yc[e];t===void 0&&(t=new Int32Array(e),yc[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Ef(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Af(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;r.uniform2fv(this.addr,e),Lt(t,e)}}function Cf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Pt(t,e))return;r.uniform3fv(this.addr,e),Lt(t,e)}}function Rf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;r.uniform4fv(this.addr,e),Lt(t,e)}}function Uf(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,n))return;wc.set(n),r.uniformMatrix2fv(this.addr,!1,wc),Lt(t,n)}}function Df(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,n))return;bc.set(n),r.uniformMatrix3fv(this.addr,!1,bc),Lt(t,n)}}function Pf(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,n))return;Sc.set(n),r.uniformMatrix4fv(this.addr,!1,Sc),Lt(t,n)}}function Lf(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function If(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;r.uniform2iv(this.addr,e),Lt(t,e)}}function Nf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;r.uniform3iv(this.addr,e),Lt(t,e)}}function zf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;r.uniform4iv(this.addr,e),Lt(t,e)}}function Of(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Ff(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;r.uniform2uiv(this.addr,e),Lt(t,e)}}function Bf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;r.uniform3uiv(this.addr,e),Lt(t,e)}}function kf(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;r.uniform4uiv(this.addr,e),Lt(t,e)}}function Vf(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let a;this.type===r.SAMPLER_2D_SHADOW?(xc.compareFunction=515,a=xc):a=hh,t.setTexture2D(e||a,i)}function Gf(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||dh,i)}function Hf(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||ph,i)}function Wf(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||uh,i)}function Xf(r){switch(r){case 5126:return Ef;case 35664:return Af;case 35665:return Cf;case 35666:return Rf;case 35674:return Uf;case 35675:return Df;case 35676:return Pf;case 5124:case 35670:return Lf;case 35667:case 35671:return If;case 35668:case 35672:return Nf;case 35669:case 35673:return zf;case 5125:return Of;case 36294:return Ff;case 36295:return Bf;case 36296:return kf;case 35678:case 36198:case 36298:case 36306:case 35682:return Vf;case 35679:case 36299:case 36307:return Gf;case 35680:case 36300:case 36308:case 36293:return Hf;case 36289:case 36303:case 36311:case 36292:return Wf}}function qf(r,e){r.uniform1fv(this.addr,e)}function jf(r,e){let t=Bi(e,this.size,2);r.uniform2fv(this.addr,t)}function Kf(r,e){let t=Bi(e,this.size,3);r.uniform3fv(this.addr,t)}function Yf(r,e){let t=Bi(e,this.size,4);r.uniform4fv(this.addr,t)}function $f(r,e){let t=Bi(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function Zf(r,e){let t=Bi(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function Jf(r,e){let t=Bi(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function Qf(r,e){r.uniform1iv(this.addr,e)}function em(r,e){r.uniform2iv(this.addr,e)}function tm(r,e){r.uniform3iv(this.addr,e)}function rm(r,e){r.uniform4iv(this.addr,e)}function nm(r,e){r.uniform1uiv(this.addr,e)}function im(r,e){r.uniform2uiv(this.addr,e)}function am(r,e){r.uniform3uiv(this.addr,e)}function om(r,e){r.uniform4uiv(this.addr,e)}function sm(r,e,t){let n=this.cache,i=e.length,a=No(t,i);Pt(n,a)||(r.uniform1iv(this.addr,a),Lt(n,a));for(let o=0;o!==i;++o)t.setTexture2D(e[o]||hh,a[o])}function lm(r,e,t){let n=this.cache,i=e.length,a=No(t,i);Pt(n,a)||(r.uniform1iv(this.addr,a),Lt(n,a));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||dh,a[o])}function cm(r,e,t){let n=this.cache,i=e.length,a=No(t,i);Pt(n,a)||(r.uniform1iv(this.addr,a),Lt(n,a));for(let o=0;o!==i;++o)t.setTextureCube(e[o]||ph,a[o])}function hm(r,e,t){let n=this.cache,i=e.length,a=No(t,i);Pt(n,a)||(r.uniform1iv(this.addr,a),Lt(n,a));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||uh,a[o])}function um(r){switch(r){case 5126:return qf;case 35664:return jf;case 35665:return Kf;case 35666:return Yf;case 35674:return $f;case 35675:return Zf;case 35676:return Jf;case 5124:case 35670:return Qf;case 35667:case 35671:return em;case 35668:case 35672:return tm;case 35669:case 35673:return rm;case 5125:return nm;case 36294:return im;case 36295:return am;case 36296:return om;case 35678:case 36198:case 36298:case 36306:case 35682:return sm;case 35679:case 36299:case 36307:return lm;case 35680:case 36300:case 36308:case 36293:return cm;case 36289:case 36303:case 36311:case 36292:return hm}}var Ks=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Xf(t.type)}},Ys=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=um(t.type)}},$s=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let a=0,o=i.length;a!==o;++a){let s=i[a];s.setValue(e,t[s.id],n)}}},_s=/(\w+)(\])?(\[|\.)?/g;function Tc(r,e){r.seq.push(e),r.map[e.id]=e}function dm(r,e,t){let n=r.name,i=n.length;for(_s.lastIndex=0;;){let a=_s.exec(n),o=_s.lastIndex,s=a[1],c=a[2]==="]",l=a[3];if(c&&(s=s|0),l===void 0||l==="["&&o+2===i){Tc(t,l===void 0?new Ks(s,r,e):new Ys(s,r,e));break}else{let u=t.map[s];u===void 0&&(u=new $s(s),Tc(t,u)),t=u}}}var Ei=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let a=e.getActiveUniform(t,i),o=e.getUniformLocation(t,a.name);dm(a,o,this)}}setValue(e,t,n,i){let a=this.map[t];a!==void 0&&a.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let a=0,o=t.length;a!==o;++a){let s=t[a],c=n[s.id];c.needsUpdate!==!1&&s.setValue(e,c.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,a=e.length;i!==a;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function Ec(r,e,t){let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}var pm=37297,fm=0;function mm(r,e){let t=r.split(`
`),n=[],i=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let o=i;o<a;o++){let s=o+1;n.push(`${s===e?">":" "} ${s}: ${t[o]}`)}return n.join(`
`)}var Ac=new Xe;function gm(r){et._getMatrix(Ac,et.workingColorSpace,r);let e=`mat3( ${Ac.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(r)){case ho:return[e,"LinearTransferOETF"];case ot:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",r),[e,"LinearTransferOETF"]}}function Cc(r,e,t){let n=r.getShaderParameter(e,r.COMPILE_STATUS),i=(r.getShaderInfoLog(e)||"").trim();if(n&&i==="")return"";let a=/ERROR: 0:(\d+)/.exec(i);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+i+`

`+mm(r.getShaderSource(e),o)}else return i}function vm(r,e){let t=gm(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function _m(r,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ya=new F;function xm(){et.getLuminanceCoefficients(Ya);let r=Ya.x.toFixed(4),e=Ya.y.toFixed(4),t=Ya.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Mm(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ea).join(`
`)}function ym(r){let e=[];for(let t in r){let n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Sm(r,e){let t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let a=r.getActiveAttrib(e,i),o=a.name,s=1;a.type===r.FLOAT_MAT2&&(s=2),a.type===r.FLOAT_MAT3&&(s=3),a.type===r.FLOAT_MAT4&&(s=4),t[o]={type:a.type,location:r.getAttribLocation(e,o),locationSize:s}}return t}function ea(r){return r!==""}function Rc(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Uc(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var bm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Zs(r){return r.replace(bm,Tm)}var wm=new Map;function Tm(r,e){let t=qe[e];if(t===void 0){let n=wm.get(e);if(n!==void 0)t=qe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Zs(t)}var Em=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dc(r){return r.replace(Em,Am)}function Am(r,e,t,n){let i="";for(let a=parseInt(e);a<parseInt(t);a++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return i}function Pc(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Cm(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===1?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===2?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===3&&(e="SHADOWMAP_TYPE_VSM"),e}function Rm(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case 301:case 302:e="ENVMAP_TYPE_CUBE";break;case 306:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Um(r){let e="ENVMAP_MODE_REFLECTION";return r.envMap&&r.envMapMode===302&&(e="ENVMAP_MODE_REFRACTION"),e}function Dm(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case 0:e="ENVMAP_BLENDING_MULTIPLY";break;case 1:e="ENVMAP_BLENDING_MIX";break;case 2:e="ENVMAP_BLENDING_ADD";break}return e}function Pm(r){let e=r.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Lm(r,e,t,n){let i=r.getContext(),a=t.defines,o=t.vertexShader,s=t.fragmentShader,c=Cm(t),l=Rm(t),u=Um(t),h=Dm(t),d=Pm(t),p=Mm(t),v=ym(a),g=i.createProgram(),m,f,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ea).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ea).join(`
`),f.length>0&&(f+=`
`)):(m=[Pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ea).join(`
`),f=[Pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?qe.tonemapping_pars_fragment:"",t.toneMapping!==0?_m("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qe.colorspace_pars_fragment,vm("linearToOutputTexel",t.outputColorSpace),xm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ea).join(`
`)),o=Zs(o),o=Rc(o,t),o=Uc(o,t),s=Zs(s),s=Rc(s,t),s=Uc(s,t),o=Dc(o),s=Dc(s),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",t.glslVersion===Hl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Hl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let S=M+m+o,_=M+f+s,b=Ec(i,i.VERTEX_SHADER,S),y=Ec(i,i.FRAGMENT_SHADER,_);i.attachShader(g,b),i.attachShader(g,y),t.index0AttributeName!==void 0?i.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function T(A){if(r.debug.checkShaderErrors){let U=i.getProgramInfoLog(g)||"",N=i.getShaderInfoLog(b)||"",G=i.getShaderInfoLog(y)||"",O=U.trim(),L=N.trim(),k=G.trim(),z=!0,D=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(z=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,g,b,y);else{let B=Cc(i,b,"vertex"),$=Cc(i,y,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+O+`
`+B+`
`+$)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(L===""||k==="")&&(D=!1);D&&(A.diagnostics={runnable:z,programLog:O,vertexShader:{log:L,prefix:m},fragmentShader:{log:k,prefix:f}})}i.deleteShader(b),i.deleteShader(y),E=new Ei(i,g),w=Sm(i,g)}let E;this.getUniforms=function(){return E===void 0&&T(this),E};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=i.getProgramParameter(g,pm)),x},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=fm++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=y,this}var Im=0,Js=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),a=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(a)===!1&&(o.add(a),a.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Qs(e),t.set(e,n)),n}},Qs=class{constructor(e){this.id=Im++,this.code=e,this.usedTimes=0}};function Nm(r,e,t,n,i,a,o){let s=new fo,c=new Js,l=new Set,u=[],h=i.logarithmicDepthBuffer,d=i.vertexTextures,p=i.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(w){return l.add(w),w===0?"uv":`uv${w}`}function m(w,x,A,U,N){let G=U.fog,O=N.geometry,L=w.isMeshStandardMaterial?U.environment:null,k=(w.isMeshStandardMaterial?t:e).get(w.envMap||L),z=k&&k.mapping===306?k.image.height:null,D=v[w.type];w.precision!==null&&(p=i.getMaxPrecision(w.precision),p!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));let B=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,$=B!==void 0?B.length:0,Q=0;O.morphAttributes.position!==void 0&&(Q=1),O.morphAttributes.normal!==void 0&&(Q=2),O.morphAttributes.color!==void 0&&(Q=3);let ne,re,fe,q;if(D){let nt=Br[D];ne=nt.vertexShader,re=nt.fragmentShader}else ne=w.vertexShader,re=w.fragmentShader,c.update(w),fe=c.getVertexShaderID(w),q=c.getFragmentShaderID(w);let Y=r.getRenderTarget(),oe=r.state.buffers.depth.getReversed(),he=N.isInstancedMesh===!0,ge=N.isBatchedMesh===!0,ve=!!w.map,We=!!w.matcap,I=!!k,ze=!!w.aoMap,ke=!!w.lightMap,Ke=!!w.bumpMap,Ae=!!w.normalMap,ut=!!w.displacementMap,Se=!!w.emissiveMap,Ve=!!w.metalnessMap,Tt=!!w.roughnessMap,at=w.anisotropy>0,P=w.clearcoat>0,C=w.dispersion>0,X=w.iridescence>0,Z=w.sheen>0,te=w.transmission>0,J=at&&!!w.anisotropyMap,Pe=P&&!!w.clearcoatMap,ce=P&&!!w.clearcoatNormalMap,De=P&&!!w.clearcoatRoughnessMap,Me=X&&!!w.iridescenceMap,se=X&&!!w.iridescenceThicknessMap,me=Z&&!!w.sheenColorMap,Ge=Z&&!!w.sheenRoughnessMap,Re=!!w.specularMap,pe=!!w.specularColorMap,Ye=!!w.specularIntensityMap,V=te&&!!w.transmissionMap,le=te&&!!w.thicknessMap,ue=!!w.gradientMap,Ce=!!w.alphaMap,ae=w.alphaTest>0,ee=!!w.alphaHash,Ee=!!w.extensions,Ie=0;w.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(Ie=r.toneMapping);let Ct={shaderID:D,shaderType:w.type,shaderName:w.name,vertexShader:ne,fragmentShader:re,defines:w.defines,customVertexShaderID:fe,customFragmentShaderID:q,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:ge,batchingColor:ge&&N._colorsTexture!==null,instancing:he,instancingColor:he&&N.instanceColor!==null,instancingMorph:he&&N.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:Y===null?r.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Ui,alphaToCoverage:!!w.alphaToCoverage,map:ve,matcap:We,envMap:I,envMapMode:I&&k.mapping,envMapCubeUVHeight:z,aoMap:ze,lightMap:ke,bumpMap:Ke,normalMap:Ae,displacementMap:d&&ut,emissiveMap:Se,normalMapObjectSpace:Ae&&w.normalMapType===1,normalMapTangentSpace:Ae&&w.normalMapType===0,metalnessMap:Ve,roughnessMap:Tt,anisotropy:at,anisotropyMap:J,clearcoat:P,clearcoatMap:Pe,clearcoatNormalMap:ce,clearcoatRoughnessMap:De,dispersion:C,iridescence:X,iridescenceMap:Me,iridescenceThicknessMap:se,sheen:Z,sheenColorMap:me,sheenRoughnessMap:Ge,specularMap:Re,specularColorMap:pe,specularIntensityMap:Ye,transmission:te,transmissionMap:V,thicknessMap:le,gradientMap:ue,opaque:w.transparent===!1&&w.blending===1&&w.alphaToCoverage===!1,alphaMap:Ce,alphaTest:ae,alphaHash:ee,combine:w.combine,mapUv:ve&&g(w.map.channel),aoMapUv:ze&&g(w.aoMap.channel),lightMapUv:ke&&g(w.lightMap.channel),bumpMapUv:Ke&&g(w.bumpMap.channel),normalMapUv:Ae&&g(w.normalMap.channel),displacementMapUv:ut&&g(w.displacementMap.channel),emissiveMapUv:Se&&g(w.emissiveMap.channel),metalnessMapUv:Ve&&g(w.metalnessMap.channel),roughnessMapUv:Tt&&g(w.roughnessMap.channel),anisotropyMapUv:J&&g(w.anisotropyMap.channel),clearcoatMapUv:Pe&&g(w.clearcoatMap.channel),clearcoatNormalMapUv:ce&&g(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:De&&g(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&g(w.iridescenceMap.channel),iridescenceThicknessMapUv:se&&g(w.iridescenceThicknessMap.channel),sheenColorMapUv:me&&g(w.sheenColorMap.channel),sheenRoughnessMapUv:Ge&&g(w.sheenRoughnessMap.channel),specularMapUv:Re&&g(w.specularMap.channel),specularColorMapUv:pe&&g(w.specularColorMap.channel),specularIntensityMapUv:Ye&&g(w.specularIntensityMap.channel),transmissionMapUv:V&&g(w.transmissionMap.channel),thicknessMapUv:le&&g(w.thicknessMap.channel),alphaMapUv:Ce&&g(w.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Ae||at),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(ve||Ce),fog:!!G,useFog:w.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:oe,skinning:N.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:Q,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:r.shadowMap.enabled&&A.length>0,shadowMapType:r.shadowMap.type,toneMapping:Ie,decodeVideoTexture:ve&&w.map.isVideoTexture===!0&&et.getTransfer(w.map.colorSpace)===ot,decodeVideoTextureEmissive:Se&&w.emissiveMap.isVideoTexture===!0&&et.getTransfer(w.emissiveMap.colorSpace)===ot,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===2,flipSided:w.side===1,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Ee&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ee&&w.extensions.multiDraw===!0||ge)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Ct.vertexUv1s=l.has(1),Ct.vertexUv2s=l.has(2),Ct.vertexUv3s=l.has(3),l.clear(),Ct}function f(w){let x=[];if(w.shaderID?x.push(w.shaderID):(x.push(w.customVertexShaderID),x.push(w.customFragmentShaderID)),w.defines!==void 0)for(let A in w.defines)x.push(A),x.push(w.defines[A]);return w.isRawShaderMaterial===!1&&(M(x,w),S(x,w),x.push(r.outputColorSpace)),x.push(w.customProgramCacheKey),x.join()}function M(w,x){w.push(x.precision),w.push(x.outputColorSpace),w.push(x.envMapMode),w.push(x.envMapCubeUVHeight),w.push(x.mapUv),w.push(x.alphaMapUv),w.push(x.lightMapUv),w.push(x.aoMapUv),w.push(x.bumpMapUv),w.push(x.normalMapUv),w.push(x.displacementMapUv),w.push(x.emissiveMapUv),w.push(x.metalnessMapUv),w.push(x.roughnessMapUv),w.push(x.anisotropyMapUv),w.push(x.clearcoatMapUv),w.push(x.clearcoatNormalMapUv),w.push(x.clearcoatRoughnessMapUv),w.push(x.iridescenceMapUv),w.push(x.iridescenceThicknessMapUv),w.push(x.sheenColorMapUv),w.push(x.sheenRoughnessMapUv),w.push(x.specularMapUv),w.push(x.specularColorMapUv),w.push(x.specularIntensityMapUv),w.push(x.transmissionMapUv),w.push(x.thicknessMapUv),w.push(x.combine),w.push(x.fogExp2),w.push(x.sizeAttenuation),w.push(x.morphTargetsCount),w.push(x.morphAttributeCount),w.push(x.numDirLights),w.push(x.numPointLights),w.push(x.numSpotLights),w.push(x.numSpotLightMaps),w.push(x.numHemiLights),w.push(x.numRectAreaLights),w.push(x.numDirLightShadows),w.push(x.numPointLightShadows),w.push(x.numSpotLightShadows),w.push(x.numSpotLightShadowsWithMaps),w.push(x.numLightProbes),w.push(x.shadowMapType),w.push(x.toneMapping),w.push(x.numClippingPlanes),w.push(x.numClipIntersection),w.push(x.depthPacking)}function S(w,x){s.disableAll(),x.supportsVertexTextures&&s.enable(0),x.instancing&&s.enable(1),x.instancingColor&&s.enable(2),x.instancingMorph&&s.enable(3),x.matcap&&s.enable(4),x.envMap&&s.enable(5),x.normalMapObjectSpace&&s.enable(6),x.normalMapTangentSpace&&s.enable(7),x.clearcoat&&s.enable(8),x.iridescence&&s.enable(9),x.alphaTest&&s.enable(10),x.vertexColors&&s.enable(11),x.vertexAlphas&&s.enable(12),x.vertexUv1s&&s.enable(13),x.vertexUv2s&&s.enable(14),x.vertexUv3s&&s.enable(15),x.vertexTangents&&s.enable(16),x.anisotropy&&s.enable(17),x.alphaHash&&s.enable(18),x.batching&&s.enable(19),x.dispersion&&s.enable(20),x.batchingColor&&s.enable(21),x.gradientMap&&s.enable(22),w.push(s.mask),s.disableAll(),x.fog&&s.enable(0),x.useFog&&s.enable(1),x.flatShading&&s.enable(2),x.logarithmicDepthBuffer&&s.enable(3),x.reversedDepthBuffer&&s.enable(4),x.skinning&&s.enable(5),x.morphTargets&&s.enable(6),x.morphNormals&&s.enable(7),x.morphColors&&s.enable(8),x.premultipliedAlpha&&s.enable(9),x.shadowMapEnabled&&s.enable(10),x.doubleSided&&s.enable(11),x.flipSided&&s.enable(12),x.useDepthPacking&&s.enable(13),x.dithering&&s.enable(14),x.transmission&&s.enable(15),x.sheen&&s.enable(16),x.opaque&&s.enable(17),x.pointsUvs&&s.enable(18),x.decodeVideoTexture&&s.enable(19),x.decodeVideoTextureEmissive&&s.enable(20),x.alphaToCoverage&&s.enable(21),w.push(s.mask)}function _(w){let x=v[w.type],A;if(x){let U=Br[x];A=zs.clone(U.uniforms)}else A=w.uniforms;return A}function b(w,x){let A;for(let U=0,N=u.length;U<N;U++){let G=u[U];if(G.cacheKey===x){A=G,++A.usedTimes;break}}return A===void 0&&(A=new Lm(r,x,w,a),u.push(A)),A}function y(w){if(--w.usedTimes===0){let x=u.indexOf(w);u[x]=u[u.length-1],u.pop(),w.destroy()}}function T(w){c.remove(w)}function E(){c.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:_,acquireProgram:b,releaseProgram:y,releaseShaderCache:T,programs:u,dispose:E}}function zm(){let r=new WeakMap;function e(o){return r.has(o)}function t(o){let s=r.get(o);return s===void 0&&(s={},r.set(o,s)),s}function n(o){r.delete(o)}function i(o,s,c){r.get(o)[s]=c}function a(){r=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:a}}function Om(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Lc(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Ic(){let r=[],e=0,t=[],n=[],i=[];function a(){e=0,t.length=0,n.length=0,i.length=0}function o(h,d,p,v,g,m){let f=r[e];return f===void 0?(f={id:h.id,object:h,geometry:d,material:p,groupOrder:v,renderOrder:h.renderOrder,z:g,group:m},r[e]=f):(f.id=h.id,f.object=h,f.geometry=d,f.material=p,f.groupOrder=v,f.renderOrder=h.renderOrder,f.z=g,f.group=m),e++,f}function s(h,d,p,v,g,m){let f=o(h,d,p,v,g,m);p.transmission>0?n.push(f):p.transparent===!0?i.push(f):t.push(f)}function c(h,d,p,v,g,m){let f=o(h,d,p,v,g,m);p.transmission>0?n.unshift(f):p.transparent===!0?i.unshift(f):t.unshift(f)}function l(h,d){t.length>1&&t.sort(h||Om),n.length>1&&n.sort(d||Lc),i.length>1&&i.sort(d||Lc)}function u(){for(let h=e,d=r.length;h<d;h++){let p=r[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:a,push:s,unshift:c,finish:u,sort:l}}function Fm(){let r=new WeakMap;function e(n,i){let a=r.get(n),o;return a===void 0?(o=new Ic,r.set(n,[o])):i>=a.length?(o=new Ic,a.push(o)):o=a[i],o}function t(){r=new WeakMap}return{get:e,dispose:t}}function Bm(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new xe};break;case"SpotLight":t={position:new F,direction:new F,color:new xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new xe,groundColor:new xe};break;case"RectAreaLight":t={color:new xe,position:new F,halfWidth:new F,halfHeight:new F};break}return r[e.id]=t,t}}}function km(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}var Vm=0;function Gm(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function Hm(r){let e=new Bm,t=km(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new F);let i=new F,a=new rt,o=new rt;function s(l){let u=0,h=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let p=0,v=0,g=0,m=0,f=0,M=0,S=0,_=0,b=0,y=0,T=0;l.sort(Gm);for(let w=0,x=l.length;w<x;w++){let A=l[w],U=A.color,N=A.intensity,G=A.distance,O=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)u+=U.r*N,h+=U.g*N,d+=U.b*N;else if(A.isLightProbe){for(let L=0;L<9;L++)n.probe[L].addScaledVector(A.sh.coefficients[L],N);T++}else if(A.isDirectionalLight){let L=e.get(A);if(L.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let k=A.shadow,z=t.get(A);z.shadowIntensity=k.intensity,z.shadowBias=k.bias,z.shadowNormalBias=k.normalBias,z.shadowRadius=k.radius,z.shadowMapSize=k.mapSize,n.directionalShadow[p]=z,n.directionalShadowMap[p]=O,n.directionalShadowMatrix[p]=A.shadow.matrix,M++}n.directional[p]=L,p++}else if(A.isSpotLight){let L=e.get(A);L.position.setFromMatrixPosition(A.matrixWorld),L.color.copy(U).multiplyScalar(N),L.distance=G,L.coneCos=Math.cos(A.angle),L.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),L.decay=A.decay,n.spot[g]=L;let k=A.shadow;if(A.map&&(n.spotLightMap[b]=A.map,b++,k.updateMatrices(A),A.castShadow&&y++),n.spotLightMatrix[g]=k.matrix,A.castShadow){let z=t.get(A);z.shadowIntensity=k.intensity,z.shadowBias=k.bias,z.shadowNormalBias=k.normalBias,z.shadowRadius=k.radius,z.shadowMapSize=k.mapSize,n.spotShadow[g]=z,n.spotShadowMap[g]=O,_++}g++}else if(A.isRectAreaLight){let L=e.get(A);L.color.copy(U).multiplyScalar(N),L.halfWidth.set(A.width*.5,0,0),L.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=L,m++}else if(A.isPointLight){let L=e.get(A);if(L.color.copy(A.color).multiplyScalar(A.intensity),L.distance=A.distance,L.decay=A.decay,A.castShadow){let k=A.shadow,z=t.get(A);z.shadowIntensity=k.intensity,z.shadowBias=k.bias,z.shadowNormalBias=k.normalBias,z.shadowRadius=k.radius,z.shadowMapSize=k.mapSize,z.shadowCameraNear=k.camera.near,z.shadowCameraFar=k.camera.far,n.pointShadow[v]=z,n.pointShadowMap[v]=O,n.pointShadowMatrix[v]=A.shadow.matrix,S++}n.point[v]=L,v++}else if(A.isHemisphereLight){let L=e.get(A);L.skyColor.copy(A.color).multiplyScalar(N),L.groundColor.copy(A.groundColor).multiplyScalar(N),n.hemi[f]=L,f++}}m>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=de.LTC_FLOAT_1,n.rectAreaLTC2=de.LTC_FLOAT_2):(n.rectAreaLTC1=de.LTC_HALF_1,n.rectAreaLTC2=de.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let E=n.hash;(E.directionalLength!==p||E.pointLength!==v||E.spotLength!==g||E.rectAreaLength!==m||E.hemiLength!==f||E.numDirectionalShadows!==M||E.numPointShadows!==S||E.numSpotShadows!==_||E.numSpotMaps!==b||E.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=g,n.rectArea.length=m,n.point.length=v,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=_+b-y,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=y,n.numLightProbes=T,E.directionalLength=p,E.pointLength=v,E.spotLength=g,E.rectAreaLength=m,E.hemiLength=f,E.numDirectionalShadows=M,E.numPointShadows=S,E.numSpotShadows=_,E.numSpotMaps=b,E.numLightProbes=T,n.version=Vm++)}function c(l,u){let h=0,d=0,p=0,v=0,g=0,m=u.matrixWorldInverse;for(let f=0,M=l.length;f<M;f++){let S=l[f];if(S.isDirectionalLight){let _=n.directional[h];_.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),h++}else if(S.isSpotLight){let _=n.spot[p];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),p++}else if(S.isRectAreaLight){let _=n.rectArea[v];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),o.identity(),a.copy(S.matrixWorld),a.premultiply(m),o.extractRotation(a),_.halfWidth.set(S.width*.5,0,0),_.halfHeight.set(0,S.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),v++}else if(S.isPointLight){let _=n.point[d];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),d++}else if(S.isHemisphereLight){let _=n.hemi[g];_.direction.setFromMatrixPosition(S.matrixWorld),_.direction.transformDirection(m),g++}}}return{setup:s,setupView:c,state:n}}function Nc(r){let e=new Hm(r),t=[],n=[];function i(u){l.camera=u,t.length=0,n.length=0}function a(u){t.push(u)}function o(u){n.push(u)}function s(){e.setup(t)}function c(u){e.setupView(t,u)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:s,setupLightsView:c,pushLight:a,pushShadow:o}}function Wm(r){let e=new WeakMap;function t(i,a=0){let o=e.get(i),s;return o===void 0?(s=new Nc(r),e.set(i,[s])):a>=o.length?(s=new Nc(r),o.push(s)):s=o[a],s}function n(){e=new WeakMap}return{get:t,dispose:n}}var Xm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,qm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function jm(r,e,t){let n=new Pi,i=new Ze,a=new Ze,o=new Mt,s=new Hs({depthPacking:3201}),c=new Ws,l={},u=t.maxTextureSize,h={0:1,1:0,2:2},d=new ir({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:Xm,fragmentShader:qm}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let v=new it;v.setAttribute("position",new wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new ct(v,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let f=this.type;this.render=function(y,T,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||y.length===0)return;let w=r.getRenderTarget(),x=r.getActiveCubeFace(),A=r.getActiveMipmapLevel(),U=r.state;U.setBlending(0),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let N=f!==3&&this.type===3,G=f===3&&this.type!==3;for(let O=0,L=y.length;O<L;O++){let k=y[O],z=k.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",k,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let D=z.getFrameExtents();if(i.multiply(D),a.copy(z.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/D.x),i.x=a.x*D.x,z.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/D.y),i.y=a.y*D.y,z.mapSize.y=a.y)),z.map===null||N===!0||G===!0){let $=this.type!==3?{minFilter:1003,magFilter:1003}:{};z.map!==null&&z.map.dispose(),z.map=new Wr(i.x,i.y,$),z.map.texture.name=k.name+".shadowMap",z.camera.updateProjectionMatrix()}r.setRenderTarget(z.map),r.clear();let B=z.getViewportCount();for(let $=0;$<B;$++){let Q=z.getViewport($);o.set(a.x*Q.x,a.y*Q.y,a.x*Q.z,a.y*Q.w),U.viewport(o),z.updateMatrices(k,$),n=z.getFrustum(),_(T,E,z.camera,k,this.type)}z.isPointLightShadow!==!0&&this.type===3&&M(z,E),z.needsUpdate=!1}f=this.type,m.needsUpdate=!1,r.setRenderTarget(w,x,A)};function M(y,T){let E=e.update(g);d.defines.VSM_SAMPLES!==y.blurSamples&&(d.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new Wr(i.x,i.y)),d.uniforms.shadow_pass.value=y.map.texture,d.uniforms.resolution.value=y.mapSize,d.uniforms.radius.value=y.radius,r.setRenderTarget(y.mapPass),r.clear(),r.renderBufferDirect(T,null,E,d,g,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value=y.mapSize,p.uniforms.radius.value=y.radius,r.setRenderTarget(y.map),r.clear(),r.renderBufferDirect(T,null,E,p,g,null)}function S(y,T,E,w){let x=null,A=E.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(A!==void 0)x=A;else if(x=E.isPointLight===!0?c:s,r.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let U=x.uuid,N=T.uuid,G=l[U];G===void 0&&(G={},l[U]=G);let O=G[N];O===void 0&&(O=x.clone(),G[N]=O,T.addEventListener("dispose",b)),x=O}if(x.visible=T.visible,x.wireframe=T.wireframe,w===3?x.side=T.shadowSide!==null?T.shadowSide:T.side:x.side=T.shadowSide!==null?T.shadowSide:h[T.side],x.alphaMap=T.alphaMap,x.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,x.map=T.map,x.clipShadows=T.clipShadows,x.clippingPlanes=T.clippingPlanes,x.clipIntersection=T.clipIntersection,x.displacementMap=T.displacementMap,x.displacementScale=T.displacementScale,x.displacementBias=T.displacementBias,x.wireframeLinewidth=T.wireframeLinewidth,x.linewidth=T.linewidth,E.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let U=r.properties.get(x);U.light=E}return x}function _(y,T,E,w,x){if(y.visible===!1)return;if(y.layers.test(T.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&x===3)&&(!y.frustumCulled||n.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,y.matrixWorld);let U=e.update(y),N=y.material;if(Array.isArray(N)){let G=U.groups;for(let O=0,L=G.length;O<L;O++){let k=G[O],z=N[k.materialIndex];if(z&&z.visible){let D=S(y,z,w,x);y.onBeforeShadow(r,y,T,E,U,D,k),r.renderBufferDirect(E,null,U,D,y,k),y.onAfterShadow(r,y,T,E,U,D,k)}}}else if(N.visible){let G=S(y,N,w,x);y.onBeforeShadow(r,y,T,E,U,G,null),r.renderBufferDirect(E,null,U,G,y,null),y.onAfterShadow(r,y,T,E,U,G,null)}}let A=y.children;for(let U=0,N=A.length;U<N;U++)_(A[U],T,E,w,x)}function b(y){y.target.removeEventListener("dispose",b);for(let T in l){let E=l[T],w=y.target.uuid;w in E&&(E[w].dispose(),delete E[w])}}}var Km={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Ym(r,e){function t(){let V=!1,le=new Mt,ue=null,Ce=new Mt(0,0,0,0);return{setMask:function(ae){ue!==ae&&!V&&(r.colorMask(ae,ae,ae,ae),ue=ae)},setLocked:function(ae){V=ae},setClear:function(ae,ee,Ee,Ie,Ct){Ct===!0&&(ae*=Ie,ee*=Ie,Ee*=Ie),le.set(ae,ee,Ee,Ie),Ce.equals(le)===!1&&(r.clearColor(ae,ee,Ee,Ie),Ce.copy(le))},reset:function(){V=!1,ue=null,Ce.set(-1,0,0,0)}}}function n(){let V=!1,le=!1,ue=null,Ce=null,ae=null;return{setReversed:function(ee){if(le!==ee){let Ee=e.get("EXT_clip_control");ee?Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.ZERO_TO_ONE_EXT):Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.NEGATIVE_ONE_TO_ONE_EXT),le=ee;let Ie=ae;ae=null,this.setClear(Ie)}},getReversed:function(){return le},setTest:function(ee){ee?Y(r.DEPTH_TEST):oe(r.DEPTH_TEST)},setMask:function(ee){ue!==ee&&!V&&(r.depthMask(ee),ue=ee)},setFunc:function(ee){if(le&&(ee=Km[ee]),Ce!==ee){switch(ee){case 0:r.depthFunc(r.NEVER);break;case 1:r.depthFunc(r.ALWAYS);break;case 2:r.depthFunc(r.LESS);break;case 3:r.depthFunc(r.LEQUAL);break;case 4:r.depthFunc(r.EQUAL);break;case 5:r.depthFunc(r.GEQUAL);break;case 6:r.depthFunc(r.GREATER);break;case 7:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}Ce=ee}},setLocked:function(ee){V=ee},setClear:function(ee){ae!==ee&&(le&&(ee=1-ee),r.clearDepth(ee),ae=ee)},reset:function(){V=!1,ue=null,Ce=null,ae=null,le=!1}}}function i(){let V=!1,le=null,ue=null,Ce=null,ae=null,ee=null,Ee=null,Ie=null,Ct=null;return{setTest:function(nt){V||(nt?Y(r.STENCIL_TEST):oe(r.STENCIL_TEST))},setMask:function(nt){le!==nt&&!V&&(r.stencilMask(nt),le=nt)},setFunc:function(nt,qr,zr){(ue!==nt||Ce!==qr||ae!==zr)&&(r.stencilFunc(nt,qr,zr),ue=nt,Ce=qr,ae=zr)},setOp:function(nt,qr,zr){(ee!==nt||Ee!==qr||Ie!==zr)&&(r.stencilOp(nt,qr,zr),ee=nt,Ee=qr,Ie=zr)},setLocked:function(nt){V=nt},setClear:function(nt){Ct!==nt&&(r.clearStencil(nt),Ct=nt)},reset:function(){V=!1,le=null,ue=null,Ce=null,ae=null,ee=null,Ee=null,Ie=null,Ct=null}}}let a=new t,o=new n,s=new i,c=new WeakMap,l=new WeakMap,u={},h={},d=new WeakMap,p=[],v=null,g=!1,m=null,f=null,M=null,S=null,_=null,b=null,y=null,T=new xe(0,0,0),E=0,w=!1,x=null,A=null,U=null,N=null,G=null,O=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),L=!1,k=0,z=r.getParameter(r.VERSION);z.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(z)[1]),L=k>=1):z.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),L=k>=2);let D=null,B={},$=r.getParameter(r.SCISSOR_BOX),Q=r.getParameter(r.VIEWPORT),ne=new Mt().fromArray($),re=new Mt().fromArray(Q);function fe(V,le,ue,Ce){let ae=new Uint8Array(4),ee=r.createTexture();r.bindTexture(V,ee),r.texParameteri(V,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(V,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Ee=0;Ee<ue;Ee++)V===r.TEXTURE_3D||V===r.TEXTURE_2D_ARRAY?r.texImage3D(le,0,r.RGBA,1,1,Ce,0,r.RGBA,r.UNSIGNED_BYTE,ae):r.texImage2D(le+Ee,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,ae);return ee}let q={};q[r.TEXTURE_2D]=fe(r.TEXTURE_2D,r.TEXTURE_2D,1),q[r.TEXTURE_CUBE_MAP]=fe(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[r.TEXTURE_2D_ARRAY]=fe(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),q[r.TEXTURE_3D]=fe(r.TEXTURE_3D,r.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),Y(r.DEPTH_TEST),o.setFunc(3),Ke(!1),Ae(1),Y(r.CULL_FACE),ze(0);function Y(V){u[V]!==!0&&(r.enable(V),u[V]=!0)}function oe(V){u[V]!==!1&&(r.disable(V),u[V]=!1)}function he(V,le){return h[V]!==le?(r.bindFramebuffer(V,le),h[V]=le,V===r.DRAW_FRAMEBUFFER&&(h[r.FRAMEBUFFER]=le),V===r.FRAMEBUFFER&&(h[r.DRAW_FRAMEBUFFER]=le),!0):!1}function ge(V,le){let ue=p,Ce=!1;if(V){ue=d.get(le),ue===void 0&&(ue=[],d.set(le,ue));let ae=V.textures;if(ue.length!==ae.length||ue[0]!==r.COLOR_ATTACHMENT0){for(let ee=0,Ee=ae.length;ee<Ee;ee++)ue[ee]=r.COLOR_ATTACHMENT0+ee;ue.length=ae.length,Ce=!0}}else ue[0]!==r.BACK&&(ue[0]=r.BACK,Ce=!0);Ce&&r.drawBuffers(ue)}function ve(V){return v!==V?(r.useProgram(V),v=V,!0):!1}let We={100:r.FUNC_ADD,101:r.FUNC_SUBTRACT,102:r.FUNC_REVERSE_SUBTRACT};We[103]=r.MIN,We[104]=r.MAX;let I={200:r.ZERO,201:r.ONE,202:r.SRC_COLOR,204:r.SRC_ALPHA,210:r.SRC_ALPHA_SATURATE,208:r.DST_COLOR,206:r.DST_ALPHA,203:r.ONE_MINUS_SRC_COLOR,205:r.ONE_MINUS_SRC_ALPHA,209:r.ONE_MINUS_DST_COLOR,207:r.ONE_MINUS_DST_ALPHA,211:r.CONSTANT_COLOR,212:r.ONE_MINUS_CONSTANT_COLOR,213:r.CONSTANT_ALPHA,214:r.ONE_MINUS_CONSTANT_ALPHA};function ze(V,le,ue,Ce,ae,ee,Ee,Ie,Ct,nt){if(V===0){g===!0&&(oe(r.BLEND),g=!1);return}if(g===!1&&(Y(r.BLEND),g=!0),V!==5){if(V!==m||nt!==w){if((f!==100||_!==100)&&(r.blendEquation(r.FUNC_ADD),f=100,_=100),nt)switch(V){case 1:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFunc(r.ONE,r.ONE);break;case 3:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case 4:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case 1:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case 3:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}M=null,S=null,b=null,y=null,T.set(0,0,0),E=0,m=V,w=nt}return}ae=ae||le,ee=ee||ue,Ee=Ee||Ce,(le!==f||ae!==_)&&(r.blendEquationSeparate(We[le],We[ae]),f=le,_=ae),(ue!==M||Ce!==S||ee!==b||Ee!==y)&&(r.blendFuncSeparate(I[ue],I[Ce],I[ee],I[Ee]),M=ue,S=Ce,b=ee,y=Ee),(Ie.equals(T)===!1||Ct!==E)&&(r.blendColor(Ie.r,Ie.g,Ie.b,Ct),T.copy(Ie),E=Ct),m=V,w=!1}function ke(V,le){V.side===2?oe(r.CULL_FACE):Y(r.CULL_FACE);let ue=V.side===1;le&&(ue=!ue),Ke(ue),V.blending===1&&V.transparent===!1?ze(0):ze(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),o.setFunc(V.depthFunc),o.setTest(V.depthTest),o.setMask(V.depthWrite),a.setMask(V.colorWrite);let Ce=V.stencilWrite;s.setTest(Ce),Ce&&(s.setMask(V.stencilWriteMask),s.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),s.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),Se(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?Y(r.SAMPLE_ALPHA_TO_COVERAGE):oe(r.SAMPLE_ALPHA_TO_COVERAGE)}function Ke(V){x!==V&&(V?r.frontFace(r.CW):r.frontFace(r.CCW),x=V)}function Ae(V){V!==0?(Y(r.CULL_FACE),V!==A&&(V===1?r.cullFace(r.BACK):V===2?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):oe(r.CULL_FACE),A=V}function ut(V){V!==U&&(L&&r.lineWidth(V),U=V)}function Se(V,le,ue){V?(Y(r.POLYGON_OFFSET_FILL),(N!==le||G!==ue)&&(r.polygonOffset(le,ue),N=le,G=ue)):oe(r.POLYGON_OFFSET_FILL)}function Ve(V){V?Y(r.SCISSOR_TEST):oe(r.SCISSOR_TEST)}function Tt(V){V===void 0&&(V=r.TEXTURE0+O-1),D!==V&&(r.activeTexture(V),D=V)}function at(V,le,ue){ue===void 0&&(D===null?ue=r.TEXTURE0+O-1:ue=D);let Ce=B[ue];Ce===void 0&&(Ce={type:void 0,texture:void 0},B[ue]=Ce),(Ce.type!==V||Ce.texture!==le)&&(D!==ue&&(r.activeTexture(ue),D=ue),r.bindTexture(V,le||q[V]),Ce.type=V,Ce.texture=le)}function P(){let V=B[D];V!==void 0&&V.type!==void 0&&(r.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function C(){try{r.compressedTexImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function X(){try{r.compressedTexImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Z(){try{r.texSubImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function te(){try{r.texSubImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function J(){try{r.compressedTexSubImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Pe(){try{r.compressedTexSubImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ce(){try{r.texStorage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function De(){try{r.texStorage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Me(){try{r.texImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function se(){try{r.texImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function me(V){ne.equals(V)===!1&&(r.scissor(V.x,V.y,V.z,V.w),ne.copy(V))}function Ge(V){re.equals(V)===!1&&(r.viewport(V.x,V.y,V.z,V.w),re.copy(V))}function Re(V,le){let ue=l.get(le);ue===void 0&&(ue=new WeakMap,l.set(le,ue));let Ce=ue.get(V);Ce===void 0&&(Ce=r.getUniformBlockIndex(le,V.name),ue.set(V,Ce))}function pe(V,le){let ue=l.get(le).get(V);c.get(le)!==ue&&(r.uniformBlockBinding(le,ue,V.__bindingPointIndex),c.set(le,ue))}function Ye(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),o.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),u={},D=null,B={},h={},d=new WeakMap,p=[],v=null,g=!1,m=null,f=null,M=null,S=null,_=null,b=null,y=null,T=new xe(0,0,0),E=0,w=!1,x=null,A=null,U=null,N=null,G=null,ne.set(0,0,r.canvas.width,r.canvas.height),re.set(0,0,r.canvas.width,r.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:Y,disable:oe,bindFramebuffer:he,drawBuffers:ge,useProgram:ve,setBlending:ze,setMaterial:ke,setFlipSided:Ke,setCullFace:Ae,setLineWidth:ut,setPolygonOffset:Se,setScissorTest:Ve,activeTexture:Tt,bindTexture:at,unbindTexture:P,compressedTexImage2D:C,compressedTexImage3D:X,texImage2D:Me,texImage3D:se,updateUBOMapping:Re,uniformBlockBinding:pe,texStorage2D:ce,texStorage3D:De,texSubImage2D:Z,texSubImage3D:te,compressedTexSubImage2D:J,compressedTexSubImage3D:Pe,scissor:me,viewport:Ge,reset:Ye}}function $m(r,e,t,n,i,a,o){let s=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ze,u=new WeakMap,h,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(P,C){return p?new OffscreenCanvas(P,C):uo("canvas")}function g(P,C,X){let Z=1,te=at(P);if((te.width>X||te.height>X)&&(Z=X/Math.max(te.width,te.height)),Z<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let J=Math.floor(Z*te.width),Pe=Math.floor(Z*te.height);h===void 0&&(h=v(J,Pe));let ce=C?v(J,Pe):h;return ce.width=J,ce.height=Pe,ce.getContext("2d").drawImage(P,0,0,J,Pe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+J+"x"+Pe+")."),ce}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),P;return P}function m(P){return P.generateMipmaps}function f(P){r.generateMipmap(P)}function M(P){return P.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?r.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function S(P,C,X,Z,te=!1){if(P!==null){if(r[P]!==void 0)return r[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let J=C;if(C===r.RED&&(X===r.FLOAT&&(J=r.R32F),X===r.HALF_FLOAT&&(J=r.R16F),X===r.UNSIGNED_BYTE&&(J=r.R8)),C===r.RED_INTEGER&&(X===r.UNSIGNED_BYTE&&(J=r.R8UI),X===r.UNSIGNED_SHORT&&(J=r.R16UI),X===r.UNSIGNED_INT&&(J=r.R32UI),X===r.BYTE&&(J=r.R8I),X===r.SHORT&&(J=r.R16I),X===r.INT&&(J=r.R32I)),C===r.RG&&(X===r.FLOAT&&(J=r.RG32F),X===r.HALF_FLOAT&&(J=r.RG16F),X===r.UNSIGNED_BYTE&&(J=r.RG8)),C===r.RG_INTEGER&&(X===r.UNSIGNED_BYTE&&(J=r.RG8UI),X===r.UNSIGNED_SHORT&&(J=r.RG16UI),X===r.UNSIGNED_INT&&(J=r.RG32UI),X===r.BYTE&&(J=r.RG8I),X===r.SHORT&&(J=r.RG16I),X===r.INT&&(J=r.RG32I)),C===r.RGB_INTEGER&&(X===r.UNSIGNED_BYTE&&(J=r.RGB8UI),X===r.UNSIGNED_SHORT&&(J=r.RGB16UI),X===r.UNSIGNED_INT&&(J=r.RGB32UI),X===r.BYTE&&(J=r.RGB8I),X===r.SHORT&&(J=r.RGB16I),X===r.INT&&(J=r.RGB32I)),C===r.RGBA_INTEGER&&(X===r.UNSIGNED_BYTE&&(J=r.RGBA8UI),X===r.UNSIGNED_SHORT&&(J=r.RGBA16UI),X===r.UNSIGNED_INT&&(J=r.RGBA32UI),X===r.BYTE&&(J=r.RGBA8I),X===r.SHORT&&(J=r.RGBA16I),X===r.INT&&(J=r.RGBA32I)),C===r.RGB&&(X===r.UNSIGNED_INT_5_9_9_9_REV&&(J=r.RGB9_E5),X===r.UNSIGNED_INT_10F_11F_11F_REV&&(J=r.R11F_G11F_B10F)),C===r.RGBA){let Pe=te?ho:et.getTransfer(Z);X===r.FLOAT&&(J=r.RGBA32F),X===r.HALF_FLOAT&&(J=r.RGBA16F),X===r.UNSIGNED_BYTE&&(J=Pe===ot?r.SRGB8_ALPHA8:r.RGBA8),X===r.UNSIGNED_SHORT_4_4_4_4&&(J=r.RGBA4),X===r.UNSIGNED_SHORT_5_5_5_1&&(J=r.RGB5_A1)}return(J===r.R16F||J===r.R32F||J===r.RG16F||J===r.RG32F||J===r.RGBA16F||J===r.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function _(P,C){let X;return P?C===null||C===1014||C===1020?X=r.DEPTH24_STENCIL8:C===1015?X=r.DEPTH32F_STENCIL8:C===1012&&(X=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===1014||C===1020?X=r.DEPTH_COMPONENT24:C===1015?X=r.DEPTH_COMPONENT32F:C===1012&&(X=r.DEPTH_COMPONENT16),X}function b(P,C){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==1003&&P.minFilter!==1006?Math.log2(Math.max(C.width,C.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?C.mipmaps.length:1}function y(P){let C=P.target;C.removeEventListener("dispose",y),E(C),C.isVideoTexture&&u.delete(C)}function T(P){let C=P.target;C.removeEventListener("dispose",T),x(C)}function E(P){let C=n.get(P);if(C.__webglInit===void 0)return;let X=P.source,Z=d.get(X);if(Z){let te=Z[C.__cacheKey];te.usedTimes--,te.usedTimes===0&&w(P),Object.keys(Z).length===0&&d.delete(X)}n.remove(P)}function w(P){let C=n.get(P);r.deleteTexture(C.__webglTexture);let X=P.source,Z=d.get(X);delete Z[C.__cacheKey],o.memory.textures--}function x(P){let C=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(C.__webglFramebuffer[Z]))for(let te=0;te<C.__webglFramebuffer[Z].length;te++)r.deleteFramebuffer(C.__webglFramebuffer[Z][te]);else r.deleteFramebuffer(C.__webglFramebuffer[Z]);C.__webglDepthbuffer&&r.deleteRenderbuffer(C.__webglDepthbuffer[Z])}else{if(Array.isArray(C.__webglFramebuffer))for(let Z=0;Z<C.__webglFramebuffer.length;Z++)r.deleteFramebuffer(C.__webglFramebuffer[Z]);else r.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&r.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&r.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let Z=0;Z<C.__webglColorRenderbuffer.length;Z++)C.__webglColorRenderbuffer[Z]&&r.deleteRenderbuffer(C.__webglColorRenderbuffer[Z]);C.__webglDepthRenderbuffer&&r.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let X=P.textures;for(let Z=0,te=X.length;Z<te;Z++){let J=n.get(X[Z]);J.__webglTexture&&(r.deleteTexture(J.__webglTexture),o.memory.textures--),n.remove(X[Z])}n.remove(P)}let A=0;function U(){A=0}function N(){let P=A;return P>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+i.maxTextures),A+=1,P}function G(P){let C=[];return C.push(P.wrapS),C.push(P.wrapT),C.push(P.wrapR||0),C.push(P.magFilter),C.push(P.minFilter),C.push(P.anisotropy),C.push(P.internalFormat),C.push(P.format),C.push(P.type),C.push(P.generateMipmaps),C.push(P.premultiplyAlpha),C.push(P.flipY),C.push(P.unpackAlignment),C.push(P.colorSpace),C.join()}function O(P,C){let X=n.get(P);if(P.isVideoTexture&&Ve(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&X.__version!==P.version){let Z=P.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(X,P,C);return}}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(r.TEXTURE_2D,X.__webglTexture,r.TEXTURE0+C)}function L(P,C){let X=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){q(X,P,C);return}t.bindTexture(r.TEXTURE_2D_ARRAY,X.__webglTexture,r.TEXTURE0+C)}function k(P,C){let X=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){q(X,P,C);return}t.bindTexture(r.TEXTURE_3D,X.__webglTexture,r.TEXTURE0+C)}function z(P,C){let X=n.get(P);if(P.version>0&&X.__version!==P.version){Y(X,P,C);return}t.bindTexture(r.TEXTURE_CUBE_MAP,X.__webglTexture,r.TEXTURE0+C)}let D={1e3:r.REPEAT,1001:r.CLAMP_TO_EDGE,1002:r.MIRRORED_REPEAT},B={1003:r.NEAREST,1004:r.NEAREST_MIPMAP_NEAREST,1005:r.NEAREST_MIPMAP_LINEAR,1006:r.LINEAR,1007:r.LINEAR_MIPMAP_NEAREST,1008:r.LINEAR_MIPMAP_LINEAR},$={512:r.NEVER,519:r.ALWAYS,513:r.LESS,515:r.LEQUAL,514:r.EQUAL,518:r.GEQUAL,516:r.GREATER,517:r.NOTEQUAL};function Q(P,C){if(C.type===1015&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===1006||C.magFilter===1007||C.magFilter===1005||C.magFilter===1008||C.minFilter===1006||C.minFilter===1007||C.minFilter===1005||C.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(P,r.TEXTURE_WRAP_S,D[C.wrapS]),r.texParameteri(P,r.TEXTURE_WRAP_T,D[C.wrapT]),(P===r.TEXTURE_3D||P===r.TEXTURE_2D_ARRAY)&&r.texParameteri(P,r.TEXTURE_WRAP_R,D[C.wrapR]),r.texParameteri(P,r.TEXTURE_MAG_FILTER,B[C.magFilter]),r.texParameteri(P,r.TEXTURE_MIN_FILTER,B[C.minFilter]),C.compareFunction&&(r.texParameteri(P,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(P,r.TEXTURE_COMPARE_FUNC,$[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===1003||C.minFilter!==1005&&C.minFilter!==1008||C.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||n.get(C).__currentAnisotropy){let X=e.get("EXT_texture_filter_anisotropic");r.texParameterf(P,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,i.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy}}}function ne(P,C){let X=!1;P.__webglInit===void 0&&(P.__webglInit=!0,C.addEventListener("dispose",y));let Z=C.source,te=d.get(Z);te===void 0&&(te={},d.set(Z,te));let J=G(C);if(J!==P.__cacheKey){te[J]===void 0&&(te[J]={texture:r.createTexture(),usedTimes:0},o.memory.textures++,X=!0),te[J].usedTimes++;let Pe=te[P.__cacheKey];Pe!==void 0&&(te[P.__cacheKey].usedTimes--,Pe.usedTimes===0&&w(C)),P.__cacheKey=J,P.__webglTexture=te[J].texture}return X}function re(P,C,X){return Math.floor(Math.floor(P/X)/C)}function fe(P,C,X,Z){let te=P.updateRanges;if(te.length===0)t.texSubImage2D(r.TEXTURE_2D,0,0,0,C.width,C.height,X,Z,C.data);else{te.sort((Me,se)=>Me.start-se.start);let J=0;for(let Me=1;Me<te.length;Me++){let se=te[J],me=te[Me],Ge=se.start+se.count,Re=re(me.start,C.width,4),pe=re(se.start,C.width,4);me.start<=Ge+1&&Re===pe&&re(me.start+me.count-1,C.width,4)===Re?se.count=Math.max(se.count,me.start+me.count-se.start):(++J,te[J]=me)}te.length=J+1;let Pe=r.getParameter(r.UNPACK_ROW_LENGTH),ce=r.getParameter(r.UNPACK_SKIP_PIXELS),De=r.getParameter(r.UNPACK_SKIP_ROWS);r.pixelStorei(r.UNPACK_ROW_LENGTH,C.width);for(let Me=0,se=te.length;Me<se;Me++){let me=te[Me],Ge=Math.floor(me.start/4),Re=Math.ceil(me.count/4),pe=Ge%C.width,Ye=Math.floor(Ge/C.width),V=Re;r.pixelStorei(r.UNPACK_SKIP_PIXELS,pe),r.pixelStorei(r.UNPACK_SKIP_ROWS,Ye),t.texSubImage2D(r.TEXTURE_2D,0,pe,Ye,V,1,X,Z,C.data)}P.clearUpdateRanges(),r.pixelStorei(r.UNPACK_ROW_LENGTH,Pe),r.pixelStorei(r.UNPACK_SKIP_PIXELS,ce),r.pixelStorei(r.UNPACK_SKIP_ROWS,De)}}function q(P,C,X){let Z=r.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(Z=r.TEXTURE_2D_ARRAY),C.isData3DTexture&&(Z=r.TEXTURE_3D);let te=ne(P,C),J=C.source;t.bindTexture(Z,P.__webglTexture,r.TEXTURE0+X);let Pe=n.get(J);if(J.version!==Pe.__version||te===!0){t.activeTexture(r.TEXTURE0+X);let ce=et.getPrimaries(et.workingColorSpace),De=C.colorSpace===""?null:et.getPrimaries(C.colorSpace),Me=C.colorSpace===""||ce===De?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,C.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,C.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let se=g(C.image,!1,i.maxTextureSize);se=Tt(C,se);let me=a.convert(C.format,C.colorSpace),Ge=a.convert(C.type),Re=S(C.internalFormat,me,Ge,C.colorSpace,C.isVideoTexture);Q(Z,C);let pe,Ye=C.mipmaps,V=C.isVideoTexture!==!0,le=Pe.__version===void 0||te===!0,ue=J.dataReady,Ce=b(C,se);if(C.isDepthTexture)Re=_(C.format===1027,C.type),le&&(V?t.texStorage2D(r.TEXTURE_2D,1,Re,se.width,se.height):t.texImage2D(r.TEXTURE_2D,0,Re,se.width,se.height,0,me,Ge,null));else if(C.isDataTexture)if(Ye.length>0){V&&le&&t.texStorage2D(r.TEXTURE_2D,Ce,Re,Ye[0].width,Ye[0].height);for(let ae=0,ee=Ye.length;ae<ee;ae++)pe=Ye[ae],V?ue&&t.texSubImage2D(r.TEXTURE_2D,ae,0,0,pe.width,pe.height,me,Ge,pe.data):t.texImage2D(r.TEXTURE_2D,ae,Re,pe.width,pe.height,0,me,Ge,pe.data);C.generateMipmaps=!1}else V?(le&&t.texStorage2D(r.TEXTURE_2D,Ce,Re,se.width,se.height),ue&&fe(C,se,me,Ge)):t.texImage2D(r.TEXTURE_2D,0,Re,se.width,se.height,0,me,Ge,se.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){V&&le&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ce,Re,Ye[0].width,Ye[0].height,se.depth);for(let ae=0,ee=Ye.length;ae<ee;ae++)if(pe=Ye[ae],C.format!==1023)if(me!==null)if(V){if(ue)if(C.layerUpdates.size>0){let Ee=dc(pe.width,pe.height,C.format,C.type);for(let Ie of C.layerUpdates){let Ct=pe.data.subarray(Ie*Ee/pe.data.BYTES_PER_ELEMENT,(Ie+1)*Ee/pe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,ae,0,0,Ie,pe.width,pe.height,1,me,Ct)}C.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,ae,0,0,0,pe.width,pe.height,se.depth,me,pe.data)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,ae,Re,pe.width,pe.height,se.depth,0,pe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else V?ue&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,ae,0,0,0,pe.width,pe.height,se.depth,me,Ge,pe.data):t.texImage3D(r.TEXTURE_2D_ARRAY,ae,Re,pe.width,pe.height,se.depth,0,me,Ge,pe.data)}else{V&&le&&t.texStorage2D(r.TEXTURE_2D,Ce,Re,Ye[0].width,Ye[0].height);for(let ae=0,ee=Ye.length;ae<ee;ae++)pe=Ye[ae],C.format!==1023?me!==null?V?ue&&t.compressedTexSubImage2D(r.TEXTURE_2D,ae,0,0,pe.width,pe.height,me,pe.data):t.compressedTexImage2D(r.TEXTURE_2D,ae,Re,pe.width,pe.height,0,pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):V?ue&&t.texSubImage2D(r.TEXTURE_2D,ae,0,0,pe.width,pe.height,me,Ge,pe.data):t.texImage2D(r.TEXTURE_2D,ae,Re,pe.width,pe.height,0,me,Ge,pe.data)}else if(C.isDataArrayTexture)if(V){if(le&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ce,Re,se.width,se.height,se.depth),ue)if(C.layerUpdates.size>0){let ae=dc(se.width,se.height,C.format,C.type);for(let ee of C.layerUpdates){let Ee=se.data.subarray(ee*ae/se.data.BYTES_PER_ELEMENT,(ee+1)*ae/se.data.BYTES_PER_ELEMENT);t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,ee,se.width,se.height,1,me,Ge,Ee)}C.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,me,Ge,se.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,Re,se.width,se.height,se.depth,0,me,Ge,se.data);else if(C.isData3DTexture)V?(le&&t.texStorage3D(r.TEXTURE_3D,Ce,Re,se.width,se.height,se.depth),ue&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,me,Ge,se.data)):t.texImage3D(r.TEXTURE_3D,0,Re,se.width,se.height,se.depth,0,me,Ge,se.data);else if(C.isFramebufferTexture){if(le)if(V)t.texStorage2D(r.TEXTURE_2D,Ce,Re,se.width,se.height);else{let ae=se.width,ee=se.height;for(let Ee=0;Ee<Ce;Ee++)t.texImage2D(r.TEXTURE_2D,Ee,Re,ae,ee,0,me,Ge,null),ae>>=1,ee>>=1}}else if(Ye.length>0){if(V&&le){let ae=at(Ye[0]);t.texStorage2D(r.TEXTURE_2D,Ce,Re,ae.width,ae.height)}for(let ae=0,ee=Ye.length;ae<ee;ae++)pe=Ye[ae],V?ue&&t.texSubImage2D(r.TEXTURE_2D,ae,0,0,me,Ge,pe):t.texImage2D(r.TEXTURE_2D,ae,Re,me,Ge,pe);C.generateMipmaps=!1}else if(V){if(le){let ae=at(se);t.texStorage2D(r.TEXTURE_2D,Ce,Re,ae.width,ae.height)}ue&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,me,Ge,se)}else t.texImage2D(r.TEXTURE_2D,0,Re,me,Ge,se);m(C)&&f(Z),Pe.__version=J.version,C.onUpdate&&C.onUpdate(C)}P.__version=C.version}function Y(P,C,X){if(C.image.length!==6)return;let Z=ne(P,C),te=C.source;t.bindTexture(r.TEXTURE_CUBE_MAP,P.__webglTexture,r.TEXTURE0+X);let J=n.get(te);if(te.version!==J.__version||Z===!0){t.activeTexture(r.TEXTURE0+X);let Pe=et.getPrimaries(et.workingColorSpace),ce=C.colorSpace===""?null:et.getPrimaries(C.colorSpace),De=C.colorSpace===""||Pe===ce?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,C.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,C.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,De);let Me=C.isCompressedTexture||C.image[0].isCompressedTexture,se=C.image[0]&&C.image[0].isDataTexture,me=[];for(let ee=0;ee<6;ee++)!Me&&!se?me[ee]=g(C.image[ee],!0,i.maxCubemapSize):me[ee]=se?C.image[ee].image:C.image[ee],me[ee]=Tt(C,me[ee]);let Ge=me[0],Re=a.convert(C.format,C.colorSpace),pe=a.convert(C.type),Ye=S(C.internalFormat,Re,pe,C.colorSpace),V=C.isVideoTexture!==!0,le=J.__version===void 0||Z===!0,ue=te.dataReady,Ce=b(C,Ge);Q(r.TEXTURE_CUBE_MAP,C);let ae;if(Me){V&&le&&t.texStorage2D(r.TEXTURE_CUBE_MAP,Ce,Ye,Ge.width,Ge.height);for(let ee=0;ee<6;ee++){ae=me[ee].mipmaps;for(let Ee=0;Ee<ae.length;Ee++){let Ie=ae[Ee];C.format!==1023?Re!==null?V?ue&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee,0,0,Ie.width,Ie.height,Re,Ie.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee,Ye,Ie.width,Ie.height,0,Ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?ue&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee,0,0,Ie.width,Ie.height,Re,pe,Ie.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee,Ye,Ie.width,Ie.height,0,Re,pe,Ie.data)}}}else{if(ae=C.mipmaps,V&&le){ae.length>0&&Ce++;let ee=at(me[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,Ce,Ye,ee.width,ee.height)}for(let ee=0;ee<6;ee++)if(se){V?ue&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,me[ee].width,me[ee].height,Re,pe,me[ee].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Ye,me[ee].width,me[ee].height,0,Re,pe,me[ee].data);for(let Ee=0;Ee<ae.length;Ee++){let Ie=ae[Ee].image[ee].image;V?ue&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee+1,0,0,Ie.width,Ie.height,Re,pe,Ie.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee+1,Ye,Ie.width,Ie.height,0,Re,pe,Ie.data)}}else{V?ue&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,Re,pe,me[ee]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Ye,Re,pe,me[ee]);for(let Ee=0;Ee<ae.length;Ee++){let Ie=ae[Ee];V?ue&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee+1,0,0,Re,pe,Ie.image[ee]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Ee+1,Ye,Re,pe,Ie.image[ee])}}}m(C)&&f(r.TEXTURE_CUBE_MAP),J.__version=te.version,C.onUpdate&&C.onUpdate(C)}P.__version=C.version}function oe(P,C,X,Z,te,J){let Pe=a.convert(X.format,X.colorSpace),ce=a.convert(X.type),De=S(X.internalFormat,Pe,ce,X.colorSpace),Me=n.get(C),se=n.get(X);if(se.__renderTarget=C,!Me.__hasExternalTextures){let me=Math.max(1,C.width>>J),Ge=Math.max(1,C.height>>J);te===r.TEXTURE_3D||te===r.TEXTURE_2D_ARRAY?t.texImage3D(te,J,De,me,Ge,C.depth,0,Pe,ce,null):t.texImage2D(te,J,De,me,Ge,0,Pe,ce,null)}t.bindFramebuffer(r.FRAMEBUFFER,P),Se(C)?s.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,te,se.__webglTexture,0,ut(C)):(te===r.TEXTURE_2D||te>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,Z,te,se.__webglTexture,J),t.bindFramebuffer(r.FRAMEBUFFER,null)}function he(P,C,X){if(r.bindRenderbuffer(r.RENDERBUFFER,P),C.depthBuffer){let Z=C.depthTexture,te=Z&&Z.isDepthTexture?Z.type:null,J=_(C.stencilBuffer,te),Pe=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ce=ut(C);Se(C)?s.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ce,J,C.width,C.height):X?r.renderbufferStorageMultisample(r.RENDERBUFFER,ce,J,C.width,C.height):r.renderbufferStorage(r.RENDERBUFFER,J,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,Pe,r.RENDERBUFFER,P)}else{let Z=C.textures;for(let te=0;te<Z.length;te++){let J=Z[te],Pe=a.convert(J.format,J.colorSpace),ce=a.convert(J.type),De=S(J.internalFormat,Pe,ce,J.colorSpace),Me=ut(C);X&&Se(C)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,Me,De,C.width,C.height):Se(C)?s.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Me,De,C.width,C.height):r.renderbufferStorage(r.RENDERBUFFER,De,C.width,C.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function ge(P,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,P),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=n.get(C.depthTexture);X.__renderTarget=C,(!X.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),O(C.depthTexture,0);let Z=X.__webglTexture,te=ut(C);if(C.depthTexture.format===1026)Se(C)?s.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0,te):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0);else if(C.depthTexture.format===1027)Se(C)?s.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0,te):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function ve(P){let C=n.get(P),X=P.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==P.depthTexture){let Z=P.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),Z){let te=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,Z.removeEventListener("dispose",te)};Z.addEventListener("dispose",te),C.__depthDisposeCallback=te}C.__boundDepthTexture=Z}if(P.depthTexture&&!C.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");let Z=P.texture.mipmaps;Z&&Z.length>0?ge(C.__webglFramebuffer[0],P):ge(C.__webglFramebuffer,P)}else if(X){C.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(r.FRAMEBUFFER,C.__webglFramebuffer[Z]),C.__webglDepthbuffer[Z]===void 0)C.__webglDepthbuffer[Z]=r.createRenderbuffer(),he(C.__webglDepthbuffer[Z],P,!1);else{let te=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,J=C.__webglDepthbuffer[Z];r.bindRenderbuffer(r.RENDERBUFFER,J),r.framebufferRenderbuffer(r.FRAMEBUFFER,te,r.RENDERBUFFER,J)}}else{let Z=P.texture.mipmaps;if(Z&&Z.length>0?t.bindFramebuffer(r.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(r.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=r.createRenderbuffer(),he(C.__webglDepthbuffer,P,!1);else{let te=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,J=C.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,J),r.framebufferRenderbuffer(r.FRAMEBUFFER,te,r.RENDERBUFFER,J)}}t.bindFramebuffer(r.FRAMEBUFFER,null)}function We(P,C,X){let Z=n.get(P);C!==void 0&&oe(Z.__webglFramebuffer,P,P.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),X!==void 0&&ve(P)}function I(P){let C=P.texture,X=n.get(P),Z=n.get(C);P.addEventListener("dispose",T);let te=P.textures,J=P.isWebGLCubeRenderTarget===!0,Pe=te.length>1;if(Pe||(Z.__webglTexture===void 0&&(Z.__webglTexture=r.createTexture()),Z.__version=C.version,o.memory.textures++),J){X.__webglFramebuffer=[];for(let ce=0;ce<6;ce++)if(C.mipmaps&&C.mipmaps.length>0){X.__webglFramebuffer[ce]=[];for(let De=0;De<C.mipmaps.length;De++)X.__webglFramebuffer[ce][De]=r.createFramebuffer()}else X.__webglFramebuffer[ce]=r.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){X.__webglFramebuffer=[];for(let ce=0;ce<C.mipmaps.length;ce++)X.__webglFramebuffer[ce]=r.createFramebuffer()}else X.__webglFramebuffer=r.createFramebuffer();if(Pe)for(let ce=0,De=te.length;ce<De;ce++){let Me=n.get(te[ce]);Me.__webglTexture===void 0&&(Me.__webglTexture=r.createTexture(),o.memory.textures++)}if(P.samples>0&&Se(P)===!1){X.__webglMultisampledFramebuffer=r.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let ce=0;ce<te.length;ce++){let De=te[ce];X.__webglColorRenderbuffer[ce]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,X.__webglColorRenderbuffer[ce]);let Me=a.convert(De.format,De.colorSpace),se=a.convert(De.type),me=S(De.internalFormat,Me,se,De.colorSpace,P.isXRRenderTarget===!0),Ge=ut(P);r.renderbufferStorageMultisample(r.RENDERBUFFER,Ge,me,P.width,P.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ce,r.RENDERBUFFER,X.__webglColorRenderbuffer[ce])}r.bindRenderbuffer(r.RENDERBUFFER,null),P.depthBuffer&&(X.__webglDepthRenderbuffer=r.createRenderbuffer(),he(X.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(J){t.bindTexture(r.TEXTURE_CUBE_MAP,Z.__webglTexture),Q(r.TEXTURE_CUBE_MAP,C);for(let ce=0;ce<6;ce++)if(C.mipmaps&&C.mipmaps.length>0)for(let De=0;De<C.mipmaps.length;De++)oe(X.__webglFramebuffer[ce][De],P,C,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+ce,De);else oe(X.__webglFramebuffer[ce],P,C,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0);m(C)&&f(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Pe){for(let ce=0,De=te.length;ce<De;ce++){let Me=te[ce],se=n.get(Me),me=r.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(me=P.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(me,se.__webglTexture),Q(me,Me),oe(X.__webglFramebuffer,P,Me,r.COLOR_ATTACHMENT0+ce,me,0),m(Me)&&f(me)}t.unbindTexture()}else{let ce=r.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ce=P.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(ce,Z.__webglTexture),Q(ce,C),C.mipmaps&&C.mipmaps.length>0)for(let De=0;De<C.mipmaps.length;De++)oe(X.__webglFramebuffer[De],P,C,r.COLOR_ATTACHMENT0,ce,De);else oe(X.__webglFramebuffer,P,C,r.COLOR_ATTACHMENT0,ce,0);m(C)&&f(ce),t.unbindTexture()}P.depthBuffer&&ve(P)}function ze(P){let C=P.textures;for(let X=0,Z=C.length;X<Z;X++){let te=C[X];if(m(te)){let J=M(P),Pe=n.get(te).__webglTexture;t.bindTexture(J,Pe),f(J),t.unbindTexture()}}}let ke=[],Ke=[];function Ae(P){if(P.samples>0){if(Se(P)===!1){let C=P.textures,X=P.width,Z=P.height,te=r.COLOR_BUFFER_BIT,J=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Pe=n.get(P),ce=C.length>1;if(ce)for(let Me=0;Me<C.length;Me++)t.bindFramebuffer(r.FRAMEBUFFER,Pe.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,Pe.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,Pe.__webglMultisampledFramebuffer);let De=P.texture.mipmaps;De&&De.length>0?t.bindFramebuffer(r.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer[0]):t.bindFramebuffer(r.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer);for(let Me=0;Me<C.length;Me++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(te|=r.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(te|=r.STENCIL_BUFFER_BIT)),ce){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,Pe.__webglColorRenderbuffer[Me]);let se=n.get(C[Me]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,se,0)}r.blitFramebuffer(0,0,X,Z,0,0,X,Z,te,r.NEAREST),c===!0&&(ke.length=0,Ke.length=0,ke.push(r.COLOR_ATTACHMENT0+Me),P.depthBuffer&&P.resolveDepthBuffer===!1&&(ke.push(J),Ke.push(J),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,Ke)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ke))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),ce)for(let Me=0;Me<C.length;Me++){t.bindFramebuffer(r.FRAMEBUFFER,Pe.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.RENDERBUFFER,Pe.__webglColorRenderbuffer[Me]);let se=n.get(C[Me]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,Pe.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.TEXTURE_2D,se,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,Pe.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){let C=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[C])}}}function ut(P){return Math.min(i.maxSamples,P.samples)}function Se(P){let C=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function Ve(P){let C=o.render.frame;u.get(P)!==C&&(u.set(P,C),P.update())}function Tt(P,C){let X=P.colorSpace,Z=P.format,te=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||X!==Ui&&X!==""&&(et.getTransfer(X)===ot?(Z!==1023||te!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),C}function at(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=U,this.setTexture2D=O,this.setTexture2DArray=L,this.setTexture3D=k,this.setTextureCube=z,this.rebindTextures=We,this.setupRenderTarget=I,this.updateRenderTargetMipmap=ze,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=Se}function Zm(r,e){function t(n,i=""){let a,o=et.getTransfer(i);if(n===1009)return r.UNSIGNED_BYTE;if(n===1017)return r.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return r.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return r.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return r.BYTE;if(n===1011)return r.SHORT;if(n===1012)return r.UNSIGNED_SHORT;if(n===1013)return r.INT;if(n===1014)return r.UNSIGNED_INT;if(n===1015)return r.FLOAT;if(n===1016)return r.HALF_FLOAT;if(n===1021)return r.ALPHA;if(n===1022)return r.RGB;if(n===1023)return r.RGBA;if(n===1026)return r.DEPTH_COMPONENT;if(n===1027)return r.DEPTH_STENCIL;if(n===1028)return r.RED;if(n===1029)return r.RED_INTEGER;if(n===1030)return r.RG;if(n===1031)return r.RG_INTEGER;if(n===1033)return r.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(o===ot)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===33776)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===33776)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===35840)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===36196||n===37492)return o===ot?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===37496)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===37808)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return o===ot?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===36492)return o===ot?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===36283)return a.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:t}}var Jm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,el=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new yo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ir({vertexShader:Jm,fragmentShader:Qm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ct(new Xr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tl=class extends wn{constructor(e,t){super();let n=this,i=null,a=1,o=null,s="local-floor",c=1,l=null,u=null,h=null,d=null,p=null,v=null,g=typeof XRWebGLBinding<"u",m=new el,f={},M=t.getContextAttributes(),S=null,_=null,b=[],y=[],T=new Ze,E=null,w=new Zt;w.viewport=new Mt;let x=new Zt;x.viewport=new Mt;let A=[w,x],U=new js,N=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Y=b[q];return Y===void 0&&(Y=new sa,b[q]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(q){let Y=b[q];return Y===void 0&&(Y=new sa,b[q]=Y),Y.getGripSpace()},this.getHand=function(q){let Y=b[q];return Y===void 0&&(Y=new sa,b[q]=Y),Y.getHandSpace()};function O(q){let Y=y.indexOf(q.inputSource);if(Y===-1)return;let oe=b[Y];oe!==void 0&&(oe.update(q.inputSource,q.frame,l||o),oe.dispatchEvent({type:q.type,data:q.inputSource}))}function L(){i.removeEventListener("select",O),i.removeEventListener("selectstart",O),i.removeEventListener("selectend",O),i.removeEventListener("squeeze",O),i.removeEventListener("squeezestart",O),i.removeEventListener("squeezeend",O),i.removeEventListener("end",L),i.removeEventListener("inputsourceschange",k);for(let q=0;q<b.length;q++){let Y=y[q];Y!==null&&(y[q]=null,b[q].disconnect(Y))}N=null,G=null,m.reset();for(let q in f)delete f[q];e.setRenderTarget(S),p=null,d=null,h=null,i=null,_=null,fe.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){s=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return h===null&&g&&(h=new XRWebGLBinding(i,t)),h},this.getFrame=function(){return v},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(S=e.getRenderTarget(),i.addEventListener("select",O),i.addEventListener("selectstart",O),i.addEventListener("selectend",O),i.addEventListener("squeeze",O),i.addEventListener("squeezestart",O),i.addEventListener("squeezeend",O),i.addEventListener("end",L),i.addEventListener("inputsourceschange",k),M.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let Y=null,oe=null,he=null;M.depth&&(he=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Y=M.stencil?1027:1026,oe=M.stencil?1020:1014);let ge={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:a};h=this.getBinding(),d=h.createProjectionLayer(ge),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new Wr(d.textureWidth,d.textureHeight,{format:1023,type:1009,depthTexture:new Mo(d.textureWidth,d.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Y={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:a};p=new XRWebGLLayer(i,t,Y),i.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new Wr(p.framebufferWidth,p.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(s),fe.setContext(i),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function k(q){for(let Y=0;Y<q.removed.length;Y++){let oe=q.removed[Y],he=y.indexOf(oe);he>=0&&(y[he]=null,b[he].disconnect(oe))}for(let Y=0;Y<q.added.length;Y++){let oe=q.added[Y],he=y.indexOf(oe);if(he===-1){for(let ve=0;ve<b.length;ve++)if(ve>=y.length){y.push(oe),he=ve;break}else if(y[ve]===null){y[ve]=oe,he=ve;break}if(he===-1)break}let ge=b[he];ge&&ge.connect(oe)}}let z=new F,D=new F;function B(q,Y,oe){z.setFromMatrixPosition(Y.matrixWorld),D.setFromMatrixPosition(oe.matrixWorld);let he=z.distanceTo(D),ge=Y.projectionMatrix.elements,ve=oe.projectionMatrix.elements,We=ge[14]/(ge[10]-1),I=ge[14]/(ge[10]+1),ze=(ge[9]+1)/ge[5],ke=(ge[9]-1)/ge[5],Ke=(ge[8]-1)/ge[0],Ae=(ve[8]+1)/ve[0],ut=We*Ke,Se=We*Ae,Ve=he/(-Ke+Ae),Tt=Ve*-Ke;if(Y.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(Tt),q.translateZ(Ve),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),ge[10]===-1)q.projectionMatrix.copy(Y.projectionMatrix),q.projectionMatrixInverse.copy(Y.projectionMatrixInverse);else{let at=We+Ve,P=I+Ve,C=ut-Tt,X=Se+(he-Tt),Z=ze*I/P*at,te=ke*I/P*at;q.projectionMatrix.makePerspective(C,X,Z,te,at,P),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function $(q,Y){Y===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Y.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let Y=q.near,oe=q.far;m.texture!==null&&(m.depthNear>0&&(Y=m.depthNear),m.depthFar>0&&(oe=m.depthFar)),U.near=x.near=w.near=Y,U.far=x.far=w.far=oe,(N!==U.near||G!==U.far)&&(i.updateRenderState({depthNear:U.near,depthFar:U.far}),N=U.near,G=U.far),U.layers.mask=q.layers.mask|6,w.layers.mask=U.layers.mask&3,x.layers.mask=U.layers.mask&5;let he=q.parent,ge=U.cameras;$(U,he);for(let ve=0;ve<ge.length;ve++)$(ge[ve],he);ge.length===2?B(U,w,x):U.projectionMatrix.copy(w.projectionMatrix),Q(q,U,he)};function Q(q,Y,oe){oe===null?q.matrix.copy(Y.matrixWorld):(q.matrix.copy(oe.matrixWorld),q.matrix.invert(),q.matrix.multiply(Y.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Y.projectionMatrix),q.projectionMatrixInverse.copy(Y.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=da*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(q){c=q,d!==null&&(d.fixedFoveation=q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(q){return f[q]};let ne=null;function re(q,Y){if(u=Y.getViewerPose(l||o),v=Y,u!==null){let oe=u.views;p!==null&&(e.setRenderTargetFramebuffer(_,p.framebuffer),e.setRenderTarget(_));let he=!1;oe.length!==U.cameras.length&&(U.cameras.length=0,he=!0);for(let ve=0;ve<oe.length;ve++){let We=oe[ve],I=null;if(p!==null)I=p.getViewport(We);else{let ke=h.getViewSubImage(d,We);I=ke.viewport,ve===0&&(e.setRenderTargetTextures(_,ke.colorTexture,ke.depthStencilTexture),e.setRenderTarget(_))}let ze=A[ve];ze===void 0&&(ze=new Zt,ze.layers.enable(ve),ze.viewport=new Mt,A[ve]=ze),ze.matrix.fromArray(We.transform.matrix),ze.matrix.decompose(ze.position,ze.quaternion,ze.scale),ze.projectionMatrix.fromArray(We.projectionMatrix),ze.projectionMatrixInverse.copy(ze.projectionMatrix).invert(),ze.viewport.set(I.x,I.y,I.width,I.height),ve===0&&(U.matrix.copy(ze.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),he===!0&&U.cameras.push(ze)}let ge=i.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){h=n.getBinding();let ve=h.getDepthInformation(oe[0]);ve&&ve.isValid&&ve.texture&&m.init(ve,i.renderState)}if(ge&&ge.includes("camera-access")&&g){e.state.unbindTexture(),h=n.getBinding();for(let ve=0;ve<oe.length;ve++){let We=oe[ve].camera;if(We){let I=f[We];I||(I=new yo,f[We]=I);let ze=h.getCameraImage(We);I.sourceTexture=ze}}}}for(let oe=0;oe<b.length;oe++){let he=y[oe],ge=b[oe];he!==null&&ge!==void 0&&ge.update(he,Y,l||o)}ne&&ne(q,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),v=null}let fe=new ch;fe.setAnimationLoop(re),this.setAnimationLoop=function(q){ne=q},this.dispose=function(){}}},zn=new Nr,e0=new rt;function t0(r,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,lh(r)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function i(m,f,M,S,_){f.isMeshBasicMaterial||f.isMeshLambertMaterial?a(m,f):f.isMeshToonMaterial?(a(m,f),h(m,f)):f.isMeshPhongMaterial?(a(m,f),u(m,f)):f.isMeshStandardMaterial?(a(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,_)):f.isMeshMatcapMaterial?(a(m,f),v(m,f)):f.isMeshDepthMaterial?a(m,f):f.isMeshDistanceMaterial?(a(m,f),g(m,f)):f.isMeshNormalMaterial?a(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&s(m,f)):f.isPointsMaterial?c(m,f,M,S):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function a(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===1&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===1&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let M=e.get(f),S=M.envMap,_=M.envMapRotation;S&&(m.envMap.value=S,zn.copy(_),zn.x*=-1,zn.y*=-1,zn.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(zn.y*=-1,zn.z*=-1),m.envMapRotation.value.setFromMatrix4(e0.makeRotationFromEuler(zn)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function s(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,M,S){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*M,m.scale.value=S*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function u(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,M){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===1&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function v(m,f){f.matcap&&(m.matcap.value=f.matcap)}function g(m,f){let M=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function r0(r,e,t,n){let i={},a={},o=[],s=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,S){let _=S.program;n.uniformBlockBinding(M,_)}function l(M,S){let _=i[M.id];_===void 0&&(v(M),_=u(M),i[M.id]=_,M.addEventListener("dispose",m));let b=S.program;n.updateUBOMapping(M,b);let y=e.render.frame;a[M.id]!==y&&(d(M),a[M.id]=y)}function u(M){let S=h();M.__bindingPointIndex=S;let _=r.createBuffer(),b=M.__size,y=M.usage;return r.bindBuffer(r.UNIFORM_BUFFER,_),r.bufferData(r.UNIFORM_BUFFER,b,y),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,S,_),_}function h(){for(let M=0;M<s;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){let S=i[M.id],_=M.uniforms,b=M.__cache;r.bindBuffer(r.UNIFORM_BUFFER,S);for(let y=0,T=_.length;y<T;y++){let E=Array.isArray(_[y])?_[y]:[_[y]];for(let w=0,x=E.length;w<x;w++){let A=E[w];if(p(A,y,w,b)===!0){let U=A.__offset,N=Array.isArray(A.value)?A.value:[A.value],G=0;for(let O=0;O<N.length;O++){let L=N[O],k=g(L);typeof L=="number"||typeof L=="boolean"?(A.__data[0]=L,r.bufferSubData(r.UNIFORM_BUFFER,U+G,A.__data)):L.isMatrix3?(A.__data[0]=L.elements[0],A.__data[1]=L.elements[1],A.__data[2]=L.elements[2],A.__data[3]=0,A.__data[4]=L.elements[3],A.__data[5]=L.elements[4],A.__data[6]=L.elements[5],A.__data[7]=0,A.__data[8]=L.elements[6],A.__data[9]=L.elements[7],A.__data[10]=L.elements[8],A.__data[11]=0):(L.toArray(A.__data,G),G+=k.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,U,A.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function p(M,S,_,b){let y=M.value,T=S+"_"+_;if(b[T]===void 0)return typeof y=="number"||typeof y=="boolean"?b[T]=y:b[T]=y.clone(),!0;{let E=b[T];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return b[T]=y,!0}else if(E.equals(y)===!1)return E.copy(y),!0}return!1}function v(M){let S=M.uniforms,_=0,b=16;for(let T=0,E=S.length;T<E;T++){let w=Array.isArray(S[T])?S[T]:[S[T]];for(let x=0,A=w.length;x<A;x++){let U=w[x],N=Array.isArray(U.value)?U.value:[U.value];for(let G=0,O=N.length;G<O;G++){let L=N[G],k=g(L),z=_%b,D=z%k.boundary,B=z+D;_+=D,B!==0&&b-B<k.storage&&(_+=b-B),U.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=_,_+=k.storage}}}let y=_%b;return y>0&&(_+=b-y),M.__size=_,M.__cache={},this}function g(M){let S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),S}function m(M){let S=M.target;S.removeEventListener("dispose",m);let _=o.indexOf(S.__bindingPointIndex);o.splice(_,1),r.deleteBuffer(i[S.id]),delete i[S.id],delete a[S.id]}function f(){for(let M in i)r.deleteBuffer(i[M]);o=[],i={},a={}}return{bind:c,update:l,dispose:f}}var rl=class{constructor(e={}){let{canvas:t=nu(),context:n=null,depth:i=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let v=new Uint32Array(4),g=new Int32Array(4),m=null,f=null,M=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,b=!1;this._outputColorSpace=rr;let y=0,T=0,E=null,w=-1,x=null,A=new Mt,U=new Mt,N=null,G=new xe(0),O=0,L=t.width,k=t.height,z=1,D=null,B=null,$=new Mt(0,0,L,k),Q=new Mt(0,0,L,k),ne=!1,re=new Pi,fe=!1,q=!1,Y=new rt,oe=new F,he=new Mt,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function We(){return E===null?z:1}let I=n;function ze(R,W){return t.getContext(R,W)}try{let R={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r180"),t.addEventListener("webglcontextlost",ue,!1),t.addEventListener("webglcontextrestored",Ce,!1),t.addEventListener("webglcontextcreationerror",ae,!1),I===null){let W="webgl2";if(I=ze(W,R),I===null)throw ze(W)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let ke,Ke,Ae,ut,Se,Ve,Tt,at,P,C,X,Z,te,J,Pe,ce,De,Me,se,me,Ge,Re,pe,Ye;function V(){ke=new Mf(I),ke.init(),Re=new Zm(I,ke),Ke=new pf(I,ke,e,Re),Ae=new Ym(I,ke),Ke.reversedDepthBuffer&&d&&Ae.buffers.depth.setReversed(!0),ut=new bf(I),Se=new zm,Ve=new $m(I,ke,Ae,Se,Ke,Re,ut),Tt=new mf(_),at=new xf(_),P=new Cu(I),pe=new uf(I,P),C=new yf(I,P,ut,pe),X=new Tf(I,C,P,ut),se=new wf(I,Ke,Ve),ce=new ff(Se),Z=new Nm(_,Tt,at,ke,Ke,pe,ce),te=new t0(_,Se),J=new Fm,Pe=new Wm(ke),Me=new hf(_,Tt,at,Ae,X,p,c),De=new jm(_,X,Ke),Ye=new r0(I,ut,Ke,Ae),me=new df(I,ke,ut),Ge=new Sf(I,ke,ut),ut.programs=Z.programs,_.capabilities=Ke,_.extensions=ke,_.properties=Se,_.renderLists=J,_.shadowMap=De,_.state=Ae,_.info=ut}V();let le=new tl(_,I);this.xr=le,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let R=ke.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=ke.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(R){R!==void 0&&(z=R,this.setSize(L,k,!1))},this.getSize=function(R){return R.set(L,k)},this.setSize=function(R,W,j=!0){if(le.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}L=R,k=W,t.width=Math.floor(R*z),t.height=Math.floor(W*z),j===!0&&(t.style.width=R+"px",t.style.height=W+"px"),this.setViewport(0,0,R,W)},this.getDrawingBufferSize=function(R){return R.set(L*z,k*z).floor()},this.setDrawingBufferSize=function(R,W,j){L=R,k=W,z=j,t.width=Math.floor(R*j),t.height=Math.floor(W*j),this.setViewport(0,0,R,W)},this.getCurrentViewport=function(R){return R.copy(A)},this.getViewport=function(R){return R.copy($)},this.setViewport=function(R,W,j,K){R.isVector4?$.set(R.x,R.y,R.z,R.w):$.set(R,W,j,K),Ae.viewport(A.copy($).multiplyScalar(z).round())},this.getScissor=function(R){return R.copy(Q)},this.setScissor=function(R,W,j,K){R.isVector4?Q.set(R.x,R.y,R.z,R.w):Q.set(R,W,j,K),Ae.scissor(U.copy(Q).multiplyScalar(z).round())},this.getScissorTest=function(){return ne},this.setScissorTest=function(R){Ae.setScissorTest(ne=R)},this.setOpaqueSort=function(R){D=R},this.setTransparentSort=function(R){B=R},this.getClearColor=function(R){return R.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(R=!0,W=!0,j=!0){let K=0;if(R){let H=!1;if(E!==null){let ie=E.texture.format;H=ie===1033||ie===1031||ie===1029}if(H){let ie=E.texture.type,_e=ie===1009||ie===1014||ie===1012||ie===1020||ie===1017||ie===1018,we=Me.getClearColor(),Te=Me.getClearAlpha(),Oe=we.r,Be=we.g,Fe=we.b;_e?(v[0]=Oe,v[1]=Be,v[2]=Fe,v[3]=Te,I.clearBufferuiv(I.COLOR,0,v)):(g[0]=Oe,g[1]=Be,g[2]=Fe,g[3]=Te,I.clearBufferiv(I.COLOR,0,g))}else K|=I.COLOR_BUFFER_BIT}W&&(K|=I.DEPTH_BUFFER_BIT),j&&(K|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ue,!1),t.removeEventListener("webglcontextrestored",Ce,!1),t.removeEventListener("webglcontextcreationerror",ae,!1),Me.dispose(),J.dispose(),Pe.dispose(),Se.dispose(),Tt.dispose(),at.dispose(),X.dispose(),pe.dispose(),Ye.dispose(),Z.dispose(),le.dispose(),le.removeEventListener("sessionstart",zr),le.removeEventListener("sessionend",Ol),Rn.stop()};function ue(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function Ce(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let R=ut.autoReset,W=De.enabled,j=De.autoUpdate,K=De.needsUpdate,H=De.type;V(),ut.autoReset=R,De.enabled=W,De.autoUpdate=j,De.needsUpdate=K,De.type=H}function ae(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ee(R){let W=R.target;W.removeEventListener("dispose",ee),Ee(W)}function Ee(R){Ie(R),Se.remove(R)}function Ie(R){let W=Se.get(R).programs;W!==void 0&&(W.forEach(function(j){Z.releaseProgram(j)}),R.isShaderMaterial&&Z.releaseShaderCache(R))}this.renderBufferDirect=function(R,W,j,K,H,ie){W===null&&(W=ge);let _e=H.isMesh&&H.matrixWorld.determinant()<0,we=Nh(R,W,j,K,H);Ae.setMaterial(K,_e);let Te=j.index,Oe=1;if(K.wireframe===!0){if(Te=C.getWireframeAttribute(j),Te===void 0)return;Oe=2}let Be=j.drawRange,Fe=j.attributes.position,Qe=Be.start*Oe,dt=(Be.start+Be.count)*Oe;ie!==null&&(Qe=Math.max(Qe,ie.start*Oe),dt=Math.min(dt,(ie.start+ie.count)*Oe)),Te!==null?(Qe=Math.max(Qe,0),dt=Math.min(dt,Te.count)):Fe!=null&&(Qe=Math.max(Qe,0),dt=Math.min(dt,Fe.count));let gt=dt-Qe;if(gt<0||gt===1/0)return;pe.setup(H,K,we,j,Te);let yt,pt=me;if(Te!==null&&(yt=P.get(Te),pt=Ge,pt.setIndex(yt)),H.isMesh)K.wireframe===!0?(Ae.setLineWidth(K.wireframeLinewidth*We()),pt.setMode(I.LINES)):pt.setMode(I.TRIANGLES);else if(H.isLine){let Ue=K.linewidth;Ue===void 0&&(Ue=1),Ae.setLineWidth(Ue*We()),H.isLineSegments?pt.setMode(I.LINES):H.isLineLoop?pt.setMode(I.LINE_LOOP):pt.setMode(I.LINE_STRIP)}else H.isPoints?pt.setMode(I.POINTS):H.isSprite&&pt.setMode(I.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)pa("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),pt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(ke.get("WEBGL_multi_draw"))pt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ue=H._multiDrawStarts,Ft=H._multiDrawCounts,jr=H._multiDrawCount,Sr=Te?P.get(Te).bytesPerElement:1,ti=Se.get(K).currentProgram.getUniforms();for(let ar=0;ar<jr;ar++)ti.setValue(I,"_gl_DrawID",ar),pt.render(Ue[ar]/Sr,Ft[ar])}else if(H.isInstancedMesh)pt.renderInstances(Qe,gt,H.count);else if(j.isInstancedBufferGeometry){let Ue=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Ft=Math.min(j.instanceCount,Ue);pt.renderInstances(Qe,gt,Ft)}else pt.render(Qe,gt)};function Ct(R,W,j){R.transparent===!0&&R.side===2&&R.forceSinglePass===!1?(R.side=1,R.needsUpdate=!0,Aa(R,W,j),R.side=0,R.needsUpdate=!0,Aa(R,W,j),R.side=2):Aa(R,W,j)}this.compile=function(R,W,j=null){j===null&&(j=R),f=Pe.get(j),f.init(W),S.push(f),j.traverseVisible(function(H){H.isLight&&H.layers.test(W.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),R!==j&&R.traverseVisible(function(H){H.isLight&&H.layers.test(W.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),f.setupLights();let K=new Set;return R.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let ie=H.material;if(ie)if(Array.isArray(ie))for(let _e=0;_e<ie.length;_e++){let we=ie[_e];Ct(we,j,H),K.add(we)}else Ct(ie,j,H),K.add(ie)}),f=S.pop(),K},this.compileAsync=function(R,W,j=null){let K=this.compile(R,W,j);return new Promise(H=>{function ie(){if(K.forEach(function(_e){Se.get(_e).currentProgram.isReady()&&K.delete(_e)}),K.size===0){H(R);return}setTimeout(ie,10)}ke.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let nt=null;function qr(R){nt&&nt(R)}function zr(){Rn.stop()}function Ol(){Rn.start()}let Rn=new ch;Rn.setAnimationLoop(qr),typeof self<"u"&&Rn.setContext(self),this.setAnimationLoop=function(R){nt=R,le.setAnimationLoop(R),R===null?Rn.stop():Rn.start()},le.addEventListener("sessionstart",zr),le.addEventListener("sessionend",Ol),this.render=function(R,W){if(W!==void 0&&W.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),W.parent===null&&W.matrixWorldAutoUpdate===!0&&W.updateMatrixWorld(),le.enabled===!0&&le.isPresenting===!0&&(le.cameraAutoUpdate===!0&&le.updateCamera(W),W=le.getCamera()),R.isScene===!0&&R.onBeforeRender(_,R,W,E),f=Pe.get(R,S.length),f.init(W),S.push(f),Y.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),re.setFromProjectionMatrix(Y,2e3,W.reversedDepth),q=this.localClippingEnabled,fe=ce.init(this.clippingPlanes,q),m=J.get(R,M.length),m.init(),M.push(m),le.enabled===!0&&le.isPresenting===!0){let ie=_.xr.getDepthSensingMesh();ie!==null&&ko(ie,W,-1/0,_.sortObjects)}ko(R,W,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(D,B),ve=le.enabled===!1||le.isPresenting===!1||le.hasDepthSensing()===!1,ve&&Me.addToRenderList(m,R),this.info.render.frame++,fe===!0&&ce.beginShadows();let j=f.state.shadowsArray;De.render(j,R,W),fe===!0&&ce.endShadows(),this.info.autoReset===!0&&this.info.reset();let K=m.opaque,H=m.transmissive;if(f.setupLights(),W.isArrayCamera){let ie=W.cameras;if(H.length>0)for(let _e=0,we=ie.length;_e<we;_e++){let Te=ie[_e];Bl(K,H,R,Te)}ve&&Me.render(R);for(let _e=0,we=ie.length;_e<we;_e++){let Te=ie[_e];Fl(m,R,Te,Te.viewport)}}else H.length>0&&Bl(K,H,R,W),ve&&Me.render(R),Fl(m,R,W);E!==null&&T===0&&(Ve.updateMultisampleRenderTarget(E),Ve.updateRenderTargetMipmap(E)),R.isScene===!0&&R.onAfterRender(_,R,W),pe.resetDefaultState(),w=-1,x=null,S.pop(),S.length>0?(f=S[S.length-1],fe===!0&&ce.setGlobalState(_.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function ko(R,W,j,K){if(R.visible===!1)return;if(R.layers.test(W.layers)){if(R.isGroup)j=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(W);else if(R.isLight)f.pushLight(R),R.castShadow&&f.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||re.intersectsSprite(R)){K&&he.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Y);let ie=X.update(R),_e=R.material;_e.visible&&m.push(R,ie,_e,j,he.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||re.intersectsObject(R))){let ie=X.update(R),_e=R.material;if(K&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),he.copy(R.boundingSphere.center)):(ie.boundingSphere===null&&ie.computeBoundingSphere(),he.copy(ie.boundingSphere.center)),he.applyMatrix4(R.matrixWorld).applyMatrix4(Y)),Array.isArray(_e)){let we=ie.groups;for(let Te=0,Oe=we.length;Te<Oe;Te++){let Be=we[Te],Fe=_e[Be.materialIndex];Fe&&Fe.visible&&m.push(R,ie,Fe,j,he.z,Be)}}else _e.visible&&m.push(R,ie,_e,j,he.z,null)}}let H=R.children;for(let ie=0,_e=H.length;ie<_e;ie++)ko(H[ie],W,j,K)}function Fl(R,W,j,K){let H=R.opaque,ie=R.transmissive,_e=R.transparent;f.setupLightsView(j),fe===!0&&ce.setGlobalState(_.clippingPlanes,j),K&&Ae.viewport(A.copy(K)),H.length>0&&Ea(H,W,j),ie.length>0&&Ea(ie,W,j),_e.length>0&&Ea(_e,W,j),Ae.buffers.depth.setTest(!0),Ae.buffers.depth.setMask(!0),Ae.buffers.color.setMask(!0),Ae.setPolygonOffset(!1)}function Bl(R,W,j,K){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[K.id]===void 0&&(f.state.transmissionRenderTarget[K.id]=new Wr(1,1,{generateMipmaps:!0,type:ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:et.workingColorSpace}));let H=f.state.transmissionRenderTarget[K.id],ie=K.viewport||A;H.setSize(ie.z*_.transmissionResolutionScale,ie.w*_.transmissionResolutionScale);let _e=_.getRenderTarget(),we=_.getActiveCubeFace(),Te=_.getActiveMipmapLevel();_.setRenderTarget(H),_.getClearColor(G),O=_.getClearAlpha(),O<1&&_.setClearColor(16777215,.5),_.clear(),ve&&Me.render(j);let Oe=_.toneMapping;_.toneMapping=0;let Be=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),f.setupLightsView(K),fe===!0&&ce.setGlobalState(_.clippingPlanes,K),Ea(R,j,K),Ve.updateMultisampleRenderTarget(H),Ve.updateRenderTargetMipmap(H),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let Qe=0,dt=W.length;Qe<dt;Qe++){let gt=W[Qe],yt=gt.object,pt=gt.geometry,Ue=gt.material,Ft=gt.group;if(Ue.side===2&&yt.layers.test(K.layers)){let jr=Ue.side;Ue.side=1,Ue.needsUpdate=!0,kl(yt,j,K,pt,Ue,Ft),Ue.side=jr,Ue.needsUpdate=!0,Fe=!0}}Fe===!0&&(Ve.updateMultisampleRenderTarget(H),Ve.updateRenderTargetMipmap(H))}_.setRenderTarget(_e,we,Te),_.setClearColor(G,O),Be!==void 0&&(K.viewport=Be),_.toneMapping=Oe}function Ea(R,W,j){let K=W.isScene===!0?W.overrideMaterial:null;for(let H=0,ie=R.length;H<ie;H++){let _e=R[H],we=_e.object,Te=_e.geometry,Oe=_e.group,Be=_e.material;Be.allowOverride===!0&&K!==null&&(Be=K),we.layers.test(j.layers)&&kl(we,W,j,Te,Be,Oe)}}function kl(R,W,j,K,H,ie){R.onBeforeRender(_,W,j,K,H,ie),R.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),H.onBeforeRender(_,W,j,K,R,ie),H.transparent===!0&&H.side===2&&H.forceSinglePass===!1?(H.side=1,H.needsUpdate=!0,_.renderBufferDirect(j,W,K,H,R,ie),H.side=0,H.needsUpdate=!0,_.renderBufferDirect(j,W,K,H,R,ie),H.side=2):_.renderBufferDirect(j,W,K,H,R,ie),R.onAfterRender(_,W,j,K,H,ie)}function Aa(R,W,j){W.isScene!==!0&&(W=ge);let K=Se.get(R),H=f.state.lights,ie=f.state.shadowsArray,_e=H.state.version,we=Z.getParameters(R,H.state,ie,W,j),Te=Z.getProgramCacheKey(we),Oe=K.programs;K.environment=R.isMeshStandardMaterial?W.environment:null,K.fog=W.fog,K.envMap=(R.isMeshStandardMaterial?at:Tt).get(R.envMap||K.environment),K.envMapRotation=K.environment!==null&&R.envMap===null?W.environmentRotation:R.envMapRotation,Oe===void 0&&(R.addEventListener("dispose",ee),Oe=new Map,K.programs=Oe);let Be=Oe.get(Te);if(Be!==void 0){if(K.currentProgram===Be&&K.lightsStateVersion===_e)return Gl(R,we),Be}else we.uniforms=Z.getUniforms(R),R.onBeforeCompile(we,_),Be=Z.acquireProgram(we,Te),Oe.set(Te,Be),K.uniforms=we.uniforms;let Fe=K.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Fe.clippingPlanes=ce.uniform),Gl(R,we),K.needsLights=Oh(R),K.lightsStateVersion=_e,K.needsLights&&(Fe.ambientLightColor.value=H.state.ambient,Fe.lightProbe.value=H.state.probe,Fe.directionalLights.value=H.state.directional,Fe.directionalLightShadows.value=H.state.directionalShadow,Fe.spotLights.value=H.state.spot,Fe.spotLightShadows.value=H.state.spotShadow,Fe.rectAreaLights.value=H.state.rectArea,Fe.ltc_1.value=H.state.rectAreaLTC1,Fe.ltc_2.value=H.state.rectAreaLTC2,Fe.pointLights.value=H.state.point,Fe.pointLightShadows.value=H.state.pointShadow,Fe.hemisphereLights.value=H.state.hemi,Fe.directionalShadowMap.value=H.state.directionalShadowMap,Fe.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Fe.spotShadowMap.value=H.state.spotShadowMap,Fe.spotLightMatrix.value=H.state.spotLightMatrix,Fe.spotLightMap.value=H.state.spotLightMap,Fe.pointShadowMap.value=H.state.pointShadowMap,Fe.pointShadowMatrix.value=H.state.pointShadowMatrix),K.currentProgram=Be,K.uniformsList=null,Be}function Vl(R){if(R.uniformsList===null){let W=R.currentProgram.getUniforms();R.uniformsList=Ei.seqWithValue(W.seq,R.uniforms)}return R.uniformsList}function Gl(R,W){let j=Se.get(R);j.outputColorSpace=W.outputColorSpace,j.batching=W.batching,j.batchingColor=W.batchingColor,j.instancing=W.instancing,j.instancingColor=W.instancingColor,j.instancingMorph=W.instancingMorph,j.skinning=W.skinning,j.morphTargets=W.morphTargets,j.morphNormals=W.morphNormals,j.morphColors=W.morphColors,j.morphTargetsCount=W.morphTargetsCount,j.numClippingPlanes=W.numClippingPlanes,j.numIntersection=W.numClipIntersection,j.vertexAlphas=W.vertexAlphas,j.vertexTangents=W.vertexTangents,j.toneMapping=W.toneMapping}function Nh(R,W,j,K,H){W.isScene!==!0&&(W=ge),Ve.resetTextureUnits();let ie=W.fog,_e=K.isMeshStandardMaterial?W.environment:null,we=E===null?_.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Ui,Te=(K.isMeshStandardMaterial?at:Tt).get(K.envMap||_e),Oe=K.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,Be=!!j.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Fe=!!j.morphAttributes.position,Qe=!!j.morphAttributes.normal,dt=!!j.morphAttributes.color,gt=0;K.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(gt=_.toneMapping);let yt=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,pt=yt!==void 0?yt.length:0,Ue=Se.get(K),Ft=f.state.lights;if(fe===!0&&(q===!0||R!==x)){let Bt=R===x&&K.id===w;ce.setState(K,R,Bt)}let jr=!1;K.version===Ue.__version?(Ue.needsLights&&Ue.lightsStateVersion!==Ft.state.version||Ue.outputColorSpace!==we||H.isBatchedMesh&&Ue.batching===!1||!H.isBatchedMesh&&Ue.batching===!0||H.isBatchedMesh&&Ue.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Ue.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Ue.instancing===!1||!H.isInstancedMesh&&Ue.instancing===!0||H.isSkinnedMesh&&Ue.skinning===!1||!H.isSkinnedMesh&&Ue.skinning===!0||H.isInstancedMesh&&Ue.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ue.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ue.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ue.instancingMorph===!1&&H.morphTexture!==null||Ue.envMap!==Te||K.fog===!0&&Ue.fog!==ie||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==ce.numPlanes||Ue.numIntersection!==ce.numIntersection)||Ue.vertexAlphas!==Oe||Ue.vertexTangents!==Be||Ue.morphTargets!==Fe||Ue.morphNormals!==Qe||Ue.morphColors!==dt||Ue.toneMapping!==gt||Ue.morphTargetsCount!==pt)&&(jr=!0):(jr=!0,Ue.__version=K.version);let Sr=Ue.currentProgram;jr===!0&&(Sr=Aa(K,W,H));let ti=!1,ar=!1,ki=!1,St=Sr.getUniforms(),dr=Ue.uniforms;if(Ae.useProgram(Sr.program)&&(ti=!0,ar=!0,ki=!0),K.id!==w&&(w=K.id,ar=!0),ti||x!==R){Ae.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),St.setValue(I,"projectionMatrix",R.projectionMatrix),St.setValue(I,"viewMatrix",R.matrixWorldInverse);let Bt=St.map.cameraPosition;Bt!==void 0&&Bt.setValue(I,oe.setFromMatrixPosition(R.matrixWorld)),Ke.logarithmicDepthBuffer&&St.setValue(I,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&St.setValue(I,"isOrthographic",R.isOrthographicCamera===!0),x!==R&&(x=R,ar=!0,ki=!0)}if(H.isSkinnedMesh){St.setOptional(I,H,"bindMatrix"),St.setOptional(I,H,"bindMatrixInverse");let Bt=H.skeleton;Bt&&(Bt.boneTexture===null&&Bt.computeBoneTexture(),St.setValue(I,"boneTexture",Bt.boneTexture,Ve))}H.isBatchedMesh&&(St.setOptional(I,H,"batchingTexture"),St.setValue(I,"batchingTexture",H._matricesTexture,Ve),St.setOptional(I,H,"batchingIdTexture"),St.setValue(I,"batchingIdTexture",H._indirectTexture,Ve),St.setOptional(I,H,"batchingColorTexture"),H._colorsTexture!==null&&St.setValue(I,"batchingColorTexture",H._colorsTexture,Ve));let pr=j.morphAttributes;if((pr.position!==void 0||pr.normal!==void 0||pr.color!==void 0)&&se.update(H,j,Sr),(ar||Ue.receiveShadow!==H.receiveShadow)&&(Ue.receiveShadow=H.receiveShadow,St.setValue(I,"receiveShadow",H.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(dr.envMap.value=Te,dr.flipEnvMap.value=Te.isCubeTexture&&Te.isRenderTargetTexture===!1?-1:1),K.isMeshStandardMaterial&&K.envMap===null&&W.environment!==null&&(dr.envMapIntensity.value=W.environmentIntensity),ar&&(St.setValue(I,"toneMappingExposure",_.toneMappingExposure),Ue.needsLights&&zh(dr,ki),ie&&K.fog===!0&&te.refreshFogUniforms(dr,ie),te.refreshMaterialUniforms(dr,K,z,k,f.state.transmissionRenderTarget[R.id]),Ei.upload(I,Vl(Ue),dr,Ve)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(Ei.upload(I,Vl(Ue),dr,Ve),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&St.setValue(I,"center",H.center),St.setValue(I,"modelViewMatrix",H.modelViewMatrix),St.setValue(I,"normalMatrix",H.normalMatrix),St.setValue(I,"modelMatrix",H.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){let Bt=K.uniformsGroups;for(let br=0,Vo=Bt.length;br<Vo;br++){let Un=Bt[br];Ye.update(Un,Sr),Ye.bind(Un,Sr)}}return Sr}function zh(R,W){R.ambientLightColor.needsUpdate=W,R.lightProbe.needsUpdate=W,R.directionalLights.needsUpdate=W,R.directionalLightShadows.needsUpdate=W,R.pointLights.needsUpdate=W,R.pointLightShadows.needsUpdate=W,R.spotLights.needsUpdate=W,R.spotLightShadows.needsUpdate=W,R.rectAreaLights.needsUpdate=W,R.hemisphereLights.needsUpdate=W}function Oh(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(R,W,j){let K=Se.get(R);K.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),Se.get(R.texture).__webglTexture=W,Se.get(R.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:j,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,W){let j=Se.get(R);j.__webglFramebuffer=W,j.__useDefaultFramebuffer=W===void 0};let Fh=I.createFramebuffer();this.setRenderTarget=function(R,W=0,j=0){E=R,y=W,T=j;let K=!0,H=null,ie=!1,_e=!1;if(R){let we=Se.get(R);if(we.__useDefaultFramebuffer!==void 0)Ae.bindFramebuffer(I.FRAMEBUFFER,null),K=!1;else if(we.__webglFramebuffer===void 0)Ve.setupRenderTarget(R);else if(we.__hasExternalTextures)Ve.rebindTextures(R,Se.get(R.texture).__webglTexture,Se.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Be=R.depthTexture;if(we.__boundDepthTexture!==Be){if(Be!==null&&Se.has(Be)&&(R.width!==Be.image.width||R.height!==Be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(R)}}let Te=R.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(_e=!0);let Oe=Se.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Oe[W])?H=Oe[W][j]:H=Oe[W],ie=!0):R.samples>0&&Ve.useMultisampledRTT(R)===!1?H=Se.get(R).__webglMultisampledFramebuffer:Array.isArray(Oe)?H=Oe[j]:H=Oe,A.copy(R.viewport),U.copy(R.scissor),N=R.scissorTest}else A.copy($).multiplyScalar(z).floor(),U.copy(Q).multiplyScalar(z).floor(),N=ne;if(j!==0&&(H=Fh),Ae.bindFramebuffer(I.FRAMEBUFFER,H)&&K&&Ae.drawBuffers(R,H),Ae.viewport(A),Ae.scissor(U),Ae.setScissorTest(N),ie){let we=Se.get(R.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+W,we.__webglTexture,j)}else if(_e){let we=W;for(let Te=0;Te<R.textures.length;Te++){let Oe=Se.get(R.textures[Te]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Te,Oe.__webglTexture,j,we)}}else if(R!==null&&j!==0){let we=Se.get(R.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,we.__webglTexture,j)}w=-1},this.readRenderTargetPixels=function(R,W,j,K,H,ie,_e,we=0){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Te=Se.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&_e!==void 0&&(Te=Te[_e]),Te){Ae.bindFramebuffer(I.FRAMEBUFFER,Te);try{let Oe=R.textures[we],Be=Oe.format,Fe=Oe.type;if(!Ke.textureFormatReadable(Be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ke.textureTypeReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}W>=0&&W<=R.width-K&&j>=0&&j<=R.height-H&&(R.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+we),I.readPixels(W,j,K,H,Re.convert(Be),Re.convert(Fe),ie))}finally{let Oe=E!==null?Se.get(E).__webglFramebuffer:null;Ae.bindFramebuffer(I.FRAMEBUFFER,Oe)}}},this.readRenderTargetPixelsAsync=async function(R,W,j,K,H,ie,_e,we=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Te=Se.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&_e!==void 0&&(Te=Te[_e]),Te)if(W>=0&&W<=R.width-K&&j>=0&&j<=R.height-H){Ae.bindFramebuffer(I.FRAMEBUFFER,Te);let Oe=R.textures[we],Be=Oe.format,Fe=Oe.type;if(!Ke.textureFormatReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ke.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qe=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Qe),I.bufferData(I.PIXEL_PACK_BUFFER,ie.byteLength,I.STREAM_READ),R.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+we),I.readPixels(W,j,K,H,Re.convert(Be),Re.convert(Fe),0);let dt=E!==null?Se.get(E).__webglFramebuffer:null;Ae.bindFramebuffer(I.FRAMEBUFFER,dt);let gt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await iu(I,gt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Qe),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ie),I.deleteBuffer(Qe),I.deleteSync(gt),ie}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,W=null,j=0){let K=Math.pow(2,-j),H=Math.floor(R.image.width*K),ie=Math.floor(R.image.height*K),_e=W!==null?W.x:0,we=W!==null?W.y:0;Ve.setTexture2D(R,0),I.copyTexSubImage2D(I.TEXTURE_2D,j,0,0,_e,we,H,ie),Ae.unbindTexture()};let Bh=I.createFramebuffer(),kh=I.createFramebuffer();this.copyTextureToTexture=function(R,W,j=null,K=null,H=0,ie=null){ie===null&&(H!==0?(pa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ie=H,H=0):ie=0);let _e,we,Te,Oe,Be,Fe,Qe,dt,gt,yt=R.isCompressedTexture?R.mipmaps[ie]:R.image;if(j!==null)_e=j.max.x-j.min.x,we=j.max.y-j.min.y,Te=j.isBox3?j.max.z-j.min.z:1,Oe=j.min.x,Be=j.min.y,Fe=j.isBox3?j.min.z:0;else{let pr=Math.pow(2,-H);_e=Math.floor(yt.width*pr),we=Math.floor(yt.height*pr),R.isDataArrayTexture?Te=yt.depth:R.isData3DTexture?Te=Math.floor(yt.depth*pr):Te=1,Oe=0,Be=0,Fe=0}K!==null?(Qe=K.x,dt=K.y,gt=K.z):(Qe=0,dt=0,gt=0);let pt=Re.convert(W.format),Ue=Re.convert(W.type),Ft;W.isData3DTexture?(Ve.setTexture3D(W,0),Ft=I.TEXTURE_3D):W.isDataArrayTexture||W.isCompressedArrayTexture?(Ve.setTexture2DArray(W,0),Ft=I.TEXTURE_2D_ARRAY):(Ve.setTexture2D(W,0),Ft=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,W.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,W.unpackAlignment);let jr=I.getParameter(I.UNPACK_ROW_LENGTH),Sr=I.getParameter(I.UNPACK_IMAGE_HEIGHT),ti=I.getParameter(I.UNPACK_SKIP_PIXELS),ar=I.getParameter(I.UNPACK_SKIP_ROWS),ki=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,yt.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,yt.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Oe),I.pixelStorei(I.UNPACK_SKIP_ROWS,Be),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Fe);let St=R.isDataArrayTexture||R.isData3DTexture,dr=W.isDataArrayTexture||W.isData3DTexture;if(R.isDepthTexture){let pr=Se.get(R),Bt=Se.get(W),br=Se.get(pr.__renderTarget),Vo=Se.get(Bt.__renderTarget);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,br.__webglFramebuffer),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,Vo.__webglFramebuffer);for(let Un=0;Un<Te;Un++)St&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Se.get(R).__webglTexture,H,Fe+Un),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Se.get(W).__webglTexture,ie,gt+Un)),I.blitFramebuffer(Oe,Be,_e,we,Qe,dt,_e,we,I.DEPTH_BUFFER_BIT,I.NEAREST);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(H!==0||R.isRenderTargetTexture||Se.has(R)){let pr=Se.get(R),Bt=Se.get(W);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,Bh),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,kh);for(let br=0;br<Te;br++)St?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,pr.__webglTexture,H,Fe+br):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,pr.__webglTexture,H),dr?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Bt.__webglTexture,ie,gt+br):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Bt.__webglTexture,ie),H!==0?I.blitFramebuffer(Oe,Be,_e,we,Qe,dt,_e,we,I.COLOR_BUFFER_BIT,I.NEAREST):dr?I.copyTexSubImage3D(Ft,ie,Qe,dt,gt+br,Oe,Be,_e,we):I.copyTexSubImage2D(Ft,ie,Qe,dt,Oe,Be,_e,we);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else dr?R.isDataTexture||R.isData3DTexture?I.texSubImage3D(Ft,ie,Qe,dt,gt,_e,we,Te,pt,Ue,yt.data):W.isCompressedArrayTexture?I.compressedTexSubImage3D(Ft,ie,Qe,dt,gt,_e,we,Te,pt,yt.data):I.texSubImage3D(Ft,ie,Qe,dt,gt,_e,we,Te,pt,Ue,yt):R.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ie,Qe,dt,_e,we,pt,Ue,yt.data):R.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ie,Qe,dt,yt.width,yt.height,pt,yt.data):I.texSubImage2D(I.TEXTURE_2D,ie,Qe,dt,_e,we,pt,Ue,yt);I.pixelStorei(I.UNPACK_ROW_LENGTH,jr),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Sr),I.pixelStorei(I.UNPACK_SKIP_PIXELS,ti),I.pixelStorei(I.UNPACK_SKIP_ROWS,ar),I.pixelStorei(I.UNPACK_SKIP_IMAGES,ki),ie===0&&W.generateMipmaps&&I.generateMipmap(Ft),Ae.unbindTexture()},this.initRenderTarget=function(R){Se.get(R).__webglFramebuffer===void 0&&Ve.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Ve.setTextureCube(R,0):R.isData3DTexture?Ve.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Ve.setTexture2DArray(R,0):Ve.setTexture2D(R,0),Ae.unbindTexture()},this.resetState=function(){y=0,T=0,E=null,Ae.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}};function fh(r,e=!1){let t=r[0].index!==null,n=new Set(Object.keys(r[0].attributes)),i=new Set(Object.keys(r[0].morphAttributes)),a={},o={},s=r[0].morphTargetsRelative,c=new it,l=0;for(let u=0;u<r.length;++u){let h=r[u],d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in h.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(h.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(s!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in h.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(h.morphAttributes[p])}if(e){let p;if(t)p=h.index.count;else if(h.attributes.position!==void 0)p=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,u),l+=p}}if(t){let u=0,h=[];for(let d=0;d<r.length;++d){let p=r[d].index;for(let v=0;v<p.count;++v)h.push(p.getX(v)+u);u+=r[d].attributes.position.count}c.setIndex(h)}for(let u in a){let h=zc(a[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,h)}for(let u in o){let h=o[u][0].length;if(h===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let d=0;d<h;++d){let p=[];for(let g=0;g<o[u].length;++g)p.push(o[u][g][d]);let v=zc(p);if(!v)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(v)}}return c}function zc(r){let e,t,n,i=-1,a=0;for(let l=0;l<r.length;++l){let u=r[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=u.gpuType),i!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=u.count*t}let o=new e(a),s=new wt(o,t,n),c=0;for(let l=0;l<r.length;++l){let u=r[l];if(u.isInterleavedBufferAttribute){let h=c/t;for(let d=0,p=u.count;d<p;d++)for(let v=0;v<t;v++){let g=u.getComponent(d,v);s.setComponent(d+h,v,g)}}else o.set(u.array,c);c+=u.count*t}return i!==void 0&&(s.gpuType=i),s}var{sin:Qr,cos:xs,PI:$a}=Math,gi=(r,e,t,n)=>{let i=new Dr;return i.position.set(e,t,n),r.add(i),i};function vi(r,e,t){let n=t.map(([a,o,s,c,l,u,h,d=0,p=0])=>{let v=new un(1,16,12);v.scale(c,l,u).rotateZ(d).rotateX(p).translate(a,o,s);let g=new xe(h),m=[];for(let f=0;f<v.attributes.position.count;f++)m.push(g.r,g.g,g.b);return v.setAttribute("color",new Le(m,3)),v}),i=new ct(fh(n),e);i.castShadow=i.receiveShadow=!0,r.add(i)}function n0(r){let e=new un(1,104,64),t=e.attributes.position,n=[];for(let i=0;i<t.count;i++){let a=t.getX(i),o=t.getY(i),s=t.getZ(i),c=a*12+s*2+r(o*9,s*5),l=o*7+s*6+r(a*10,s*7),u=1+.032*r(c,l)+.018*r(2*c,2*l)+.011*r(4*c,4*l),h=1+.23*a*a+.07*a;t.setXYZ(i,.615*a*u,.325*o*u*h+.03*a*a,.285*s*u*h);let d=.83+.16*o+.09*r(c,l)+.045*r(c*4,l*4);n.push(d,d*.93,d*.78)}return e.setAttribute("color",new Le(n,3)),e.computeVertexNormals(),e}function i0(r,e,t,n){let i=n0(t);n.repeat.set(2,1);let a=new Qt({roughness:1,vertexColors:!0,map:n,bumpMap:n,bumpScale:.008}),o=new Qt({roughness:.81,vertexColors:!0}),s=4535079,c=13286560,l=2170139;return[[-9,29,-.32,1],[-12,27,3.57,.9],[-7.6,26,-.6,.77],[12,16,2.6,1],[14,14,.5,.91]].map(([u,h,d,p],v)=>{let g=gi(r,u,e(u,h),h);g.scale.setScalar(p);let m=gi(g,0,.69,0),f=new ct(i,a);f.castShadow=f.receiveShadow=!0,m.add(f),vi(m,a,[[-.57,-.04,0,.086,.165,.081,15655114,.37]]);let M=gi(m,.38,.018,0);vi(M,a,[[.158,0,0,.317,.186,.181,16774110]]);let S=gi(M,.404,.018,0),_=[[.063,-.02,0,.188,.133,.122,s,-.47],[.174,-.094,0,.141,.086,.086,5849142,-.53],[.268,-.153,0,.046,.046,.067,l,-.51],[.206,-.164,0,.061,.028,.061,8413779,-.37]];for(let E of[-1,1])_.push([-.042,.044,E*.163,.057,.028,.114,s,0,E*.25],[-.038,.055,E*.169,.043,.019,.084,9922905,0,E*.25],[.111,.011,E*.108,.027,.023,.017,10185785],[.117,.013,E*.121,.018,.011,.009,1249035],[.125,.019,E*.128,.005,.005,.003,16774367],[.295,-.135,E*.038,.012,.009,.009,1117964]);vi(S,o,_),vi(S,a,[[.014,.092,0,.14,.086,.126,16773078,-.25]]);let b=[];for(let E of[-1,1])for(let w of[-1,1]){let x=gi(m,E*.355,-.036,w*.139);vi(x,o,[[0,-.145,0,.099,.201,.086,c],[0,-.277,0,.055,.115,.05,s]]);let A=gi(x,0,-.313,0);vi(A,o,[[0,-.14,0,.038,.176,.035,s],[.019,-.294,0,.061,.043,.044,l,.13]]),b.push({thigh:x,shin:A,phase:(E*w<0?$a:0)+(E<0?.52:0)})}let y={root:g,ridden:!1,speed:0,steps:0};g.rotation.y=d;let T=0;return y.animate=(E,w)=>{let x=E*(.94+.037*v)+v*3.9,A=x%14,U=Math.min(1,A/6),N=U-Qr(2*$a*U)/(2*$a),G=1.95*(Math.floor(x/14)+N),O=v%2?1.29:-1.34,L=Math.max(0,Math.min(.05,G-T));T=G;let k=Qr($a*U),z=G*9.5;if(L>0){let B=g.rotation.y+L/O,$=g.position.x+L*xs(B),Q=g.position.z-L*Qr(B);w($,Q,g.position.y)?(g.position.set($,e($,Q),Q),g.rotation.y=B):g.rotation.y+=L*4}m.position.y=.69+.014*k*Qr(z*2)+.004*Qr(x*2);let D=Ir.smoothstep(A,5,6.6)*(1-Ir.smoothstep(A,11.4,13.9));M.rotation.z=.56-1.45*D+.049*Qr(3*x)+.046*k*xs(z),S.rotation.z=-.57+.31*D+.08*Qr(4*x),S.rotation.y=.17*Qr(x*1.13);for(let{thigh:B,shin:$,phase:Q}of b)B.rotation.z=k*.28*Qr(z+Q),$.rotation.z=-k*.41*Math.max(0,xs(z+Q))},y})}var{sin:ft,cos:mr,PI:_r,pow:a0}=Math,ji=2*_r,qn=(r,e=1)=>new xe(r).multiplyScalar(e);function o0(r,e){let t=[],n=[],i=[];function a(h,d,p){let v=t.length/3;for(let g=0;g<=h;g++)for(let m=0;m<=d;m++){let[f,M,S,_]=p(g/h,m/d);t.push(f,M,S),n.push(_.r,_.g,_.b);let b=v+g*(d+1)+m,y=b-d-1;g&&m&&i.push(y-1,y,b,b,b-1,y-1)}}let o=7376949;function s(h,d){a(6,5,(p,v)=>{let[g,m,f]=h(p),M=ji*v;return[g+d*mr(M),m,f+d*ft(M),qn(o,.48+.58*p)]})}let c=h=>[.067*ft(_r*h)+.026*h,h,.032*ft(h*5)];s(c,.007);for(let h=0;h<6;h++){let d=h*2.4,[p,v,g]=c(.13+h*.108),m=(r===5?.32:.235)*(1-.08*h);a(5,4,(f,M)=>{let S=M*2-1,_=f*m,b=ft(_r*f)*S*m*(r===5?.32:r===2?.23:.137);return[p+_*mr(d)-b*ft(d),v+m*(.4*f+.32*ft(_r*f))+.32*Math.abs(b),g+_*ft(d)+b*mr(d),qn(o,(.52+.65*f)*(S===0?1.56:.84+.13*S))]})}function l(h,d,p=!1){let[v,g,m]=h,f=r===2,M=p?5:[9,22,5,5,15,5][r],S=.18+r*.043,_=(y,T,E,w)=>[v+y*d,g+d*(T*mr(S)-E*ft(S)),m+d*(E*mr(S)+T*ft(S)),w];for(let y=0;y<M;y++){let T=r===1&&y>=12,E=ji*(T?(y-11.5)/10:y/(r===1?12:M)),w=[.43,.184,.64,.69,.188,.68][r];a(5,4,(x,A)=>{let U=A*2-1,N=a0(Math.max(0,ft(_r*x)),.46),G=.07+x*(T?.73:.94),O=U*w*(.05+N)*(.47+.68*x),L=.1*x+(.15+.15*ft(y*4)+.32*T)*x*x;r===3&&(L=.72*x*x),f&&(G=.18+.29*x+.55*x**4,L=1.45*x+.28*ft(_r*x),O=U*G*.78*(1-x**8)),p&&(G=.055+.38*ft(x*_r),L=x*1.32,O=U*G*.82),L+=.13*U*U*N+.045*ft(y+x*5)*U,G-=.08*U*U*x;let k=qn(e,(.48+.98*x)*(.96+.085*mr(U*6))*(T?1.12:1));return _(G*mr(E)-O*ft(E),L,G*ft(E)+O*mr(E),k)})}if(p)return;let b=f?.99:.12;a(5,12,(y,T)=>{let E=ji*T,w=.29*ft(_r*y);return _(w*mr(E),b-.16*mr(_r*y),w*ft(E),qn(16755984,.55+.78*y))});for(let y=0;y<12;y++){let T=y*2.4,E=.25*Math.sqrt(y/12);a(3,4,(w,x)=>_(E*mr(T)+.043*ft(_r*w)*mr(ji*x),b+.08+w*(.18+.052*ft(5*y)),E*ft(T)+.043*ft(_r*w)*ft(ji*x),qn(16765493,.64+w)))}}l(c(1),r===5?.114:.139);for(let h of r===5?[-1,1]:[1]){let[d,p,v]=c(.58),g=m=>[d+h*.139*m,p+m*(r===5?.34:.236)+.024*ft(_r*m),v+.085*m];s(g,.004),l(g(1),r===5?.09:.067,r!==5)}let u=new it;return u.setAttribute("position",new Le(t,3)),u.setAttribute("color",new Le(n,3)),u.setIndex(i),u.computeVertexNormals(),u}function s0(r,e,t,...n){let i=new Ze(1e4,1e4),a={value:2.5};for(let u of n)u.onBeforeCompile=h=>{h.uniforms.focus={value:i},h.uniforms.flowerRange=a,h.vertexShader=`uniform vec2 focus; uniform float flowerRange;
`+h.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      if(distance(instanceMatrix[3].xz,focus)<flowerRange)gl_Position=vec4(2.,2.,2.,1.);
    `)};let o=new Qt({vertexColors:!0,side:2,roughness:.96}),s=t.map((u,h)=>{let d=new yr(o0(h,u),o,1024);return d.frustumCulled=!1,d.layers.set(3),d.receiveShadow=!0,d.count=0,r.add(d),d}),c=new Dt,l=new Map;for(let u of e){let h=Math.floor(u.x/4)+Math.floor(u.z/4)*128;l.has(h)||l.set(h,[]),l.get(h).push(u)}return(u,h=2.5)=>{if(!(a.value===h&&(u.x-i.x)**2+(u.z-i.y)**2<.04)){a.value=h,i.set(u.x,u.z);for(let d of s)d.count=0;for(let d=Math.floor((u.x-h)/4);d<=Math.floor((u.x+h)/4);d++)for(let p=Math.floor((u.z-h)/4);p<=Math.floor((u.z+h)/4);p++)for(let v of l.get(d+p*128)||[]){if((v.x-u.x)**2+(v.z-u.z)**2>=h*h)continue;let g=s[v.species],m=g.count++;c.position.set(v.x,v.y,v.z),c.rotation.set(.064*ft(v.z*71),v.x*74+v.z*47,.067*ft(v.x*83)),c.scale.set(v.r/.13,v.h,v.r/.13),c.updateMatrix(),g.setMatrixAt(m,c.matrix),g.setColorAt(m,qn(16777215,v.c.r/qn(t[v.species]).r))}for(let d of s)d.instanceMatrix.needsUpdate=!0,d.instanceColor&&(d.instanceColor.needsUpdate=!0)}}}var nl=class extends ct{constructor(e,t={}){super(e),this.isWater=!0;let n=this,i=t.textureWidth!==void 0?t.textureWidth:512,a=t.textureHeight!==void 0?t.textureHeight:512,o=t.clipBias!==void 0?t.clipBias:0,s=t.alpha!==void 0?t.alpha:1,c=t.time!==void 0?t.time:0,l=t.waterNormals!==void 0?t.waterNormals:null,u=t.sunDirection!==void 0?t.sunDirection:new F(.70707,.70707,0),h=new xe(t.sunColor!==void 0?t.sunColor:16777215),d=new xe(t.waterColor!==void 0?t.waterColor:8355711),p=t.eye!==void 0?t.eye:new F(0,0,0),v=t.distortionScale!==void 0?t.distortionScale:20,g=t.side!==void 0?t.side:0,m=t.fog!==void 0?t.fog:!1,f=new Fr,M=new F,S=new F,_=new F,b=new rt,y=new F(0,0,-1),T=new Mt,E=new F,w=new F,x=new Mt,A=new rt,U=new Zt,N=new Wr(i,a),G={name:"MirrorShader",uniforms:zs.merge([de.fog,de.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new rt},sunColor:{value:new xe(8355711)},sunDirection:{value:new F(.70707,.70707,0)},eye:{value:new F},waterColor:{value:new xe(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.3;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>
				}`},O=new ir({name:G.name,uniforms:zs.clone(G.uniforms),vertexShader:G.vertexShader,fragmentShader:G.fragmentShader,lights:!0,side:g,fog:m});O.uniforms.mirrorSampler.value=N.texture,O.uniforms.textureMatrix.value=A,O.uniforms.alpha.value=s,O.uniforms.time.value=c,O.uniforms.normalSampler.value=l,O.uniforms.sunColor.value=h,O.uniforms.waterColor.value=d,O.uniforms.sunDirection.value=u,O.uniforms.distortionScale.value=v,O.uniforms.eye.value=p,n.material=O,n.onBeforeRender=function(L,k,z){if(S.setFromMatrixPosition(n.matrixWorld),_.setFromMatrixPosition(z.matrixWorld),b.extractRotation(n.matrixWorld),M.set(0,0,1),M.applyMatrix4(b),E.subVectors(S,_),E.dot(M)>0)return;E.reflect(M).negate(),E.add(S),b.extractRotation(z.matrixWorld),y.set(0,0,-1),y.applyMatrix4(b),y.add(_),w.subVectors(S,y),w.reflect(M).negate(),w.add(S),U.position.copy(E),U.up.set(0,1,0),U.up.applyMatrix4(b),U.up.reflect(M),U.lookAt(w),U.far=z.far,U.updateMatrixWorld(),U.projectionMatrix.copy(z.projectionMatrix),A.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),A.multiply(U.projectionMatrix),A.multiply(U.matrixWorldInverse),f.setFromNormalAndCoplanarPoint(M,S),f.applyMatrix4(U.matrixWorldInverse),T.set(f.normal.x,f.normal.y,f.normal.z,f.constant);let D=U.projectionMatrix;x.x=(Math.sign(T.x)+D.elements[8])/D.elements[0],x.y=(Math.sign(T.y)+D.elements[9])/D.elements[5],x.z=-1,x.w=(1+D.elements[10])/D.elements[14],T.multiplyScalar(2/T.dot(x)),D.elements[2]=T.x,D.elements[6]=T.y,D.elements[10]=T.z+1-o,D.elements[14]=T.w,p.setFromMatrixPosition(z.matrixWorld);let B=L.getRenderTarget(),$=L.xr.enabled,Q=L.shadowMap.autoUpdate;n.visible=!1,L.xr.enabled=!1,L.shadowMap.autoUpdate=!1,L.setRenderTarget(N),L.state.buffers.depth.setMask(!0),L.autoClear===!1&&L.clear(),L.render(k,U),n.visible=!0,L.xr.enabled=$,L.shadowMap.autoUpdate=Q,L.setRenderTarget(B);let ne=z.viewport;ne!==void 0&&L.state.viewport(ne)}}},{sin:Ur,cos:bi,abs:rn,max:Pr,min:eo,floor:jn,hypot:wl,pow:l0}=Math,_a=917,ye=()=>(_a=_a*16807%2147483647)/2147483647,Ut=r=>Pr(0,eo(1,r)),ln=r=>r*r*(3-2*r),to=(r,e,t)=>r+(e-r)*t,c0=Float32Array.from({length:65536},()=>ye()*2-1),Za=(r,e)=>c0[(r&255)+256*(e&255)];function Ne(r,e){let t=jn(r),n=jn(e),i=ln(r-t),a=ln(e-n);return to(to(Za(t,n),Za(t+1,n),i),to(Za(t,n+1),Za(t+1,n+1),i),a)}var ht=(r,e=1)=>new xe(r).multiplyScalar(e);function Ai(r=!1){let e=new Uint8Array(1048576);for(let n=0;n<e.length;n+=4){let i=n/4%512/2,a=jn(n/2048)/2,o=147+39*Ne(i/4,a/4)+34*Ne(i,a)+75*(ye()-.5);e.set(r?[128+35*Ne(i/3,a),128+56*Ne(i/3,a),249,255]:[o,o,o,255],n)}let t=new Jn(e,512,512);return t.wrapS=t.wrapT=1e3,t.generateMipmaps=!0,t.magFilter=1006,t.minFilter=1008,t.needsUpdate=!0,t}function il(r,e,t,n,i,a,o,s){let c=new Xr(e,t,n,i).rotateX(-Math.PI/2).translate(0,0,a),l=c.attributes.position;for(let h=0;h<l.count;h++)l.setY(h,o(l.getX(h),l.getZ(h)));c.computeVertexNormals();let u=new ct(c,s);return r.add(u),u}function al(r,e){let{position:t,normal:n}=r.geometry.attributes,i=new Float32Array(t.count*3);for(let a=0;a<t.count;a++)e(t.getX(a),t.getY(a),t.getZ(a),n.getY(a),a).toArray(i,a*3);r.geometry.setAttribute("color",new wt(i,3))}function h0(r,e){let t=[[-191,-129,33],[-157,-125,38],[-120,-125,64],[-81,-133,58],[-46,-130,50],[-8,-138,52],[21,-130,28],[78,-161,31],[119,-152,44],[164,-147,55],[201,-111,47]];function n(o,s){let c=o+2.7*Ne(o/21,s/23)+.78*Ne(o/6,s/9),l=-90;for(let[v,g,m]of t){let f=s-g,M=c-v+f*(v<30?.33:-.23);l=Pr(l,m-wl(M*.94,f*.82)+rn(f)*.09)}let u=0,h=1;for(let v=21;v>.31;v*=.49){let g=1-rn(Ne((c+.26*s)/v,s/(v*1.48)));u+=h*(g*g-.42)*v*.46,h=.38+g*.75}let d=rn(Ne((c+.34*s)/1.6,s/6)),p=rn(Ne((o+.4*s)/.82,s/2.4))+.48*rn(Ne(o/.51,s/.67));return Pr(-6,l+u-1.31*d-.84*p+.49*Ne(o/.65,s/.86),10+8*Ne(o/40,s/26)+u*.58-rn(s+120)*.32)}let i=il(r,460,143,920,300,-127,n,new Qt({vertexColors:!0,map:e,roughness:1,bumpMap:e,bumpScale:.31}));e.repeat.set(13,5),i.material.onBeforeCompile=o=>{o.fragmentShader=o.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 strata=vec2(p.x+.36*p.z,p.y-.42*p.x+.14*p.z+1.9*sin(p.x*.24));
      float fold=texture2D(map,strata*.026).r;
      float seam=texture2D(map,(strata+fold*.62)*vec2(.007,.041)).r;
      float fracture=texture2D(map,(p.xy+vec2(.31,.13)*p.z)*.012).r;
      float bare=1.-smoothstep(.25,.92,diffuseColor.r);
      float fissure=smoothstep(.38,.56,seam+.32*(fracture-.55));
      float cracks=1.-smoothstep(.01,.052,abs(fracture+.25*fold-.64));
      diffuseColor.rgb*=mix(.69+.47*fold+.22*seam,(.31+.94*fold+.74*fracture)*(.27+.8*fissure),bare);
      diffuseColor.rgb*=1.-cracks*(.12+.52*bare);
    `).replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec3 faceDir=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
      normal=normalize(mix(normal,faceDir,.14+.24*bare));
    `)};let a=-100;return al(i,(o,s,c,l,u)=>{u%921===0&&(a=-100),a=Pr(a-.29,s);let h=Ut((a-s)*.62),d=6*Ne(o/5,c/7)+4*Ne(o+.35*c,c/3)+3*(ye()-.5),p=ln(Ut(.47+(s-28+38*(l-.64)+d-Pr(0,o-15)*.74)*.23)),v=ht(4474710).lerp(ht(9532249),Ut(.48+.46*Ne(o/8,c/9)+.31*Ne(o/2,s/3))).lerp(ht(2700620),ln(Ut((o-16)/33))).multiplyScalar(.55+.85*ye()),g=ht(10074079,1.44).lerp(ht(16775930,2.43),p*(1-h));return v.lerp(g,p).lerp(ht(1320778),h*(.83-.22*p))}),i}var Ci=r=>3.9+3.3*Ur((34-r)*.36+1.1)-10*ln(Ut((r-35)/5.8))+.3*Ur(r*.88),Kn=(r,e)=>rn(r-Ci(e))/wl(1,(Ci(e+.1)-Ci(e-.1))*5)-1.23-.22*Ur(e*.69)+.12*Ne(r*2,e*2),xa=(r,e)=>ln(Ut(Pr((23-e)/39,(r-9)/25,(-r-20)/26)+.15*Ne(r/9,e/10)));function nn(r,e){let t=Kn(r,e),n=Pr(0,rn(r)-17,-e-41,e-53)*(.095+.062*Ne(r/20,e/17))+.01*Pr(0,32-e),i=.32+.58*ln(Ut((e-39)/4.5))+.18*Ne(r/6,e/6)+.06*Ne(r/2,e/2)+.028*Ne(4*r,4*e)+n,a=xa(r,e)*(.6+.59*Ne(r/6,e/7)+.18*Ne(r/2,e/3))*ln(Ut(t/6));return to(-.48+.13*Ne(r,e),i+a,ln(Ut((t+1.05)/2.05)))}function u0(r){let e=Ai();e.repeat.set(24,24);let t=il(r,184,184,538,538,0,nn,new Qt({vertexColors:!0,map:e,bumpMap:e,bumpScale:.034,roughness:1}));t.receiveShadow=!0,t.material.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 groundPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 patchUV=groundPos.xz*vec2(.0026,.005);
      float lightPatch=smoothstep(.43,.68,texture2D(map,patchUV).r);
      diffuseColor.rgb*=mix(vec3(.72,.81,.92),vec3(1.25,1.16,.99),lightPatch);
    `)},al(t,(i,a,o)=>{let s=ht(2443811).lerp(ht(8227138),Ut(.48+.41*Ne(i/8,o/7)+.31*Ne(i,o)+.26*Ne(i/3,o/3)));s.lerp(ht(7963240),Ut(.47*Ne(i/3,o/4)+.35*xa(i,o)));let c=Ut(1.52-Kn(i,o)*2+.36*Ne(i*3,o*3));return s.multiplyScalar(.68+.62*ye()).lerp(ht(6772805,.5+ye()),c).lerp(ht(2572096),Ut(-a*3))});let n=il(r,520,460,270,230,28,(i,a)=>{let o=Pr(rn(i)-62,a-62);return Pr(-8,o*(.32+.16*Ne(i/36,a/45))+4*Ne(i/9,a/11)+Ne(i,a)-9)},new Qt({vertexColors:!0,roughness:1}));return al(n,(i,a,o)=>ht(2504229).lerp(ht(4737097),Ut(a/25)).multiplyScalar(.65+ye()*.42)),{land:t,rim:n}}function d0(r,e){let t=[],n=[],i=new Map,a=new rt,o=new Hr,s=new F;function c(_,b,y,T,E,w,x,A){let U=ye()*6.28;if(e?.(b,T))return;let N=_+":"+jn(b/12)+":"+jn(T/12);i.has(N)||i.set(N,{type:_,items:[]}),o.setFromAxisAngle(s.set(0,1,0),U),a.compose(new F(b,y,T),o,s.set(E,w,x)),i.get(N).items.push([a.clone(),A])}let l=new Ni({side:2,vertexColors:!0}),u=[];function h(_){let b=[],y=[];function T(w,x,A,U,N=U){b.push(...w,...x,...A),y.push(...N,...U,...U)}_(T);let E=new it;E.setAttribute("position",new Le(b,3)),E.setAttribute("color",new Le(y,3)),E.computeVertexNormals(),u.push(E)}let d=[1,1,1];h(_=>{for(let b=0;b<14;b++){let y=ye()*6.28,T=ye()-.5,E=ye()-.5,w=.35+ye()*.7,x=bi(y),A=Ur(y);_([T-.05*A,0,E+.05*x],[T+.05*A,0,E-.05*x],[T+.32*x,w,E+.32*A],d,[.13,.19,.07])}}),h(_=>{let b=[.23,.4,.043];_([-.013,0,0],[.013,0,0],[0,1.04,0],b),_([0,0,-.012],[0,0,.012],[0,1.04,0],b);for(let y=0;y<5;y++){let T=y*2.4,E=.19+.12*y;_([0,E,0],[.19*bi(T),E+.18,.19*Ur(T)],[.056*Ur(T),E+.095,-.056*bi(T)],b)}}),h(_=>{for(let b=0;b<9;b++){let y=b*6.283/9,T=(x,A,U)=>[A*bi(y+x),U+.27*A*Ur(y+x),A*Ur(y+x)],E=T(0,.48,.11),w=T(0,1,.34+ye()*.16);for(let x of[-1,1]){let A=T(x*.37,.79,.34);_([0,0,0],E,A,d,[.36,.25,.2]),_(E,w,A,d)}_([0,.25,0],T(0,.31,.12),T(.7,.31,.12),[1,.61,.045])}});for(let _ of[9,27]){let b=new un(1,_,Math.ceil(_*.7)),y=b.attributes.position,T=[];for(let E=0;E<y.count;E++){let w=y.getX(E),x=y.getY(E),A=y.getZ(E),U=1+.15*Ne(w*2+x,A*2)+.069*Ne(w*5,A*5+x*2)+.033*Ne(w*11+x,A*10);y.setXYZ(E,w*U+.17*x,eo(.82+.13*w,x*U)+.05*Ne(w*6,A*6),A*U);let N=.51+.44*Ut(x+.15)+.11*Ne(w*6+x,A*6);T.push(N,N,N*.97)}b.setAttribute("color",new Le(T,3)),b.computeVertexNormals(),u.push(b)}let p=e?[11437001,9853107,6517680,15972919,16776429,12810396]:[11955674,10045123,5336268,16763941,16775391,13787306];for(let _=0;_<109e3;_++){let b=(ye()-.5)*(_<57e3?35:100),y=_<57e3?18+ye()*34:ye()*104-48,T=nn(b,y),E=Kn(b,y);if(E<.42){if(E>-1.4&&ye()<.46){let z=.024+.15*ye()**4;c(3,b,T,y,z,z*.64,z*.8,ht(10655363,.34+ye()*.72))}continue}let w=(.14+.21*ye())*eo(1,E),x=Ne(b/3,y/3)+.55*Ne(b,y),A=xa(b,y),U=ht(e?3758388:4611890).lerp(ht(e?9870930:10526018),Ut(.32+.45*Ne(b/4,y/3)+.28*ye()));if(U.lerp(ht(7372898),Ut(A*.57+.32*Ne(b,y))).multiplyScalar(.52+ye()*.69),c(0,b,T-.052,y,w,w*(.5+.68*ye()+.22*A+.16*x),w,U),ye()>Pr(.018,.2+.4*x+.08*Ne(b*2,y*2))*(1-.88*A))continue;let N=jn(Ut(.5+.54*Ne(b/5,y/6)+ye()*.28-.14)*5.99),G=ye()<.72?N:jn(ye()*6),O=ht(p[G],.68+ye()*.48),L=(.26+ye()*.27)*eo(1,E),k=.033+ye()*.033;c(1,b,T-.025,y,L,L,L,ht(16777215)),c(2,b,T+L-.025,y,k,k,k,O),e?.(b,y)||t.push({x:b,y:T-.025,z:y,h:L,r:k,species:G,c:O})}for(let _=0;_<330;_++){let b=ye()*90-39,y=ye()*86-37;if(Kn(y,b)<.85||ye()>.12+.73*xa(y,b))continue;let T=.18+.67*ye();for(let E=0;E<7;E++){let w=y+ye()*2-1,x=b+ye()*2-1,A=T*(.18+.8*ye()**2);c(A>.19?4:3,w,nn(w,x)-A*.12,x,A,A*.87,A*1.22,ht(11380637,.64+.63*ye())),A>.22&&!e?.(w,x)&&n.push([w,x,A*1.14])}}for(let _=0;_<2600;_++){let b=ye()*80-30,y=Ci(b)+(ye()<.5?-1:1)*(1+ye()*3),T=Kn(y,b);T<.09||T>.68||Ne(y,b)<-.18||c(0,y,nn(y,b)-.04,b,.14,.13+ye()*.26,.14,ht(6385718,.6+ye()*.44))}let v=_a;for(let _=0;_<24e3;_++){let b=ye()*59-25,y=ye()*48-30;if(Kn(b,y)<.28||ye()>.59+.48*Ne(b/3,y/3))continue;let T=.21+.26*ye();c(0,b,nn(b,y)-.055,y,T,T*(.49+.38*ye()),T,ht(6320697,.41+ye()*.74))}_a=v;let g=new Ni({vertexColors:!0,side:2,emissive:1050641}),m=l.clone(),f=s0(r,t,p,m,g),M=Ai(),S=new Qt({vertexColors:!0,roughness:1,map:M,bumpMap:M,bumpScale:.019});S.onBeforeCompile=_=>{_.fragmentShader=_.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 q=vec2(pos.x+pos.z*.69,pos.y-.24*pos.x+pos.z*.32);
      float vein=texture2D(map,q*.062).r;
      float layer=texture2D(map,(q+vein*.12)*vec2(.18,.57)).r;
      float split=(1.-smoothstep(.003,.027,abs(vein+.14*layer-.54)))*smoothstep(.42,.71,layer);
      vec3 mineral=mix(vec3(.67,.72,.78),vec3(1.19,1.04,.85),smoothstep(.32,.8,vein));
      diffuseColor.rgb*=mineral*(.52+layer)*(.99-.52*split);
      diffuseColor.rgb+=.097*smoothstep(.72,.85,layer);
    `)};for(let{type:_,items:b}of i.values()){let y=new yr(u[_],_>=3?S:_===2?g:_===1?m:l,b.length);b.forEach(([T,E],w)=>{y.setMatrixAt(w,T),y.setColorAt(w,E)}),y.receiveShadow=!0,y.castShadow=_>=3||_===1,e&&(y.userData.plant=_),y.computeBoundingSphere(),_<3&&y.layers.set(_+1),r.add(y)}return{rocks:n,updateFlowers:f}}function p0(r,e,t){let n=[];function i(u,h,d=!1){let p=new Qt({roughness:1,side:d?2:0,vertexColors:d}),v=new yr(u,p,h.length),g=new Dt;h.forEach(([m,f,M,S,_,b,y,T=0,E=0],w)=>{g.position.set(m,f,M),g.rotation.set(0,T,E,"YXZ"),g.scale.set(S,_,b),g.updateMatrix(),v.setMatrixAt(w,g.matrix),v.setColorAt(w,y)}),v.castShadow=v.receiveShadow=!0,r.add(v)}function a(u){let h=[],d=[];for(let m=0;m<(u?45:113);m++){let f=function(w,x,A){return[y*(w*bi(S)-x*Ur(S)),b+A*y,y*(w*Ur(S)+x*bi(S))]},M=function(w,x,A){h.push(...w,...x,...A);for(let U of[.47,.86,1.12])d.push(U*T,U*T,U*T)};var p=f,v=M;let S=m*2.4+ye()*.42,_=m/(u?45:113),b=u?.09+.89*_:.19+.81*_,y=(u?.67*Math.sqrt(1-_):.185*l0(1-_,.72))*(.67+.45*ye()),T=.46+.42*_+ye()*.33,E=u?.14+.83*Ur(m*1.74):-.36+ye()*.27;for(let w of[-1,1]){M(f(0,0,0),f(.57,.27*w,E*.62),f(1,0,E));for(let x=0;x<3;x++){let A=.17+x*.2;M(f(A,0,A*E),f(A+.34,0,(A+.34)*E+.08),f(A+.29,(.37-.21*A)*w,(A+.25)*E+.19*ye()))}}}let g=new it;return g.setAttribute("position",new Le(h,3)),g.setAttribute("color",new Le(d,3)),g.computeVertexNormals(),g}let o=[],s=[];for(let u=0;u<1520;u++){let h=ye()*112-52,d=ye()*100-51,p=xa(h,d),v=Kn(h,d);if(v<.88||ye()>p*(.61+.57*Ne(h/8,d/9))+.033)continue;let g=nn(h,d);if(v>3&&p>.16&&ye()<.54&&!n.some(([m,,f])=>wl(h-m,d-f)<2.45)){let m=(2.4+ye()*5.6)*(.58+.45*p),f=m*(.82+.4*ye());o.push([h,g,d,f,m,f,ht(2114104).lerp(ht(6520905),ye()*.74),ye()*6]),n.push([h,g+m*.41-.09,d,m*.022,m*.86,m*.022,ht(5653301)])}else{let m=.36+ye()*.76;s.push([h,g-.07,d,m*1.65,m,m*1.38,ht(5466157).lerp(ht(8754255),ye()),ye()*6])}}let c=u=>e?u.filter(([h,,d])=>!e(h,d)):u,l=c(n);return t?(t.pines=c(o),t.shrubs=c(s)):(i(new Li(.12,1,1,8),l),i(a(!1),c(o),!0),i(a(!0),c(s),!0)),l}var f0={n:Ne,height:nn,river:Ci,texture:Ai};function m0(r,e){let t=e?e(r,f0):{mountain:h0(r,Ai()),...u0(r),height:nn,river:Ci};e&&(_a=710747863);let n=d0(r,t.onTrail),i=e?{}:null,a=p0(r,t.onTrail,i),o=t.bed||new Xr(28,164,98,512),s=o.attributes.position,c=Float32Array.from({length:s.count},(v,g)=>Ut(-t.height(s.getX(g),-s.getY(g))*2.45));o.setAttribute("depthFactor",new wt(c,1));let l=new nl(o,{textureWidth:e?768:512,textureHeight:e?480:320,waterNormals:Ai(!0),alpha:.79,sunDirection:new F(-1,.73,.258).normalize(),waterColor:1456440,distortionScale:e?.34:1.05,fog:!0});l.rotation.x=-Math.PI/2,l.material.transparent=!0;let u=l.material;u.vertexShader=`attribute float depthFactor; varying float depthMix;
`+u.vertexShader.replace("void main() {","void main() { depthMix=depthFactor;"),u.fragmentShader=`varying float depthMix;
`+u.fragmentShader.replace("outgoingLight, alpha","outgoingLight, alpha * mix(.4,1.,depthMix)").replace("vec3 outgoingLight = albedo;",`
      vec3 outgoingLight=albedo*mix(vec3(.73,.93,.86),vec3(.39,.69,.92),depthMix)
        + vec3(.005,.022,.036) + smoothstep(.08,.4,surfaceNormal.z)*vec3(.35,.49,.6);`),e&&(u.fragmentShader=u.fragmentShader.replace("vec3 outgoingLight=albedo*",`
      float lake=smoothstep(120.,190.,abs(worldPosition.x));
      albedo=mix(albedo,mix(vec3(.016,.23,.21),reflectionSample,.32+.60*pow(1.-theta,2.)),lake);
      vec3 outgoingLight=albedo*`).replace("vec3(.39,.69,.92),depthMix","vec3(.39,.69,.92),depthMix*(1.-lake)").replace("smoothstep(.08,.4,surfaceNormal.z)","(1.-lake)*smoothstep(.08,.4,surfaceNormal.z)"));let h=l.onBeforeRender,d=new rt().makeScale(0,0,0),p=-1;return l.onBeforeRender=function(v,g,m,...f){if(l.noMirror)return;let M=u.uniforms.time.value;!l.refreshNow&&(M-p<(l.refreshInterval||0)||d.equals(m.matrixWorld))||(l.refreshNow=!1,p=M,d.copy(m.matrixWorld),h.call(this,v,g,m,...f))},l.material.uniforms.size.value=9.5,r.add(l),{...t,water:l,trunks:a,camp:i,...n,flock:i0(r,nn,Ne,Ai())}}var Ar;function zo(){if(Ar)return Ar;let r=512,e=r-1,t=new Uint8Array(r*r*4),n=94048,i=()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296,a=Float32Array.from({length:r*r},i),o=h=>h*h*(3-2*h),s=(h,d,p)=>h+(d-h)*p,c=h=>Math.max(0,Math.min(255,Math.round(h*255)));function l(h,d,p){let v=p-1,g=h*p/r,m=d*p/r,f=Math.floor(g),M=Math.floor(m),S=o(g-f),_=o(m-M),b=f&v,y=f+1&v,T=(M&v)*r,E=(M+1&v)*r;return s(s(a[b+T],a[y+T],S),s(a[b+E],a[y+E],S),_)}function u(h,d){let p=h/8,v=d/8,g=Math.floor(p),m=Math.floor(v),f=4,M=4,S=0;for(let y=g-1;y<=g+1;y++)for(let T=m-1;T<=m+1;T++){let E=(y&63)+r*(T&63),w=y+.09+a[E]*.82-p,x=T+.09+a[E+131]*.82-v,A=w*w+x*x;A<f?(M=f,f=A,S=E):A<M&&(M=A)}let _=.085+.41*a[S+275],b=Math.min((_-Math.sqrt(f))*6,(M-f)*6);return .4+Math.min(1,Math.max(0,b))*(.15+.44*a[S+379])-.18*Math.exp(-b*b*4)}for(let h=0;h<r;h++)for(let d=0;d<r;d++){let p=d+r*h,v=l(d,h,8),g=l(h,d,16),m=l(d,-h,32),f=l(h,d,64),M=l(-h,d,128),S=l(d,h,256),_=a[(h+91&e)*r+(d+217&e)];t[p*4]=c(.34*_+.23*S+.19*M+.15*f+.09*m),t[p*4+1]=c(.39*v+.25*g+.18*m+.11*f+.07*M),t[p*4+2]=c(.5+.88*(Math.abs(.45*g+.29*m+.15*f+.11*M-.5)-.12)+.09*(_-.5)),t[p*4+3]=c(u(d+1.9*(m-.5),h+1.9*(g-.5)))}return Ar=new Jn(t,r,r),Ar.wrapS=Ar.wrapT=1e3,Ar.generateMipmaps=!0,Ar.magFilter=1006,Ar.minFilter=1008,Ar.anisotropy=2,Ar.needsUpdate=!0,Ar}function Tl(r,e,t={},n=""){let i=new Qt({roughness:.96,vertexColors:!0,map:zo(),...t});return i.name=r,i.customProgramCacheKey=()=>r,i.onBeforeCompile=a=>{a.vertexShader=`varying vec3 site;
`+a.vertexShader.replace("#include <project_vertex>",`
     #include <project_vertex>
     site = transformed;
     #ifdef USE_INSTANCING
       site = (instanceMatrix*vec4(site,1.)).xyz;
     #endif
   `),n&&(a.vertexShader=`attribute float crag; varying float rock;
`+a.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
rock=crag;`)),a.fragmentShader=`varying vec3 site;
`+n+a.fragmentShader.replace("#include <map_fragment>","").replace("#include <color_fragment>",`
       #include <color_fragment>
       float relief=0.;
       float facets=0.;
       float rangeToEye=length(vViewPosition);
       ${e}
     `).replace("#include <normal_fragment_maps>",`
       #include <normal_fragment_maps>
       vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
       vec3 face=cross(sx,sy);
       normal=normalize(mix(normal,normalize(face),facets));
       vec3 tx=cross(sy,normal),ty=cross(normal,sx);
       float area=dot(sx,tx);
       vec3 gradient=(tx*dFdx(relief)+ty*dFdy(relief))*sign(area)/max(abs(area),.00000001);
       normal=normalize(normal-gradient/(1.+length(gradient)*1.9));
     `)},i}function g0(){return Tl("\u51B0\u8680\u5CA9\u58C1\u4E0E\u9AD8\u5C71\u8349\u7538",`
   vec3 p=site;
   vec4 patchTex=texture2D(map,p.xz*.0127+p.y*.0018);
   vec4 tiny=texture2D(map,p.xz*.37);
   vec4 turf=texture2D(map,mat2(.76,-.65,.65,.76)*p.xz*.091);
   float lightPatch=smoothstep(.28,.73,patchTex.g+.26*(turf.g-.5));
   vec3 light=mix(vec3(.71,.81,.94),vec3(1.11,1.09,1.01),lightPatch);
   float ice=rock*smoothstep(.32,.83,diffuseColor.b);
   float gravel=max(1.-smoothstep(.12,.87,p.y),smoothstep(.62,.93,rock))*(1.-ice);
   float fleck=(tiny.a-.44)*gravel;
   float grain=(tiny.r-.5)*.38+(turf.r-.5)*.57+(turf.g-.5)*.4;
   vec3 grassTint=mix(vec3(.69,.85,.83),vec3(1.08,1.05,.87),smoothstep(.18,.79,turf.g));
   diffuseColor.rgb*=light*mix(grassTint,vec3(1.),max(gravel,rock))*(.96+grain*(1.-ice*.68)+fleck*.72);
   relief=(.013*tiny.r+.021*turf.r+.014*fleck)*(1.-smoothstep(18.,64.,rangeToEye));
   // A meadow has no stratigraphy. Keep the extra projections, fissures
   // and snow-channel math entirely off fragments below the exposed rock.
   if(rock>.003){
   vec3 wn=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);
   vec3 weights=abs(wn)*wn*wn;
   weights/=max(.001,weights.x+weights.y+weights.z);
   vec4 stone=texture2D(map,p.zy*.051)*weights.x+
              texture2D(map,p.xz*.051)*weights.y+
              texture2D(map,p.xy*.051)*weights.z;
   vec2 strata=vec2(p.x-.74*p.z,p.y-.27*p.x+.13*p.z+2.2*sin(p.x*.074+p.z*.027)+stone.g*1.55);
   vec4 layers=texture2D(map,strata*vec2(.009,.047));
   vec4 veins=texture2D(map,(strata+.22*layers.g)*vec2(.046,.161));
   float stepBand=smoothstep(.34,.61,layers.g+.40*(stone.g-.5));
   float cracks=1.-smoothstep(.411,.484,layers.b+.5*(veins.b-.48));
   float snow=smoothstep(.34,.83,diffuseColor.b);
   vec4 flutes=texture2D(map,vec2(p.x+.29*p.z+stone.g*1.7,p.y+.29*p.x)*vec2(.078,.016));
   float steep=1.-smoothstep(.42,.87,wn.y);
   float fissure=smoothstep(.60,.79,flutes.g+steep*.17-.09*stone.r);
   float exposed=rock*(1.-snow*.86);
   float ridges=(stone.r-.5)*.74+(stone.b-.50)*1.31+(veins.r-.50)*.38;
   float lamina=(stepBand-.5)*.49-.37*cracks+.55*(flutes.g-.5)-.19*fissure;
   vec3 slate=mix(vec3(.75,.84,.99),vec3(1.16,1.055,.91),smoothstep(.25,.78,stone.g));
   diffuseColor.rgb*=mix(vec3(1.),slate*clamp(1.+ridges+lamina,.36,1.6),exposed);
   float iceChannel=clamp(snow*rock*(.23+.77*steep)*fissure,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.18,.245),iceChannel*.76);
   diffuseColor.rgb*=1.+snow*(.43*(layers.g-.51)+.5*(flutes.r-.5));
   relief+=exposed*(.14*stone.b+.11*layers.g+.041*lamina+.01*veins.r);
   relief*=1.-.84*ice;
   facets=rock*(.09+exposed*.22);
   }
 `,{},`varying float rock;
`)}function mh(){return Tl("\u7802\u783E\u3001\u571F\u8DEF\u4E0E\u8F66\u8F99",`
   vec2 p=site.xz;
   vec4 gravel=texture2D(map,p*.265);
   vec4 dirt=texture2D(map,mat2(.85,.52,-.52,.85)*p*.075);
   vec4 fine=texture2D(map,p*.71);
   float side=abs(vMapUv.x), shoulder=smoothstep(.60,.99,side+.35*(dirt.g-.5)+.21*(gravel.g-.5));
   float track=1.-smoothstep(.035,.18,abs(side-.44+.045*(dirt.g-.5)));
   float stones=gravel.a*.74+fine.a*.26-.43;
   float ground=.92+.43*(dirt.g-.5)+.53*(gravel.r-.5)+.57*stones+.42*(fine.r-.5);
   float worn=track*(.11+.17*dirt.g);
   diffuseColor.rgb*=mix(vec3(.93,.96,1.04),vec3(1.03,.98,.91),dirt.g)*ground*(1.-worn);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.136,.056)*ground,shoulder*.62);
   if(side+(.5-dirt.g)*.18+(.5-gravel.g)*.19+(.5-fine.r)*.08>.943)discard;
   relief=(.008*gravel.r+.017*stones+.003*fine.r-.028*worn)*(1.-smoothstep(12.,50.,rangeToEye));
 `,{side:2,polygonOffset:!0,polygonOffsetUnits:-1,polygonOffsetFactor:-1})}function v0(){let r=Tl("\u9AD8\u539F\u98CE\u5316\u6728\u4E0E\u77F3\u6750",`
   // Cut away only the railing between the avatar and the chase camera.
   vec2 nearPlane=rail<1.5?vec2(1.,0.):vec2(0.,1.);
   float a=dot(nearPlane,site.xz-cameraPosition.xz);
   float b=dot(nearPlane,site.xz-avatar.xz);
   if(rail>.5&&a*b<0.&&distance(site,avatar)<9.&&length(cameraPosition-avatar)>1.)discard;
   vec3 p=site;
   vec3 n=abs(normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz));
   // The bridge spans X. The other overlooks have planks spanning X instead.
   float crossBridge=step(-110.,p.x)*step(p.x,-64.)*step(p.z,-105.);
   vec2 board=mix(p.xz,p.zx,crossBridge);
   vec2 along=mix(vec2(p.y,p.x+p.z),board,step(.65,n.y));
   float by=step(.65,n.y)*floor(along.y*4.57);
   vec2 q=vec2(along.x+.2*by,along.y);
   vec4 knots=texture2D(map,q*vec2(.23,.29));
   float ripple=(knots.g-.5)*.027+sin(along.x*2.2+by)*.0017;
   vec4 grain=texture2D(map,(q+vec2(0.,ripple))*vec2(.12,1.95));
   vec4 fine=texture2D(map,(q+vec2(0.,ripple))*vec2(.32,3.76));
   float wood=step(1.18*diffuseColor.g,diffuseColor.r)*step(diffuseColor.r,.65);
   float stria=(grain.g-.5)*.60+(fine.r-.5)*.34+(knots.g-.5)*.36;
   float line=(1.-smoothstep(.42,.47,grain.b))*.17;
   float bleached=smoothstep(.52,.76,knots.g);
   diffuseColor.rgb*=mix(1.+.15*(knots.r-.5),.96+stria-line,wood);
   diffuseColor.rgb+=vec3(.045,.047,.039)*bleached*wood;
   relief=wood*(stria*.004-line*.008)*(1.-smoothstep(6.,33.,rangeToEye));
 `,{side:2}),e=r.onBeforeCompile,t=new F;return r.userData.viewer=t,r.onBeforeCompile=n=>{e(n),n.uniforms.avatar={value:t},n.uniforms.gust=r.userData.gust,n.vertexShader=`attribute float guard; varying float rail;uniform float gust;
`+n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        if(guard<0.){
          float flap=sin(position.x*3.4+position.z*2.73+gust*3.1);
          transformed.z+=.077*flap;
          transformed.y+=.035*abs(flap);
        }`).replace("site = transformed;","rail=guard;site = transformed;"),n.fragmentShader=`uniform vec3 avatar; varying float rail;
`+n.fragmentShader},r}function _0(){let r=new ir({side:1,depthWrite:!1,uniforms:{weather:{value:zo()},time:{value:0}},vertexShader:`
     varying vec3 direction;
     void main(){
       direction=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,fragmentShader:`
     uniform sampler2D weather;
     uniform float time;
     varying vec3 direction;
     float formation(vec2 q){
       vec2 a=q+.039*(vec2(texture2D(weather,q*.74).g,texture2D(weather,q*.91+.41).g)-.5);
       return .61*texture2D(weather,a).g+.26*texture2D(weather,a*2.3).g+
              .13*texture2D(weather,a*5.9).g;
     }
     void main(){
       vec3 d=normalize(direction),sun=normalize(vec3(-.81,.59,.21));
       float y=max(0.,d.y), glow=max(0.,dot(d,sun));
       float zen=pow(smoothstep(.0,.82,y),.49);
       vec3 sky=mix(vec3(.67,.795,.89),vec3(.035,.195,.439),smoothstep(0.,.72,zen));
       sky=mix(sky,vec3(.016,.078,.22),smoothstep(.37,1.,y));
       sky+=vec3(.68,.56,.39)*(.33*pow(glow,4.)+.25*pow(glow,22.));
       vec2 uv=d.xz*(.28/(.34+y)) + vec2(.526,.193) + vec2(.00039,.000064)*time;
       float vapour=formation(uv);
       float shadow=.68*texture2D(weather,uv+vec2(-.012,.004)).g+.32*vapour;
       float falloff=smoothstep(.045,.23,y)*(1.-.61*smoothstep(.32,.9,y));
       float density=smoothstep(.49,.64,vapour)*falloff;
       float shade=smoothstep(.42,.63,shadow-.51*(vapour-shadow));
       vec3 white=mix(vec3(1.,.982,.932),vec3(.50,.625,.769),shade*.87);
       float edge=1.-smoothstep(.01,.072,abs(vapour-.563));
       white+=vec3(.17,.145,.107)*edge*(.26+glow);
       vec4 veil=texture2D(weather,uv*vec2(.81,2.88)+.23);
       float high=smoothstep(.47,.7,veil.g)*(.9-abs(y-.48))*.34;
       sky=mix(sky,vec3(.93,.965,1.),max(0.,high));
       sky=mix(sky,white,density*.94);
       sky+=vec3(1.,.85,.61)*(pow(glow,125.)*.63+smoothstep(.99986,.99994,glow)*5.);
       gl_FragColor=vec4(sky,1.);
       #include <colorspace_fragment>
     }
   `}),e=new ct(new un(1e3,48,32),r);return e.renderOrder=4,e}function x0(r){let e=r.material;e.uniforms.waveNoise={value:zo()},e.uniforms.liveMirror={value:1},e.fragmentShader=`uniform sampler2D waveNoise;
   uniform float liveMirror;
   vec2 ripple(vec2 q){
     vec4 a=texture2D(waveNoise,q);
     vec4 b=texture2D(waveNoise,q+vec2(.473,.317));
     return vec2(a.g,b.g)-.5;
   }
 `+e.fragmentShader.replace(/vec4 noise = getNoise[\s\S]*?vec3 diffuseLight/,`
     vec2 q=worldPosition.xz;
     float lake=smoothstep(119.,180.,abs(q.x));
     float slow=time*.007;
     vec2 drift=vec2(slow,-slow*.47);
     vec2 swells=ripple(q*vec2(.023,.082)+drift);
     vec2 wind=ripple(mat2(.81,-.58,.58,.81)*q*vec2(.113,.237)-drift*2.64);
     vec2 rapids=ripple(q*vec2(.092,.21)-vec2(.018,.168)*time);
     vec2 slope=mix(rapids*.83+wind*.36,swells*.122+wind*.079,lake);
     vec3 surfaceNormal=normalize(vec3(slope.x,1.,slope.y));
     vec3 diffuseLight`).replace("vec3 worldToEye = eye-worldPosition.xyz;","vec3 worldToEye = cameraPosition-worldPosition.xyz;").replace(/vec2 distortion =[\s\S]*?gl_FragColor = vec4[\s\S]*?;/,`
     vec2 distortion=surfaceNormal.xz*mix(.082,.12,lake)*(.66+.34*clamp(8./distance,0.,1.));
     vec2 mirrorUV=mirrorCoord.xy/mirrorCoord.w+distortion;
     vec3 mirrorColor=texture2D(mirrorSampler,clamp(mirrorUV,.003,.997)).rgb;
     float fresnel=pow(1.-clamp(dot(surfaceNormal,eyeDirection),0.,1.),3.6);
     float depth=smoothstep(.03,.97,depthMix);
     vec3 deep=mix(vec3(.039,.167,.164),vec3(.013,.147,.168),lake);
     float plume=texture2D(waveNoise,worldPosition.xz*.013+swells*.035).g;
     vec3 waterTint=mix(vec3(.17,.32,.238),deep,depth)*(.77+.43*plume);
     float facing=clamp(dot(surfaceNormal,sunDirection),0.,1.);
     float lit=getShadowMask();
     vec3 skyFallback=mix(vec3(.113,.22,.26),vec3(.63,.78,.88),fresnel);
     vec3 reflection=mix(skyFallback,mirrorColor,liveMirror);
     vec3 body=waterTint*(.52+.6*facing)*(.56+.44*lit);
     float gloss=pow(clamp(dot(reflect(-sunDirection,surfaceNormal),eyeDirection),0.,1.),175.);
     float strength=mix(.124,.24,lake)+fresnel*mix(.42,.57,lake);
     vec3 outgoingLight=mix(body,reflection,strength)+sunColor*gloss*lit*1.32;
     outgoingLight+=(1.-lake)*vec3(.39,.48,.52)*smoothstep(.13,.35,abs(rapids.x+rapids.y))*depth;
     gl_FragColor=vec4(outgoingLight,mix(.28,.86,depth)*(.92+.08*lake));
   `);let t=new Map,n=r.geometry.attributes.position;for(let o=0;o<n.count;o+=4){let s=Math.floor(n.getX(o)/18),c=Math.floor(-n.getY(o)/18),l=s+c*256;t.has(l)||t.set(l,new Tn(new F((s+.5)*18,0,(c+.5)*18),16))}let i=new Pi,a=new rt;return(o,s)=>{o.updateMatrixWorld(),i.setFromProjectionMatrix(a.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse));let c=1/0;for(let h of t.values())i.intersectsSphere(h)&&(c=Math.min(c,h.distanceToPoint(o.position)));r.visible=Number.isFinite(c);let l=s==="high"?210:s==="medium"?114:48,u=1-Ir.smoothstep(c,l*.66,l);e.uniforms.liveMirror.value===0&&u>0&&(r.refreshNow=!0),e.uniforms.liveMirror.value=u,r.noMirror=!u}}var Ms=new Map;function M0(r,e,t,n){let i=[r,e,t,n].join(".");if(Ms.has(i))return Ms.get(i);let a=[],o=r+1;for(let c=0;c<e;){let l=c===0||c===e-1?c+1:Math.min(c+n,e-1);for(let u=0;u<r;){let h=u===0||u===r-1?u+1:Math.min(u+t,r-1),d=u+c*o,p=h+c*o,v=u+l*o,g=h+l*o;if(c===0)for(let m=d;m<p;m++)a.push(m,v,m+1);else if(u)a.push(d,v,p);else for(let m=d;m<v;m+=o)a.push(m,m+o,p);if(l===e)for(let m=v;m<g;m++)a.push(m,m+1,p);else if(h===r)for(let m=p;m<g;m+=o)a.push(v,m+o,m);else a.push(v,g,p);u=h}c=l}let s=new ma(a,1);return Ms.set(i,s),s}function y0(r){for(let n of r.children){let i=n.geometry,{widthSegments:a,heightSegments:o}=i.parameters;i.computeBoundingBox();let s=i.boundingBox.getSize(new F);n.userData.peak=i.boundingBox.max.y>42&&i.boundingBox.max.z>=-265&&i.boundingBox.min.z<=-45,n.userData.levels=[i.index];for(let c of[1.05,2.35,4.5,9]){let l=d=>d*5<=c?6:d*3<=c?4:d*1.72<=c?2:1,u=l(s.x/a),h=l(s.z/o);n.userData.levels.push(u+h===2?i.index:M0(a,o,u,h))}}let e=new F(1/0,0,0),t;return(n,i)=>{if(t===i&&e.distanceToSquared(n)<4)return;t=i,e.copy(n);let a=i==="low"?1.65:i==="high"?.67:1;for(let o of r.children){let s=o.geometry.boundingBox.distanceToPoint(n)*a*(o.userData.peak&&i!=="low"?.42:1),c=s>450?4:s>260?3:s>125?2:s>53?1:0;o.geometry.index=o.userData.levels[c]}}}var Ao={value:0},Oc=new WeakSet;function ol(r,e=!1){if(Oc.has(r))return;Oc.add(r);let t=r.onBeforeCompile,n=r.customProgramCacheKey();r.customProgramCacheKey=()=>n+" wind "+e,r.onBeforeCompile=(i,a)=>{t.call(r,i,a),i.uniforms.gust=Ao,r.isMeshLambertMaterial&&(i.fragmentShader=i.fragmentShader.replace("#include <normal_fragment_begin>",`
     #include <normal_fragment_begin>
     // Thin blades transmit some light through their shaded side.
     normal=normalize(normal*.74+mat3(viewMatrix)*vec3(0.,.56,0.));
   `)),i.vertexShader=`uniform float gust;
`+i.vertexShader.replace("#include <project_vertex>",`
    #include <project_vertex>
    vec2 root=instanceMatrix[3].xz;
    float flutter=sin(dot(root,vec2(1.42,.61))+gust*1.64);
    float wave=sin(dot(root,vec2(.86,-1.42))+gust*2.55);
    float flex=${e?"1.":"clamp(transformed.y,0.,1.)"};
    vec3 drift=vec3(.022*flutter+.011*wave,-.0017*abs(flutter),.011*wave);
    mvPosition.xyz+=(viewMatrix*vec4(drift,0.)).xyz*flex*flex;
    gl_Position=projectionMatrix*mvPosition;
   `)}}function Fc(r,e){let t=new it;for(let n of["position","color","normal"]){let i=r.attributes[n];t.setAttribute(n,new wt(i.array.slice(0,9*e),3))}return t}function S0(){let r=[],e=[];for(let n=0;n<8;n++){let i=n*Math.PI/4;r.push(0,.14,0,Math.cos(i),.4,Math.sin(i),Math.cos(i+.76),.4,Math.sin(i+.76)),e.push(.48,.38,.28,1,1,1,1,1,1)}let t=new it;return t.setAttribute("position",new Le(r,3)),t.setAttribute("color",new Le(e,3)),t.computeVertexNormals(),t}function b0(r){let e=r.children.filter(h=>h.userData.plant!==void 0);for(let h of e)h.userData.plant<3&&ol(h.material,h.userData.plant===2);for(let h of r.children)h.isInstancedMesh&&!h.frustumCulled&&h.layers.mask===8&&ol(h.material);let t=Array.from({length:5},(h,d)=>e.find(p=>p.userData.plant===d).geometry),n=new Qn(1,0),i=n.attributes.position,a=new Float32Array(i.count*3);for(let h=0;h<i.count;h++)a.fill(.71+.32*i.getY(h),h*3,h*3+3);n.setAttribute("color",new wt(a,3)),n.setAttribute("uv",new wt(new Float32Array(i.count*2),2));let o=[Fc(t[0],6),Fc(t[1],2),S0(),n,t[3]],s=[13,12,12,7,11],c=[9,19,24,19,61],l=new F(1/0,0,0),u;return(h,d,p)=>{if(u===d&&l.distanceToSquared(h)<.45)return;l.copy(h),u=d;let v=d==="high"?1.35:d==="low"?.62:1;for(let g of e){let m=g.userData.plant,f=g.boundingSphere.center.distanceTo(h),M=Math.max(0,f-g.boundingSphere.radius);g.visible=m<3?f<(m===0?p.grass:p.flowers):M<c[m]*v,g.visible&&(g.geometry=f<s[m]*v?t[m]:o[m],m===4&&M>25*v&&(g.geometry=n),g.castShadow=(m===4||m===1)&&M<12*v)}}}function w0(){let r=[1,.92,.85],e=0,t=0,n=0,i=0,a=0;function o(){n=i=a=0}function s(c){if(!(c>0&&c<=.15))return o(),t=0,!1;if(++i,n+=c,c>.024&&a++,n<1.05||i<10)return!1;let l=n/i,u=a/i;return t=l<.0185&&u<.1?t+n:0,o(),e<r.length-1&&l>.023&&u>.32?(e++,!0):e>0&&t>=8?(e--,t=0,!0):!1}return{sample:s,reset(){e=0,t=0,o()},get ratio(){return r[e]}}}function T0(r){let e=new rl({antialias:!0});document.body.prepend(e.domElement);let t=new Bs,n=new Zt(59,1,.06,r?1100:600),i=window.matchMedia("(prefers-reduced-motion: reduce)");n.rotation.order="YXZ";let a={low:{ratio:.85,width:1216,grass:17,flowers:24,reflection:.19,shadows:!1},medium:{ratio:1.25,width:1700,grass:24,flowers:36,reflection:.066,shadows:!0},high:{ratio:1.75,width:2400,grass:34,flowers:55,reflection:.024,shadows:!0}},o="medium",s=a[o],c=w0();function l(){return r?Math.min(devicePixelRatio,s.ratio,s.width/innerWidth)*c.ratio:Math.min(devicePixelRatio,1.5,1900/innerWidth)}function u(){n.aspect=innerWidth/innerHeight,n.updateProjectionMatrix(),e.setPixelRatio(l()),e.setSize(innerWidth,innerHeight)}u(),window.addEventListener("resize",u);let h=m0(t,r),{water:d,updateFlowers:p}=h,v=r&&h.tiles.children[0].material.map,g=r&&y0(h.tiles),m=r&&b0(t),f=r&&x0(d);e.toneMapping=4,e.toneMappingExposure=r?1.03:1.09,n.layers.enableAll();let M=t.children.filter(x=>x.isInstancedMesh&&x.frustumCulled&&x.layers.mask!==1);t.fog=r?new _o(11586011,.00247):new _o(8892386,.00245),t.add(r?new bo(13756159,14272684,1.89):new bo(12770303,16768955,1.56));let S=r?new To(16772046,3.78):new To(16768940,4.35);t.add(S,S.target),e.shadowMap.enabled=!0,e.shadowMap.type=2,e.shadowMap.autoUpdate=!1,S.castShadow=!0,S.shadow.mapSize.set(2048,2048),Object.assign(S.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:155}),S.shadow.normalBias=.035,S.shadow.bias=-2e-4;function _(){S.target.position.copy(n.position),S.position.copy(n.position).add(r?new F(-63,45.9,16.3):new F(-66,39,-11)),e.shadowMap.needsUpdate=!0}let b=r?_0():new ct(new un(480,48,32),new ir({side:1,depthWrite:!1,vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 dir;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
    float noise2(vec2 p){
      vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);
      vec3 c=mix(vec3(.78,.92,1.),vec3(.003,.127,.40),pow(smoothstep(.0,.54,d.y),.53));
      c+=vec3(1.,.76,.45)*pow(max(0.,dot(d,normalize(vec3(-66.,39.,-11.)))),5.)*.73;
      vec2 uv=d.xz/max(.04,d.y)*vec2(1.4,4.);
      float clouds=noise2(uv)*.52+noise2(uv*2.3)*.27+noise2(uv*4.5)*.14+noise2(uv*11.)*.07;
      c=mix(c,vec3(1.),smoothstep(.53,.87,clouds)*.55*smoothstep(.05,.23,d.y));
      float sunDot=max(0.,dot(d,normalize(vec3(-66.,39.,-11.))));
      c+=vec3(1.,.82,.49)*(pow(sunDot,75.)*1.2+smoothstep(.99984,.99995,sunDot)*5.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));t.add(b);let y=-1e3;function T(x){if(o=x,c.reset(),s=a[x],r){let A=o==="high"?2048:1536,U=o==="high"?40:31;S.shadow.mapSize.x!==A&&(S.shadow.map?.dispose(),S.shadow.map=null,S.shadow.mapSize.set(A,A),Object.assign(S.shadow.camera,{left:-U,right:U,top:U,bottom:-U}),S.shadow.camera.updateProjectionMatrix());let N=o==="high"?4:1;v.anisotropy!==N&&(v.anisotropy=N,v.needsUpdate=!0)}e.shadowMap.enabled=s.shadows,d.refreshInterval=s.reflection,d.refreshNow=!0,y=-1e3,u()}function E(x){r&&o==="medium"&&c.sample(x)&&(e.setPixelRatio(l()),d.refreshNow=!0)}function w(x){let A=n.position;if(r&&(g(A,o),f(n,o),Ao.value=i.matches?0:x*.001,b.material.uniforms.time.value=Ao.value),p(A,r?o==="high"?2.85:o==="low"?1.15:2.12:2.5),(A.distanceTo(S.target.position)>14||y<0)&&_(),x-y>(o==="medium"&&r?83:65)&&(e.shadowMap.needsUpdate=!0,y=x),d.material.uniforms.time.value=x*.001,b.position.copy(A),r)m(A,o,s);else for(let U of M)U.visible=U.boundingSphere.center.distanceTo(A)<(U.layers.mask===2?s.grass:s.flowers);e.render(t,n)}return{scene:t,camera:n,renderer:e,...h,render:w,setQuality:T,adjust:E,get quality(){return o}}}var cr=[-360,360,-315,225],El=[["\u5E7A\u59B9\u5CF0",-9,-165,88,1.26,.99],["\u4E09\u5CF0",44,-141,63,1.03,.86],["\u4E8C\u5CF0",87,-126,56,.91,.78],["\u5927\u5CF0",131,-103,50,.71,.7]],gh=[[-240,-105,32,47],[225,-85,48,68],[214,-201,32,28]],Mr=[{name:"\u82B1\u6D77\u8425\u5730",area:"\u8425\u5730",point:[0,44.35],aim:[0,-155],pitch:-.14,tip:"\u6CBF\u82B1\u6EAA\u5411\u5317\uFF0C\u53BB\u96EA\u5CF0\u811A\u4E0B\u770B\u770B\u3002"},{name:"\u6BD4\u8D5B\u62A5\u540D",area:"\u8425\u5730",point:[-4.5,46.4],aim:[-3,41],tip:"\u6309 E \u62A5\u540D\u53C2\u52A0\u5C71\u5730\u8FD0\u52A8\u4F1A\u3002"},{name:"\u89C2\u666F\u53F0",area:"\u8425\u5730",point:[-20,36],aim:[20,-156],tip:"\u4FEF\u77B0\u8425\u5730\u4E0E\u73AF\u5F62\u8F66\u9053\u3002"},{name:"\u76F8\u6251\u573A",area:"\u8425\u5730",point:[14,53],aim:[0,-155],tip:"\u4ECE\u8349\u7538\u6728\u53F0\u773A\u671B\u96EA\u5CF0\u3002"},{name:"\u732B\u9F3B\u6881",area:"\u5168\u666F",point:[74,175],aim:[55,-135],pitch:-.17,tip:"\u4ECE\u5DE6\u5230\u53F3\u4F9D\u6B21\u662F\u5E7A\u59B9\u5CF0\u3001\u4E09\u5CF0\u3001\u4E8C\u5CF0\u548C\u5927\u5CF0\u3002"},{name:"\u4EBA\u53C2\u679C\u576A",area:"\u53CC\u6865\u6C9F",point:[-217,52],aim:[-247,-100],pitch:-.12,tip:"\u7A7F\u8FC7\u8349\u7538\uFF0C\u6CBF\u89C2\u5149\u8DEF\u5317\u884C\u81F3\u56DB\u59D1\u5A1C\u63AA\u3002"},{name:"\u56DB\u59D1\u5A1C\u63AA",area:"\u53CC\u6865\u6C9F",point:[-240,-57],aim:[-244,-125],pitch:-.105,tip:"\u8D70\u4E0A\u6E56\u7554\u6808\u9053\uFF0C\u5BFB\u627E\u5012\u6620\u5728\u6E56\u4E2D\u7684\u67AF\u6728\u3002"},{name:"\u5E03\u8FBE\u62C9\u5CF0\u89C2\u666F\u70B9",area:"\u53CC\u6865\u6C9F",point:[-224,-177],aim:[-200,-247],pitch:.21,tip:"\u7ECF\u5E61\u548C\u767D\u5854\u80CC\u540E\u662F\u5C42\u53E0\u7684\u5CA9\u5CF0\u3002"},{name:"\u6749\u6797\u6EAA\u8C37",area:"\u957F\u576A\u6C9F",point:[-6,-7],aim:[-25,-100],tip:"\u6CBF\u6EAA\u8C37\u5411\u897F\u5317\uFF0C\u8D70\u8FDB\u9488\u53F6\u6797\u3002"},{name:"\u67AF\u6811\u6EE9",area:"\u957F\u576A\u6C9F",point:[-89,-137],aim:[-89,-179],pitch:-.078,tip:"\u6728\u6865\u6A2A\u8DE8\u6D45\u6EAA\uFF0C\u783E\u77F3\u6EE9\u4E0A\u6563\u843D\u7740\u67AF\u6728\u3002"},{name:"\u6728\u9AA1\u5B50",area:"\u957F\u576A\u6C9F",point:[-92,-218],aim:[-15,-148],pitch:.323,tip:"\u4ECE\u6797\u95F4\u8349\u576A\u5411\u4E1C\u5357\uFF0C\u8FD1\u770B\u5E7A\u59B9\u5CF0\u897F\u58C1\u3002"},{name:"\u5C71\u811A\u77F3\u5761",area:"\u957F\u576A\u6C9F",point:[-25,-64],aim:[-9,-165],pitch:.14,tip:"\u6CBF\u7740\u5C71\u810A\u5411\u4E0A\u6500\u722C\uFF0C\u53BB\u627E\u901F\u964D\u8D77\u70B9\u3002"},{name:"\u5E7A\u59B9\u5CF0\u5357\u810A",area:"\u96EA\u5C71",point:[-9,-135],aim:[-18,-53],pitch:-.54,tip:"\u96EA\u5730\u5BB9\u6613\u6253\u6ED1\uFF0C\u5C71\u811A\u6709\u901F\u964D\u7EC8\u70B9\u65D7\u3002"},{name:"\u671D\u5C71\u576A",area:"\u6D77\u5B50\u6C9F",point:[157,83],aim:[58,-130],pitch:-.065,tip:"\u4ECE\u9AD8\u5C71\u8349\u7538\u56DE\u671B\u56DB\u5EA7\u76F8\u8FDE\u7684\u5C71\u5CF0\u3002"},{name:"\u5927\u6D77\u5B50",area:"\u6D77\u5B50\u6C9F",point:[211,-13],aim:[206,-95],pitch:-.11,tip:"\u6CBF\u5927\u6D77\u5B50\u4E1C\u5CB8\u7EE7\u7EED\u5411\u5317\uFF0C\u524D\u5F80\u82B1\u6D77\u5B50\u3002"},{name:"\u82B1\u6D77\u5B50",area:"\u6D77\u5B50\u6C9F",point:[226,-169],aim:[206,-228],pitch:-.105,tip:"\u5728\u5C71\u8C37\u6DF1\u5904\u7684\u6E56\u8FB9\u770B\u6D45\u6EE9\u4E0E\u91CE\u82B1\u3002"}],Oo=[{width:2.15,way:[[-25,48],[-51,65],[-98,108],[-145,116],[-183,99],[-209,69],[-215,51],[-229,30],[-226,3],[-246,-28],[-270,-52],[-283,-89],[-281,-119],[-259,-161],[-226,-181],[-237,-213],[-232,-228]]},{width:1.04,way:[[-270,-52],[-257,-49],[-240,-52]]},{width:1.15,way:[[-26,21],[-39,2],[-49,-35],[-70,-70],[-82,-91],[-99,-110],[-95,-137],[-104,-168],[-96,-196],[-92,-218],[-112,-253]]},{width:1.22,way:[[13,64],[39,82],[64,107],[81,126],[88,148],[82,170],[81,179],[74,178]]},{width:1.12,way:[[64,107],[99,113],[129,101],[157,83],[184,63],[194,35],[207,15],[211,-13],[247,-11],[268,-37],[286,-92],[267,-143],[226,-169],[194,-161],[172,-186],[174,-212],[195,-241]]}],la=new Map,Al=(r,e)=>Math.floor(r/8)+Math.floor(e/8)*512;for(let r of Oo){let e=new Ii(r.way.map(([t,n])=>new F(t,0,n)));r.path=e.getSpacedPoints(Math.ceil(e.getLength()/.55));for(let t of r.path)for(let n=-1;n<=1;n++)for(let i=-1;i<=1;i++){let a=Al(t.x+n*8,t.z+i*8);la.has(a)||la.set(a,[]),la.get(a).push([t.x,t.z,(r.width+.95)**2])}}var E0=(r,e,t=0)=>!!la.get(Al(r,e))?.some(([n,i,a])=>(n-r)**2+(i-e)**2<(Math.sqrt(a)-.95+t)**2),Cl=(r,e)=>!!la.get(Al(r,e))?.some(([t,n,i])=>(t-r)**2+(n-e)**2<i);function A0(r,e){return!!(Cl(r,e)||Mr.some(({point:[t,n]})=>(t-r)**2+(n-e)**2<7**2)||r>61&&r<85&&e>130&&e<184||r>137&&r<165&&e>52&&e<85||r>-233&&r<-208&&e>-199&&e<-171||Math.abs(r+240)<5&&e>-72&&e<-48||r>-100&&r<-71&&e>-148&&e<-128||r>-101&&r<-62&&e>-229&&e<-201||e<=-43&&e>=-138&&Math.abs(r-(-34-(e+46)*.3))<7)}function C0(r,e,t){let n=1/0,i;for(let a of Mr){let o=(r-a.point[0])**2+(e-a.point[1])**2;o<n&&(n=o,i=a)}if(n<(i.area==="\u8425\u5730"?5:17)**2)return i.name;for(let[a,o,s]of El)if(Math.hypot(r-o,e-s)<19)return a;for(let[a,[o,s,c,l]]of gh.entries())if(((r-o)/(c+9))**2+((e-s)/(l+9))**2<1)return["\u56DB\u59D1\u5A1C\u63AA","\u5927\u6D77\u5B50","\u82B1\u6D77\u5B50"][a];return r<-158?"\u53CC\u6865\u6C9F":r>156||r>104&&e>0?"\u6D77\u5B50\u6C9F":e<-72&&r>-52?"\u56DB\u59D1\u5A18\u5C71 \xB7 \u96EA\u5CAD":e>123?"\u732B\u9F3B\u6881\u5C71\u810A":r<-56||e<-28?"\u957F\u576A\u6C9F":t?"\u82B1\u6EAA\u6D45\u6EE9":e<10?"\u6749\u6797\u6EAA\u8C37":"\u82B1\u6D77\u8349\u7538"}var vh=-8.53,_h=40.65,ro=5.68,yi=3.61,Rl=-.645,Bc=Math.sin(Rl),kc=Math.cos(Rl),xh=.065,no=r=>.822+r*xh;function Co(r,e,t=0){let n=r-vh,i=e-_h;if(Math.abs(n)>7||Math.abs(i)>7)return-1/0;let a=n*Bc+i*kc;return Math.abs(a)<=ro+t&&Math.abs(n*kc-i*Bc)<=yi+t?no(a):-1/0}function R0(r,e){let t=e(r,"deckCrossing",({box:n,cylinder:i})=>{let a=2*ro/46,o=-Math.atan(xh);for(let s=0;s<46;s++){let c=(s+.5)*a-ro,l=no(c),u=[10713685,9595724,9990995,10516820,9990228][s%5];n(u,0,l-.074,c,yi*2,.148,a-.004,o);for(let h of[-1,1])i(2503483,h*(yi-.21),l+.002,c,.023,.008,o),s%4===0&&n(16307345,h*(yi-.31),l+.009,c,.29,.012,.127,o)}for(let s of[-yi+.12,-1.1,1.1,yi-.12]){n(8872263,s,no(0)-.24,0,.217,.227,ro*2,o);for(let c of[-4.77,-1.71,1.71,4.77]){let l=no(c)+.73;i(8872263,s,l*.5-1.04,c,.113,l)}}},vh,0,_h);return t.rotation.y=Rl,t.name="\u8425\u5730\u8FC7\u6EAA\u6728\u6865",t}var je=(r=0,e=0,t=0)=>new F(r,e,t),{clamp:bt,damp:xt}=Ir,st=(r,e)=>Math.hypot(r.x-e.x,r.z-e.z),Gt=(r,e)=>Math.atan2(r.x-e.x,r.z-e.z),an=(r,e)=>Math.atan2(Math.sin(e-r),Math.cos(e-r)),jt=r=>je(-Math.sin(r),0,-Math.cos(r)),zi=r=>je(Math.cos(r),0,-Math.sin(r)),io=Mr[0].point,Ro=Mr[12].point,Zn=Mr[1].point,hr=Mr[3].point,ca=7.8,U0=[Ro,[-10,-122],[-15,-108],[-17,-94],[-22,-78],[-26,-61],[-33,-49]],D0=[[-11,43],[-17,49],[-24,48],[-27.35,44],[-27.5,33],[-25,20],[-21,13],[-15,15],[-11,21],[-11,30],[-6,36]],P0=new Ii(D0.map(([r,e])=>je(r,0,e)),!0),tt=P0.getSpacedPoints(132).slice(0,-1),tr={x:-24.8,z:22.6,width:2.05,length:5.4,rise:1.34},Mn={x:-20,z:36,width:3.4,length:2.65},Mh=(r,e)=>r>=cr[0]&&r<=cr[1]&&e>=cr[2]&&e<=cr[3];function L0(r,e){let t=1/0;for(let n of tt)t=Math.min(t,(n.x-r)**2+(n.z-e)**2);return Math.sqrt(t)}function I0(r){let{width:e,height:t,widthSegments:n,heightSegments:i}=r.geometry.parameters,a=r.geometry.attributes.position.array,o=a[0],s=a[2];return(c,l)=>{let u=(c-o)*n/e,h=(l-s)*i/t;if(u<0||h<0||u>=n||h>=i)return-1/0;let d=Math.floor(u),p=Math.floor(h),v=u-d,g=h-p,m=3*(d+(n+1)*p)+1,f=m+3*(n+1);return v+g<1?a[m]*(1-v-g)+a[m+3]*v+a[f]*g:a[f+3]*(v+g-1)+a[f]*(1-v)+a[m+3]*(1-g)}}function N0(r){let e=r.expanded?null:[r.land,r.rim,r.mountain].map(I0),t=r.expanded?r.height:(_,b)=>Math.max(...e.map(y=>y(_,b))),n=new Map,i=new Map,a=(_,b)=>Math.floor(_/4)+Math.floor(b/4)*512;function o(_,b,y,T,E){for(let w=Math.floor((_-y)/4);w<=Math.floor((_+y)/4);w++)for(let x=Math.floor((b-T)/4);x<=Math.floor((b+T)/4);x++){let A=w+x*512;i.has(A)||i.set(A,[]),i.get(A).push({x:_,z:b,w:y,l:T,y:E})}}let s=(_,b)=>n.get(a(_,b))||c,c=[];function l(_,b,y,T){let E={x:_,z:b,r:y,tree:T,y:t(_,b)};for(let w=-1;w<=1;w++)for(let x=-1;x<=1;x++){let A=a(_+w*4,b+x*4);n.has(A)||n.set(A,[]),n.get(A).push(E)}}for(let[_,,b,y]of r.trunks)l(_,b,y,!0);for(let[_,b,y]of r.rocks)l(_,b,y,!1);let u=t(Mn.x,Mn.z)+.46,h=t(...hr)+1.2;function d(_,b){let y=Math.max(t(_,b),Co(_,b));for(let T of i.get(a(_,b))||c)Math.abs(_-T.x)<T.w&&Math.abs(b-T.z)<T.l&&(y=Math.max(y,T.y));Math.abs(_-Mn.x)<Mn.width&&Math.abs(b-Mn.z)<Mn.length&&(y=Math.max(y,u)),(_-hr[0])**2+(b-hr[1])**2<(ca+.32)**2&&(y=Math.max(y,h)),Math.abs(_-tr.x)<tr.width&&b>=tr.z-tr.length&&b<tr.z&&(y+=tr.rise*(tr.z-b)/tr.length);for(let T of s(_,b))if(!T.tree){let E=T.r*T.r-(_-T.x)**2-(b-T.z)**2;E>0&&(y=Math.max(y,T.y+.61*Math.sqrt(E)))}return y}function p(_,b,y=.34){return je((d(_+y,b)-d(_-y,b))/(2*y),0,(d(_,b+y)-d(_,b-y))/(2*y))}function v(_,b){let y=d(_,b);return y>46?"snow":y>30||_>-43&&_<35&&b<-57&&y>8||s(_,b).some(T=>!T.tree&&(T.x-_)**2+(T.z-b)**2<T.r**2)?"rock":y<.23?"mud":"grass"}function g(_,b,y=.55){return Mh(_,b)&&s(_,b).every(T=>(T.x-_)**2+(T.z-b)**2>(T.r+y)**2)}function m(_,b,y=.48,T=()=>!1){for(let E=0;E<125;E++){let w=.46*Math.sqrt(E),x=_+w*Math.cos(E*2.4),A=b+w*Math.sin(E*2.4);if(g(x,A,y)&&!T(x,A)&&d(x,A)>-.2&&p(x,A).length()<1.8)return je(x,d(x,A),A)}return je(io[0],d(...io),io[1])}let f=(_,b,y)=>l(_,b,y,!0),M=(_,b,y)=>l(_,b,y,!1);function S(_,b){if(Number.isFinite(Co(_,b))||i.get(a(_,b))?.some(T=>Math.abs(_-T.x)<T.w&&Math.abs(b-T.z)<T.l))return"board";let y=v(_,b);return y==="snow"||y==="rock"?y:"step"}return{ground:t,floor:d,near:s,slope:p,clear:g,safe:m,surface:v,ringY:h,deckY:u,river:r.river,addDeck:o,addObstacle:f,addRock:M,corridor:A0,onTrail:Cl,inTrail:E0,footstep:S}}var{abs:Ki,min:ys,max:Yi,hypot:Vc}=Math,lr=1/90,z0={grass:1,rock:.76,mud:.49,snow:.24},sl=class{constructor(e,t){this.land=e,this.score=t,this.list=[],this.uid=0,this.now=0,this.effects=[],this.impacts=0}create(e,t,n,i={}){let a={id:++this.uid,kind:e,p:je(t,this.land.floor(t,n),n),v:je(),spin:je(),rotation:je(),mass:10,r:.4,h:.8,bounce:.24,yaw:0,awake:!1,ground:!0,active:!0,timer:0,credit:null,ownerUntil:0,down:0,hitAt:-9,age:0,...i};return(a.vehicle||a.player||a.animal||a.human)&&(a.awake=!0),a.start=a.p.clone(),this.list.push(a),a}remove(e){e.active=!1,this.list=this.list.filter(t=>t!==e)}reset(e,t=e.start){e.p.copy(t),e.v.setScalar(0),e.spin.setScalar(0),e.rotation.setScalar(0),e.ground=!0,e.down=0,e.awake=!!(e.vehicle||e.player||e.animal||e.human),e.credit=null,e.ownerUntil=0,e.age=0,e.hitAt=-9}fx(e,t,n=1){this.effects.length<90&&this.effects.push({kind:e,p:t.clone(),strength:n})}mark(e,t,n=0,i=!1){e.awake=!0,e.credit=t,e.ownerUntil=this.now+5,e.chain=n,e.stone=i||e.kind==="boulder"}strike(e,t,n,i,a=0,o){let s=jt(t),c=0;for(let l of this.list){if(!l.active||l===e||l.passenger||l.immune||l.hitAt>this.now-.29||o?.has(l))continue;let u=l.p.x-e.p.x,h=l.p.z-e.p.z,d=u*s.x+h*s.z;if(d<-.16||d>l.r+1.44||Ki(u*s.z-h*s.x)>.56+l.r||l.p.y>e.p.y+1.36||l.p.y+l.h<e.p.y-.16)continue;let p=bt(Math.sqrt(42/l.mass),.24,1.53),v=n*p;l.v.addScaledVector(s,v),l.v.y+=v*(l.kind==="boulder"?.23:.51),l.spin.add(je(s.z,.35,-s.x).multiplyScalar(v*.72)),this.mark(l,a),l.hitAt=this.now,l.ground=!1,this.hit(l,i,a,v),o?.add(l),c++}return c}hit(e,t,n,i){(e.human||e.animal)&&(e.down=Yi(e.down,bt(.23*i,1.2,3.6))),e.kind==="tent"&&(e.crushed=!0,e.r=.58),e.vehicle&&i>8&&(e.tip=1),e.kind==="table"&&t!=="\u5DE8\u77F3\u8FDE\u9501"&&(t="\u6380\u7FFB\u91CE\u9910\u684C"),e.kind==="tent"&&t!=="\u5DE8\u77F3\u8FDE\u9501"&&(t="\u51B2\u8FDB\u5E10\u7BF7"),n!=null&&!e.player&&this.score.award(t,e,void 0,n),this.fx("hit",e.p,ys(2,i/9)),this.impacts++}tether(e,t,n){if(!t.active||t.passenger)return!1;let i=t.p.clone().sub(e.p);i.y+=t.h*.53-.91;let a=i.length();if(a>6.9||!Number.isFinite(a))return!1;if(a<1.43)return!0;i.divideScalar(a);let o=t.v.dot(i)-e.v.dot(i),s=bt(79*(a-1.43)+11*o,0,215),c=t.mass/(e.mass+t.mass);return e.v.addScaledVector(i,s*c*n),t.v.addScaledVector(i,-s*(1-c)*n),this.mark(t,0),!0}integrate(e,t){let{p:n,v:i,spin:a}=e,o=this.land;if(!Number.isFinite(n.x+n.y+n.z+i.x+i.y+i.z+a.lengthSq())||n.y<-16||n.y>116||!Mh(n.x,n.z)){this.reset(e);return}e.age+=t,e.down=Yi(0,e.down-t);let s=e.kind==="boulder"||e.down>0||e.tip>0,c=(e.player||e.human||e.animal||e.vehicle)&&!s,l=Vc(i.x,i.z),u=e.ground;if(u&&s){let m=o.slope(n.x,n.z,.47);i.addScaledVector(m,-t*16/(1+m.lengthSq()))}if(!c&&u){let m=Math.exp(-t*(s?e.down?1.13:.36:4.15)*z0[o.surface(n.x,n.z)]);if(i.x*=m,i.z*=m,s){let f=bt(7*t,0,1);a.x+=(i.z/e.r-a.x)*f,a.z+=(-i.x/e.r-a.z)*f}}i.clampLength(0,36),a.clampLength(0,22);let h=n.x,d=n.z;n.x=bt(n.x+t*i.x,cr[0],cr[1]),n.z=bt(n.z+t*i.z,cr[2],cr[3]),(n.x===cr[0]||n.x===cr[1])&&(i.x*=-.25),(n.z===cr[2]||n.z===cr[3])&&(i.z*=-.25),e.stuck=!1;for(let m of o.near(n.x,n.z)){if(!m.tree||n.y>m.y+5)continue;let f=n.x-m.x,M=n.z-m.z,S=Vc(f,M),_=m.r+e.r;if(S>=_)continue;let b=S?f/S:1,y=S?M/S:0,T=ys(0,b*i.x+y*i.z);n.x+=b*(_-S),n.z+=y*(_-S),i.x-=1.24*T*b,i.z-=1.24*T*y,e.stuck=!0,T<-5&&(this.fx("hit",n),a.y+=T*.3,e.vehicle&&T<-12&&(e.tip=1))}let p=o.floor(n.x,n.z),v=(e.player||e.animal)&&!s,g=v?.66:e.vehicle?.29:.24;if(p-n.y>g&&(!v||n.z>-70)&&(n.x=h,n.z=d,p=o.floor(n.x,n.z),i.x*=-.15,i.z*=-.15,e.stuck=!0),e.vehicle&&u&&l>5&&n.z<17.2&&d>=17.2&&Ki(n.x+24.8)<2.05&&(i.y=Yi(i.y,l*.48)),i.y-=18*t,n.y+=i.y*t,e.ground=n.y<=p||u&&i.y<=0&&n.y-p<.11,e.ground){let m=-i.y;!u&&m>2.5&&(e.landed=m,this.fx("dust",n),m>13&&(e.player||e.animal||e.human)&&(e.down=1.85),m>15&&e.vehicle&&(e.tip=1),m>6&&!c&&this.fx("thud",n)),n.y=p,i.y=!c&&m>2?m*e.bounce:0,i.y>0&&(e.ground=!1)}c||(e.rotation.addScaledVector(a,t),a.multiplyScalar(Math.exp(-t*(e.ground?3:.27))),!s&&e.ground&&l<.075&&a.lengthSq()<.05&&this.now>e.ownerUntil&&(e.awake=!1,i.setScalar(0),a.setScalar(0)))}contact(e,t){if(e.player&&t.kind==="tent"&&!t.crushed||t.player&&e.kind==="tent"&&!e.crushed)return;let n=t.p.x-e.p.x,i=t.p.z-e.p.z,a=e.r+t.r,o=n*n+i*i;if(o>=a*a)return;let s=e.down?.57:e.h,c=t.down?.57:t.h,l=t.p.y+c*.5-e.p.y-s*.5,u=(s+c)*.5-Ki(l);if(u<=0)return;let h=Math.sqrt(o),d=u<a-h&&Ki(l)>.25,p=d?je(0,Math.sign(l),0):h<1e-6?je(1):je(n/h,0,i/h),v=1/e.mass,g=1/t.mass,m=d?u:a-h,f=Yi(0,m-.006)*.73/(v+g);e.p.addScaledVector(p,-f*v),t.p.addScaledVector(p,f*g);let M=e.v.dot(p)-t.v.dot(p);if(M<.035)return;e.awake=t.awake=!0;let S=(1+Yi(e.bounce,t.bounce))*M/(v+g);if(e.v.addScaledVector(p,-S*v),t.v.addScaledVector(p,S*g),M<2.35)return;let[_,b]=e.v.dot(p)+S*v>-(t.v.dot(p)-S*g)?[e,t]:[t,e];if(b.hitAt>this.now-.42)return;let y=S/b.mass;if(y<1.45)return;let T=_.driver??(_.ownerUntil>this.now?_.credit:null);b.hitAt=this.now;let E=_===e?1:-1;b.spin.add(je(p.z*E,.16,-p.x*E).multiplyScalar(y*.78)),M>4&&(b.v.y+=ys(7,y*.4)),T!=null&&this.mark(b,T,(_.chain||0)+1,_.stone),M>3.4&&(this.hit(b,_.vehicle?"\u8F66\u8F6E\u51B2\u649E":_.stone?"\u5DE8\u77F3\u8FDE\u9501":"\u8FDE\u9501\u78B0\u649E",T,y),_.vehicle&&M>11&&b.mass>85&&(_.tip=1))}step(e){this.now+=e;let t=this.list.filter(n=>n.active&&!n.passenger);for(let n of t)(n.awake||n.down||n.tip)&&this.integrate(n,e);t.sort((n,i)=>n.p.x-n.r-(i.p.x-i.r));for(let n=0;n<t.length;n++){let i=t[n];for(let a=n+1;a<t.length;a++){let o=t[a];if(o.p.x-o.r>i.p.x+i.r)break;!(i.awake||o.awake)||Ki(i.p.z-o.p.z)>i.r+o.r||i.ignore===o||o.ignore===i||i.immune||o.immune||this.contact(i,o)}}}},O0=["\u521D\u6765\u4E4D\u5230","\u8C03\u76AE\u5C71\u7F8A","\u666F\u533A\u6076\u9738","\u5931\u63A7\u5C71\u7F8A","\u56DB\u59D1\u5A18\u5C71\u7F8A\u738B"],ll=[["\u96EA\u810A\u6500\u767B\u8005","\u722C\u4E0A\u5E7A\u59B9\u5CF0\u5357\u810A\u7684\u65D7\u95E8"],["\u7F8A\u7F8A\u5DF4\u58EB","\u9A7E\u9A76\u8F7D\u7F8A\u89C2\u5149\u8F66"],["\u725B\u987F\u7BA1\u4E0D\u4E86\u6211","\u4E00\u6B21\u817E\u7A7A\u5B8C\u6210\u4E24\u6B21\u7FFB\u8F6C"],["\u7F8A\u754C\u9886\u8896","\u53EC\u96C6 20 \u53EA\u5C71\u7F8A"],["\u666F\u533A\u6076\u9738","\u8FBE\u5230\u4E94\u661F\u6DF7\u4E71"],["\u81EA\u7531\u843D\u4F53\u5B9E\u9A8C","\u9AD8\u5760\u540E\u91CD\u65B0\u7AD9\u8D77"],["\u4F60\u6321\u7740\u6211\u62CD\u7167\u4E86","\u95EF\u8FDB 10 \u6B21\u5408\u5F71"]],F0={\u666E\u901A\u51B2\u649E:100,\u84C4\u529B\u51B2\u649E:100,\u5954\u8DD1\u51B2\u649E:100,\u7A7A\u4E2D\u51B2\u649E:100,\u820C\u5934\u51FA\u51FB:50,\u6380\u7FFB\u91CE\u9910\u684C:200,\u5F81\u7528\u89C2\u5149\u8F66:500,\u7A7A\u4E2D\u7FFB\u8F6C:300,\u5DE8\u77F3\u8FDE\u9501:1e3,\u7529\u5F00\u8FFD\u5175:800,\u8FDE\u9501\u78B0\u649E:150,\u51B2\u8FDB\u5E10\u7BF7:150,\u987A\u8D70\u5348\u9910:150,\u610F\u5916\u5165\u955C:100,\u8F66\u8F6E\u51B2\u649E:150,\u76F8\u6251\u51FA\u754C:250,\u7F8A\u7FA4\u51FA\u51FB:100},cl=class{constructor(){this.total=0,this.heat=0,this.combo=0,this.last=-99,this.now=0,this.photos=0,this.earned=new Set;try{let e=JSON.parse(localStorage.getItem("alpine.badges.v01"));Array.isArray(e)&&(this.earned=new Set(e))}catch{}this.notice="",this.until=0,this.popUntil=0,this.repeats=new Map}get level(){return 1+[12,31,58,89].filter(e=>this.heat>=e).length}notify(e,t=2.4){this.notice=e,this.until=this.now+t}unlock(e){if(!this.earned.has(e)){this.earned.add(e),this.badge=ll[e][0],this.badgeUntil=this.now+4;try{localStorage.setItem("alpine.badges.v01",JSON.stringify([...this.earned]))}catch{}}}award(e,t,n,i=0){let a=n??F0[e]??100,o=this.round;if(o?.mode===1){let c=t?.id,l=c!==void 0&&e!=="\u820C\u5934\u51FA\u51FB"&&e!=="\u987A\u8D70\u5348\u9910";if(c!==void 0&&!l){if(o.licked.has(c)||o.scored.has(c))return 0;o.licked.add(c)}if(l&&o.scored.has(c))return 0;l&&o.scored.add(c),o.scores[i]+=a}if(i!==0)return 0;if(t){let c=t.id+e;if(this.now<(this.repeats.get(c)||0)&&!o)return 0;this.repeats.set(c,this.now+4)}this.now-this.last>3.6?this.combo=1:e!==this.label&&(this.combo=Math.min(this.combo+1,8)),this.last=this.now,this.label=e;let s=Math.round(a*(1+.25*(this.combo-1)));return this.total+=s,this.pop="+"+s+"  "+e,this.popUntil=this.now+1.35,!o&&t&&e!=="\u7529\u5F00\u8FFD\u5175"&&(this.heat=Math.min(110,this.heat+(e==="\u820C\u5934\u51FA\u51FB"?4:t.human?17:Math.min(26,9+a/50))),this.mischief=this.now,this.level===5&&this.unlock(4)),s}tick(e,t,n){if(this.now+=e,this.round)return;let i=this.level;(this.now-(this.mischief??0)>6||n||t>34)&&(this.heat=Math.max(0,this.heat-e*(n?10:t>34?5:2.6))),i>=3&&this.level<3&&t>9&&this.award("\u7529\u5F00\u8FFD\u5175")}},{sin:B0,cos:k0,PI:V0,max:On,min:Ss,abs:bs,hypot:G0}=Math,H0={rock:8,grass:12,snow:3.3,mud:5.5},hl=class{constructor(e){this.game=e,this.body=e.sim.create("player",...io,{player:!0,mass:48,h:1.12,r:.38,awake:!0}),this.yaw=0,this.pitch=-.2,this.zoom=3.85,this.first=!1,this.reset()}reset(e){let t=this.body;this.game.sim.reset(t,e||t.start),this.held=null,this.vehicle=null,t.passenger=!1,t.ignore=null,t.yaw=this.yaw=0,this.pitch=-.086,this.first=!1,this.down=!1,this.roll=0,this.ram=0,this.call=0,this.jumping=0,this.landTime=0,this.graze=0,this.grazing=!1,t.landed=0,t.outAt=void 0,this.charging=!1,this.power=0,this.air=0,this.flips=0,this.slide=0,this.fall=!1,this.wet=!1,this.step=0,this.twist=0,this.flip=0,this.fallStart=t.p.y,this.shake=0,this.grace=.1,this.impactStart=this.game.sim.impacts,this.climbedFrom=!1,this.camReset=!0,this.jumpBuffer=0,this.sprint=!1,this.looking=0}get active(){return this.vehicle||this.body}get pos(){return this.active.p}get speed(){let e=this.active.v;return G0(e.x,e.z)}get running(){let e=this.game;return e.stick?e.stick.speed>.91:e.settings?.toggleRun?this.sprint:e.keys.has("ShiftLeft")||e.keys.has("ShiftRight")}look(e,t){let n=this.game.settings,i=(n?.sensitivity??100)/100;this.yaw-=e*.0025*i,this.pitch=bt(this.pitch-t*.0023*i*(n?.invert?-1:1),-1.22,this.first?1.16:.53),this.looking=1.3}focus(){let e=jt(this.yaw),t=this.pos,n=null,i=1/0;for(let a of this.game.sim.list){if(!a.active||a.player||a.passenger||a.immune)continue;let o=a.p.clone().sub(t);o.y+=a.h*.52-.84;let s=o.length();if(s>3.45+a.r||s<.01)continue;let c=(o.dot(e)*k0(this.pitch)+o.y*B0(this.pitch))/s;if(c<.43&&s>a.r+.36)continue;let l=s*(1.43-c)-a.r*.26;l<i&&(i=l,n=a)}return n}press(e){let{sim:t,score:n,herd:i,audio:a,traffic:o,race:s}=this.game,c=this.body;if(e==="ShiftLeft"||e==="ShiftRight"){this.game.settings?.toggleRun&&(this.sprint=!this.sprint);return}if(e==="KeyT"){this.vehicle?o.reset(this.vehicle):s?.current?s.respawn():this.game.reposition?this.game.reposition():this.reset();return}if(e==="KeyE"){if(this.vehicle){o.leave();return}if(s?.current)return;if(this.game.atHub){this.game.open("events");return}o?.nearby()&&o.enter(o.nearby());return}if(e==="KeyV"){this.first=!this.first,this.pitch=Ss(.45,this.pitch),this.camReset=!0,this.vehicle&&(this.pitch=this.first?-.045:-.24,this.yaw=this.vehicle.yaw,this.looking=0);return}if(!this.vehicle){if(e==="KeyR"){this.down||c.down>0?(this.down=!1,c.down=0,c.spin.setScalar(0),c.rotation.setScalar(0),this.fall&&c.ground&&(n.unlock(5),this.fall=!1)):(this.down=!0,c.down=1,c.spin.x=5,c.spin.z=4,c.v.addScaledVector(jt(this.yaw),2.6),this.held=null,this.charging=!1,this.ram=0);return}if((e==="KeyQ"||e==="KeyF")&&this.call<=.18&&(a?.play("bleat"),this.call=.94,i?.call()),!(this.down||c.down)){if(e==="Mouse2"){if(this.held){this.held=null;return}let l=this.focus();if(!l)return;this.held=l,this.grazing=!1,n.award(l.kind==="food"?"\u987A\u8D70\u5348\u9910":"\u820C\u5934\u51FA\u51FB",l),l.human&&(l.down=1.2),l.kind==="tent"&&(l.crushed=!0,l.r=.58),t.mark(l,0),t.fx("lick",l.p)}e==="Mouse0"&&!this.ram&&(this.charging=!0,this.power=0,this.grazing=!1),e==="KeyG"&&(this.grazing=!this.grazing),e==="Space"&&!this.jumping&&(this.grace>0?this.jump():this.jumpBuffer=.13)}}}jump(){this.jumping=.103,this.grazing=!1,this.jumpBuffer=0,this.game.herd?.jump()}release(e){if(e!=="Mouse0"||!this.charging||(this.charging=!1,this.vehicle||this.down||this.body.down))return;let t=!this.body.ground,n=this.speed>5.5;this.label=t?"\u7A7A\u4E2D\u51B2\u649E":this.power>.38?"\u84C4\u529B\u51B2\u649E":n?"\u5954\u8DD1\u51B2\u649E":"\u666E\u901A\u51B2\u649E",this.force=11+this.power*10+(n?3.8:0)+(t?3:0),this.body.yaw=this.yaw,this.ram=.46,this.attacked=new Set,this.game.herd?.attack(this.yaw)}before(e){let{keys:t,land:n,sim:i}=this.game,a=this.body;this.shake*=Math.exp(-e*8),this.looking=On(0,(this.looking||0)-e);let o=+t.has("ArrowRight")-t.has("ArrowLeft"),s=+t.has("ArrowDown")-t.has("ArrowUp");if((o||s)&&this.look(o*790*e,s*550*e),this.call=On(0,this.call-e),this.landTime=On(0,this.landTime-e),this.vehicle){!this.looking&&this.game.settings?.recenter!==!1&&(this.yaw+=an(this.yaw,this.vehicle.yaw)*(1-Math.exp(-e*5)));return}this.down&&(a.down=On(a.down,.11)),a.down&&(this.charging=!1,this.ram=0,this.held=null,this.jumpBuffer=0),this.roll=xt(this.roll,+(a.down>0),11,e);let c=this.game.stick,l=c?.x??+t.has("KeyD")-t.has("KeyA"),u=c?.y??+t.has("KeyW")-t.has("KeyS"),h=this.running,d=jt(this.yaw).multiplyScalar(u).addScaledVector(zi(this.yaw),l).normalize();(l||u)&&(this.grazing=!1),this.graze=xt(this.graze,+(this.grazing&&!this.charging&&!a.down&&!this.call),6,e),this.grace=a.ground?.115:On(0,this.grace-e),this.jumpBuffer>0&&(this.grace>0?this.jump():this.jumpBuffer-=e),this.jumping>0&&(this.jumping-=e)<=0&&!a.down&&(a.v.y=7.35,a.ground=!1,this.grace=0),this.charging&&(this.power=Ss(1,this.power+e*.92)),this.ram=On(0,this.ram-e);let p=this.ram>.102&&this.ram<.413;if(a.down)this.down&&a.v.addScaledVector(d,e*6);else{let v=this.first||this.charging||this.ram?this.yaw:d.lengthSq()?Math.atan2(-d.x,-d.z):a.yaw;a.yaw+=an(a.yaw,v)*(1-Math.exp(-e*15));let g=c?c.speed*(4.58+5.22*bt((c.speed-.72)/.28,0,1)):h?9.8:4.58,m=p?jt(a.yaw).multiplyScalar(this.force*.91):d.multiplyScalar(g*(this.charging?.62:1)),f=p?39:a.ground?H0[n.surface(a.p.x,a.p.z)]:2.6,M=this.held?.mass>90?.51:1;for(let S of["x","z"])a.v[S]=xt(a.v[S],m[S],f*M,e);p&&i.strike(a,a.yaw,this.force,this.label,0,this.attacked)&&(this.shake=.11,this.held=null)}this.held&&!i.tether(a,this.held,e)&&(this.held=null)}after(e){let{score:t,sim:n,keys:i,audio:a,land:o}=this.game,s=this.body,c=this.pos;if(this.vehicle){s.p.copy(c),s.yaw=this.vehicle.yaw;return}if(s.landed&&(this.landTime=.185,s.landed>13&&(this.down=!0,this.fall=!0,this.shake=.085),s.landed=0),s.ground)this.air>.82&&t.award("\u6EDE\u7A7A "+this.air.toFixed(1)+" \u79D2",null,Math.round(60*this.air)),this.air=this.flips=0,this.flip=xt(an(0,this.flip),0,21,e),this.twist=xt(an(0,this.twist),0,21,e),s.down&&(this.slide+=this.speed*e,this.slide>=6&&(t.award("\u8349\u5761\u6ED1\u884C",null,90+Ss(6,n.impacts-this.impactStart)*15),this.slide=0,this.impactStart=n.impacts));else if(this.air+=e,i.has("Space")&&this.air>.14){let l=this.game.stick,u=i.has("KeyS")||l?.y<-.4?-1:1,h=l?bs(l.x)>.45?Math.sign(l.x):0:+i.has("KeyD")-i.has("KeyA");h?this.twist+=h*e*11.6:this.flip+=u*e*11.6;let d=Math.floor((bs(this.twist)+bs(this.flip))/(V0*2));d>this.flips&&(this.flips=d,t.award("\u7A7A\u4E2D\u7FFB\u8F6C"),d>=2&&t.unlock(2))}c.y<.04&&(!this.wet||this.speed>1.6&&n.now-this.splash>.39)&&(this.splash=n.now,n.fx("water",c)),this.wet=c.y<.04,s.ground&&!s.down&&this.speed>.6&&!this.wet&&(this.step-=e)<=0&&(a?.play(o.footstep(c.x,c.z)),this.step=On(.13,.39-.03*this.speed)),c.z>-114&&(this.climbedFrom=!0),!this.game.race?.current&&this.climbedFrom&&st(c,{x:Ro[0],z:Ro[1]})<4&&c.y>44&&t.unlock(0)}},$i=new F;function gr(r,e,t,n,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;$i.copy(e),$i[n]=0,$i.normalize();let l=.5*o/(o+s),u=1-$i.angleTo(r)/c;return Math.sign($i[t])===1?u*l:s/(o+s)+l+l*(1-u)}var ul=class r extends Cn{constructor(e=1,t=1,n=1,i=2,a=.1){let o=i*2+1;if(a=Math.min(e/2,t/2,n/2,a),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:a},o===1)return;let s=this.toNonIndexed();this.index=null,this.attributes.position=s.attributes.position,this.attributes.normal=s.attributes.normal,this.attributes.uv=s.attributes.uv;let c=new F,l=new F,u=new F(e,t,n).divideScalar(2).subScalar(a),h=this.attributes.position.array,d=this.attributes.normal.array,p=this.attributes.uv.array,v=h.length/6,g=new F,m=.5/o;for(let f=0,M=0;f<h.length;f+=3,M+=2)switch(c.fromArray(h,f),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),h[f+0]=u.x*Math.sign(c.x)+l.x*a,h[f+1]=u.y*Math.sign(c.y)+l.y*a,h[f+2]=u.z*Math.sign(c.z)+l.z*a,d[f+0]=l.x,d[f+1]=l.y,d[f+2]=l.z,Math.floor(f/v)){case 0:g.set(1,0,0),p[M+0]=gr(g,l,"z","y",a,n),p[M+1]=1-gr(g,l,"y","z",a,t);break;case 1:g.set(-1,0,0),p[M+0]=1-gr(g,l,"z","y",a,n),p[M+1]=1-gr(g,l,"y","z",a,t);break;case 2:g.set(0,1,0),p[M+0]=1-gr(g,l,"x","z",a,e),p[M+1]=gr(g,l,"z","x",a,n);break;case 3:g.set(0,-1,0),p[M+0]=1-gr(g,l,"x","z",a,e),p[M+1]=1-gr(g,l,"z","x",a,n);break;case 4:g.set(0,0,1),p[M+0]=1-gr(g,l,"x","y",a,e),p[M+1]=1-gr(g,l,"y","x",a,t);break;case 5:g.set(0,0,-1),p[M+0]=gr(g,l,"x","y",a,e),p[M+1]=1-gr(g,l,"y","x",a,t);break}}static fromJSON(e){return new r(e.width,e.height,e.depth,e.segments,e.radius)}},mt=2503483,Yn=11433285,Ht=16773075,Rr=2171947,Ot=(r,e=0,t=0,n=0)=>{let i=new Dr;return i.position.set(e,t,n),r?.add(i),i},Sa=new Qt({roughness:.81,vertexColors:!0,side:2}),Fo=Sa.clone(),yh=Sa.clone(),Sh=Sa.clone(),bh=Sa.clone();Fo.roughness=.38;Fo.metalness=.13;function Bo(r,e,t){r.customProgramCacheKey=()=>e,r.onBeforeCompile=n=>{n.uniforms.surfaceNoise={value:zo()},n.vertexShader=`varying vec3 localPoint;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
localPoint=position;`),n.fragmentShader=`uniform sampler2D surfaceNoise; varying vec3 localPoint;
`+n.fragmentShader.replace("#include <color_fragment>",`
       #include <color_fragment>
       vec3 pt=localPoint;
       vec2 q=vec2(pt.x+.73*pt.z,pt.y+.42*pt.z);
       vec4 wear=texture2D(surfaceNoise,q*.71);
       ${t}
     `)}}Bo(Fo,"paint",`
  float dust=(1.-smoothstep(.24,.67,pt.y+.16*wear.g))*(.13+.21*wear.g);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.094,.073),dust);
  diffuseColor.rgb*=.965+.078*wear.r;
`);Bo(yh,"warmwood",`
  vec4 knot=texture2D(surfaceNoise,vec2(pt.x+pt.y*.21,pt.y+pt.z*.72)*vec2(.12,2.68)+wear.g*.021);
  float lines=.83+.32*knot.g+.46*(knot.r-.5)-.11*(1.-smoothstep(.42,.47,knot.b));
  diffuseColor.rgb*=lines;
`);Bo(bh,"boulder",`
  float stone=texture2D(surfaceNoise,q*.16).b;
  diffuseColor.rgb*=.95+.72*(wear.r-.5)+1.34*(stone-.5);
  diffuseColor.rgb*=mix(vec3(.8,.89,1.),vec3(1.08,1.,.82),wear.g);
`);Bo(Sh,"woven",`
  float fold=texture2D(surfaceNoise,vec2(q.x*.92,pt.y*.19+pt.z*.45)).g;
  diffuseColor.rgb*=.84+.25*fold+.23*(wear.r-.5);
`);function W0(r){return/^(cart|jeep|bike)/.test(r)?Fo:/^(prop(crate|sign|barrel|table|chair)|deck|jump|sumo)/.test(r)?yh:/^prop(rock|boulder)/.test(r)?bh:/^(prop(tent|bag)|shell|sleeve|trousers|arm)/.test(r)?Sh:Sa}var ws=new Map;function At(r,e,t,n=0,i=0,a=0){if(!ws.has(e)){let v=function(T,E,w,x,A,U=0,N=0,G=0){let O=T.index?T.toNonIndexed():T;O.deleteAttribute("uv"),O.rotateX(U).rotateY(N).rotateZ(G).translate(w,x,A);let L=new Float32Array(O.attributes.position.count*3),k=new xe(E);for(let z=0;z<L.length;z+=3)k.toArray(L,z);O.setAttribute("color",new wt(L,3)),b.push(O)},g=function(T,E,w,x,A,U,N,...G){v(new Cn(A,U,N),T,E,w,x,...G)},m=function(T,E,w,x,A,U,N,G,...O){v(new ul(A,U,N,1,G),T,E,w,x,...O)},f=function(T,E,w,x,A,U,N,...G){v(new un(1,10,7).scale(A,U,N),T,E,w,x,...G)},M=function(T,E,w,x,A,U,...N){v(new Li(A,A,U,14),T,E,w,x,...N)},S=function(T,E,w,x){let A=je(...E),U=je(...w),N=A.clone().lerp(U,.5),G=new Li(x,x,A.distanceTo(U),8);G.applyQuaternion(new Hr().setFromUnitVectors(je(0,1),U.sub(A).normalize())),v(G,T,...N)},_=function(T,E,w=12){let x=[],A=[];E.forEach(([N,G,O,L=0,k=0],z)=>{for(let D=0;D<w;D++){let B=2*Math.PI*D/w;x.push(k+G*Math.cos(B),N,L+O*Math.sin(B));let $=z*w+D,Q=z*w+(D+1)%w;z&&A.push($-w,$,Q,Q,Q-w,$-w)}});let U=new it;U.setAttribute("position",new Le(x,3)),U.setIndex(A),U.computeVertexNormals(),v(U,T,0,0,0)};var o=v,s=g,c=m,l=f,u=M,h=S,d=_;let b=[];t({add:v,box:g,rounded:m,oval:f,cylinder:M,beam:S,loft:_});let y=fh(b);ws.set(e,y);for(let T of b)T.dispose()}let p=new ct(ws.get(e),W0(e));return p.position.set(n,i,a),p.castShadow=p.receiveShadow=!0,r?.add(p),p}function Gc(r,e,t,n="#143e39",i="#fff8de",a=4){let o=document.createElement("canvas");o.width=768,o.height=Math.round(768/a);let s=o.getContext("2d");s.fillStyle=n,s.fillRect(0,0,768,o.height),s.strokeStyle=i,s.lineWidth=6,s.strokeRect(10,10,748,o.height-20),s.fillStyle=i,s.textAlign="center",s.textBaseline="middle",s.font="bold "+Math.round(o.height*.53)+"px Microsoft YaHei, sans-serif",s.fillText(e,384,o.height*.51,706);let c=new ga(o);c.colorSpace=rr,c.anisotropy=4;let l=new ct(new Xr(t,t/a),new An({map:c}));return r.add(l),l}function Uo(r,e,t,n,i=16751660){return At(r,"pole"+i,({box:a,cylinder:o,add:s})=>{o(Ht,0,1.75,0,.038,3.5);for(let c=0;c<4;c++)a(c%2?Ht:i,.13,3.14-c*.48,0,.32,.5,.045);s(new ks(.13,.32,8),i,0,3.62,0)},e,t,n)}var{sin:Gn,cos:X0}=Math,q0=[13651508,1335932,15049272,7824804,4417602,13330522,4745379,16746273],j0=[2831686,5853768,3359042],K0=[13011038,15907724,14062955,16107424];function Y0(r,e=!1){let t=e?7:r%7,n=q0[t],i=j0[t%3],a=K0[r%4],o=e?2701382:t%2?Ht:n,s=Ot(),c=Ot(s,0,.884),l=Ot(c,0,.592);At(c,"shell"+t,({loft:d,box:p,beam:v,oval:g,rounded:m})=>{d(n,[[0,.138,.105],[.084,.151,.11],[.228,.142,.096],[.373,.178,.123],[.487,.193,.104],[.536,.115,.087],[.55,.084,.071]]),d(i,[[-.054,.13,.079],[.015,.16,.11],[.088,.151,.101]]),p(mt,0,.295,-.111,.012,.43,.014),p(11975604,0,.4,-.121,.017,.035,.01);for(let f of[-1,1])v(2505536,[f*.132,.206,-.064],[f*.063,.164,-.104],.008),p(12301984,f*.119,.38,-.103,.036,.024,.018),v(2702657,[f*.11,.165,-.078],[f*.129,.505,-.075],.022),v(2702657,[f*.129,.505,-.075],[f*.12,.48,.154],.024);if(e)p(Ht,0,.35,-.122,.342,.049,.012),p(Ht,0,.37,.118,.34,.058,.01);else{g(2636100,0,.323,.151,.176,.249,.112),m(9595209,0,.323,.228,.243,.253,.088,.021),p(Ht,0,.372,.277,.077,.036,.007),p(5389108,0,.313,.273,.19,.01,.012);for(let f of[-1,1])p(mt,f*.096,.191,.217,.017,.202,.022)}}),At(l,"face"+t,({loft:d,oval:p,box:v,cylinder:g})=>{g(a,0,-.029,0,.067,.124),d(a,[[.003,.046,.058,-.034],[.043,.079,.093,-.017],[.11,.102,.112],[.19,.105,.114,.005],[.243,.082,.092],[.27,.01,.02]]),p(3548960,0,.176,.038,.117,.122,.113),p(a,0,.101,-.108,.017,.027,.022),p(7814449,0,.065,-.108,.028,.004,.004);for(let m of[-1,1])p(a,.102*m,.117,0,.021,.033,.018),p(2761504,.046*m,.128,-.101,.011,.009,.007),v(4402468,.048*m,.147,-.099,.036,.006,.006),t%3===1&&p(mt,.048*m,.128,-.109,.045,.03,.014);t!==4&&(p(o,0,.243,.006,.127,.078,.139),p(o,0,.221,t%2?0:-.1,t%2?.183:.109,.014,t%2?.194:.117)),t%3===2&&p(4796712,0,.061,.121,.084,.19,.058)});let u=[];for(let d of[-1,1]){let p=Ot(c,.182*d,.466),v=Ot(p,0,-.299);At(p,"arm"+t,({loft:f})=>f(n,[[-.326,.045,.047],[-.267,.061,.066],[-.095,.075,.075],[-.009,.071,.077],[.045,.043,.053],[.057,.01,.01]])),At(v,"sleeve"+t,({loft:f,oval:M,cylinder:S})=>{f(n,[[-.27,.041,.043],[-.13,.053,.058],[.014,.054,.055],[.032,.035,.03]]),S(mt,0,-.253,0,.044,.04),M(a,0,-.321,0,.039,.061,.048)});let g=Ot(c,.087*d,.025),m=Ot(g,0,-.438);At(g,"trousers"+t,({loft:f})=>f(i,[[-.464,.053,.051],[-.39,.063,.071],[-.18,.076,.087],[.012,.089,.107],[.042,.067,.071]])),At(m,"boot"+t,({loft:f,oval:M,box:S})=>{f(i,[[-.384,.051,.047],[-.31,.049,.054],[-.121,.068,.072,.012],[.024,.058,.058]]),M(5718584,0,-.392,-.037,.067,.069,.137),S(Rr,0,-.444,-.041,.127,.036,.25),S(13079098,0,-.371,-.124,.083,.019,.032)}),u.push({s:d,arm:p,elbow:v,thigh:g,shin:m})}let h=At(u[1].elbow,"phone",({box:d,oval:p})=>{d(mt,0,0,0,.084,.159,.016),p(9485262,0,0,-.009,.031,.06,.004)},0,-.337,-.029);return{root:s,chest:c,head:l,limbs:u,phone:h}}function $0(r,e,t){let{limbs:n,chest:i}=r.model;i.updateWorldMatrix(!0,!0);let a=Math.min(e,.035);for(let{arm:o,elbow:s,thigh:c,shin:l,s:u}of n)for(let[h,d,p,v]of[[o,s,.299,.316],[c,l,.438,.433]]){let g=h.getWorldPosition(je());if(!h.chain){let S=d.localToWorld(je(0,-v,0)),_=d.getWorldPosition(je());h.chain=[_,S].map(b=>({p:b,last:b.clone().addScaledVector(r.v,-a).add(je(u*.028,0,.043))}))}let[m,f]=h.chain;for(let S of h.chain){let _=S.p.clone().sub(S.last).multiplyScalar(.947).clampLength(0,.4);S.last.copy(S.p),S.p.add(_),S.p.y-=17*a*a}for(let S=0;S<5;S++){for(let{p:y}of h.chain)y.y=Math.max(y.y,t.floor(y.x,y.z)+.062);let _=f.p.clone().sub(m.p),b=_.clone().normalize().multiplyScalar((_.length()-v)*.5);f.p.sub(b),m.p.add(b),m.p.sub(g).setLength(p).add(g)}let M=je(0,-1);for(let[S,_]of[[h,m.p.clone().sub(g)],[d,f.p.clone().sub(m.p)]])_.normalize().applyQuaternion(S.parent.getWorldQuaternion(new Hr).invert()),S.quaternion.setFromUnitVectors(M,_)}}function Hc(r,e,t,n){let{root:i,chest:a,head:o,limbs:s,phone:c}=r.model;i.position.copy(r.p),i.rotation.y=r.yaw;let l=r.down>0,u=Math.hypot(r.v.x,r.v.z),h=e*(u>2?10:6)+r.id,d=Math.min(1,u),p=r.passenger||r.action==="rest",v=r.action==="photo"||r.action==="selfie";c.visible=v&&!l;let g=l?Math.min(1,r.down*4):0;if(a.position.y=xt(a.position.y,l?.211:p?.48:.902+.029*d*Gn(h*2),15,t),a.rotation.x=xt(a.rotation.x,l?-1.49*g:p?-.08:-d*.13,13,t),a.rotation.z=l?Gn(r.rotation.x)*g*.64:0,o.rotation.y=Gn(e*1.3+r.id)*.34,o.rotation.x=v?.12:Gn(e*2+r.id)*.073,l){$0(r,t,n);return}for(let{arm:m,elbow:f,thigh:M,shin:S,s:_}of s){m.chain=M.chain=null;let b=Gn(h)*_*d,y=r.action==="talk"||r.action==="chase";m.rotation.set(v&&(_>0||r.action==="photo")?1.03:y?1.13+.28*Gn(e*5):p?.52:-.43*b,0,_*(y?.41:.13)),f.rotation.set(v?r.action==="selfie"?.68:1.42:y?.83:p?.62:.19+u*.084,0,-_*.11),M.rotation.set(p?1.45:.57*b+.13*d,0,_*.036),S.rotation.set(p?-1.42:-.12-.64*Math.max(0,X0(h)*_)*d,0,0)}}var dl=class{constructor(e){this.g=e,this.people=[],this.nearest=1/0,this.photoLock=0;let t=[[1.6,39.4,"photo"],[3,40.4,"selfie"],[-5,35,"hike"],[-8.1,24,"selfie"],[7,24,"photo"],[9,22,"hike"],[-18.5,35,"photo"],[-20,36,"selfie"],[-21.5,36,"talk"],[-14,11,"hike"],[-16,-14,"hike"],[-30,-53,"hike"],[-6.3,47,"staff"],[10,39,"staff"],[-16,35,"staff"],[-24,14,"staff"],[-9,-5,"staff"],[26,23,"staff"]];for(let[n,i]of[[-16,23],[13,33],[-22,42],[22,10]])t.push([n+1.1,i+1.2,"talk"],[n+2.74,i+2.03,"rest"],[n+1,i+2.72,"picnic"]);e.world?.expanded&&t.push([-222,51,"talk"],[-218,48,"photo"],[-245,-53,"photo"],[-228,-181,"selfie"],[-96,-140,"photo"],[-97,-215,"talk"],[153,86,"selfie"],[216,-14,"photo"],[221,-170,"photo"]);for(let[n,[i,a,o]]of t.entries()){let s=e.sim.create(o==="staff"?"staff":"visitor",i,a,{job:o,human:!0,mass:57+n%4*5,h:1.72,r:.29,action:o,home:je(i,0,a),staff:o==="staff",idling:0});o==="rest"&&(s.ignore=e.sim.list.find(c=>c.kind==="chair"&&st(c.p,s.p)<.3)),e.scene&&(s.model=Y0(n,s.staff),e.scene.add(s.model.root)),this.people.push(s)}}step(e){let{score:t,sim:n,player:i,land:a,race:o}=this.g,s=n.now,c=i.pos;this.nearest=1/0;for(let l of this.people){if(l.passenger||!l.active)continue;let u=st(c,l.p);if(l.staff&&(this.nearest=Math.min(this.nearest,u)),l.down){l.wasDown=!0,l.ignore=null;continue}if(l.wasDown&&(l.rotation.setScalar(0),l.wasDown=!1,l.angry=s+5),l.ignore&&st(l.ignore.p,l.p)>.49&&(l.ignore=null),u>44&&!l.staff&&l.ownerUntil<s){l.awake=!1;continue}if(l.awake=!0,l.idling>s)continue;let h=t.level,d=u<4.8&&h>=2,p=l.job,v=0,g=l.yaw;if(!o?.current&&(l.staff&&h>=3&&(h===5||u<38)||l.angry>s&&l.id%3===0))p="chase",g=Gt(l.p,c),v=h===5?7.4:5.1,u<1.14&&Math.abs(l.p.y-c.y)<1.7&&l.staff&&s>(this.caught||0)&&!i.vehicle&&(this.caught=s+3,i.body.v.addScaledVector(jt(g),6),i.body.down=1.3,t.heat=Math.max(0,t.heat-23),t.notify("\u88AB\u62A4\u6797\u5458\u902E\u4F4F\u4E86\uFF01\u6309 R \u8E66\u8D77\u6765",2));else if(d||u<2.8||l.angry>s||i.held?.kind==="food"&&u<8)p="flee",g=Gt(c,l.p),v=3.5,h===1&&u>1.5&&["photo","selfie"].includes(l.job)&&(v=0);else if(l.job==="hike"){let f=tt[(Math.floor(s*1.45)+l.id*9)%tt.length];g=Gt(l.p,f),v=1.52}else st(l.p,l.home)>1.25?(g=Gt(l.p,l.home),v=1.6,p="hike"):l.job==="talk"||l.job==="picnic"?(g=l.job==="talk"?Math.PI:0,p=Gn(s*.8+l.id)>0?"talk":"rest"):l.job==="rest"&&!l.ignore?p="talk":g=l.job==="selfie"?Math.PI:0;(l.job==="photo"||l.job==="selfie")&&u<2.55&&!l.inShot&&Math.abs(l.p.y-c.y)<1.6&&s>this.photoLock&&(t.photos++,t.award("\u610F\u5916\u5165\u955C",l),this.photoLock=s+1.4,t.photos>=10&&t.unlock(6)),l.inShot=u<3,(l.stuck||!a.clear(l.p.x-Math.sin(g)*.65,l.p.z-Math.cos(g)*.65,.26))&&(g+=l.id%2?1.39:-1.39,l.stuck&&l.ground&&(l.v.y=3.6)),l.action=p,l.yaw+=an(l.yaw,g)*(1-Math.exp(-e*6));let m=jt(l.yaw);l.v.x=xt(l.v.x,m.x*v,6,e),l.v.z=xt(l.v.z,m.z*v,6,e),u>26&&(l.idling=s+.17)}}},{sin:yn,cos:Ts,PI:Z0}=Math,J0=[16761397,2604973,4491230,15029553,10137414,11497671];function Q0(r=0){let e=Ot(),t=Ot(e,0,.71),n=Ot(t,0,.27,-.536),i=[],a=[15852748,14007714,15787483,12097653,14864570,16050638][r%6];At(t,"kid"+r,({loft:o,oval:s,beam:c})=>{o(a,[[-.28,.05,.22],[-.24,.144,.39],[-.148,.21,.51],[.054,.228,.578],[.202,.18,.537],[.256,.08,.38],[.262,.01,.03]]),s(a,0,.168,-.426,.165,.291,.206,-.46),s(a,0,.126,.523,.065,.066,.143,-.49),c(J0[r%6],[0,.233,-.465],[0,.298,-.507],.179)}),At(n,"muzzle"+r,({oval:o,beam:s})=>{o(a,0,.114,-.064,.129,.145,.176),o(a,0,.047,-.19,.092,.087,.141,-.42),o(6637373,0,.018,-.301,.061,.041,.039),o(a,0,-.054,-.215,.037,.09,.034);for(let c of[-1,1])o(a,c*.145,.164,-.017,.112,.046,.051,0,0,.4*c),o(4600365,c*.107,.135,-.144,.027,.025,.026),s(7623739,[.062*c,.209,-.052],[.105*c,.35,.068],.043),s(6570804,[.105*c,.35,.068],[.17*c,.362,.247],.032),s(5323819,[.17*c,.362,.247],[.182*c,.289,.335],.018)});for(let o of[-1,1])for(let s of[-1,1]){let c=Ot(t,.137*o,-.058,.36*s);At(c,"kidleg"+r,({oval:l,beam:u})=>{l(a,0,-.119,0,.073,.217,.106),u(a,[0,-.22,0],[0,-.413,.039],.052),u(a,[0,-.413,.039],[0,-.596,0],.034),l(Rr,0,-.61,-.022,.05,.055,.069)}),i.push({pivot:c,offset:(o===s?0:Z0)+s*.24})}return{root:e,body:t,head:n,legs:i}}function Wc(r,e){let{root:t,body:n,head:i,legs:a}=r.model;t.position.copy(r.p),t.rotation.y=r.yaw;let o=r.down>0,s=e*(r.v.length()>4?14:8)+r.id,c=Math.min(1,r.v.length()/2);n.rotation.z=o?1.43+yn(e*8)*.24:0,n.rotation.x=-(r.stunt||0),n.position.y=o?.26:.71+.031*c*yn(s*2),i.rotation.x=r.dash>0?-.96:r.follow?.031*yn(e*4):-.28+.45*yn(e*1.6+r.id);for(let{pivot:l,offset:u}of a)l.rotation.x=yn(s+u)*.56*c+(r.ground?0:.38)}function Do(r,e,t,n,i){let a=st(r.p,e),o=Gt(r.p,e),s=jt(o);for(let l of t.near(r.p.x,r.p.z)){if(!l.tree)continue;let u=l.x-r.p.x,h=l.z-r.p.z;if(u*u+h*h>4||s.x*u+s.z*h<0)continue;let d=u*s.z-h*s.x;Math.abs(d)<l.r+r.r+.15&&(o+=d>0?-.96:.96)}r.yaw+=an(r.yaw,o)*(1-Math.exp(-i*9)),r.stuck&&r.ground&&(r.v.y=5.4);let c=jt(r.yaw).multiplyScalar(Math.min(n,a*3));r.v.x=xt(r.v.x,c.x,7,i),r.v.z=xt(r.v.z,c.z,7,i)}var pl=class{constructor(e){this.g=e,this.members=[];let t=[[-4,48],[5,41],[-14,31],[14,26],[-19,16],[13,4],[-9,-9],[25,39]];for(let n=0;n<24;n++){let[i,a]=t[n%t.length],o=this.add(n%6,i+yn(n*3.7)*2.5,a+Ts(n*3.7)*2.5);o.yaw=n*2.4,o.index=n,this.members.push(o)}if(e.world?.expanded)for(let[n,i]of[[-217,52],[-92,-218],[157,83],[226,-169]])for(let a of[-1,1]){let o=this.members.length,s=e.land.safe(n+a*4.5,i-2.6),c=this.add(o%6,s.x,s.z);c.yaw=o*2.4,c.index=o,this.members.push(c)}}add(e,t,n){let i=this.g,a=i.sim.create("goat",t,n,{animal:!0,h:1.09,r:.4,mass:41,dash:0,color:e,follow:!1,think:0});return i.scene&&(a.model=Q0(e),i.scene.add(a.model.root)),a}call(){let{race:e,score:t,player:n,sim:i}=this.g;if(e?.current)return;let a=0;for(let o of this.members)st(o.p,n.pos)<24&&(o.follow=!0,o.awake=!0,o.think=0),o.follow&&a++;this.count=a,a>=20&&t.unlock(3),t.notify(a?"\u54A9\uFF01 "+a+" \u53EA\u5C71\u7F8A\u8DDF\u4F60\u8D70":"\u9644\u8FD1\u6CA1\u6709\u542C\u89C1\u53EB\u58F0\u7684\u5C71\u7F8A")}jump(){for(let e of this.members)e.active&&e.follow&&!e.passenger&&e.ground&&!e.down&&(e.v.y=6.6)}attack(e){for(let t of this.members)t.active&&t.follow&&!t.passenger&&st(t.p,this.g.player.pos)<17&&(t.dash=.55,t.yaw=e,t.targets=new Set)}step(e){let{sim:t,land:n,player:i}=this.g,a=t.now;for(let o of this.members){if(!o.active||o.passenger||o.down||i.held===o)continue;let s=st(o.p,i.pos);if(!o.follow&&s>32){o.awake=!1;continue}if(o.awake=!0,o.dash>0){o.dash-=e;let c=jt(o.yaw);o.v.x=c.x*10,o.v.z=c.z*10,t.strike(o,o.yaw,9,"\u7F8A\u7FA4\u51FA\u51FB",0,o.targets);continue}if(!(o.think>a))if(o.follow){let c=2.4*o.index,l=2.4+.79*Math.sqrt(o.index),u=i.pos.clone().add(je(yn(c)*l,0,Ts(c)*l));Do(o,u,n,Math.min(12,i.speed+3.1+s*.47),e)}else{let c=a*.21+o.index;Do(o,o.start.clone().add(je(yn(c)*2,0,Ts(c)*2)),n,.64,.08),o.think=a+.078}}}},{sin:wi,cos:ta,PI:kt,abs:eg}=Math,Xc={cart:"\u89C2\u5149\u8F66",jeep:"\u8D8A\u91CE\u8F66",bike:"\u5C71\u5730\u8F66"},tg=[15905581,2069644,3306401,14241841,9678915,9789868];function rg(r){let e=r.kind==="bike",t=r.kind==="jeep",n=r.staff?14966309:tg[r.color%6],i=Ot(),a=Ot(i),o=[];At(a,r.kind+n,({box:s,rounded:c,oval:l,cylinder:u,beam:h,add:d})=>{if(e){for(let p of[-1,1])h(mt,[p*.07,.36,-.78],[p*.055,1.14,-.58],.027),h(n,[p*.058,.35,.77],[0,.88,.25],.029),h(n,[p*.058,.35,.77],[0,.38,.12],.03),h(Rr,[p*.34,1.17,-.52],[0,1.17,-.59],.022);h(n,[0,.38,.12],[0,.89,-.63],.052),h(n,[0,.81,.24],[0,.89,-.63],.042),h(mt,[0,.38,.12],[0,.98,.26],.038),l(Rr,0,1,.29,.122,.049,.186),u(mt,0,.38,.12,.115,.058,0,0,kt/2);return}c(mt,0,.39,0,1.38,.25,2.83,.035),c(n,0,.585,0,1.48,.3,2.9,.054),c(n,0,.828,-1.115,1.49,.37,.71,.081),c(n,0,.784,1.214,1.48,.43,.46,.059),c(Rr,0,.432,-1.5,1.59,.164,.172,.05),c(Rr,0,.401,1.47,1.57,.166,.16,.046),s(mt,0,.78,-1.482,.707,.22,.045);for(let p=-3;p<=3;p++)s(7372157,p*.088,.78,-1.509,.022,.157,.018);for(let p=0;p<5;p++)s(5134678,0,.477+p*.019,1.459,.405,.009,.009);c(3360074,0,.862,1.46,.417,.053,.031,.01),s(14341831,0,.867,1.485,.24,.013,.015);for(let p of[-1,1]){u(mt,.555*p,.843,-1.476,.141,.049,kt/2),u(16773042,.555*p,.843,-1.497,.112,.045,kt/2),c(2634036,.56*p,.773,1.447,.277,.139,.042,.022),c(11740194,.53*p,.773,1.475,.163,.096,.021,.01),s(16755766,.65*p,.773,1.471,.061,.094,.02),s(16247511,.53*p,.804,1.49,.126,.014,.009),s(12792350,.593*p,.411,1.554,.183,.044,.015),s(Ht,p*.749,.597,0,.021,.135,2.8),s(mt,p*.791,.365,0,.14,.091,1.35);for(let v=-3;v<=3;v++)s(8884624,p*.79,.414,v*.149,.122,.016,.055);for(let v of[-1,1])h(mt,[p*.67,.861,v*.98],[p*.67,2.012,v*.82],.033),c(Rr,p*.697,.819,v*.966,.278,.091,.87,.036),s(3752010,p*.675,1.887,v*.836,.079,.09,.075);t?s(n,.714*p,.91,0,.083,.49,1.54):h(Ht,[p*.68,1.01,.379],[p*.68,1.021,1.04],.029),c(mt,.802*p,1.31,-.944,.18,.146,.087,.03),c(9416121,.802*p,1.31,-.896,.147,.118,.011,.005),t||(h(mt,[p*.663,1.08,.99],[p*.663,1.12,1.346],.022),h(mt,[p*.663,1.12,1.346],[p*.663,.93,1.346],.022))}for(let p of[-.385,.647]){c(3228746,0,.774,p,1.22,.165,.48,.053),c(3360586,0,.989,p+.218,1.21,.417,.109,.05,.088),s(8755346,0,1.14,p+.292,1.12,.018,.01);for(let v of[-.46,-.23,0,.23,.46])s(4939875,v,1.01,p+.153,.012,.29,.009,.088)}if(t)u(Rr,0,1.075,1.532,.369,.183,kt/2);else{c(Ht,0,2.06,0,1.745,.111,2.764,.05),c(n,0,2.113,0,1.76,.055,2.78,.024);for(let p of[-.31,.31])h(mt,[p,2.01,1.08],[p,1.925,1.08],.022);c(1653046,0,1.86,1.06,.805,.182,.063,.026);for(let[p,v]of[[-.17,.081],[-.055,.123],[.095,.086],[.19,.062]])for(let g of[-1,1])h(Ht,[p,1.801+v,1.096],[p+g*v*.85,1.801,1.096],.009);s(16163638,.255,1.902,1.1,.046,.046,.01)}h(mt,[-.31,.79,-.945],[-.31,1.136,-.713],.034),d(new va(.157,.019,6,18),Rr,-.31,1.136,-.713,-.55),s(2177335,0,.656,1.466,.466,.129,.025),s(Ht,0,.656,1.482,.441,.108,.01);for(let p of[-.15,.15])u(mt,p,.658,1.489,.012,.009,kt/2);for(let p=0;p<4;p++)s(2114626,(p-1.5)*.058,.655,1.49,.016+p*.003,.061,.009)});for(let s of e?[0]:[-1,1])for(let c of[-1,1]){let l=e?.356:t?.387:.339,u=Ot(i,s*.747,l,c*(e?.775:.988)),h=At(u,"tyre"+l,({cylinder:d,add:p,beam:v})=>{if(e){p(new va(.323,.037,8,24),Rr,0,0,0,0,kt/2);for(let g=0;g<8;g++)v(14211275,[0,0,0],[0,.32*ta(g*kt/4),.32*wi(g*kt/4)],.009)}else{d(Rr,0,0,0,l,.225,0,0,kt/2);for(let g=0;g<16;g++){let m=g*kt/8;v(3159098,[-.086,l*ta(m),l*wi(m)],[.086,l*ta(m+.09),l*wi(m+.09)],.012)}d(10202033,0,0,0,l*.584,.242,0,0,kt/2),d(mt,0,0,0,l*.32,.254,0,0,kt/2);for(let g=0;g<6;g++)d(Ht,0,.143*wi(g*kt/3),.143*ta(g*kt/3),.021,.25,0,0,kt/2)}});o.push({hub:u,wheel:h,end:c,r:l})}return{root:i,shell:a,wheels:o}}function ng(r){let{root:e,shell:t,wheels:n}=r.model;e.position.copy(r.p),e.rotation.order="YXZ",e.rotation.set(r.pitch,r.yaw,r.bank+r.roll),e.position.y+=Math.abs(r.roll)>.1?.87*(1-ta(r.roll))+.52*eg(wi(r.roll)):0,t.position.y=r.spring;for(let{hub:i,wheel:a,end:o,r:s}of n)a.rotation.x=-r.odometer/s,o<0&&(i.rotation.y=r.steering*.43)}var fl=class{constructor(e){this.g=e,this.cars=[],this.add("cart",-3.15,43.93,.91,0),this.add("bike",4.1,45.5,-1,5),this.add("jeep",-15,38,.36,1);for(let[n,i]of["cart","bike","jeep"].entries()){let a=12+43*n,o=tt[a],s=this.add(i,o.x,o.z,Gt(o,tt[a+2]),n+2);s.auto=!0,s.next=a+1}let t=this.add("jeep",-23,30,kt,0);t.staff=!0,e.world?.expanded&&(this.add("cart",-220,55,.28,1),this.add("bike",-237,-49,-1,4),this.add("bike",161,86,.75,2))}add(e,t,n,i,a){let o=e==="bike",s=this.g.sim.create(e,t,n,{vehicle:!0,mass:o?76:e==="jeep"?615:398,r:o?.55:1.035,h:o?1:1.61,bounce:.17,odometer:0,steering:0,roll:0,tip:0,spring:0,pitch:0,bank:0,yaw:i,color:a,auto:!1,next:0,passengers:[],stalled:0});return this.g.scene&&(s.model=rg(s),this.g.scene.add(s.model.root)),this.cars.push(s),s}board(e,t){!t||t.passenger||e.passengers.length>=(e.kind==="bike"?1:3)||(e.passengers.push(t),t.passenger=!0,t.seat=e,t.down=0,t.v.setScalar(0))}unboard(e,t){e.passengers=e.passengers.filter(i=>i!==t),t.passenger=!1,t.seat=null;let n=this.g.land.safe(e.p.x+2.4,e.p.z,.39,(i,a)=>Math.hypot(e.p.x-i,e.p.z-a)<2);this.g.sim.reset(t,n)}nearby(){let e=this.g.player.pos;return this.cars.filter(t=>t.active&&t.p.distanceTo(e)<3.55).sort((t,n)=>t.p.distanceTo(e)-n.p.distanceTo(e))[0]}enter(e,t=!1){let{player:n,score:i,herd:a}=this.g;if(!n.vehicle&&(e.passengers[0]?.human&&e.auto&&this.unboard(e,e.passengers[0]),n.held=null,n.down=!1,n.body.down=0,n.body.passenger=!0,n.vehicle=e,n.charging=!1,n.ram=0,n.looking=0,n.pitch=n.first?-.045:-.24,n.first&&(n.yaw=e.yaw,n.camReset=!0),e.auto=!1,e.driver=0,e.staff=!1,!t&&(i.award("\u5F81\u7528\u89C2\u5149\u8F66",e,e.kind==="cart"?500:250),i.notify("\u5DF2\u4E0A\u8F66\uFF0C\u8F6C\u5F2F\u524D\u5148\u51CF\u901F\u3002",2),e.kind==="cart"&&a))){let o=a.members.find(s=>s.follow&&st(s.p,e.p)<9&&!s.passenger);o&&this.board(e,o)}}leave(e=!1){let{player:t,score:n,sim:i,land:a,race:o}=this.g,s=t.vehicle;if(!s)return;if(!e&&o?.current){n.notify("\u6BD4\u8D5B\u4E2D\u53EF\u590D\u4F4D\uFF0C\u6253\u5F00\u6682\u505C\u83DC\u5355\u53EF\u9000\u8D5B\u3002");return}for(let h of[...s.passengers])h.animal&&this.unboard(s,h);let c=s.p.clone().addScaledVector(zi(s.yaw),2.35),l=a.safe(c.x,c.z,.45,(h,d)=>i.list.some(p=>p.active&&!p.passenger&&Math.hypot(p.p.x-h,p.p.z-d)<p.r+.51)),u=t.first;s.driver=void 0,t.reset(l),t.yaw=s.yaw,t.body.yaw=s.yaw,t.first=u}reset(e){let t=this.g,n=t.race?.current?.mode===2?t.race.previous(e):null,i=n||t.land.safe(e.p.x,e.p.z,1.12);t.sim.reset(e,i),e.roll=e.tip=e.bank=e.pitch=e.stalled=e.steering=0,n&&(e.yaw=Gt(n,t.race.target(e))),e.driver===0&&(t.player.yaw=e.yaw)}drive(e,t,n,i,a=!1,o=16){let{land:s}=this.g,c=jt(e.yaw),l=zi(e.yaw),u=e.v.dot(c),h=e.kind==="bike",d=e.ground;e.steering=xt(e.steering,i,9,t),e.yaw+=e.steering*(u<-.25?-1:1)*Math.min(1,Math.abs(u)*.48)*(h?2.49:1.85)*t*(d?1:.21);let p=s.slope(e.p.x,e.p.z,1.08),v=p.dot(l),g=p.dot(c);if(d){let m=s.surface(e.p.x,e.p.z)==="snow"?.37:1,f=n*(n<0?6:o),M=a?9:u*n<0?4.5:n?1.26:.92;e.v.addScaledVector(c,xt(u,a?0:f,M,t)-u),e.v.addScaledVector(l,-e.v.dot(l)*(1-Math.exp(-t*m*(a?2:9)))),e.v.addScaledVector(p.clampLength(0,1.42),-t*(a?1:4.1)),!h&&Math.abs(u)>10&&(Math.abs(v)>.72&&Math.abs(e.steering)>.62||a&&Math.abs(e.steering)>.8)&&(e.tip=Math.sign(e.steering)||1)}e.pitch=xt(e.pitch,d?bt(Math.atan(g),-.65,.65):bt(e.v.y*.043,-.42,.42),10,t),e.bank=xt(e.bank,bt(Math.atan(v),-.65,.65)+e.steering*u*(h?.022:-.012),9,t),e.spring=xt(e.spring,d?.024*wi(e.odometer*2.1):.091,13,t),e.landed&&(e.spring=-.11,e.landed=0),e.odometer+=u*t}step(e){let{player:t,score:n,race:i,keys:a,land:o}=this.g;for(let s of this.cars)if(s.active){if(s.tip){s.roll=xt(s.roll,Math.sign(s.tip)*kt,5,e),s.stalled+=e,s.driver!==0&&s.stalled>3&&this.reset(s);continue}if(s.driver===0){let c=this.g.stick;this.drive(s,e,c?.y??+a.has("KeyW")-a.has("KeyS"),c?-c.x:+a.has("KeyA")-a.has("KeyD"),a.has("Space"),t.running?20:16),s.passengers.some(l=>l.animal)&&t.speed>1&&n.unlock(1)}else if(s.auto||s.staff&&n.level>=4&&!i.current){let c=s.staff?t.pos:tt[s.next];!s.staff&&st(s.p,c)<2.1&&(s.next=(s.next+1)%tt.length);let l=s.staff?c:tt[s.next],u=an(s.yaw,Gt(s.p,l));if(this.drive(s,e,Math.abs(u)>1.05?.32:1,bt(u*2.15,-1,1),!1,s.staff?10:s.kind==="bike"?4.5:5.85),s.stalled=s.stuck||s.v.length()<.6?s.stalled+e:0,s.stalled>2&&!s.staff){let h=tt[(s.next+3)%tt.length];this.g.sim.reset(s,je(h.x,o.floor(h.x,h.z),h.z)),s.next=(s.next+5)%tt.length,s.yaw=Gt(h,tt[s.next]),s.stalled=0}}else s.driver==null&&this.drive(s,e,0,0,!0);for(let c of s.passengers)c.p.copy(s.p)}}},ig={crate:[.428,.8,16],barrel:[.39,1.06,29],chair:[.39,.9,7],tent:[1.18,1.74,33],bin:[.38,.93,14],bag:[.27,.59,6],sign:[.34,1.78,13],table:[.83,.83,30],rock:[.31,.55,27],boulder:[1.09,2.15,188],food:[.18,.25,2]};function ag(r){let e=Ot();return At(e,"prop"+r,({box:t,rounded:n,cylinder:i,beam:a,oval:o,add:s,loft:c})=>{if(r==="crate"){t(5520689,0,0,0,.773,.772,.773);for(let l=-2;l<=2;l++){for(let u of[-1,1]){let h=l%2?12026451:10974534;t(h,l*.158,0,.391*u,.15,.79,.016),t(h,.391*u,0,l*.158,.016,.79,.15)}t(13342559,l*.158,.393,0,.151,.014,.78)}for(let l of[-1,1]){for(let u of[-1,1]){t(14330740,0,.34*l,.4*u,.84,.11,.046),t(12949086,.36*l,0,u*.4,.1,.78,.052),t(13474915,u*.41,.34*l,0,.041,.11,.78);for(let h of[-.351,.351])i(5852482,h,.34*l,u*.43,.014,.013,Math.PI/2)}t(15711619,0,0,l*.413,.94,.085,.046,0,0,l*.77)}}else if(r==="table"||r==="chair"){let l=r==="table",u=l?.85:.28,h=l?.361:0;for(let d=-2;d<=2;d++)t(d%2?14193748:Yn,0,h,d*u*.22,2*u,.072,u*.207);for(let d of[-1,1]){for(let p of[-1,1])a(mt,[d*u*.78,h,p*u*.38],[d*u*.94,l?-.407:-.45,-p*u*.49],.034);l||a(mt,[d*.235,0,.13],[d*.235,.45,.23],.025)}l?t(14440501,0,h+.043,0,.55,.015,1):t(14242606,0,.323,.204,.53,.215,.046,.18)}else if(r==="barrel"||r==="bin")if(r==="bin"){t(2451806,0,0,0,.64,.85,.62),t(2443074,0,.41,0,.72,.12,.71);for(let l of[-1,1])i(mt,l*.32,-.39,.19,.086,.057,0,0,Math.PI/2),t(Ht,0,0,l*.316,.19,.17,.01)}else{c(Yn,[[-.53,0,0],[-.53,.33,.33],[0,.404,.404],[.53,.33,.33],[.53,0,0]]),i(13081194,0,.528,0,.302,.015);for(let l=0;l<12;l++){let u=l*Math.PI/6;for(let h of[-1,1])a(5848619,[.404*Math.sin(u),0,.404*Math.cos(u)],[.33*Math.sin(u),h*.52,.33*Math.cos(u)],.005)}for(let l of[-.4,0,.4])i(4211527,0,l,0,l?.36:.411,.056)}else if(r==="tent"){let l=(u,h)=>{let d=new it;d.setAttribute("position",new Le(h,3)),d.computeVertexNormals(),s(d,u,0,0,0)};for(let u of[-1,1]){let h=(d,p)=>[u*(1.19*d-.077*Math.sin(3.14*d)),.95-1.8*d-.058*(1-p*p),p*1.25];for(let d=0;d<10;d++){let p=[];for(let v=0;v<10;v++){let g=d/10,m=v/5-1,f=h(g,m),M=h(g+.1,m),S=h(g+.1,m+.2),_=h(g,m+.2);p.push(...f,...M,...S,...S,..._,...f),(v===2||v===8)&&a(9785134,f,M,.009)}l(d===9?2116420:d===8?15585162:14978357,p)}for(let d of[-1,1])a(Ht,[u*1.19,-.85,d*1.28],[0,.95,d*1.28],.025),i(4868930,u*1.19,-.8,d*1.28,.037,.23);l(2905937,[0,.904,1.246,u*1.18,-.85,1.246,u*.74,-.85,1.247]),a(13874038,[0,.91,1.26],[u*.75,-.85,1.255],.021)}l(2641997,[-1.175,-.85,-1.24,0,.92,-1.24,1.175,-.85,-1.24]),t(2382420,0,-.85,0,2.36,.045,2.55),a(mt,[0,.94,-1.34],[0,.94,1.34],.046)}else if(r==="sign"){i(Yn,0,0,0,.065,1.76),n(2247491,0,.55,0,1.14,.44,.11,.035);for(let l of[-1,1])t(Ht,l*.13,.55,.061,.36,.07,.026,0,0,-l*.65);for(let l of[-1,1])i(12168608,.47*l,.55,.063,.022,.019,Math.PI/2)}else if(r==="bag"){c(14243629,[[-.3,.08,.06],[-.235,.235,.169],[.18,.219,.124],[.29,.13,.08],[.3,0,0]]),t(10107424,0,-.09,.128,.36,.23,.142);for(let l of[-1,1])t(mt,l*.136,0,.147,.036,.46,.04);o(16758602,0,.212,0,.23,.1,.176)}else if(r==="food"){o(9851693,0,-.01,0,.18,.045,.17),o(6656821,0,.016,0,.193,.031,.177);for(let l of[-.064,.068])o(16168283,0,l,0,.18,.064,.18)}else{let l=r==="boulder"?1.07:.295,u=new Qn(l,3),h=u.attributes.position;for(let d=0;d<h.count;d++){let p=je().fromBufferAttribute(h,d);p.multiplyScalar(1+.078*Math.sin(6*p.x-2*p.z)*Math.cos(5*p.y)),h.setXYZ(d,...p)}u.computeVertexNormals(),s(u,8418924,0,0,0);for(let d=0;d<6;d++)o(9538166,l*Math.cos(d)*.87,.22*l,l*Math.sin(d)*.87,l*.16,l*.18,l*.15)}}),e}function wh(r,e,t,n,i={}){let[a,o,s]=ig[e],c=r.sim.create(e,t,n,{r:a,h:o,mass:s,prop:!0,...i});return r.scene&&(c.node=ag(e),r.scene.add(c.node)),c}function og(r){let e=(t,n,i,a)=>wh(r,t,n,i,a);for(let[t,n]of[[-16,23],[13,33],[-22,42],[22,10]])e("tent",t,n),e("table",t+2.86,n+.67),e("chair",t+2.74,n+2.03),e("chair",t+4.35,n+.45),e("bag",t+.67,n+1.84),e("food",t+1.57,n+1.42),e("bin",t-1.74,n+1.17);for(let[t,n]of[[-3,41.2],[6,46],[-6,31],[-19,11],[10,21],[-32,-41]])e("sign",t,n);e("crate",.12,41.68),e("bin",-.16,40.51),e("barrel",.14,39.25),e("bag",2.25,42),e("rock",-1.88,42.63);for(let t=0;t<12;t++)e(t%2?"rock":"barrel",16*Math.sin(t*37),29-t*3);for(let[t,n]of[[-31,43],[-30,24],[32,42],[-20,-88],[-15,-111],[-27,-60],[44,14]]){e("boulder",t,n);let i=r.land.slope(t,n,2).normalize().negate();for(let a=0;a<3;a++)e(["sign","crate","chair"][a],t+i.x*(2.3+a*1.3),n+i.z*(2.3+a*1.3))}}function sg(r){let{scene:e,land:t}=r;R0(e,At);let n=Ot(e),i=new Set;for(let m of tt)for(let f=-4;f<=4;f++)for(let M=-4;M<=4;M++)i.add((Math.floor(m.x)+f)*1e3+Math.floor(m.z)+M);let a=(m,f)=>i.has(Math.floor(m)*1e3+Math.floor(f))&&L0(m,f)<2.26;for(let m of e.children){if(!m.isInstancedMesh||m.layers.mask===1||!m.frustumCulled)continue;let f=m.instanceMatrix.array;for(let M=0;M<m.count;M++)a(f[M*16+12],f[M*16+14])&&(f[M*16+13]-=1.2);m.instanceMatrix.needsUpdate=!0}let o=[],s=[],c=[],l=[],u=tt.length*4;for(let m=0;m<=u;m++){let f=Math.floor(m/4)%tt.length,M=tt[f].clone().lerp(tt[(f+1)%tt.length],m%4*.25),S=tt[(f+1)%tt.length].clone().sub(tt[(f-1+tt.length)%tt.length]).normalize();for(let _=0;_<=20;_++){let b=(_-10)*.232,y=M.x+S.z*b,T=M.z-S.x*b;o.push(y,t.ground(y,T)+.034,T),l.push((_-10)/10,m*.25);let E=new xe(_===0||_===20?8552775:12494211).multiplyScalar(.8+.1*Math.cos(m*17+_*12));s.push(...E);let w=m*21+_;m&&_&&c.push(w-22,w-21,w,w,w-1,w-22)}}let h=new it;h.setAttribute("position",new Le(o,3)),h.setAttribute("color",new Le(s,3)),h.setIndex(c),h.computeVertexNormals(),h.setAttribute("uv",new Le(l,2));let d=mh(),p=new ct(h,d);p.receiveShadow=!0,n.add(p),At(e,"jump",({box:m})=>{for(let f=0;f<32;f++){let M=tr.z-tr.length*f/32;m(f%4?Yn:16759865,tr.x,t.ground(tr.x,M)+tr.rise*f/32,M,tr.width*2,.13,.18,.24)}}),At(e,"deck",({box:m})=>{for(let f=-13;f<=13;f++)m(f%2?Yn:11895895,0,-.09,f*.195,6.8,.18,.19);for(let f of[-1,1])for(let M of[-3,0,3])m(mt,M,-.65,f*2.2,.2,1.15,.2);for(let f=-3;f<=3;f+=1.5)m(Yn,f,.5,-2.45,.12,1,.12);m(Yn,0,1,-2.45,6.6,.115,.115)},Mn.x,t.deckY,Mn.z);let v=At(e,"sumo",({cylinder:m,add:f})=>{m(11961424,0,-.95,0,ca+.32,1.9),m(13940344,0,-.035,0,ca,.08);for(let M of[ca-.12,1.8])f(new va(M,.055,6,80),Ht,0,.04,0,Math.PI/2)},hr[0],t.ringY,hr[1]);v.castShadow=!1;let g=Ot(e,Zn[0],t.floor(...Zn),Zn[1]);g.rotation.y=2.04;for(let m of[-1,1])Uo(g,1.36*m,0,0,182209);Gc(g,"\u5C71\u5730\u8FD0\u52A8\u4F1A  /  \u62A5\u540D",3.17,"#074844","#fff5ca",5).position.set(0,3.33,.1);for(let[m,f]of[Ro,[-32,-49]]){let M=Uo(e,m,t.floor(m,f),f,16732224);M.userData.nearbySign=!0,Gc(M,f<-100?"\u5E7A\u59B9\u5CF0\u5357\u810A":"\u901F\u964D\u7EC8\u70B9",2.75).position.set(0,3,.1)}for(let m=0;m<tt.length;m+=6){let f=tt[m],M=tt[(m+1)%tt.length].clone().sub(f).normalize();for(let S of[-1,1]){let _=f.x+M.z*2.49*S,b=f.z-M.x*2.49*S;Number.isFinite(Co(_,b,.3))||At(n,"marker",({box:y})=>{y(Ht,0,.27,0,.09,.54,.09),y(15233825,0,.46,0,.1,.12,.1)},_,t.floor(_,b),b)}}return a}var Ul=[["\u56DB\u59D1\u5A18\u5C71\u6781\u9650\u901F\u964D\u8D5B","\u4ECE\u5E7A\u59B9\u5CF0\u5357\u810A\u51FA\u53D1\uFF0C\u4F9D\u6B21\u7A7F\u8FC7\u516D\u5EA7\u65D7\u95E8\u3002\u53EF\u5728\u4E0B\u5761\u65F6\u7FFB\u6EDA\u52A0\u901F\u3002"],["\u5C71\u7F8A\u7834\u574F\u738B","90 \u79D2\u5185\u649E\u98DE\u66F4\u591A\u76EE\u6807\u3002\u540C\u4E00\u7269\u4EF6\u53EA\u8BA1\u4E00\u6B21\uFF0C\u7A7A\u7FFB\u548C\u8FDE\u9501\u4E5F\u5F97\u5206\u3002"],["\u89C2\u5149\u8F66\u8D8A\u91CE\u8D5B","\u9A7E\u9A76\u89C2\u5149\u8F66\u7A7F\u8FC7\u73AF\u8DEF\u7684\u5168\u90E8\u65D7\u95E8\u3002\u6025\u5F2F\u524D\u51CF\u901F\uFF0C\u7FFB\u8F66\u540E\u53EF\u590D\u4F4D\u3002"],["\u5C71\u7F8A\u76F8\u6251","\u84C4\u529B\u51B2\u649E\uFF0C\u628A\u5176\u4ED6\u7F8A\u9876\u51FA\u767D\u5708\u3002\u6700\u540E\u7559\u5728\u5708\u5185\u7684\u7F8A\u83B7\u80DC\u3002"]],lg=["\u4F60","\u9165\u6CB9","\u829D\u9EBB","\u96EA\u56E2","\u80E1\u6912","\u9752\u7A1E"],ml=class{constructor(e){this.g=e,this.current=null,this.results=null}start(e){let{player:t,sim:n,land:i,score:a,traffic:o,herd:s,keys:c}=this.g;this.current&&this.close(),t.vehicle&&o.leave(!0),c.clear(),this.results=null;let l=e===0?U0.map(([h,d])=>je(h,i.floor(h,d),d)):e===2?[...tt.filter((h,d)=>d%11===0),tt[0]].map(h=>je(h.x,i.floor(h.x,h.z),h.z)):[],u=this.current={mode:e,path:l,time:0,scored:new Set,licked:new Set,scores:Array(6).fill(0),entries:[],hidden:[],temporary:[],removed:[],order:[],countdown:2.7};a.round=u,a.combo=0,a.last=-50,a.until=0,a.popUntil=0;for(let h of n.list)h.active&&!h.player&&(u.hidden.push(h),h.active=!1);if(t.reset(),e===1)for(let h=0;h<55;h++){let d=-17+Math.cos(2.4*h)*Math.sqrt(h+1)*1.67,p=30+Math.sin(2.4*h)*Math.sqrt(h+1)*1.59;u.temporary.push(wh(this.g,["barrel","table","chair","crate","bin","bag","sign","tent","boulder"][h%9],d,p))}for(let h=0;h<6;h++){let d=h*Math.PI/3,p=l[0]||je(...e===1?[-17,0,30]:[hr[0],0,hr[1]]),v=l.length?Gt(p,l[1]):d,g=(h+5)%6,m=h===0?0:g<3?g-1:g-3.5,f=l.length?p.clone().addScaledVector(zi(v),m*(e===0?1.45:2.31)).addScaledVector(jt(v),h===0?-3.95:g<3?2.55:-.65):p.clone().addScaledVector(jt(v),e===1?-8:-5.4);f.y=i.floor(f.x,f.z);let M=h===0?t.body:s.add(h,f.x,f.z);h&&u.temporary.push(M);let S=M;e===2&&(S=o.add("cart",f.x,f.z,v,h),u.temporary.push(S),S.driver=h,h===0?o.enter(S,!0):(M.passenger=!0,S.pilot=M)),n.reset(S,f),S.yaw=v,S.index=h,S.gate=1,S.finish=0,S.eliminated=!1,S.lastDistance=1/0,S.cooldown=.28+Math.random()*.43,S.wander=(Math.random()-.5)*(e===0?4.4:1.32),S.outAt=void 0,S.maxSpeed=e===0?7.05+Math.random()*1.88:9.25+Math.random()*2.8,S.hang=0,S.progressTime=0,S.dash=0,u.entries.push(S),h||(u.startPoint=f.clone(),t.yaw=v,t.pitch=e===0?-.66:e===3?-.41:-.26,t.camReset=!0)}this.g.audio?.play("start")}close(){let e=this.current;if(!e)return;let{player:t,sim:n,traffic:i,score:a,land:o}=this.g;this.current=null,a.round=null,t.vehicle&&i.leave(!0);for(let c of e.temporary)n.remove(c),(c.model?.root||c.node)?.removeFromParent();i.cars=i.cars.filter(c=>!e.temporary.includes(c));for(let c of e.hidden)c.active=!0;let s=t.body;s.active=!0,s.passenger=!1,delete s.index,t.reset(o.safe(Zn[0]+1,Zn[1])),this.g.returnPoint=null,this.results=null}previous(e){let t=this.current;return t?.path.length?t.path[Math.max(0,e.gate-1)].clone():null}target(e){return this.current?.path[e.gate]}respawn(){let e=this.current,{player:t,sim:n}=this.g;if(!e||e.mode===3)return;let i=t.body;t.reset(this.previous(i)||e.startPoint),i.yaw=t.yaw=this.target(i)?Gt(i.p,this.target(i)):0}get standings(){let e=this.current;return e?e.mode===1?[...e.entries].sort((t,n)=>e.scores[n.index]-e.scores[t.index]):e.mode===3?[...e.entries].sort((t,n)=>(n.outAt??1/0)-(t.outAt??1/0)):[...e.entries].sort((t,n)=>n.gate-t.gate||(t.finish&&n.finish?t.finish-n.finish:st(t.p,this.target(t))-st(n.p,this.target(n)))):[]}get remaining(){let e=this.current,t=e.entries[0];if(!this.target(t))return 0;let n=st(t.p,this.target(t));for(let i=t.gate+1;i<e.path.length;i++)n+=st(e.path[i-1],e.path[i]);return Math.ceil(n)}before(e){let t=this.current;if(!t)return;let{sim:n,land:i,traffic:a}=this.g;for(let o of t.entries.slice(1))if(!(o.finish||o.down||o.tip||o.eliminated))if(o.cooldown-=e,t.path.length){let s=this.target(o),c=st(o.p,s),l=zi(Gt(t.path[o.gate-1],s)).multiplyScalar(o.wander*Math.min(1,c/6)),u=s.clone().add(l);if(c<o.lastDistance-.32&&(o.lastDistance=c,o.progressTime=t.time),t.time-o.progressTime>4.4&&(n.reset(o,this.previous(o)),o.yaw=Gt(o.p,s),o.progressTime=t.time,o.lastDistance=1/0,o.wander*=-.56),t.mode===0)Do(o,u,i,o.maxSpeed,e),o.ground&&o.cooldown<=0&&c>6&&(o.cooldown=1.45+Math.random(),o.v.y=3.1+Math.random()*1.8);else{let h=an(o.yaw,Gt(o.p,u));a.drive(o,e,Math.abs(h)>1.18?.45:1,bt(h*2.5,-1,1),!1,o.maxSpeed)}}else{let s=t.mode===3;if(o.dash>0){o.dash-=e;let u=jt(o.yaw);o.v.x=u.x*8,o.v.z=u.z*8,n.strike(o,o.yaw,s?11:14,"\u666E\u901A\u51B2\u649E",o.index,o.targets);continue}if(!o.aim||!o.aim.active||t.scored.has(o.aim.id)||t.time>o.pick){let u=s?t.entries.filter(h=>h.active&&h!==o):t.temporary.filter(h=>h.prop&&!t.scored.has(h.id));o.aim=u.sort((h,d)=>st(h.p,o.p)-st(d.p,o.p))[0],o.pick=t.time+.95+Math.random()*.5}if(!o.aim){o.ground&&o.cooldown<0&&(o.v.y=7.54,o.cooldown=5+Math.random()*3,o.stunt=0);continue}let c=o.aim.p,l=s&&Math.hypot(o.p.x-hr[0],o.p.z-hr[1])>6;Do(o,l?je(hr[0],0,hr[1]):c,i,s?4.3:5.8,e),st(c,o.p)<2.23&&o.cooldown<0&&!l&&(o.yaw=Gt(o.p,c),o.dash=.195,o.targets=new Set,o.cooldown=s?1.9:1.04)}}after(e){let t=this.current;if(t){t.time+=e;for(let n of t.entries)if(!(n.eliminated||n.finish)){if(t.mode===3&&Math.hypot(n.p.x-hr[0],n.p.z-hr[1])>ca&&(n.eliminated=!0,n.outAt=t.time,n.active=!1,t.removed.push(n),n.credit===0&&n.ownerUntil>this.g.sim.now&&this.g.score.award("\u76F8\u6251\u51FA\u754C",n)),t.mode===1&&n.index&&n.stunt!=null)if(n.ground||n.down)n.stunt=null;else{let i=n.stunt;n.stunt=Math.min(Math.PI*2,i+e*8.8),i<Math.PI*2&&n.stunt>=Math.PI*2&&this.g.score.award("\u7A7A\u4E2D\u7FFB\u8F6C",null,300,n.index)}if(t.path.length){let i=this.target(n);st(n.p,i)<(t.mode===0?5:4.1)&&Math.abs(n.p.y-i.y)<(t.mode===0?10:5)&&(n.gate++,n.lastDistance=1/0,n.progressTime=t.time,n.index||this.g.audio?.play("gate"),n.gate===t.path.length&&(n.finish=t.time,t.order.push(n),n.index&&(n.active=!1)))}}(t.mode===1&&t.time>=90||t.mode===3&&(t.entries[0].eliminated||t.removed.length>=5)||t.entries[0].finish||t.path.length&&t.time>150)&&(this.results={mode:t.mode,time:t.time,rank:this.standings.indexOf(t.entries[0])+1,rows:this.standings.map(n=>[lg[n.index],t.mode===1?t.scores[n.index]+" \u5206":t.mode===3?n.eliminated?"\u51FA\u754C":"\u5728\u573A":n.finish?n.finish.toFixed(2)+" s":"\u901A\u8FC7 "+(n.gate-1)+" \u95E8"])},this.g.finish?.())}}},{min:cg,max:Dl,sin:qt,cos:xr,abs:ra,hypot:hg,PI:ei}=Math,Oi=7622714,Ma=4470830,Th=13017713,lt=(r,e,t)=>new F(r,e,t),bn=(r,e)=>new xe(r).multiplyScalar(e);function ug(r,e,t){if(!r){let M=()=>{};return{box:M,beam:M,quad:M,rock:M,guard:M,finish:M}}let n=[],i=[],a=[],o=[],s=0;function c(M){s=M}let l=new Cn,u=new Qn(1);function h(M,S){n.push(M.x,M.y,M.z),o.push(s),i.push(S.r,S.g,S.b)}function d(M,S,_,b,y=0){let T=M.attributes.position,E=n.length/3,w=lt(0,1,0),x=new xe(S),A=lt();for(let U=0;U<T.count;U++)A.fromBufferAttribute(T,U).multiply(b),y&&A.applyAxisAngle(w,y),h(A.add(_),x);if(M.index)for(let U of M.index.array)a.push(E+U);else for(let U=0;U<T.count;U++)a.push(E+U)}function p(M,S,_,b,y,T,E){d(l,M,lt(S,_,b),lt(y,T,E))}function v(M,S,_,b,y,T,E,w){d(u,M,lt(S,_,b),lt(y,T,E),w)}function g(M,S,_,b,y){let T=n.length/3,E=new xe(M);for(let w of[S,_,b,y])h(w,E);s<0&&(o[T]=o[T+3]=0),a.push(T,T+1,T+2,T,T+2,T+3)}function m(M,S,_,b,y=b,T=6,E=!1){let w=_.clone().sub(S).normalize(),x=lt(0,0,1);ra(w.z)>.92&&x.set(1,0,0),x.cross(w).normalize();let A=w.clone().cross(x),U=n.length/3;for(let N=0;N<T;N++){let G=N*2*ei/T,O=x.clone().multiplyScalar(xr(G)).addScaledVector(A,qt(G)),L=E?1+.12*qt(7*N+S.x*4):1,k=bn(M,E?.8+.27*xr(3*N+S.z):1);h(S.clone().addScaledVector(O,b*L),k),h(_.clone().addScaledVector(O,y*L),k);let z=U+2*N,D=U+2*((N+1)%T);a.push(z,D,z+1,z+1,D,D+1),T<16&&N&&N<T-1&&a.push(U,D,z,U+1,z+1,D+1)}if(T>=16){let N=n.length/3,G=new xe(M);for(let O=0;O<T;O++){let L=O*2*ei/T,k=x.clone().multiplyScalar(xr(L)).addScaledVector(A,qt(L));h(S.clone().addScaledVector(k,b),G),h(_.clone().addScaledVector(k,y),G);let z=N+O*2;O&&O<T-1&&a.push(N,z+2,z,N+1,z+1,z+3)}}}function f(){let M=new it;M.setAttribute("position",new Le(n,3)),M.setAttribute("color",new Le(i,3)),M.setAttribute("guard",new Le(o,1)),M.setIndex(a),M.computeVertexNormals();let S=new ct(M,t);S.name=e,S.receiveShadow=S.castShadow=!0,r.add(S)}return{box:p,beam:m,quad:g,rock:v,guard:c,finish:f}}function ao(r,e,t,n,i,a,o=!1){let s=e.ground(n,i),c=t()*2*ei,l=.09+.017*a+.085*t(),u=bn(12430484,.72+.44*t()),h=lt(n,s-.13,i),d=o?.97:.03+.24*t(),p=a*d,v=o?e.ground(n+xr(c)*p,i+qt(c)*p)+.11:s+a,g=[h];for(let f=1;f<=6;f++){let M=f/6,S=lt(n+p*M*xr(c)+.28*qt(4*M)*qt(c),s+(v-s)*M+(o?.37*qt(ei*M):0),i+p*M*qt(c)+.23*qt(5*M)*xr(c)),_=g.at(-1),b=l*(1.05-.76*M),y=f===1?l*1.7:b+l*.16;r.beam(f===1?bn(u,.55):u,_,S,y,b,9,!0),g.push(S)}for(let f=0;f<5;f++){let M=c+f*2.4,S=.39+.47*t(),_=S*xr(M),b=S*qt(M),y=lt(n+_*.47,s+.2*t(),i+b*.47);r.beam(7891030,g[1],y,l*.63,.08,6,!0),r.beam(9008992,y,lt(n+_,e.ground(n+_,i+b)-.05,i+b),.085,.035,5,!0)}let m=2+Math.floor(t()*4);for(let f=0;f<m;f++){let M=c+f*2.4+.43*t(),S=g[2+f%4],_=cg(2,a*(.14+.35*t())),b=S.clone().add(lt(xr(M)*_*.49,_*(t()-.18),qt(M)*_*.49)),y=b.clone().add(lt(.32*_*xr(M+.54),_*(.14+.4*t()),.32*_*qt(M+.54)));r.beam(u,S,b,l*.42,.045,6,!0),r.beam(u,b,y,.049,.012,5,!0),f%2===0&&r.beam(u,b,b.clone().add(lt(.47*_*xr(M-.7),_*.33,.47*_*qt(M-.7))),.035,.007,5,!0)}o||e.addObstacle(n,i,l)}function Po(r,e,t,n,i,a,o,s,c=!1){let l=2*(c?o:a),u=2*(c?a:o),h=Math.ceil(u/.22),d=u/h,p=(g,m,f,M,S,_,b)=>c?r.box(g,n+f,s+M,i+m,b,_,S):r.box(g,n+m,s+M,i+f,S,_,b),v=(g,m,f,M,S,_=.003)=>{let b=(y,T)=>c?lt(n+f+T*S,s+_,i+m+y*M):lt(n+m+y*M,s+_,i+f+T*S);r.quad(g,b(-.5,-.5),b(-.5,.5),b(.5,.5),b(.5,-.5))};for(let g=0;g<h;g++){let m=(g+.5)*d-u/2,f=bn(10188372,.73+t()*.48);p(f,0,m,-.058,l,.116,d-.009),v(bn(f,1.23),0,m-.5*d+.013,l,.013);for(let M=0;M<4;M++){let S=(.12+t()*.42)*l;v(bn(f,.91+t()*.17),(l-S)*(t()-.5),m+(t()-.5)*.15,S,.002+t()*.008)}for(let M of[-1,1])v(Ma,(.5*l-.19)*M,m,.025,.025,.005)}for(let g of[-1,1])p(Oi,(.5*l-.19)*g,0,-.21,.17,.21,u);e.addDeck(n,i,a+.005,o+.005,s)}function Pl(r,e,t,n,i,a,o,s){for(let c=0;c<6;c++){let l=t+i*.37*(c+.5),u=n+a*.37*(c+.5),h=s-.17*(c+1);if(h<=e.ground(l,u))break;let d=i?.37:o,p=a?.37:o;r.box(Oi,l,h-.11,u,d,.22,p),r.box(11898982,l,h-.018,u,d,.036,p),e.addDeck(l,u,d/2+.005,p/2+.005,h)}}function Ri(r,e,t,n,i,a,o,s=!1){r.guard(t===i?1:2);let c=Math.ceil(hg(i-t,a-n)/2.2);e.addDeck((t+i)/2,(n+a)/2,ra(i-t)/2+.072,ra(a-n)/2+.072,o+(s?.73:.84));let l;for(let u=0;u<=c;u++){let h=t+(i-t)*u/c,d=n+(a-n)*u/c,p=e.ground(h,d)-.21,v=o+.94;r.box(Oi,h,(v+p)/2,d,.145,v-p,.145),r.box(11503967,h,v,d,.17,.058,.17),r.box(Ma,h,v-.086,d,.16,.058,.16);let g=lt(h,v-.17,d);if(l)if(s)for(let m of[0,.4]){let f=l.clone().setY(l.y-m);for(let M=1;M<=6;M++){let S=l.clone().lerp(g,M/6);S.y-=m+.13*qt(ei*M/6),r.beam(Th,f,S,.021),f=S}}else{let m=ra(g.x-l.x)+.104,f=ra(g.z-l.z)+.104;for(let M of[.02,-.49])r.box(Oi,(g.x+l.x)/2,g.y+M,(g.z+l.z)/2,m,.099,f)}l=g}r.guard(0)}function ya(r,e,t,n,i){let a=-1/0;for(let o=-n;o<=n+.01;o+=.5)for(let s=-i;s<=i+.01;s+=.5)a=Dl(a,r.ground(e+o,t+s));return a}function dg(r,e,t){let n=Dl(.62,ya(e,-240,-58,1.5,6)+.17,ya(e,-240,-66,3,2)+.17);Po(r,e,t,-240,-58,1.5,6,n),Po(r,e,t,-240,-66,3,2,n),Pl(r,e,-240,-52,0,1,3,n);for(let i of[-1,1]){let a=-240+i*1.43,o=-240+i*2.93;Ri(r,e,a,-52.12,a,-64.08,n,!0),Ri(r,e,o,-64.08,o,-67.92,n,!0),r.beam(Th,lt(a,n+.77,-64.08),lt(o,n+.77,-64.08),.024)}Ri(r,e,-242.93,-67.92,-237.07,-67.92,n,!0);for(let[i,a,o]of[[-247,-74,4.4],[-250,-76,2.1],[-233,-79,3.7],[-228,-83,5.1],[-231,-86,2.7],[-252,-92,6.1],[-254,-95,3.5],[-259,-99,2.3],[-244,-108,3.7],[-223,-112,4.1],[-224,-109,2.8],[-252,-128,5.9],[-237,-131,2.9],[-248,-126,3.7]])ao(r,e,t,i,a,o);ao(r,e,t,-248,-70,3.7,!0),ao(r,e,t,-228,-75,4.6,!0)}function pg(r,e,t){let n=Dl(.78,ya(e,-86,-137,9,1.5)+.19);Po(r,e,t,-86,-137,9,1.5,n,!0);for(let i of[-1,1])Pl(r,e,-86+9*i,-137,i,0,3,n),Ri(r,e,-94.9,-137+1.42*i,-77.1,-137+1.42*i,n);for(let i=0;i<37;i++){let a=-137+(i%2?1:-1)*(4.8+24*t()),o=e.river(a)+(t()-.5)*17;ao(r,e,t,o,a,.83+3.3*t()**2,i%7===0)}for(let i=0;i<240;i++){let a=-137+(t()-.5)*42,o=i%2?1:-1,s=e.river(a)+o*(2.7+t()*5.5),c=e.ground(s,a),l=.045+t()**3*.29;r.rock(bn(11708568,.48+.55*t()),s,c+.018,a,l,l*.56,l*.83,t()*ei)}}function gl(r,e,t,n){let i=[2643348,15459016,12928300,3242333,14988854],a=Math.floor(e.distanceTo(t)/.33);function o(c){let l=e.clone().lerp(t,c);return l.y-=n*qt(ei*c),l}for(let c=0;c<a;c++){let l=function(u,h){let d=o((c+.05+u*.9)/a);return d.y-=h*(.35+.036*xr(c*3+u)),d.x+=h*.086,d.z+=h*(.13+.074*qt(5*u+c+h*1.3)),d};var s=l;r.beam(Ma,o(c/a),o((c+1)/a),.012,.012,4);for(let u=0;u<4;u++){let h=u/4,d=(u+1)/4;r.guard(-1),r.quad(bn(i[c%5],.89+.19*xr(5*h+c)),l(h,0),l(h,1),l(d,1),l(d,0)),r.guard(0)}}}function fg(r,e,t,n){let i=ya(e,74,175,5,2.5)+.31;Po(r,e,t,74,175,5,2.5,i),Pl(r,e,74,177.5,0,1,4,i),Ri(r,e,69.1,172.6,78.9,172.6,i);for(let l of[69.1,78.9])Ri(r,e,l,172.6,l,177.4,i);for(let[l,u]of[[69.1,2.65],[72,1.09],[77.1,1.09],[78.9,2.36]])r.beam(Ma,lt(l,i,172.6),lt(l,i+u,172.6),.043,.03);gl(r,lt(69.1,i+2.6,172.6),lt(72,i+1.09,172.6),.18),gl(r,lt(77.1,i+1.09,172.6),lt(78.9,i+2.32,172.6),.16);for(let l of[69.71,70.87])r.box(Oi,l,i+.58,173.5,.12,1.16,.12),e.addObstacle(l,173.5,.11);if(r.box(Ma,70.29,i+1.21,173.5,1.82,.67,.13),r.box(10052413,70.29,i+1.56,173.5,1.89,.075,.23),!n||typeof document>"u")return;let a=document.createElement("canvas");a.width=768,a.height=256;let o=a.getContext("2d");o.fillStyle="#22443e",o.fillRect(0,0,768,256),o.strokeStyle="#d2b584",o.lineWidth=5,o.strokeRect(11,11,746,234),o.textAlign="center",o.fillStyle="#f9efd4",o.font="bold 91px Microsoft YaHei, sans-serif",o.fillText("\u732B\u9F3B\u6881\u89C2\u666F\u53F0",384,133),o.font="37px Arial, sans-serif",o.fillText("MAOBILIANG  VIEWPOINT",384,204);let s=new ga(a);s.colorSpace=rr,s.anisotropy=4;let c=new ct(new Xr(1.75,.583),new Qt({map:s}));c.position.set(70.29,i+1.21,173.57),n.add(c)}function mg(r,e){let t=ya(e,-215,-185,2,2),n=15788504,i=8468267,a=12685890,o=l=>lt(-215,t+l,-185),s=(l,u,h,d)=>r.box(l,-215,t+u,-185,h,d,h),c=(l,u,h,d,p)=>r.beam(l,o(u),o(u+p),h,d,28);s(7959912,-.31,4.4,.99),s(n,.36,4.16,.38),s(i,.59,4.24,.13),s(n,.93,3.94,.58),s(i,1.26,4.09,.1);for(let l=0;l<4;l++)s(n,1.41+l*.19,3.63-.32*l,.2);c(n,2.06,.96,1.21,.82),c(n,2.88,1.21,1.18,.3),c(n,3.18,1.18,.93,.38),c(n,3.56,.93,.68,.15),s(i,3.76,1.52,.13),s(n,3.95,1.35,.27),s(a,4.13,1.54,.12),c(i,4.19,.52,.13,1.57);for(let l=0;l<13;l++)c(a,4.2+l*.12,.6-l*.03,.54-l*.03,.062);c(a,5.78,.51,.14,.24),c(a,6,.09,.04,.49),r.rock(a,-215,t+6.48,-185,.13,.17,.13,0),e.addObstacle(-215,-185,2.22);for(let l of[-1,1]){for(let u of[-1.64,1.64])e.addObstacle(-215+l*1.65,-185+u,.55);for(let u of[-1,1]){let h=-215+l*6.1,d=-185+u*4.6,p=e.ground(h,d),v=lt(h,p+2.33,d);r.beam(Oi,lt(h,p-.16,d),v,.069,.044),e.addObstacle(h,d,.07),gl(r,o(5.77),v,.5)}}}function gg(r,e){let t=r&&v0();t&&(e.viewer=t.userData.viewer),t&&(t.userData.gust=Ao);let n=41719,i=()=>(n=n*16807%2147483647)/2147483647;for(let[a,o]of[["\u56DB\u59D1\u5A1C\u63AA",dg],["\u67AF\u6811\u6EE9",pg],["\u732B\u9F3B\u6881",fg],["\u5E03\u8FBE\u62C9\u5CF0\u767D\u5854",mg]]){let s=ug(r,a,t);o(s,e,i,r),s.finish()}}var vl=class{constructor(e,t=null,n=null){this.world=e,this.scene=t,this.audio=n,this.keys=new Set,this.land=N0(e),this.score=new cl,e.expanded&&gg(t,this.land),this.sim=new sl(this.land,this.score),this.player=new hl(this),og(this),this.crowd=new dl(this),this.traffic=new fl(this),this.herd=new pl(this),this.race=new ml(this);for(let[i,a]of this.traffic.cars.filter(o=>o.auto).entries())this.traffic.board(a,this.crowd.people[9+i]),i||this.traffic.board(a,this.crowd.people[5]);this.rest=0,this.started=!1,this.panel="start",this.elapsed=0}get atHub(){let e=this.player.pos;return Math.hypot(Zn[0]-e.x,Zn[1]-e.z)<2.95}get hidden(){let e=this.player.pos;return this.sim.list.some(t=>t.kind==="tent"&&st(t.p,e)<1.1&&!t.crushed)}open(e){let t=this.panel;this.keys.clear(),this.player.charging=!1,this.player.jumpBuffer=0,this.player.sprint=!1,this.stick=null,this.panel=e,e||(this.started||(this.elapsed=0),this.started=!0),this.onPanel?.(e,t)}finish(){this.open("results")}start(e){this.race.start(e),this.open(null)}travel(e,t,n=-.16){this.race.current||(this.player.vehicle&&this.traffic.leave(!0),this.returnPoint={point:e,aim:t,pitch:n},this.reposition(),this.open(null))}reposition(){let e=this.returnPoint,t=this.player.first;if(!e){this.player.reset(),this.player.first=t;return}let{point:n,aim:i,pitch:a}=e;if(this.player.reset(this.land.safe(...n)),this.player.first=t,i){let[o,s]=n;this.player.body.yaw=this.player.yaw=Math.atan2(o-i[0],s-i[1]),this.player.pitch=a}}input(e,t){if(!t){this.keys.delete(e),this.panel||this.player.release(e);return}if(e==="Escape"){if(this.panel==="start")return;this.panel==="results"?(this.race.close(),this.open("events")):this.open(this.panel?null:"pause");return}if(!(this.panel==="start"||this.panel==="results")){if(e==="Tab"||e==="KeyM"){let n=e==="Tab"?"events":"map";this.open(this.panel===n?null:n);return}if(this.panel==="events"&&/^Digit[1-4]$/.test(e)){this.start(Number(e.slice(-1))-1);return}if(!this.panel){if(this.race.current?.countdown>0){["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight"].includes(e)&&(this.keys.add(e),e.startsWith("Shift")&&this.player.press(e));return}this.keys.add(e),this.player.press(e)}}}frame(e){if(!this.panel)for(this.rest+=Math.min(.13,e);this.rest>=lr&&!this.panel;){this.rest-=lr,this.elapsed+=lr;let t=this.race.current;if(t&&t.countdown>0){let n=Math.ceil(t.countdown);t.countdown-=lr,n!==Math.ceil(t.countdown)&&this.audio?.play(n===1?"gate":"start");continue}this.player.before(lr),this.traffic.step(lr),this.crowd.step(lr),this.herd.step(lr),this.race.before(lr),this.sim.step(lr),this.player.after(lr),this.race.after(lr),this.score.tick(lr,this.crowd.nearest,this.hidden)}}},{sin:oo,PI:vg}=Math;function _g(r){function e(l){let u=document.createElement("canvas");u.width=u.height=1024;let h=u.getContext("2d");l||(h.fillStyle="#d7d0c5",h.fillRect(0,0,1024,1024)),h.lineCap="round";for(let f=0;f<(l?580:32e3);f++){let M=l?36+r()*950:r()*1024,S=l?-8:r()*1240-210,_=M/1024,b=l?1024*(.66+.31*oo(_*vg)-r()*.24):S+70+r()*170,y=l?90*oo(M*.021)+r()*140-70:8*oo(M*.047+S*.011)+r()*11,T=Math.floor(155+r()*100);h.strokeStyle="rgba("+T+","+(T-5)+","+(T-11)+","+(l?.83:.57)+")",h.lineWidth=l?1+r()*3:1+r()*2,h.beginPath(),h.moveTo(M,S),h.bezierCurveTo(M+y*.7,S+(b-S)*.36,M-y*.54,S+(b-S)*.71,l?M*.51+247+y:M+y,b),h.stroke()}let d=new ga(u);d.wrapS=d.wrapT=1e3,d.anisotropy=4;let p=h.getImageData(0,0,1024,1024).data,v=new Uint8Array(p.length),g=new Uint8Array(p.length);for(let f=0;f<p.length;f+=4){let M=(p[f]-p[(f+4)%p.length])*.94,S=(p[f]-p[(f+1024*4)%p.length])*.72;v[f]=Ir.clamp(128+M,0,255),v[f+1]=Ir.clamp(128-S,0,255),v[f+2]=246,v[f+3]=255,g[f+1]=Math.min(255,250-(p[f]-160)*.44),g[f+3]=255}function m(f){let M=new Jn(f,1024,1024);return M.flipY=!0,M.wrapS=M.wrapT=1e3,M.magFilter=1006,M.minFilter=1008,M.generateMipmaps=!0,M.needsUpdate=!0,M}return{map:d,normalMap:m(v),roughnessMap:m(g)}}let t=e(!1),n=e(!0),i=(l,u={})=>new Qt({color:l,roughness:1,side:2,...u}),a=i(16051422,{...t,vertexColors:!0}),o=i(16380648,{...n,alphaTest:.07,transparent:!0,depthWrite:!1,opacity:.74,forceSinglePass:!0,vertexColors:!0}),s=i(9597523,{...t,vertexColors:!0,roughness:.79}),c=i(5326398,{...t,vertexColors:!0,roughness:.6});return{fur:a,cards:o,horn:s,hoof:c,standard:i}}function xg(r){let e=[],t=[],n=[],i=[],a=[];function o(c,l,u,h,d,p){let v=new F().crossVectors(l,u).normalize();if(v.lengthSq()<.1)return;let g=r()-.5,m=.12+.19*r(),f=e.length/3;for(let M=0;M<=3;M++){let S=M/3,_=c.clone().addScaledVector(u,h*S).addScaledVector(l,h*(m*oo(S*2.14)+.1*S)-.009).addScaledVector(v,g*h*.42*S*S);for(let y of[-1,1]){let T=_.clone().addScaledVector(v,d*y*(1-.24*S)),E=l.clone().addScaledVector(v,y*.32).addScaledVector(u,(S-.58)*.27).normalize();e.push(...T),n.push(...E),t.push((y+1)/2,1-S);let w=p*(.59+.46*Math.sqrt(S))*(1+.04*y);a.push(w,w*.976,w*.934)}let b=f+2*M;M&&i.push(b-2,b,b+1,b-2,b+1,b-1)}}function s(){if(!e.length)return;let c=new it;for(let[l,u,h]of[["position",e,3],["uv",t,2],["normal",n,3],["color",a,3]])c.setAttribute(l,new Le(u,h));return c.setIndex(i),c}return{add:o,build:s}}var{sin:en,cos:Es,PI:qc}=Math,_i=(...r)=>new F(...r);function Mg(r,e){let{fur:t,cards:n,horn:i}=r;function a(s,c,l){let u=new ct(c,l);return u.castShadow=l!==n,u.receiveShadow=!0,s.add(u),u}function o(s,c,l=t,u=14,h=0,d=""){let p=new Ii(c.map(([T,E,,,w=0])=>_i(T,E,w))),v=new Ii(c.map((T,E)=>_i(T[2],T[3],E)),!1,"catmullrom",.34),g=(c.length-1)*(l===i?12:d==="face"?4:2),m=[],f=[],M=[],S=[],_=xg(e);for(let T=0;T<=g;T++){let E=T/g,w=p.getPoint(E),x=p.getTangent(E),A=v.getPoint(E),U=_i(-x.y,x.x,0).normalize(),N=_i().crossVectors(x,U),G=en(2*qc*(E*20+1.1*E*E))*.5+.5;for(let O=0;O<=u;O++){let L=O/u,k=L*2*qc,z=Es(k),D=U.clone().multiplyScalar(z).addScaledVector(N,en(k)),B=l===i?1+.067*G+.026*Es(k*8+E*3):1,$=w.clone().addScaledVector(U,z*A.x*B).addScaledVector(N,en(k)*A.y*B),Q=1;if(d==="face"){let q=Math.exp(-((($.x-.088)/.041)**2+(($.y-.035)/.035)**2)),Y=Math.exp(-((($.x-.068)/.074)**2+(($.y+.042)/.05)**2));$.z*=1-.097*q+.096*Y,Q=.94-.48*q+.08*z-.15*Y}else l===i?Q=.49+.45*G+.19*E+.09*e():l===t&&(Q=.84+.17*D.y+.035*Es(O*2+T));m.push(...$),S.push(Q,Q,Q),d==="body"?f.push(E*1.38+.09*z,L*2):d==="face"?f.push(L*1.3,E):f.push(L,E);let ne=T*(u+1)+O;if(O&&T&&M.push(ne-u-2,ne-u-1,ne,ne-u-2,ne,ne-1),!h||T<1||T>=g||O===u)continue;let re=_i().crossVectors(x,D),fe=d==="body"||d==="neck"?2:1;for(let q=0;q<fe;q++){let Y=$.clone().addScaledVector(x,(e()-.5)*.036).addScaledVector(re,(e()-.5)*.026),oe=_i(-.07,-1,.13*en(k)),he=1;d==="body"&&(oe.set(-.48-.79*Math.max(z,0),-.97+.76*z,.18*en(k)),he=.99-.17*z+.18*en(E*7)),d==="neck"&&oe.set(-.93,-.28+.23*z,.22*en(k)),d==="tail"&&oe.set(-1,-.38,.12*en(k)),d==="brow"&&oe.set(-.94,.28,.15*en(k)),oe.addScaledVector(D,-.77*oe.dot(D)).normalize(),_.add(Y,D,oe,h*he*(.59+.62*e()),h*(.105+.118*e()),(.82+.25*e())*(.89+.12*D.y))}}}let b=new it;for(let[T,E,w]of[["position",m,3],["uv",f,2],["color",S,3]])b.setAttribute(T,new Le(E,w));b.setIndex(M),b.computeVertexNormals(),a(s,b,l);let y=_.build();y&&a(s,y,n)}return{mesh:a,loft:o}}var{sin:As,cos:jc,PI:Cs}=Math;function vr(r,e=0,t=0,n=0){let i=new Dr;return r.add(i),i.position.set(e,t,n),i}function yg(r){let e=471,t=()=>(e=e*16807%2147483647)/2147483647,n=_g(t),{standard:i,fur:a,horn:o,hoof:s}=n,{mesh:c,loft:l}=Mg(n,t),u=i(2168853,{roughness:.52}),h=i(10248787,{roughness:.36}),d=i(8542253,{roughness:.14}),p=new An({color:16775656});function v(x,A,U,N,G,O,L,k){let z=c(x,new un(1,14,10),A);return z.scale.set(O,L,k),z.position.set(U,N,G),z}let g=vr(r),m=vr(g,0,.79);l(m,[[-.674,.05,.001,.001],[-.635,.042,.13,.13],[-.55,.028,.227,.201],[-.427,.025,.263,.234],[-.287,.032,.237,.204],[-.12,.002,.265,.213],[.06,-.021,.305,.245],[.22,-.018,.318,.236],[.34,.016,.32,.22],[.431,.035,.302,.212],[.53,.056,.226,.18],[.594,.083,.139,.112],[.616,.105,.001,.001]],a,30,.158,"body");let f=vr(m,-.565,.156);l(f,[[0,0,.048,.04],[-.07,.053,.063,.058],[-.142,.062,.053,.052],[-.212,.034,.034,.042],[-.27,-.009,.002,.002]],a,14,.106,"tail");let M=vr(m,.347,.088);l(M,[[-.165,0,.036,.05],[-.062,-.012,.212,.182],[.063,-.018,.251,.198],[.184,.007,.209,.173],[.305,.035,.168,.135],[.404,.044,.127,.122],[.493,.046,.104,.099],[.55,.041,.018,.02]],a,24,.172,"neck");let S=vr(M,.478,.049);l(S,[[-.139,.006,.013,.014],[-.107,.011,.095,.077],[-.051,.016,.137,.119],[.012,.02,.153,.137],[.073,.01,.143,.135],[.111,.003,.127,.118],[.155,-.008,.108,.091],[.209,-.023,.091,.076],[.261,-.032,.079,.074],[.302,-.043,.063,.078],[.327,-.052,.042,.067],[.338,-.052,.006,.012]],a,32,0,"face");let _=vr(S,.058,-.059);l(_,[[0,0,.022,.043],[.073,-.041,.043,.081],[.141,-.062,.039,.067],[.21,-.059,.033,.067],[.252,-.044,.015,.051],[.264,-.041,.003,.003]],a,16),l(_,[[.165,-.051,.021,.044],[.164,-.105,.041,.046],[.189,-.175,.026,.031],[.183,-.242,.013,.02],[.171,-.326,.001,.001]],a,14,.088);let b=i(6766906,{roughness:.27});l(S,[[.285,-.017,.012,.021],[.307,-.019,.033,.064],[.331,-.025,.029,.06],[.345,-.032,.009,.041],[.347,-.034,.002,.002]],b,18);let y=[],T=[],E=[];for(let x of[-1,1]){let A=D=>x*D;l(S,[[.007,.1,.067,.061,A(.072)],[-.026,.199,.061,.055,A(.111)],[-.113,.272,.054,.046,A(.17)],[-.214,.299,.043,.041,A(.212)],[-.326,.269,.033,.031,A(.248)],[-.422,.194,.019,.017,A(.276)],[-.49,.112+x*.012,.002,.002,A(.291)]],o,18),l(S,[[.042,.085,.052,.052,A(.064)],[.017,.147,.066,.062,A(.078)],[-.011,.185,.054,.051,A(.103)]],a,12,.029,"brow");let U=vr(S,-.028,.058,A(.105));y.push(U);let N=[],G=[],O=[],L=[];for(let D=0;D<=14;D++)for(let B=0;B<=20;B++){let $=D/14,Q=B*Cs/10,ne=.012*(1-$)+.057*As(Cs*$)**.78,re=Math.max(0,jc(Q)),fe=As(Q);N.push(-.085*$+ne*(.35*jc(Q)-.55*re**4),.094*$+.018*$*$+ne*fe,A(.235*$)),G.push($,B/20);let q=re**.65*As(Cs*$)**.42;O.push(1-.27*q,.96-.7*q,.87-.66*q);let Y=D*21+B;D&&B&&L.push(Y-22,Y-21,Y,Y-22,Y,Y-1)}let k=new it;for(let[D,B,$]of[["position",N,3],["uv",G,2],["color",O,3]])k.setAttribute(D,new Le(B,$));k.setIndex(L),k.computeVertexNormals(),c(U,k,a);let z=vr(S,.093,.036,A(.12));z.rotation.y=x*.32,E.push(z),v(z,u,0,0,0,.037,.025,.018),v(z,d,.003,0,A(.009),.028,.02,.016),v(z,u,.004,.001,A(.024),.018,.006,.003).rotation.z=.17,v(z,p,.012,.009,A(.022),.004,.003,.002),l(S,[[.012,.069,.013,.009,A(.105)],[.059,.081,.023,.023,A(.118)],[.104,.079,.018,.021,A(.113)],[.137,.049,.009,.01,A(.096)],[.15,.037,.001,.001,A(.086)]],a,12,.029,"brow"),l(S,[[.16,-.089,.001,.001,A(.061)],[.218,-.106,.003,.004,A(.057)],[.282,-.108,.003,.005,A(.063)],[.319,-.092,.002,.004,A(.043)],[.333,-.088,.002,.002,0]],u,8),v(S,h,.326,-.027,A(.048),.015,.018,.019),v(S,u,.338,-.029,A(.048),.008,.009,.016).rotation.x=x*.54;for(let D of[-1,1]){let B=vr(m,D*.398,-.025,A(.146)),$=vr(B,0,-.374),Q=vr($,0,-.346),ne=D<0;l(B,[[0,.189,.018,.017],[0,.111,ne?.137:.098,.078],[0,-.028,ne?.161:.121,ne?.11:.089],[.017,-.142,ne?.141:.094,.082],[.021,-.231,ne?.11:.077,.057],[.009,-.307,.061,.049],[0,-.369,.049,.044],[0,-.409,.012,.015]],a,14,ne?.084:.061),l($,[[0,.047,.009,.01],[-.007,.01,.047,.046],[0,-.039,.041,.036],[.011,-.119,.031,.031],[.001,-.227,.027,.027],[-.012,-.288,.039,.039],[-.004,-.339,.038,.041],[.009,-.361,.018,.024]],a,12,.031);for(let re of[-1,1])l(Q,[[0,.034,.023,.016,re*.016],[.003,.009,.046,.022,re*.019],[.014,-.023,.056,.025,re*.023],[.023,-.044,.07,.026,re*.028],[.024,-.053,.064,.025,re*.029],[.024,-.055,.001,.001,re*.029]],s,12);T.push({upper:B,lower:$,foot:Q,s:x,front:D})}}let w=vr(_,.255,-.043);return{root:g,body:m,neck:M,head:S,tail:f,ears:y,eyes:E,legs:T,jaw:_,mouth:w}}var{sin:Or,cos:Kc,PI:Rs}=Math;function Sg(r){let{root:e,body:t,neck:n,head:i,tail:a,ears:o,eyes:s,legs:c,jaw:l,mouth:u}=yg(r),h=0,d=0;function p(v,g,m,f,M,S,_,b,y){let T=Math.min(1,m/1.8),E=Ir.smoothstep(m,3,8);h=Ir.damp(h,f,16,v),d+=v*m*(5.65-2.6*E),t.position.y=.786+.005*Or(g*2.6)+T*(.011+.027*E)*Or(d*2)-M*.094-.44*y,t.rotation.x=y*Rs*.54,n.rotation.z=.97-.32*E-1.94*_-1.47*S+.23*b+.036*Or(g*3)+.049*T*Or(d),i.rotation.z=-1.17+.83*_-.27*S+.32*b;for(let w of s)w.scale.y=1-.93*Math.max(0,Kc(g*1.48-3))**380;i.rotation.y=.17*Or(g*1.43)*(1-T),l.rotation.z=-b*.29-.09*_*(.5+.5*Or(g*12)),a.rotation.z=.15*Or(g*5)+E*.42,o.forEach((w,x)=>w.rotation.z=.08*Or(g*4+x)+.21*bg(g+x));for(let{front:w,s:x,upper:A,lower:U,foot:N}of c){let G=d+(x<0?Rs-E*2.31:0)+(w<0?Rs+.26:0),O=Math.max(0,Kc(G))*T,L=(.31+.78*O+.68*M+h*.87+y*.76)*w;A.rotation.z=Or(G)*T*(.295+.31*E)*(1-h)+L*.52+.1*h,U.rotation.z=-L,N.rotation.z=-A.rotation.z+L-.36*O}}return{root:e,body:t,mouth:u,animate:p}}var bg=r=>Math.max(0,Or(r*2.83))**25,{sin:ur,cos:Lr,PI:dn,min:Vr,max:Gr,floor:Jt,abs:_l}=Math,{smoothstep:Vt}=Ir,Hn=(r,e=1)=>new xe(r).multiplyScalar(e),Rt=r=>[r,r,r],ba=r=>()=>((r=Math.imul(1664525,r)+1013904223|0)>>>0)/4294967296,wg=ba(49072),Ja=Float32Array.from({length:65536},wg);function on(r,e){let t=Jt(r),n=Jt(e),i=Vt(r-t,0,1),a=Vt(e-n,0,1),o=t&255,s=t+1&255,c=(n&255)*256,l=(n+1&255)*256;return(Ja[o+c]*(1-i)+Ja[s+c]*i)*(1-a)+(Ja[o+l]*(1-i)+Ja[s+l]*i)*a}var Eh=(r,e)=>r>-359&&r<359&&e>-314&&e<224&&(r<-51||r>57||e<-46||e>53),Yc=(r,e,t)=>Eh(e,t)&&!r.corridor(e,t);function Ll(r){let e=[],t=[];r((i,a,o,s,c=s,l=c)=>{e.push(...i,...a,...o),t.push(...s,...c,...l)});let n=new it;return n.setAttribute("position",new Le(e,3)),n.setAttribute("color",new Le(t,3)),n.computeVertexNormals(),n}function $c(r=!1){let e=ba(r?461:1951);return Ll(t=>{if(!r){let i=(a,o,s)=>[s*Lr(a*dn/4),o,s*ur(a*dn/4)];for(let a=0;a<8;a++){let o=i(a,-.05,.021),s=i(a,.9,.002),c=[2.7,.58,.43].map(l=>l*(.47+.42*e()));t(o,i(a+1,-.05,.021),s,c),t(s,i(a+1,-.05,.021),i(a+1,.9,.002),c)}}let n=r?25:101;for(let i=0;i<n;i++){let a=i/n,o=i*2.39996+e()*.42,s=r?.04+a*.77:.157+.843*a,c=(r?.64:.205)*(.64+e()*.51)*(1-a)**(r?.45:.73),l=r?.35+e()*.54:e()*.32-.4+a*.21,u=(g,m,f=0)=>[c*(g*Lr(o)-m*ur(o)),s+c*(g*l+f),c*(g*ur(o)+m*Lr(o))],h=.5+.44*a+e()*.24,d=Rt(h*.38),p=Rt(h*.86),v=Rt(h*1.38);for(let g of[-1,1]){t(u(0,0),u(.56,.26*g,-.1),u(1,0,.08),d,p,v);for(let m=0;m<(r?1:3);m++){let f=r?.23:.12+m*.22;t(u(f,0),u(f+.41,0,.13),u(f+.29,g*(.37-.24*f),e()*.39-.23),p,v,p)}}}})}function Tg(r){let e=new Uint8Array(294912),{position:t,color:n}=r.attributes,i=u=>[(t.getX(u)+.25)*192*2,(t.getY(u)+.05)*384/1.08];for(let u=0;u<t.count;u+=3){let[h,d]=i(u),[p,v]=i(u+1),[g,m]=i(u+2),f=(p-h)*(m-d)-(v-d)*(g-h);if(_l(f)<.01)continue;let M=189+66*t.getZ(u)*4+23*ur(u),S=Vr(191,Gr(h,p,g)),_=Vr(383,Gr(d,v,m));for(let b=Gr(0,Jt(Vr(d,v,m)));b<=_;b++)for(let y=Gr(0,Jt(Vr(h,p,g)));y<=S;y++){let T=((y-h)*(m-d)-(b-d)*(g-h))/f,E=((p-h)*(b-d)-(v-d)*(y-h))/f;if(T<0||E<0||T+E>1)continue;let w=4*(y+192*b);for(let x=0;x<3;x++)e[w+x]=Vr(255,M*((1-T-E)*n.array[u*3+x]+T*n.array[u*3+3+x]+E*n.array[u*3+6+x]));e[w+3]=255}}for(let u=0;u<e.length;u+=4)e[u+3]||e.fill(172,u,u+3);let a=new Jn(e,192,384);a.generateMipmaps=!0,a.minFilter=1008,a.magFilter=1006,a.needsUpdate=!0;let o=new it,s=[],c=[],l=[];for(let u=0;u<3;u++){let h=u*dn/3,d=u*4;for(let p of[0,1])for(let v of[0,1]){let g=(v-.5)*.5;s.push(Lr(h)*g,p*1.11-.08,ur(h)*g),c.push(v,p)}l.push(d,d+1,d+2,d+1,d+2,d+3)}return o.setAttribute("position",new Le(s,3)),o.setAttribute("uv",new Le(c,2)),o.setIndex(l),[o,new An({side:2,map:a,alphaTest:.31,alphaToCoverage:!0})]}function Eg(){let r=new Qn(1,1),e=r.attributes.position,t=[];for(let n=0;n<e.count;n++){let i=e.getX(n),a=e.getY(n),o=e.getZ(n),s=on(i*5+o*2,a*4-o),c=.86+.23*s;e.setXYZ(n,i*c+a*.14,Vr(.85+i*.09,a*c),o*c),t.push(...Rt(.51+.35*a+.32*s))}return r.setAttribute("color",new Le(t,3)),r.computeVertexNormals(),r}var xl={low:{tree:21,bush:38,stone:64,grass:13},medium:{tree:33,bush:55,stone:86,grass:19},high:{tree:45,bush:78,stone:115,grass:25}},Zc=new rt;function Lo(r,e,t,n,i,a,o,s,c,l){let u=Lr(a),h=ur(a);Zc.set(o*u,0,c*h,t,0,s,0,n,-o*h,0,c*u,i,0,0,0,1),r.setMatrixAt(e,Zc),r.setColorAt(e,l)}function Ag(r,e){let t=new Float32Array(1555200);for(let n of e.values())for(let[i,,a,,o,s]of n){let c=1.8+o*.49,l=(360+i)*2,u=(315+a)*2;for(let h=Gr(0,Jt(u-c));h<=Vr(1079,u+c);h++)for(let d=Gr(0,Jt(l-c));d<=Vr(1439,l+c);d++){let p=Gr(0,1-((d-l)**2+(h-u)**2)/(c*c));t[h*1440+d]+=p*p*Vr(.57,.17+s*.042)}}for(let n of r.children){let{position:i,color:a}=n.geometry.attributes;for(let o=0;o<i.count;o++){let s=Jt((360+i.getX(o))*2),c=Jt((315+i.getZ(o))*2);if(s<0||s>=1440||c<0||c>=1080)continue;let l=Vr(.72,t[c*1440+s]);l>0&&a.setXYZ(o,a.getX(o)*(1-l),a.getY(o)*(1-.9*l),a.getZ(o)*(1-.58*l))}a.needsUpdate=!0}}function Cg(r,e){let t=ba(61715),n=new Map,i=new Map,a=0;function o(c,l,u,h,d,p,v,g){let m=Jt(l/36)+Jt(h/36)*32;i.has(m)||i.set(m,{bush:[],stone:[]}),i.get(m)[c].push([l,u,h,t()*2*dn,d,p,v,g])}function s(c){let l=Jt(c[0]/16)+Jt(c[2]/16)*64;n.has(l)||n.set(l,[]),n.get(l).push(c),a++}for(let c=-359;c<359;c+=2.65)for(let l=-314;l<224;l+=2.65){let u=c+.38+t()*1.89,h=l+.38+t()*1.89,d=r.ground(u,h);if(!Number.isFinite(d)||d<.24||d>38||!Yc(r,u,h))continue;let p=r.slope(u,h,.8).length();if(p>1.15)continue;let v=.7*on(u/25,h/29)+.3*on(h/9,u/8),g=Vt(d+v*5,26,40),m=Gr(Vt(u,110,193)*(1-Vt(d,6,17)),1-Vt(Math.hypot(u+217,(h-48)*.67),25,52),1-Vt(Math.hypot((u+215)*1.2,(h+187)*.75),18,30),1-Vt(Math.hypot(u-149,(h-70)*.65),28,53),1-Vt(Math.hypot(u-75,(h-151)*.61),19,40),1-Vt(Math.hypot(u-82,h+46),26,40)),f=.37+.63*Vt(d,1,8),M=Vt(v,.26,.76)*f*(1-m)*(1-g)*(1-Vt(p,.46,1.15));if(d>.74&&t()<M){let S=on(u/37,h/47)>.64,_=(4+t()*6.7)*(.72+v*.58)*(1-.52*g),b=_*(.76+.37*t())*(S?.87:1),y=Hn(S?5073985:2181183).lerp(Hn(S?9215828:5602389),t()*.82);s([u,d,h,t()*dn*2,b,_,b,y]),r.addObstacle(u,h,b*.02)}if(t()<.12+v*.28+g*.11){let S=.34+t()*.76;o("bush",u,d-.08,h,S*1.54,S,S*1.23,Hn(4413995).lerp(Hn(8885064),t()))}}for(let c=0;c<24500;c++){let l=t()*720-360,u=t()*540-315,h=r.ground(l,u);if(!Number.isFinite(h)||h<-.3||h>55)continue;let d=Gr(Vt(h,24,41),1-Vt(h,.2,.85));if(t()>(.046+.54*d)*(.18+on(l/13,u/9)))continue;let p=.23+t()**2*.74,v=t();for(let g=0;g<4;g++){let m=l+(t()-.5)*2.6,f=u+(t()-.5)*2.6,M=r.ground(m,f);if(!Number.isFinite(M)||M<-.33||!Yc(r,m,f))continue;let S=g?p*(.12+.54*t()):p;r.slope(m,f,Math.max(.3,S)).length()>1.13||(o("stone",m,M-.19*S,f,S,S*.85,S*(.73+t()*.49),Hn(7499365,.77+t()*.48).lerp(Hn(10065811),v*.72)),S>.24&&r.addRock(m,f,S))}}if(e){for(let[c,l,u,h,d,p,v,g]of e.camp.pines)s([c,l,u,g,h,d,p,v,!0]);for(let[c,l,u,h,d,p,v]of e.camp.shrubs)o("bush",c,l,u,h,d,p,v);Ag(e.tiles,n)}return{stands:n,tiles:i,treeCount:a}}function Rg(r,e,t){let{stands:n,tiles:i,treeCount:a}=Cg(e,t),o=$c(),s=$c(!0),c=Eg(),l=new Ni({side:2,vertexColors:!0});l.onBeforeCompile=f=>{f.vertexShader=f.vertexShader.replace("#include <color_vertex>",`
      #include <color_vertex>
      if(color.r>color.g*1.8)vColor=vec3(.127,.081,.047)*(.6+color.g);
    `)};let u=[];for(let f of i.values())for(let M of["bush","stone"]){let S=f[M];if(!S.length)continue;let _=new yr(M==="bush"?s:c,l,S.length);S.forEach((b,y)=>Lo(_,y,...b)),_.computeBoundingSphere(),_.receiveShadow=!0,r.add(_),u.push({mesh:_,type:M})}let h=new yr(...Tg(o),a),d=[];h.frustumCulled=!1,r.add(h);let p=Gr(0,...Array.from(n.values(),f=>f.length));function v(f){if(!d[f]){let S=new yr(o,l,p);S.castShadow=S.receiveShadow=!0,r.add(S),d.push(S)}let M=d[f];return M.count=0,M.visible=!0,M}let g=new F(1e6,0,0),m;return(f,M)=>{if(m===M&&g.distanceToSquared(f)<4)return;g.copy(f),m=M;for(let{mesh:_,type:b}of u){let y=_.boundingSphere.center.distanceTo(f)-_.boundingSphere.radius;_.visible=y<M[b],_.castShadow=y<36}h.count=0;let S=0;for(let _ of n.values()){let b;for(let y of _){let T=(f.x-y[0])**2+(f.z-y[2])**2+(f.y-y[1]-y[5]*.5)**2<M.tree**2?b??=v(S++):h;Lo(T,T.count++,...y)}b&&(b.computeBoundingSphere(),b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=!0)}for(let _=S;_<d.length;_++)d[_].visible=!1;h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}}function Jc(r=!1){let e=ba(1560);return Ll(t=>{for(let n=0;n<(r?15:9);n++){let i=n*2.4,a=e()*.43,o=.19+a*.87,s=(v,g,m)=>[Lr(i)*v-m*ur(i),g,ur(i)*v+m*Lr(i)],c=.38+e()*.62,l=s(a,-.14,.04),u=s(a,-.14,-.04),h=s(a+o,c,0);if(!r){t(l,u,h,Rt(.44),Rt(.54),Rt(1.32));continue}let d=s(a+o*.24,c*.63,.029),p=s(a+o*.24,c*.63,-.029);t(l,u,p,Rt(.4),Rt(.49),Rt(.93)),t(l,p,d,Rt(.4),Rt(.93),Rt(1.06)),t(d,p,h,Rt(1.06),Rt(.93),Rt(1.53))}})}function Ug(){return Ll(r=>{let e=[.14,.23,.036],t=[1,.48,.017];r([-.012,0,0],[.012,0,0],[.075,1,0],e),r([0,0,-.012],[0,0,.012],[.075,1,0],e);for(let i=0;i<6;i++){let a=i*2.4,o=.14+.104*i;r([.075*o,o,0],[.23*Lr(a),o+.19,.23*ur(a)],[.1*Lr(a)-.07*ur(a),o+.03,.1*ur(a)+.07*Lr(a)],e,[.36,.46,.07],e)}let n=(i,a,o)=>[.075+a*Lr(i),1+o+.036*ur(i),a*ur(i)];for(let i=0;i<8;i++){let a=i*dn/4,o=n(a,.163,.083);for(let s of[-1,1])r([.075,1,0],n(a+s*.44,.115,.05),o,Rt(.34),Rt(1),Rt(1.3));r([.075,1.03,0],n(a,.056,.021),n(a+dn/4,.056,.021),t)}})}function Dg(r,e){let t={value:0},n=8,i=17*n**2,a=new Map,o=[],s=Jc(),c=Jc(!0),l=Ug(),u=[7826398,14919380,15908147,16446934,5209554],h=new Ni({side:2,vertexColors:!0});h.onBeforeCompile=M=>{M.uniforms.grassRange=t,M.vertexShader=`uniform float grassRange;
`+M.vertexShader.replace("#include <color_vertex>",`
        #include <color_vertex>
        if (color.r != color.b) vColor = color;
      `).replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float dist = distance(cameraPosition, instanceMatrix[3].xyz);
        transformed *= 1. - smoothstep(.65 * grassRange, grassRange, dist);
      `)},ol(h);function d(M,S){let _=new yr(M,h,S);return _.layers.set(1),_.receiveShadow=!0,r.add(_),_}let p=new xe,v=Hn(10266961);function g(M,S){let _=o.pop()||[d(s,i),d(l,i/3)],[b,y]=_,T=ba(M*2135587861^S*370672441^3217);b.count=y.count=0;for(let E=0;E<i;E++){let w=(M+T())*n,x=(S+T())*n;if(!Eh(w,x))continue;let A=e.onTrail(w,x);if(A&&e.inTrail(w,x,.01-T()*.21))continue;let U=e.ground(w,x);if(!(U>.08&&U<38)||e.floor(w,x)>U+.04||_l(e.ground(w+.15,x)-U)+_l(e.ground(w,x+.15)-U)>.17)continue;let N=on(w/3,x/4),G=Vt(U,20,38);if(T()>(.58+N*.83)*(1-G))continue;let O=(.14+T()*.28)*(.74+N*.63)*(A?.47:1);if(p.setHex(4283700).lerp(v,.2*T()+.75*on(w/6,x/9)).multiplyScalar(.77+T()*.47),Lo(b,b.count++,w,U-.009,x,dn*2*T(),.33,O,.33,p),A)continue;let L=Vt(N+.35*on(w/1.3,x/1.5),.54,1);if(y.count>=y.instanceMatrix.count||T()>.032+L*(w>135?.42:.21))continue;let k=Jt((.79*on(x/7,w/6)+.21*T())*u.length);p.setHex(u[k]).multiplyScalar(.78+T()*.45);let z=.23+T()*.23;Lo(y,y.count++,w,U-.025,x,dn*2*T(),.32,z,.32,p)}for(let E of _)E.visible=E.count>0,E.visible&&(E.computeBoundingSphere(),E.instanceMatrix.needsUpdate=E.instanceColor.needsUpdate=!0);return _}let m=1/0,f=1/0;return(M,S)=>{if(S.grass===t.value&&(M.x-m)**2+(M.z-f)**2<1)return;m=M.x,f=M.z,t.value=S.grass;let _=S.grass+n*.71+1,b=(y,T)=>((y+.5)*n-M.x)**2+((T+.5)*n-M.z)**2<_*_;for(let[y,T]of a)if(!b(T.i,T.j)){for(let E of T.tile)E.visible=!1;a.delete(y),o.push(T.tile)}for(let y=Jt((M.x-_)/n);y*n<M.x+_;y++)for(let T=Jt((M.z-_)/n);T*n<M.z+_;T++){let E=y+T*128;b(y,T)&&!a.has(E)&&a.set(E,{i:y,j:T,tile:g(y,T)});let w=a.get(E);w&&(w.tile[0].geometry=S!==xl.low&&((y+.5)*n-M.x)**2+((T+.5)*n-M.z)**2<90?c:s)}}}function Pg(r,e,t){let n=new Dr;n.name="\u9AD8\u5C71\u690D\u88AB\u4E0E\u51B0\u789B\u77F3",r.add(n);let i=Rg(n,e,t),a=Dg(n,e);return(o,s)=>{let c=xl[s]||xl.medium;i(o,c),a(o,c)}}function Ah({path:r},e){for(let t=0;t<r.length;t++){let n=r[t],i=r[Math.min(r.length-1,t+1)].clone().sub(r[Math.max(0,t-1)]).normalize();e(t,n.x,n.z,i.z,-i.x)}}function Lg(r,e,t,n){let i=e.a.length,a=r.slice(),o=new Float32Array(r.length);for(let s of Oo){let c=s.path.map(h=>n(h.x,h.z)),l=s.width,u=c.map((h,d)=>{let p=0,v=0;for(let g=-17;g<=17;g++){let m=18-Math.abs(g);p+=m*c[Math.min(c.length-1,Math.max(d+g,0))],v+=m}return p/v});Ah(s,(h,d,p)=>{let v=l+4.6;for(let g=t.cell(p-v);t.a[g]<=p+v;g++)for(let m=e.cell(d-v);e.a[m]<=d+v;m++){let f=g*i+m,M=Math.hypot(e.a[m]-d,t.a[g]-p),S=(1-Ir.smoothstep(M,l*.82,v))*Math.min(1,h/13,(c.length-1-h)/13);S<=o[f]||a[f]<.06||(o[f]=S,r[f]=a[f]+(u[h]-a[f])*S)}})}}function Ig(r,e){let t=mh(),n=new xe;for(let i of Oo){let a=i.width>2,o=[],s=[],c=[],l=[];Ah(i,(d,p,v,g,m)=>{for(let f=0;f<13;f++){let M=.032*Math.sin(d*3+f*5)+.023*Math.cos(d*.74),S=i.width*((f-6)/6+M)*1.08;l.push((f-6)/6,d*.55);let _=p+g*S,b=v+m*S;o.push(_,e.ground(_,b)+.037,b);let y=f===0||f===12,T=a?10065033:11705209;n.setHex(y?8484439:T).multiplyScalar(.89+M*2+.11*Math.sin(d*16+f*7)),s.push(...n);let E=d*13+f;d&&f&&c.push(E-14,E-13,E,E,E-1,E-14)}});let u=new it;u.setAttribute("position",new Le(o,3)),u.setAttribute("uv",new Le(l,2)),u.setAttribute("color",new Le(s,3)),u.setIndex(c),u.computeVertexNormals();let h=new ct(u,t);h.name=a?"\u53CC\u6865\u6C9F\u89C2\u5149\u8DEF":"\u5C71\u8C37\u6B65\u9053",h.receiveShadow=!0,r.add(h)}}function Ng(r,e){let t=new Map,n=[],i=new WeakMap,a=new yr(new Xr(2,2).rotateX(-Math.PI/2),new ir({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetUnits:-2,vertexShader:`varying vec2 pos; varying float amount;
       void main(){
         amount=instanceColor.r;
         pos=uv*2.-1.;
         gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }`,fragmentShader:`varying vec2 pos; varying float amount;
       void main(){
         float a=max(0.,1.-dot(pos,pos));
         gl_FragColor=vec4(.034,.074,.072,amount*a*a);
         #include <colorspace_fragment>
       }`}),256);a.name="\u63A5\u89E6\u9634\u5F71",a.frustumCulled=!1,a.renderOrder=2,a.layers.set(1),r.add(a);let o=new Dt,s=new F(0,1,0),c=new F,l=new xe;function u(v,g){if(v.passenger||!v.active||a.count>=a.instanceMatrix.count)return;let{x:m,z:f,y:M}=v.p;if((m-g.x)**2+(f-g.z)**2>32**2)return;let S=e.floor(m,f),_=M-S;if(_>1.65||S<-.04)return;let b=v.vehicle&&v.kind!=="bike"?1.13:v.human?.39:v.player?.48:v.animal?.39:v.r*1.18,y=v.player?.94:v.animal?.73:v.vehicle?1.95:b,T=e.slope(m,f,Math.min(.58,b));c.set(-T.x,1,-T.z).normalize(),o.position.set(m,S+.047,f),o.quaternion.setFromUnitVectors(s,c),o.rotateY(v.yaw||0),o.scale.set(b,1,y),o.updateMatrix();let E=a.count++;a.setMatrixAt(E,o.matrix),a.setColorAt(E,l.setScalar((v.player?.52:.38)*Math.min(1,1-_*.61)))}function h(v){if(!i.has(v)){let g=[];v.traverse(m=>{m.isMesh&&g.push(m)}),i.set(v,g)}return i.get(v)}function d(v){if(v?.visible)for(let g of h(v)){if(!g.visible)continue;let m=g.geometry,f=t.get(m);f||(f={nodes:[]},t.set(m,f)),f.nodes.push(g)}}function p(v){let{nodes:g}=v;if(g.length<3){v.mesh&&(v.mesh.visible=!1),g.length=0;return}if(!v.mesh||g.length>v.mesh.instanceMatrix.count){v.mesh&&(v.mesh.removeFromParent(),v.mesh.dispose());let f=v.mesh=new yr(g[0].geometry,g[0].material,Ir.ceilPowerOfTwo(Math.max(8,g.length)));f.castShadow=f.receiveShadow=!0,f.instanceMatrix.setUsage(35048),r.add(f)}let m=v.mesh;m.visible=!0,m.count=g.length;for(let f=0;f<g.length;f++){let M=g[f];m.setMatrixAt(f,M.matrixWorld),M.visible=!1,n.push(M)}m.instanceMatrix.needsUpdate=!0,m.computeBoundingSphere(),g.length=0}return(v,g,m)=>{a.count=0;for(let f of v){let M=f.node||f.model?.root;(f.player||M?.visible)&&u(f,g),!(!M?.visible||f.player)&&(M.updateMatrixWorld(),d(M))}a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.visible=!!a.count;try{for(let f of t.values())p(f);m()}finally{for(let f of n)f.visible=!0;n.length=0}}}var{sin:er,cos:$n,PI:Sn,min:Us,max:Fn}=Math;function zg(r){let e=new it,t=[],n=new wt(new Float32Array(405),3);for(let a=1;a<15;a++)for(let o=0;o<9;o++){let s=a*9+o,c=a*9+(o+1)%9;t.push(s-9,c-9,c,c,s,s-9)}e.setAttribute("position",n),e.setIndex(t);let i=new ct(e,new Qt({color:14703734,roughness:.36,side:2}));return i.frustumCulled=!1,r.add(i),(a,o,s)=>{if(i.visible=!!o,!o)return;let c=o.p.clone();c.y+=o.down?.33:o.h*.48;let l=c.clone().sub(a),u=l.length(),h=je(-l.z,0,l.x).normalize(),d=l.clone().cross(h).normalize();for(let p=0;p<15;p++){let v=p/14,g=a.clone().lerp(c,v).addScaledVector(h,er(Sn*v)*.042*er(14*s+7*v));g.y-=Math.max(.024,.29-u*.067)*er(Sn*v);for(let m=0;m<9;m++){let f=m*2*Sn/9,M=.041+.017*$n(v*Sn*2);n.setXYZ(p*9+m,...g.clone().addScaledVector(h,M*$n(f)).addScaledVector(d,.62*M*er(f)))}}n.needsUpdate=!0,e.computeVertexNormals()}}function Qc(r,e){let t=new yr(new Qn(.05),new An({color:e,transparent:!0,opacity:.77}),120);t.frustumCulled=!1,r.add(t);let n=[],i=new Dt;return{burst(a,o){for(let s=0;s<15;s++){let c=je(er(s*6.7),1+Math.random(),$n(s*6.7)).multiplyScalar((.5+Math.random()*1.5)*o);n.push({v:c,p:a.clone(),life:.29+.27*Math.random()})}n.length>120&&n.splice(0,n.length-120)},tick(a){let o=0;for(let s=n.length-1;s>=0;s--){let c=n[s];if((c.life-=a)<=0){n.splice(s,1);continue}c.p.addScaledVector(c.v,a),c.v.y-=10*a,i.position.copy(c.p),i.scale.setScalar(2.3*c.life),i.updateMatrix(),t.setMatrixAt(o++,i.matrix)}t.count=o,t.instanceMatrix.needsUpdate=!0}}}function Og(r,e){let{scene:t,camera:n}=e,{player:i,land:a,sim:o}=r,s=sg(r),c=Pg(t,a,e);Ig(t,a);let l=Ng(t,a),u=t.children.filter(L=>L.userData.nearbySign),h=Sg(t),d=je(),p=zg(t),v=Qc(t,15451530),g=Qc(t,11726591),m=je(),f=Ot(t),M=At(f,"gateArrow",({box:L})=>{for(let k of[-1,1])L(1657661,k*.42,.22,0,1.14,.37,.09,0,0,k*.5),L(16765496,k*.42,.26,0,1.08,.247,.12,0,0,k*.5)});M.castShadow=!1;let S=[Uo(f,0,0,0),Uo(f,0,0,0)],_=0,b=3.8,y=3.8,T=0,E=0,w=-1,x=0,A=0;function U(L,k){let z=L.node||L.model?.root;if(!z)return;let D=st(L.p,i.pos);if(z.visible=L.active&&!L.passenger&&(r.started||D>9)&&D<(L.vehicle?84:L.kind==="boulder"?104:48),!!z.visible&&!(D>26&&L.skip>_))if(L.skip=_+(D>26?.14:0),L.prop){let B=L.crushed?.38:1;z.scale.y=xt(z.scale.y,B,11,k),z.position.copy(L.p),z.position.y+=L.h*.5*B,z.rotation.set(L.rotation.x,L.rotation.y,L.rotation.z)}else L.vehicle?ng(L):L.human?Hc(L,_,k,a):L.animal&&Wc(L,_)}function N(L){let k=L.model.root;if(!k.visible)return;let z=L.pilot?[L.pilot]:L.passengers;for(let[D,B]of z.entries()){let $=L.kind==="bike",Q=B.model.root,ne=L.auto&&D===0;B.animal?Wc(B,_):Hc(B,_,.04,a),Q.visible=B.active;let re=je($?0:ne?-.31:D%2?.31:-.31,$?.58:B.animal?.83:.39,$?.13:ne?-.33:.63);Q.position.copy(re.applyQuaternion(k.quaternion)).add(k.position),Q.quaternion.copy(k.quaternion),B.animal&&Q.scale.setScalar(L.pilot?.82:.68)}}function G(L){let k=i.body,z=i.vehicle,D=i.pos,B=!r.started,$=z?6.7:i.zoom,Q=B?n.aspect<1?77:59:r.settings.fov;if(n.fov!==Q&&(n.fov=Q,n.updateProjectionMatrix()),z&&i.first){let he=z.kind==="bike";h.root.visible=!1,n.position.set(he?0:-.248,he?1.71:1.62,he?-.26:-.57),n.position.applyQuaternion(z.model.root.quaternion).add(z.model.root.position),n.position.y=Fn(n.position.y,a.floor(n.position.x,n.position.z)+.3),n.rotation.set(i.pitch+z.pitch*.66,i.yaw,r.settings.shake?z.bank*.27:0),i.camReset&&(e.water.refreshNow=!0),i.camReset=!1;return}let ne=D.clone();ne.y+=z?1.43:.99-.31*i.roll,!z&&!i.first&&(ne.y+=Us(.72,Fn(0,er(i.pitch)*$*.58))),(i.camReset||B)&&(m.copy(ne),b=y=$,i.camReset=!1,T=z?.13:0,E=0,B||(e.water.refreshNow=!0)),m.lerp(ne,1-Math.exp(-L*14)),b=xt(b,$,6,L),T=xt(T,z?.13:0,7,L);let re=r.settings?.shake===!1?0:i.shake*.27,fe=i.yaw+re*er(_*74),q=i.pitch-T+re*$n(_*53);if(!i.first&&!B){let he=0,ge=er(fe),ve=$n(fe),We=b*$n(q);for(let ze=1;ze<=15;ze++){let ke=We*ze/15,Ke=a.floor(m.x+ge*ke,m.z+ve*ke)-m.y+.26;he=Fn(he,q+Math.atan2(Ke,ke))}let I=Us(q+1.28,he);E=Fn(I,xt(E,I,7,L))}else E=0;n.rotation.set(Fn(-1.28,q-E),fe,0);let Y=n.getWorldDirection(je()).negate(),oe=b;for(let he=.54;he<b;he+=.16){let ge=m.x+he*Y.x,ve=m.z+he*Y.z,We=m.y+he*Y.y;if(We<a.floor(ge,ve)+.18||a.near(ge,ve).some(I=>I.tree&&We<I.y+5&&(I.x-ge)**2+(I.z-ve)**2<(I.r+.16)**2)){oe=he-.18;break}}if(y=Us(oe,xt(y,oe,6.8,L)),h.root.visible=!!z||!i.first&&y>1.11,h.root.visible?n.position.copy(m).addScaledVector(Y,Math.max(z?2.15:.5,y)):n.position.copy(ne).addScaledVector(jt(k.yaw),.56).y+=.37,B){let he=n.aspect<1;n.position.set(D.x-(he?.24:1.03),D.y+(he?1.18:1.34),D.z+(he?4.46:3.36)),n.rotation.set(he?-.19:-.053,he?-.025:.01,0)}n.position.y=Fn(n.position.y,a.floor(n.position.x,n.position.z)+.21)}function O(L){r.panel&&r.started&&(L=0),_+=L;let k=i.pos,z=i.body,D=i.vehicle;for(let re of u)re.visible=!r.race.current&&st(re.position,k)<64;for(let re of e.flock)re.root.visible=!r.race.current&&st(re.root.position,k)<51,re.root.visible&&re.animate(_,(fe,q,Y)=>a.clear(fe,q,.5)&&a.floor(fe,q)>-.28&&Math.abs(Y-a.floor(fe,q))<.33);for(let re of o.list)U(re,L);for(let re of r.traffic.cars)N(re);let B=r.race.current;if(f.visible=!!r.race.target(i.active),f.visible){let re=r.race.target(i.active),fe=B.mode===0?4.78:3.45,q=Gt(B.path[i.active.gate-1],re);f.position.copy(re),f.rotation.y=q,M.rotation.y=i.yaw-q,M.position.y=3.2+.09*er(_*3.2),M.visible=st(i.pos,re)>4.5,S.forEach((Y,oe)=>{let he=(oe?1:-1)*fe;Y.position.set(he,a.floor(re.x+he*$n(q),re.z-he*er(q))-re.y,0)})}for(let re of o.effects){let fe=st(k,re.p);fe>28||(re.kind==="water"?g.burst(re.p,1.3):re.kind!=="lick"&&v.burst(re.p,re.strength),fe<2.6&&re.kind==="hit"&&(i.shake=.09),w<_-.08&&re.kind!=="dust"&&(r.audio.play(re.kind==="thud"?"hit":re.kind,fe),w=_))}o.effects.length=0,g.tick(L),v.tick(L);let $=D?0:i.speed,Q=i.charging?.4+.38*i.power:er(Sn*i.ram/.46);h.animate(L,_,$,+(!D&&!z.ground),D?.69:Fn(0,i.jumping/.105,i.landTime/.185),Q,i.graze*(.91+.09*er(_*3)),er(i.call/.94*Sn),D?0:i.roll);let ne=h.root;if(ne.scale.setScalar(D?.73:1),D){let re=D.model.root,fe=D.kind==="bike"?je(0,.81,.05):je(-.247,.715,-.38);ne.position.copy(fe.applyQuaternion(re.quaternion)).add(re.position),ne.quaternion.copy(re.quaternion),ne.rotateY(Sn/2)}else{ne.position.copy(k),ne.rotation.set(0,r.started?z.yaw+Sn/2:-1.04,0,"YXZ");let re=r.started&&z.ground&&i.roll<.1,fe=re?a.slope(k.x,k.z,.47):null,q=re?bt(Math.atan(fe.dot(jt(z.yaw))),-.64,.64):0,Y=re?bt(Math.atan(fe.dot(zi(z.yaw))),-.36,.36):0;if(x=i.camReset?q:xt(x,q,14,L),A=i.camReset?Y:xt(A,Y,12,L),ne.rotation.z=x*.87,ne.rotation.x=-A*.75,ne.position.y+=Math.abs(x)*.055,!z.ground||i.roll>.01||Math.abs(i.flip)+Math.abs(i.twist)>.01){let oe=h.body.position.clone();ne.rotation.y+=i.twist,ne.rotateZ(-i.flip),ne.position.add(oe.clone().sub(oe.applyQuaternion(ne.quaternion))),h.body.rotation.x+=i.roll*1.2*er(z.rotation.x+z.rotation.z+_*3)}}G(L),a.viewer.copy(k),c(n.position,e.quality),h.mouth.getWorldPosition(d),p(d,i.held,_),r.audio.tick(r),l(o.list,k,()=>e.render(_*1e3))}return{draw:O,goat:h,road:s}}var Fg={play:"M6.5 3.8 20 12 6.5 20.2z",map:"m2 5 6.7-2.8L15.3 5 22 2.2V19l-6.7 2.8L8.7 19 2 21.8zM8.7 2.2V19m6.6-14v16.8",flag:"M5 21V4c5-5 9 4 15-1v10c-6 5-10-4-15 1",cup:"M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 3v5M7 21h10",settings:"m10 2-.6 2.5-2.3 1.3-2.5-.7-2 3.5 1.8 1.8v3.2l-1.8 1.8 2 3.5 2.5-.7 2.3 1.3L10 22h4l.6-2.5 2.3-1.3 2.5.7 2-3.5-1.8-1.8v-3.2l1.8-1.8-2-3.5-2.5.7-2.3-1.3L14 2zM8.6 12a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0",expand:"M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",shrink:"M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6",keyboard:"M2 5h20v14H2zM5 9h.5m3.5 0h.5m3.5 0h.5m3.5 0h1M5 12h.5m3.5 0h.5m3.5 0h.5m3.5 0h1M8 15h8",locate:"M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0",pin:"M20 10q0 4-8 12-8-8-8-12a8 8 0 1 1 16 0zM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",back:"M20 12H4m7-7-7 7 7 7",right:"M4 12h16m-7-7 7 7-7 7",controls:"M9 14H5L3 20a2.2 2.2 0 0 1-2-2.5l2-10A3 3 0 0 1 6 5h12a3 3 0 0 1 3 2.5l2 10a2.2 2.2 0 0 1-2 2.5l-2-6H9M6 10h4m-2-2v4m8-2h.3M18 8h.3",pause:"M8.5 5v14m7-14v14",view:"M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0",jump:"M12 18V3M5 10l7-7 7 7M5 21h14",more:"M5 11v1m7-1v1m7-1v1",turn:"M5 4v5h5M5 9a8 8 0 1 1 0 7",boot:"M5 3h6l-.3 8 4 3 5 1q2 .4 2 3v2H3V10h2zm-1 14h17M5 8h5",screen:"M4 4h16a2 2 0 0 1 2 2v10H2V6a2 2 0 0 1 2-2zM12 16v4M7 20h10M6 13l4-5 3 4 2-2 3 3",sound:"M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12",mouse:"M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4",layout:"M3 4h18v16H3zM3 10h18M10 10v10",check:"M5 12l5 5 9-10",reset:"M4 5v6h6M4 11a8 8 0 1 1 2 7",home:"M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",race:"M3 20l7-14 4 7 2-3 6 10zm7-14V2h6l-2 2 2 2z",timer:"M4 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 2v4M9 2h6M12 14l3-4M19 7l2-2"};function zt(r){return`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="${r==="play"?"currentColor":"none"}" stroke="currentColor" stroke-width="${r==="pause"||r==="more"?3.4:1.9}" stroke-linejoin="round" stroke-linecap="round"><path d="${Fg[r]}"/></svg>`}function Bg(r=document){for(let e of r.querySelectorAll("[data-icon]"))e.insertAdjacentHTML("afterbegin",zt(e.dataset.icon)),delete e.dataset.icon}var wa=[["KeyW","\u524D\u8FDB / \u6CB9\u95E8"],["KeyS","\u540E\u9000 / \u5239\u8F66"],["KeyA","\u5411\u5DE6"],["KeyD","\u5411\u53F3"],["ShiftLeft","\u5954\u8DD1 / \u52A0\u901F"],["Space","\u8DF3\u8DC3 / \u624B\u5239"],["KeyE","\u4EA4\u4E92 / \u4E0A\u4E0B\u8F66"],["KeyQ","\u53EC\u5524\u7F8A\u7FA4"],["Mouse0","\u51B2\u649E\uFF08\u5DE6\u952E\uFF09","KeyJ"],["Mouse2","\u8214\u53D6\uFF08\u53F3\u952E\uFF09","KeyK"],["KeyR","\u7FFB\u6EDA / \u8D77\u8EAB"],["KeyT","\u590D\u4F4D"],["KeyG","\u5403\u8349"],["KeyV","\u5207\u6362\u89C6\u89D2"],["KeyH","\u9690\u85CF\u754C\u9762"],["KeyM","\u6E38\u89C8\u5730\u56FE"],["Tab","\u6BD4\u8D5B\u4E0E\u6210\u5C31"]],cn=Object.fromEntries(wa.map(([r,,e])=>[r,e||r])),Il=r=>typeof r=="string"&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|Tab)$/.test(r),Ch=r=>r==="ShiftRight"?"ShiftLeft":r;function kg(r){let e={...cn};if(!r||typeof r!="object")return e;for(let t of Object.keys(e)){if(!Il(r[t]))return{...cn};e[t]=r[t]}return new Set(Object.values(e)).size===wa.length?e:{...cn}}function Vg(r,e,t){let n=Ch(t);if(!Il(n)||!Object.hasOwn(cn,e))return!1;let i=Object.keys(r).find(a=>r[a]===n&&a!==e);return i&&(r[i]=r[e]),r[e]=n,i||!0}function Gg(r,e){let t=Ch(e),n=r.settings?.bindings||cn;for(let[i]of wa)if(n[i]===t)return i;return t==="KeyF"&&n.KeyQ==="KeyQ"?"KeyQ":Il(t)?null:t}var Hg=r=>r==="ShiftLeft"?"Shift":r==="Space"?"\u7A7A\u683C":r==="Escape"?"Esc":r.replace(/^(Key|Digit)/,""),Ta=(r,e)=>Hg(r.settings?.bindings?.[e]||cn[e]||e),Rh=r=>["KeyW","KeyA","KeyS","KeyD"].map(e=>Ta(r,e)).join(" ");function Wg(r,e){if(r.touch){let t={KeyE:"\u4EA4\u4E92",KeyR:"\u7FFB\u6EDA",KeyT:"\u590D\u4F4D",KeyM:"\u5730\u56FE",KeyQ:"\u53EC\u5524",Space:"\u8DF3\u8DC3",Mouse0:"\u51B2\u649E",Mouse2:"\u8214\u53D6",Tab:"\u6BD4\u8D5B",ShiftLeft:"\u52A0\u901F",KeyS:"\u5411\u540E\u63A8\u6447\u6746"};if(t[e])return t[e]}return e==="Mouse0"?"\u5DE6\u952E":e==="Mouse2"?"\u53F3\u952E":Ta(r,e)}var vt=r=>document.getElementById(r),Ml="siguniang.park.settings.v1",Uh={quality:"medium",fov:59,master:85,ambient:100,effects:100,sensitivity:100,invert:!1,shake:!0,radar:!0,reticle:!0,hotkeys:!0,toggleRun:!1,recenter:!0,bindings:cn},Nl={low:["\u6D41\u7545","\u51CF\u5C11\u8FDC\u5904\u82B1\u8349\u3001\u9634\u5F71\u548C\u5012\u5F71\uFF0C\u4F18\u5148\u4FDD\u6301\u6D41\u7545\u3002"],medium:["\u5747\u8861","\u6309\u8FD0\u884C\u901F\u5EA6\u8C03\u8282\u573A\u666F\u5206\u8FA8\u7387\uFF0C\u754C\u9762\u4FDD\u6301\u6E05\u6670\u3002"],high:["\u7CBE\u7EC6","\u63D0\u9AD8\u753B\u9762\u6E05\u6670\u5EA6\uFF0C\u663E\u793A\u66F4\u8FDC\u5904\u7684\u82B1\u8349\u3002"]},Io={fov:["\u89C6\u91CE\u89D2\u5EA6",48,86,1,"\xB0"],master:["\u603B\u97F3\u91CF",0,100,1,"%"],ambient:["\u73AF\u5883\u97F3",0,100,1,"%"],effects:["\u52A8\u4F5C\u97F3\u6548",0,100,1,"%"],sensitivity:["\u89C6\u89D2\u7075\u654F\u5EA6",25,200,5,"%"]};function Zi(r){let[e,t,n,i]=Io[r];return`<div class="pref-row">
   <label for="pref-${r}">${e}</label>
   <input type="range" name="${r}" id="pref-${r}" min="${t}" max="${n}" step="${i}">
   <b aria-hidden="true"></b>
 </div>`}function Bn(r,e){return`<label class="pref-row">${e}<input type="checkbox" name="${r}" role="switch"></label>`}function Xg(){return`<div id="settingsForm">
  <nav class="pref-tabs" aria-label="\u8BBE\u7F6E\u5206\u7C7B">
    <button id="general" aria-pressed="true">${zt("settings")}<span class="wideLabel">\u901A\u7528\u8BBE\u7F6E</span><span class="smallLabel">\u753B\u9762\u4E0E\u58F0\u97F3</span></button>
    <button id="controlsTab" aria-pressed="false">${zt("mouse")}\u64CD\u4F5C\u4E0E\u754C\u9762</button>
    <button id="customize" aria-pressed="false">${zt("keyboard")}\u81EA\u5B9A\u4E49\u6309\u952E</button>
  </nav>
  <div class="pref-groups">
   <section>
    <h3>${zt("screen")}\u753B\u9762</h3>
    <div class="pref-quality" role="radiogroup" aria-label="\u753B\u9762\u8D28\u91CF" aria-describedby="qualityHint">
     ${Object.entries(Nl).map(([r,[e]])=>`<label><input type="radio" name="quality" value="${r}"><span>${e}</span></label>`).join("")}
    </div>
    <p id="qualityHint"></p>
    ${Zi("fov")}
   </section>
   <section>
    <h3>${zt("sound")}\u58F0\u97F3</h3>
    ${Zi("master")}${Zi("ambient")}${Zi("effects")}
   </section>
   <section>
    <h3>${zt("mouse")}\u64CD\u4F5C\u4E0E\u955C\u5934</h3>
    ${Zi("sensitivity")}${Bn("invert","\u53CD\u8F6C\u5782\u76F4\u89C6\u89D2")}${Bn("shake","\u78B0\u649E\u9707\u52A8")}${Bn("recenter","\u9A7E\u9A76\u65F6\u81EA\u52A8\u56DE\u6B63\u89C6\u89D2")}
   </section>
   <section>
    <h3>${zt("layout")}\u6E38\u620F\u754C\u9762</h3>
    ${Bn("radar","\u5C0F\u5730\u56FE")}${Bn("reticle","\u7784\u51C6\u70B9")}${Bn("hotkeys","\u5FEB\u6377\u952E\u63D0\u793A")}${Bn("toggleRun","\u6309\u4E00\u4E0B\u5207\u6362\u5954\u8DD1")}
   </section>
  </div>
  <section id="bindingPage" hidden>
    <p class="muted">\u9009\u4E2D\u8981\u6539\u7684\u64CD\u4F5C\uFF0C\u518D\u6309\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u7A7A\u683C\u3001Shift \u6216 Tab\u3002\u5DF2\u6709\u6309\u952E\u4F1A\u4E92\u6362\u3002\u6309 Esc \u53D6\u6D88\u3002</p>
    <div class="bindings">${wa.map(([r,e])=>`<button data-bind="${r}"><span>${e}</span><kbd></kbd></button>`).join("")}</div>
    <p class="muted">\u9F20\u6807\u5DE6\u53F3\u952E\u4ECD\u53EF\u51B2\u649E\u548C\u8214\u53D6\u3002\u65B9\u5411\u952E\u53EF\u8F6C\u52A8\u955C\u5934\u3002</p>
  </section>
  <div class="pref-footer">
   <span role="status" id="prefStatus"></span>
   <button id="prefReset">${zt("reset")}\u91CD\u7F6E\u672C\u9875</button>
   <button id="prefDone" class="primary">\u5B8C\u6210</button>
  </div>
 </div>`}function qg(){let r={...Uh,bindings:{...cn}};try{let e=JSON.parse(localStorage.getItem(Ml));if(!e)return r;for(let[t,n]of Object.entries(r)){let i=e[t];if(t==="bindings"){r.bindings=kg(i);continue}if(typeof n==typeof i&&!(t==="quality"&&!Object.hasOwn(Nl,i))){if(Io[t]){let[,a,o,s]=Io[t];if(i<a||i>o||(i-a)%s!==0)continue}r[t]=i}}}catch{}return r}function jg(r,e){let t=r.settings=qg(),n="start",i=null;function a(d){(!d||d==="quality")&&e.setQuality(t.quality),(!d||d==="fov")&&(e.camera.fov=t.fov,e.camera.updateProjectionMatrix()),(!d||["master","ambient","effects"].includes(d))&&r.audio?.setLevels(t.master/100,t.ambient/100,t.effects/100);for(let p of["radar","reticle","hotkeys"])vt(p).hidden=!t[p]}function o(){for(let d of vt("settingsForm").querySelectorAll("input")){let p=d.name,v=t[p];if(d.type==="radio")d.checked=d.value===v;else if(d.type==="checkbox")d.checked=v;else{let[,g,m,,f]=Io[p];d.value=v,d.nextElementSibling.textContent=v+f,d.setAttribute("aria-valuetext",v+f),d.style.setProperty("--filled",100*(v-g)/(m-g)+"%")}}for(let d of vt("bindingPage").querySelectorAll("[data-bind]")){let p=d===i;d.classList.toggle("isRecording",p),d.querySelector("kbd").textContent=p?"\u8BF7\u6309\u952E":Ta(r,d.dataset.bind)}vt("qualityHint").textContent=Nl[t.quality][1]}function s(d){a(d),o();try{localStorage.setItem(Ml,JSON.stringify(t)),vt("prefStatus").innerHTML=zt("check")+(d?"\u5DF2\u4FDD\u5B58\u5728\u672C\u673A":"\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E")}catch{vt("prefStatus").textContent="\u65E0\u6CD5\u5199\u5165\u672C\u673A\uFF0C\u4EC5\u672C\u6B21\u6E38\u620F\u6709\u6548"}}function c(){i=null,r.open(n),(n==="start"?vt("settingsBtn"):document.querySelector('[data-cmd="settings"]'))?.focus({preventScroll:!0})}function l(){vt("heading").textContent="\u6E38\u620F\u8BBE\u7F6E",vt("back").innerHTML=zt("back")+"\u8FD4\u56DE",vt("content").innerHTML=Xg(),i=null;let d=vt("settingsForm"),p=matchMedia("(max-width:700px),(max-height:540px)");function v(g){i=null;for(let m of["general","controlsTab","customize"])vt(m).setAttribute("aria-pressed",g===m);d.classList.toggle("controlsPage",g==="controlsTab"),d.querySelector(".pref-groups").hidden=g==="customize",vt("bindingPage").hidden=g!=="customize",document.querySelector("#modal .sheet").scrollTop=0,o()}for(let g of["general","controlsTab","customize"])vt(g).onclick=()=>v(g);vt("bindingPage").onclick=g=>{let m=g.target.closest("[data-bind]");m&&(i=i===m?null:m,o())},o(),u(),d.oninput=g=>{let{name:m,type:f,value:M,checked:S}=g.target;t[m]=f==="checkbox"?S:f==="range"?Number(M):M,s(m)},vt("prefReset").onclick=()=>{if(i=null,!vt("bindingPage").hidden)t.bindings={...cn};else for(let g of d.querySelectorAll("input"))(!p.matches||g.getClientRects().length)&&(t[g.name]=Uh[g.name]);s()},vt("prefDone").onclick=c,d.querySelector("input:checked").focus({preventScroll:!0}),document.querySelector("#modal .sheet").scrollTop=0}window.addEventListener("resize",()=>{let d=matchMedia("(max-width:700px),(max-height:540px)");r.panel==="settings"&&!d.matches&&vt("settingsForm")?.classList.contains("controlsPage")&&vt("general").click()});function u(){try{localStorage.getItem(Ml),vt("prefStatus").innerHTML=zt("check")+"\u66F4\u6539\u4F1A\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A"}catch{vt("prefStatus").textContent="\u672C\u6B21\u6E38\u620F\u6709\u6548"}}function h(d){if(!i)return!1;if(d.preventDefault(),d.repeat)return!0;if(d.code==="Escape")return i=null,o(),u(),!0;let p=i.dataset.bind,v=Vg(t.bindings,p,d.code);if(!v)return vt("prefStatus").textContent="\u8BE5\u952E\u4E0D\u80FD\u7ED1\u5B9A\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6309\u952E\u3002",!0;if(i=null,s("bindings"),typeof v=="string"){let g=wa.find(m=>m[0]===v)[1];vt("prefStatus").textContent+=" \xB7 \u5DF2\u4E0E\u300C"+g+"\u300D\u4E92\u6362"}return!0}return a(),{open(){n=r.panel||"pause",r.open("settings")},capture:h,show:l,back:c}}var xn=r=>document.getElementById(r),eh=r=>r.ctrlKey||r.metaKey||r.altKey;function Kg(r,e,{back:t,settings:n,updateLabels:i}){let a=r.player,o=new Map,s=new Map,c=null,l=null,u=!1,h=!1,d=0,p=0,v=xn("touch"),g=xn("stick"),m=v.querySelector(".secondaryTouch"),f=xn("touchMore"),M=()=>document.pointerLockElement===e;r.touch=matchMedia("(pointer:coarse)").matches;function S(){xn("hud").hidden=!!r.panel||h,v.hidden=!!r.panel||!r.touch||h,xn("restoreHud").hidden=!!r.panel||!h||!r.touch,document.body.classList.toggle("touching",r.touch)}function _(D){m.hidden=!D,f.setAttribute("aria-expanded",D)}function b(D,B){if(!B||o.has(D))return;if(B==="KeyH"){h=!h,_(!1),S();return}let $=Array.from(o.values()).includes(B);o.set(D,B),$||r.input(B,!0)}function y(D,B=!1){let $=o.get(D);$&&(o.delete(D),!Array.from(o.values()).includes($)&&(B&&$==="Mouse0"&&(a.charging=!1),r.input($,!1)))}function T(){r.stick=null,l=null,g.firstElementChild.style.transform="",g.classList.remove("running")}function E(){for(let D of o.keys())y(D,!0);for(let D of s.values())D.classList.remove("pressed");s.clear(),T(),c=null,_(!1)}function w(){if(r.panel||r.touch||document.pointerLockElement===e)return;let D=++p,B=()=>{D!==p||r.panel||r.touch||document.pointerLockElement||r.score.notify("\u62D6\u52A8\u753B\u9762\u6216\u4F7F\u7528\u65B9\u5411\u952E\u8F6C\u52A8\u89C6\u89D2",3)};try{if(!e.requestPointerLock){B();return}e.requestPointerLock()?.catch(B)}catch{B()}}function x(){E(),p++,r.panel?(u=!1,document.pointerLockElement&&document.exitPointerLock()):w(),S()}function A(D){r.touch!==D&&(r.touch=D,E(),r.touch&&document.pointerLockElement&&document.exitPointerLock(),S(),i())}function U(D){D.pointerType==="touch"||D.pointerType==="pen"?A(!0):D.pointerType==="mouse"&&A(!1)}window.addEventListener("pointerdown",U,!0),document.addEventListener("pointerlockchange",()=>{let D=u;if(u=M(),u&&(r.panel||r.touch)){document.exitPointerLock();return}D&&!u&&!r.panel&&!r.touch&&(d=performance.now(),r.open("pause"))});function N(){r.panel||r.open("pause")}window.addEventListener("blur",N),document.addEventListener("visibilitychange",()=>{document.hidden&&N()});function G(D){let B=Array.from(xn("modal").querySelectorAll('button,input,[tabindex="0"]')).filter(ne=>ne.getClientRects().length&&!ne.disabled&&(ne.type!=="radio"||ne.checked)),$=B[0],Q=B.at(-1);$&&(D.shiftKey&&D.target===$||!D.shiftKey&&D.target===Q||!xn("modal").contains(D.target))&&(D.preventDefault(),(D.shiftKey?Q:$).focus())}window.addEventListener("keydown",D=>{if(eh(D)||D.isComposing||r.panel==="settings"&&n.capture(D))return;let B=Gg(r,D.code);if(r.panel){if(D.code==="Tab"){r.panel!=="start"&&G(D);return}if(D.repeat)return;if(D.code==="Escape"){r.panel!=="start"&&performance.now()-d>120&&(D.preventDefault(),t());return}if(r.panel==="settings"||D.code==="Space"||D.code==="Enter")return;if(r.panel==="events"&&/^Digit[1-4]$/.test(D.code)){document.querySelector('[data-race="'+(Number(D.code.slice(-1))-1)+'"]')?.click();return}B==="KeyM"&&(r.panel==="map"?t():(r.panel==="start"||r.panel==="pause")&&r.open("map"));return}if(B&&((D.code==="Tab"||D.code==="Space"||D.code.startsWith("Arrow")||B==="Escape")&&D.preventDefault(),!D.repeat)){if(B==="Escape"){N();return}r.touch&&/^(Key|Arrow|Space|Tab)/.test(D.code)&&A(!1),b(D.code,B)}}),window.addEventListener("keyup",D=>y(D.code)),e.oncontextmenu=D=>D.preventDefault(),e.onwheel=D=>{if(r.panel||eh(D)||(D.preventDefault(),a.vehicle||a.first))return;let B=D.deltaY*(D.deltaMode===1?16:D.deltaMode===2?innerHeight:1);a.zoom=bt(a.zoom+bt(B,-360,360)*.0021,1.65,7.5)},document.addEventListener("mousemove",D=>{!r.panel&&M()&&!r.touch&&Math.abs(D.movementX)+Math.abs(D.movementY)<1024&&a.look(D.movementX,D.movementY)}),e.addEventListener("mousedown",D=>{r.panel||r.touch||!M()||![0,2].includes(D.button)||(D.preventDefault(),b("mouse"+D.button,"Mouse"+D.button))}),window.addEventListener("mouseup",D=>y("mouse"+D.button)),e.addEventListener("pointerdown",D=>{if(!(r.panel||M()||c)){if(D.preventDefault(),D.button===2){b("mouse2","Mouse2"),e.setPointerCapture(D.pointerId);return}c={id:D.pointerId,x:D.clientX,y:D.clientY,moved:0},e.setPointerCapture(D.pointerId)}}),e.addEventListener("pointermove",D=>{if(r.panel||M()||c?.id!==D.pointerId)return;let B=D.clientX-c.x,$=D.clientY-c.y;c.x=D.clientX,c.y=D.clientY,c.moved+=Math.abs(B)+Math.abs($);let Q=r.touch?bt(1230/innerWidth,1.5,2.9):1;a.look(B*Q,$*Q)});function O(D){if(!l||l.id!==D.pointerId)return;let B=(D.clientX-l.x)/l.radius,$=(l.y-D.clientY)/l.radius,Q=Math.hypot(B,$),ne=Q<.12?0:Math.min(1,(Q-.12)/.88)/Q;r.stick={x:ne*B,y:ne*$,speed:ne*Q},g.firstElementChild.style.transform="translate("+B*ne*l.radius+"px,"+-$*ne*l.radius+"px)",g.classList.toggle("running",r.stick.speed>.91)}g.addEventListener("pointerdown",D=>{if(l||r.panel)return;D.preventDefault();let B=g.getBoundingClientRect();l={x:B.left+B.width/2,y:B.top+B.height/2,id:D.pointerId,radius:B.width*.36},g.setPointerCapture(D.pointerId),O(D)}),g.addEventListener("pointermove",O);let L=new Set(["Mouse0","Space"]);v.addEventListener("click",D=>{let B=D.target.closest("[data-action]")?.dataset.action;!B||L.has(B)||r.panel||(b("tap",B),y("tap"))}),v.addEventListener("pointerdown",D=>{let B=D.target.closest("[data-action]");!B||r.panel||!L.has(B.dataset.action)||(B.setPointerCapture(D.pointerId),D.preventDefault(),B.classList.add("pressed"),s.set(D.pointerId,B),b("touch"+D.pointerId,B.dataset.action))});function k(D){D.pointerType==="mouse"&&D.button===2&&y("mouse2"),c?.id===D.pointerId&&(!r.touch&&c.moved<4&&D.type==="pointerup"&&w(),c=null),l?.id===D.pointerId&&T();let B=s.get(D.pointerId);B&&(B.classList.remove("pressed"),s.delete(D.pointerId),y("touch"+D.pointerId,D.type!=="pointerup"))}for(let D of["pointerup","pointercancel","lostpointercapture"])window.addEventListener(D,k);f.onclick=()=>_(m.hidden),xn("restoreHud").onclick=()=>{h=!1,S()};function z(){for(let D of document.querySelectorAll("[data-fullscreen]"))D.hidden=!document.fullscreenEnabled,D.title=document.fullscreenElement?"\u9000\u51FA\u5168\u5C4F":"\u5168\u5C4F",D.setAttribute("aria-label",D.title),D.innerHTML=zt(document.fullscreenElement?"shrink":"expand")+(D.id==="fullBtn"?"":D.title)}return document.addEventListener("click",async D=>{let B=D.target.closest("[data-fullscreen]");if(B)try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{B.title="\u6D4F\u89C8\u5668\u963B\u6B62\u4E86\u5168\u5C4F\uFF0C\u8BF7\u6309 F11"}}),document.addEventListener("fullscreenchange",z),z(),S(),{panel:x,fullscreenLabels:z,showHud(){h=!1,S()}}}var[Dh,th,Ph,rh]=cr,Lh=2,ha=r=>(r-Dh)*Lh,ua=r=>(r-Ph)*Lh,so="#142f31",kn="#ffdc4d",na="#fffbea",Yg=' "Microsoft YaHei",sans-serif';function lo(r,e,t,n){r.beginPath();for(let{x:i,z:a}of e)r.lineTo(ha(i),ua(a));r.strokeStyle=t,r.lineWidth=n,r.lineJoin=r.lineCap="round",r.stroke()}function xi(r,e,t,n,i=7){r.beginPath(),r.arc(e,t,i,0,7),r.fillStyle=n,r.fill(),r.strokeStyle=so,r.lineWidth=i*.26,r.stroke()}function $g(r){let e=document.createElement("canvas");e.width=ha(th),e.height=ua(rh);let t=e.getContext("2d"),n=t.createImageData(e.width/2,e.height/2),i=[[56,158,176],[112,163,108],[72,128,95],[103,137,106],[150,148,120],[137,151,150],[213,223,218],[250,252,250]],a=[-1,0,8,18,29,41,56,75],o=0;for(let s=Ph;s<rh;s++)for(let c=Dh;c<th;c++){let l=r.ground(c,s),u=r.ground(c+1.05,s+1.1)-l,h=0;for(;h<7&&l>=a[h+1];)h++;let d=i[h],p=i[Math.min(h+1,7)],v=h===0||h===7?0:(l-a[h])/(a[h+1]-a[h]),g=l<0?1.22+l*.21:1+bt(u*.39,-.46,.35)-(l>3&&l%5<.4?.12:0);for(let m=0;m<3;m++)n.data[o++]=g*(d[m]+v*(p[m]-d[m]));n.data[o++]=255}t.putImageData(n,0,0),t.drawImage(e,0,0,n.width,n.height,0,0,e.width,e.height);for(let s of Oo)lo(t,s.path,"#25433296",s.width*2+3),lo(t,s.path,"#fee1a6",s.width*2+1);return lo(t,[...tt,tt[0]],"#ffdb8c",6),e}var nh=[[0,18,-12],[4,23,5],[5,22,7],[6,20,7],[7,23,6],[8,24,7],[9,-24,4],[10,22,6],[11,-22,6],[12,-25,54],[13,23,6],[14,22,6],[15,22,6]],Zg=[[0,11,-34],[1,-31,49],[2,-22,-6],[3,23,22]];function Ji(r,e,t,n,i,a="left",o=na){r.textAlign=a,r.lineWidth=i*.18,r.strokeStyle="#102d30e6",r.fillStyle=o,r.font="bold "+i+"px"+Yg,r.strokeText(e,t,n),r.fillText(e,t,n)}var Jg=[["\u89C2\u666F",[4,12]],["\u53CC\u6865\u6C9F",[5,6,7]],["\u957F\u576A\u6C9F",[8,9,10,11]],["\u6D77\u5B50\u6C9F",[13,14,15]],["\u8425\u5730",[0,1,2,3]]],ih="\u70B9\u51FB\u5730\u540D\u5FEB\u901F\u5230\u8FBE\u3002\u9996\u6B21\u6E38\u89C8\u5EFA\u8BAE\u5148\u53BB\u732B\u9F3B\u6881\u770B\u56DB\u5CF0\u3002";function Qg(r){let e=$g(r.land),t=e.width,n=e.height,i=()=>({x:ha(r.player.pos.x),y:ua(r.player.pos.z)});function a(s,c){let l=s.getContext("2d"),{player:u,race:h}=r,d=h.current,p=!!c,v=c||i(),g=p?c.zoom:2.97,m=s.width/2-v.x*g,f=s.height/2-v.y*g,M=b=>m+ha(b)*g,S=b=>f+ua(b)*g;if(l.setTransform(1,0,0,1,0,0),l.fillStyle=so,l.fillRect(0,0,s.width,s.height),l.drawImage(e,m,f,t*g,n*g),d?.path.length){l.save(),l.translate(m,f),l.scale(g,g),lo(l,[u.pos,...d.path.slice(u.active.gate)],kn,(p?9:7)/g),l.restore();for(let b of d.path)xi(l,M(b.x),S(b.z),b===h.target(u.active)?kn:na,p?13:8)}if(!d&&p){let{active:b}=c;c.boxes=[];for(let[E,w,x]of El)Ji(l,"\u25B2",M(w),S(x),23,"center","#ecf8fd"),Ji(l,E,M(w),S(x)-29,25,"center","#ecf8fd");let y=g>=2.65,T=y?[...nh.slice(1),...Zg]:nh;for(let[E,w,x]of T){let[A,U]=Mr[E].point,N=M(A),G=S(U),O=b===E||!y&&E===0&&b>0&&b<=3,L=E===7?"\u5E03\u8FBE\u62C9\u5CF0":Mr[O?b:E].name;Math.abs(x)>30&&(l.beginPath(),l.moveTo(N,G),l.lineTo(N+w,G+x-(x>0?24:0)),l.strokeStyle=so,l.lineWidth=4,l.stroke()),xi(l,N,G,O?kn:na,O?17:12),Ji(l,L,N+w,G+x,30,w<0?"right":"left",O?kn:na),c.boxes.push({i:E,u:N,v:G,x:N+w,y:G+x-9,len:L.length*31,side:Math.sign(w)})}for(let[E,w,x]of[["\u53CC \u6865 \u6C9F",-241,134],["\u957F \u576A \u6C9F",-103,46],["\u6D77 \u5B50 \u6C9F",245,127]])Ji(l,E,M(w),S(x),37,"center","#e5ffde")}else if(!d)for(let[b,y]of Mr.entries()){let[T,E]=y.point,w=M(T),x=S(E);xi(l,w,x,b===1?kn:na,9),b===1&&Ji(l,"\u2605",w+15,x+24,24,"left",kn)}if(!p||d){let b=p?11:8;for(let y of r.traffic.cars)y.active&&xi(l,M(y.p.x),S(y.p.z),"#70f0ec",b);for(let y of r.crowd.people)y.active&&!y.passenger&&y.action==="chase"&&xi(l,M(y.p.x),S(y.p.z),"#ff674a",b);for(let y of d?.entries.slice(1)||[])y.active&&xi(l,M(y.p.x),S(y.p.z),"#ff7746",b)}l.save(),l.translate(M(u.pos.x),S(u.pos.z)),l.rotate(-u.yaw);let _=p?2.25:1.96;l.scale(_,_),l.beginPath(),l.moveTo(0,-12),l.lineTo(-8,9),l.lineTo(0,5),l.lineTo(8,9),l.closePath(),l.fillStyle=kn,l.strokeStyle=so,l.lineWidth=2,l.fill(),l.stroke(),l.restore()}function o(s){let c=r.race.current,l=[["zoomIn","plus","\u653E\u5927"],["zoomOut","minus","\u7F29\u5C0F"],["locate","locate","\u5B9A\u4F4D\u5230\u6211"],["all","expand","\u5168\u56FE"]];s.innerHTML=`<div class="guide">
    <div><div class="plot">
     <canvas width="${t}" height="${n}" id="atlas" tabindex="0" aria-label="\u4E0A\u5317\u4E0B\u5357\uFF0C\u4F7F\u7528\u52A0\u51CF\u952E\u7F29\u653E\uFF0C\u65B9\u5411\u952E\u79FB\u52A8"></canvas><i>\u2191 N</i>
     <div class="zoomControls">${l.map(([x,A,U])=>`<button id="${x}" aria-label="${U}" title="${U}">${zt(A)}</button>`).join("")}</div>
    </div>
    <div class="legend"><strong>\u27A4</strong> \u6211\u7684\u4F4D\u7F6E\u3000${c?"\u25CF \u5BF9\u624B":"\u25CF \u5230\u8FBE\u70B9\u3000\u25B2 \u5C71\u5CF0"}<span>${r.touch?"\u53CC\u6307\u7F29\u653E":"\u6EDA\u8F6E\u7F29\u653E"} \xB7 \u62D6\u52A8\u67E5\u770B</span></div></div>
    <div class="guideList">${c?`<h3>\u6BD4\u8D5B\u8FDB\u884C\u4E2D</h3><p>${c.path.length?"\u9EC4\u8272\u8DEF\u7EBF\u8FDE\u63A5\u5269\u4F59\u65D7\u95E8\uFF0C\u6CBF\u7EBF\u4F9D\u6B21\u901A\u8FC7\u3002":"\u7EA2\u70B9\u8868\u793A\u573A\u4E0A\u7684\u5176\u4ED6\u9009\u624B\u3002"}</p><p>\u6BD4\u8D5B\u671F\u95F4\u6682\u505C\u5FEB\u901F\u5230\u8FBE\u3002</p><button class="primary" data-cmd="continue">\u8FD4\u56DE\u6BD4\u8D5B</button>`:Jg.map(([x,A])=>`<section><h3>${x}</h3><div>${A.map(U=>`<button data-trip="${U}">${Mr[U].name}</button>`).join("")}</div></section>`).join("")+'<p id="travelTip">'+ih+"</p>"}<small>\u6E38\u620F\u6BD4\u4F8B \xB7 \u4EC5\u4F9B\u63A2\u7D22</small></div></div>`;let u=x=>s.querySelector(x),h=u("#atlas"),d=s.querySelectorAll("[data-trip]"),p=c?.path,v=p?.length?p[Math.floor(p.length/2)]:r.player.pos,g={x:c?ha(v.x):t/2,y:c?ua(v.z):n/2,zoom:c?4:1,active:-1,boxes:[]};function m(){let x=t/(g.zoom*2),A=n/(g.zoom*2);g.x=bt(g.x,x,t-x),g.y=bt(g.y,A,n-A),u("#zoomOut").disabled=g.zoom<=1,u("#zoomIn").disabled=g.zoom>=6,a(h,g)}function f(x,A=t/2,U=n/2){let N=g.zoom;g.zoom=bt(N*x,1,6),g.x+=(A-t/2)*(1/N-1/g.zoom),g.y+=(U-n/2)*(1/N-1/g.zoom),m()}u("#zoomIn").onclick=()=>f(1.5),u("#zoomOut").onclick=()=>f(1/1.5),u("#all").onclick=()=>f(1/g.zoom),u("#locate").onclick=()=>{Object.assign(g,i(),{zoom:4}),m()};function M(x){if(!(c||x===g.active)){g.active=x;for(let A of d)A.classList.toggle("selected",Number(A.dataset.trip)===x);u("#travelTip").textContent=Mr[x]?.tip||ih,m()}}function S({x,y:A}){let U=g.boxes.find(N=>Math.hypot(x-N.u,A-N.v)<22);return U?U.i:g.boxes.find(N=>Math.abs(A-N.y)<22&&(x-N.x)*N.side>=-8&&(x-N.x)*N.side<N.len+8)?.i??-1}for(let x of d)x.onfocus=x.onpointerenter=()=>M(Number(x.dataset.trip));let _=x=>{let A=h.getBoundingClientRect();return{x:(x.clientX-A.left)*t/A.width,y:(x.clientY-A.top)*n/A.height}};h.onwheel=x=>{if(x.altKey||x.metaKey)return;x.preventDefault();let A=_(x);f(Math.exp(-bt(x.deltaY*(x.deltaMode?12:1),-190,190)*.0023),A.x,A.y)},h.onkeydown=x=>{if(x.key==="+"||x.key==="=")f(1.5);else if(x.key==="-")f(1/1.5);else if(x.key==="Home")f(1/g.zoom);else if(x.key.startsWith("Arrow"))g.x+=100*((x.key==="ArrowRight")-(x.key==="ArrowLeft"))/g.zoom,g.y+=100*((x.key==="ArrowDown")-(x.key==="ArrowUp"))/g.zoom,m();else return;x.preventDefault(),x.stopPropagation()};let b=new Map,y=!1,T,E=0;function w(){let[x,A]=b.values();return Math.hypot(x.x-A.x,x.y-A.y)}h.onpointerdown=x=>{x.button===0&&(h.setPointerCapture(x.pointerId),b.set(x.pointerId,_(x)),b.size===1&&(T={x:x.clientX,y:x.clientY},y=!1),b.size===2&&(E=w(),y=!0))},h.onpointermove=x=>{let A=_(x),U=b.get(x.pointerId);if(!U){let N=S(A);h.style.cursor=N>=0?"pointer":g.zoom>1?"grab":"default",x.pointerType==="mouse"&&M(N);return}if(y||=Math.hypot(T.x-x.clientX,T.y-x.clientY)>5,b.set(x.pointerId,A),!!y)if(b.size>=2){let[N,G]=b.values(),O=w();E>1&&O>1&&f(O/E,(N.x+G.x)/2,(N.y+G.y)/2),E=O}else g.x+=(U.x-A.x)/g.zoom,g.y+=(U.y-A.y)/g.zoom,h.style.cursor="grabbing",m()},h.onpointerup=x=>{if(b.delete(x.pointerId)&&!y&&!b.size){let A=S(_(x));A>=0&&u('[data-trip="'+A+'"]').click()}},h.onpointercancel=h.onlostpointercapture=x=>{b.delete(x.pointerId)},m()}return{show:o,paint:a}}var kr=(r,e,t,n="")=>`<button class="${n}" data-cmd="${r}">${zt(e)}${t}</button>`,zl=r=>kr("continue","play",r.started?"\u7EE7\u7EED\u6E38\u620F":"\u81EA\u7531\u63A2\u7D22","primary");function Ds(r){let e=n=>Ta(r,n),t=n=>n.map(([i,a])=>`<span><kbd>${i}</kbd>${a}</span>`).join("");document.getElementById("coverKeys").innerHTML=r.touch?"\u5DE6\u624B\u79FB\u52A8\u3000\u53F3\u624B\u62D6\u52A8\u89C6\u89D2\u3000\u6A2A\u5C4F\u4F53\u9A8C\u66F4\u4F73":t([[Rh(r),"\u79FB\u52A8"],[e("ShiftLeft"),"\u5954\u8DD1"],[e("Space"),"\u8DF3\u8DC3"],["\u5DE6\u952E","\u51B2\u649E"],["\u53F3\u952E","\u8214\u53D6"],[e("KeyE"),"\u4EA4\u4E92"]]),document.getElementById("hotkeys").innerHTML=t([[e("KeyV"),"\u89C6\u89D2"],[e("KeyH"),"\u754C\u9762"],[e("KeyM"),"\u5730\u56FE"],[e("Tab"),"\u6BD4\u8D5B"],["Esc","\u6682\u505C"]])}function e1(r){let e=r.race.current;return`<nav class="pauseMenu">
  ${zl(r)}
  ${kr("map","map",e?"\u67E5\u770B\u8D5B\u9053":"\u6E38\u89C8\u5730\u56FE")}
  ${kr("events","cup","\u6BD4\u8D5B\u4E0E\u6210\u5C31")}
  ${kr("help","controls","\u64CD\u4F5C\u6307\u5357")}
  ${kr("settings","settings","\u6E38\u620F\u8BBE\u7F6E")}
  <button data-fullscreen></button>
  ${e?kr("quit","flag","\u9000\u51FA\u672C\u573A\u6BD4\u8D5B","leave"):kr("home","home","\u56DE\u5230\u9996\u9875")}
 </nav>`}function t1(r){let e=i=>Ta(r,i),t=r.touch?[["\u5DE6\u6447\u6746","\u79FB\u52A8\uFF0C\u63A8\u5230\u5E95\u5954\u8DD1"],["\u62D6\u52A8\u753B\u9762","\u8F6C\u52A8\u89C6\u89D2"],["\u8DF3\u8DC3","\u8DF3\u8DC3\uFF0C\u9A7E\u9A76\u65F6\u4E3A\u624B\u5239"],["\u51B2\u649E","\u6309\u4F4F\u84C4\u529B\uFF0C\u677E\u5F00\u51B2\u649E"],["\u8214\u53D6","\u518D\u6B21\u70B9\u51FB\u5373\u53EF\u677E\u5F00"],["\u4EA4\u4E92","\u4E0A\u4E0B\u8F66\u3001\u62A5\u540D\u6BD4\u8D5B"],["\u53EC\u5524","\u53EC\u96C6\u9644\u8FD1\u7684\u5C71\u7F8A"],["\u7FFB\u6EDA","\u7FFB\u6EDA\u6216\u91CD\u65B0\u7AD9\u8D77"],["\u773C\u775B\u56FE\u6807","\u5207\u6362\u7B2C\u4E00\u3001\u7B2C\u4E09\u4EBA\u79F0"],["\u5730\u56FE\u56FE\u6807","\u9009\u62E9\u5730\u70B9\u5FEB\u901F\u5230\u8FBE"],["\u66F4\u591A","\u590D\u4F4D\u3001\u5403\u8349\u3001\u6BD4\u8D5B\u3001\u9690\u85CF\u754C\u9762"],["\u6682\u505C","\u67E5\u770B\u8BBE\u7F6E\u6216\u8FD4\u56DE\u9996\u9875"]]:[[Rh(r),"\u79FB\u52A8\u6216\u9A7E\u9A76"],["\u9F20\u6807 / \u65B9\u5411\u952E","\u8F6C\u52A8\u955C\u5934"],[e("ShiftLeft"),r.settings.toggleRun?"\u5207\u6362\u5954\u8DD1 / \u52A0\u901F":"\u6309\u4F4F\u5954\u8DD1 / \u52A0\u901F"],[e("Space"),"\u8DF3\u8DC3 / \u624B\u5239"],["\u5DE6\u952E / "+e("Mouse0"),"\u6309\u4F4F\u84C4\u529B\uFF0C\u677E\u5F00\u51B2\u649E"],["\u53F3\u952E / "+e("Mouse2"),"\u8214\u53D6\u6216\u677E\u5F00"],[e("KeyE"),"\u4E0A\u8F66\u3001\u4E0B\u8F66\u6216\u62A5\u540D"],[e("KeyQ"),"\u53EC\u5524\u9644\u8FD1\u7684\u5C71\u7F8A"],[e("KeyR"),"\u7FFB\u6EDA\u6216\u8D77\u8EAB"],[e("KeyT"),"\u590D\u4F4D / \u7FFB\u6B63\u8F66\u8F86"],[e("KeyG"),"\u5403\u8349"],[e("KeyV"),"\u7B2C\u4E00\u3001\u7B2C\u4E09\u4EBA\u79F0\u5207\u6362"],["\u6EDA\u8F6E","\u7B2C\u4E09\u4EBA\u79F0\u6B65\u884C\u65F6\u7F29\u653E"],[e("KeyH"),"\u9690\u85CF\u6216\u663E\u793A\u754C\u9762"],[e("KeyM"),"\u5730\u56FE\u4E0E\u5FEB\u901F\u5230\u8FBE"],[e("Tab"),"\u6BD4\u8D5B\u4E0E\u6210\u5C31"],["Esc","\u6682\u505C\u3001\u8FD4\u56DE\u6216\u7EE7\u7EED"]],n=r.touch?"\u5728\u7A7A\u4E2D\u6309\u4F4F\u8DF3\u8DC3\u952E\u524D\u7FFB\uFF0C\u914D\u5408\u6447\u6746\u65B9\u5411\u53EF\u4EE5\u540E\u7FFB\u6216\u65CB\u8F6C\u3002":"\u5728\u7A7A\u4E2D\u6309\u4F4F "+e("Space")+" \u524D\u7FFB\uFF0C\u914D\u5408 "+e("KeyS")+" \u540E\u7FFB\uFF0C\u914D\u5408 "+e("KeyA")+" \u6216 "+e("KeyD")+" \u65CB\u8F6C\u3002";return`<div class="controls">${t.map(([i,a])=>`<div><kbd>${i}</kbd><span>${a}</span></div>`).join("")}</div>
  <p class="muted">${n} \u81EA\u7531\u63A2\u7D22\u65F6\u590D\u4F4D\u4F1A\u56DE\u5230\u4E0A\u6B21\u5FEB\u901F\u5230\u8FBE\u7684\u4F4D\u7F6E\uFF0C\u6BD4\u8D5B\u590D\u4F4D\u9075\u5FAA\u5F53\u524D\u8D5B\u9053\u89C4\u5219\u3002</p>
  <div class="actions">${kr("settings","settings","\u6E38\u620F\u8BBE\u7F6E")}${zl(r)}</div>`}function r1(r){let e=r.score;return`<div class="grid">${Ul.map(([t,n],i)=>`
   <button data-race="${i}"><em>${i+1}</em>${t}<small>${n}</small></button>`).join("")}</div>
   <h3>\u9690\u85CF\u6210\u5C31\u3000${e.earned.size} / ${ll.length}</h3>
   <div class="badges">${ll.map(([t,n],i)=>`<div>${e.earned.has(i)?"<b>\u2605 "+t+"</b>":"\u2606 "+t}<small>${n}</small></div>`).join("")}</div>
   <div class="actions">${r.race.current?kr("quit","flag","\u9000\u51FA\u672C\u573A\u6BD4\u8D5B","leave"):""}${zl(r)}</div>`}function n1(r){return`<h3>${Ul[r.mode][0]}\u3000 /\u3000\u7B2C ${r.rank} \u540D\u3000 /\u3000${r.time.toFixed(1)} \u79D2</h3>
  ${r.rows.map(([e,t],n)=>`<div class="result ${e==="\u4F60"?"me":""}"><b>${n+1}\u3000${e}</b><span>${t}</span></div>`).join("")}
  <div class="actions"><button class="primary" data-race="${r.mode}">${zt("reset")}\u518D\u6765\u4E00\u5C40</button>${kr("quit","home","\u8FD4\u56DE\u8349\u7538")}</div>`}var Je=r=>document.getElementById(r),i1=["","\u5F00\u95E8\u7EA2","\u597D\u9876\uFF01","\u4E00\u7F8A\u5F53\u5148","\u4E71\u6210\u4E00\u56E2","\u5C71\u5D29\u7F8A\u5578","\u5168\u573A\u8D77\u98DE","\u65E0\u4EBA\u80FD\u62E6","\u7F8A\u540D\u5929\u4E0B"],a1=r=>r.toLocaleString("zh-CN"),o1=["\u2191","\u2197","\u2192","\u2198","\u2193","\u2199","\u2190","\u2196"],Cr=(r,e)=>{r.textContent!==e&&(r.textContent=e)},Qa=(r,e)=>{r._html!==e&&(r.innerHTML=e,r._html=e)};function s1(r,e){Bg();let{paint:t,show:n}=Qg(r),i=e.renderer.domElement,a=jg(r,e),{player:o,score:s,race:c}=r,l=Je("content"),u=document.querySelector(".sheet"),h=Je("hud").querySelector("output"),d=new Map,p=Kg(r,i,{back:M,settings:a,updateLabels:()=>Ds(r)}),v=y=>Wg(r,y),g=-1,m=-1;function f(y,T){if((y==="map"||y==="events"||y==="help")&&T!=="settings"&&d.set(y,{from:T==="results"?null:T,opener:document.activeElement}),Je("modal").dataset.panel=y||"",Je("cover").hidden=y!=="start",Je("modal").hidden=!y||y==="start",p.panel(),!y){g=-1,r.audio.start();return}if(r.audio.pause(),Ds(r),y==="start"){Cr(Je("play").querySelector("span"),r.started?"\u7EE7\u7EED\u6E38\u620F":"\u5F00\u59CB\u6492\u91CE"),Je("play").focus({preventScroll:!0});return}if(y==="settings"){a.show();return}Je("heading").textContent={events:"\u5C71\u5730\u8FD0\u52A8\u4F1A",pause:"\u6682\u505C\u6E38\u620F",map:"\u56DB\u59D1\u5A18\u5C71\u6E38\u89C8\u56FE",results:"\u6BD4\u8D5B\u7ED3\u675F",help:"\u64CD\u4F5C\u6307\u5357"}[y],Je("back").innerHTML=zt("back")+(y==="results"?"\u8FD4\u56DE\u62A5\u540D\u5904":"\u8FD4\u56DE"),y==="events"&&(l.innerHTML=r1(r)),y==="map"&&n(l),y==="pause"&&(l.innerHTML=e1(r)),y==="help"&&(l.innerHTML=t1(r)),y==="results"&&(l.innerHTML=n1(c.results)),p.fullscreenLabels(),u.scrollTop=0,(y==="pause"?l.querySelector('[data-cmd="continue"]'):Je("back")).focus({preventScroll:!0})}function M(){if(r.panel==="settings")return a.back();if(c.results){c.close(),r.open("events");return}let y=d.get(r.panel);if(r.open(y?.from??(r.started?null:"start")),r.panel&&y?.opener){let T=y.opener;T.isConnected&&T.closest("button")?T.focus({preventScroll:!0}):T.dataset.cmd&&l.querySelector('[data-cmd="'+T.dataset.cmd+'"]')?.focus({preventScroll:!0})}}r.onPanel=f,Ds(r),Je("play").onclick=()=>r.open(null),Je("register").onclick=()=>r.open("events"),Je("back").onclick=M,Je("settingsBtn").onclick=a.open,Je("explore").onclick=()=>r.open("map"),Je("helpBtn").onclick=()=>r.open("help"),l.onclick=y=>{let T=y.target.closest("button");if(!T)return;let{cmd:E,race:w,trip:x}=T.dataset;if(w!=null)p.showHud(),r.start(Number(w));else if(x!=null){let A=Mr[Number(x)];r.travel(A.point,A.aim,A.pitch),s.notify(A.area==="\u8425\u5730"&&A.name==="\u6BD4\u8D5B\u62A5\u540D"?"\u6309 "+v("KeyE")+" \u62A5\u540D\u53C2\u52A0\u5C71\u5730\u8FD0\u52A8\u4F1A\u3002":A.tip,3.6)}else E==="settings"?a.open():E==="quit"?(c.close(),r.open(null)):E==="continue"?r.open(null):E==="home"?r.open("start"):["events","help","map"].includes(E)&&r.open(E)};function S(y,T){if(y)return y.tip?v("KeyT")+"  \u7FFB\u6B63\u8F66\u8F86":r.touch?"\u5411\u540E\u63A8\u6447\u6746\u5239\u8F66\u6216\u5012\u8F66":T?v("Space")+" \u624B\u5239  \xB7  "+v("KeyT")+" \u590D\u4F4D":v("KeyE")+" \u4E0B\u8F66  \xB7  "+v("KeyS")+" \u5239\u8F66 / \u5012\u8F66";if(o.down||o.body.down)return v("KeyR")+" \u8D77\u8EAB";if(o.held)return v("Mouse2")+" \u677E\u5F00\u820C\u5934";if(!T&&r.atHub)return v("KeyE")+" \u6BD4\u8D5B\u62A5\u540D";let E=!T&&r.traffic.nearby();return E?v("KeyE")+" \u9A7E\u9A76"+Xc[E.kind]:o.focus()?v("Mouse2")+" \u8214\u53D6  \xB7  "+v("Mouse0")+" \u51B2\u649E":""}function _(){if(r.panel||Je("hud").hidden)return;let y=c.current,T=s.now,E=o.vehicle;if(g<r.elapsed){r.settings.radar&&t(Je("mini")),g=r.elapsed+.084,Cr(Je("total"),a1(s.total)),m!==s.level&&(m=s.level,Je("stars").innerHTML="\u2605".repeat(s.level)+"<span>"+"\u2605".repeat(5-s.level)+"</span>",Cr(Je("rankName"),O0[s.level-1]));let w=y?Ul[y.mode][0]:r.atHub?"\u6BD4\u8D5B\u62A5\u540D":C0(o.pos.x,o.pos.z,o.wet);Qa(Je("destination"),zt("pin")+w);let x=c.target(o.active),A="",U="";y&&(U="<b>"+(c.standings.indexOf(o.active)+1)+"</b> / 6\u3000",x?A=o1[(Math.round(-an(o.yaw,Gt(o.pos,x))*4/Math.PI)+8)%8]+"\u3000\u65D7\u95E8 "+o.active.gate+" / "+(y.path.length-1)+"\u3000\xB7\u3000\u4F59 "+c.remaining+" m\u3000\xB7\u3000"+y.time.toFixed(1)+" s":y.mode===1?A="\u7834\u574F\u5206 "+y.scores[0]+"\u3000\xB7\u3000\u5269\u4F59 "+Math.ceil(90-y.time)+" s":A="\u5708\u5185\u5269\u4F59\u3000"+(6-y.removed.length)+" \u53EA"),Cr(Je("eventText"),A),E?U+="<b>"+Math.round(o.speed*3.6)+"</b> km/h\u3000"+Xc[E.kind]:!y&&r.herd.count&&(U+="\u7F8A\u7FA4 \xD7 "+r.herd.count),o.sprint&&r.settings.toggleRun&&(U+="\u3000\u52A0\u901F\u5DF2\u5F00"),Qa(Je("status"),U),Cr(h,S(E,y)),r.touch&&b(E,y)}Cr(Je("count"),y?.countdown>0?Math.ceil(y.countdown)+"":y&&y.time<.55?"\u51B2\uFF01":""),Cr(Je("notice"),s.until>T?s.notice:""),Qa(Je("badge"),s.badgeUntil>T?"<b>\u2726 \u6210\u5C31\u89E3\u9501</b>"+s.badge:""),Qa(Je("combo"),s.popUntil>T?s.pop+(s.combo>1?"\u3000<b>\xD7"+(1+.25*(s.combo-1))+"</b><br>"+i1[s.combo]:""):""),Je("power").hidden=!o.charging,o.charging&&(Je("power").firstChild.style.width=o.power*100+"%")}function b(y,T){Je("touch").classList.toggle("driving",!!y),Je("useBtn").hidden=!!T,Cr(Je("jumpBtn"),y?"\u624B\u5239":"\u8DF3\u8DC3"),Cr(Je("rollBtn"),o.down||o.body.down?"\u8D77\u8EAB":"\u7FFB\u6EDA"),Cr(Je("grabBtn"),o.held?"\u677E\u5F00":"\u8214\u53D6"),Cr(Je("useBtn"),y?"\u4E0B\u8F66":r.atHub?"\u62A5\u540D":r.traffic.nearby()?"\u4E0A\u8F66":"\u4EA4\u4E92")}return _}function l1(){let r,e,t,n,i,a,o,s,c=4,l=[1,1,1];function u(p,v,g){l=[p,v,g],e&&(e.gain.value=p,t.gain.value=v,n.gain.value=g)}function h(p,v,g,m,f,M="sine",S=n){let _=r.createOscillator(),b=r.createGain();return _.type=M,_.frequency.setValueAtTime(g,p),_.frequency.exponentialRampToValueAtTime(m,p+v),b.gain.setValueAtTime(0,p),b.gain.linearRampToValueAtTime(f,p+v*.15),b.gain.exponentialRampToValueAtTime(1e-4,p+v),_.connect(b).connect(S),_.start(p),_.stop(p+v),_}function d(p,v,g=0){let m=r.createBufferSource(),f=r.createBiquadFilter(),M=r.createGain();if(!s){s=r.createBuffer(1,r.sampleRate*3,r.sampleRate);let S=s.getChannelData(0);for(let _=0;_<S.length;_++)S[_]=Math.random()*2-1}return m.buffer=s,m.loop=!0,f.frequency.value=p,M.gain.value=v,m.connect(f).connect(M).connect(g?n:t),m.start(0,Math.random()*2.9),g&&(M.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+g),m.stop(r.currentTime+g)),M}return{setLevels:u,start(){if(!r){try{r=new AudioContext}catch{return}e=r.createGain(),e.connect(r.destination),t=r.createGain(),t.connect(e),n=r.createGain(),n.connect(e),u(...l),i=d(390,.083),a=d(1390,.01),o=d(3550,.006)}r.resume()},pause(){r?.suspend()},oscillator(p){if(!r)return()=>{};let v=r.createOscillator(),g=r.createGain();return v.type=p,g.gain.value=0,v.connect(g).connect(n),v.start(),(m,f)=>{v.frequency.setTargetAtTime(m,r.currentTime,.09),g.gain.setTargetAtTime(f,r.currentTime,.08)}},play(p,v=0){if(!r)return;let g=r.currentTime;if(p==="gate"||p==="start"||p==="lick"){let m=p==="lick"?360:p==="start"?490:810;h(g,.17,m,m*1.04,.09),p!=="start"&&h(g+.095,.28,m*1.42,m*1.72,.08)}else if(p==="bleat")for(let[m,f]of[[1,.113],[2,.072],[3,.052],[5,.022],[6,.02]]){let M=h(g,.92,220*m,152*m,f);M.frequency.cancelScheduledValues(g);for(let S=0;S<85;S++)M.frequency.linearRampToValueAtTime(m*(183+54*Math.sin(S*.044)+13*Math.sin(S*.51)),g+S*.01)}else if(p==="water")d(3290,.21/(1+v*.13),.36);else if(p==="step"||p==="rock"||p==="snow"||p==="board"){let m=p==="rock"?398:p==="board"?219:p==="snow"?107:136;d(p==="snow"?3400:p==="rock"?4200:1930,.079,.092),h(g,.081,m*(.94+Math.random()*.11),p==="board"?116:61,p==="snow"?.022:.049,"triangle")}else p==="hit"?h(g,.32,164,42,.34/(1+v*.28),"triangle"):h(g,.094,p==="rock"?470:147,61,.069,"triangle")},update(p,v,g){if(!r)return;let m=g(v.x,v.z)<0?0:15;for(let _=1;_<m;_+=1.65)for(let b=0;b<8;b++){let y=b*Math.PI*.25;if(g(v.x+Math.cos(y)*_,v.z+Math.sin(y)*_)<0){m=_;break}}let f=Math.abs(v.x)>150,M=Math.max(0,1-m/15)**2,S=Math.min(1,Math.max(0,v.y/55));if(i.gain.setTargetAtTime(.072+.106*S+.019*Math.sin(p*.31)+.013*Math.sin(p*.73),r.currentTime,.4),a.gain.setTargetAtTime(M*(f?.063+.018*Math.sin(p*1.42):.114),r.currentTime,.24),o.gain.setTargetAtTime(M*(f?.012:.045+.007*Math.cos(p*2.5)),r.currentTime,.28),p>c&&(c=p+7+Math.random()*7,S<.64))for(let _=0;_<3;_++)h(r.currentTime+_*.2,.17,2120+_*230,3240,.015,"sine",t)}}}function c1(){let r=l1(),e,t,n,i=0,a=()=>{e=r.oscillator("triangle"),n=r.oscillator("sine"),t=!0};return{setLevels:r.setLevels,start(){r.start(),t||a()},pause(){r.pause()},play:(o,s)=>r.play(o,s),tick(o){if(!t||o.panel)return;let{player:s,land:c,sim:l,traffic:u}=o,h=l.now;if(h-i<.08)return;i=h,r.update(h,s.pos,c.ground);let d=0,p=0,v=0;for(let g of u.cars)if(g.active&&g.kind!=="bike"){let m=(g.driver===0||g.auto||g.v.lengthSq()>1?.077:.007)/(1+st(g.p,s.pos)*.64);m>d&&(d=m,p=g.v.length())}for(let g of l.list)g.active&&g.kind==="boulder"&&g.awake&&(v=Math.max(v,Math.min(.15,g.v.length()*.027)/(1+st(g.p,s.pos)*.43)));e(48+p*6+Math.sin(h*6)*1.5,d),n(43+Math.sin(20*h)*12,v)}}}var{abs:He,max:_t,min:Nt,sin:tn,cos:h1,hypot:Ih,floor:u1}=Math,Kt=(r,e,t)=>r+(e-r)*t,ia=r=>Nt(1,_t(0,r)),be=(r,e,t)=>{let n=ia((t-r)/(e-r));return n*n*(3-2*n)};function ah(r,e,t,n){let i=[],a=(u,h,d)=>{for(let p=0;p<d;p++)i.push(u+(h-u)*p/d)},o=59.5092936802974;a(r-550,r,90),a(r,e,Math.ceil((e-r)/1.48)),a(e,-o,Math.ceil((He(e)-o)/.73)),a(-o,o,348),a(o,t,Math.ceil((t-o)/.79)),a(t,n,Math.ceil((n-t)/1.48)),a(n,n+550,90),i.push(n+550);let s=new Int32Array((n-r+1100)*4);for(let u=0,h=0;u<s.length;u++){for(;i[h+1]<=i[0]+u*.25;)h++;s[u]=h}let c=Float32Array.from(i);function l(u){let h=u1((u-c[0])*4);if(h<0||h>=s.length)return-1;let d=s[h];return d+ +(u>=c[d+1])}return{a:c,cell:l}}function d1(r,e,t){function n(o){if(o>-55)return t(o);let s=o+137;return-86+tn(s*.058)*5.6+tn(s*.17)*1.1+46*be(-118,-28,o)}let i=[...El,["",-41,-202,37,1.05,.87],["",10,-251,58,1.23,.98],["",84,-233,54,.85,.68],["",-165,-236,59,1,.89],["",-161,-117,47,.88,.62],["",-142,-39,35,.74,.65],["",-208,-289,79,.98,1.06],["",-234,-313,63,.84,.85],["",-289,-295,72,.97,.91],["",-348,-182,63,.82,.73],["",-351,-67,56,.76,.62],["",-365,57,47,.87,.51],["",-79,-321,70,.77,.97],["",134,-293,69,.81,.74],["",256,-317,76,.91,.83],["",317,-240,67,.81,.95],["",351,-141,64,.77,.84],["",355,5,53,.84,.66]];function a(o,s){let c=_t(0,He(o)-53),l=_t(0,-s-48,s-57),u=Math.sqrt(c*c+l*l);if(u<=0)return e(o,s);let h=o+5*r(o/26,s/29)+1.22*r(o/8,s/11),d=He(h+238+14*tn(s/49)),p=He(h+89-97*be(-110,54,s)),v=He(h-225+17*h1(s/54)),g=Nt(d,p,v),m=_t(0,He(o)-333+10*r(o/46,s/62),s-218+13*r(o/37,s/65),-s-294+13*r(o/54,s/33)),f=1-.71*be(154,42,He(o-59))*be(-129,-36,s),M=_t(0,g-25)*(.19+.13*r(o/35,s/54))*be(170,-50,s)*f*be(165,49,m),S=2.4*r(o/31,s/26)+.86*r(o/11,s/8)+.2*r(o/2.8,s/2.35),_=21*be(103,182,s)*be(194,8,He(o-67))+11*be(110,57,He(s-93))*be(70,20,He(o-145)),b=_t(.2,2.85+.77*S+M+_+Nt(46,m*.35)*(1+.39*r(o/61,s/55))),y=1e3,T=100,E=-40;if(s<120)for(let[,x,A,U,N,G]of i){let O=s-A;if(He(o-x)>136||He(O)>143)continue;let L=o-x,k=Math.sqrt(L*L+O*O);if(k>144)continue;let z=x>=-9&&x<=131&&A>=-165&&A<=-103;z&&k<y&&(y=k,T=U);let D=(h-o)*be(.25,z?19:10,k),B=L+D+O*(x>150?-.16:x===-9?.055:.19),$=He(B)*N,Q=He(O)*G,ne=_t($+.33*Q,Q+.31*$),re=U-ne+.056*He(O);if(z&&k<96){let fe=B>0,q=He(B-(fe?.5:-.68)*He(O)),Y=be(8,.6,q)*be(86,29,k),oe=1.18*r(o/9+O*.039,s/19)+.74*r(o/17,s/13),he=x===-9?fe?-.135:.095:x===44?fe?.059:-.054:x===87?fe?-.052:.091:.046;re+=Nt(33,$)*he+be(0,12,k)*(oe*1.9+Y*4.4),x===-9&&(re-=Nt(5,k*.23)*be(49,12,k))}E=_t(E,re)}if(E>-16||m>0){let x=0,A=1;for(let L=22;L>.65;L*=.49){let k=1-He(r((h+.23*s)/L,s/(L*1.58)));x+=A*(k*k-.42)*L*.51,A=.36+k*.83}let U=He(r((h+.31*s)/1.7,s/7))+He(r(o/.9,s/2.1))*.55,N=1-He(r((h+.25*s)/6,s/20)),G=(N*N-.45)*(1.3+1.9*be(-5,44,E)),O=He(r((o+.36*s)/.95,s/3.5))+.7*He(r((o-.21*s)/.68,s/2.08));if(E+=(x*.91-1.02*U+G)*be(.42,13,y),E+=be(13,42,E)*(.68-1.25*O)*be(1,9,y),y<34){let L=(2.37*He(r((h+.31*s)/4.1,s/11))+1.13*U+.49*O)*be(.28,6,y),k=T-y*(.705+.13*r(o/9,s/10))-L;E=Kt(E,Nt(E,k),be(34,15,y))}m>0&&(E=_t(E,Nt(63,m*.5)+be(0,45,m)*(x*1.28+15*r(o/43,s/53))))}let w=_t(b,E)+_t(0,9-He(b-E))**2/36;if(w+=be(2,17,w)*(.46*r(o/3.1,s/5)+.19*r(o/1.4,s/2.1)),s<-60&&o<-30){let x=He(o-n(s)),A=be(66,13,x)*be(-30,-47,o)*be(-60,-111,s)*be(-297,-238,s);w=Kt(w,Nt(w,2.6+.63*S+.022*_t(0,x-15)**2),A)}if(o<-174&&s<-134){let x=He(o+233+6*tn(s/32)),A=be(58,13,x)*be(-134,-180,s)*be(-279,-232,s);w=Kt(w,Nt(w,3.5+.63*S+.016*_t(0,x-8)**2),A)}if(s>-152&&s<-44){let x=(-s-48)/87,A=He(o+33-24*x);if(A<13){let N=3+_t(0,x)*50+S*.51;w=Kt(w,N,be(13,2,A)*be(-159,-135,s)*be(-45,-67,s))}let U=be(9,3,He(o+9))*be(-151,-142,s)*be(-128,-135,s);w=Kt(w,52.9-.46*(s+135)+.077*S,U)}if(s<-44&&s>-273&&o<-27){let x=(2.42+1.38*tn((s+161)*.053)+.72*r(o/6,s/9))*be(-273,-244,s)*be(-44,-70,s),A=He(o-n(s))-x,U=be(-55,-70,s)*be(-273,-246,s);w=Kt(w,Kt(-.43,.5+.14*S,be(-.84,1.58,A)),U*be(15,2,A))}if(o>-48&&o<30&&s>56){let x=He(o-Kt(t(s),-7-26*be(66,182,s)+4*tn(s*.14),be(58,78,s)));w=Kt(w,Kt(-.47,.78,be(.35,3.1,x)),be(12,3,x))}if(o<-172||o>126)for(let[x,A,U,N]of gh){if(He(o-x)>U+24||He(s-A)>N+24)continue;let G=o-x,O=s-A,L=2.65*r(o/14,s/17)+1.2*r(o/4,s/5)+.33*r(o/1.7,s/1.9),k=be(.9,.2,He(O)/N),z=tn(O/16)*4.9+tn(O/9)*1.6,D=k*(6*r(o/22,s/33)+4*tn(O*.18)+1.1*r(o/3,s/11)),B=(Ih((G+z)/U,O/N)-1)*Nt(U,N)+L+D,$=Kt(-.66+.09*r(o/5,s/5),.52+.071*S,be(-4.3,3.1,B)),Q=1-be(0,8,He(B));w=Kt(w,$+.09*Q*r(o/.95,s/1.18),be(22,2,B))}return s<-172&&s>-202&&o<-200&&o>-237&&(w=Kt(w,2.5,be(14,6,_t(He(o+215),He(s+185))))),s>158&&o>50&&o<98&&(w=Kt(w,23.2,be(16,7,_t(He(o-74),He(s-175))))),u<17&&(w=Kt(e(o,s),w,be(0,17,u))),w}return{elevation:a,river:n}}function p1({n:r,height:e,river:t},n){let{elevation:i,river:a}=d1(r,e,t),o=ah(-390,-123,158,390),s=ah(-345,-223,75,255),c=o.a,l=s.a,u=c.length,h=l.length,d=n?.length===u*h,p=d?n:new Float32Array(u*h);function v(g,m){let f=o.cell(g),M=s.cell(m);if(f<0||M<0)return 0;let S=f+u*M,_=(g-c[f])/(c[f+1]-c[f]),b=(m-l[M])/(l[M+1]-l[M]);return _+b<1?p[S]*(1-_-b)+p[S+1]*_+p[S+u]*b:p[S+u+1]*(_+b-1)+p[S+u]*(1-_)+p[S+1]*(1-b)}if(!d){for(let g=0;g<h;g++)for(let m=0;m<u;m++)p[g*u+m]=i(c[m],l[g]);Lg(p,o,s,v);for(let g=0;g<p.length;g++)p[g]=Math.round(p[g]*512)/512}return{height:v,river:a,grid:p,xs:c,zs:l,nx:u,nz:h}}function f1(r,e,t){let{n}=e,{height:i,river:a,grid:o,xs:s,zs:c,nx:l,nz:u}=p1(e,t),h=g0(),d=new Float32Array(o.length*3),p=new Float32Array(o.length),v=new Float32Array(o.length*3),g=new xe,m=new xe,f=new xe,M=new xe(10201185),S=new xe(8945785),_=new xe(2176594),b=new xe(9864819),y=new xe(3236192),T=new xe(16775921),E=new xe(4678972),w=new xe(2707269),x=new xe(5002596),A=new xe(10205920),U=new xe(8157029),N=6842,G=()=>(N=N*16807%2147483647)/2147483647,O=[],L=[];for(let B=0;B<u;B++){let $=-100;for(let Q=0;Q<l;Q++){let ne=Q+B*l,re=o[ne],fe=s[Q],q=c[B],Y=_t(0,Q-1),oe=Nt(Q+1,l-1),he=_t(0,B-1),ge=Nt(B+1,u-1),ve=(o[Y+B*l]-o[oe+B*l])/(s[oe]-s[Y]),We=(o[Q+he*l]-o[Q+ge*l])/(c[ge]-c[he]),I=1/Math.sqrt(1+ve*ve+We*We);v[ne*3]=ve*I,v[ne*3+1]=I,v[ne*3+2]=We*I,$=_t(re,$-(fe-s[Y])*.59);let ze=be(0,3.6,$-re),ke=n(fe/8,q/7),Ke=n(fe/2,q/3),Ae=n(fe/30,q/39),ut=o[_t(0,Q-3)+l*B]+o[Nt(l-1,Q+3)+l*B]+o[Q+l*_t(0,B-3)]+o[Q+l*Nt(u-1,B+3)],Se=_t(-1,Nt(1,(ut-4*re)*.21*I)),Ve=p[ne]=_t(be(26,44,re+ke*5),be(.94,.54,I)*be(2.1,12,re)),Tt=ia(.49+.36*ke+.18*n(fe,q)+.22*Ke+.21*Ae+.07*ve);if(g.copy(E).lerp(M,Tt),g.lerp(w,ia(.27-.48*Ae+.13*Ke)*be(3,13,re)),g.lerp(U,be(16,37,re+6*Ke)*.63),g.lerp(b,be(.76,.05,re)*(.85+.09*Ke)).lerp(y,be(.09,-.53,re)),g.multiplyScalar(.86+.23*G()-.125*Se),Ve>0){let P=5*n(fe/5,q/7)+3.4*n(fe+.35*q,q/3)+2*(G()-.5),C=43.5+11*be(287,376,_t(He(fe),He(q+36)))-5*be(123,55,Ih(fe-88,q+118)),X=I*(ve*1.6-We*1.4)-He(1-I)*5.1,Z=be(C-2.5,C+5,re+43*(I-.71)+P+4.9*Se+X),te=ia(.51+.41*ke+.28*Ke+.16*Ae-.13*Se);m.copy(x).lerp(S,te).multiplyScalar(.7+.45*G()-.18*Se),f.copy(A).lerp(T,ia(Z*.72+.16-.44*ze+.14*I*ve)).multiplyScalar(1.19+.36*Z),g.lerp(m.lerp(f,Z),Ve)}if(g.lerp(_,ze*(.34+.25*Ve)).toArray(d,ne*3),Q===oe||B===ge||Nt(re,o[ne+1],o[ne+l],o[ne+l+1])>.015)continue;let at=O.length/3;O.push(fe,-q,0,fe,-c[ge],0,s[oe],-q,0,s[oe],-c[ge],0),L.push(at,at+1,at+2,at+2,at+1,at+3)}}let k=new it;k.setAttribute("position",new Le(O,3)),k.setIndex(L),k.setAttribute("normal",new Le(new Float32Array(O.length).map((B,$)=>+($%3===2)),3));let z=new Dr;z.name="\u56DB\u59D1\u5A18\u5C71 \xB7 \u4E09\u6C9F\u56DB\u5CF0";let D=96;for(let B=0;B<u-1;B+=D)for(let $=0;$<l-1;$+=D){let Q=Nt(D+1,l-$),ne=Nt(D+1,u-B),re=new Xr(1,1,Q-1,ne-1),fe=re.attributes.position,q=re.attributes.normal,Y=re.attributes.uv,oe=new Float32Array(Q*ne*3),he=new Float32Array(Q*ne);for(let ve=0;ve<ne;ve++)for(let We=0;We<Q;We++){let I=$+We+(B+ve)*l,ze=We+ve*Q,ke=s[$+We],Ke=c[B+ve];fe.setXYZ(ze,ke,o[I],Ke),q.setXYZ(ze,v[I*3],v[I*3+1],v[I*3+2]),Y.setXY(ze,ke*.121,Ke*.121),oe[ze*3]=d[I*3],oe[ze*3+1]=d[I*3+1],oe[ze*3+2]=d[I*3+2],he[ze]=p[I]}re.setAttribute("color",new wt(oe,3)),re.setAttribute("crag",new wt(he,1)),re.computeBoundingSphere();let ge=new ct(re,h);ge.receiveShadow=!0,z.add(ge)}return r.add(z),{height:i,river:a,bed:k,tiles:z,expanded:!0,onTrail:(B,$)=>Cl(B,$)||Number.isFinite(Co(B,$,.18))}}var co=document.getElementById("loading");function Qi(r,e){return document.getElementById("loadText").textContent=r,document.getElementById("loadMeter").value=e,new Promise(t=>requestAnimationFrame(()=>requestAnimationFrame(t)))}async function m1(){let r=document.getElementById("heights");if(!(!r||typeof DecompressionStream>"u"))try{let e=Uint8Array.from(atob(r.textContent),a=>a.charCodeAt(0)),t=new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip")),n=new Uint16Array(await new Response(t).arrayBuffer()),i=new Float32Array(n.length);for(let a=0,o=0;a<n.length;a++)o=o+n[a]&65535,i[a]=(o-1024)/512;return i}catch{return}finally{r.remove()}}async function g1(){await Qi("\u5C55\u5F00\u4E09\u6C9F\u56DB\u5CF0",12);let r=await m1(),e=T0((l,u)=>f1(l,u,r));await Qi("\u94FA\u8BBE\u6B65\u9053\u4E0E\u6808\u6865",54);let t=new vl(e,e.scene,c1());await Qi("\u5E03\u7F6E\u6797\u5730\u4E0E\u8349\u7538",74);let n=Og(t,e),i=s1(t,e);await Qi("\u51C6\u5907\u51FA\u53D1",94);let a=0,o="";function s(l){let u=(l-a)/1e3,h=Math.max(0,Math.min(.11,u));if(a=l,document.hidden)return;let d=t.panel&&(t.panel!=="start"||t.started),p=d?[t.panel,innerWidth,innerHeight,e.quality,t.settings.fov].join("/"):"";d&&o===p||(o=p,e.adjust(t.panel?0:u),t.frame(h),n.draw(h),i())}let c=e.renderer.domElement;c.addEventListener("webglcontextlost",l=>{l.preventDefault(),t.panel||t.open("pause"),co.hidden=!1,Qi("\u753B\u9762\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u6062\u590D",0),document.getElementById("retry").hidden=!1}),c.addEventListener("webglcontextrestored",()=>{co.hidden=!0,o="",e.setQuality(t.settings.quality)}),s(performance.now()),document.getElementById("cover").inert=!1,co.hidden=!0,e.renderer.setAnimationLoop(s)}document.getElementById("retry").onclick=()=>location.reload();g1().catch(r=>{console.error(r),co.hidden=!1,document.getElementById("loadMeter").hidden=!0,document.getElementById("retry").hidden=!1,document.getElementById("loadText").textContent="\u573A\u666F\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u7684 WebGL 2 \u548C\u786C\u4EF6\u52A0\u901F\u8BBE\u7F6E\u540E\u91CD\u8BD5\u3002"});
