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
*/
const rn="srgb",wr="srgb-linear",io="linear",ce="srgb";const tc="300 es";class Cr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const r=n[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,t);t.target=null}}}const We=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ec=1234567;const ts=Math.PI/180,os=180/Math.PI;function Pr(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(We[i&255]+We[i>>8&255]+We[i>>16&255]+We[i>>24&255]+"-"+We[t&255]+We[t>>8&255]+"-"+We[t>>16&15|64]+We[t>>24&255]+"-"+We[e&63|128]+We[e>>8&255]+"-"+We[e>>16&255]+We[e>>24&255]+We[n&255]+We[n>>8&255]+We[n>>16&255]+We[n>>24&255]).toLowerCase()}function jt(i,t,e){return Math.max(t,Math.min(e,i))}function Ta(i,t){return(i%t+t)%t}function fu(i,t,e,n,r){return n+(i-t)*(r-n)/(e-t)}function hu(i,t,e){return i!==t?(e-i)/(t-i):0}function es(i,t,e){return(1-e)*i+e*t}function du(i,t,e,n){return es(i,t,1-Math.exp(-e*n))}function pu(i,t=1){return t-Math.abs(Ta(i,t*2)-t)}function mu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function gu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function _u(i,t){return i+Math.floor(Math.random()*(t-i+1))}function vu(i,t){return i+Math.random()*(t-i)}function xu(i){return i*(.5-Math.random())}function Mu(i){i!==void 0&&(ec=i);let t=ec+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function yu(i){return i*ts}function Su(i){return i*os}function bu(i){return(i&i-1)===0&&i!==0}function wu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Eu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Tu(i,t,e,n,r){const s=Math.cos,o=Math.sin,a=s(e/2),l=o(e/2),c=s((t+n)/2),f=o((t+n)/2),u=s((t-n)/2),h=o((t-n)/2),d=s((n-t)/2),g=o((n-t)/2);switch(r){case"XYX":i.set(a*f,l*u,l*h,a*c);break;case"YZY":i.set(l*h,a*f,l*u,a*c);break;case"ZXZ":i.set(l*u,l*h,a*f,a*c);break;case"XZX":i.set(a*f,l*g,l*d,a*c);break;case"YXY":i.set(l*d,a*f,l*g,a*c);break;case"ZYZ":i.set(l*g,l*d,a*f,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function mr(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ze(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Fn={DEG2RAD:ts,RAD2DEG:os,generateUUID:Pr,clamp:jt,euclideanModulo:Ta,mapLinear:fu,inverseLerp:hu,lerp:es,damp:du,pingpong:pu,smoothstep:mu,smootherstep:gu,randInt:_u,randFloat:vu,randFloatSpread:xu,seededRandom:Mu,degToRad:yu,radToDeg:Su,isPowerOfTwo:bu,ceilPowerOfTwo:wu,floorPowerOfTwo:Eu,setQuaternionFromProperEuler:Tu,normalize:Ze,denormalize:mr};class Kt{constructor(t=0,e=0){Kt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6],this.y=r[1]*e+r[4]*n+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),r=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*r+t.x,this.y=s*r+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class bi{constructor(t=0,e=0,n=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=r}static slerpFlat(t,e,n,r,s,o,a){let l=n[r+0],c=n[r+1],f=n[r+2],u=n[r+3];const h=s[o+0],d=s[o+1],g=s[o+2],_=s[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=f,t[e+3]=u;return}if(a===1){t[e+0]=h,t[e+1]=d,t[e+2]=g,t[e+3]=_;return}if(u!==_||l!==h||c!==d||f!==g){let m=1-a;const p=l*h+c*d+f*g+u*_,M=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){const b=Math.sqrt(S),y=Math.atan2(b,p*M);m=Math.sin(m*y)/b,a=Math.sin(a*y)/b}const v=a*M;if(l=l*m+h*v,c=c*m+d*v,f=f*m+g*v,u=u*m+_*v,m===1-a){const b=1/Math.sqrt(l*l+c*c+f*f+u*u);l*=b,c*=b,f*=b,u*=b}}t[e]=l,t[e+1]=c,t[e+2]=f,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,r,s,o){const a=n[r],l=n[r+1],c=n[r+2],f=n[r+3],u=s[o],h=s[o+1],d=s[o+2],g=s[o+3];return t[e]=a*g+f*u+l*d-c*h,t[e+1]=l*g+f*h+c*u-a*d,t[e+2]=c*g+f*d+a*h-l*u,t[e+3]=f*g-a*u-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,r){return this._x=t,this._y=e,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,r=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),f=a(r/2),u=a(s/2),h=l(n/2),d=l(r/2),g=l(s/2);switch(o){case"XYZ":this._x=h*f*u+c*d*g,this._y=c*d*u-h*f*g,this._z=c*f*g+h*d*u,this._w=c*f*u-h*d*g;break;case"YXZ":this._x=h*f*u+c*d*g,this._y=c*d*u-h*f*g,this._z=c*f*g-h*d*u,this._w=c*f*u+h*d*g;break;case"ZXY":this._x=h*f*u-c*d*g,this._y=c*d*u+h*f*g,this._z=c*f*g+h*d*u,this._w=c*f*u-h*d*g;break;case"ZYX":this._x=h*f*u-c*d*g,this._y=c*d*u+h*f*g,this._z=c*f*g-h*d*u,this._w=c*f*u+h*d*g;break;case"YZX":this._x=h*f*u+c*d*g,this._y=c*d*u+h*f*g,this._z=c*f*g-h*d*u,this._w=c*f*u-h*d*g;break;case"XZY":this._x=h*f*u-c*d*g,this._y=c*d*u-h*f*g,this._z=c*f*g+h*d*u,this._w=c*f*u+h*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,r=Math.sin(n);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],r=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],f=e[6],u=e[10],h=n+a+u;if(h>0){const d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(f-l)*d,this._y=(s-c)*d,this._z=(o-r)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(f-l)/d,this._x=.25*d,this._y=(r+o)/d,this._z=(s+c)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(s-c)/d,this._x=(r+o)/d,this._y=.25*d,this._z=(l+f)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(o-r)/d,this._x=(s+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const r=Math.min(1,e/n);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,r=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,f=e._w;return this._x=n*f+o*a+r*c-s*l,this._y=r*f+o*l+s*a-n*c,this._z=s*f+o*c+n*l-r*a,this._w=o*f-n*a-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,r=this._y,s=this._z,o=this._w;let a=o*t._w+n*t._x+r*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=r,this._z=s,this;const l=1-a*a;if(l<=Number.EPSILON){const d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*r+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}const c=Math.sqrt(l),f=Math.atan2(c,a),u=Math.sin((1-e)*f)/c,h=Math.sin(e*f)/c;return this._w=o*u+this._w*h,this._x=n*u+this._x*h,this._y=r*u+this._y*h,this._z=s*u+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class O{constructor(t=0,e=0,n=0){O.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(nc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(nc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*r,this.y=s[1]*e+s[4]*n+s[7]*r,this.z=s[2]*e+s[5]*n+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,r=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*r-a*n),f=2*(a*e-s*r),u=2*(s*n-o*e);return this.x=e+l*c+o*u-a*f,this.y=n+l*f+a*c-s*u,this.z=r+l*u+s*f-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*r,this.y=s[1]*e+s[5]*n+s[9]*r,this.z=s[2]*e+s[6]*n+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,r=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=r*l-s*a,this.y=s*o-n*l,this.z=n*a-r*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Eo.copy(this).projectOnVector(t),this.sub(Eo)}reflect(t){return this.sub(Eo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,r=this.z-t.z;return e*e+n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const r=Math.sin(e)*t;return this.x=r*Math.sin(n),this.y=Math.cos(e)*t,this.z=r*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Eo=new O,nc=new bi;class qt{constructor(t,e,n,r,s,o,a,l,c){qt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,o,a,l,c)}set(t,e,n,r,s,o,a,l,c){const f=this.elements;return f[0]=t,f[1]=r,f[2]=a,f[3]=e,f[4]=s,f[5]=l,f[6]=n,f[7]=o,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],f=n[4],u=n[7],h=n[2],d=n[5],g=n[8],_=r[0],m=r[3],p=r[6],M=r[1],S=r[4],v=r[7],b=r[2],y=r[5],E=r[8];return s[0]=o*_+a*M+l*b,s[3]=o*m+a*S+l*y,s[6]=o*p+a*v+l*E,s[1]=c*_+f*M+u*b,s[4]=c*m+f*S+u*y,s[7]=c*p+f*v+u*E,s[2]=h*_+d*M+g*b,s[5]=h*m+d*S+g*y,s[8]=h*p+d*v+g*E,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8];return e*o*f-e*a*c-n*s*f+n*a*l+r*s*c-r*o*l}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8],u=f*o-a*c,h=a*l-f*s,d=c*s-o*l,g=e*u+n*h+r*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(r*c-f*n)*_,t[2]=(a*n-r*o)*_,t[3]=h*_,t[4]=(f*e-r*l)*_,t[5]=(r*s-a*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(o*e-n*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,r,s,o,a){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-r*c,r*l,-r*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(To.makeScale(t,e)),this}rotate(t){return this.premultiply(To.makeRotation(-t)),this}translate(t,e){return this.premultiply(To.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<9;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const To=new qt;function yl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ro(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Au(){const i=ro("canvas");return i.style.display="block",i}const ic={};function as(i){i in ic||(ic[i]=!0,console.warn(i))}function Ru(i,t,e){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}const rc=new qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),sc=new qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Cu(){const i={enabled:!0,workingColorSpace:wr,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===ce&&(r.r=si(r.r),r.g=si(r.g),r.b=si(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ce&&(r.r=Mr(r.r),r.g=Mr(r.g),r.b=Mr(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===""?io:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return as("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return as("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(r,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[wr]:{primaries:t,whitePoint:n,transfer:io,toXYZ:rc,fromXYZ:sc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:t,whitePoint:n,transfer:ce,toXYZ:rc,fromXYZ:sc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),i}const ee=Cu();function si(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Mr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Zi;class Pu{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Zi===void 0&&(Zi=ro("canvas")),Zi.width=t.width,Zi.height=t.height;const r=Zi.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),n=Zi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ro("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const r=n.getImageData(0,0,t.width,t.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=si(s[o]/255)*255;return n.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(si(e[n]/255)*255):e[n]=si(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Du=0;class Aa{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=Pr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Ao(r[o].image)):s.push(Ao(r[o]))}else s=Ao(r);n.url=s}return e||(t.images[this.uuid]=n),n}}function Ao(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Pu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Lu=0;const Ro=new O;class Ye extends Cr{constructor(t=Ye.DEFAULT_IMAGE,e=Ye.DEFAULT_MAPPING,n=1001,r=1001,s=1006,o=1008,a=1023,l=1009,c=Ye.DEFAULT_ANISOTROPY,f=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Lu++}),this.uuid=Pr(),this.name="",this.source=new Aa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Kt(0,0),this.repeat=new Kt(1,1),this.center=new Kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ro).x}get height(){return this.source.getSize(Ro).y}get depth(){return this.source.getSize(Ro).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1e3:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1e3:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ye.DEFAULT_IMAGE=null;Ye.DEFAULT_MAPPING=300;Ye.DEFAULT_ANISOTROPY=1;class ye{constructor(t=0,e=0,n=0,r=1){ye.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,r){return this.x=t,this.y=e,this.z=n,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*r+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,r,s;const l=t.elements,c=l[0],f=l[4],u=l[8],h=l[1],d=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(f-h)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(f+h)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,v=(d+1)/2,b=(p+1)/2,y=(f+h)/4,E=(u+_)/4,T=(g+m)/4;return S>v&&S>b?S<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(S),r=y/n,s=E/n):v>b?v<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(v),n=y/r,s=T/r):b<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(b),n=E/s,r=T/s),this.set(n,r,s,e),this}let M=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(h-f)*(h-f));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(u-_)/M,this.z=(h-f)/M,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this.w=jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this.w=jt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Iu extends Cr{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ye(0,0,t,e),this.scissorTest=!1,this.viewport=new ye(0,0,t,e);const r={width:t,height:e,depth:n.depth},s=new Ye(r);this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const r=Object.assign({},t.textures[e].image);this.textures[e].source=new Aa(r)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Si extends Iu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Sl extends Ye{constructor(t=null,e=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Uu extends Ye{constructor(t=null,e=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Yi{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(En.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(En.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=En.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,En):En.fromBufferAttribute(s,o),En.applyMatrix4(t.matrixWorld),this.expandByPoint(En);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ms.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ms.copy(n.boundingBox)),Ms.applyMatrix4(t.matrixWorld),this.union(Ms)}const r=t.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,En),En.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Nr),ys.subVectors(this.max,Nr),Ji.subVectors(t.a,Nr),Qi.subVectors(t.b,Nr),tr.subVectors(t.c,Nr),ui.subVectors(Qi,Ji),fi.subVectors(tr,Qi),Ai.subVectors(Ji,tr);let e=[0,-ui.z,ui.y,0,-fi.z,fi.y,0,-Ai.z,Ai.y,ui.z,0,-ui.x,fi.z,0,-fi.x,Ai.z,0,-Ai.x,-ui.y,ui.x,0,-fi.y,fi.x,0,-Ai.y,Ai.x,0];return!Co(e,Ji,Qi,tr,ys)||(e=[1,0,0,0,1,0,0,0,1],!Co(e,Ji,Qi,tr,ys))?!1:(Ss.crossVectors(ui,fi),e=[Ss.x,Ss.y,Ss.z],Co(e,Ji,Qi,tr,ys))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,En).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(En).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const qn=[new O,new O,new O,new O,new O,new O,new O,new O],En=new O,Ms=new Yi,Ji=new O,Qi=new O,tr=new O,ui=new O,fi=new O,Ai=new O,Nr=new O,ys=new O,Ss=new O,Ri=new O;function Co(i,t,e,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){Ri.fromArray(i,s);const a=r.x*Math.abs(Ri.x)+r.y*Math.abs(Ri.y)+r.z*Math.abs(Ri.z),l=t.dot(Ri),c=e.dot(Ri),f=n.dot(Ri);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>a)return!1}return!0}const Fu=new Yi,Br=new O,Po=new O;class Dr{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Fu.setFromPoints(t).getCenter(n);let r=0;for(let s=0,o=t.length;s<o;s++)r=Math.max(r,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Br.subVectors(t,this.center);const e=Br.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),r=(n-this.radius)*.5;this.center.addScaledVector(Br,r/n),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Po.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Br.copy(t.center).add(Po)),this.expandByPoint(Br.copy(t.center).sub(Po))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const $n=new O,Do=new O,bs=new O,hi=new O,Lo=new O,ws=new O,Io=new O;class Nu{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,$n)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=$n.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):($n.copy(this.origin).addScaledVector(this.direction,e),$n.distanceToSquared(t))}distanceSqToSegment(t,e,n,r){Do.copy(t).add(e).multiplyScalar(.5),bs.copy(e).sub(t).normalize(),hi.copy(this.origin).sub(Do);const s=t.distanceTo(e)*.5,o=-this.direction.dot(bs),a=hi.dot(this.direction),l=-hi.dot(bs),c=hi.lengthSq(),f=Math.abs(1-o*o);let u,h,d,g;if(f>0)if(u=o*l-a,h=o*a-l,g=s*f,u>=0)if(h>=-g)if(h<=g){const _=1/f;u*=_,h*=_,d=u*(u+o*h+2*a)+h*(o*u+h+2*l)+c}else h=s,u=Math.max(0,-(o*h+a)),d=-u*u+h*(h+2*l)+c;else h=-s,u=Math.max(0,-(o*h+a)),d=-u*u+h*(h+2*l)+c;else h<=-g?(u=Math.max(0,-(-o*s+a)),h=u>0?-s:Math.min(Math.max(-s,-l),s),d=-u*u+h*(h+2*l)+c):h<=g?(u=0,h=Math.min(Math.max(-s,-l),s),d=h*(h+2*l)+c):(u=Math.max(0,-(o*s+a)),h=u>0?s:Math.min(Math.max(-s,-l),s),d=-u*u+h*(h+2*l)+c);else h=o>0?-s:s,u=Math.max(0,-(o*h+a)),d=-u*u+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Do).addScaledVector(bs,h),d}intersectSphere(t,e){$n.subVectors(t.center,this.origin);const n=$n.dot(this.direction),r=$n.dot($n)-n*n,s=t.radius*t.radius;if(r>s)return null;const o=Math.sqrt(s-r),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,r,s,o,a,l;const c=1/this.direction.x,f=1/this.direction.y,u=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,r=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,r=(t.min.x-h.x)*c),f>=0?(s=(t.min.y-h.y)*f,o=(t.max.y-h.y)*f):(s=(t.max.y-h.y)*f,o=(t.min.y-h.y)*f),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(t.min.z-h.z)*u,l=(t.max.z-h.z)*u):(a=(t.max.z-h.z)*u,l=(t.min.z-h.z)*u),n>l||a>r)||((a>n||n!==n)&&(n=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,e)}intersectsBox(t){return this.intersectBox(t,$n)!==null}intersectTriangle(t,e,n,r,s){Lo.subVectors(e,t),ws.subVectors(n,t),Io.crossVectors(Lo,ws);let o=this.direction.dot(Io),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;hi.subVectors(this.origin,t);const l=a*this.direction.dot(ws.crossVectors(hi,ws));if(l<0)return null;const c=a*this.direction.dot(Lo.cross(hi));if(c<0||l+c>o)return null;const f=-a*hi.dot(Io);return f<0?null:this.at(f/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ne{constructor(t,e,n,r,s,o,a,l,c,f,u,h,d,g,_,m){ne.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,o,a,l,c,f,u,h,d,g,_,m)}set(t,e,n,r,s,o,a,l,c,f,u,h,d,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=r,p[1]=s,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=f,p[10]=u,p[14]=h,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ne().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,r=1/er.setFromMatrixColumn(t,0).length(),s=1/er.setFromMatrixColumn(t,1).length(),o=1/er.setFromMatrixColumn(t,2).length();return e[0]=n[0]*r,e[1]=n[1]*r,e[2]=n[2]*r,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,r=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(r),c=Math.sin(r),f=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){const h=o*f,d=o*u,g=a*f,_=a*u;e[0]=l*f,e[4]=-l*u,e[8]=c,e[1]=d+g*c,e[5]=h-_*c,e[9]=-a*l,e[2]=_-h*c,e[6]=g+d*c,e[10]=o*l}else if(t.order==="YXZ"){const h=l*f,d=l*u,g=c*f,_=c*u;e[0]=h+_*a,e[4]=g*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*f,e[9]=-a,e[2]=d*a-g,e[6]=_+h*a,e[10]=o*l}else if(t.order==="ZXY"){const h=l*f,d=l*u,g=c*f,_=c*u;e[0]=h-_*a,e[4]=-o*u,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*f,e[9]=_-h*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const h=o*f,d=o*u,g=a*f,_=a*u;e[0]=l*f,e[4]=g*c-d,e[8]=h*c+_,e[1]=l*u,e[5]=_*c+h,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const h=o*l,d=o*c,g=a*l,_=a*c;e[0]=l*f,e[4]=_-h*u,e[8]=g*u+d,e[1]=u,e[5]=o*f,e[9]=-a*f,e[2]=-c*f,e[6]=d*u+g,e[10]=h-_*u}else if(t.order==="XZY"){const h=o*l,d=o*c,g=a*l,_=a*c;e[0]=l*f,e[4]=-u,e[8]=c*f,e[1]=h*u+_,e[5]=o*f,e[9]=d*u-g,e[2]=g*u-d,e[6]=a*f,e[10]=_*u+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Bu,t,Ou)}lookAt(t,e,n){const r=this.elements;return an.subVectors(t,e),an.lengthSq()===0&&(an.z=1),an.normalize(),di.crossVectors(n,an),di.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),di.crossVectors(n,an)),di.normalize(),Es.crossVectors(an,di),r[0]=di.x,r[4]=Es.x,r[8]=an.x,r[1]=di.y,r[5]=Es.y,r[9]=an.y,r[2]=di.z,r[6]=Es.z,r[10]=an.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],f=n[1],u=n[5],h=n[9],d=n[13],g=n[2],_=n[6],m=n[10],p=n[14],M=n[3],S=n[7],v=n[11],b=n[15],y=r[0],E=r[4],T=r[8],w=r[12],x=r[1],A=r[5],C=r[9],U=r[13],z=r[2],B=r[6],I=r[10],G=r[14],N=r[3],D=r[7],V=r[11],$=r[15];return s[0]=o*y+a*x+l*z+c*N,s[4]=o*E+a*A+l*B+c*D,s[8]=o*T+a*C+l*I+c*V,s[12]=o*w+a*U+l*G+c*$,s[1]=f*y+u*x+h*z+d*N,s[5]=f*E+u*A+h*B+d*D,s[9]=f*T+u*C+h*I+d*V,s[13]=f*w+u*U+h*G+d*$,s[2]=g*y+_*x+m*z+p*N,s[6]=g*E+_*A+m*B+p*D,s[10]=g*T+_*C+m*I+p*V,s[14]=g*w+_*U+m*G+p*$,s[3]=M*y+S*x+v*z+b*N,s[7]=M*E+S*A+v*B+b*D,s[11]=M*T+S*C+v*I+b*V,s[15]=M*w+S*U+v*G+b*$,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],r=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],f=t[2],u=t[6],h=t[10],d=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+s*l*u-r*c*u-s*a*h+n*c*h+r*a*d-n*l*d)+_*(+e*l*d-e*c*h+s*o*h-r*o*d+r*c*f-s*l*f)+m*(+e*c*u-e*a*d-s*o*u+n*o*d+s*a*f-n*c*f)+p*(-r*a*f-e*l*u+e*a*h+r*o*u-n*o*h+n*l*f)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8],u=t[9],h=t[10],d=t[11],g=t[12],_=t[13],m=t[14],p=t[15],M=u*m*c-_*h*c+_*l*d-a*m*d-u*l*p+a*h*p,S=g*h*c-f*m*c-g*l*d+o*m*d+f*l*p-o*h*p,v=f*_*c-g*u*c+g*a*d-o*_*d-f*a*p+o*u*p,b=g*u*l-f*_*l-g*a*h+o*_*h+f*a*m-o*u*m,y=e*M+n*S+r*v+s*b;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/y;return t[0]=M*E,t[1]=(_*h*s-u*m*s-_*r*d+n*m*d+u*r*p-n*h*p)*E,t[2]=(a*m*s-_*l*s+_*r*c-n*m*c-a*r*p+n*l*p)*E,t[3]=(u*l*s-a*h*s-u*r*c+n*h*c+a*r*d-n*l*d)*E,t[4]=S*E,t[5]=(f*m*s-g*h*s+g*r*d-e*m*d-f*r*p+e*h*p)*E,t[6]=(g*l*s-o*m*s-g*r*c+e*m*c+o*r*p-e*l*p)*E,t[7]=(o*h*s-f*l*s+f*r*c-e*h*c-o*r*d+e*l*d)*E,t[8]=v*E,t[9]=(g*u*s-f*_*s-g*n*d+e*_*d+f*n*p-e*u*p)*E,t[10]=(o*_*s-g*a*s+g*n*c-e*_*c-o*n*p+e*a*p)*E,t[11]=(f*a*s-o*u*s-f*n*c+e*u*c+o*n*d-e*a*d)*E,t[12]=b*E,t[13]=(f*_*r-g*u*r+g*n*h-e*_*h-f*n*m+e*u*m)*E,t[14]=(g*a*r-o*_*r-g*n*l+e*_*l+o*n*m-e*a*m)*E,t[15]=(o*u*r-f*a*r+f*n*l-e*u*l-o*n*h+e*a*h)*E,this}scale(t){const e=this.elements,n=t.x,r=t.y,s=t.z;return e[0]*=n,e[4]*=r,e[8]*=s,e[1]*=n,e[5]*=r,e[9]*=s,e[2]*=n,e[6]*=r,e[10]*=s,e[3]*=n,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,r))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),r=Math.sin(e),s=1-n,o=t.x,a=t.y,l=t.z,c=s*o,f=s*a;return this.set(c*o+n,c*a-r*l,c*l+r*a,0,c*a+r*l,f*a+n,f*l-r*o,0,c*l-r*a,f*l+r*o,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,r,s,o){return this.set(1,n,s,0,t,1,o,0,e,r,1,0,0,0,0,1),this}compose(t,e,n){const r=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,f=o+o,u=a+a,h=s*c,d=s*f,g=s*u,_=o*f,m=o*u,p=a*u,M=l*c,S=l*f,v=l*u,b=n.x,y=n.y,E=n.z;return r[0]=(1-(_+p))*b,r[1]=(d+v)*b,r[2]=(g-S)*b,r[3]=0,r[4]=(d-v)*y,r[5]=(1-(h+p))*y,r[6]=(m+M)*y,r[7]=0,r[8]=(g+S)*E,r[9]=(m-M)*E,r[10]=(1-(h+_))*E,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,n){const r=this.elements;let s=er.set(r[0],r[1],r[2]).length();const o=er.set(r[4],r[5],r[6]).length(),a=er.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],Tn.copy(this);const c=1/s,f=1/o,u=1/a;return Tn.elements[0]*=c,Tn.elements[1]*=c,Tn.elements[2]*=c,Tn.elements[4]*=f,Tn.elements[5]*=f,Tn.elements[6]*=f,Tn.elements[8]*=u,Tn.elements[9]*=u,Tn.elements[10]*=u,e.setFromRotationMatrix(Tn),n.x=s,n.y=o,n.z=a,this}makePerspective(t,e,n,r,s,o,a=2e3,l=!1){const c=this.elements,f=2*s/(e-t),u=2*s/(n-r),h=(e+t)/(e-t),d=(n+r)/(n-r);let g,_;if(l)g=s/(o-s),_=o*s/(o-s);else if(a===2e3)g=-(o+s)/(o-s),_=-2*o*s/(o-s);else if(a===2001)g=-o/(o-s),_=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,r,s,o,a=2e3,l=!1){const c=this.elements,f=2/(e-t),u=2/(n-r),h=-(e+t)/(e-t),d=-(n+r)/(n-r);let g,_;if(l)g=1/(o-s),_=o/(o-s);else if(a===2e3)g=-2/(o-s),_=-(o+s)/(o-s);else if(a===2001)g=-1/(o-s),_=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<16;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const er=new O,Tn=new ne,Bu=new O(0,0,0),Ou=new O(1,1,1),di=new O,Es=new O,an=new O,oc=new ne,ac=new bi;class Nn{constructor(t=0,e=0,n=0,r=Nn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,r=this._order){return this._x=t,this._y=e,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const r=t.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],f=r[9],u=r[2],h=r[6],d=r[10];switch(e){case"XYZ":this._y=Math.asin(jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(jt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-jt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-f,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return oc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(oc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ac.setFromEuler(this),this.setFromQuaternion(ac,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Nn.DEFAULT_ORDER="XYZ";class bl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let zu=0;const cc=new O,nr=new bi,Yn=new ne,Ts=new O,Or=new O,ku=new O,Gu=new bi,lc=new O(1,0,0),uc=new O(0,1,0),fc=new O(0,0,1),hc={type:"added"},Vu={type:"removed"},ir={type:"childadded",child:null},Uo={type:"childremoved",child:null};class Re extends Cr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=Pr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Re.DEFAULT_UP.clone();const t=new O,e=new Nn,n=new bi,r=new O(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ne},normalMatrix:{value:new qt}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=Re.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Re.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return nr.setFromAxisAngle(t,e),this.quaternion.multiply(nr),this}rotateOnWorldAxis(t,e){return nr.setFromAxisAngle(t,e),this.quaternion.premultiply(nr),this}rotateX(t){return this.rotateOnAxis(lc,t)}rotateY(t){return this.rotateOnAxis(uc,t)}rotateZ(t){return this.rotateOnAxis(fc,t)}translateOnAxis(t,e){return cc.copy(t).applyQuaternion(this.quaternion),this.position.add(cc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(lc,t)}translateY(t){return this.translateOnAxis(uc,t)}translateZ(t){return this.translateOnAxis(fc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Yn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ts.copy(t):Ts.set(t,e,n);const r=this.parent;this.updateWorldMatrix(!0,!1),Or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yn.lookAt(Or,Ts,this.up):Yn.lookAt(Ts,Or,this.up),this.quaternion.setFromRotationMatrix(Yn),r&&(Yn.extractRotation(r.matrixWorld),nr.setFromRotationMatrix(Yn),this.quaternion.premultiply(nr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(hc),ir.child=t,this.dispatchEvent(ir),ir.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Vu),Uo.child=t,this.dispatchEvent(Uo),Uo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Yn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Yn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Yn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(hc),ir.child=t,this.dispatchEvent(ir),ir.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,r=this.children.length;n<r;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,t,ku),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,Gu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){const u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));r.material=a}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];r.animations.push(s(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),f=o(t.images),u=o(t.shapes),h=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),u.length>0&&(n.shapes=u),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=r,n;function o(a){const l=[];for(const c in a){const f=a[c];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const r=t.children[n];this.add(r.clone())}return this}}Re.DEFAULT_UP=new O(0,1,0);Re.DEFAULT_MATRIX_AUTO_UPDATE=!0;Re.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const An=new O,jn=new O,Fo=new O,Kn=new O,rr=new O,sr=new O,dc=new O,No=new O,Bo=new O,Oo=new O,zo=new ye,ko=new ye,Go=new ye;class Dn{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,r){r.subVectors(n,e),An.subVectors(t,e),r.cross(An);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,n,r,s){An.subVectors(r,e),jn.subVectors(n,e),Fo.subVectors(t,e);const o=An.dot(An),a=An.dot(jn),l=An.dot(Fo),c=jn.dot(jn),f=jn.dot(Fo),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;const h=1/u,d=(c*l-a*f)*h,g=(o*f-a*l)*h;return s.set(1-d-g,g,d)}static containsPoint(t,e,n,r){return this.getBarycoord(t,e,n,r,Kn)===null?!1:Kn.x>=0&&Kn.y>=0&&Kn.x+Kn.y<=1}static getInterpolation(t,e,n,r,s,o,a,l){return this.getBarycoord(t,e,n,r,Kn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Kn.x),l.addScaledVector(o,Kn.y),l.addScaledVector(a,Kn.z),l)}static getInterpolatedAttribute(t,e,n,r,s,o){return zo.setScalar(0),ko.setScalar(0),Go.setScalar(0),zo.fromBufferAttribute(t,e),ko.fromBufferAttribute(t,n),Go.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(zo,s.x),o.addScaledVector(ko,s.y),o.addScaledVector(Go,s.z),o}static isFrontFacing(t,e,n,r){return An.subVectors(n,e),jn.subVectors(t,e),An.cross(jn).dot(r)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,r){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,n,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return An.subVectors(this.c,this.b),jn.subVectors(this.a,this.b),An.cross(jn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Dn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Dn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,r,s){return Dn.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}containsPoint(t){return Dn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Dn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,r=this.b,s=this.c;let o,a;rr.subVectors(r,n),sr.subVectors(s,n),No.subVectors(t,n);const l=rr.dot(No),c=sr.dot(No);if(l<=0&&c<=0)return e.copy(n);Bo.subVectors(t,r);const f=rr.dot(Bo),u=sr.dot(Bo);if(f>=0&&u<=f)return e.copy(r);const h=l*u-f*c;if(h<=0&&l>=0&&f<=0)return o=l/(l-f),e.copy(n).addScaledVector(rr,o);Oo.subVectors(t,s);const d=rr.dot(Oo),g=sr.dot(Oo);if(g>=0&&d<=g)return e.copy(s);const _=d*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(sr,a);const m=f*g-d*u;if(m<=0&&u-f>=0&&d-g>=0)return dc.subVectors(s,r),a=(u-f)/(u-f+(d-g)),e.copy(r).addScaledVector(dc,a);const p=1/(m+_+h);return o=_*p,a=h*p,e.copy(n).addScaledVector(rr,o).addScaledVector(sr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const wl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pi={h:0,s:0,l:0},As={h:0,s:0,l:0};function Vo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class xt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=rn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.colorSpaceToWorking(this,e),this}setRGB(t,e,n,r=ee.workingColorSpace){return this.r=t,this.g=e,this.b=n,ee.colorSpaceToWorking(this,r),this}setHSL(t,e,n,r=ee.workingColorSpace){if(t=Ta(t,1),e=jt(e,0,1),n=jt(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=Vo(o,s,t+1/3),this.g=Vo(o,s,t),this.b=Vo(o,s,t-1/3)}return ee.colorSpaceToWorking(this,r),this}setStyle(t,e=rn){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=rn){const n=wl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=si(t.r),this.g=si(t.g),this.b=si(t.b),this}copyLinearToSRGB(t){return this.r=Mr(t.r),this.g=Mr(t.g),this.b=Mr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=rn){return ee.workingToColorSpace(Xe.copy(this),t),Math.round(jt(Xe.r*255,0,255))*65536+Math.round(jt(Xe.g*255,0,255))*256+Math.round(jt(Xe.b*255,0,255))}getHexString(t=rn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.workingToColorSpace(Xe.copy(this),e);const n=Xe.r,r=Xe.g,s=Xe.b,o=Math.max(n,r,s),a=Math.min(n,r,s);let l,c;const f=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=f<=.5?u/(o+a):u/(2-o-a),o){case n:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-n)/u+2;break;case s:l=(n-r)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=f,t}getRGB(t,e=ee.workingColorSpace){return ee.workingToColorSpace(Xe.copy(this),e),t.r=Xe.r,t.g=Xe.g,t.b=Xe.b,t}getStyle(t=rn){ee.workingToColorSpace(Xe.copy(this),t);const e=Xe.r,n=Xe.g,r=Xe.b;return t!==rn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(t,e,n){return this.getHSL(pi),this.setHSL(pi.h+t,pi.s+e,pi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(pi),t.getHSL(As);const n=es(pi.h,As.h,e),r=es(pi.s,As.s,e),s=es(pi.l,As.l,e);return this.setHSL(n,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*r,this.g=s[1]*e+s[4]*n+s[7]*r,this.b=s[2]*e+s[5]*n+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Xe=new xt;xt.NAMES=wl;let Hu=0;class Lr extends Cr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hu++}),this.uuid=Pr(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new xt(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const o=[];for(const a in s){const l=s[a];delete l.metadata,o.push(l)}return o}if(e){const s=r(t.textures),o=r(t.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const r=e.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ir extends Lr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Pe=new O,Rs=new Kt;let Wu=0;class Ce{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Wu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[n+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Rs.fromBufferAttribute(this,e),Rs.applyMatrix3(t),this.setXY(e,Rs.x,Rs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix3(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix4(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyNormalMatrix(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.transformDirection(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=mr(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ze(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=mr(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=mr(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=mr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=mr(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,r){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array),r=Ze(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array),r=Ze(r,this.array),s=Ze(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==35044&&(t.usage=this.usage),t}}class Ra extends Ce{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class El extends Ce{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Ft extends Ce{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Xu=0;const _n=new ne,Ho=new Re,or=new O,cn=new Yi,zr=new Yi,Ne=new O;class se extends Cr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xu++}),this.uuid=Pr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(yl(t)?El:Ra)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new qt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return _n.makeRotationFromQuaternion(t),this.applyMatrix4(_n),this}rotateX(t){return _n.makeRotationX(t),this.applyMatrix4(_n),this}rotateY(t){return _n.makeRotationY(t),this.applyMatrix4(_n),this}rotateZ(t){return _n.makeRotationZ(t),this.applyMatrix4(_n),this}translate(t,e,n){return _n.makeTranslation(t,e,n),this.applyMatrix4(_n),this}scale(t,e,n){return _n.makeScale(t,e,n),this.applyMatrix4(_n),this}lookAt(t){return Ho.lookAt(t),Ho.updateMatrix(),this.applyMatrix4(Ho.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(or).negate(),this.translate(or.x,or.y,or.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let r=0,s=t.length;r<s;r++){const o=t[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ft(n,3))}else{const n=Math.min(t.length,e.count);for(let r=0;r<n;r++){const s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){const s=e[n];cn.setFromBufferAttribute(s),this.morphTargetsRelative?(Ne.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(Ne),Ne.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(Ne)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Dr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const n=this.boundingSphere.center;if(cn.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){const a=e[s];zr.setFromBufferAttribute(a),this.morphTargetsRelative?(Ne.addVectors(cn.min,zr.min),cn.expandByPoint(Ne),Ne.addVectors(cn.max,zr.max),cn.expandByPoint(Ne)):(cn.expandByPoint(zr.min),cn.expandByPoint(zr.max))}cn.getCenter(n);let r=0;for(let s=0,o=t.count;s<o;s++)Ne.fromBufferAttribute(t,s),r=Math.max(r,n.distanceToSquared(Ne));if(e)for(let s=0,o=e.length;s<o;s++){const a=e[s],l=this.morphTargetsRelative;for(let c=0,f=a.count;c<f;c++)Ne.fromBufferAttribute(a,c),l&&(or.fromBufferAttribute(t,c),Ne.add(or)),r=Math.max(r,n.distanceToSquared(Ne))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ce(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let T=0;T<n.count;T++)a[T]=new O,l[T]=new O;const c=new O,f=new O,u=new O,h=new Kt,d=new Kt,g=new Kt,_=new O,m=new O;function p(T,w,x){c.fromBufferAttribute(n,T),f.fromBufferAttribute(n,w),u.fromBufferAttribute(n,x),h.fromBufferAttribute(s,T),d.fromBufferAttribute(s,w),g.fromBufferAttribute(s,x),f.sub(c),u.sub(c),d.sub(h),g.sub(h);const A=1/(d.x*g.y-g.x*d.y);isFinite(A)&&(_.copy(f).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(A),m.copy(u).multiplyScalar(d.x).addScaledVector(f,-g.x).multiplyScalar(A),a[T].add(_),a[w].add(_),a[x].add(_),l[T].add(m),l[w].add(m),l[x].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let T=0,w=M.length;T<w;++T){const x=M[T],A=x.start,C=x.count;for(let U=A,z=A+C;U<z;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const S=new O,v=new O,b=new O,y=new O;function E(T){b.fromBufferAttribute(r,T),y.copy(b);const w=a[T];S.copy(w),S.sub(b.multiplyScalar(b.dot(w))).normalize(),v.crossVectors(y,w);const A=v.dot(l[T])<0?-1:1;o.setXYZW(T,S.x,S.y,S.z,A)}for(let T=0,w=M.length;T<w;++T){const x=M[T],A=x.start,C=x.count;for(let U=A,z=A+C;U<z;U+=3)E(t.getX(U+0)),E(t.getX(U+1)),E(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ce(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);const r=new O,s=new O,o=new O,a=new O,l=new O,c=new O,f=new O,u=new O;if(t)for(let h=0,d=t.count;h<d;h+=3){const g=t.getX(h+0),_=t.getX(h+1),m=t.getX(h+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),f.subVectors(o,s),u.subVectors(r,s),f.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(f),l.add(f),c.add(f),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)r.fromBufferAttribute(e,h+0),s.fromBufferAttribute(e,h+1),o.fromBufferAttribute(e,h+2),f.subVectors(o,s),u.subVectors(r,s),f.cross(u),n.setXYZ(h+0,f.x,f.y,f.z),n.setXYZ(h+1,f.x,f.y,f.z),n.setXYZ(h+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ne.fromBufferAttribute(t,e),Ne.normalize(),t.setXYZ(e,Ne.x,Ne.y,Ne.z)}toNonIndexed(){function t(a,l){const c=a.array,f=a.itemSize,u=a.normalized,h=new c.constructor(l.length*f);let d=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?d=l[_]*a.data.stride+a.offset:d=l[_]*f;for(let p=0;p<f;p++)h[g++]=c[d++]}return new Ce(h,f,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new se,n=this.index.array,r=this.attributes;for(const a in r){const l=r[a],c=t(l,n);e.setAttribute(a,c)}const s=this.morphAttributes;for(const a in s){const l=[],c=s[a];for(let f=0,u=c.length;f<u;f++){const h=c[f],d=t(h,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],f=[];for(let u=0,h=c.length;u<h;u++){const d=c[u];f.push(d.toJSON(t.data))}f.length>0&&(r[l]=f,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const r=t.attributes;for(const c in r){const f=r[c];this.setAttribute(c,f.clone(e))}const s=t.morphAttributes;for(const c in s){const f=[],u=s[c];for(let h=0,d=u.length;h<d;h++)f.push(u[h].clone(e));this.morphAttributes[c]=f}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,f=o.length;c<f;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pc=new ne,Ci=new Nu,Cs=new Dr,mc=new O,Ps=new O,Ds=new O,Ls=new O,Wo=new O,Is=new O,gc=new O,Us=new O;class ge extends Re{constructor(t=new se,e=new Ir){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(r,t);const a=this.morphTargetInfluences;if(s&&a){Is.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const f=a[l],u=s[l];f!==0&&(Wo.fromBufferAttribute(u,t),o?Is.addScaledVector(Wo,f):Is.addScaledVector(Wo.sub(e),f))}e.add(Is)}return e}raycast(t,e){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Cs.copy(n.boundingSphere),Cs.applyMatrix4(s),Ci.copy(t.ray).recast(t.near),!(Cs.containsPoint(Ci.origin)===!1&&(Ci.intersectSphere(Cs,mc)===null||Ci.origin.distanceToSquared(mc)>(t.far-t.near)**2))&&(pc.copy(s).invert(),Ci.copy(t.ray).applyMatrix4(pc),!(n.boundingBox!==null&&Ci.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ci)))}_computeIntersections(t,e,n){let r;const s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,f=s.attributes.uv1,u=s.attributes.normal,h=s.groups,d=s.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=h.length;g<_;g++){const m=h[g],p=o[m.materialIndex],M=Math.max(m.start,d.start),S=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let v=M,b=S;v<b;v+=3){const y=a.getX(v),E=a.getX(v+1),T=a.getX(v+2);r=Fs(this,p,t,n,c,f,u,y,E,T),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const M=a.getX(m),S=a.getX(m+1),v=a.getX(m+2);r=Fs(this,o,t,n,c,f,u,M,S,v),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=h.length;g<_;g++){const m=h[g],p=o[m.materialIndex],M=Math.max(m.start,d.start),S=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let v=M,b=S;v<b;v+=3){const y=v,E=v+1,T=v+2;r=Fs(this,p,t,n,c,f,u,y,E,T),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const M=m,S=m+1,v=m+2;r=Fs(this,o,t,n,c,f,u,M,S,v),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}}}function qu(i,t,e,n,r,s,o,a){let l;if(t.side===1?l=n.intersectTriangle(o,s,r,!0,a):l=n.intersectTriangle(r,s,o,t.side===0,a),l===null)return null;Us.copy(a),Us.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Us);return c<e.near||c>e.far?null:{distance:c,point:Us.clone(),object:i}}function Fs(i,t,e,n,r,s,o,a,l,c){i.getVertexPosition(a,Ps),i.getVertexPosition(l,Ds),i.getVertexPosition(c,Ls);const f=qu(i,t,e,n,Ps,Ds,Ls,gc);if(f){const u=new O;Dn.getBarycoord(gc,Ps,Ds,Ls,u),r&&(f.uv=Dn.getInterpolatedAttribute(r,a,l,c,u,new Kt)),s&&(f.uv1=Dn.getInterpolatedAttribute(s,a,l,c,u,new Kt)),o&&(f.normal=Dn.getInterpolatedAttribute(o,a,l,c,u,new O),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));const h={a,b:l,c,normal:new O,materialIndex:0};Dn.getNormal(Ps,Ds,Ls,h.normal),f.face=h,f.barycoord=u}return f}class wi extends se{constructor(t=1,e=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};const a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);const l=[],c=[],f=[],u=[];let h=0,d=0;g("z","y","x",-1,-1,n,e,t,o,s,0),g("z","y","x",1,-1,n,e,-t,o,s,1),g("x","z","y",1,1,t,n,e,r,o,2),g("x","z","y",1,-1,t,n,-e,r,o,3),g("x","y","z",1,-1,t,e,n,r,s,4),g("x","y","z",-1,-1,t,e,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new Ft(c,3)),this.setAttribute("normal",new Ft(f,3)),this.setAttribute("uv",new Ft(u,2));function g(_,m,p,M,S,v,b,y,E,T,w){const x=v/E,A=b/T,C=v/2,U=b/2,z=y/2,B=E+1,I=T+1;let G=0,N=0;const D=new O;for(let V=0;V<I;V++){const $=V*A-U;for(let nt=0;nt<B;nt++){const Q=nt*x-C;D[_]=Q*M,D[m]=$*S,D[p]=z,c.push(D.x,D.y,D.z),D[_]=0,D[m]=0,D[p]=y>0?1:-1,f.push(D.x,D.y,D.z),u.push(nt/E),u.push(1-V/T),G+=1}}for(let V=0;V<T;V++)for(let $=0;$<E;$++){const nt=h+$+B*V,Q=h+$+B*(V+1),et=h+($+1)+B*(V+1),ht=h+($+1)+B*V;l.push(nt,Q,ht),l.push(Q,et,ht),N+=6}a.addGroup(d,N,w),d+=N,h+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new wi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Er(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const r=i[e][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=r.clone():Array.isArray(r)?t[e][n]=r.slice():t[e][n]=r}}return t}function Je(i){const t={};for(let e=0;e<i.length;e++){const n=Er(i[e]);for(const r in n)t[r]=n[r]}return t}function $u(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Tl(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}const ga={clone:Er,merge:Je};var Yu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ju=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class wn extends Lr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yu,this.fragmentShader=ju,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Er(t.uniforms),this.uniformsGroups=$u(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const o=this.uniforms[r].value;o&&o.isTexture?e.uniforms[r]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[r]={type:"m4",value:o.toArray()}:e.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Al extends Re{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=2e3,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const mi=new O,_c=new Kt,vc=new Kt;class hn extends Al{constructor(t=50,e=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=os*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ts*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return os*2*Math.atan(Math.tan(ts*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(mi.x,mi.y).multiplyScalar(-t/mi.z),mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(mi.x,mi.y).multiplyScalar(-t/mi.z)}getViewSize(t,e){return this.getViewBounds(t,_c,vc),e.subVectors(vc,_c)}setViewOffset(t,e,n,r,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ts*.5*this.fov)/this.zoom,n=2*e,r=this.aspect*n,s=-.5*r;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,e-=o.offsetY*n/c,r*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ar=-90,cr=1;class Ku extends Re{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new hn(ar,cr,t,e);r.layers=this.layers,this.add(r);const s=new hn(ar,cr,t,e);s.layers=this.layers,this.add(s);const o=new hn(ar,cr,t,e);o.layers=this.layers,this.add(o);const a=new hn(ar,cr,t,e);a.layers=this.layers,this.add(a);const l=new hn(ar,cr,t,e);l.layers=this.layers,this.add(l);const c=new hn(ar,cr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,r,s,o,a,l]=e;for(const c of e)this.remove(c);if(t===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,o,a,l,c,f]=this.children,u=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,r),t.render(e,s),t.setRenderTarget(n,1,r),t.render(e,o),t.setRenderTarget(n,2,r),t.render(e,a),t.setRenderTarget(n,3,r),t.render(e,l),t.setRenderTarget(n,4,r),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,r),t.render(e,f),t.setRenderTarget(u,h,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Rl extends Ye{constructor(t=[],e=301,n,r,s,o,a,l,c,f){super(t,e,n,r,s,o,a,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Zu extends Si{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},r=[n,n,n,n,n,n];this.texture=new Rl(r),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new wi(5,5,5),s=new wn({name:"CubemapFromEquirect",uniforms:Er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=e;const o=new ge(r,s),a=e.minFilter;return e.minFilter===1008&&(e.minFilter=1006),new Ku(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,r=!0){const s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,r);t.setRenderTarget(s)}}class ei extends Re{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Ju={type:"move"};class Xo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ei,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ei,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ei,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let r=null,s=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const f=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],h=f.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&h>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(r=e.getPose(t.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Ju)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ei;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class so{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new xt(t),this.density=e}clone(){return new so(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Qu extends Re{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nn,this.environmentIntensity=1,this.environmentRotation=new Nn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ds extends Ye{constructor(t=null,e=1,n=1,r,s,o,a,l,c=1003,f=1003,u,h){super(null,o,a,l,c,f,r,s,u,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class xc extends Ce{constructor(t,e,n,r=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const lr=new ne,Mc=new ne,Ns=[],yc=new Yi,tf=new ne,kr=new ge,Gr=new Dr;class Hn extends ge{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new xc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,tf)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Yi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,lr),yc.copy(t.boundingBox).applyMatrix4(lr),this.boundingBox.union(yc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Dr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,lr),Gr.copy(t.boundingSphere).applyMatrix4(lr),this.boundingSphere.union(Gr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,o=t*s+1;for(let a=0;a<n.length;a++)n[a]=r[o+a]}raycast(t,e){const n=this.matrixWorld,r=this.count;if(kr.geometry=this.geometry,kr.material=this.material,kr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gr.copy(this.boundingSphere),Gr.applyMatrix4(n),t.ray.intersectsSphere(Gr)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,lr),Mc.multiplyMatrices(n,lr),kr.matrixWorld=Mc,kr.raycast(t,Ns);for(let o=0,a=Ns.length;o<a;o++){const l=Ns[o];l.instanceId=s,l.object=this,e.push(l)}Ns.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new xc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ds(new Float32Array(r*this.count),r,this.count,1028,1015));const s=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=r*t;s[l]=a,s.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const qo=new O,ef=new O,nf=new qt;class _i{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,r){return this.normal.set(t,e,n),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const r=qo.subVectors(n,e).cross(ef.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(qo),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||nf.getNormalMatrix(t),r=this.coplanarPoint(qo).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Pi=new Dr,rf=new Kt(.5,.5),Bs=new O;class _o{constructor(t=new _i,e=new _i,n=new _i,r=new _i,s=new _i,o=new _i){this.planes=[t,e,n,r,s,o]}set(t,e,n,r,s,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=2e3,n=!1){const r=this.planes,s=t.elements,o=s[0],a=s[1],l=s[2],c=s[3],f=s[4],u=s[5],h=s[6],d=s[7],g=s[8],_=s[9],m=s[10],p=s[11],M=s[12],S=s[13],v=s[14],b=s[15];if(r[0].setComponents(c-o,d-f,p-g,b-M).normalize(),r[1].setComponents(c+o,d+f,p+g,b+M).normalize(),r[2].setComponents(c+a,d+u,p+_,b+S).normalize(),r[3].setComponents(c-a,d-u,p-_,b-S).normalize(),n)r[4].setComponents(l,h,m,v).normalize(),r[5].setComponents(c-l,d-h,p-m,b-v).normalize();else if(r[4].setComponents(c-l,d-h,p-m,b-v).normalize(),e===2e3)r[5].setComponents(c+l,d+h,p+m,b+v).normalize();else if(e===2001)r[5].setComponents(l,h,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Pi)}intersectsSprite(t){Pi.center.set(0,0,0);const e=rf.distanceTo(t.center);return Pi.radius=.7071067811865476+e,Pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Pi)}intersectsSphere(t){const e=this.planes,n=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const r=e[n];if(Bs.x=r.normal.x>0?t.max.x:t.min.x,Bs.y=r.normal.y>0?t.max.y:t.min.y,Bs.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(Bs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ca extends Ye{constructor(t,e,n,r,s,o,a,l,c){super(t,e,n,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Cl extends Ye{constructor(t,e,n=1014,r,s,o,a=1003,l=1003,c,f=1026,u=1){if(f!==1026&&f!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:t,height:e,depth:u};super(h,r,s,o,a,l,f,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Aa(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Pl extends Ye{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Tr extends se{constructor(t=1,e=1,n=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const f=[],u=[],h=[],d=[];let g=0;const _=[],m=n/2;let p=0;M(),o===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(f),this.setAttribute("position",new Ft(u,3)),this.setAttribute("normal",new Ft(h,3)),this.setAttribute("uv",new Ft(d,2));function M(){const v=new O,b=new O;let y=0;const E=(e-t)/n;for(let T=0;T<=s;T++){const w=[],x=T/s,A=x*(e-t)+t;for(let C=0;C<=r;C++){const U=C/r,z=U*l+a,B=Math.sin(z),I=Math.cos(z);b.x=A*B,b.y=-x*n+m,b.z=A*I,u.push(b.x,b.y,b.z),v.set(B,E,I).normalize(),h.push(v.x,v.y,v.z),d.push(U,1-x),w.push(g++)}_.push(w)}for(let T=0;T<r;T++)for(let w=0;w<s;w++){const x=_[w][T],A=_[w+1][T],C=_[w+1][T+1],U=_[w][T+1];(t>0||w!==0)&&(f.push(x,A,U),y+=3),(e>0||w!==s-1)&&(f.push(A,C,U),y+=3)}c.addGroup(p,y,0),p+=y}function S(v){const b=g,y=new Kt,E=new O;let T=0;const w=v===!0?t:e,x=v===!0?1:-1;for(let C=1;C<=r;C++)u.push(0,m*x,0),h.push(0,x,0),d.push(.5,.5),g++;const A=g;for(let C=0;C<=r;C++){const z=C/r*l+a,B=Math.cos(z),I=Math.sin(z);E.x=w*I,E.y=m*x,E.z=w*B,u.push(E.x,E.y,E.z),h.push(0,x,0),y.x=B*.5+.5,y.y=I*.5*x+.5,d.push(y.x,y.y),g++}for(let C=0;C<r;C++){const U=b+C,z=A+C;v===!0?f.push(z,z+1,U):f.push(z+1,z,U),T+=3}c.addGroup(p,T,v===!0?1:2),p+=T}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tr(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Pa extends Tr{constructor(t=1,e=1,n=32,r=1,s=!1,o=0,a=Math.PI*2){super(0,t,e,n,r,s,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:r,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(t){return new Pa(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Da extends se{constructor(t=[],e=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:r};const s=[],o=[];a(r),c(n),f(),this.setAttribute("position",new Ft(s,3)),this.setAttribute("normal",new Ft(s.slice(),3)),this.setAttribute("uv",new Ft(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const S=new O,v=new O,b=new O;for(let y=0;y<e.length;y+=3)d(e[y+0],S),d(e[y+1],v),d(e[y+2],b),l(S,v,b,M)}function l(M,S,v,b){const y=b+1,E=[];for(let T=0;T<=y;T++){E[T]=[];const w=M.clone().lerp(v,T/y),x=S.clone().lerp(v,T/y),A=y-T;for(let C=0;C<=A;C++)C===0&&T===y?E[T][C]=w:E[T][C]=w.clone().lerp(x,C/A)}for(let T=0;T<y;T++)for(let w=0;w<2*(y-T)-1;w++){const x=Math.floor(w/2);w%2===0?(h(E[T][x+1]),h(E[T+1][x]),h(E[T][x])):(h(E[T][x+1]),h(E[T+1][x+1]),h(E[T+1][x]))}}function c(M){const S=new O;for(let v=0;v<s.length;v+=3)S.x=s[v+0],S.y=s[v+1],S.z=s[v+2],S.normalize().multiplyScalar(M),s[v+0]=S.x,s[v+1]=S.y,s[v+2]=S.z}function f(){const M=new O;for(let S=0;S<s.length;S+=3){M.x=s[S+0],M.y=s[S+1],M.z=s[S+2];const v=m(M)/2/Math.PI+.5,b=p(M)/Math.PI+.5;o.push(v,1-b)}g(),u()}function u(){for(let M=0;M<o.length;M+=6){const S=o[M+0],v=o[M+2],b=o[M+4],y=Math.max(S,v,b),E=Math.min(S,v,b);y>.9&&E<.1&&(S<.2&&(o[M+0]+=1),v<.2&&(o[M+2]+=1),b<.2&&(o[M+4]+=1))}}function h(M){s.push(M.x,M.y,M.z)}function d(M,S){const v=M*3;S.x=t[v+0],S.y=t[v+1],S.z=t[v+2]}function g(){const M=new O,S=new O,v=new O,b=new O,y=new Kt,E=new Kt,T=new Kt;for(let w=0,x=0;w<s.length;w+=9,x+=6){M.set(s[w+0],s[w+1],s[w+2]),S.set(s[w+3],s[w+4],s[w+5]),v.set(s[w+6],s[w+7],s[w+8]),y.set(o[x+0],o[x+1]),E.set(o[x+2],o[x+3]),T.set(o[x+4],o[x+5]),b.copy(M).add(S).add(v).divideScalar(3);const A=m(b);_(y,x+0,M,A),_(E,x+2,S,A),_(T,x+4,v,A)}}function _(M,S,v,b){b<0&&M.x===1&&(o[S]=M.x-1),v.x===0&&v.z===0&&(o[S]=b/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Da(t.vertices,t.indices,t.radius,t.details)}}class sf{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,r=this.getPoint(0),s=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),s+=n.distanceTo(r),e.push(s),r=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let r=0;const s=n.length;let o;e?o=e:o=t*n[s-1];let a=0,l=s-1,c;for(;a<=l;)if(r=Math.floor(a+(l-a)/2),c=n[r]-o,c<0)a=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,n[r]===o)return r/(s-1);const f=n[r],h=n[r+1]-f,d=(o-f)/h;return(r+d)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);const o=this.getPoint(r),a=this.getPoint(s),l=e||(o.isVector2?new Kt:new O);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new O,r=[],s=[],o=[],a=new O,l=new ne;for(let d=0;d<=t;d++){const g=d/t;r[d]=this.getTangentAt(g,new O)}s[0]=new O,o[0]=new O;let c=Number.MAX_VALUE;const f=Math.abs(r[0].x),u=Math.abs(r[0].y),h=Math.abs(r[0].z);f<=c&&(c=f,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),h<=c&&n.set(0,0,1),a.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(r[d-1],r[d]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(jt(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(r[d],s[d])}if(e===!0){let d=Math.acos(jt(s[0].dot(s[t]),-1,1));d/=t,r[0].dot(a.crossVectors(s[0],s[t]))>0&&(d=-d);for(let g=1;g<=t;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],d*g)),o[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}function La(){let i=0,t=0,e=0,n=0;function r(s,o,a,l){i=s,t=a,e=-3*s+3*o-2*a-l,n=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){r(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,f,u){let h=(o-s)/c-(a-s)/(c+f)+(a-o)/f,d=(a-o)/f-(l-o)/(f+u)+(l-a)/u;h*=f,d*=f,r(o,a,h,d)},calc:function(s){const o=s*s,a=o*s;return i+t*s+e*o+n*a}}}const Os=new O,$o=new La,Yo=new La,jo=new La;class oo extends sf{constructor(t=[],e=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=r}getPoint(t,e=new O){const n=e,r=this.points,s=r.length,o=(s-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,f;this.closed||a>0?c=r[(a-1)%s]:(Os.subVectors(r[0],r[1]).add(r[0]),c=Os);const u=r[a%s],h=r[(a+1)%s];if(this.closed||a+2<s?f=r[(a+2)%s]:(Os.subVectors(r[s-1],r[s-2]).add(r[s-1]),f=Os),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(h),d),m=Math.pow(h.distanceToSquared(f),d);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),$o.initNonuniformCatmullRom(c.x,u.x,h.x,f.x,g,_,m),Yo.initNonuniformCatmullRom(c.y,u.y,h.y,f.y,g,_,m),jo.initNonuniformCatmullRom(c.z,u.z,h.z,f.z,g,_,m)}else this.curveType==="catmullrom"&&($o.initCatmullRom(c.x,u.x,h.x,f.x,this.tension),Yo.initCatmullRom(c.y,u.y,h.y,f.y,this.tension),jo.initCatmullRom(c.z,u.z,h.z,f.z,this.tension));return n.set($o.calc(l),Yo.calc(l),jo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const r=t.points[e];this.points.push(new O().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}class ji extends Da{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ji(t.radius,t.detail)}}class Wn extends se{constructor(t=1,e=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:r};const s=t/2,o=e/2,a=Math.floor(n),l=Math.floor(r),c=a+1,f=l+1,u=t/a,h=e/l,d=[],g=[],_=[],m=[];for(let p=0;p<f;p++){const M=p*h-o;for(let S=0;S<c;S++){const v=S*u-s;g.push(v,-M,0),_.push(0,0,1),m.push(S/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<a;M++){const S=M+c*p,v=M+c*(p+1),b=M+1+c*(p+1),y=M+1+c*p;d.push(S,v,y),d.push(v,b,y)}this.setIndex(d),this.setAttribute("position",new Ft(g,3)),this.setAttribute("normal",new Ft(_,3)),this.setAttribute("uv",new Ft(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wn(t.width,t.height,t.widthSegments,t.heightSegments)}}class li extends se{constructor(t=1,e=32,n=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const f=[],u=new O,h=new O,d=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const M=[],S=p/n;let v=0;p===0&&o===0?v=.5/e:p===n&&l===Math.PI&&(v=-.5/e);for(let b=0;b<=e;b++){const y=b/e;u.x=-t*Math.cos(r+y*s)*Math.sin(o+S*a),u.y=t*Math.cos(o+S*a),u.z=t*Math.sin(r+y*s)*Math.sin(o+S*a),g.push(u.x,u.y,u.z),h.copy(u).normalize(),_.push(h.x,h.y,h.z),m.push(y+v,1-S),M.push(c++)}f.push(M)}for(let p=0;p<n;p++)for(let M=0;M<e;M++){const S=f[p][M+1],v=f[p][M],b=f[p+1][M],y=f[p+1][M+1];(p!==0||o>0)&&d.push(S,v,y),(p!==n-1||l<Math.PI)&&d.push(v,b,y)}this.setIndex(d),this.setAttribute("position",new Ft(g,3)),this.setAttribute("normal",new Ft(_,3)),this.setAttribute("uv",new Ft(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new li(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class cs extends se{constructor(t=1,e=.4,n=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:r,arc:s},n=Math.floor(n),r=Math.floor(r);const o=[],a=[],l=[],c=[],f=new O,u=new O,h=new O;for(let d=0;d<=n;d++)for(let g=0;g<=r;g++){const _=g/r*s,m=d/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(_),u.y=(t+e*Math.cos(m))*Math.sin(_),u.z=e*Math.sin(m),a.push(u.x,u.y,u.z),f.x=t*Math.cos(_),f.y=t*Math.sin(_),h.subVectors(u,f).normalize(),l.push(h.x,h.y,h.z),c.push(g/r),c.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=r;g++){const _=(r+1)*d+g-1,m=(r+1)*(d-1)+g-1,p=(r+1)*(d-1)+g,M=(r+1)*d+g;o.push(_,m,M),o.push(m,p,M)}this.setIndex(o),this.setAttribute("position",new Ft(a,3)),this.setAttribute("normal",new Ft(l,3)),this.setAttribute("uv",new Ft(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cs(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class pn extends Lr{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new xt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new xt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class ao extends Lr{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new xt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class of extends Lr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class af extends Lr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Dl extends Re{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new xt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Sc extends Dl{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Re.DEFAULT_UP),this.updateMatrix(),this.groundColor=new xt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ko=new ne,bc=new O,wc=new O;class cf{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Kt(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new _o,this._frameExtents=new Kt(1,1),this._viewportCount=1,this._viewports=[new ye(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;bc.setFromMatrixPosition(t.matrixWorld),e.position.copy(bc),wc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(wc),e.updateMatrixWorld(),Ko.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ko,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ko)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Ll extends Al{constructor(t=-1,e=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-t,o=n+t,a=r+e,l=r-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=f*this.view.offsetY,l=a-f*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class lf extends cf{constructor(){super(new Ll(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ec extends Dl{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Re.DEFAULT_UP),this.updateMatrix(),this.target=new Re,this.shadow=new lf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class uf extends hn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}function Tc(i,t,e,n){const r=ff(n);switch(e){case 1021:return i*t;case 1028:return i*t/r.components*r.byteLength;case 1029:return i*t/r.components*r.byteLength;case 1030:return i*t*2/r.components*r.byteLength;case 1031:return i*t*2/r.components*r.byteLength;case 1022:return i*t*3/r.components*r.byteLength;case 1023:return i*t*4/r.components*r.byteLength;case 1033:return i*t*4/r.components*r.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(t,8)/2;case 36196:case 37492:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case 37496:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ff(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Il(){let i=null,t=!1,e=null,n=null;function r(s,o){e(s,o),n=i.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(r),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function hf(i){const t=new WeakMap;function e(a,l){const c=a.array,f=a.usage,u=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,f),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const f=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,f);else{u.sort((d,g)=>d.start-g.start);let h=0;for(let d=1;d<u.length;d++){const g=u[h],_=u[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++h,u[h]=_)}u.length=h+1;for(let d=0,g=u.length;d<g;d++){const _=u[d];i.bufferSubData(c,_.start*f.BYTES_PER_ELEMENT,f,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const f=t.get(a);(!f||f.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var df=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pf=`#ifdef USE_ALPHAHASH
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
#endif`,mf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_f=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xf=`#ifdef USE_AOMAP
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
#endif`,Mf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,yf=`#ifdef USE_BATCHING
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
#endif`,Sf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ef=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Tf=`#ifdef USE_IRIDESCENCE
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
#endif`,Af=`#ifdef USE_BUMPMAP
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
#endif`,Rf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Cf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Df=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,If=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Uf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ff=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Nf=`#define PI 3.141592653589793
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
} // validated`,Bf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Of=`vec3 transformedNormal = objectNormal;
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
#endif`,zf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Vf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Hf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xf=`#ifdef USE_ENVMAP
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
#endif`,qf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif

#endif`,$f=`#ifdef USE_ENVMAP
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
#endif`,Yf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,jf=`#ifdef USE_ENVMAP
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
#endif`,Kf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,th=`#ifdef USE_GRADIENTMAP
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
}`,eh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,nh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ih=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rh=`uniform bool receiveShadow;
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
#endif`,sh=`#ifdef USE_ENVMAP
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
#endif`,oh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ah=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ch=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,uh=`PhysicalMaterial material;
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
#endif`,fh=`struct PhysicalMaterial {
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
}`,hh=`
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
#endif`,dh=`#if defined( RE_IndirectDiffuse )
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
#endif`,ph=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,gh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_h=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Sh=`#if defined( USE_POINTS_UV )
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
#endif`,bh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Eh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Th=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ah=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rh=`#ifdef USE_MORPHTARGETS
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
#endif`,Ch=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ph=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Dh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Lh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ih=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Uh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Fh=`#ifdef USE_NORMALMAP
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
#endif`,Nh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Oh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,zh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Gh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Vh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Wh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Xh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,qh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,$h=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,jh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Kh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Zh=`float getShadowMask() {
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
}`,Jh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Qh=`#ifdef USE_SKINNING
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
#endif`,td=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ed=`#ifdef USE_SKINNING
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
#endif`,nd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,id=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,od=`#ifdef USE_TRANSMISSION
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
#endif`,ad=`#ifdef USE_TRANSMISSION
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
#endif`,cd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ld=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ud=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const hd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dd=`uniform sampler2D t2D;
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
}`,pd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,md=`#ifdef ENVMAP_TYPE_CUBE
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
}`,gd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_d=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vd=`#include <common>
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
}`,xd=`#if DEPTH_PACKING == 3200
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
}`,Md=`#define DISTANCE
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
}`,yd=`#define DISTANCE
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
}`,Sd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wd=`uniform float scale;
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
}`,Ed=`uniform vec3 diffuse;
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
}`,Td=`#include <common>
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
}`,Ad=`uniform vec3 diffuse;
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
}`,Rd=`#define LAMBERT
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
}`,Cd=`#define LAMBERT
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
}`,Pd=`#define MATCAP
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
}`,Dd=`#define MATCAP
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
}`,Ld=`#define NORMAL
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
}`,Id=`#define NORMAL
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
}`,Ud=`#define PHONG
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
}`,Fd=`#define PHONG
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
}`,Nd=`#define STANDARD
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
}`,Bd=`#define STANDARD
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
}`,Od=`#define TOON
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
}`,zd=`#define TOON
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
}`,kd=`uniform float size;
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
}`,Gd=`uniform vec3 diffuse;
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
}`,Vd=`#include <common>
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
}`,Hd=`uniform vec3 color;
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
}`,Wd=`uniform float rotation;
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
}`,Xd=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:df,alphahash_pars_fragment:pf,alphamap_fragment:mf,alphamap_pars_fragment:gf,alphatest_fragment:_f,alphatest_pars_fragment:vf,aomap_fragment:xf,aomap_pars_fragment:Mf,batching_pars_vertex:yf,batching_vertex:Sf,begin_vertex:bf,beginnormal_vertex:wf,bsdfs:Ef,iridescence_fragment:Tf,bumpmap_pars_fragment:Af,clipping_planes_fragment:Rf,clipping_planes_pars_fragment:Cf,clipping_planes_pars_vertex:Pf,clipping_planes_vertex:Df,color_fragment:Lf,color_pars_fragment:If,color_pars_vertex:Uf,color_vertex:Ff,common:Nf,cube_uv_reflection_fragment:Bf,defaultnormal_vertex:Of,displacementmap_pars_vertex:zf,displacementmap_vertex:kf,emissivemap_fragment:Gf,emissivemap_pars_fragment:Vf,colorspace_fragment:Hf,colorspace_pars_fragment:Wf,envmap_fragment:Xf,envmap_common_pars_fragment:qf,envmap_pars_fragment:$f,envmap_pars_vertex:Yf,envmap_physical_pars_fragment:sh,envmap_vertex:jf,fog_vertex:Kf,fog_pars_vertex:Zf,fog_fragment:Jf,fog_pars_fragment:Qf,gradientmap_pars_fragment:th,lightmap_pars_fragment:eh,lights_lambert_fragment:nh,lights_lambert_pars_fragment:ih,lights_pars_begin:rh,lights_toon_fragment:oh,lights_toon_pars_fragment:ah,lights_phong_fragment:ch,lights_phong_pars_fragment:lh,lights_physical_fragment:uh,lights_physical_pars_fragment:fh,lights_fragment_begin:hh,lights_fragment_maps:dh,lights_fragment_end:ph,logdepthbuf_fragment:mh,logdepthbuf_pars_fragment:gh,logdepthbuf_pars_vertex:_h,logdepthbuf_vertex:vh,map_fragment:xh,map_pars_fragment:Mh,map_particle_fragment:yh,map_particle_pars_fragment:Sh,metalnessmap_fragment:bh,metalnessmap_pars_fragment:wh,morphinstance_vertex:Eh,morphcolor_vertex:Th,morphnormal_vertex:Ah,morphtarget_pars_vertex:Rh,morphtarget_vertex:Ch,normal_fragment_begin:Ph,normal_fragment_maps:Dh,normal_pars_fragment:Lh,normal_pars_vertex:Ih,normal_vertex:Uh,normalmap_pars_fragment:Fh,clearcoat_normal_fragment_begin:Nh,clearcoat_normal_fragment_maps:Bh,clearcoat_pars_fragment:Oh,iridescence_pars_fragment:zh,opaque_fragment:kh,packing:Gh,premultiplied_alpha_fragment:Vh,project_vertex:Hh,dithering_fragment:Wh,dithering_pars_fragment:Xh,roughnessmap_fragment:qh,roughnessmap_pars_fragment:$h,shadowmap_pars_fragment:Yh,shadowmap_pars_vertex:jh,shadowmap_vertex:Kh,shadowmask_pars_fragment:Zh,skinbase_vertex:Jh,skinning_pars_vertex:Qh,skinning_vertex:td,skinnormal_vertex:ed,specularmap_fragment:nd,specularmap_pars_fragment:id,tonemapping_fragment:rd,tonemapping_pars_fragment:sd,transmission_fragment:od,transmission_pars_fragment:ad,uv_pars_fragment:cd,uv_pars_vertex:ld,uv_vertex:ud,worldpos_vertex:fd,background_vert:hd,background_frag:dd,backgroundCube_vert:pd,backgroundCube_frag:md,cube_vert:gd,cube_frag:_d,depth_vert:vd,depth_frag:xd,distanceRGBA_vert:Md,distanceRGBA_frag:yd,equirect_vert:Sd,equirect_frag:bd,linedashed_vert:wd,linedashed_frag:Ed,meshbasic_vert:Td,meshbasic_frag:Ad,meshlambert_vert:Rd,meshlambert_frag:Cd,meshmatcap_vert:Pd,meshmatcap_frag:Dd,meshnormal_vert:Ld,meshnormal_frag:Id,meshphong_vert:Ud,meshphong_frag:Fd,meshphysical_vert:Nd,meshphysical_frag:Bd,meshtoon_vert:Od,meshtoon_frag:zd,points_vert:kd,points_frag:Gd,shadow_vert:Vd,shadow_frag:Hd,sprite_vert:Wd,sprite_frag:Xd},dt={common:{diffuse:{value:new xt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},envMapRotation:{value:new qt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new Kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new xt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new xt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new xt(16777215)},opacity:{value:1},center:{value:new Kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},zn={basic:{uniforms:Je([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:Je([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new xt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:Je([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new xt(0)},specular:{value:new xt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:Je([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new xt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:Je([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new xt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:Je([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:Je([dt.points,dt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:Je([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:Je([dt.common,dt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:Je([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:Je([dt.sprite,dt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:Je([dt.common,dt.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:Je([dt.lights,dt.fog,{color:{value:new xt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};zn.physical={uniforms:Je([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new Kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new xt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new Kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new xt(0)},specularColor:{value:new xt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new Kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const zs={r:0,b:0,g:0},Di=new Nn,qd=new ne;function $d(i,t,e,n,r,s,o){const a=new xt(0);let l=s===!0?0:1,c,f,u=null,h=0,d=null;function g(S){let v=S.isScene===!0?S.background:null;return v&&v.isTexture&&(v=(S.backgroundBlurriness>0?e:t).get(v)),v}function _(S){let v=!1;const b=g(S);b===null?p(a,l):b&&b.isColor&&(p(b,1),v=!0);const y=i.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(S,v){const b=g(v);b&&(b.isCubeTexture||b.mapping===306)?(f===void 0&&(f=new ge(new wi(1,1,1),new wn({name:"BackgroundCubeMaterial",uniforms:Er(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(y,E,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(f)),Di.copy(v.backgroundRotation),Di.x*=-1,Di.y*=-1,Di.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),f.material.uniforms.envMap.value=b,f.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(qd.makeRotationFromEuler(Di)),f.material.toneMapped=ee.getTransfer(b.colorSpace)!==ce,(u!==b||h!==b.version||d!==i.toneMapping)&&(f.material.needsUpdate=!0,u=b,h=b.version,d=i.toneMapping),f.layers.enableAll(),S.unshift(f,f.geometry,f.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new ge(new Wn(2,2),new wn({name:"BackgroundMaterial",uniforms:Er(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=ee.getTransfer(b.colorSpace)!==ce,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||h!==b.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=b,h=b.version,d=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function p(S,v){S.getRGB(zs,Tl(i)),n.buffers.color.setClear(zs.r,zs.g,zs.b,v,o)}function M(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(S,v=1){a.set(S),l=v,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,p(a,l)},render:_,addToRenderList:m,dispose:M}}function Yd(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=h(null);let s=r,o=!1;function a(x,A,C,U,z){let B=!1;const I=u(U,C,A);s!==I&&(s=I,c(s.object)),B=d(x,U,C,z),B&&g(x,U,C,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(B||o)&&(o=!1,v(x,A,C,U),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function f(x){return i.deleteVertexArray(x)}function u(x,A,C){const U=C.wireframe===!0;let z=n[x.id];z===void 0&&(z={},n[x.id]=z);let B=z[A.id];B===void 0&&(B={},z[A.id]=B);let I=B[U];return I===void 0&&(I=h(l()),B[U]=I),I}function h(x){const A=[],C=[],U=[];for(let z=0;z<e;z++)A[z]=0,C[z]=0,U[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:C,attributeDivisors:U,object:x,attributes:{},index:null}}function d(x,A,C,U){const z=s.attributes,B=A.attributes;let I=0;const G=C.getAttributes();for(const N in G)if(G[N].location>=0){const V=z[N];let $=B[N];if($===void 0&&(N==="instanceMatrix"&&x.instanceMatrix&&($=x.instanceMatrix),N==="instanceColor"&&x.instanceColor&&($=x.instanceColor)),V===void 0||V.attribute!==$||$&&V.data!==$.data)return!0;I++}return s.attributesNum!==I||s.index!==U}function g(x,A,C,U){const z={},B=A.attributes;let I=0;const G=C.getAttributes();for(const N in G)if(G[N].location>=0){let V=B[N];V===void 0&&(N==="instanceMatrix"&&x.instanceMatrix&&(V=x.instanceMatrix),N==="instanceColor"&&x.instanceColor&&(V=x.instanceColor));const $={};$.attribute=V,V&&V.data&&($.data=V.data),z[N]=$,I++}s.attributes=z,s.attributesNum=I,s.index=U}function _(){const x=s.newAttributes;for(let A=0,C=x.length;A<C;A++)x[A]=0}function m(x){p(x,0)}function p(x,A){const C=s.newAttributes,U=s.enabledAttributes,z=s.attributeDivisors;C[x]=1,U[x]===0&&(i.enableVertexAttribArray(x),U[x]=1),z[x]!==A&&(i.vertexAttribDivisor(x,A),z[x]=A)}function M(){const x=s.newAttributes,A=s.enabledAttributes;for(let C=0,U=A.length;C<U;C++)A[C]!==x[C]&&(i.disableVertexAttribArray(C),A[C]=0)}function S(x,A,C,U,z,B,I){I===!0?i.vertexAttribIPointer(x,A,C,z,B):i.vertexAttribPointer(x,A,C,U,z,B)}function v(x,A,C,U){_();const z=U.attributes,B=C.getAttributes(),I=A.defaultAttributeValues;for(const G in B){const N=B[G];if(N.location>=0){let D=z[G];if(D===void 0&&(G==="instanceMatrix"&&x.instanceMatrix&&(D=x.instanceMatrix),G==="instanceColor"&&x.instanceColor&&(D=x.instanceColor)),D!==void 0){const V=D.normalized,$=D.itemSize,nt=t.get(D);if(nt===void 0)continue;const Q=nt.buffer,et=nt.type,ht=nt.bytesPerElement,q=et===i.INT||et===i.UNSIGNED_INT||D.gpuType===1013;if(D.isInterleavedBufferAttribute){const K=D.data,ct=K.stride,lt=D.offset;if(K.isInstancedInterleavedBuffer){for(let vt=0;vt<N.locationSize;vt++)p(N.location+vt,K.meshPerAttribute);x.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let vt=0;vt<N.locationSize;vt++)m(N.location+vt);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let vt=0;vt<N.locationSize;vt++)S(N.location+vt,$/N.locationSize,et,V,ct*ht,(lt+$/N.locationSize*vt)*ht,q)}else{if(D.isInstancedBufferAttribute){for(let K=0;K<N.locationSize;K++)p(N.location+K,D.meshPerAttribute);x.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=D.meshPerAttribute*D.count)}else for(let K=0;K<N.locationSize;K++)m(N.location+K);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let K=0;K<N.locationSize;K++)S(N.location+K,$/N.locationSize,et,V,$*ht,$/N.locationSize*K*ht,q)}}else if(I!==void 0){const V=I[G];if(V!==void 0)switch(V.length){case 2:i.vertexAttrib2fv(N.location,V);break;case 3:i.vertexAttrib3fv(N.location,V);break;case 4:i.vertexAttrib4fv(N.location,V);break;default:i.vertexAttrib1fv(N.location,V)}}}}M()}function b(){T();for(const x in n){const A=n[x];for(const C in A){const U=A[C];for(const z in U)f(U[z].object),delete U[z];delete A[C]}delete n[x]}}function y(x){if(n[x.id]===void 0)return;const A=n[x.id];for(const C in A){const U=A[C];for(const z in U)f(U[z].object),delete U[z];delete A[C]}delete n[x.id]}function E(x){for(const A in n){const C=n[A];if(C[x.id]===void 0)continue;const U=C[x.id];for(const z in U)f(U[z].object),delete U[z];delete C[x.id]}}function T(){w(),o=!0,s!==r&&(s=r,c(s.object))}function w(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:T,resetDefaultState:w,dispose:b,releaseStatesOfGeometry:y,releaseStatesOfProgram:E,initAttributes:_,enableAttribute:m,disableUnusedAttributes:M}}function jd(i,t,e){let n;function r(c){n=c}function s(c,f){i.drawArrays(n,c,f),e.update(f,n,1)}function o(c,f,u){u!==0&&(i.drawArraysInstanced(n,c,f,u),e.update(f,n,u))}function a(c,f,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,f,0,u);let d=0;for(let g=0;g<u;g++)d+=f[g];e.update(d,n,1)}function l(c,f,u,h){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)o(c[g],f[g],h[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,f,0,h,0,u);let g=0;for(let _=0;_<u;_++)g+=f[_]*h[_];e.update(g,n,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Kd(i,t,e,n){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");r=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(E){return!(E!==1023&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const T=E===1016&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==1009&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==1015&&!T)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const f=l(c);f!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);const u=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=g>0,y=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:v,vertexTextures:b,maxSamples:y}}function Zd(i){const t=this;let e=null,n=0,r=!1,s=!1;const o=new _i,a=new qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,h){const d=u.length!==0||h||n!==0||r;return r=h,n=u.length,d},this.beginShadows=function(){s=!0,f(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,h){e=f(u,h,0)},this.setState=function(u,h,d){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!r||g===null||g.length===0||s&&!m)s?f(null):c();else{const M=s?0:n,S=M*4;let v=p.clippingState||null;l.value=v,v=f(g,h,S,d);for(let b=0;b!==S;++b)v[b]=e[b];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function f(u,h,d,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=d+_*4,M=h.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let S=0,v=d;S!==_;++S,v+=4)o.copy(u[S]).applyMatrix4(M,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Jd(i){let t=new WeakMap;function e(o,a){return a===303?o.mapping=301:a===304&&(o.mapping=302),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===303||a===304)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new Zu(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",r),e(c.texture,o.mapping)}else return null}}return o}function r(o){const a=o.target;a.removeEventListener("dispose",r);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function s(){t=new WeakMap}return{get:n,dispose:s}}const _r=4,Ac=[.125,.215,.35,.446,.526,.582],ki=20,Zo=new Ll,Rc=new xt;let Jo=null,Qo=0,ta=0,ea=!1;const Bi=(1+Math.sqrt(5))/2,ur=1/Bi,Cc=[new O(-Bi,ur,0),new O(Bi,ur,0),new O(-ur,0,Bi),new O(ur,0,Bi),new O(0,Bi,-ur),new O(0,Bi,ur),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)],Qd=new O;class Pc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,r=100,s={}){const{size:o=256,position:a=Qd}=s;Jo=this._renderer.getRenderTarget(),Qo=this._renderer.getActiveCubeFace(),ta=this._renderer.getActiveMipmapLevel(),ea=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,r,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ic(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Jo,Qo,ta),this._renderer.xr.enabled=ea,t.scissorTest=!1,ks(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===301||t.mapping===302?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Jo=this._renderer.getRenderTarget(),Qo=this._renderer.getActiveCubeFace(),ta=this._renderer.getActiveMipmapLevel(),ea=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:wr,depthBuffer:!1},r=Dc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Dc(t,e,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tp(s)),this._blurMaterial=ep(s,t,e)}return r}_compileMaterial(t){const e=new ge(this._lodPlanes[0],t);this._renderer.compile(e,Zo)}_sceneToCubeUV(t,e,n,r,s){const l=new hn(90,1,e,n),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,d=u.toneMapping;u.getClearColor(Rc),u.toneMapping=0,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(r),u.clearDepth(),u.setRenderTarget(null));const _=new Ir({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),m=new ge(new wi,_);let p=!1;const M=t.background;M?M.isColor&&(_.color.copy(M),t.background=null,p=!0):(_.color.copy(Rc),p=!0);for(let S=0;S<6;S++){const v=S%3;v===0?(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+f[S],s.y,s.z)):v===1?(l.up.set(0,0,c[S]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+f[S],s.z)):(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+f[S]));const b=this._cubeSize;ks(r,v*b,S>2?b:0,b,b),u.setRenderTarget(r),p&&u.render(m,l),u.render(t,l)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=d,u.autoClear=h,t.background=M}_textureToCubeUV(t,e){const n=this._renderer,r=t.mapping===301||t.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ic()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lc());const s=r?this._cubemapMaterial:this._equirectMaterial,o=new ge(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;const l=this._cubeSize;ks(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Zo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Cc[(r-s-1)%Cc.length];this._blur(t,s-1,s,o,a)}e.autoClear=n}_blur(t,e,n,r,s){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,r,"latitudinal",s),this._halfBlur(o,t,n,n,r,"longitudinal",s)}_halfBlur(t,e,n,r,s,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const f=3,u=new ge(this._lodPlanes[r],c),h=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*ki-1),_=s/g,m=isFinite(s)?1+Math.floor(f*_):ki;m>ki&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ki}`);const p=[];let M=0;for(let E=0;E<ki;++E){const T=E/_,w=Math.exp(-T*T/2);p.push(w),E===0?M+=w:E<m&&(M+=2*w)}for(let E=0;E<p.length;E++)p[E]=p[E]/M;h.envMap.value=t.texture,h.samples.value=m,h.weights.value=p,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);const{_lodMax:S}=this;h.dTheta.value=g,h.mipInt.value=S-n;const v=this._sizeLods[r],b=3*v*(r>S-_r?r-S+_r:0),y=4*(this._cubeSize-v);ks(e,b,y,3*v,2*v),l.setRenderTarget(e),l.render(u,Zo)}}function tp(i){const t=[],e=[],n=[];let r=i;const s=i-_r+1+Ac.length;for(let o=0;o<s;o++){const a=Math.pow(2,r);e.push(a);let l=1/a;o>i-_r?l=Ac[o-i+_r-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),f=-c,u=1+c,h=[f,f,u,f,u,u,f,f,u,u,f,u],d=6,g=6,_=3,m=2,p=1,M=new Float32Array(_*g*d),S=new Float32Array(m*g*d),v=new Float32Array(p*g*d);for(let y=0;y<d;y++){const E=y%3*2/3-1,T=y>2?0:-1,w=[E,T,0,E+2/3,T,0,E+2/3,T+1,0,E,T,0,E+2/3,T+1,0,E,T+1,0];M.set(w,_*g*y),S.set(h,m*g*y);const x=[y,y,y,y,y,y];v.set(x,p*g*y)}const b=new se;b.setAttribute("position",new Ce(M,_)),b.setAttribute("uv",new Ce(S,m)),b.setAttribute("faceIndex",new Ce(v,p)),t.push(b),r>_r&&r--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Dc(i,t,e){const n=new Si(i,t,e);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ks(i,t,e,n,r){i.viewport.set(t,e,n,r),i.scissor.set(t,e,n,r)}function ep(i,t,e){const n=new Float32Array(ki),r=new O(0,1,0);return new wn({name:"SphericalGaussianBlur",defines:{n:ki,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Ia(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Lc(){return new wn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ia(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ic(){return new wn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ia(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ia(){return`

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
	`}function np(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===303||l===304,f=l===301||l===302;if(c||f){let u=t.get(a);const h=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==h)return e===null&&(e=new Pc(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const d=a.image;return c&&d&&d.height>0||f&&d&&r(d)?(e===null&&(e=new Pc(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let l=0;const c=6;for(let f=0;f<c;f++)a[f]!==void 0&&l++;return l===c}function s(a){const l=a.target;l.removeEventListener("dispose",s);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function ip(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return t[n]=r,r}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const r=e(n);return r===null&&as("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function rp(i,t,e,n){const r={},s=new WeakMap;function o(u){const h=u.target;h.index!==null&&t.remove(h.index);for(const g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",o),delete r[h.id];const d=s.get(h);d&&(t.remove(d),s.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function a(u,h){return r[h.id]===!0||(h.addEventListener("dispose",o),r[h.id]=!0,e.memory.geometries++),h}function l(u){const h=u.attributes;for(const d in h)t.update(h[d],i.ARRAY_BUFFER)}function c(u){const h=[],d=u.index,g=u.attributes.position;let _=0;if(d!==null){const M=d.array;_=d.version;for(let S=0,v=M.length;S<v;S+=3){const b=M[S+0],y=M[S+1],E=M[S+2];h.push(b,y,y,E,E,b)}}else if(g!==void 0){const M=g.array;_=g.version;for(let S=0,v=M.length/3-1;S<v;S+=3){const b=S+0,y=S+1,E=S+2;h.push(b,y,y,E,E,b)}}else return;const m=new(yl(h)?El:Ra)(h,1);m.version=_;const p=s.get(u);p&&t.remove(p),s.set(u,m)}function f(u){const h=s.get(u);if(h){const d=u.index;d!==null&&h.version<d.version&&c(u)}else c(u);return s.get(u)}return{get:a,update:l,getWireframeAttribute:f}}function sp(i,t,e){let n;function r(h){n=h}let s,o;function a(h){s=h.type,o=h.bytesPerElement}function l(h,d){i.drawElements(n,d,s,h*o),e.update(d,n,1)}function c(h,d,g){g!==0&&(i.drawElementsInstanced(n,d,s,h*o,g),e.update(d,n,g))}function f(h,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,h,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function u(h,d,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<h.length;p++)c(h[p]/o,d[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,s,h,0,_,0,g);let p=0;for(let M=0;M<g;M++)p+=d[M]*_[M];e.update(p,n,1)}}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=u}function op(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(s/3);break;case i.LINES:e.lines+=a*(s/2);break;case i.LINE_STRIP:e.lines+=a*(s-1);break;case i.LINE_LOOP:e.lines+=a*s;break;case i.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:n}}function ap(i,t,e){const n=new WeakMap,r=new ye;function s(o,a,l){const c=o.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=f!==void 0?f.length:0;let h=n.get(a);if(h===void 0||h.count!==u){let x=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",x)};var d=x;h!==void 0&&h.texture.dispose();const g=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],M=a.morphAttributes.normal||[],S=a.morphAttributes.color||[];let v=0;g===!0&&(v=1),_===!0&&(v=2),m===!0&&(v=3);let b=a.attributes.position.count*v,y=1;b>t.maxTextureSize&&(y=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);const E=new Float32Array(b*y*4*u),T=new Sl(E,b,y,u);T.type=1015,T.needsUpdate=!0;const w=v*4;for(let A=0;A<u;A++){const C=p[A],U=M[A],z=S[A],B=b*y*4*A;for(let I=0;I<C.count;I++){const G=I*w;g===!0&&(r.fromBufferAttribute(C,I),E[B+G+0]=r.x,E[B+G+1]=r.y,E[B+G+2]=r.z,E[B+G+3]=0),_===!0&&(r.fromBufferAttribute(U,I),E[B+G+4]=r.x,E[B+G+5]=r.y,E[B+G+6]=r.z,E[B+G+7]=0),m===!0&&(r.fromBufferAttribute(z,I),E[B+G+8]=r.x,E[B+G+9]=r.y,E[B+G+10]=r.z,E[B+G+11]=z.itemSize===4?r.w:1)}}h={count:u,texture:T,size:new Kt(b,y)},n.set(a,h),a.addEventListener("dispose",x)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:s}}function cp(i,t,e,n){let r=new WeakMap;function s(l){const c=n.render.frame,f=l.geometry,u=t.get(l,f);if(r.get(u)!==c&&(t.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),r.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;r.get(h)!==c&&(h.update(),r.set(h,c))}return u}function o(){r=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:o}}const Ul=new Ye,Uc=new Cl(1,1),Fl=new Sl,Nl=new Uu,Bl=new Rl,Fc=[],Nc=[],Bc=new Float32Array(16),Oc=new Float32Array(9),zc=new Float32Array(4);function Ur(i,t,e){const n=i[0];if(n<=0||n>0)return i;const r=t*e;let s=Fc[r];if(s===void 0&&(s=new Float32Array(r),Fc[r]=s),t!==0){n.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(s,a)}return s}function Ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Fe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function vo(i,t){let e=Nc[t];e===void 0&&(e=new Int32Array(t),Nc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function lp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function up(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2fv(this.addr,t),Fe(e,t)}}function fp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ue(e,t))return;i.uniform3fv(this.addr,t),Fe(e,t)}}function hp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4fv(this.addr,t),Fe(e,t)}}function dp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,n))return;zc.set(n),i.uniformMatrix2fv(this.addr,!1,zc),Fe(e,n)}}function pp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,n))return;Oc.set(n),i.uniformMatrix3fv(this.addr,!1,Oc),Fe(e,n)}}function mp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,n))return;Bc.set(n),i.uniformMatrix4fv(this.addr,!1,Bc),Fe(e,n)}}function gp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function _p(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2iv(this.addr,t),Fe(e,t)}}function vp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3iv(this.addr,t),Fe(e,t)}}function xp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4iv(this.addr,t),Fe(e,t)}}function Mp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function yp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2uiv(this.addr,t),Fe(e,t)}}function Sp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3uiv(this.addr,t),Fe(e,t)}}function bp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4uiv(this.addr,t),Fe(e,t)}}function wp(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(Uc.compareFunction=515,s=Uc):s=Ul,e.setTexture2D(t||s,r)}function Ep(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture3D(t||Nl,r)}function Tp(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTextureCube(t||Bl,r)}function Ap(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture2DArray(t||Fl,r)}function Rp(i){switch(i){case 5126:return lp;case 35664:return up;case 35665:return fp;case 35666:return hp;case 35674:return dp;case 35675:return pp;case 35676:return mp;case 5124:case 35670:return gp;case 35667:case 35671:return _p;case 35668:case 35672:return vp;case 35669:case 35673:return xp;case 5125:return Mp;case 36294:return yp;case 36295:return Sp;case 36296:return bp;case 35678:case 36198:case 36298:case 36306:case 35682:return wp;case 35679:case 36299:case 36307:return Ep;case 35680:case 36300:case 36308:case 36293:return Tp;case 36289:case 36303:case 36311:case 36292:return Ap}}function Cp(i,t){i.uniform1fv(this.addr,t)}function Pp(i,t){const e=Ur(t,this.size,2);i.uniform2fv(this.addr,e)}function Dp(i,t){const e=Ur(t,this.size,3);i.uniform3fv(this.addr,e)}function Lp(i,t){const e=Ur(t,this.size,4);i.uniform4fv(this.addr,e)}function Ip(i,t){const e=Ur(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Up(i,t){const e=Ur(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Fp(i,t){const e=Ur(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Np(i,t){i.uniform1iv(this.addr,t)}function Bp(i,t){i.uniform2iv(this.addr,t)}function Op(i,t){i.uniform3iv(this.addr,t)}function zp(i,t){i.uniform4iv(this.addr,t)}function kp(i,t){i.uniform1uiv(this.addr,t)}function Gp(i,t){i.uniform2uiv(this.addr,t)}function Vp(i,t){i.uniform3uiv(this.addr,t)}function Hp(i,t){i.uniform4uiv(this.addr,t)}function Wp(i,t,e){const n=this.cache,r=t.length,s=vo(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Fe(n,s));for(let o=0;o!==r;++o)e.setTexture2D(t[o]||Ul,s[o])}function Xp(i,t,e){const n=this.cache,r=t.length,s=vo(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Fe(n,s));for(let o=0;o!==r;++o)e.setTexture3D(t[o]||Nl,s[o])}function qp(i,t,e){const n=this.cache,r=t.length,s=vo(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Fe(n,s));for(let o=0;o!==r;++o)e.setTextureCube(t[o]||Bl,s[o])}function $p(i,t,e){const n=this.cache,r=t.length,s=vo(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Fe(n,s));for(let o=0;o!==r;++o)e.setTexture2DArray(t[o]||Fl,s[o])}function Yp(i){switch(i){case 5126:return Cp;case 35664:return Pp;case 35665:return Dp;case 35666:return Lp;case 35674:return Ip;case 35675:return Up;case 35676:return Fp;case 5124:case 35670:return Np;case 35667:case 35671:return Bp;case 35668:case 35672:return Op;case 35669:case 35673:return zp;case 5125:return kp;case 36294:return Gp;case 36295:return Vp;case 36296:return Hp;case 35678:case 36198:case 36298:case 36306:case 35682:return Wp;case 35679:case 36299:case 36307:return Xp;case 35680:case 36300:case 36308:case 36293:return qp;case 36289:case 36303:case 36311:case 36292:return $p}}class jp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Rp(e.type)}}class Kp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Yp(e.type)}}class Zp{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const r=this.seq;for(let s=0,o=r.length;s!==o;++s){const a=r[s];a.setValue(t,e[a.id],n)}}}const na=/(\w+)(\])?(\[|\.)?/g;function kc(i,t){i.seq.push(t),i.map[t.id]=t}function Jp(i,t,e){const n=i.name,r=n.length;for(na.lastIndex=0;;){const s=na.exec(n),o=na.lastIndex;let a=s[1];const l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){kc(e,c===void 0?new jp(a,i,t):new Kp(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Zp(a),kc(e,u)),e=u}}}class qs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const s=t.getActiveUniform(e,r),o=t.getUniformLocation(e,s.name);Jp(s,o,this)}}setValue(t,e,n,r){const s=this.map[e];s!==void 0&&s.setValue(t,n,r)}setOptional(t,e,n){const r=e[n];r!==void 0&&this.setValue(t,n,r)}static upload(t,e,n,r){for(let s=0,o=e.length;s!==o;++s){const a=e[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,r)}}static seqWithValue(t,e){const n=[];for(let r=0,s=t.length;r!==s;++r){const o=t[r];o.id in e&&n.push(o)}return n}}function Gc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Qp=37297;let tm=0;function em(i,t){const e=i.split(`
`),n=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=r;o<s;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const Vc=new qt;function nm(i){ee._getMatrix(Vc,ee.workingColorSpace,i);const t=`mat3( ${Vc.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(i)){case io:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Hc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=(i.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+em(i.getShaderSource(t),a)}else return s}function im(i,t){const e=nm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function rm(i,t){let e;switch(t){case 1:e="Linear";break;case 2:e="Reinhard";break;case 3:e="Cineon";break;case 4:e="ACESFilmic";break;case 6:e="AgX";break;case 7:e="Neutral";break;case 5:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Gs=new O;function sm(){ee.getLuminanceCoefficients(Gs);const i=Gs.x.toFixed(4),t=Gs.y.toFixed(4),e=Gs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function om(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(jr).join(`
`)}function am(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function cm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(t,r),o=s.name;let a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function jr(i){return i!==""}function Wc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Xc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const lm=/^[ \t]*#include +<([\w\d./]+)>/gm;function _a(i){return i.replace(lm,fm)}const um=new Map;function fm(i,t){let e=$t[t];if(e===void 0){const n=um.get(t);if(n!==void 0)e=$t[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return _a(e)}const hm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function qc(i){return i.replace(hm,dm)}function dm(i,t,e,n){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function $c(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function pm(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===1?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===2?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===3&&(t="SHADOWMAP_TYPE_VSM"),t}function mm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case 301:case 302:t="ENVMAP_TYPE_CUBE";break;case 306:t="ENVMAP_TYPE_CUBE_UV";break}return t}function gm(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===302&&(t="ENVMAP_MODE_REFRACTION"),t}function _m(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case 0:t="ENVMAP_BLENDING_MULTIPLY";break;case 1:t="ENVMAP_BLENDING_MIX";break;case 2:t="ENVMAP_BLENDING_ADD";break}return t}function vm(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function xm(i,t,e,n){const r=i.getContext(),s=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=pm(e),c=mm(e),f=gm(e),u=_m(e),h=vm(e),d=om(e),g=am(s),_=r.createProgram();let m,p,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(jr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(jr).join(`
`),p.length>0&&(p+=`
`)):(m=[$c(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(jr).join(`
`),p=[$c(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMap?"#define "+u:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==0?"#define TONE_MAPPING":"",e.toneMapping!==0?$t.tonemapping_pars_fragment:"",e.toneMapping!==0?rm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,im("linearToOutputTexel",e.outputColorSpace),sm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(jr).join(`
`)),o=_a(o),o=Wc(o,e),o=Xc(o,e),a=_a(a),a=Wc(a,e),a=Xc(a,e),o=qc(o),a=qc(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===tc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===tc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const S=M+m+o,v=M+p+a,b=Gc(r,r.VERTEX_SHADER,S),y=Gc(r,r.FRAGMENT_SHADER,v);r.attachShader(_,b),r.attachShader(_,y),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function E(A){if(i.debug.checkShaderErrors){const C=r.getProgramInfoLog(_)||"",U=r.getShaderInfoLog(b)||"",z=r.getShaderInfoLog(y)||"",B=C.trim(),I=U.trim(),G=z.trim();let N=!0,D=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(N=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,_,b,y);else{const V=Hc(r,b,"vertex"),$=Hc(r,y,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+B+`
`+V+`
`+$)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(I===""||G==="")&&(D=!1);D&&(A.diagnostics={runnable:N,programLog:B,vertexShader:{log:I,prefix:m},fragmentShader:{log:G,prefix:p}})}r.deleteShader(b),r.deleteShader(y),T=new qs(r,_),w=cm(r,_)}let T;this.getUniforms=function(){return T===void 0&&E(this),T};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(_,Qp)),x},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=tm++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=y,this}let Mm=0;class ym{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Sm(t),e.set(t,n)),n}}class Sm{constructor(t){this.id=Mm++,this.code=t,this.usedTimes=0}}function bm(i,t,e,n,r,s,o){const a=new bl,l=new ym,c=new Set,f=[],u=r.logarithmicDepthBuffer,h=r.vertexTextures;let d=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,x,A,C,U){const z=C.fog,B=U.geometry,I=w.isMeshStandardMaterial?C.environment:null,G=(w.isMeshStandardMaterial?e:t).get(w.envMap||I),N=G&&G.mapping===306?G.image.height:null,D=g[w.type];w.precision!==null&&(d=r.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));const V=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,$=V!==void 0?V.length:0;let nt=0;B.morphAttributes.position!==void 0&&(nt=1),B.morphAttributes.normal!==void 0&&(nt=2),B.morphAttributes.color!==void 0&&(nt=3);let Q,et,ht,q;if(D){const re=zn[D];Q=re.vertexShader,et=re.fragmentShader}else Q=w.vertexShader,et=w.fragmentShader,l.update(w),ht=l.getVertexShaderID(w),q=l.getFragmentShaderID(w);const K=i.getRenderTarget(),ct=i.state.buffers.depth.getReversed(),lt=U.isInstancedMesh===!0,vt=U.isBatchedMesh===!0,Nt=!!w.map,Qt=!!w.matcap,F=!!G,kt=!!w.aoMap,Rt=!!w.lightMap,Dt=!!w.bumpMap,_t=!!w.normalMap,oe=!!w.displacementMap,wt=!!w.emissiveMap,Vt=!!w.metalnessMap,Te=!!w.roughnessMap,Se=w.anisotropy>0,L=w.clearcoat>0,R=w.dispersion>0,X=w.iridescence>0,J=w.sheen>0,it=w.transmission>0,Z=Se&&!!w.anisotropyMap,Lt=L&&!!w.clearcoatMap,ut=L&&!!w.clearcoatNormalMap,At=L&&!!w.clearcoatRoughnessMap,Ct=X&&!!w.iridescenceMap,ot=X&&!!w.iridescenceThicknessMap,gt=J&&!!w.sheenColorMap,zt=J&&!!w.sheenRoughnessMap,Pt=!!w.specularMap,pt=!!w.specularColorMap,Xt=!!w.specularIntensityMap,k=it&&!!w.transmissionMap,at=it&&!!w.thicknessMap,ft=!!w.gradientMap,bt=!!w.alphaMap,rt=w.alphaTest>0,tt=!!w.alphaHash,Tt=!!w.extensions;let Ht=0;w.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ht=i.toneMapping);const de={shaderID:D,shaderType:w.type,shaderName:w.name,vertexShader:Q,fragmentShader:et,defines:w.defines,customVertexShaderID:ht,customFragmentShaderID:q,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:vt,batchingColor:vt&&U._colorsTexture!==null,instancing:lt,instancingColor:lt&&U.instanceColor!==null,instancingMorph:lt&&U.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:wr,alphaToCoverage:!!w.alphaToCoverage,map:Nt,matcap:Qt,envMap:F,envMapMode:F&&G.mapping,envMapCubeUVHeight:N,aoMap:kt,lightMap:Rt,bumpMap:Dt,normalMap:_t,displacementMap:h&&oe,emissiveMap:wt,normalMapObjectSpace:_t&&w.normalMapType===1,normalMapTangentSpace:_t&&w.normalMapType===0,metalnessMap:Vt,roughnessMap:Te,anisotropy:Se,anisotropyMap:Z,clearcoat:L,clearcoatMap:Lt,clearcoatNormalMap:ut,clearcoatRoughnessMap:At,dispersion:R,iridescence:X,iridescenceMap:Ct,iridescenceThicknessMap:ot,sheen:J,sheenColorMap:gt,sheenRoughnessMap:zt,specularMap:Pt,specularColorMap:pt,specularIntensityMap:Xt,transmission:it,transmissionMap:k,thicknessMap:at,gradientMap:ft,opaque:w.transparent===!1&&w.blending===1&&w.alphaToCoverage===!1,alphaMap:bt,alphaTest:rt,alphaHash:tt,combine:w.combine,mapUv:Nt&&_(w.map.channel),aoMapUv:kt&&_(w.aoMap.channel),lightMapUv:Rt&&_(w.lightMap.channel),bumpMapUv:Dt&&_(w.bumpMap.channel),normalMapUv:_t&&_(w.normalMap.channel),displacementMapUv:oe&&_(w.displacementMap.channel),emissiveMapUv:wt&&_(w.emissiveMap.channel),metalnessMapUv:Vt&&_(w.metalnessMap.channel),roughnessMapUv:Te&&_(w.roughnessMap.channel),anisotropyMapUv:Z&&_(w.anisotropyMap.channel),clearcoatMapUv:Lt&&_(w.clearcoatMap.channel),clearcoatNormalMapUv:ut&&_(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:At&&_(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Ct&&_(w.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&_(w.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&_(w.sheenColorMap.channel),sheenRoughnessMapUv:zt&&_(w.sheenRoughnessMap.channel),specularMapUv:Pt&&_(w.specularMap.channel),specularColorMapUv:pt&&_(w.specularColorMap.channel),specularIntensityMapUv:Xt&&_(w.specularIntensityMap.channel),transmissionMapUv:k&&_(w.transmissionMap.channel),thicknessMapUv:at&&_(w.thicknessMap.channel),alphaMapUv:bt&&_(w.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(_t||Se),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!B.attributes.uv&&(Nt||bt),fog:!!z,useFog:w.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ct,skinning:U.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:nt,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ht,decodeVideoTexture:Nt&&w.map.isVideoTexture===!0&&ee.getTransfer(w.map.colorSpace)===ce,decodeVideoTextureEmissive:wt&&w.emissiveMap.isVideoTexture===!0&&ee.getTransfer(w.emissiveMap.colorSpace)===ce,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===2,flipSided:w.side===1,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Tt&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Tt&&w.extensions.multiDraw===!0||vt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return de.vertexUv1s=c.has(1),de.vertexUv2s=c.has(2),de.vertexUv3s=c.has(3),c.clear(),de}function p(w){const x=[];if(w.shaderID?x.push(w.shaderID):(x.push(w.customVertexShaderID),x.push(w.customFragmentShaderID)),w.defines!==void 0)for(const A in w.defines)x.push(A),x.push(w.defines[A]);return w.isRawShaderMaterial===!1&&(M(x,w),S(x,w),x.push(i.outputColorSpace)),x.push(w.customProgramCacheKey),x.join()}function M(w,x){w.push(x.precision),w.push(x.outputColorSpace),w.push(x.envMapMode),w.push(x.envMapCubeUVHeight),w.push(x.mapUv),w.push(x.alphaMapUv),w.push(x.lightMapUv),w.push(x.aoMapUv),w.push(x.bumpMapUv),w.push(x.normalMapUv),w.push(x.displacementMapUv),w.push(x.emissiveMapUv),w.push(x.metalnessMapUv),w.push(x.roughnessMapUv),w.push(x.anisotropyMapUv),w.push(x.clearcoatMapUv),w.push(x.clearcoatNormalMapUv),w.push(x.clearcoatRoughnessMapUv),w.push(x.iridescenceMapUv),w.push(x.iridescenceThicknessMapUv),w.push(x.sheenColorMapUv),w.push(x.sheenRoughnessMapUv),w.push(x.specularMapUv),w.push(x.specularColorMapUv),w.push(x.specularIntensityMapUv),w.push(x.transmissionMapUv),w.push(x.thicknessMapUv),w.push(x.combine),w.push(x.fogExp2),w.push(x.sizeAttenuation),w.push(x.morphTargetsCount),w.push(x.morphAttributeCount),w.push(x.numDirLights),w.push(x.numPointLights),w.push(x.numSpotLights),w.push(x.numSpotLightMaps),w.push(x.numHemiLights),w.push(x.numRectAreaLights),w.push(x.numDirLightShadows),w.push(x.numPointLightShadows),w.push(x.numSpotLightShadows),w.push(x.numSpotLightShadowsWithMaps),w.push(x.numLightProbes),w.push(x.shadowMapType),w.push(x.toneMapping),w.push(x.numClippingPlanes),w.push(x.numClipIntersection),w.push(x.depthPacking)}function S(w,x){a.disableAll(),x.supportsVertexTextures&&a.enable(0),x.instancing&&a.enable(1),x.instancingColor&&a.enable(2),x.instancingMorph&&a.enable(3),x.matcap&&a.enable(4),x.envMap&&a.enable(5),x.normalMapObjectSpace&&a.enable(6),x.normalMapTangentSpace&&a.enable(7),x.clearcoat&&a.enable(8),x.iridescence&&a.enable(9),x.alphaTest&&a.enable(10),x.vertexColors&&a.enable(11),x.vertexAlphas&&a.enable(12),x.vertexUv1s&&a.enable(13),x.vertexUv2s&&a.enable(14),x.vertexUv3s&&a.enable(15),x.vertexTangents&&a.enable(16),x.anisotropy&&a.enable(17),x.alphaHash&&a.enable(18),x.batching&&a.enable(19),x.dispersion&&a.enable(20),x.batchingColor&&a.enable(21),x.gradientMap&&a.enable(22),w.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reversedDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),w.push(a.mask)}function v(w){const x=g[w.type];let A;if(x){const C=zn[x];A=ga.clone(C.uniforms)}else A=w.uniforms;return A}function b(w,x){let A;for(let C=0,U=f.length;C<U;C++){const z=f[C];if(z.cacheKey===x){A=z,++A.usedTimes;break}}return A===void 0&&(A=new xm(i,x,w,s),f.push(A)),A}function y(w){if(--w.usedTimes===0){const x=f.indexOf(w);f[x]=f[f.length-1],f.pop(),w.destroy()}}function E(w){l.remove(w)}function T(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:b,releaseProgram:y,releaseShaderCache:E,programs:f,dispose:T}}function wm(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,l){i.get(o)[a]=l}function s(){i=new WeakMap}return{has:t,get:e,remove:n,update:r,dispose:s}}function Em(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Yc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function jc(){const i=[];let t=0;const e=[],n=[],r=[];function s(){t=0,e.length=0,n.length=0,r.length=0}function o(u,h,d,g,_,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:h,material:d,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=h,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),t++,p}function a(u,h,d,g,_,m){const p=o(u,h,d,g,_,m);d.transmission>0?n.push(p):d.transparent===!0?r.push(p):e.push(p)}function l(u,h,d,g,_,m){const p=o(u,h,d,g,_,m);d.transmission>0?n.unshift(p):d.transparent===!0?r.unshift(p):e.unshift(p)}function c(u,h){e.length>1&&e.sort(u||Em),n.length>1&&n.sort(h||Yc),r.length>1&&r.sort(h||Yc)}function f(){for(let u=t,h=i.length;u<h;u++){const d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:r,init:s,push:a,unshift:l,finish:f,sort:c}}function Tm(){let i=new WeakMap;function t(n,r){const s=i.get(n);let o;return s===void 0?(o=new jc,i.set(n,[o])):r>=s.length?(o=new jc,s.push(o)):o=s[r],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Am(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new O,color:new xt};break;case"SpotLight":e={position:new O,direction:new O,color:new xt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new xt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new xt,groundColor:new xt};break;case"RectAreaLight":e={color:new xt,position:new O,halfWidth:new O,halfHeight:new O};break}return i[t.id]=e,e}}}function Rm(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Cm=0;function Pm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Dm(i){const t=new Am,e=Rm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new O);const r=new O,s=new ne,o=new ne;function a(c){let f=0,u=0,h=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,M=0,S=0,v=0,b=0,y=0,E=0;c.sort(Pm);for(let w=0,x=c.length;w<x;w++){const A=c[w],C=A.color,U=A.intensity,z=A.distance,B=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)f+=C.r*U,u+=C.g*U,h+=C.b*U;else if(A.isLightProbe){for(let I=0;I<9;I++)n.probe[I].addScaledVector(A.sh.coefficients[I],U);E++}else if(A.isDirectionalLight){const I=t.get(A);if(I.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const G=A.shadow,N=e.get(A);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,n.directionalShadow[d]=N,n.directionalShadowMap[d]=B,n.directionalShadowMatrix[d]=A.shadow.matrix,M++}n.directional[d]=I,d++}else if(A.isSpotLight){const I=t.get(A);I.position.setFromMatrixPosition(A.matrixWorld),I.color.copy(C).multiplyScalar(U),I.distance=z,I.coneCos=Math.cos(A.angle),I.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),I.decay=A.decay,n.spot[_]=I;const G=A.shadow;if(A.map&&(n.spotLightMap[b]=A.map,b++,G.updateMatrices(A),A.castShadow&&y++),n.spotLightMatrix[_]=G.matrix,A.castShadow){const N=e.get(A);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,n.spotShadow[_]=N,n.spotShadowMap[_]=B,v++}_++}else if(A.isRectAreaLight){const I=t.get(A);I.color.copy(C).multiplyScalar(U),I.halfWidth.set(A.width*.5,0,0),I.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=I,m++}else if(A.isPointLight){const I=t.get(A);if(I.color.copy(A.color).multiplyScalar(A.intensity),I.distance=A.distance,I.decay=A.decay,A.castShadow){const G=A.shadow,N=e.get(A);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,N.shadowCameraNear=G.camera.near,N.shadowCameraFar=G.camera.far,n.pointShadow[g]=N,n.pointShadowMap[g]=B,n.pointShadowMatrix[g]=A.shadow.matrix,S++}n.point[g]=I,g++}else if(A.isHemisphereLight){const I=t.get(A);I.skyColor.copy(A.color).multiplyScalar(U),I.groundColor.copy(A.groundColor).multiplyScalar(U),n.hemi[p]=I,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=dt.LTC_FLOAT_1,n.rectAreaLTC2=dt.LTC_FLOAT_2):(n.rectAreaLTC1=dt.LTC_HALF_1,n.rectAreaLTC2=dt.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=u,n.ambient[2]=h;const T=n.hash;(T.directionalLength!==d||T.pointLength!==g||T.spotLength!==_||T.rectAreaLength!==m||T.hemiLength!==p||T.numDirectionalShadows!==M||T.numPointShadows!==S||T.numSpotShadows!==v||T.numSpotMaps!==b||T.numLightProbes!==E)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=v+b-y,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=y,n.numLightProbes=E,T.directionalLength=d,T.pointLength=g,T.spotLength=_,T.rectAreaLength=m,T.hemiLength=p,T.numDirectionalShadows=M,T.numPointShadows=S,T.numSpotShadows=v,T.numSpotMaps=b,T.numLightProbes=E,n.version=Cm++)}function l(c,f){let u=0,h=0,d=0,g=0,_=0;const m=f.matrixWorldInverse;for(let p=0,M=c.length;p<M;p++){const S=c[p];if(S.isDirectionalLight){const v=n.directional[u];v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(m),u++}else if(S.isSpotLight){const v=n.spot[d];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(m),d++}else if(S.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),o.identity(),s.copy(S.matrixWorld),s.premultiply(m),o.extractRotation(s),v.halfWidth.set(S.width*.5,0,0),v.halfHeight.set(0,S.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(S.isPointLight){const v=n.point[h];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),h++}else if(S.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(S.matrixWorld),v.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function Kc(i){const t=new Dm(i),e=[],n=[];function r(f){c.camera=f,e.length=0,n.length=0}function s(f){e.push(f)}function o(f){n.push(f)}function a(){t.setup(e)}function l(f){t.setupView(e,f)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:o}}function Lm(i){let t=new WeakMap;function e(r,s=0){const o=t.get(r);let a;return o===void 0?(a=new Kc(i),t.set(r,[a])):s>=o.length?(a=new Kc(i),o.push(a)):a=o[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const Im=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Um=`uniform sampler2D shadow_pass;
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
}`;function Fm(i,t,e){let n=new _o;const r=new Kt,s=new Kt,o=new ye,a=new of({depthPacking:3201}),l=new af,c={},f=e.maxTextureSize,u={0:1,1:0,2:2},h=new wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Kt},radius:{value:4}},vertexShader:Im,fragmentShader:Um}),d=h.clone();d.defines.HORIZONTAL_PASS=1;const g=new se;g.setAttribute("position",new Ce(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ge(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let p=this.type;this.render=function(y,E,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||y.length===0)return;const w=i.getRenderTarget(),x=i.getActiveCubeFace(),A=i.getActiveMipmapLevel(),C=i.state;C.setBlending(0),C.buffers.depth.getReversed()===!0?C.buffers.color.setClear(0,0,0,0):C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);const U=p!==3&&this.type===3,z=p===3&&this.type!==3;for(let B=0,I=y.length;B<I;B++){const G=y[B],N=G.shadow;if(N===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;r.copy(N.mapSize);const D=N.getFrameExtents();if(r.multiply(D),s.copy(N.mapSize),(r.x>f||r.y>f)&&(r.x>f&&(s.x=Math.floor(f/D.x),r.x=s.x*D.x,N.mapSize.x=s.x),r.y>f&&(s.y=Math.floor(f/D.y),r.y=s.y*D.y,N.mapSize.y=s.y)),N.map===null||U===!0||z===!0){const $=this.type!==3?{minFilter:1003,magFilter:1003}:{};N.map!==null&&N.map.dispose(),N.map=new Si(r.x,r.y,$),N.map.texture.name=G.name+".shadowMap",N.camera.updateProjectionMatrix()}i.setRenderTarget(N.map),i.clear();const V=N.getViewportCount();for(let $=0;$<V;$++){const nt=N.getViewport($);o.set(s.x*nt.x,s.y*nt.y,s.x*nt.z,s.y*nt.w),C.viewport(o),N.updateMatrices(G,$),n=N.getFrustum(),v(E,T,N.camera,G,this.type)}N.isPointLightShadow!==!0&&this.type===3&&M(N,T),N.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(w,x,A)};function M(y,E){const T=t.update(_);h.defines.VSM_SAMPLES!==y.blurSamples&&(h.defines.VSM_SAMPLES=y.blurSamples,d.defines.VSM_SAMPLES=y.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new Si(r.x,r.y)),h.uniforms.shadow_pass.value=y.map.texture,h.uniforms.resolution.value=y.mapSize,h.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(E,null,T,h,_,null),d.uniforms.shadow_pass.value=y.mapPass.texture,d.uniforms.resolution.value=y.mapSize,d.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(E,null,T,d,_,null)}function S(y,E,T,w){let x=null;const A=T.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(A!==void 0)x=A;else if(x=T.isPointLight===!0?l:a,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const C=x.uuid,U=E.uuid;let z=c[C];z===void 0&&(z={},c[C]=z);let B=z[U];B===void 0&&(B=x.clone(),z[U]=B,E.addEventListener("dispose",b)),x=B}if(x.visible=E.visible,x.wireframe=E.wireframe,w===3?x.side=E.shadowSide!==null?E.shadowSide:E.side:x.side=E.shadowSide!==null?E.shadowSide:u[E.side],x.alphaMap=E.alphaMap,x.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,x.map=E.map,x.clipShadows=E.clipShadows,x.clippingPlanes=E.clippingPlanes,x.clipIntersection=E.clipIntersection,x.displacementMap=E.displacementMap,x.displacementScale=E.displacementScale,x.displacementBias=E.displacementBias,x.wireframeLinewidth=E.wireframeLinewidth,x.linewidth=E.linewidth,T.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const C=i.properties.get(x);C.light=T}return x}function v(y,E,T,w,x){if(y.visible===!1)return;if(y.layers.test(E.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&x===3)&&(!y.frustumCulled||n.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,y.matrixWorld);const U=t.update(y),z=y.material;if(Array.isArray(z)){const B=U.groups;for(let I=0,G=B.length;I<G;I++){const N=B[I],D=z[N.materialIndex];if(D&&D.visible){const V=S(y,D,w,x);y.onBeforeShadow(i,y,E,T,U,V,N),i.renderBufferDirect(T,null,U,V,y,N),y.onAfterShadow(i,y,E,T,U,V,N)}}}else if(z.visible){const B=S(y,z,w,x);y.onBeforeShadow(i,y,E,T,U,B,null),i.renderBufferDirect(T,null,U,B,y,null),y.onAfterShadow(i,y,E,T,U,B,null)}}const C=y.children;for(let U=0,z=C.length;U<z;U++)v(C[U],E,T,w,x)}function b(y){y.target.removeEventListener("dispose",b);for(const T in c){const w=c[T],x=y.target.uuid;x in w&&(w[x].dispose(),delete w[x])}}}const Nm={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Bm(i,t){function e(){let k=!1;const at=new ye;let ft=null;const bt=new ye(0,0,0,0);return{setMask:function(rt){ft!==rt&&!k&&(i.colorMask(rt,rt,rt,rt),ft=rt)},setLocked:function(rt){k=rt},setClear:function(rt,tt,Tt,Ht,de){de===!0&&(rt*=Ht,tt*=Ht,Tt*=Ht),at.set(rt,tt,Tt,Ht),bt.equals(at)===!1&&(i.clearColor(rt,tt,Tt,Ht),bt.copy(at))},reset:function(){k=!1,ft=null,bt.set(-1,0,0,0)}}}function n(){let k=!1,at=!1,ft=null,bt=null,rt=null;return{setReversed:function(tt){if(at!==tt){const Tt=t.get("EXT_clip_control");tt?Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.ZERO_TO_ONE_EXT):Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.NEGATIVE_ONE_TO_ONE_EXT),at=tt;const Ht=rt;rt=null,this.setClear(Ht)}},getReversed:function(){return at},setTest:function(tt){tt?K(i.DEPTH_TEST):ct(i.DEPTH_TEST)},setMask:function(tt){ft!==tt&&!k&&(i.depthMask(tt),ft=tt)},setFunc:function(tt){if(at&&(tt=Nm[tt]),bt!==tt){switch(tt){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}bt=tt}},setLocked:function(tt){k=tt},setClear:function(tt){rt!==tt&&(at&&(tt=1-tt),i.clearDepth(tt),rt=tt)},reset:function(){k=!1,ft=null,bt=null,rt=null,at=!1}}}function r(){let k=!1,at=null,ft=null,bt=null,rt=null,tt=null,Tt=null,Ht=null,de=null;return{setTest:function(re){k||(re?K(i.STENCIL_TEST):ct(i.STENCIL_TEST))},setMask:function(re){at!==re&&!k&&(i.stencilMask(re),at=re)},setFunc:function(re,Xn,Bn){(ft!==re||bt!==Xn||rt!==Bn)&&(i.stencilFunc(re,Xn,Bn),ft=re,bt=Xn,rt=Bn)},setOp:function(re,Xn,Bn){(tt!==re||Tt!==Xn||Ht!==Bn)&&(i.stencilOp(re,Xn,Bn),tt=re,Tt=Xn,Ht=Bn)},setLocked:function(re){k=re},setClear:function(re){de!==re&&(i.clearStencil(re),de=re)},reset:function(){k=!1,at=null,ft=null,bt=null,rt=null,tt=null,Tt=null,Ht=null,de=null}}}const s=new e,o=new n,a=new r,l=new WeakMap,c=new WeakMap;let f={},u={},h=new WeakMap,d=[],g=null,_=!1,m=null,p=null,M=null,S=null,v=null,b=null,y=null,E=new xt(0,0,0),T=0,w=!1,x=null,A=null,C=null,U=null,z=null;const B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let I=!1,G=0;const N=i.getParameter(i.VERSION);N.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(N)[1]),I=G>=1):N.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),I=G>=2);let D=null,V={};const $=i.getParameter(i.SCISSOR_BOX),nt=i.getParameter(i.VIEWPORT),Q=new ye().fromArray($),et=new ye().fromArray(nt);function ht(k,at,ft,bt){const rt=new Uint8Array(4),tt=i.createTexture();i.bindTexture(k,tt),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Tt=0;Tt<ft;Tt++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(at,0,i.RGBA,1,1,bt,0,i.RGBA,i.UNSIGNED_BYTE,rt):i.texImage2D(at+Tt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,rt);return tt}const q={};q[i.TEXTURE_2D]=ht(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=ht(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=ht(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=ht(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),K(i.DEPTH_TEST),o.setFunc(3),Dt(!1),_t(1),K(i.CULL_FACE),kt(0);function K(k){f[k]!==!0&&(i.enable(k),f[k]=!0)}function ct(k){f[k]!==!1&&(i.disable(k),f[k]=!1)}function lt(k,at){return u[k]!==at?(i.bindFramebuffer(k,at),u[k]=at,k===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=at),k===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=at),!0):!1}function vt(k,at){let ft=d,bt=!1;if(k){ft=h.get(at),ft===void 0&&(ft=[],h.set(at,ft));const rt=k.textures;if(ft.length!==rt.length||ft[0]!==i.COLOR_ATTACHMENT0){for(let tt=0,Tt=rt.length;tt<Tt;tt++)ft[tt]=i.COLOR_ATTACHMENT0+tt;ft.length=rt.length,bt=!0}}else ft[0]!==i.BACK&&(ft[0]=i.BACK,bt=!0);bt&&i.drawBuffers(ft)}function Nt(k){return g!==k?(i.useProgram(k),g=k,!0):!1}const Qt={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};Qt[103]=i.MIN,Qt[104]=i.MAX;const F={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function kt(k,at,ft,bt,rt,tt,Tt,Ht,de,re){if(k===0){_===!0&&(ct(i.BLEND),_=!1);return}if(_===!1&&(K(i.BLEND),_=!0),k!==5){if(k!==m||re!==w){if((p!==100||v!==100)&&(i.blendEquation(i.FUNC_ADD),p=100,v=100),re)switch(k){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case 3:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}M=null,S=null,b=null,y=null,E.set(0,0,0),T=0,m=k,w=re}return}rt=rt||at,tt=tt||ft,Tt=Tt||bt,(at!==p||rt!==v)&&(i.blendEquationSeparate(Qt[at],Qt[rt]),p=at,v=rt),(ft!==M||bt!==S||tt!==b||Tt!==y)&&(i.blendFuncSeparate(F[ft],F[bt],F[tt],F[Tt]),M=ft,S=bt,b=tt,y=Tt),(Ht.equals(E)===!1||de!==T)&&(i.blendColor(Ht.r,Ht.g,Ht.b,de),E.copy(Ht),T=de),m=k,w=!1}function Rt(k,at){k.side===2?ct(i.CULL_FACE):K(i.CULL_FACE);let ft=k.side===1;at&&(ft=!ft),Dt(ft),k.blending===1&&k.transparent===!1?kt(0):kt(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),o.setFunc(k.depthFunc),o.setTest(k.depthTest),o.setMask(k.depthWrite),s.setMask(k.colorWrite);const bt=k.stencilWrite;a.setTest(bt),bt&&(a.setMask(k.stencilWriteMask),a.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),a.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),wt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):ct(i.SAMPLE_ALPHA_TO_COVERAGE)}function Dt(k){x!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),x=k)}function _t(k){k!==0?(K(i.CULL_FACE),k!==A&&(k===1?i.cullFace(i.BACK):k===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ct(i.CULL_FACE),A=k}function oe(k){k!==C&&(I&&i.lineWidth(k),C=k)}function wt(k,at,ft){k?(K(i.POLYGON_OFFSET_FILL),(U!==at||z!==ft)&&(i.polygonOffset(at,ft),U=at,z=ft)):ct(i.POLYGON_OFFSET_FILL)}function Vt(k){k?K(i.SCISSOR_TEST):ct(i.SCISSOR_TEST)}function Te(k){k===void 0&&(k=i.TEXTURE0+B-1),D!==k&&(i.activeTexture(k),D=k)}function Se(k,at,ft){ft===void 0&&(D===null?ft=i.TEXTURE0+B-1:ft=D);let bt=V[ft];bt===void 0&&(bt={type:void 0,texture:void 0},V[ft]=bt),(bt.type!==k||bt.texture!==at)&&(D!==ft&&(i.activeTexture(ft),D=ft),i.bindTexture(k,at||q[k]),bt.type=k,bt.texture=at)}function L(){const k=V[D];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function R(){try{i.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function X(){try{i.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function J(){try{i.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function it(){try{i.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Z(){try{i.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Lt(){try{i.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ut(){try{i.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function At(){try{i.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ct(){try{i.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ot(){try{i.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function gt(k){Q.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),Q.copy(k))}function zt(k){et.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),et.copy(k))}function Pt(k,at){let ft=c.get(at);ft===void 0&&(ft=new WeakMap,c.set(at,ft));let bt=ft.get(k);bt===void 0&&(bt=i.getUniformBlockIndex(at,k.name),ft.set(k,bt))}function pt(k,at){const bt=c.get(at).get(k);l.get(at)!==bt&&(i.uniformBlockBinding(at,bt,k.__bindingPointIndex),l.set(at,bt))}function Xt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},D=null,V={},u={},h=new WeakMap,d=[],g=null,_=!1,m=null,p=null,M=null,S=null,v=null,b=null,y=null,E=new xt(0,0,0),T=0,w=!1,x=null,A=null,C=null,U=null,z=null,Q.set(0,0,i.canvas.width,i.canvas.height),et.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:K,disable:ct,bindFramebuffer:lt,drawBuffers:vt,useProgram:Nt,setBlending:kt,setMaterial:Rt,setFlipSided:Dt,setCullFace:_t,setLineWidth:oe,setPolygonOffset:wt,setScissorTest:Vt,activeTexture:Te,bindTexture:Se,unbindTexture:L,compressedTexImage2D:R,compressedTexImage3D:X,texImage2D:Ct,texImage3D:ot,updateUBOMapping:Pt,uniformBlockBinding:pt,texStorage2D:ut,texStorage3D:At,texSubImage2D:J,texSubImage3D:it,compressedTexSubImage2D:Z,compressedTexSubImage3D:Lt,scissor:gt,viewport:zt,reset:Xt}}function Om(i,t,e,n,r,s,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Kt,f=new WeakMap;let u;const h=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,R){return d?new OffscreenCanvas(L,R):ro("canvas")}function _(L,R,X){let J=1;const it=Se(L);if((it.width>X||it.height>X)&&(J=X/Math.max(it.width,it.height)),J<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const Z=Math.floor(J*it.width),Lt=Math.floor(J*it.height);u===void 0&&(u=g(Z,Lt));const ut=R?g(Z,Lt):u;return ut.width=Z,ut.height=Lt,ut.getContext("2d").drawImage(L,0,0,Z,Lt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+Z+"x"+Lt+")."),ut}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),L;return L}function m(L){return L.generateMipmaps}function p(L){i.generateMipmap(L)}function M(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(L,R,X,J,it=!1){if(L!==null){if(i[L]!==void 0)return i[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Z=R;if(R===i.RED&&(X===i.FLOAT&&(Z=i.R32F),X===i.HALF_FLOAT&&(Z=i.R16F),X===i.UNSIGNED_BYTE&&(Z=i.R8)),R===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(Z=i.R8UI),X===i.UNSIGNED_SHORT&&(Z=i.R16UI),X===i.UNSIGNED_INT&&(Z=i.R32UI),X===i.BYTE&&(Z=i.R8I),X===i.SHORT&&(Z=i.R16I),X===i.INT&&(Z=i.R32I)),R===i.RG&&(X===i.FLOAT&&(Z=i.RG32F),X===i.HALF_FLOAT&&(Z=i.RG16F),X===i.UNSIGNED_BYTE&&(Z=i.RG8)),R===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(Z=i.RG8UI),X===i.UNSIGNED_SHORT&&(Z=i.RG16UI),X===i.UNSIGNED_INT&&(Z=i.RG32UI),X===i.BYTE&&(Z=i.RG8I),X===i.SHORT&&(Z=i.RG16I),X===i.INT&&(Z=i.RG32I)),R===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),X===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),X===i.UNSIGNED_INT&&(Z=i.RGB32UI),X===i.BYTE&&(Z=i.RGB8I),X===i.SHORT&&(Z=i.RGB16I),X===i.INT&&(Z=i.RGB32I)),R===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),X===i.UNSIGNED_INT&&(Z=i.RGBA32UI),X===i.BYTE&&(Z=i.RGBA8I),X===i.SHORT&&(Z=i.RGBA16I),X===i.INT&&(Z=i.RGBA32I)),R===i.RGB&&(X===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),X===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),R===i.RGBA){const Lt=it?io:ee.getTransfer(J);X===i.FLOAT&&(Z=i.RGBA32F),X===i.HALF_FLOAT&&(Z=i.RGBA16F),X===i.UNSIGNED_BYTE&&(Z=Lt===ce?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function v(L,R){let X;return L?R===null||R===1014||R===1020?X=i.DEPTH24_STENCIL8:R===1015?X=i.DEPTH32F_STENCIL8:R===1012&&(X=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):R===null||R===1014||R===1020?X=i.DEPTH_COMPONENT24:R===1015?X=i.DEPTH_COMPONENT32F:R===1012&&(X=i.DEPTH_COMPONENT16),X}function b(L,R){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==1003&&L.minFilter!==1006?Math.log2(Math.max(R.width,R.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?R.mipmaps.length:1}function y(L){const R=L.target;R.removeEventListener("dispose",y),T(R),R.isVideoTexture&&f.delete(R)}function E(L){const R=L.target;R.removeEventListener("dispose",E),x(R)}function T(L){const R=n.get(L);if(R.__webglInit===void 0)return;const X=L.source,J=h.get(X);if(J){const it=J[R.__cacheKey];it.usedTimes--,it.usedTimes===0&&w(L),Object.keys(J).length===0&&h.delete(X)}n.remove(L)}function w(L){const R=n.get(L);i.deleteTexture(R.__webglTexture);const X=L.source,J=h.get(X);delete J[R.__cacheKey],o.memory.textures--}function x(L){const R=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(R.__webglFramebuffer[J]))for(let it=0;it<R.__webglFramebuffer[J].length;it++)i.deleteFramebuffer(R.__webglFramebuffer[J][it]);else i.deleteFramebuffer(R.__webglFramebuffer[J]);R.__webglDepthbuffer&&i.deleteRenderbuffer(R.__webglDepthbuffer[J])}else{if(Array.isArray(R.__webglFramebuffer))for(let J=0;J<R.__webglFramebuffer.length;J++)i.deleteFramebuffer(R.__webglFramebuffer[J]);else i.deleteFramebuffer(R.__webglFramebuffer);if(R.__webglDepthbuffer&&i.deleteRenderbuffer(R.__webglDepthbuffer),R.__webglMultisampledFramebuffer&&i.deleteFramebuffer(R.__webglMultisampledFramebuffer),R.__webglColorRenderbuffer)for(let J=0;J<R.__webglColorRenderbuffer.length;J++)R.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(R.__webglColorRenderbuffer[J]);R.__webglDepthRenderbuffer&&i.deleteRenderbuffer(R.__webglDepthRenderbuffer)}const X=L.textures;for(let J=0,it=X.length;J<it;J++){const Z=n.get(X[J]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),o.memory.textures--),n.remove(X[J])}n.remove(L)}let A=0;function C(){A=0}function U(){const L=A;return L>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+r.maxTextures),A+=1,L}function z(L){const R=[];return R.push(L.wrapS),R.push(L.wrapT),R.push(L.wrapR||0),R.push(L.magFilter),R.push(L.minFilter),R.push(L.anisotropy),R.push(L.internalFormat),R.push(L.format),R.push(L.type),R.push(L.generateMipmaps),R.push(L.premultiplyAlpha),R.push(L.flipY),R.push(L.unpackAlignment),R.push(L.colorSpace),R.join()}function B(L,R){const X=n.get(L);if(L.isVideoTexture&&Vt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&X.__version!==L.version){const J=L.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(X,L,R);return}}else L.isExternalTexture&&(X.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+R)}function I(L,R){const X=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&X.__version!==L.version){q(X,L,R);return}e.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+R)}function G(L,R){const X=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&X.__version!==L.version){q(X,L,R);return}e.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+R)}function N(L,R){const X=n.get(L);if(L.version>0&&X.__version!==L.version){K(X,L,R);return}e.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+R)}const D={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},V={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},$={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function nt(L,R){if(R.type===1015&&t.has("OES_texture_float_linear")===!1&&(R.magFilter===1006||R.magFilter===1007||R.magFilter===1005||R.magFilter===1008||R.minFilter===1006||R.minFilter===1007||R.minFilter===1005||R.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,D[R.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,D[R.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,D[R.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,V[R.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,V[R.minFilter]),R.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,$[R.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(R.magFilter===1003||R.minFilter!==1005&&R.minFilter!==1008||R.type===1015&&t.has("OES_texture_float_linear")===!1)return;if(R.anisotropy>1||n.get(R).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,r.getMaxAnisotropy())),n.get(R).__currentAnisotropy=R.anisotropy}}}function Q(L,R){let X=!1;L.__webglInit===void 0&&(L.__webglInit=!0,R.addEventListener("dispose",y));const J=R.source;let it=h.get(J);it===void 0&&(it={},h.set(J,it));const Z=z(R);if(Z!==L.__cacheKey){it[Z]===void 0&&(it[Z]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,X=!0),it[Z].usedTimes++;const Lt=it[L.__cacheKey];Lt!==void 0&&(it[L.__cacheKey].usedTimes--,Lt.usedTimes===0&&w(R)),L.__cacheKey=Z,L.__webglTexture=it[Z].texture}return X}function et(L,R,X){return Math.floor(Math.floor(L/X)/R)}function ht(L,R,X,J){const Z=L.updateRanges;if(Z.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,R.width,R.height,X,J,R.data);else{Z.sort((ot,gt)=>ot.start-gt.start);let Lt=0;for(let ot=1;ot<Z.length;ot++){const gt=Z[Lt],zt=Z[ot],Pt=gt.start+gt.count,pt=et(zt.start,R.width,4),Xt=et(gt.start,R.width,4);zt.start<=Pt+1&&pt===Xt&&et(zt.start+zt.count-1,R.width,4)===pt?gt.count=Math.max(gt.count,zt.start+zt.count-gt.start):(++Lt,Z[Lt]=zt)}Z.length=Lt+1;const ut=i.getParameter(i.UNPACK_ROW_LENGTH),At=i.getParameter(i.UNPACK_SKIP_PIXELS),Ct=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,R.width);for(let ot=0,gt=Z.length;ot<gt;ot++){const zt=Z[ot],Pt=Math.floor(zt.start/4),pt=Math.ceil(zt.count/4),Xt=Pt%R.width,k=Math.floor(Pt/R.width),at=pt,ft=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Xt),i.pixelStorei(i.UNPACK_SKIP_ROWS,k),e.texSubImage2D(i.TEXTURE_2D,0,Xt,k,at,ft,X,J,R.data)}L.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ut),i.pixelStorei(i.UNPACK_SKIP_PIXELS,At),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ct)}}function q(L,R,X){let J=i.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),R.isData3DTexture&&(J=i.TEXTURE_3D);const it=Q(L,R),Z=R.source;e.bindTexture(J,L.__webglTexture,i.TEXTURE0+X);const Lt=n.get(Z);if(Z.version!==Lt.__version||it===!0){e.activeTexture(i.TEXTURE0+X);const ut=ee.getPrimaries(ee.workingColorSpace),At=R.colorSpace===""?null:ee.getPrimaries(R.colorSpace),Ct=R.colorSpace===""||ut===At?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,R.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,R.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct);let ot=_(R.image,!1,r.maxTextureSize);ot=Te(R,ot);const gt=s.convert(R.format,R.colorSpace),zt=s.convert(R.type);let Pt=S(R.internalFormat,gt,zt,R.colorSpace,R.isVideoTexture);nt(J,R);let pt;const Xt=R.mipmaps,k=R.isVideoTexture!==!0,at=Lt.__version===void 0||it===!0,ft=Z.dataReady,bt=b(R,ot);if(R.isDepthTexture)Pt=v(R.format===1027,R.type),at&&(k?e.texStorage2D(i.TEXTURE_2D,1,Pt,ot.width,ot.height):e.texImage2D(i.TEXTURE_2D,0,Pt,ot.width,ot.height,0,gt,zt,null));else if(R.isDataTexture)if(Xt.length>0){k&&at&&e.texStorage2D(i.TEXTURE_2D,bt,Pt,Xt[0].width,Xt[0].height);for(let rt=0,tt=Xt.length;rt<tt;rt++)pt=Xt[rt],k?ft&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,pt.width,pt.height,gt,zt,pt.data):e.texImage2D(i.TEXTURE_2D,rt,Pt,pt.width,pt.height,0,gt,zt,pt.data);R.generateMipmaps=!1}else k?(at&&e.texStorage2D(i.TEXTURE_2D,bt,Pt,ot.width,ot.height),ft&&ht(R,ot,gt,zt)):e.texImage2D(i.TEXTURE_2D,0,Pt,ot.width,ot.height,0,gt,zt,ot.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){k&&at&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,Pt,Xt[0].width,Xt[0].height,ot.depth);for(let rt=0,tt=Xt.length;rt<tt;rt++)if(pt=Xt[rt],R.format!==1023)if(gt!==null)if(k){if(ft)if(R.layerUpdates.size>0){const Tt=Tc(pt.width,pt.height,R.format,R.type);for(const Ht of R.layerUpdates){const de=pt.data.subarray(Ht*Tt/pt.data.BYTES_PER_ELEMENT,(Ht+1)*Tt/pt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,Ht,pt.width,pt.height,1,gt,de)}R.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,pt.width,pt.height,ot.depth,gt,pt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,rt,Pt,pt.width,pt.height,ot.depth,0,pt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else k?ft&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,pt.width,pt.height,ot.depth,gt,zt,pt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,rt,Pt,pt.width,pt.height,ot.depth,0,gt,zt,pt.data)}else{k&&at&&e.texStorage2D(i.TEXTURE_2D,bt,Pt,Xt[0].width,Xt[0].height);for(let rt=0,tt=Xt.length;rt<tt;rt++)pt=Xt[rt],R.format!==1023?gt!==null?k?ft&&e.compressedTexSubImage2D(i.TEXTURE_2D,rt,0,0,pt.width,pt.height,gt,pt.data):e.compressedTexImage2D(i.TEXTURE_2D,rt,Pt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):k?ft&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,pt.width,pt.height,gt,zt,pt.data):e.texImage2D(i.TEXTURE_2D,rt,Pt,pt.width,pt.height,0,gt,zt,pt.data)}else if(R.isDataArrayTexture)if(k){if(at&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,Pt,ot.width,ot.height,ot.depth),ft)if(R.layerUpdates.size>0){const rt=Tc(ot.width,ot.height,R.format,R.type);for(const tt of R.layerUpdates){const Tt=ot.data.subarray(tt*rt/ot.data.BYTES_PER_ELEMENT,(tt+1)*rt/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,tt,ot.width,ot.height,1,gt,zt,Tt)}R.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,gt,zt,ot.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Pt,ot.width,ot.height,ot.depth,0,gt,zt,ot.data);else if(R.isData3DTexture)k?(at&&e.texStorage3D(i.TEXTURE_3D,bt,Pt,ot.width,ot.height,ot.depth),ft&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,gt,zt,ot.data)):e.texImage3D(i.TEXTURE_3D,0,Pt,ot.width,ot.height,ot.depth,0,gt,zt,ot.data);else if(R.isFramebufferTexture){if(at)if(k)e.texStorage2D(i.TEXTURE_2D,bt,Pt,ot.width,ot.height);else{let rt=ot.width,tt=ot.height;for(let Tt=0;Tt<bt;Tt++)e.texImage2D(i.TEXTURE_2D,Tt,Pt,rt,tt,0,gt,zt,null),rt>>=1,tt>>=1}}else if(Xt.length>0){if(k&&at){const rt=Se(Xt[0]);e.texStorage2D(i.TEXTURE_2D,bt,Pt,rt.width,rt.height)}for(let rt=0,tt=Xt.length;rt<tt;rt++)pt=Xt[rt],k?ft&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,gt,zt,pt):e.texImage2D(i.TEXTURE_2D,rt,Pt,gt,zt,pt);R.generateMipmaps=!1}else if(k){if(at){const rt=Se(ot);e.texStorage2D(i.TEXTURE_2D,bt,Pt,rt.width,rt.height)}ft&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,gt,zt,ot)}else e.texImage2D(i.TEXTURE_2D,0,Pt,gt,zt,ot);m(R)&&p(J),Lt.__version=Z.version,R.onUpdate&&R.onUpdate(R)}L.__version=R.version}function K(L,R,X){if(R.image.length!==6)return;const J=Q(L,R),it=R.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+X);const Z=n.get(it);if(it.version!==Z.__version||J===!0){e.activeTexture(i.TEXTURE0+X);const Lt=ee.getPrimaries(ee.workingColorSpace),ut=R.colorSpace===""?null:ee.getPrimaries(R.colorSpace),At=R.colorSpace===""||Lt===ut?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,R.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,R.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,At);const Ct=R.isCompressedTexture||R.image[0].isCompressedTexture,ot=R.image[0]&&R.image[0].isDataTexture,gt=[];for(let tt=0;tt<6;tt++)!Ct&&!ot?gt[tt]=_(R.image[tt],!0,r.maxCubemapSize):gt[tt]=ot?R.image[tt].image:R.image[tt],gt[tt]=Te(R,gt[tt]);const zt=gt[0],Pt=s.convert(R.format,R.colorSpace),pt=s.convert(R.type),Xt=S(R.internalFormat,Pt,pt,R.colorSpace),k=R.isVideoTexture!==!0,at=Z.__version===void 0||J===!0,ft=it.dataReady;let bt=b(R,zt);nt(i.TEXTURE_CUBE_MAP,R);let rt;if(Ct){k&&at&&e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Xt,zt.width,zt.height);for(let tt=0;tt<6;tt++){rt=gt[tt].mipmaps;for(let Tt=0;Tt<rt.length;Tt++){const Ht=rt[Tt];R.format!==1023?Pt!==null?k?ft&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt,0,0,Ht.width,Ht.height,Pt,Ht.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt,Xt,Ht.width,Ht.height,0,Ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):k?ft&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt,0,0,Ht.width,Ht.height,Pt,pt,Ht.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt,Xt,Ht.width,Ht.height,0,Pt,pt,Ht.data)}}}else{if(rt=R.mipmaps,k&&at){rt.length>0&&bt++;const tt=Se(gt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Xt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(ot){k?ft&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,gt[tt].width,gt[tt].height,Pt,pt,gt[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Xt,gt[tt].width,gt[tt].height,0,Pt,pt,gt[tt].data);for(let Tt=0;Tt<rt.length;Tt++){const de=rt[Tt].image[tt].image;k?ft&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt+1,0,0,de.width,de.height,Pt,pt,de.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt+1,Xt,de.width,de.height,0,Pt,pt,de.data)}}else{k?ft&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Pt,pt,gt[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Xt,Pt,pt,gt[tt]);for(let Tt=0;Tt<rt.length;Tt++){const Ht=rt[Tt];k?ft&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt+1,0,0,Pt,pt,Ht.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Tt+1,Xt,Pt,pt,Ht.image[tt])}}}m(R)&&p(i.TEXTURE_CUBE_MAP),Z.__version=it.version,R.onUpdate&&R.onUpdate(R)}L.__version=R.version}function ct(L,R,X,J,it,Z){const Lt=s.convert(X.format,X.colorSpace),ut=s.convert(X.type),At=S(X.internalFormat,Lt,ut,X.colorSpace),Ct=n.get(R),ot=n.get(X);if(ot.__renderTarget=R,!Ct.__hasExternalTextures){const gt=Math.max(1,R.width>>Z),zt=Math.max(1,R.height>>Z);it===i.TEXTURE_3D||it===i.TEXTURE_2D_ARRAY?e.texImage3D(it,Z,At,gt,zt,R.depth,0,Lt,ut,null):e.texImage2D(it,Z,At,gt,zt,0,Lt,ut,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),wt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,it,ot.__webglTexture,0,oe(R)):(it===i.TEXTURE_2D||it>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,it,ot.__webglTexture,Z),e.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(L,R,X){if(i.bindRenderbuffer(i.RENDERBUFFER,L),R.depthBuffer){const J=R.depthTexture,it=J&&J.isDepthTexture?J.type:null,Z=v(R.stencilBuffer,it),Lt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=oe(R);wt(R)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ut,Z,R.width,R.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,ut,Z,R.width,R.height):i.renderbufferStorage(i.RENDERBUFFER,Z,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Lt,i.RENDERBUFFER,L)}else{const J=R.textures;for(let it=0;it<J.length;it++){const Z=J[it],Lt=s.convert(Z.format,Z.colorSpace),ut=s.convert(Z.type),At=S(Z.internalFormat,Lt,ut,Z.colorSpace),Ct=oe(R);X&&wt(R)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ct,At,R.width,R.height):wt(R)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ct,At,R.width,R.height):i.renderbufferStorage(i.RENDERBUFFER,At,R.width,R.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function vt(L,R){if(R&&R.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=n.get(R.depthTexture);J.__renderTarget=R,(!J.__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),B(R.depthTexture,0);const it=J.__webglTexture,Z=oe(R);if(R.depthTexture.format===1026)wt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,it,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,it,0);else if(R.depthTexture.format===1027)wt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,it,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,it,0);else throw new Error("Unknown depthTexture format")}function Nt(L){const R=n.get(L),X=L.isWebGLCubeRenderTarget===!0;if(R.__boundDepthTexture!==L.depthTexture){const J=L.depthTexture;if(R.__depthDisposeCallback&&R.__depthDisposeCallback(),J){const it=()=>{delete R.__boundDepthTexture,delete R.__depthDisposeCallback,J.removeEventListener("dispose",it)};J.addEventListener("dispose",it),R.__depthDisposeCallback=it}R.__boundDepthTexture=J}if(L.depthTexture&&!R.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");const J=L.texture.mipmaps;J&&J.length>0?vt(R.__webglFramebuffer[0],L):vt(R.__webglFramebuffer,L)}else if(X){R.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer[J]),R.__webglDepthbuffer[J]===void 0)R.__webglDepthbuffer[J]=i.createRenderbuffer(),lt(R.__webglDepthbuffer[J],L,!1);else{const it=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=R.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,Z)}}else{const J=L.texture.mipmaps;if(J&&J.length>0?e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer===void 0)R.__webglDepthbuffer=i.createRenderbuffer(),lt(R.__webglDepthbuffer,L,!1);else{const it=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=R.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,Z)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Qt(L,R,X){const J=n.get(L);R!==void 0&&ct(J.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&Nt(L)}function F(L){const R=L.texture,X=n.get(L),J=n.get(R);L.addEventListener("dispose",E);const it=L.textures,Z=L.isWebGLCubeRenderTarget===!0,Lt=it.length>1;if(Lt||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=R.version,o.memory.textures++),Z){X.__webglFramebuffer=[];for(let ut=0;ut<6;ut++)if(R.mipmaps&&R.mipmaps.length>0){X.__webglFramebuffer[ut]=[];for(let At=0;At<R.mipmaps.length;At++)X.__webglFramebuffer[ut][At]=i.createFramebuffer()}else X.__webglFramebuffer[ut]=i.createFramebuffer()}else{if(R.mipmaps&&R.mipmaps.length>0){X.__webglFramebuffer=[];for(let ut=0;ut<R.mipmaps.length;ut++)X.__webglFramebuffer[ut]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(Lt)for(let ut=0,At=it.length;ut<At;ut++){const Ct=n.get(it[ut]);Ct.__webglTexture===void 0&&(Ct.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&wt(L)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let ut=0;ut<it.length;ut++){const At=it[ut];X.__webglColorRenderbuffer[ut]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[ut]);const Ct=s.convert(At.format,At.colorSpace),ot=s.convert(At.type),gt=S(At.internalFormat,Ct,ot,At.colorSpace,L.isXRRenderTarget===!0),zt=oe(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,zt,gt,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.RENDERBUFFER,X.__webglColorRenderbuffer[ut])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),lt(X.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),nt(i.TEXTURE_CUBE_MAP,R);for(let ut=0;ut<6;ut++)if(R.mipmaps&&R.mipmaps.length>0)for(let At=0;At<R.mipmaps.length;At++)ct(X.__webglFramebuffer[ut][At],L,R,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,At);else ct(X.__webglFramebuffer[ut],L,R,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0);m(R)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Lt){for(let ut=0,At=it.length;ut<At;ut++){const Ct=it[ut],ot=n.get(Ct);let gt=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(gt=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(gt,ot.__webglTexture),nt(gt,Ct),ct(X.__webglFramebuffer,L,Ct,i.COLOR_ATTACHMENT0+ut,gt,0),m(Ct)&&p(gt)}e.unbindTexture()}else{let ut=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ut=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ut,J.__webglTexture),nt(ut,R),R.mipmaps&&R.mipmaps.length>0)for(let At=0;At<R.mipmaps.length;At++)ct(X.__webglFramebuffer[At],L,R,i.COLOR_ATTACHMENT0,ut,At);else ct(X.__webglFramebuffer,L,R,i.COLOR_ATTACHMENT0,ut,0);m(R)&&p(ut),e.unbindTexture()}L.depthBuffer&&Nt(L)}function kt(L){const R=L.textures;for(let X=0,J=R.length;X<J;X++){const it=R[X];if(m(it)){const Z=M(L),Lt=n.get(it).__webglTexture;e.bindTexture(Z,Lt),p(Z),e.unbindTexture()}}}const Rt=[],Dt=[];function _t(L){if(L.samples>0){if(wt(L)===!1){const R=L.textures,X=L.width,J=L.height;let it=i.COLOR_BUFFER_BIT;const Z=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Lt=n.get(L),ut=R.length>1;if(ut)for(let Ct=0;Ct<R.length;Ct++)e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer);const At=L.texture.mipmaps;At&&At.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Ct=0;Ct<R.length;Ct++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(it|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(it|=i.STENCIL_BUFFER_BIT)),ut){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ct]);const ot=n.get(R[Ct]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ot,0)}i.blitFramebuffer(0,0,X,J,0,0,X,J,it,i.NEAREST),l===!0&&(Rt.length=0,Dt.length=0,Rt.push(i.COLOR_ATTACHMENT0+Ct),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Rt.push(Z),Dt.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Dt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Rt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ut)for(let Ct=0;Ct<R.length;Ct++){e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ct]);const ot=n.get(R[Ct]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,ot,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){const R=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[R])}}}function oe(L){return Math.min(r.maxSamples,L.samples)}function wt(L){const R=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function Vt(L){const R=o.render.frame;f.get(L)!==R&&(f.set(L,R),L.update())}function Te(L,R){const X=L.colorSpace,J=L.format,it=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||X!==wr&&X!==""&&(ee.getTransfer(X)===ce?(J!==1023||it!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),R}function Se(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=C,this.setTexture2D=B,this.setTexture2DArray=I,this.setTexture3D=G,this.setTextureCube=N,this.rebindTextures=Qt,this.setupRenderTarget=F,this.updateRenderTargetMipmap=kt,this.updateMultisampleRenderTarget=_t,this.setupDepthRenderbuffer=Nt,this.setupFrameBufferTexture=ct,this.useMultisampledRTT=wt}function zm(i,t){function e(n,r=""){let s;const o=ee.getTransfer(r);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(o===ce)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===33776)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===33776)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===35840)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===36196||n===37492)return o===ce?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===37496)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===37808)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return o===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===36492)return o===ce?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===36283)return s.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const km=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Gm=`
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

}`;class Vm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Pl(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new wn({vertexShader:km,fragmentShader:Gm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ge(new Wn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Hm extends Cr{constructor(t,e){super();const n=this;let r=null,s=1,o=null,a="local-floor",l=1,c=null,f=null,u=null,h=null,d=null,g=null;const _=typeof XRWebGLBinding<"u",m=new Vm,p={},M=e.getContextAttributes();let S=null,v=null;const b=[],y=[],E=new Kt;let T=null;const w=new hn;w.viewport=new ye;const x=new hn;x.viewport=new ye;const A=[w,x],C=new uf;let U=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let K=b[q];return K===void 0&&(K=new Xo,b[q]=K),K.getTargetRaySpace()},this.getControllerGrip=function(q){let K=b[q];return K===void 0&&(K=new Xo,b[q]=K),K.getGripSpace()},this.getHand=function(q){let K=b[q];return K===void 0&&(K=new Xo,b[q]=K),K.getHandSpace()};function B(q){const K=y.indexOf(q.inputSource);if(K===-1)return;const ct=b[K];ct!==void 0&&(ct.update(q.inputSource,q.frame,c||o),ct.dispatchEvent({type:q.type,data:q.inputSource}))}function I(){r.removeEventListener("select",B),r.removeEventListener("selectstart",B),r.removeEventListener("selectend",B),r.removeEventListener("squeeze",B),r.removeEventListener("squeezestart",B),r.removeEventListener("squeezeend",B),r.removeEventListener("end",I),r.removeEventListener("inputsourceschange",G);for(let q=0;q<b.length;q++){const K=y[q];K!==null&&(y[q]=null,b[q].disconnect(K))}U=null,z=null,m.reset();for(const q in p)delete p[q];t.setRenderTarget(S),d=null,h=null,u=null,r=null,v=null,ht.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(r,e)),u},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(q){if(r=q,r!==null){if(S=t.getRenderTarget(),r.addEventListener("select",B),r.addEventListener("selectstart",B),r.addEventListener("selectend",B),r.addEventListener("squeeze",B),r.addEventListener("squeezestart",B),r.addEventListener("squeezeend",B),r.addEventListener("end",I),r.addEventListener("inputsourceschange",G),M.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(E),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let ct=null,lt=null,vt=null;M.depth&&(vt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ct=M.stencil?1027:1026,lt=M.stencil?1020:1014);const Nt={colorFormat:e.RGBA8,depthFormat:vt,scaleFactor:s};u=this.getBinding(),h=u.createProjectionLayer(Nt),r.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),v=new Si(h.textureWidth,h.textureHeight,{format:1023,type:1009,depthTexture:new Cl(h.textureWidth,h.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,ct),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const ct={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,e,ct),r.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Si(d.framebufferWidth,d.framebufferHeight,{format:1023,type:1009,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),ht.setContext(r),ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function G(q){for(let K=0;K<q.removed.length;K++){const ct=q.removed[K],lt=y.indexOf(ct);lt>=0&&(y[lt]=null,b[lt].disconnect(ct))}for(let K=0;K<q.added.length;K++){const ct=q.added[K];let lt=y.indexOf(ct);if(lt===-1){for(let Nt=0;Nt<b.length;Nt++)if(Nt>=y.length){y.push(ct),lt=Nt;break}else if(y[Nt]===null){y[Nt]=ct,lt=Nt;break}if(lt===-1)break}const vt=b[lt];vt&&vt.connect(ct)}}const N=new O,D=new O;function V(q,K,ct){N.setFromMatrixPosition(K.matrixWorld),D.setFromMatrixPosition(ct.matrixWorld);const lt=N.distanceTo(D),vt=K.projectionMatrix.elements,Nt=ct.projectionMatrix.elements,Qt=vt[14]/(vt[10]-1),F=vt[14]/(vt[10]+1),kt=(vt[9]+1)/vt[5],Rt=(vt[9]-1)/vt[5],Dt=(vt[8]-1)/vt[0],_t=(Nt[8]+1)/Nt[0],oe=Qt*Dt,wt=Qt*_t,Vt=lt/(-Dt+_t),Te=Vt*-Dt;if(K.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(Te),q.translateZ(Vt),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),vt[10]===-1)q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Se=Qt+Vt,L=F+Vt,R=oe-Te,X=wt+(lt-Te),J=kt*F/L*Se,it=Rt*F/L*Se;q.projectionMatrix.makePerspective(R,X,J,it,Se,L),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function $(q,K){K===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(K.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(r===null)return;let K=q.near,ct=q.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(ct=m.depthFar)),C.near=x.near=w.near=K,C.far=x.far=w.far=ct,(U!==C.near||z!==C.far)&&(r.updateRenderState({depthNear:C.near,depthFar:C.far}),U=C.near,z=C.far),C.layers.mask=q.layers.mask|6,w.layers.mask=C.layers.mask&3,x.layers.mask=C.layers.mask&5;const lt=q.parent,vt=C.cameras;$(C,lt);for(let Nt=0;Nt<vt.length;Nt++)$(vt[Nt],lt);vt.length===2?V(C,w,x):C.projectionMatrix.copy(w.projectionMatrix),nt(q,C,lt)};function nt(q,K,ct){ct===null?q.matrix.copy(K.matrixWorld):(q.matrix.copy(ct.matrixWorld),q.matrix.invert(),q.matrix.multiply(K.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=os*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(q){l=q,h!==null&&(h.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(C)},this.getCameraTexture=function(q){return p[q]};let Q=null;function et(q,K){if(f=K.getViewerPose(c||o),g=K,f!==null){const ct=f.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let lt=!1;ct.length!==C.cameras.length&&(C.cameras.length=0,lt=!0);for(let F=0;F<ct.length;F++){const kt=ct[F];let Rt=null;if(d!==null)Rt=d.getViewport(kt);else{const _t=u.getViewSubImage(h,kt);Rt=_t.viewport,F===0&&(t.setRenderTargetTextures(v,_t.colorTexture,_t.depthStencilTexture),t.setRenderTarget(v))}let Dt=A[F];Dt===void 0&&(Dt=new hn,Dt.layers.enable(F),Dt.viewport=new ye,A[F]=Dt),Dt.matrix.fromArray(kt.transform.matrix),Dt.matrix.decompose(Dt.position,Dt.quaternion,Dt.scale),Dt.projectionMatrix.fromArray(kt.projectionMatrix),Dt.projectionMatrixInverse.copy(Dt.projectionMatrix).invert(),Dt.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),F===0&&(C.matrix.copy(Dt.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),lt===!0&&C.cameras.push(Dt)}const vt=r.enabledFeatures;if(vt&&vt.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&_){u=n.getBinding();const F=u.getDepthInformation(ct[0]);F&&F.isValid&&F.texture&&m.init(F,r.renderState)}if(vt&&vt.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let F=0;F<ct.length;F++){const kt=ct[F].camera;if(kt){let Rt=p[kt];Rt||(Rt=new Pl,p[kt]=Rt);const Dt=u.getCameraImage(kt);Rt.sourceTexture=Dt}}}}for(let ct=0;ct<b.length;ct++){const lt=y[ct],vt=b[ct];lt!==null&&vt!==void 0&&vt.update(lt,K,c||o)}Q&&Q(q,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}const ht=new Il;ht.setAnimationLoop(et),this.setAnimationLoop=function(q){Q=q},this.dispose=function(){}}}const Li=new Nn,Wm=new ne;function Xm(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Tl(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,M,S,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),u(m,p)):p.isMeshPhongMaterial?(s(m,p),f(m,p)):p.isMeshStandardMaterial?(s(m,p),h(m,p),p.isMeshPhysicalMaterial&&d(m,p,v)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),_(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,M,S):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===1&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===1&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const M=t.get(p),S=M.envMap,v=M.envMapRotation;S&&(m.envMap.value=S,Li.copy(v),Li.x*=-1,Li.y*=-1,Li.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Li.y*=-1,Li.z*=-1),m.envMapRotation.value.setFromMatrix4(Wm.makeRotationFromEuler(Li)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,M,S){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=S*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function f(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function h(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===1&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const M=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function qm(i,t,e,n){let r={},s={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,S){const v=S.program;n.uniformBlockBinding(M,v)}function c(M,S){let v=r[M.id];v===void 0&&(g(M),v=f(M),r[M.id]=v,M.addEventListener("dispose",m));const b=S.program;n.updateUBOMapping(M,b);const y=t.render.frame;s[M.id]!==y&&(h(M),s[M.id]=y)}function f(M){const S=u();M.__bindingPointIndex=S;const v=i.createBuffer(),b=M.__size,y=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,b,y),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,v),v}function u(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(M){const S=r[M.id],v=M.uniforms,b=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let y=0,E=v.length;y<E;y++){const T=Array.isArray(v[y])?v[y]:[v[y]];for(let w=0,x=T.length;w<x;w++){const A=T[w];if(d(A,y,w,b)===!0){const C=A.__offset,U=Array.isArray(A.value)?A.value:[A.value];let z=0;for(let B=0;B<U.length;B++){const I=U[B],G=_(I);typeof I=="number"||typeof I=="boolean"?(A.__data[0]=I,i.bufferSubData(i.UNIFORM_BUFFER,C+z,A.__data)):I.isMatrix3?(A.__data[0]=I.elements[0],A.__data[1]=I.elements[1],A.__data[2]=I.elements[2],A.__data[3]=0,A.__data[4]=I.elements[3],A.__data[5]=I.elements[4],A.__data[6]=I.elements[5],A.__data[7]=0,A.__data[8]=I.elements[6],A.__data[9]=I.elements[7],A.__data[10]=I.elements[8],A.__data[11]=0):(I.toArray(A.__data,z),z+=G.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,C,A.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(M,S,v,b){const y=M.value,E=S+"_"+v;if(b[E]===void 0)return typeof y=="number"||typeof y=="boolean"?b[E]=y:b[E]=y.clone(),!0;{const T=b[E];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return b[E]=y,!0}else if(T.equals(y)===!1)return T.copy(y),!0}return!1}function g(M){const S=M.uniforms;let v=0;const b=16;for(let E=0,T=S.length;E<T;E++){const w=Array.isArray(S[E])?S[E]:[S[E]];for(let x=0,A=w.length;x<A;x++){const C=w[x],U=Array.isArray(C.value)?C.value:[C.value];for(let z=0,B=U.length;z<B;z++){const I=U[z],G=_(I),N=v%b,D=N%G.boundary,V=N+D;v+=D,V!==0&&b-V<G.storage&&(v+=b-V),C.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),C.__offset=v,v+=G.storage}}}const y=v%b;return y>0&&(v+=b-y),M.__size=v,M.__cache={},this}function _(M){const S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),S}function m(M){const S=M.target;S.removeEventListener("dispose",m);const v=o.indexOf(S.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(r[S.id]),delete r[S.id],delete s[S.id]}function p(){for(const M in r)i.deleteBuffer(r[M]);o=[],r={},s={}}return{bind:l,update:c,dispose:p}}class $m{constructor(t={}){const{canvas:e=Au(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const M=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let b=!1;this._outputColorSpace=rn;let y=0,E=0,T=null,w=-1,x=null;const A=new ye,C=new ye;let U=null;const z=new xt(0);let B=0,I=e.width,G=e.height,N=1,D=null,V=null;const $=new ye(0,0,I,G),nt=new ye(0,0,I,G);let Q=!1;const et=new _o;let ht=!1,q=!1;const K=new ne,ct=new O,lt=new ye,vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Nt=!1;function Qt(){return T===null?N:1}let F=n;function kt(P,H){return e.getContext(P,H)}try{const P={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r180"),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",bt,!1),e.addEventListener("webglcontextcreationerror",rt,!1),F===null){const H="webgl2";if(F=kt(H,P),F===null)throw kt(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let Rt,Dt,_t,oe,wt,Vt,Te,Se,L,R,X,J,it,Z,Lt,ut,At,Ct,ot,gt,zt,Pt,pt,Xt;function k(){Rt=new ip(F),Rt.init(),Pt=new zm(F,Rt),Dt=new Kd(F,Rt,t,Pt),_t=new Bm(F,Rt),Dt.reversedDepthBuffer&&h&&_t.buffers.depth.setReversed(!0),oe=new op(F),wt=new wm,Vt=new Om(F,Rt,_t,wt,Dt,Pt,oe),Te=new Jd(v),Se=new np(v),L=new hf(F),pt=new Yd(F,L),R=new rp(F,L,oe,pt),X=new cp(F,R,L,oe),ot=new ap(F,Dt,Vt),ut=new Zd(wt),J=new bm(v,Te,Se,Rt,Dt,pt,ut),it=new Xm(v,wt),Z=new Tm,Lt=new Lm(Rt),Ct=new $d(v,Te,Se,_t,X,d,l),At=new Fm(v,X,Dt),Xt=new qm(F,oe,Dt,_t),gt=new jd(F,Rt,oe),zt=new sp(F,Rt,oe),oe.programs=J.programs,v.capabilities=Dt,v.extensions=Rt,v.properties=wt,v.renderLists=Z,v.shadowMap=At,v.state=_t,v.info=oe}k();const at=new Hm(v,F);this.xr=at,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const P=Rt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=Rt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(P){P!==void 0&&(N=P,this.setSize(I,G,!1))},this.getSize=function(P){return P.set(I,G)},this.setSize=function(P,H,Y=!0){if(at.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}I=P,G=H,e.width=Math.floor(P*N),e.height=Math.floor(H*N),Y===!0&&(e.style.width=P+"px",e.style.height=H+"px"),this.setViewport(0,0,P,H)},this.getDrawingBufferSize=function(P){return P.set(I*N,G*N).floor()},this.setDrawingBufferSize=function(P,H,Y){I=P,G=H,N=Y,e.width=Math.floor(P*Y),e.height=Math.floor(H*Y),this.setViewport(0,0,P,H)},this.getCurrentViewport=function(P){return P.copy(A)},this.getViewport=function(P){return P.copy($)},this.setViewport=function(P,H,Y,j){P.isVector4?$.set(P.x,P.y,P.z,P.w):$.set(P,H,Y,j),_t.viewport(A.copy($).multiplyScalar(N).round())},this.getScissor=function(P){return P.copy(nt)},this.setScissor=function(P,H,Y,j){P.isVector4?nt.set(P.x,P.y,P.z,P.w):nt.set(P,H,Y,j),_t.scissor(C.copy(nt).multiplyScalar(N).round())},this.getScissorTest=function(){return Q},this.setScissorTest=function(P){_t.setScissorTest(Q=P)},this.setOpaqueSort=function(P){D=P},this.setTransparentSort=function(P){V=P},this.getClearColor=function(P){return P.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor(...arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha(...arguments)},this.clear=function(P=!0,H=!0,Y=!0){let j=0;if(P){let W=!1;if(T!==null){const st=T.texture.format;W=st===1033||st===1031||st===1029}if(W){const st=T.texture.type,mt=st===1009||st===1014||st===1012||st===1020||st===1017||st===1018,Et=Ct.getClearColor(),Mt=Ct.getClearAlpha(),Bt=Et.r,Gt=Et.g,It=Et.b;mt?(g[0]=Bt,g[1]=Gt,g[2]=It,g[3]=Mt,F.clearBufferuiv(F.COLOR,0,g)):(_[0]=Bt,_[1]=Gt,_[2]=It,_[3]=Mt,F.clearBufferiv(F.COLOR,0,_))}else j|=F.COLOR_BUFFER_BIT}H&&(j|=F.DEPTH_BUFFER_BIT),Y&&(j|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",bt,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),Ct.dispose(),Z.dispose(),Lt.dispose(),wt.dispose(),Te.dispose(),Se.dispose(),X.dispose(),pt.dispose(),Xt.dispose(),J.dispose(),at.dispose(),at.removeEventListener("sessionstart",Bn),at.removeEventListener("sessionend",Ya),Ei.stop()};function ft(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function bt(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;const P=oe.autoReset,H=At.enabled,Y=At.autoUpdate,j=At.needsUpdate,W=At.type;k(),oe.autoReset=P,At.enabled=H,At.autoUpdate=Y,At.needsUpdate=j,At.type=W}function rt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function tt(P){const H=P.target;H.removeEventListener("dispose",tt),Tt(H)}function Tt(P){Ht(P),wt.remove(P)}function Ht(P){const H=wt.get(P).programs;H!==void 0&&(H.forEach(function(Y){J.releaseProgram(Y)}),P.isShaderMaterial&&J.releaseShaderCache(P))}this.renderBufferDirect=function(P,H,Y,j,W,st){H===null&&(H=vt);const mt=W.isMesh&&W.matrixWorld.determinant()<0,Et=su(P,H,Y,j,W);_t.setMaterial(j,mt);let Mt=Y.index,Bt=1;if(j.wireframe===!0){if(Mt=R.getWireframeAttribute(Y),Mt===void 0)return;Bt=2}const Gt=Y.drawRange,It=Y.attributes.position;let Zt=Gt.start*Bt,ae=(Gt.start+Gt.count)*Bt;st!==null&&(Zt=Math.max(Zt,st.start*Bt),ae=Math.min(ae,(st.start+st.count)*Bt)),Mt!==null?(Zt=Math.max(Zt,0),ae=Math.min(ae,Mt.count)):It!=null&&(Zt=Math.max(Zt,0),ae=Math.min(ae,It.count));const Ae=ae-Zt;if(Ae<0||Ae===1/0)return;pt.setup(W,j,Et,Y,Mt);let _e,fe=gt;if(Mt!==null&&(_e=L.get(Mt),fe=zt,fe.setIndex(_e)),W.isMesh)j.wireframe===!0?(_t.setLineWidth(j.wireframeLinewidth*Qt()),fe.setMode(F.LINES)):fe.setMode(F.TRIANGLES);else if(W.isLine){let Ut=j.linewidth;Ut===void 0&&(Ut=1),_t.setLineWidth(Ut*Qt()),W.isLineSegments?fe.setMode(F.LINES):W.isLineLoop?fe.setMode(F.LINE_LOOP):fe.setMode(F.LINE_STRIP)}else W.isPoints?fe.setMode(F.POINTS):W.isSprite&&fe.setMode(F.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)as("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),fe.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if(Rt.get("WEBGL_multi_draw"))fe.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{const Ut=W._multiDrawStarts,be=W._multiDrawCounts,te=W._multiDrawCount,sn=Mt?L.get(Mt).bytesPerElement:1,Ki=wt.get(j).currentProgram.getUniforms();for(let on=0;on<te;on++)Ki.setValue(F,"_gl_DrawID",on),fe.render(Ut[on]/sn,be[on])}else if(W.isInstancedMesh)fe.renderInstances(Zt,Ae,W.count);else if(Y.isInstancedBufferGeometry){const Ut=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,be=Math.min(Y.instanceCount,Ut);fe.renderInstances(Zt,Ae,be)}else fe.render(Zt,Ae)};function de(P,H,Y){P.transparent===!0&&P.side===2&&P.forceSinglePass===!1?(P.side=1,P.needsUpdate=!0,xs(P,H,Y),P.side=0,P.needsUpdate=!0,xs(P,H,Y),P.side=2):xs(P,H,Y)}this.compile=function(P,H,Y=null){Y===null&&(Y=P),p=Lt.get(Y),p.init(H),S.push(p),Y.traverseVisible(function(W){W.isLight&&W.layers.test(H.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),P!==Y&&P.traverseVisible(function(W){W.isLight&&W.layers.test(H.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),p.setupLights();const j=new Set;return P.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;const st=W.material;if(st)if(Array.isArray(st))for(let mt=0;mt<st.length;mt++){const Et=st[mt];de(Et,Y,W),j.add(Et)}else de(st,Y,W),j.add(st)}),p=S.pop(),j},this.compileAsync=function(P,H,Y=null){const j=this.compile(P,H,Y);return new Promise(W=>{function st(){if(j.forEach(function(mt){wt.get(mt).currentProgram.isReady()&&j.delete(mt)}),j.size===0){W(P);return}setTimeout(st,10)}Rt.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let re=null;function Xn(P){re&&re(P)}function Bn(){Ei.stop()}function Ya(){Ei.start()}const Ei=new Il;Ei.setAnimationLoop(Xn),typeof self<"u"&&Ei.setContext(self),this.setAnimationLoop=function(P){re=P,at.setAnimationLoop(P),P===null?Ei.stop():Ei.start()},at.addEventListener("sessionstart",Bn),at.addEventListener("sessionend",Ya),this.render=function(P,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(at.cameraAutoUpdate===!0&&at.updateCamera(H),H=at.getCamera()),P.isScene===!0&&P.onBeforeRender(v,P,H,T),p=Lt.get(P,S.length),p.init(H),S.push(p),K.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),et.setFromProjectionMatrix(K,2e3,H.reversedDepth),q=this.localClippingEnabled,ht=ut.init(this.clippingPlanes,q),m=Z.get(P,M.length),m.init(),M.push(m),at.enabled===!0&&at.isPresenting===!0){const st=v.xr.getDepthSensingMesh();st!==null&&bo(st,H,-1/0,v.sortObjects)}bo(P,H,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(D,V),Nt=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,Nt&&Ct.addToRenderList(m,P),this.info.render.frame++,ht===!0&&ut.beginShadows();const Y=p.state.shadowsArray;At.render(Y,P,H),ht===!0&&ut.endShadows(),this.info.autoReset===!0&&this.info.reset();const j=m.opaque,W=m.transmissive;if(p.setupLights(),H.isArrayCamera){const st=H.cameras;if(W.length>0)for(let mt=0,Et=st.length;mt<Et;mt++){const Mt=st[mt];Ka(j,W,P,Mt)}Nt&&Ct.render(P);for(let mt=0,Et=st.length;mt<Et;mt++){const Mt=st[mt];ja(m,P,Mt,Mt.viewport)}}else W.length>0&&Ka(j,W,P,H),Nt&&Ct.render(P),ja(m,P,H);T!==null&&E===0&&(Vt.updateMultisampleRenderTarget(T),Vt.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(v,P,H),pt.resetDefaultState(),w=-1,x=null,S.pop(),S.length>0?(p=S[S.length-1],ht===!0&&ut.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function bo(P,H,Y,j){if(P.visible===!1)return;if(P.layers.test(H.layers)){if(P.isGroup)Y=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(H);else if(P.isLight)p.pushLight(P),P.castShadow&&p.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||et.intersectsSprite(P)){j&&lt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(K);const mt=X.update(P),Et=P.material;Et.visible&&m.push(P,mt,Et,Y,lt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||et.intersectsObject(P))){const mt=X.update(P),Et=P.material;if(j&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),lt.copy(P.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),lt.copy(mt.boundingSphere.center)),lt.applyMatrix4(P.matrixWorld).applyMatrix4(K)),Array.isArray(Et)){const Mt=mt.groups;for(let Bt=0,Gt=Mt.length;Bt<Gt;Bt++){const It=Mt[Bt],Zt=Et[It.materialIndex];Zt&&Zt.visible&&m.push(P,mt,Zt,Y,lt.z,It)}}else Et.visible&&m.push(P,mt,Et,Y,lt.z,null)}}const st=P.children;for(let mt=0,Et=st.length;mt<Et;mt++)bo(st[mt],H,Y,j)}function ja(P,H,Y,j){const W=P.opaque,st=P.transmissive,mt=P.transparent;p.setupLightsView(Y),ht===!0&&ut.setGlobalState(v.clippingPlanes,Y),j&&_t.viewport(A.copy(j)),W.length>0&&vs(W,H,Y),st.length>0&&vs(st,H,Y),mt.length>0&&vs(mt,H,Y),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function Ka(P,H,Y,j){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[j.id]===void 0&&(p.state.transmissionRenderTarget[j.id]=new Si(1,1,{generateMipmaps:!0,type:Rt.has("EXT_color_buffer_half_float")||Rt.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ee.workingColorSpace}));const st=p.state.transmissionRenderTarget[j.id],mt=j.viewport||A;st.setSize(mt.z*v.transmissionResolutionScale,mt.w*v.transmissionResolutionScale);const Et=v.getRenderTarget(),Mt=v.getActiveCubeFace(),Bt=v.getActiveMipmapLevel();v.setRenderTarget(st),v.getClearColor(z),B=v.getClearAlpha(),B<1&&v.setClearColor(16777215,.5),v.clear(),Nt&&Ct.render(Y);const Gt=v.toneMapping;v.toneMapping=0;const It=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),p.setupLightsView(j),ht===!0&&ut.setGlobalState(v.clippingPlanes,j),vs(P,Y,j),Vt.updateMultisampleRenderTarget(st),Vt.updateRenderTargetMipmap(st),Rt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let ae=0,Ae=H.length;ae<Ae;ae++){const _e=H[ae],fe=_e.object,Ut=_e.geometry,be=_e.material,te=_e.group;if(be.side===2&&fe.layers.test(j.layers)){const sn=be.side;be.side=1,be.needsUpdate=!0,Za(fe,Y,j,Ut,be,te),be.side=sn,be.needsUpdate=!0,Zt=!0}}Zt===!0&&(Vt.updateMultisampleRenderTarget(st),Vt.updateRenderTargetMipmap(st))}v.setRenderTarget(Et,Mt,Bt),v.setClearColor(z,B),It!==void 0&&(j.viewport=It),v.toneMapping=Gt}function vs(P,H,Y){const j=H.isScene===!0?H.overrideMaterial:null;for(let W=0,st=P.length;W<st;W++){const mt=P[W],Et=mt.object,Mt=mt.geometry,Bt=mt.group;let Gt=mt.material;Gt.allowOverride===!0&&j!==null&&(Gt=j),Et.layers.test(Y.layers)&&Za(Et,H,Y,Mt,Gt,Bt)}}function Za(P,H,Y,j,W,st){P.onBeforeRender(v,H,Y,j,W,st),P.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),W.onBeforeRender(v,H,Y,j,P,st),W.transparent===!0&&W.side===2&&W.forceSinglePass===!1?(W.side=1,W.needsUpdate=!0,v.renderBufferDirect(Y,H,j,W,P,st),W.side=0,W.needsUpdate=!0,v.renderBufferDirect(Y,H,j,W,P,st),W.side=2):v.renderBufferDirect(Y,H,j,W,P,st),P.onAfterRender(v,H,Y,j,W,st)}function xs(P,H,Y){H.isScene!==!0&&(H=vt);const j=wt.get(P),W=p.state.lights,st=p.state.shadowsArray,mt=W.state.version,Et=J.getParameters(P,W.state,st,H,Y),Mt=J.getProgramCacheKey(Et);let Bt=j.programs;j.environment=P.isMeshStandardMaterial?H.environment:null,j.fog=H.fog,j.envMap=(P.isMeshStandardMaterial?Se:Te).get(P.envMap||j.environment),j.envMapRotation=j.environment!==null&&P.envMap===null?H.environmentRotation:P.envMapRotation,Bt===void 0&&(P.addEventListener("dispose",tt),Bt=new Map,j.programs=Bt);let Gt=Bt.get(Mt);if(Gt!==void 0){if(j.currentProgram===Gt&&j.lightsStateVersion===mt)return Qa(P,Et),Gt}else Et.uniforms=J.getUniforms(P),P.onBeforeCompile(Et,v),Gt=J.acquireProgram(Et,Mt),Bt.set(Mt,Gt),j.uniforms=Et.uniforms;const It=j.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(It.clippingPlanes=ut.uniform),Qa(P,Et),j.needsLights=au(P),j.lightsStateVersion=mt,j.needsLights&&(It.ambientLightColor.value=W.state.ambient,It.lightProbe.value=W.state.probe,It.directionalLights.value=W.state.directional,It.directionalLightShadows.value=W.state.directionalShadow,It.spotLights.value=W.state.spot,It.spotLightShadows.value=W.state.spotShadow,It.rectAreaLights.value=W.state.rectArea,It.ltc_1.value=W.state.rectAreaLTC1,It.ltc_2.value=W.state.rectAreaLTC2,It.pointLights.value=W.state.point,It.pointLightShadows.value=W.state.pointShadow,It.hemisphereLights.value=W.state.hemi,It.directionalShadowMap.value=W.state.directionalShadowMap,It.directionalShadowMatrix.value=W.state.directionalShadowMatrix,It.spotShadowMap.value=W.state.spotShadowMap,It.spotLightMatrix.value=W.state.spotLightMatrix,It.spotLightMap.value=W.state.spotLightMap,It.pointShadowMap.value=W.state.pointShadowMap,It.pointShadowMatrix.value=W.state.pointShadowMatrix),j.currentProgram=Gt,j.uniformsList=null,Gt}function Ja(P){if(P.uniformsList===null){const H=P.currentProgram.getUniforms();P.uniformsList=qs.seqWithValue(H.seq,P.uniforms)}return P.uniformsList}function Qa(P,H){const Y=wt.get(P);Y.outputColorSpace=H.outputColorSpace,Y.batching=H.batching,Y.batchingColor=H.batchingColor,Y.instancing=H.instancing,Y.instancingColor=H.instancingColor,Y.instancingMorph=H.instancingMorph,Y.skinning=H.skinning,Y.morphTargets=H.morphTargets,Y.morphNormals=H.morphNormals,Y.morphColors=H.morphColors,Y.morphTargetsCount=H.morphTargetsCount,Y.numClippingPlanes=H.numClippingPlanes,Y.numIntersection=H.numClipIntersection,Y.vertexAlphas=H.vertexAlphas,Y.vertexTangents=H.vertexTangents,Y.toneMapping=H.toneMapping}function su(P,H,Y,j,W){H.isScene!==!0&&(H=vt),Vt.resetTextureUnits();const st=H.fog,mt=j.isMeshStandardMaterial?H.environment:null,Et=T===null?v.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:wr,Mt=(j.isMeshStandardMaterial?Se:Te).get(j.envMap||mt),Bt=j.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Gt=!!Y.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),It=!!Y.morphAttributes.position,Zt=!!Y.morphAttributes.normal,ae=!!Y.morphAttributes.color;let Ae=0;j.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Ae=v.toneMapping);const _e=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,fe=_e!==void 0?_e.length:0,Ut=wt.get(j),be=p.state.lights;if(ht===!0&&(q===!0||P!==x)){const je=P===x&&j.id===w;ut.setState(j,P,je)}let te=!1;j.version===Ut.__version?(Ut.needsLights&&Ut.lightsStateVersion!==be.state.version||Ut.outputColorSpace!==Et||W.isBatchedMesh&&Ut.batching===!1||!W.isBatchedMesh&&Ut.batching===!0||W.isBatchedMesh&&Ut.batchingColor===!0&&W.colorTexture===null||W.isBatchedMesh&&Ut.batchingColor===!1&&W.colorTexture!==null||W.isInstancedMesh&&Ut.instancing===!1||!W.isInstancedMesh&&Ut.instancing===!0||W.isSkinnedMesh&&Ut.skinning===!1||!W.isSkinnedMesh&&Ut.skinning===!0||W.isInstancedMesh&&Ut.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Ut.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Ut.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Ut.instancingMorph===!1&&W.morphTexture!==null||Ut.envMap!==Mt||j.fog===!0&&Ut.fog!==st||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==ut.numPlanes||Ut.numIntersection!==ut.numIntersection)||Ut.vertexAlphas!==Bt||Ut.vertexTangents!==Gt||Ut.morphTargets!==It||Ut.morphNormals!==Zt||Ut.morphColors!==ae||Ut.toneMapping!==Ae||Ut.morphTargetsCount!==fe)&&(te=!0):(te=!0,Ut.__version=j.version);let sn=Ut.currentProgram;te===!0&&(sn=xs(j,H,W));let Ki=!1,on=!1,Fr=!1;const we=sn.getUniforms(),mn=Ut.uniforms;if(_t.useProgram(sn.program)&&(Ki=!0,on=!0,Fr=!0),j.id!==w&&(w=j.id,on=!0),Ki||x!==P){_t.buffers.depth.getReversed()&&P.reversedDepth!==!0&&(P._reversedDepth=!0,P.updateProjectionMatrix()),we.setValue(F,"projectionMatrix",P.projectionMatrix),we.setValue(F,"viewMatrix",P.matrixWorldInverse);const tn=we.map.cameraPosition;tn!==void 0&&tn.setValue(F,ct.setFromMatrixPosition(P.matrixWorld)),Dt.logarithmicDepthBuffer&&we.setValue(F,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&we.setValue(F,"isOrthographic",P.isOrthographicCamera===!0),x!==P&&(x=P,on=!0,Fr=!0)}if(W.isSkinnedMesh){we.setOptional(F,W,"bindMatrix"),we.setOptional(F,W,"bindMatrixInverse");const je=W.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),we.setValue(F,"boneTexture",je.boneTexture,Vt))}W.isBatchedMesh&&(we.setOptional(F,W,"batchingTexture"),we.setValue(F,"batchingTexture",W._matricesTexture,Vt),we.setOptional(F,W,"batchingIdTexture"),we.setValue(F,"batchingIdTexture",W._indirectTexture,Vt),we.setOptional(F,W,"batchingColorTexture"),W._colorsTexture!==null&&we.setValue(F,"batchingColorTexture",W._colorsTexture,Vt));const gn=Y.morphAttributes;if((gn.position!==void 0||gn.normal!==void 0||gn.color!==void 0)&&ot.update(W,Y,sn),(on||Ut.receiveShadow!==W.receiveShadow)&&(Ut.receiveShadow=W.receiveShadow,we.setValue(F,"receiveShadow",W.receiveShadow)),j.isMeshGouraudMaterial&&j.envMap!==null&&(mn.envMap.value=Mt,mn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),j.isMeshStandardMaterial&&j.envMap===null&&H.environment!==null&&(mn.envMapIntensity.value=H.environmentIntensity),on&&(we.setValue(F,"toneMappingExposure",v.toneMappingExposure),Ut.needsLights&&ou(mn,Fr),st&&j.fog===!0&&it.refreshFogUniforms(mn,st),it.refreshMaterialUniforms(mn,j,N,G,p.state.transmissionRenderTarget[P.id]),qs.upload(F,Ja(Ut),mn,Vt)),j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(qs.upload(F,Ja(Ut),mn,Vt),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&we.setValue(F,"center",W.center),we.setValue(F,"modelViewMatrix",W.modelViewMatrix),we.setValue(F,"normalMatrix",W.normalMatrix),we.setValue(F,"modelMatrix",W.matrixWorld),j.isShaderMaterial||j.isRawShaderMaterial){const je=j.uniformsGroups;for(let tn=0,wo=je.length;tn<wo;tn++){const Ti=je[tn];Xt.update(Ti,sn),Xt.bind(Ti,sn)}}return sn}function ou(P,H){P.ambientLightColor.needsUpdate=H,P.lightProbe.needsUpdate=H,P.directionalLights.needsUpdate=H,P.directionalLightShadows.needsUpdate=H,P.pointLights.needsUpdate=H,P.pointLightShadows.needsUpdate=H,P.spotLights.needsUpdate=H,P.spotLightShadows.needsUpdate=H,P.rectAreaLights.needsUpdate=H,P.hemisphereLights.needsUpdate=H}function au(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,H,Y){const j=wt.get(P);j.__autoAllocateDepthBuffer=P.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),wt.get(P.texture).__webglTexture=H,wt.get(P.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:Y,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(P,H){const Y=wt.get(P);Y.__webglFramebuffer=H,Y.__useDefaultFramebuffer=H===void 0};const cu=F.createFramebuffer();this.setRenderTarget=function(P,H=0,Y=0){T=P,y=H,E=Y;let j=!0,W=null,st=!1,mt=!1;if(P){const Mt=wt.get(P);if(Mt.__useDefaultFramebuffer!==void 0)_t.bindFramebuffer(F.FRAMEBUFFER,null),j=!1;else if(Mt.__webglFramebuffer===void 0)Vt.setupRenderTarget(P);else if(Mt.__hasExternalTextures)Vt.rebindTextures(P,wt.get(P.texture).__webglTexture,wt.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const It=P.depthTexture;if(Mt.__boundDepthTexture!==It){if(It!==null&&wt.has(It)&&(P.width!==It.image.width||P.height!==It.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Vt.setupDepthRenderbuffer(P)}}const Bt=P.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(mt=!0);const Gt=wt.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Gt[H])?W=Gt[H][Y]:W=Gt[H],st=!0):P.samples>0&&Vt.useMultisampledRTT(P)===!1?W=wt.get(P).__webglMultisampledFramebuffer:Array.isArray(Gt)?W=Gt[Y]:W=Gt,A.copy(P.viewport),C.copy(P.scissor),U=P.scissorTest}else A.copy($).multiplyScalar(N).floor(),C.copy(nt).multiplyScalar(N).floor(),U=Q;if(Y!==0&&(W=cu),_t.bindFramebuffer(F.FRAMEBUFFER,W)&&j&&_t.drawBuffers(P,W),_t.viewport(A),_t.scissor(C),_t.setScissorTest(U),st){const Mt=wt.get(P.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+H,Mt.__webglTexture,Y)}else if(mt){const Mt=H;for(let Bt=0;Bt<P.textures.length;Bt++){const Gt=wt.get(P.textures[Bt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Bt,Gt.__webglTexture,Y,Mt)}}else if(P!==null&&Y!==0){const Mt=wt.get(P.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Mt.__webglTexture,Y)}w=-1},this.readRenderTargetPixels=function(P,H,Y,j,W,st,mt,Et=0){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=wt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&mt!==void 0&&(Mt=Mt[mt]),Mt){_t.bindFramebuffer(F.FRAMEBUFFER,Mt);try{const Bt=P.textures[Et],Gt=Bt.format,It=Bt.type;if(!Dt.textureFormatReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Dt.textureTypeReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=P.width-j&&Y>=0&&Y<=P.height-W&&(P.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+Et),F.readPixels(H,Y,j,W,Pt.convert(Gt),Pt.convert(It),st))}finally{const Bt=T!==null?wt.get(T).__webglFramebuffer:null;_t.bindFramebuffer(F.FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(P,H,Y,j,W,st,mt,Et=0){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=wt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&mt!==void 0&&(Mt=Mt[mt]),Mt)if(H>=0&&H<=P.width-j&&Y>=0&&Y<=P.height-W){_t.bindFramebuffer(F.FRAMEBUFFER,Mt);const Bt=P.textures[Et],Gt=Bt.format,It=Bt.type;if(!Dt.textureFormatReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Dt.textureTypeReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Zt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Zt),F.bufferData(F.PIXEL_PACK_BUFFER,st.byteLength,F.STREAM_READ),P.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+Et),F.readPixels(H,Y,j,W,Pt.convert(Gt),Pt.convert(It),0);const ae=T!==null?wt.get(T).__webglFramebuffer:null;_t.bindFramebuffer(F.FRAMEBUFFER,ae);const Ae=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Ru(F,Ae,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Zt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,st),F.deleteBuffer(Zt),F.deleteSync(Ae),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(P,H=null,Y=0){const j=Math.pow(2,-Y),W=Math.floor(P.image.width*j),st=Math.floor(P.image.height*j),mt=H!==null?H.x:0,Et=H!==null?H.y:0;Vt.setTexture2D(P,0),F.copyTexSubImage2D(F.TEXTURE_2D,Y,0,0,mt,Et,W,st),_t.unbindTexture()};const lu=F.createFramebuffer(),uu=F.createFramebuffer();this.copyTextureToTexture=function(P,H,Y=null,j=null,W=0,st=null){st===null&&(W!==0?(as("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),st=W,W=0):st=0);let mt,Et,Mt,Bt,Gt,It,Zt,ae,Ae;const _e=P.isCompressedTexture?P.mipmaps[st]:P.image;if(Y!==null)mt=Y.max.x-Y.min.x,Et=Y.max.y-Y.min.y,Mt=Y.isBox3?Y.max.z-Y.min.z:1,Bt=Y.min.x,Gt=Y.min.y,It=Y.isBox3?Y.min.z:0;else{const gn=Math.pow(2,-W);mt=Math.floor(_e.width*gn),Et=Math.floor(_e.height*gn),P.isDataArrayTexture?Mt=_e.depth:P.isData3DTexture?Mt=Math.floor(_e.depth*gn):Mt=1,Bt=0,Gt=0,It=0}j!==null?(Zt=j.x,ae=j.y,Ae=j.z):(Zt=0,ae=0,Ae=0);const fe=Pt.convert(H.format),Ut=Pt.convert(H.type);let be;H.isData3DTexture?(Vt.setTexture3D(H,0),be=F.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(Vt.setTexture2DArray(H,0),be=F.TEXTURE_2D_ARRAY):(Vt.setTexture2D(H,0),be=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,H.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,H.unpackAlignment);const te=F.getParameter(F.UNPACK_ROW_LENGTH),sn=F.getParameter(F.UNPACK_IMAGE_HEIGHT),Ki=F.getParameter(F.UNPACK_SKIP_PIXELS),on=F.getParameter(F.UNPACK_SKIP_ROWS),Fr=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,_e.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,_e.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Bt),F.pixelStorei(F.UNPACK_SKIP_ROWS,Gt),F.pixelStorei(F.UNPACK_SKIP_IMAGES,It);const we=P.isDataArrayTexture||P.isData3DTexture,mn=H.isDataArrayTexture||H.isData3DTexture;if(P.isDepthTexture){const gn=wt.get(P),je=wt.get(H),tn=wt.get(gn.__renderTarget),wo=wt.get(je.__renderTarget);_t.bindFramebuffer(F.READ_FRAMEBUFFER,tn.__webglFramebuffer),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,wo.__webglFramebuffer);for(let Ti=0;Ti<Mt;Ti++)we&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,wt.get(P).__webglTexture,W,It+Ti),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,wt.get(H).__webglTexture,st,Ae+Ti)),F.blitFramebuffer(Bt,Gt,mt,Et,Zt,ae,mt,Et,F.DEPTH_BUFFER_BIT,F.NEAREST);_t.bindFramebuffer(F.READ_FRAMEBUFFER,null),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(W!==0||P.isRenderTargetTexture||wt.has(P)){const gn=wt.get(P),je=wt.get(H);_t.bindFramebuffer(F.READ_FRAMEBUFFER,lu),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,uu);for(let tn=0;tn<Mt;tn++)we?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,gn.__webglTexture,W,It+tn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,gn.__webglTexture,W),mn?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,je.__webglTexture,st,Ae+tn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,je.__webglTexture,st),W!==0?F.blitFramebuffer(Bt,Gt,mt,Et,Zt,ae,mt,Et,F.COLOR_BUFFER_BIT,F.NEAREST):mn?F.copyTexSubImage3D(be,st,Zt,ae,Ae+tn,Bt,Gt,mt,Et):F.copyTexSubImage2D(be,st,Zt,ae,Bt,Gt,mt,Et);_t.bindFramebuffer(F.READ_FRAMEBUFFER,null),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else mn?P.isDataTexture||P.isData3DTexture?F.texSubImage3D(be,st,Zt,ae,Ae,mt,Et,Mt,fe,Ut,_e.data):H.isCompressedArrayTexture?F.compressedTexSubImage3D(be,st,Zt,ae,Ae,mt,Et,Mt,fe,_e.data):F.texSubImage3D(be,st,Zt,ae,Ae,mt,Et,Mt,fe,Ut,_e):P.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,st,Zt,ae,mt,Et,fe,Ut,_e.data):P.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,st,Zt,ae,_e.width,_e.height,fe,_e.data):F.texSubImage2D(F.TEXTURE_2D,st,Zt,ae,mt,Et,fe,Ut,_e);F.pixelStorei(F.UNPACK_ROW_LENGTH,te),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,sn),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Ki),F.pixelStorei(F.UNPACK_SKIP_ROWS,on),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Fr),st===0&&H.generateMipmaps&&F.generateMipmap(be),_t.unbindTexture()},this.initRenderTarget=function(P){wt.get(P).__webglFramebuffer===void 0&&Vt.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?Vt.setTextureCube(P,0):P.isData3DTexture?Vt.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?Vt.setTexture2DArray(P,0):Vt.setTexture2D(P,0),_t.unbindTexture()},this.resetState=function(){y=0,E=0,T=null,_t.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}}function Ol(i,t=!1){const e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},o={},a=i[0].morphTargetsRelative,l=new se;let c=0;for(let f=0;f<i.length;++f){const u=i[f];let h=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in u.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;s[d]===void 0&&(s[d]=[]),s[d].push(u.attributes[d]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in u.morphAttributes){if(!r.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;o[d]===void 0&&(o[d]=[]),o[d].push(u.morphAttributes[d])}if(t){let d;if(e)d=u.index.count;else if(u.attributes.position!==void 0)d=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,f),c+=d}}if(e){let f=0;const u=[];for(let h=0;h<i.length;++h){const d=i[h].index;for(let g=0;g<d.count;++g)u.push(d.getX(g)+f);f+=i[h].attributes.position.count}l.setIndex(u)}for(const f in s){const u=Zc(s[f]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,u)}for(const f in o){const u=o[f][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let h=0;h<u;++h){const d=[];for(let _=0;_<o[f].length;++_)d.push(o[f][_][h]);const g=Zc(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(g)}}return l}function Zc(i){let t,e,n,r=-1,s=0;for(let c=0;c<i.length;++c){const f=i[c];if(t===void 0&&(t=f.array.constructor),t!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=f.itemSize),e!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=f.normalized),n!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=f.gpuType),r!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=f.count*e}const o=new t(s),a=new Ce(o,e,n);let l=0;for(let c=0;c<i.length;++c){const f=i[c];if(f.isInterleavedBufferAttribute){const u=l/e;for(let h=0,d=f.count;h<d;h++)for(let g=0;g<e;g++){const _=f.getComponent(h,g);a.setComponent(h+u,g,_)}}else o.set(f.array,l);l+=f.count*e}return r!==void 0&&(a.gpuType=r),a}const{sin:Zn,cos:ia,PI:Vs}=Math,fr=(i,t,e,n)=>{const r=new ei;return r.position.set(t,e,n),i.add(r),r};function hr(i,t,e){const n=e.map(([s,o,a,l,c,f,u,h=0,d=0])=>{const g=new li(1,16,12);g.scale(l,c,f).rotateZ(h).rotateX(d).translate(s,o,a);const _=new xt(u),m=[];for(let p=0;p<g.attributes.position.count;p++)m.push(_.r,_.g,_.b);return g.setAttribute("color",new Ft(m,3)),g}),r=new ge(Ol(n),t);r.castShadow=r.receiveShadow=!0,i.add(r)}function Ym(i){const t=new li(1,104,64),e=t.attributes.position,n=[];for(let r=0;r<e.count;r++){const s=e.getX(r),o=e.getY(r),a=e.getZ(r),l=s*12+a*2+i(o*9,a*5),c=o*7+a*6+i(s*10,a*7),f=1+.032*i(l,c)+.018*i(2*l,2*c)+.011*i(4*l,4*c),u=1+.23*s*s+.07*s;e.setXYZ(r,.615*s*f,.325*o*f*u+.03*s*s,.285*a*f*u);const h=.83+.16*o+.09*i(l,c)+.045*i(l*4,c*4);n.push(h,h*.93,h*.78)}return t.setAttribute("color",new Ft(n,3)),t.computeVertexNormals(),t}function jm(i,t,e,n){const r=Ym(e);n.repeat.set(2,1);const s=new pn({roughness:1,vertexColors:!0,map:n,bumpMap:n,bumpScale:.008}),o=new pn({roughness:.81,vertexColors:!0}),a=4535079,l=13286560,c=2170139;return[[-9,29,-.32,1],[-12,27,3.57,.9],[-7.6,26,-.6,.77],[12,16,2.6,1],[14,14,.5,.91]].map(([h,d,g,_],m)=>{const p=fr(i,h,t(h,d),d);p.scale.setScalar(_);const M=fr(p,0,.69,0),S=new ge(r,s);S.castShadow=S.receiveShadow=!0,M.add(S),hr(M,s,[[-.57,-.04,0,.086,.165,.081,15655114,.37]]);const v=fr(M,.38,.018,0);hr(v,s,[[.158,0,0,.317,.186,.181,16774110]]);const b=fr(v,.404,.018,0),y=[[.063,-.02,0,.188,.133,.122,a,-.47],[.174,-.094,0,.141,.086,.086,5849142,-.53],[.268,-.153,0,.046,.046,.067,c,-.51],[.206,-.164,0,.061,.028,.061,8413779,-.37]];for(const x of[-1,1])y.push([-.042,.044,x*.163,.057,.028,.114,a,0,x*.25],[-.038,.055,x*.169,.043,.019,.084,9922905,0,x*.25],[.111,.011,x*.108,.027,.023,.017,10185785],[.117,.013,x*.121,.018,.011,.009,1249035],[.125,.019,x*.128,.005,.005,.003,16774367],[.295,-.135,x*.038,.012,.009,.009,1117964]);hr(b,o,y),hr(b,s,[[.014,.092,0,.14,.086,.126,16773078,-.25]]);const E=[];for(const x of[-1,1])for(const A of[-1,1]){const C=fr(M,x*.355,-.036,A*.139);hr(C,o,[[0,-.145,0,.099,.201,.086,l],[0,-.277,0,.055,.115,.05,a]]);const U=fr(C,0,-.313,0);hr(U,o,[[0,-.14,0,.038,.176,.035,a],[.019,-.294,0,.061,.043,.044,c,.13]]),E.push({thigh:C,shin:U,phase:(x*A<0?Vs:0)+(x<0?.52:0)})}const T={root:p,ridden:!1,speed:0,steps:0};p.rotation.y=g;let w=0;return T.animate=(x,A)=>{const C=x*(.94+.037*m)+m*3.9,U=C%14,z=Math.min(1,U/6),B=z-Zn(2*Vs*z)/(2*Vs),I=1.95*(Math.floor(C/14)+B),G=m%2?1.29:-1.34,N=Math.max(0,Math.min(.05,I-w));w=I;let D=Zn(Vs*z),V=I*9.5;if(N>0){const nt=p.rotation.y+N/G,Q=p.position.x+N*ia(nt),et=p.position.z-N*Zn(nt);A(Q,et,p.position.y)?(p.position.set(Q,t(Q,et),et),p.rotation.y=nt):p.rotation.y+=N*4}M.position.y=.69+.014*D*Zn(V*2)+.004*Zn(C*2);const $=Fn.smoothstep(U,5,6.6)*(1-Fn.smoothstep(U,11.4,13.9));v.rotation.z=.56-1.45*$+.049*Zn(3*C)+.046*D*ia(V),b.rotation.z=-.57+.31*$+.08*Zn(4*C),b.rotation.y=.17*Zn(C*1.13);for(const{thigh:nt,shin:Q,phase:et}of E)nt.rotation.z=D*.28*Zn(V+et),Q.rotation.z=-D*.41*Math.max(0,ia(V+et))},T})}const{sin:pe,cos:vn,PI:yn,pow:Km}=Math,Vr=2*yn,Gi=(i,t=1)=>new xt(i).multiplyScalar(t);function Zm(i,t){const e=[],n=[],r=[];function s(u,h,d){const g=e.length/3;for(let _=0;_<=u;_++)for(let m=0;m<=h;m++){const[p,M,S,v]=d(_/u,m/h);e.push(p,M,S),n.push(v.r,v.g,v.b);const b=g+_*(h+1)+m,y=b-h-1;_&&m&&r.push(y-1,y,b,b,b-1,y-1)}}const o=7376949;function a(u,h){s(6,5,(d,g)=>{const[_,m,p]=u(d),M=Vr*g;return[_+h*vn(M),m,p+h*pe(M),Gi(o,.48+.58*d)]})}const l=u=>[.067*pe(yn*u)+.026*u,u,.032*pe(u*5)];a(l,.007);for(let u=0;u<6;u++){const h=u*2.4,[d,g,_]=l(.13+u*.108),m=(i===5?.32:.235)*(1-.08*u);s(5,4,(p,M)=>{const S=M*2-1,v=p*m,b=pe(yn*p)*S*m*(i===5?.32:i===2?.23:.137);return[d+v*vn(h)-b*pe(h),g+m*(.4*p+.32*pe(yn*p))+.32*Math.abs(b),_+v*pe(h)+b*vn(h),Gi(o,(.52+.65*p)*(S===0?1.56:.84+.13*S))]})}function c(u,h,d=!1){const[g,_,m]=u,p=i===2,M=d?5:[9,22,5,5,15,5][i],S=.18+i*.043,v=(y,E,T,w)=>[g+y*h,_+h*(E*vn(S)-T*pe(S)),m+h*(T*vn(S)+E*pe(S)),w];for(let y=0;y<M;y++){const E=i===1&&y>=12,T=Vr*(E?(y-11.5)/10:y/(i===1?12:M)),w=[.43,.184,.64,.69,.188,.68][i];s(5,4,(x,A)=>{const C=A*2-1,U=Km(Math.max(0,pe(yn*x)),.46);let z=.07+x*(E?.73:.94),B=C*w*(.05+U)*(.47+.68*x),I=.1*x+(.15+.15*pe(y*4)+.32*E)*x*x;i===3&&(I=.72*x*x),p&&(z=.18+.29*x+.55*x**4,I=1.45*x+.28*pe(yn*x),B=C*z*.78*(1-x**8)),d&&(z=.055+.38*pe(x*yn),I=x*1.32,B=C*z*.82),I+=.13*C*C*U+.045*pe(y+x*5)*C,z-=.08*C*C*x;const G=Gi(t,(.48+.98*x)*(.96+.085*vn(C*6))*(E?1.12:1));return v(z*vn(T)-B*pe(T),I,z*pe(T)+B*vn(T),G)})}if(d)return;const b=p?.99:.12;s(5,12,(y,E)=>{const T=Vr*E,w=.29*pe(yn*y);return v(w*vn(T),b-.16*vn(yn*y),w*pe(T),Gi(16755984,.55+.78*y))});for(let y=0;y<12;y++){const E=y*2.4,T=.25*Math.sqrt(y/12);s(3,4,(w,x)=>v(T*vn(E)+.043*pe(yn*w)*vn(Vr*x),b+.08+w*(.18+.052*pe(5*y)),T*pe(E)+.043*pe(yn*w)*pe(Vr*x),Gi(16765493,.64+w)))}}c(l(1),i===5?.114:.139);for(const u of i===5?[-1,1]:[1]){const[h,d,g]=l(.58),_=m=>[h+u*.139*m,d+m*(i===5?.34:.236)+.024*pe(yn*m),g+.085*m];a(_,.004),c(_(1),i===5?.09:.067,i!==5)}const f=new se;return f.setAttribute("position",new Ft(e,3)),f.setAttribute("color",new Ft(n,3)),f.setIndex(r),f.computeVertexNormals(),f}function Jm(i,t,e,...n){const r=new Kt(1e4,1e4),s={value:2.5};for(const f of n)f.onBeforeCompile=u=>{u.uniforms.focus={value:r},u.uniforms.flowerRange=s,u.vertexShader=`uniform vec2 focus; uniform float flowerRange;
`+u.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      if(distance(instanceMatrix[3].xz,focus)<flowerRange)gl_Position=vec4(2.,2.,2.,1.);
    `)};const o=new pn({vertexColors:!0,side:2,roughness:.96}),a=e.map((f,u)=>{const h=new Hn(Zm(u,f),o,1024);return h.frustumCulled=!1,h.layers.set(3),h.receiveShadow=!0,h.count=0,i.add(h),h}),l=new Re,c=new Map;for(const f of t){const u=Math.floor(f.x/4)+Math.floor(f.z/4)*128;c.has(u)||c.set(u,[]),c.get(u).push(f)}return(f,u=2.5)=>{if(!(s.value===u&&(f.x-r.x)**2+(f.z-r.y)**2<.04)){s.value=u,r.set(f.x,f.z);for(const h of a)h.count=0;for(let h=Math.floor((f.x-u)/4);h<=Math.floor((f.x+u)/4);h++)for(let d=Math.floor((f.z-u)/4);d<=Math.floor((f.z+u)/4);d++)for(const g of c.get(h+d*128)||[]){if((g.x-f.x)**2+(g.z-f.z)**2>=u*u)continue;const _=a[g.species],m=_.count++;l.position.set(g.x,g.y,g.z),l.rotation.set(.064*pe(g.z*71),g.x*74+g.z*47,.067*pe(g.x*83)),l.scale.set(g.r/.13,g.h,g.r/.13),l.updateMatrix(),_.setMatrixAt(m,l.matrix),_.setColorAt(m,Gi(16777215,g.c.r/Gi(e[g.species]).r))}for(const h of a)h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}}}class Qm extends ge{constructor(t,e={}){super(t),this.isWater=!0;const n=this,r=e.textureWidth!==void 0?e.textureWidth:512,s=e.textureHeight!==void 0?e.textureHeight:512,o=e.clipBias!==void 0?e.clipBias:0,a=e.alpha!==void 0?e.alpha:1,l=e.time!==void 0?e.time:0,c=e.waterNormals!==void 0?e.waterNormals:null,f=e.sunDirection!==void 0?e.sunDirection:new O(.70707,.70707,0),u=new xt(e.sunColor!==void 0?e.sunColor:16777215),h=new xt(e.waterColor!==void 0?e.waterColor:8355711),d=e.eye!==void 0?e.eye:new O(0,0,0),g=e.distortionScale!==void 0?e.distortionScale:20,_=e.side!==void 0?e.side:0,m=e.fog!==void 0?e.fog:!1,p=new _i,M=new O,S=new O,v=new O,b=new ne,y=new O(0,0,-1),E=new ye,T=new O,w=new O,x=new ye,A=new ne,C=new hn,U=new Si(r,s),z={name:"MirrorShader",uniforms:ga.merge([dt.fog,dt.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new ne},sunColor:{value:new xt(8355711)},sunDirection:{value:new O(.70707,.70707,0)},eye:{value:new O},waterColor:{value:new xt(5592405)}}]),vertexShader:`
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
				}`},B=new wn({name:z.name,uniforms:ga.clone(z.uniforms),vertexShader:z.vertexShader,fragmentShader:z.fragmentShader,lights:!0,side:_,fog:m});B.uniforms.mirrorSampler.value=U.texture,B.uniforms.textureMatrix.value=A,B.uniforms.alpha.value=a,B.uniforms.time.value=l,B.uniforms.normalSampler.value=c,B.uniforms.sunColor.value=u,B.uniforms.waterColor.value=h,B.uniforms.sunDirection.value=f,B.uniforms.distortionScale.value=g,B.uniforms.eye.value=d,n.material=B,n.onBeforeRender=function(I,G,N){if(S.setFromMatrixPosition(n.matrixWorld),v.setFromMatrixPosition(N.matrixWorld),b.extractRotation(n.matrixWorld),M.set(0,0,1),M.applyMatrix4(b),T.subVectors(S,v),T.dot(M)>0)return;T.reflect(M).negate(),T.add(S),b.extractRotation(N.matrixWorld),y.set(0,0,-1),y.applyMatrix4(b),y.add(v),w.subVectors(S,y),w.reflect(M).negate(),w.add(S),C.position.copy(T),C.up.set(0,1,0),C.up.applyMatrix4(b),C.up.reflect(M),C.lookAt(w),C.far=N.far,C.updateMatrixWorld(),C.projectionMatrix.copy(N.projectionMatrix),A.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),A.multiply(C.projectionMatrix),A.multiply(C.matrixWorldInverse),p.setFromNormalAndCoplanarPoint(M,S),p.applyMatrix4(C.matrixWorldInverse),E.set(p.normal.x,p.normal.y,p.normal.z,p.constant);const D=C.projectionMatrix;x.x=(Math.sign(E.x)+D.elements[8])/D.elements[0],x.y=(Math.sign(E.y)+D.elements[9])/D.elements[5],x.z=-1,x.w=(1+D.elements[10])/D.elements[14],E.multiplyScalar(2/E.dot(x)),D.elements[2]=E.x,D.elements[6]=E.y,D.elements[10]=E.z+1-o,D.elements[14]=E.w,d.setFromMatrixPosition(N.matrixWorld);const V=I.getRenderTarget(),$=I.xr.enabled,nt=I.shadowMap.autoUpdate;n.visible=!1,I.xr.enabled=!1,I.shadowMap.autoUpdate=!1,I.setRenderTarget(U),I.state.buffers.depth.setMask(!0),I.autoClear===!1&&I.clear(),I.render(G,C),n.visible=!0,I.xr.enabled=$,I.shadowMap.autoUpdate=nt,I.setRenderTarget(V);const Q=N.viewport;Q!==void 0&&I.state.viewport(Q)}}}const{sin:Ln,cos:vr,abs:ti,max:In,min:$s,floor:Vi,hypot:Ua,pow:t0}=Math;let ls=917;const yt=()=>(ls=ls*16807%2147483647)/2147483647,Ie=i=>In(0,$s(1,i)),oi=i=>i*i*(3-2*i),Ys=(i,t,e)=>i+(t-i)*e,e0=Float32Array.from({length:65536},()=>yt()*2-1),Hs=(i,t)=>e0[(i&255)+256*(t&255)];function Ot(i,t){const e=Vi(i),n=Vi(t),r=oi(i-e),s=oi(t-n);return Ys(Ys(Hs(e,n),Hs(e+1,n),r),Ys(Hs(e,n+1),Hs(e+1,n+1),r),s)}const he=(i,t=1)=>new xt(i).multiplyScalar(t);function yr(i=!1){const t=new Uint8Array(1048576);for(let n=0;n<t.length;n+=4){let r=n/4%512/2,s=Vi(n/2048)/2;const o=147+39*Ot(r/4,s/4)+34*Ot(r,s)+75*(yt()-.5);t.set(i?[128+35*Ot(r/3,s),128+56*Ot(r/3,s),249,255]:[o,o,o,255],n)}const e=new ds(t,512,512);return e.wrapS=e.wrapT=1e3,e.generateMipmaps=!0,e.magFilter=1006,e.minFilter=1008,e.needsUpdate=!0,e}function va(i,t,e,n,r,s,o,a){const l=new Wn(t,e,n,r).rotateX(-Math.PI/2).translate(0,0,s),c=l.attributes.position;for(let u=0;u<c.count;u++)c.setY(u,o(c.getX(u),c.getZ(u)));l.computeVertexNormals();const f=new ge(l,a);return i.add(f),f}function xa(i,t){const{position:e,normal:n}=i.geometry.attributes,r=new Float32Array(e.count*3);for(let s=0;s<e.count;s++)t(e.getX(s),e.getY(s),e.getZ(s),n.getY(s),s).toArray(r,s*3);i.geometry.setAttribute("color",new Ce(r,3))}function n0(i,t){const e=[[-191,-129,33],[-157,-125,38],[-120,-125,64],[-81,-133,58],[-46,-130,50],[-8,-138,52],[21,-130,28],[78,-161,31],[119,-152,44],[164,-147,55],[201,-111,47]];function n(o,a){const l=o+2.7*Ot(o/21,a/23)+.78*Ot(o/6,a/9);let c=-90;for(const[g,_,m]of e){const p=a-_,M=l-g+p*(g<30?.33:-.23);c=In(c,m-Ua(M*.94,p*.82)+ti(p)*.09)}let f=0,u=1;for(let g=21;g>.31;g*=.49){const _=1-ti(Ot((l+.26*a)/g,a/(g*1.48)));f+=u*(_*_-.42)*g*.46,u=.38+_*.75}const h=ti(Ot((l+.34*a)/1.6,a/6)),d=ti(Ot((o+.4*a)/.82,a/2.4))+.48*ti(Ot(o/.51,a/.67));return In(-6,c+f-1.31*h-.84*d+.49*Ot(o/.65,a/.86),10+8*Ot(o/40,a/26)+f*.58-ti(a+120)*.32)}const r=va(i,460,143,920,300,-127,n,new pn({vertexColors:!0,map:t,roughness:1,bumpMap:t,bumpScale:.31}));t.repeat.set(13,5),r.material.onBeforeCompile=o=>{o.fragmentShader=o.fragmentShader.replace("#include <color_fragment>",`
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
    `)};let s=-100;return xa(r,(o,a,l,c,f)=>{f%921===0&&(s=-100),s=In(s-.29,a);const u=Ie((s-a)*.62),h=6*Ot(o/5,l/7)+4*Ot(o+.35*l,l/3)+3*(yt()-.5),d=oi(Ie(.47+(a-28+38*(c-.64)+h-In(0,o-15)*.74)*.23)),g=he(4474710).lerp(he(9532249),Ie(.48+.46*Ot(o/8,l/9)+.31*Ot(o/2,a/3))).lerp(he(2700620),oi(Ie((o-16)/33))).multiplyScalar(.55+.85*yt()),_=he(10074079,1.44).lerp(he(16775930,2.43),d*(1-u));return g.lerp(_,d).lerp(he(1320778),u*(.83-.22*d))}),r}const Sr=i=>3.9+3.3*Ln((34-i)*.36+1.1)-10*oi(Ie((i-35)/5.8))+.3*Ln(i*.88),Hi=(i,t)=>ti(i-Sr(t))/Ua(1,(Sr(t+.1)-Sr(t-.1))*5)-1.23-.22*Ln(t*.69)+.12*Ot(i*2,t*2),us=(i,t)=>oi(Ie(In((23-t)/39,(i-9)/25,(-i-20)/26)+.15*Ot(i/9,t/10)));function ni(i,t){const e=Hi(i,t),r=In(0,ti(i)-17,-t-41,t-53)*(.095+.062*Ot(i/20,t/17))+.01*In(0,32-t),s=.32+.58*oi(Ie((t-39)/4.5))+.18*Ot(i/6,t/6)+.06*Ot(i/2,t/2)+.028*Ot(4*i,4*t)+r,o=us(i,t)*(.6+.59*Ot(i/6,t/7)+.18*Ot(i/2,t/3))*oi(Ie(e/6));return Ys(-.48+.13*Ot(i,t),s+o,oi(Ie((e+1.05)/2.05)))}function i0(i){const t=yr();t.repeat.set(24,24);const e=va(i,184,184,538,538,0,ni,new pn({vertexColors:!0,map:t,bumpMap:t,bumpScale:.034,roughness:1}));e.receiveShadow=!0,e.material.onBeforeCompile=r=>{r.fragmentShader=r.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 groundPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 patchUV=groundPos.xz*vec2(.0026,.005);
      float lightPatch=smoothstep(.43,.68,texture2D(map,patchUV).r);
      diffuseColor.rgb*=mix(vec3(.72,.81,.92),vec3(1.25,1.16,.99),lightPatch);
    `)},xa(e,(r,s,o)=>{const a=he(2443811).lerp(he(8227138),Ie(.48+.41*Ot(r/8,o/7)+.31*Ot(r,o)+.26*Ot(r/3,o/3)));a.lerp(he(7963240),Ie(.47*Ot(r/3,o/4)+.35*us(r,o)));const l=Ie(1.52-Hi(r,o)*2+.36*Ot(r*3,o*3));return a.multiplyScalar(.68+.62*yt()).lerp(he(6772805,.5+yt()),l).lerp(he(2572096),Ie(-s*3))});const n=va(i,520,460,270,230,28,(r,s)=>{const o=In(ti(r)-62,s-62);return In(-8,o*(.32+.16*Ot(r/36,s/45))+4*Ot(r/9,s/11)+Ot(r,s)-9)},new pn({vertexColors:!0,roughness:1}));return xa(n,(r,s,o)=>he(2504229).lerp(he(4737097),Ie(s/25)).multiplyScalar(.65+yt()*.42)),{land:e,rim:n}}function r0(i,t){const e=[],n=[],r=new Map,s=new ne,o=new bi,a=new O;function l(v,b,y,E,T,w,x,A){const C=yt()*6.28;if(t?.(b,E))return;const U=v+":"+Vi(b/12)+":"+Vi(E/12);r.has(U)||r.set(U,{type:v,items:[]}),o.setFromAxisAngle(a.set(0,1,0),C),s.compose(new O(b,y,E),o,a.set(T,w,x)),r.get(U).items.push([s.clone(),A])}const c=new ao({side:2,vertexColors:!0}),f=[];function u(v){const b=[],y=[];function E(w,x,A,C,U=C){b.push(...w,...x,...A),y.push(...U,...C,...C)}v(E);const T=new se;T.setAttribute("position",new Ft(b,3)),T.setAttribute("color",new Ft(y,3)),T.computeVertexNormals(),f.push(T)}const h=[1,1,1];u(v=>{for(let b=0;b<14;b++){const y=yt()*6.28,E=yt()-.5,T=yt()-.5,w=.35+yt()*.7,x=vr(y),A=Ln(y);v([E-.05*A,0,T+.05*x],[E+.05*A,0,T-.05*x],[E+.32*x,w,T+.32*A],h,[.13,.19,.07])}}),u(v=>{const b=[.23,.4,.043];v([-.013,0,0],[.013,0,0],[0,1.04,0],b),v([0,0,-.012],[0,0,.012],[0,1.04,0],b);for(let y=0;y<5;y++){const E=y*2.4,T=.19+.12*y;v([0,T,0],[.19*vr(E),T+.18,.19*Ln(E)],[.056*Ln(E),T+.095,-.056*vr(E)],b)}}),u(v=>{for(let b=0;b<9;b++){const y=b*6.283/9,E=(x,A,C)=>[A*vr(y+x),C+.27*A*Ln(y+x),A*Ln(y+x)],T=E(0,.48,.11),w=E(0,1,.34+yt()*.16);for(const x of[-1,1]){const A=E(x*.37,.79,.34);v([0,0,0],T,A,h,[.36,.25,.2]),v(T,w,A,h)}v([0,.25,0],E(0,.31,.12),E(.7,.31,.12),[1,.61,.045])}});for(const v of[9,27]){const b=new li(1,v,Math.ceil(v*.7)),y=b.attributes.position,E=[];for(let T=0;T<y.count;T++){const w=y.getX(T),x=y.getY(T),A=y.getZ(T),C=1+.15*Ot(w*2+x,A*2)+.069*Ot(w*5,A*5+x*2)+.033*Ot(w*11+x,A*10);y.setXYZ(T,w*C+.17*x,$s(.82+.13*w,x*C)+.05*Ot(w*6,A*6),A*C);const U=.51+.44*Ie(x+.15)+.11*Ot(w*6+x,A*6);E.push(U,U,U*.97)}b.setAttribute("color",new Ft(E,3)),b.computeVertexNormals(),f.push(b)}const d=t?[11437001,9853107,6517680,15972919,16776429,12810396]:[11955674,10045123,5336268,16763941,16775391,13787306];for(let v=0;v<109e3;v++){const b=(yt()-.5)*(v<57e3?35:100),y=v<57e3?18+yt()*34:yt()*104-48,E=ni(b,y),T=Hi(b,y);if(T<.42){if(T>-1.4&&yt()<.46){const N=.024+.15*yt()**4;l(3,b,E,y,N,N*.64,N*.8,he(10655363,.34+yt()*.72))}continue}const w=(.14+.21*yt())*$s(1,T),x=Ot(b/3,y/3)+.55*Ot(b,y),A=us(b,y),C=he(t?3758388:4611890).lerp(he(t?9870930:10526018),Ie(.32+.45*Ot(b/4,y/3)+.28*yt()));if(C.lerp(he(7372898),Ie(A*.57+.32*Ot(b,y))).multiplyScalar(.52+yt()*.69),l(0,b,E-.052,y,w,w*(.5+.68*yt()+.22*A+.16*x),w,C),yt()>In(.018,.2+.4*x+.08*Ot(b*2,y*2))*(1-.88*A))continue;const U=Vi(Ie(.5+.54*Ot(b/5,y/6)+yt()*.28-.14)*5.99),z=yt()<.72?U:Vi(yt()*6),B=he(d[z],.68+yt()*.48),I=(.26+yt()*.27)*$s(1,T),G=.033+yt()*.033;l(1,b,E-.025,y,I,I,I,he(16777215)),l(2,b,E+I-.025,y,G,G,G,B),t?.(b,y)||e.push({x:b,y:E-.025,z:y,h:I,r:G,species:z,c:B})}for(let v=0;v<330;v++){const b=yt()*90-39,y=yt()*86-37;if(Hi(y,b)<.85||yt()>.12+.73*us(y,b))continue;const E=.18+.67*yt();for(let T=0;T<7;T++){const w=y+yt()*2-1,x=b+yt()*2-1,A=E*(.18+.8*yt()**2);l(A>.19?4:3,w,ni(w,x)-A*.12,x,A,A*.87,A*1.22,he(11380637,.64+.63*yt())),A>.22&&!t?.(w,x)&&n.push([w,x,A*1.14])}}for(let v=0;v<2600;v++){const b=yt()*80-30,y=Sr(b)+(yt()<.5?-1:1)*(1+yt()*3),E=Hi(y,b);E<.09||E>.68||Ot(y,b)<-.18||l(0,y,ni(y,b)-.04,b,.14,.13+yt()*.26,.14,he(6385718,.6+yt()*.44))}const g=ls;for(let v=0;v<24e3;v++){const b=yt()*59-25,y=yt()*48-30;if(Hi(b,y)<.28||yt()>.59+.48*Ot(b/3,y/3))continue;const E=.21+.26*yt();l(0,b,ni(b,y)-.055,y,E,E*(.49+.38*yt()),E,he(6320697,.41+yt()*.74))}ls=g;const _=new ao({vertexColors:!0,side:2,emissive:1050641}),m=c.clone(),p=Jm(i,e,d,m,_),M=yr(),S=new pn({vertexColors:!0,roughness:1,map:M,bumpMap:M,bumpScale:.019});S.onBeforeCompile=v=>{v.fragmentShader=v.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 q=vec2(pos.x+pos.z*.69,pos.y-.24*pos.x+pos.z*.32);
      float vein=texture2D(map,q*.062).r;
      float layer=texture2D(map,(q+vein*.12)*vec2(.18,.57)).r;
      float split=(1.-smoothstep(.003,.027,abs(vein+.14*layer-.54)))*smoothstep(.42,.71,layer);
      vec3 mineral=mix(vec3(.67,.72,.78),vec3(1.19,1.04,.85),smoothstep(.32,.8,vein));
      diffuseColor.rgb*=mineral*(.52+layer)*(.99-.52*split);
      diffuseColor.rgb+=.097*smoothstep(.72,.85,layer);
    `)};for(const{type:v,items:b}of r.values()){const y=new Hn(f[v],v>=3?S:v===2?_:v===1?m:c,b.length);b.forEach(([E,T],w)=>{y.setMatrixAt(w,E),y.setColorAt(w,T)}),y.receiveShadow=!0,y.castShadow=v>=3||v===1,t&&(y.userData.plant=v),y.computeBoundingSphere(),v<3&&y.layers.set(v+1),i.add(y)}return{rocks:n,updateFlowers:p}}function s0(i,t,e){const n=[];function r(f,u,h=!1){const d=new pn({roughness:1,side:h?2:0,vertexColors:h}),g=new Hn(f,d,u.length),_=new Re;u.forEach(([m,p,M,S,v,b,y,E=0,T=0],w)=>{_.position.set(m,p,M),_.rotation.set(0,E,T,"YXZ"),_.scale.set(S,v,b),_.updateMatrix(),g.setMatrixAt(w,_.matrix),g.setColorAt(w,y)}),g.castShadow=g.receiveShadow=!0,i.add(g)}function s(f){const u=[],h=[];for(let m=0;m<(f?45:113);m++){let y=function(w,x,A){return[v*(w*vr(p)-x*Ln(p)),S+A*v,v*(w*Ln(p)+x*vr(p))]},E=function(w,x,A){u.push(...w,...x,...A);for(const C of[.47,.86,1.12])h.push(C*b,C*b,C*b)};var g=y,_=E;const p=m*2.4+yt()*.42,M=m/(f?45:113),S=f?.09+.89*M:.19+.81*M,v=(f?.67*Math.sqrt(1-M):.185*t0(1-M,.72))*(.67+.45*yt()),b=.46+.42*M+yt()*.33,T=f?.14+.83*Ln(m*1.74):-.36+yt()*.27;for(const w of[-1,1]){E(y(0,0,0),y(.57,.27*w,T*.62),y(1,0,T));for(let x=0;x<3;x++){const A=.17+x*.2;E(y(A,0,A*T),y(A+.34,0,(A+.34)*T+.08),y(A+.29,(.37-.21*A)*w,(A+.25)*T+.19*yt()))}}}const d=new se;return d.setAttribute("position",new Ft(u,3)),d.setAttribute("color",new Ft(h,3)),d.computeVertexNormals(),d}const o=[],a=[];for(let f=0;f<1520;f++){const u=yt()*112-52,h=yt()*100-51,d=us(u,h),g=Hi(u,h);if(g<.88||yt()>d*(.61+.57*Ot(u/8,h/9))+.033)continue;const _=ni(u,h);if(g>3&&d>.16&&yt()<.54&&!n.some(([m,,p])=>Ua(u-m,h-p)<2.45)){const m=(2.4+yt()*5.6)*(.58+.45*d),p=m*(.82+.4*yt());o.push([u,_,h,p,m,p,he(2114104).lerp(he(6520905),yt()*.74),yt()*6]),n.push([u,_+m*.41-.09,h,m*.022,m*.86,m*.022,he(5653301)])}else{const m=.36+yt()*.76;a.push([u,_-.07,h,m*1.65,m,m*1.38,he(5466157).lerp(he(8754255),yt()),yt()*6])}}const l=f=>t?f.filter(([u,,h])=>!t(u,h)):f,c=l(n);return e?(e.pines=l(o),e.shrubs=l(a)):(r(new Tr(.12,1,1,8),c),r(s(!1),l(o),!0),r(s(!0),l(a),!0)),c}const o0={n:Ot,height:ni,river:Sr,texture:yr};function a0(i,t){const e=t?t(i,o0):{mountain:n0(i,yr()),...i0(i),height:ni,river:Sr};t&&(ls=710747863);const n=r0(i,e.onTrail),r=t?{}:null,s=s0(i,e.onTrail,r),o=e.bed||new Wn(28,164,98,512),a=o.attributes.position,l=Float32Array.from({length:a.count},(g,_)=>Ie(-e.height(a.getX(_),-a.getY(_))*2.45));o.setAttribute("depthFactor",new Ce(l,1));const c=new Qm(o,{textureWidth:t?768:512,textureHeight:t?480:320,waterNormals:yr(!0),alpha:.79,sunDirection:new O(-1,.73,.258).normalize(),waterColor:1456440,distortionScale:t?.34:1.05,fog:!0});c.rotation.x=-Math.PI/2,c.material.transparent=!0;const f=c.material;f.vertexShader=`attribute float depthFactor; varying float depthMix;
`+f.vertexShader.replace("void main() {","void main() { depthMix=depthFactor;"),f.fragmentShader=`varying float depthMix;
`+f.fragmentShader.replace("outgoingLight, alpha","outgoingLight, alpha * mix(.4,1.,depthMix)").replace("vec3 outgoingLight = albedo;",`
      vec3 outgoingLight=albedo*mix(vec3(.73,.93,.86),vec3(.39,.69,.92),depthMix)
        + vec3(.005,.022,.036) + smoothstep(.08,.4,surfaceNormal.z)*vec3(.35,.49,.6);`),t&&(f.fragmentShader=f.fragmentShader.replace("vec3 outgoingLight=albedo*",`
      float lake=smoothstep(120.,190.,abs(worldPosition.x));
      albedo=mix(albedo,mix(vec3(.016,.23,.21),reflectionSample,.32+.60*pow(1.-theta,2.)),lake);
      vec3 outgoingLight=albedo*`).replace("vec3(.39,.69,.92),depthMix","vec3(.39,.69,.92),depthMix*(1.-lake)").replace("smoothstep(.08,.4,surfaceNormal.z)","(1.-lake)*smoothstep(.08,.4,surfaceNormal.z)"));const u=c.onBeforeRender,h=new ne().makeScale(0,0,0);let d=-1;return c.onBeforeRender=function(g,_,m,...p){if(c.noMirror)return;const M=f.uniforms.time.value;!c.refreshNow&&(M-d<(c.refreshInterval||0)||h.equals(m.matrixWorld))||(c.refreshNow=!1,d=M,h.copy(m.matrixWorld),u.call(this,g,_,m,...p))},c.material.uniforms.size.value=9.5,i.add(c),{...e,water:c,trunks:s,camp:r,...n,flock:jm(i,ni,Ot,yr())}}let Rn;function xo(){if(Rn)return Rn;const i=512,t=i-1,e=new Uint8Array(i*i*4);let n=94048;const r=()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296,s=Float32Array.from({length:i*i},r),o=u=>u*u*(3-2*u),a=(u,h,d)=>u+(h-u)*d,l=u=>Math.max(0,Math.min(255,Math.round(u*255)));function c(u,h,d){const g=d-1,_=u*d/i,m=h*d/i,p=Math.floor(_),M=Math.floor(m),S=o(_-p),v=o(m-M),b=p&g,y=p+1&g,E=(M&g)*i,T=(M+1&g)*i;return a(a(s[b+E],s[y+E],S),a(s[b+T],s[y+T],S),v)}function f(u,h){const d=u/8,g=h/8,_=Math.floor(d),m=Math.floor(g);let p=4,M=4,S=0;for(let y=_-1;y<=_+1;y++)for(let E=m-1;E<=m+1;E++){const T=(y&63)+i*(E&63),w=y+.09+s[T]*.82-d,x=E+.09+s[T+131]*.82-g,A=w*w+x*x;A<p?(M=p,p=A,S=T):A<M&&(M=A)}const v=.085+.41*s[S+275],b=Math.min((v-Math.sqrt(p))*6,(M-p)*6);return .4+Math.min(1,Math.max(0,b))*(.15+.44*s[S+379])-.18*Math.exp(-b*b*4)}for(let u=0;u<i;u++)for(let h=0;h<i;h++){const d=h+i*u,g=c(h,u,8),_=c(u,h,16),m=c(h,-u,32),p=c(u,h,64),M=c(-u,h,128),S=c(h,u,256),v=s[(u+91&t)*i+(h+217&t)];e[d*4]=l(.34*v+.23*S+.19*M+.15*p+.09*m),e[d*4+1]=l(.39*g+.25*_+.18*m+.11*p+.07*M),e[d*4+2]=l(.5+.88*(Math.abs(.45*_+.29*m+.15*p+.11*M-.5)-.12)+.09*(v-.5)),e[d*4+3]=l(f(h+1.9*(m-.5),u+1.9*(_-.5)))}return Rn=new ds(e,i,i),Rn.wrapS=Rn.wrapT=1e3,Rn.generateMipmaps=!0,Rn.magFilter=1006,Rn.minFilter=1008,Rn.anisotropy=2,Rn.needsUpdate=!0,Rn}function Fa(i,t,e={},n=""){const r=new pn({roughness:.96,vertexColors:!0,map:xo(),...e});return r.name=i,r.customProgramCacheKey=()=>i,r.onBeforeCompile=s=>{s.vertexShader=`varying vec3 site;
`+s.vertexShader.replace("#include <project_vertex>",`
     #include <project_vertex>
     site = transformed;
     #ifdef USE_INSTANCING
       site = (instanceMatrix*vec4(site,1.)).xyz;
     #endif
   `),n&&(s.vertexShader=`attribute float crag; varying float rock;
`+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
rock=crag;`)),s.fragmentShader=`varying vec3 site;
`+n+s.fragmentShader.replace("#include <map_fragment>","").replace("#include <color_fragment>",`
       #include <color_fragment>
       float relief=0.;
       float facets=0.;
       float rangeToEye=length(vViewPosition);
       ${t}
     `).replace("#include <normal_fragment_maps>",`
       #include <normal_fragment_maps>
       vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
       vec3 face=cross(sx,sy);
       normal=normalize(mix(normal,normalize(face),facets));
       vec3 tx=cross(sy,normal),ty=cross(normal,sx);
       float area=dot(sx,tx);
       vec3 gradient=(tx*dFdx(relief)+ty*dFdy(relief))*sign(area)/max(abs(area),.00000001);
       normal=normalize(normal-gradient/(1.+length(gradient)*1.9));
     `)},r}function c0(){return Fa("冰蚀岩壁与高山草甸",`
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
`)}function zl(){return Fa("砂砾、土路与车辙",`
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
 `,{side:2,polygonOffset:!0,polygonOffsetUnits:-1,polygonOffsetFactor:-1})}function l0(){const i=Fa("高原风化木与石材",`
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
 `,{side:2}),t=i.onBeforeCompile,e=new O;return i.userData.viewer=e,i.onBeforeCompile=n=>{t(n),n.uniforms.avatar={value:e},n.uniforms.gust=i.userData.gust,n.vertexShader=`attribute float guard; varying float rail;uniform float gust;
`+n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        if(guard<0.){
          float flap=sin(position.x*3.4+position.z*2.73+gust*3.1);
          transformed.z+=.077*flap;
          transformed.y+=.035*abs(flap);
        }`).replace("site = transformed;","rail=guard;site = transformed;"),n.fragmentShader=`uniform vec3 avatar; varying float rail;
`+n.fragmentShader},i}function u0(){const i=new wn({side:1,depthWrite:!1,uniforms:{weather:{value:xo()},time:{value:0}},vertexShader:`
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
   `}),t=new ge(new li(1e3,48,32),i);return t.renderOrder=4,t}function f0(i){const t=i.material;t.uniforms.waveNoise={value:xo()},t.uniforms.liveMirror={value:1},t.fragmentShader=`uniform sampler2D waveNoise;
   uniform float liveMirror;
   vec2 ripple(vec2 q){
     vec4 a=texture2D(waveNoise,q);
     vec4 b=texture2D(waveNoise,q+vec2(.473,.317));
     return vec2(a.g,b.g)-.5;
   }
 `+t.fragmentShader.replace(/vec4 noise = getNoise[\s\S]*?vec3 diffuseLight/,`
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
   `);const e=new Map,n=i.geometry.attributes.position;for(let o=0;o<n.count;o+=4){const a=Math.floor(n.getX(o)/18),l=Math.floor(-n.getY(o)/18),c=a+l*256;e.has(c)||e.set(c,new Dr(new O((a+.5)*18,0,(l+.5)*18),16))}const r=new _o,s=new ne;return(o,a)=>{o.updateMatrixWorld(),r.setFromProjectionMatrix(s.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse));let l=1/0;for(const u of e.values())r.intersectsSphere(u)&&(l=Math.min(l,u.distanceToPoint(o.position)));i.visible=Number.isFinite(l);const c=a==="high"?210:a==="medium"?114:48,f=1-Fn.smoothstep(l,c*.66,c);t.uniforms.liveMirror.value===0&&f>0&&(i.refreshNow=!0),t.uniforms.liveMirror.value=f,i.noMirror=!f}}const ra=new Map;function h0(i,t,e,n){const r=[i,t,e,n].join(".");if(ra.has(r))return ra.get(r);const s=[],o=i+1;for(let l=0;l<t;){const c=l===0||l===t-1?l+1:Math.min(l+n,t-1);for(let f=0;f<i;){const u=f===0||f===i-1?f+1:Math.min(f+e,i-1),h=f+l*o,d=u+l*o,g=f+c*o,_=u+c*o;if(l===0)for(let m=h;m<d;m++)s.push(m,g,m+1);else if(f)s.push(h,g,d);else for(let m=h;m<g;m+=o)s.push(m,m+o,d);if(c===t)for(let m=g;m<_;m++)s.push(m,m+1,d);else if(u===i)for(let m=d;m<_;m+=o)s.push(g,m+o,m);else s.push(g,_,d);f=u}l=c}const a=new Ra(s,1);return ra.set(r,a),a}function d0(i){for(const n of i.children){const r=n.geometry,{widthSegments:s,heightSegments:o}=r.parameters;r.computeBoundingBox();const a=r.boundingBox.getSize(new O);n.userData.peak=r.boundingBox.max.y>42&&r.boundingBox.max.z>=-265&&r.boundingBox.min.z<=-45,n.userData.levels=[r.index];for(const l of[1.05,2.35,4.5,9]){const c=h=>h*5<=l?6:h*3<=l?4:h*1.72<=l?2:1,f=c(a.x/s),u=c(a.z/o);n.userData.levels.push(f+u===2?r.index:h0(s,o,f,u))}}const t=new O(1/0,0,0);let e;return(n,r)=>{if(e===r&&t.distanceToSquared(n)<4)return;e=r,t.copy(n);const s=r==="low"?1.65:r==="high"?.67:1;for(const o of i.children){const a=o.geometry.boundingBox.distanceToPoint(n)*s*(o.userData.peak&&r!=="low"?.42:1),l=a>450?4:a>260?3:a>125?2:a>53?1:0;o.geometry.index=o.userData.levels[l]}}}const co={value:0},Jc=new WeakSet;function Ma(i,t=!1){if(Jc.has(i))return;Jc.add(i);const e=i.onBeforeCompile,n=i.customProgramCacheKey();i.customProgramCacheKey=()=>n+" wind "+t,i.onBeforeCompile=(r,s)=>{e.call(i,r,s),r.uniforms.gust=co,i.isMeshLambertMaterial&&(r.fragmentShader=r.fragmentShader.replace("#include <normal_fragment_begin>",`
     #include <normal_fragment_begin>
     // Thin blades transmit some light through their shaded side.
     normal=normalize(normal*.74+mat3(viewMatrix)*vec3(0.,.56,0.));
   `)),r.vertexShader=`uniform float gust;
`+r.vertexShader.replace("#include <project_vertex>",`
    #include <project_vertex>
    vec2 root=instanceMatrix[3].xz;
    float flutter=sin(dot(root,vec2(1.42,.61))+gust*1.64);
    float wave=sin(dot(root,vec2(.86,-1.42))+gust*2.55);
    float flex=${t?"1.":"clamp(transformed.y,0.,1.)"};
    vec3 drift=vec3(.022*flutter+.011*wave,-.0017*abs(flutter),.011*wave);
    mvPosition.xyz+=(viewMatrix*vec4(drift,0.)).xyz*flex*flex;
    gl_Position=projectionMatrix*mvPosition;
   `)}}function Qc(i,t){const e=new se;for(const n of["position","color","normal"]){const r=i.attributes[n];e.setAttribute(n,new Ce(r.array.slice(0,9*t),3))}return e}function p0(){const i=[],t=[];for(let n=0;n<8;n++){const r=n*Math.PI/4;i.push(0,.14,0,Math.cos(r),.4,Math.sin(r),Math.cos(r+.76),.4,Math.sin(r+.76)),t.push(.48,.38,.28,1,1,1,1,1,1)}const e=new se;return e.setAttribute("position",new Ft(i,3)),e.setAttribute("color",new Ft(t,3)),e.computeVertexNormals(),e}function m0(i){const t=i.children.filter(u=>u.userData.plant!==void 0);for(const u of t)u.userData.plant<3&&Ma(u.material,u.userData.plant===2);for(const u of i.children)u.isInstancedMesh&&!u.frustumCulled&&u.layers.mask===8&&Ma(u.material);const e=Array.from({length:5},(u,h)=>t.find(d=>d.userData.plant===h).geometry),n=new ji(1,0),r=n.attributes.position,s=new Float32Array(r.count*3);for(let u=0;u<r.count;u++)s.fill(.71+.32*r.getY(u),u*3,u*3+3);n.setAttribute("color",new Ce(s,3)),n.setAttribute("uv",new Ce(new Float32Array(r.count*2),2));const o=[Qc(e[0],6),Qc(e[1],2),p0(),n,e[3]],a=[13,12,12,7,11],l=[9,19,24,19,61],c=new O(1/0,0,0);let f;return(u,h,d)=>{if(f===h&&c.distanceToSquared(u)<.45)return;c.copy(u),f=h;const g=h==="high"?1.35:h==="low"?.62:1;for(const _ of t){const m=_.userData.plant,p=_.boundingSphere.center.distanceTo(u),M=Math.max(0,p-_.boundingSphere.radius);_.visible=m<3?p<(m===0?d.grass:d.flowers):M<l[m]*g,_.visible&&(_.geometry=p<a[m]*g?e[m]:o[m],m===4&&M>25*g&&(_.geometry=n),_.castShadow=(m===4||m===1)&&M<12*g)}}}function g0(){const i=[1,.92,.85];let t=0,e=0,n=0,r=0,s=0;function o(){n=r=s=0}function a(l){if(!(l>0&&l<=.15))return o(),e=0,!1;if(++r,n+=l,l>.024&&s++,n<1.05||r<10)return!1;const c=n/r,f=s/r;return e=c<.0185&&f<.1?e+n:0,o(),t<i.length-1&&c>.023&&f>.32?(t++,!0):t>0&&e>=8?(t--,e=0,!0):!1}return{sample:a,reset(){t=0,e=0,o()},get ratio(){return i[t]}}}function _0(i){const t=new $m({antialias:!0});document.body.prepend(t.domElement);const e=new Qu,n=new hn(59,1,.06,i?1100:600),r=window.matchMedia("(prefers-reduced-motion: reduce)");n.rotation.order="YXZ";const s={low:{ratio:.85,width:1216,grass:17,flowers:24,reflection:.19,shadows:!1},medium:{ratio:1.25,width:1700,grass:24,flowers:36,reflection:.066,shadows:!0},high:{ratio:1.75,width:2400,grass:34,flowers:55,reflection:.024,shadows:!0}};let o="medium",a=s[o];const l=g0();function c(){return i?Math.min(devicePixelRatio,a.ratio,a.width/innerWidth)*l.ratio:Math.min(devicePixelRatio,1.5,1900/innerWidth)}function f(){n.aspect=innerWidth/innerHeight,n.updateProjectionMatrix(),t.setPixelRatio(c()),t.setSize(innerWidth,innerHeight)}f(),window.addEventListener("resize",f);const u=a0(e,i),{water:h,updateFlowers:d}=u,g=i&&u.tiles.children[0].material.map,_=i&&d0(u.tiles),m=i&&m0(e),p=i&&f0(h);t.toneMapping=4,t.toneMappingExposure=i?1.03:1.09,n.layers.enableAll();const M=e.children.filter(x=>x.isInstancedMesh&&x.frustumCulled&&x.layers.mask!==1);e.fog=i?new so(11586011,.00247):new so(8892386,.00245),e.add(i?new Sc(13756159,14272684,1.89):new Sc(12770303,16768955,1.56));const S=i?new Ec(16772046,3.78):new Ec(16768940,4.35);e.add(S,S.target),t.shadowMap.enabled=!0,t.shadowMap.type=2,t.shadowMap.autoUpdate=!1,S.castShadow=!0,S.shadow.mapSize.set(2048,2048),Object.assign(S.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:155}),S.shadow.normalBias=.035,S.shadow.bias=-2e-4;function v(){S.target.position.copy(n.position),S.position.copy(n.position).add(i?new O(-63,45.9,16.3):new O(-66,39,-11)),t.shadowMap.needsUpdate=!0}const b=i?u0():new ge(new li(480,48,32),new wn({side:1,depthWrite:!1,vertexShader:`varying vec3 dir;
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
    }`}));e.add(b);let y=-1e3;function E(x){if(o=x,l.reset(),a=s[x],i){const A=o==="high"?2048:1536,C=o==="high"?40:31;S.shadow.mapSize.x!==A&&(S.shadow.map?.dispose(),S.shadow.map=null,S.shadow.mapSize.set(A,A),Object.assign(S.shadow.camera,{left:-C,right:C,top:C,bottom:-C}),S.shadow.camera.updateProjectionMatrix());const U=o==="high"?4:1;g.anisotropy!==U&&(g.anisotropy=U,g.needsUpdate=!0)}t.shadowMap.enabled=a.shadows,h.refreshInterval=a.reflection,h.refreshNow=!0,y=-1e3,f()}function T(x){i&&o==="medium"&&l.sample(x)&&(t.setPixelRatio(c()),h.refreshNow=!0)}function w(x){const A=n.position;if(i&&(_(A,o),p(n,o),co.value=r.matches?0:x*.001,b.material.uniforms.time.value=co.value),d(A,i?o==="high"?2.85:o==="low"?1.15:2.12:2.5),(A.distanceTo(S.target.position)>14||y<0)&&v(),x-y>(o==="medium"&&i?83:65)&&(t.shadowMap.needsUpdate=!0,y=x),h.material.uniforms.time.value=x*.001,b.position.copy(A),i)m(A,o,a);else for(const C of M)C.visible=C.boundingSphere.center.distanceTo(A)<(C.layers.mask===2?a.grass:a.flowers);t.render(e,n)}return{scene:e,camera:n,renderer:t,...u,render:w,setQuality:E,adjust:T,get quality(){return o}}}const un=[-360,360,-315,225],Na=[["幺妹峰",-9,-165,88,1.26,.99],["三峰",44,-141,63,1.03,.86],["二峰",87,-126,56,.91,.78],["大峰",131,-103,50,.71,.7]],kl=[[-240,-105,32,47],[225,-85,48,68],[214,-201,32,28]],bn=[{name:"花海营地",area:"营地",point:[0,44.35],aim:[0,-155],pitch:-.14,tip:"沿花溪向北，去雪峰脚下看看。"},{name:"比赛报名",area:"营地",point:[-4.5,46.4],aim:[-3,41],tip:"按 E 报名参加山地运动会。"},{name:"观景台",area:"营地",point:[-20,36],aim:[20,-156],tip:"俯瞰营地与环形车道。"},{name:"相扑场",area:"营地",point:[14,53],aim:[0,-155],tip:"从草甸木台眺望雪峰。"},{name:"猫鼻梁",area:"全景",point:[74,175],aim:[55,-135],pitch:-.17,tip:"从左到右依次是幺妹峰、三峰、二峰和大峰。"},{name:"人参果坪",area:"双桥沟",point:[-217,52],aim:[-247,-100],pitch:-.12,tip:"穿过草甸，沿观光路北行至四姑娜措。"},{name:"四姑娜措",area:"双桥沟",point:[-240,-57],aim:[-244,-125],pitch:-.105,tip:"走上湖畔栈道，寻找倒映在湖中的枯木。"},{name:"布达拉峰观景点",area:"双桥沟",point:[-224,-177],aim:[-200,-247],pitch:.21,tip:"经幡和白塔背后是层叠的岩峰。"},{name:"杉林溪谷",area:"长坪沟",point:[-6,-7],aim:[-25,-100],tip:"沿溪谷向西北，走进针叶林。"},{name:"枯树滩",area:"长坪沟",point:[-89,-137],aim:[-89,-179],pitch:-.078,tip:"木桥横跨浅溪，砾石滩上散落着枯木。"},{name:"木骡子",area:"长坪沟",point:[-92,-218],aim:[-15,-148],pitch:.323,tip:"从林间草坪向东南，近看幺妹峰西壁。"},{name:"山脚石坡",area:"长坪沟",point:[-25,-64],aim:[-9,-165],pitch:.14,tip:"沿着山脊向上攀爬，去找速降起点。"},{name:"幺妹峰南脊",area:"雪山",point:[-9,-135],aim:[-18,-53],pitch:-.54,tip:"雪地容易打滑，山脚有速降终点旗。"},{name:"朝山坪",area:"海子沟",point:[157,83],aim:[58,-130],pitch:-.065,tip:"从高山草甸回望四座相连的山峰。"},{name:"大海子",area:"海子沟",point:[211,-13],aim:[206,-95],pitch:-.11,tip:"沿大海子东岸继续向北，前往花海子。"},{name:"花海子",area:"海子沟",point:[226,-169],aim:[206,-228],pitch:-.105,tip:"在山谷深处的湖边看浅滩与野花。"}],Mo=[{width:2.15,way:[[-25,48],[-51,65],[-98,108],[-145,116],[-183,99],[-209,69],[-215,51],[-229,30],[-226,3],[-246,-28],[-270,-52],[-283,-89],[-281,-119],[-259,-161],[-226,-181],[-237,-213],[-232,-228]]},{width:1.04,way:[[-270,-52],[-257,-49],[-240,-52]]},{width:1.15,way:[[-26,21],[-39,2],[-49,-35],[-70,-70],[-82,-91],[-99,-110],[-95,-137],[-104,-168],[-96,-196],[-92,-218],[-112,-253]]},{width:1.22,way:[[13,64],[39,82],[64,107],[81,126],[88,148],[82,170],[81,179],[74,178]]},{width:1.12,way:[[64,107],[99,113],[129,101],[157,83],[184,63],[194,35],[207,15],[211,-13],[247,-11],[268,-37],[286,-92],[267,-143],[226,-169],[194,-161],[172,-186],[174,-212],[195,-241]]}],ns=new Map,Ba=(i,t)=>Math.floor(i/8)+Math.floor(t/8)*512;for(const i of Mo){const t=new oo(i.way.map(([e,n])=>new O(e,0,n)));i.path=t.getSpacedPoints(Math.ceil(t.getLength()/.55));for(const e of i.path)for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++){const s=Ba(e.x+n*8,e.z+r*8);ns.has(s)||ns.set(s,[]),ns.get(s).push([e.x,e.z,(i.width+.95)**2])}}const v0=(i,t,e=0)=>!!ns.get(Ba(i,t))?.some(([n,r,s])=>(n-i)**2+(r-t)**2<(Math.sqrt(s)-.95+e)**2),Oa=(i,t)=>!!ns.get(Ba(i,t))?.some(([e,n,r])=>(e-i)**2+(n-t)**2<r);function x0(i,t){return!!(Oa(i,t)||bn.some(({point:[e,n]})=>(e-i)**2+(n-t)**2<7**2)||i>61&&i<85&&t>130&&t<184||i>137&&i<165&&t>52&&t<85||i>-233&&i<-208&&t>-199&&t<-171||Math.abs(i+240)<5&&t>-72&&t<-48||i>-100&&i<-71&&t>-148&&t<-128||i>-101&&i<-62&&t>-229&&t<-201||t<=-43&&t>=-138&&Math.abs(i-(-34-(t+46)*.3))<7)}function M0(i,t,e){let n=1/0,r;for(const s of bn){const o=(i-s.point[0])**2+(t-s.point[1])**2;o<n&&(n=o,r=s)}if(n<(r.area==="营地"?5:17)**2)return r.name;for(const[s,o,a]of Na)if(Math.hypot(i-o,t-a)<19)return s;for(const[s,[o,a,l,c]]of kl.entries())if(((i-o)/(l+9))**2+((t-a)/(c+9))**2<1)return["四姑娜措","大海子","花海子"][s];return i<-158?"双桥沟":i>156||i>104&&t>0?"海子沟":t<-72&&i>-52?"四姑娘山 · 雪岭":t>123?"猫鼻梁山脊":i<-56||t<-28?"长坪沟":e?"花溪浅滩":t<10?"杉林溪谷":"花海草甸"}const Gl=-8.53,Vl=40.65,js=5.68,gr=3.61,za=-.645,tl=Math.sin(za),el=Math.cos(za),Hl=.065,Ks=i=>.822+i*Hl;function lo(i,t,e=0){const n=i-Gl,r=t-Vl;if(Math.abs(n)>7||Math.abs(r)>7)return-1/0;const s=n*tl+r*el;return Math.abs(s)<=js+e&&Math.abs(n*el-r*tl)<=gr+e?Ks(s):-1/0}function y0(i,t){const r=t(i,"deckCrossing",({box:s,cylinder:o})=>{const l=2*js/46,c=-Math.atan(Hl);for(let f=0;f<46;f++){const u=(f+.5)*l-js,h=Ks(u),d=[10713685,9595724,9990995,10516820,9990228][f%5];s(d,0,h-.074,u,gr*2,.148,l-.004,c);for(const g of[-1,1])o(2503483,g*(gr-.21),h+.002,u,.023,.008,c),f%4===0&&s(16307345,g*(gr-.31),h+.009,u,.29,.012,.127,c)}for(const f of[-gr+.12,-1.1,1.1,gr-.12]){s(8872263,f,Ks(0)-.24,0,.217,.227,js*2,c);for(const u of[-4.77,-1.71,1.71,4.77]){const h=Ks(u)+.73;o(8872263,f,h*.5-1.04,u,.113,h)}}},Gl,0,Vl);return r.rotation.y=za,r.name="营地过溪木桥",r}const Yt=(i=0,t=0,e=0)=>new O(i,t,e),{clamp:Ee,damp:Me}=Fn,le=(i,t)=>Math.hypot(i.x-t.x,i.z-t.z),Ve=(i,t)=>Math.atan2(i.x-t.x,i.z-t.z),ii=(i,t)=>Math.atan2(Math.sin(t-i),Math.cos(t-i)),$e=i=>Yt(-Math.sin(i),0,-Math.cos(i)),Ar=i=>Yt(Math.cos(i),0,-Math.sin(i)),Zs=bn[0].point,uo=bn[12].point,qi=bn[1].point,fn=bn[3].point,is=7.8,S0=[uo,[-10,-122],[-15,-108],[-17,-94],[-22,-78],[-26,-61],[-33,-49]],b0=[[-11,43],[-17,49],[-24,48],[-27.35,44],[-27.5,33],[-25,20],[-21,13],[-15,15],[-11,21],[-11,30],[-6,36]],w0=new oo(b0.map(([i,t])=>Yt(i,0,t)),!0),ie=w0.getSpacedPoints(132).slice(0,-1),nn={x:-24.8,z:22.6,width:2.05,length:5.4,rise:1.34},vi={x:-20,z:36,width:3.4,length:2.65},Wl=(i,t)=>i>=un[0]&&i<=un[1]&&t>=un[2]&&t<=un[3];function E0(i,t){let e=1/0;for(const n of ie)e=Math.min(e,(n.x-i)**2+(n.z-t)**2);return Math.sqrt(e)}function T0(i){const{width:t,height:e,widthSegments:n,heightSegments:r}=i.geometry.parameters,s=i.geometry.attributes.position.array,o=s[0],a=s[2];return(l,c)=>{const f=(l-o)*n/t,u=(c-a)*r/e;if(f<0||u<0||f>=n||u>=r)return-1/0;const h=Math.floor(f),d=Math.floor(u),g=f-h,_=u-d,m=3*(h+(n+1)*d)+1,p=m+3*(n+1);return g+_<1?s[m]*(1-g-_)+s[m+3]*g+s[p]*_:s[p+3]*(g+_-1)+s[p]*(1-g)+s[m+3]*(1-_)}}function A0(i){const t=i.expanded?null:[i.land,i.rim,i.mountain].map(T0),e=i.expanded?i.height:(v,b)=>Math.max(...t.map(y=>y(v,b))),n=new Map,r=new Map,s=(v,b)=>Math.floor(v/4)+Math.floor(b/4)*512;function o(v,b,y,E,T){for(let w=Math.floor((v-y)/4);w<=Math.floor((v+y)/4);w++)for(let x=Math.floor((b-E)/4);x<=Math.floor((b+E)/4);x++){const A=w+x*512;r.has(A)||r.set(A,[]),r.get(A).push({x:v,z:b,w:y,l:E,y:T})}}const a=(v,b)=>n.get(s(v,b))||l,l=[];function c(v,b,y,E){const T={x:v,z:b,r:y,tree:E,y:e(v,b)};for(let w=-1;w<=1;w++)for(let x=-1;x<=1;x++){const A=s(v+w*4,b+x*4);n.has(A)||n.set(A,[]),n.get(A).push(T)}}for(const[v,,b,y]of i.trunks)c(v,b,y,!0);for(const[v,b,y]of i.rocks)c(v,b,y,!1);const f=e(vi.x,vi.z)+.46,u=e(...fn)+1.2;function h(v,b){let y=Math.max(e(v,b),lo(v,b));for(const E of r.get(s(v,b))||l)Math.abs(v-E.x)<E.w&&Math.abs(b-E.z)<E.l&&(y=Math.max(y,E.y));Math.abs(v-vi.x)<vi.width&&Math.abs(b-vi.z)<vi.length&&(y=Math.max(y,f)),(v-fn[0])**2+(b-fn[1])**2<(is+.32)**2&&(y=Math.max(y,u)),Math.abs(v-nn.x)<nn.width&&b>=nn.z-nn.length&&b<nn.z&&(y+=nn.rise*(nn.z-b)/nn.length);for(const E of a(v,b))if(!E.tree){const T=E.r*E.r-(v-E.x)**2-(b-E.z)**2;T>0&&(y=Math.max(y,E.y+.61*Math.sqrt(T)))}return y}function d(v,b,y=.34){return Yt((h(v+y,b)-h(v-y,b))/(2*y),0,(h(v,b+y)-h(v,b-y))/(2*y))}function g(v,b){const y=h(v,b);return y>46?"snow":y>30||v>-43&&v<35&&b<-57&&y>8||a(v,b).some(E=>!E.tree&&(E.x-v)**2+(E.z-b)**2<E.r**2)?"rock":y<.23?"mud":"grass"}function _(v,b,y=.55){return Wl(v,b)&&a(v,b).every(E=>(E.x-v)**2+(E.z-b)**2>(E.r+y)**2)}function m(v,b,y=.48,E=()=>!1){for(let T=0;T<125;T++){const w=.46*Math.sqrt(T),x=v+w*Math.cos(T*2.4),A=b+w*Math.sin(T*2.4);if(_(x,A,y)&&!E(x,A)&&h(x,A)>-.2&&d(x,A).length()<1.8)return Yt(x,h(x,A),A)}return Yt(Zs[0],h(...Zs),Zs[1])}const p=(v,b,y)=>c(v,b,y,!0),M=(v,b,y)=>c(v,b,y,!1);function S(v,b){if(Number.isFinite(lo(v,b))||r.get(s(v,b))?.some(E=>Math.abs(v-E.x)<E.w&&Math.abs(b-E.z)<E.l))return"board";const y=g(v,b);return y==="snow"||y==="rock"?y:"step"}return{ground:e,floor:h,near:a,slope:d,clear:_,safe:m,surface:g,ringY:u,deckY:f,river:i.river,addDeck:o,addObstacle:p,addRock:M,corridor:x0,onTrail:Oa,inTrail:v0,footstep:S}}const{abs:Hr,min:sa,max:Wr,hypot:nl}=Math,ln=1/90,R0={grass:1,rock:.76,mud:.49,snow:.24};class C0{constructor(t,e){this.land=t,this.score=e,this.list=[],this.uid=0,this.now=0,this.effects=[],this.impacts=0}create(t,e,n,r={}){const s={id:++this.uid,kind:t,p:Yt(e,this.land.floor(e,n),n),v:Yt(),spin:Yt(),rotation:Yt(),mass:10,r:.4,h:.8,bounce:.24,yaw:0,awake:!1,ground:!0,active:!0,timer:0,credit:null,ownerUntil:0,down:0,hitAt:-9,age:0,...r};return(s.vehicle||s.player||s.animal||s.human)&&(s.awake=!0),s.start=s.p.clone(),this.list.push(s),s}remove(t){t.active=!1,this.list=this.list.filter(e=>e!==t)}reset(t,e=t.start){t.p.copy(e),t.v.setScalar(0),t.spin.setScalar(0),t.rotation.setScalar(0),t.ground=!0,t.down=0,t.awake=!!(t.vehicle||t.player||t.animal||t.human),t.credit=null,t.ownerUntil=0,t.age=0,t.hitAt=-9}fx(t,e,n=1){this.effects.length<90&&this.effects.push({kind:t,p:e.clone(),strength:n})}mark(t,e,n=0,r=!1){t.awake=!0,t.credit=e,t.ownerUntil=this.now+5,t.chain=n,t.stone=r||t.kind==="boulder"}strike(t,e,n,r,s=0,o){const a=$e(e);let l=0;for(const c of this.list){if(!c.active||c===t||c.passenger||c.immune||c.hitAt>this.now-.29||o?.has(c))continue;const f=c.p.x-t.p.x,u=c.p.z-t.p.z,h=f*a.x+u*a.z;if(h<-.16||h>c.r+1.44||Hr(f*a.z-u*a.x)>.56+c.r||c.p.y>t.p.y+1.36||c.p.y+c.h<t.p.y-.16)continue;const d=Ee(Math.sqrt(42/c.mass),.24,1.53),g=n*d;c.v.addScaledVector(a,g),c.v.y+=g*(c.kind==="boulder"?.23:.51),c.spin.add(Yt(a.z,.35,-a.x).multiplyScalar(g*.72)),this.mark(c,s),c.hitAt=this.now,c.ground=!1,this.hit(c,r,s,g),o?.add(c),l++}return l}hit(t,e,n,r){(t.human||t.animal)&&(t.down=Wr(t.down,Ee(.23*r,1.2,3.6))),t.kind==="tent"&&(t.crushed=!0,t.r=.58),t.vehicle&&r>8&&(t.tip=1),t.kind==="table"&&e!=="巨石连锁"&&(e="掀翻野餐桌"),t.kind==="tent"&&e!=="巨石连锁"&&(e="冲进帐篷"),n!=null&&!t.player&&this.score.award(e,t,void 0,n),this.fx("hit",t.p,sa(2,r/9)),this.impacts++}tether(t,e,n){if(!e.active||e.passenger)return!1;const r=e.p.clone().sub(t.p);r.y+=e.h*.53-.91;const s=r.length();if(s>6.9||!Number.isFinite(s))return!1;if(s<1.43)return!0;r.divideScalar(s);const o=e.v.dot(r)-t.v.dot(r),a=Ee(79*(s-1.43)+11*o,0,215),l=e.mass/(t.mass+e.mass);return t.v.addScaledVector(r,a*l*n),e.v.addScaledVector(r,-a*(1-l)*n),this.mark(e,0),!0}integrate(t,e){const{p:n,v:r,spin:s}=t,o=this.land;if(!Number.isFinite(n.x+n.y+n.z+r.x+r.y+r.z+s.lengthSq())||n.y<-16||n.y>116||!Wl(n.x,n.z)){this.reset(t);return}t.age+=e,t.down=Wr(0,t.down-e);const a=t.kind==="boulder"||t.down>0||t.tip>0,l=(t.player||t.human||t.animal||t.vehicle)&&!a,c=nl(r.x,r.z),f=t.ground;if(f&&a){const m=o.slope(n.x,n.z,.47);r.addScaledVector(m,-e*16/(1+m.lengthSq()))}if(!l&&f){const m=Math.exp(-e*(a?t.down?1.13:.36:4.15)*R0[o.surface(n.x,n.z)]);if(r.x*=m,r.z*=m,a){const p=Ee(7*e,0,1);s.x+=(r.z/t.r-s.x)*p,s.z+=(-r.x/t.r-s.z)*p}}r.clampLength(0,36),s.clampLength(0,22);const u=n.x,h=n.z;n.x=Ee(n.x+e*r.x,un[0],un[1]),n.z=Ee(n.z+e*r.z,un[2],un[3]),(n.x===un[0]||n.x===un[1])&&(r.x*=-.25),(n.z===un[2]||n.z===un[3])&&(r.z*=-.25),t.stuck=!1;for(const m of o.near(n.x,n.z)){if(!m.tree||n.y>m.y+5)continue;const p=n.x-m.x,M=n.z-m.z,S=nl(p,M),v=m.r+t.r;if(S>=v)continue;const b=S?p/S:1,y=S?M/S:0,E=sa(0,b*r.x+y*r.z);n.x+=b*(v-S),n.z+=y*(v-S),r.x-=1.24*E*b,r.z-=1.24*E*y,t.stuck=!0,E<-5&&(this.fx("hit",n),s.y+=E*.3,t.vehicle&&E<-12&&(t.tip=1))}let d=o.floor(n.x,n.z);const g=(t.player||t.animal)&&!a,_=g?.66:t.vehicle?.29:.24;if(d-n.y>_&&(!g||n.z>-70)&&(n.x=u,n.z=h,d=o.floor(n.x,n.z),r.x*=-.15,r.z*=-.15,t.stuck=!0),t.vehicle&&f&&c>5&&n.z<17.2&&h>=17.2&&Hr(n.x+24.8)<2.05&&(r.y=Wr(r.y,c*.48)),r.y-=18*e,n.y+=r.y*e,t.ground=n.y<=d||f&&r.y<=0&&n.y-d<.11,t.ground){const m=-r.y;!f&&m>2.5&&(t.landed=m,this.fx("dust",n),m>13&&(t.player||t.animal||t.human)&&(t.down=1.85),m>15&&t.vehicle&&(t.tip=1),m>6&&!l&&this.fx("thud",n)),n.y=d,r.y=!l&&m>2?m*t.bounce:0,r.y>0&&(t.ground=!1)}l||(t.rotation.addScaledVector(s,e),s.multiplyScalar(Math.exp(-e*(t.ground?3:.27))),!a&&t.ground&&c<.075&&s.lengthSq()<.05&&this.now>t.ownerUntil&&(t.awake=!1,r.setScalar(0),s.setScalar(0)))}contact(t,e){if(t.player&&e.kind==="tent"&&!e.crushed||e.player&&t.kind==="tent"&&!t.crushed)return;const n=e.p.x-t.p.x,r=e.p.z-t.p.z,s=t.r+e.r,o=n*n+r*r;if(o>=s*s)return;const a=t.down?.57:t.h,l=e.down?.57:e.h,c=e.p.y+l*.5-t.p.y-a*.5,f=(a+l)*.5-Hr(c);if(f<=0)return;const u=Math.sqrt(o),h=f<s-u&&Hr(c)>.25,d=h?Yt(0,Math.sign(c),0):u<1e-6?Yt(1):Yt(n/u,0,r/u),g=1/t.mass,_=1/e.mass,m=h?f:s-u,p=Wr(0,m-.006)*.73/(g+_);t.p.addScaledVector(d,-p*g),e.p.addScaledVector(d,p*_);const M=t.v.dot(d)-e.v.dot(d);if(M<.035)return;t.awake=e.awake=!0;const S=(1+Wr(t.bounce,e.bounce))*M/(g+_);if(t.v.addScaledVector(d,-S*g),e.v.addScaledVector(d,S*_),M<2.35)return;const[v,b]=t.v.dot(d)+S*g>-(e.v.dot(d)-S*_)?[t,e]:[e,t];if(b.hitAt>this.now-.42)return;const y=S/b.mass;if(y<1.45)return;const E=v.driver??(v.ownerUntil>this.now?v.credit:null);b.hitAt=this.now;const T=v===t?1:-1;b.spin.add(Yt(d.z*T,.16,-d.x*T).multiplyScalar(y*.78)),M>4&&(b.v.y+=sa(7,y*.4)),E!=null&&this.mark(b,E,(v.chain||0)+1,v.stone),M>3.4&&(this.hit(b,v.vehicle?"车轮冲撞":v.stone?"巨石连锁":"连锁碰撞",E,y),v.vehicle&&M>11&&b.mass>85&&(v.tip=1))}step(t){this.now+=t;const e=this.list.filter(n=>n.active&&!n.passenger);for(const n of e)(n.awake||n.down||n.tip)&&this.integrate(n,t);e.sort((n,r)=>n.p.x-n.r-(r.p.x-r.r));for(let n=0;n<e.length;n++){const r=e[n];for(let s=n+1;s<e.length;s++){const o=e[s];if(o.p.x-o.r>r.p.x+r.r)break;!(r.awake||o.awake)||Hr(r.p.z-o.p.z)>r.r+o.r||r.ignore===o||o.ignore===r||r.immune||o.immune||this.contact(r,o)}}}}const P0=["初来乍到","调皮山羊","景区恶霸","失控山羊","四姑娘山羊王"],ya=[["雪脊攀登者","爬上幺妹峰南脊的旗门"],["羊羊巴士","驾驶载羊观光车"],["牛顿管不了我","一次腾空完成两次翻转"],["羊界领袖","召集 20 只山羊"],["景区恶霸","达到五星混乱"],["自由落体实验","高坠后重新站起"],["你挡着我拍照了","闯进 10 次合影"]],D0={普通冲撞:100,蓄力冲撞:100,奔跑冲撞:100,空中冲撞:100,舌头出击:50,掀翻野餐桌:200,征用观光车:500,空中翻转:300,巨石连锁:1e3,甩开追兵:800,连锁碰撞:150,冲进帐篷:150,顺走午餐:150,意外入镜:100,车轮冲撞:150,相扑出界:250,羊群出击:100};class L0{constructor(){this.total=0,this.heat=0,this.combo=0,this.last=-99,this.now=0,this.photos=0,this.earned=new Set;try{const t=JSON.parse(localStorage.getItem("alpine.badges.v01"));Array.isArray(t)&&(this.earned=new Set(t))}catch{}this.notice="",this.until=0,this.popUntil=0,this.repeats=new Map}get level(){return 1+[12,31,58,89].filter(t=>this.heat>=t).length}notify(t,e=2.4){this.notice=t,this.until=this.now+e}unlock(t){if(!this.earned.has(t)){this.earned.add(t),this.badge=ya[t][0],this.badgeUntil=this.now+4;try{localStorage.setItem("alpine.badges.v01",JSON.stringify([...this.earned]))}catch{}}}award(t,e,n,r=0){const s=n??D0[t]??100,o=this.round;if(o?.mode===1){const l=e?.id,c=l!==void 0&&t!=="舌头出击"&&t!=="顺走午餐";if(l!==void 0&&!c){if(o.licked.has(l)||o.scored.has(l))return 0;o.licked.add(l)}if(c&&o.scored.has(l))return 0;c&&o.scored.add(l),o.scores[r]+=s}if(r!==0)return 0;if(e){const l=e.id+t;if(this.now<(this.repeats.get(l)||0)&&!o)return 0;this.repeats.set(l,this.now+4)}this.now-this.last>3.6?this.combo=1:t!==this.label&&(this.combo=Math.min(this.combo+1,8)),this.last=this.now,this.label=t;const a=Math.round(s*(1+.25*(this.combo-1)));return this.total+=a,this.pop="+"+a+"  "+t,this.popUntil=this.now+1.35,!o&&e&&t!=="甩开追兵"&&(this.heat=Math.min(110,this.heat+(t==="舌头出击"?4:e.human?17:Math.min(26,9+s/50))),this.mischief=this.now,this.level===5&&this.unlock(4)),a}tick(t,e,n){if(this.now+=t,this.round)return;const r=this.level;(this.now-(this.mischief??0)>6||n||e>34)&&(this.heat=Math.max(0,this.heat-t*(n?10:e>34?5:2.6))),r>=3&&this.level<3&&e>9&&this.award("甩开追兵")}}const{sin:I0,cos:U0,PI:F0,max:Ii,min:oa,abs:aa,hypot:N0}=Math,B0={rock:8,grass:12,snow:3.3,mud:5.5};class O0{constructor(t){this.game=t,this.body=t.sim.create("player",...Zs,{player:!0,mass:48,h:1.12,r:.38,awake:!0}),this.yaw=0,this.pitch=-.2,this.zoom=3.85,this.first=!1,this.reset()}reset(t){const e=this.body;this.game.sim.reset(e,t||e.start),this.held=null,this.vehicle=null,e.passenger=!1,e.ignore=null,e.yaw=this.yaw=0,this.pitch=-.086,this.first=!1,this.down=!1,this.roll=0,this.ram=0,this.call=0,this.jumping=0,this.landTime=0,this.graze=0,this.grazing=!1,e.landed=0,e.outAt=void 0,this.charging=!1,this.power=0,this.air=0,this.flips=0,this.slide=0,this.fall=!1,this.wet=!1,this.step=0,this.twist=0,this.flip=0,this.fallStart=e.p.y,this.shake=0,this.grace=.1,this.impactStart=this.game.sim.impacts,this.climbedFrom=!1,this.camReset=!0,this.jumpBuffer=0,this.sprint=!1,this.looking=0}get active(){return this.vehicle||this.body}get pos(){return this.active.p}get speed(){const t=this.active.v;return N0(t.x,t.z)}get running(){const t=this.game;return t.stick?t.stick.speed>.91:t.settings?.toggleRun?this.sprint:t.keys.has("ShiftLeft")||t.keys.has("ShiftRight")}look(t,e){const n=this.game.settings,r=(n?.sensitivity??100)/100;this.yaw-=t*.0025*r,this.pitch=Ee(this.pitch-e*.0023*r*(n?.invert?-1:1),-1.22,this.first?1.16:.53),this.looking=1.3}focus(){const t=$e(this.yaw),e=this.pos;let n=null,r=1/0;for(const s of this.game.sim.list){if(!s.active||s.player||s.passenger||s.immune)continue;const o=s.p.clone().sub(e);o.y+=s.h*.52-.84;const a=o.length();if(a>3.45+s.r||a<.01)continue;const l=(o.dot(t)*U0(this.pitch)+o.y*I0(this.pitch))/a;if(l<.43&&a>s.r+.36)continue;const c=a*(1.43-l)-s.r*.26;c<r&&(r=c,n=s)}return n}press(t){const{sim:e,score:n,herd:r,audio:s,traffic:o,race:a}=this.game,l=this.body;if(t==="ShiftLeft"||t==="ShiftRight"){this.game.settings?.toggleRun&&(this.sprint=!this.sprint);return}if(t==="KeyT"){this.vehicle?o.reset(this.vehicle):a?.current?a.respawn():this.game.reposition?this.game.reposition():this.reset();return}if(t==="KeyE"){if(this.vehicle){o.leave();return}if(a?.current)return;if(this.game.atHub){this.game.open("events");return}o?.nearby()&&o.enter(o.nearby());return}if(t==="KeyV"){this.first=!this.first,this.pitch=oa(.45,this.pitch),this.camReset=!0,this.vehicle&&(this.pitch=this.first?-.045:-.24,this.yaw=this.vehicle.yaw,this.looking=0);return}if(!this.vehicle){if(t==="KeyR"){this.down||l.down>0?(this.down=!1,l.down=0,l.spin.setScalar(0),l.rotation.setScalar(0),this.fall&&l.ground&&(n.unlock(5),this.fall=!1)):(this.down=!0,l.down=1,l.spin.x=5,l.spin.z=4,l.v.addScaledVector($e(this.yaw),2.6),this.held=null,this.charging=!1,this.ram=0);return}if((t==="KeyQ"||t==="KeyF")&&this.call<=.18&&(s?.play("bleat"),this.call=.94,r?.call()),!(this.down||l.down)){if(t==="Mouse2"){if(this.held){this.held=null;return}const c=this.focus();if(!c)return;this.held=c,this.grazing=!1,n.award(c.kind==="food"?"顺走午餐":"舌头出击",c),c.human&&(c.down=1.2),c.kind==="tent"&&(c.crushed=!0,c.r=.58),e.mark(c,0),e.fx("lick",c.p)}t==="Mouse0"&&!this.ram&&(this.charging=!0,this.power=0,this.grazing=!1),t==="KeyG"&&(this.grazing=!this.grazing),t==="Space"&&!this.jumping&&(this.grace>0?this.jump():this.jumpBuffer=.13)}}}jump(){this.jumping=.103,this.grazing=!1,this.jumpBuffer=0,this.game.herd?.jump()}release(t){if(t!=="Mouse0"||!this.charging||(this.charging=!1,this.vehicle||this.down||this.body.down))return;const e=!this.body.ground,n=this.speed>5.5;this.label=e?"空中冲撞":this.power>.38?"蓄力冲撞":n?"奔跑冲撞":"普通冲撞",this.force=11+this.power*10+(n?3.8:0)+(e?3:0),this.body.yaw=this.yaw,this.ram=.46,this.attacked=new Set,this.game.herd?.attack(this.yaw)}before(t){const{keys:e,land:n,sim:r}=this.game,s=this.body;this.shake*=Math.exp(-t*8),this.looking=Ii(0,(this.looking||0)-t);const o=+e.has("ArrowRight")-e.has("ArrowLeft"),a=+e.has("ArrowDown")-e.has("ArrowUp");if((o||a)&&this.look(o*790*t,a*550*t),this.call=Ii(0,this.call-t),this.landTime=Ii(0,this.landTime-t),this.vehicle){!this.looking&&this.game.settings?.recenter!==!1&&(this.yaw+=ii(this.yaw,this.vehicle.yaw)*(1-Math.exp(-t*5)));return}this.down&&(s.down=Ii(s.down,.11)),s.down&&(this.charging=!1,this.ram=0,this.held=null,this.jumpBuffer=0),this.roll=Me(this.roll,+(s.down>0),11,t);const l=this.game.stick,c=l?.x??+e.has("KeyD")-e.has("KeyA"),f=l?.y??+e.has("KeyW")-e.has("KeyS"),u=this.running,h=$e(this.yaw).multiplyScalar(f).addScaledVector(Ar(this.yaw),c).normalize();(c||f)&&(this.grazing=!1),this.graze=Me(this.graze,+(this.grazing&&!this.charging&&!s.down&&!this.call),6,t),this.grace=s.ground?.115:Ii(0,this.grace-t),this.jumpBuffer>0&&(this.grace>0?this.jump():this.jumpBuffer-=t),this.jumping>0&&(this.jumping-=t)<=0&&!s.down&&(s.v.y=7.35,s.ground=!1,this.grace=0),this.charging&&(this.power=oa(1,this.power+t*.92)),this.ram=Ii(0,this.ram-t);const d=this.ram>.102&&this.ram<.413;if(s.down)this.down&&s.v.addScaledVector(h,t*6);else{const g=this.first||this.charging||this.ram?this.yaw:h.lengthSq()?Math.atan2(-h.x,-h.z):s.yaw;s.yaw+=ii(s.yaw,g)*(1-Math.exp(-t*15));const _=l?l.speed*(4.58+5.22*Ee((l.speed-.72)/.28,0,1)):u?9.8:4.58,m=d?$e(s.yaw).multiplyScalar(this.force*.91):h.multiplyScalar(_*(this.charging?.62:1)),p=d?39:s.ground?B0[n.surface(s.p.x,s.p.z)]:2.6,M=this.held?.mass>90?.51:1;for(const S of["x","z"])s.v[S]=Me(s.v[S],m[S],p*M,t);d&&r.strike(s,s.yaw,this.force,this.label,0,this.attacked)&&(this.shake=.11,this.held=null)}this.held&&!r.tether(s,this.held,t)&&(this.held=null)}after(t){const{score:e,sim:n,keys:r,audio:s,land:o}=this.game,a=this.body,l=this.pos;if(this.vehicle){a.p.copy(l),a.yaw=this.vehicle.yaw;return}if(a.landed&&(this.landTime=.185,a.landed>13&&(this.down=!0,this.fall=!0,this.shake=.085),a.landed=0),a.ground)this.air>.82&&e.award("滞空 "+this.air.toFixed(1)+" 秒",null,Math.round(60*this.air)),this.air=this.flips=0,this.flip=Me(ii(0,this.flip),0,21,t),this.twist=Me(ii(0,this.twist),0,21,t),a.down&&(this.slide+=this.speed*t,this.slide>=6&&(e.award("草坡滑行",null,90+oa(6,n.impacts-this.impactStart)*15),this.slide=0,this.impactStart=n.impacts));else if(this.air+=t,r.has("Space")&&this.air>.14){const c=this.game.stick,f=r.has("KeyS")||c?.y<-.4?-1:1,u=c?aa(c.x)>.45?Math.sign(c.x):0:+r.has("KeyD")-r.has("KeyA");u?this.twist+=u*t*11.6:this.flip+=f*t*11.6;const h=Math.floor((aa(this.twist)+aa(this.flip))/(F0*2));h>this.flips&&(this.flips=h,e.award("空中翻转"),h>=2&&e.unlock(2))}l.y<.04&&(!this.wet||this.speed>1.6&&n.now-this.splash>.39)&&(this.splash=n.now,n.fx("water",l)),this.wet=l.y<.04,a.ground&&!a.down&&this.speed>.6&&!this.wet&&(this.step-=t)<=0&&(s?.play(o.footstep(l.x,l.z)),this.step=Ii(.13,.39-.03*this.speed)),l.z>-114&&(this.climbedFrom=!0),!this.game.race?.current&&this.climbedFrom&&le(l,{x:uo[0],z:uo[1]})<4&&l.y>44&&e.unlock(0)}}const Xr=new O;function xn(i,t,e,n,r,s){const o=2*Math.PI*r/4,a=Math.max(s-2*r,0),l=Math.PI/4;Xr.copy(t),Xr[n]=0,Xr.normalize();const c=.5*o/(o+a),f=1-Xr.angleTo(i)/l;return Math.sign(Xr[e])===1?f*c:a/(o+a)+c+c*(1-f)}class ka extends wi{constructor(t=1,e=1,n=1,r=2,s=.1){const o=r*2+1;if(s=Math.min(t/2,e/2,n/2,s),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:r,radius:s},o===1)return;const a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;const l=new O,c=new O,f=new O(t,e,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,h=this.attributes.normal.array,d=this.attributes.uv.array,g=u.length/6,_=new O,m=.5/o;for(let p=0,M=0;p<u.length;p+=3,M+=2)switch(l.fromArray(u,p),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[p+0]=f.x*Math.sign(l.x)+c.x*s,u[p+1]=f.y*Math.sign(l.y)+c.y*s,u[p+2]=f.z*Math.sign(l.z)+c.z*s,h[p+0]=c.x,h[p+1]=c.y,h[p+2]=c.z,Math.floor(p/g)){case 0:_.set(1,0,0),d[M+0]=xn(_,c,"z","y",s,n),d[M+1]=1-xn(_,c,"y","z",s,e);break;case 1:_.set(-1,0,0),d[M+0]=1-xn(_,c,"z","y",s,n),d[M+1]=1-xn(_,c,"y","z",s,e);break;case 2:_.set(0,1,0),d[M+0]=1-xn(_,c,"x","z",s,t),d[M+1]=xn(_,c,"z","x",s,n);break;case 3:_.set(0,-1,0),d[M+0]=1-xn(_,c,"x","z",s,t),d[M+1]=1-xn(_,c,"z","x",s,n);break;case 4:_.set(0,0,1),d[M+0]=1-xn(_,c,"x","y",s,t),d[M+1]=1-xn(_,c,"y","x",s,e);break;case 5:_.set(0,0,-1),d[M+0]=xn(_,c,"x","y",s,t),d[M+1]=1-xn(_,c,"y","x",s,e);break}}static fromJSON(t){return new ka(t.width,t.height,t.depth,t.segments,t.radius)}}const me=2503483,Wi=11433285,He=16773075,Pn=2171947,ze=(i,t=0,e=0,n=0)=>{const r=new ei;return r.position.set(t,e,n),i?.add(r),r},ps=new pn({roughness:.81,vertexColors:!0,side:2}),yo=ps.clone(),Xl=ps.clone(),ql=ps.clone(),$l=ps.clone();yo.roughness=.38;yo.metalness=.13;function So(i,t,e){i.customProgramCacheKey=()=>t,i.onBeforeCompile=n=>{n.uniforms.surfaceNoise={value:xo()},n.vertexShader=`varying vec3 localPoint;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
localPoint=position;`),n.fragmentShader=`uniform sampler2D surfaceNoise; varying vec3 localPoint;
`+n.fragmentShader.replace("#include <color_fragment>",`
       #include <color_fragment>
       vec3 pt=localPoint;
       vec2 q=vec2(pt.x+.73*pt.z,pt.y+.42*pt.z);
       vec4 wear=texture2D(surfaceNoise,q*.71);
       ${e}
     `)}}So(yo,"paint",`
  float dust=(1.-smoothstep(.24,.67,pt.y+.16*wear.g))*(.13+.21*wear.g);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.094,.073),dust);
  diffuseColor.rgb*=.965+.078*wear.r;
`);So(Xl,"warmwood",`
  vec4 knot=texture2D(surfaceNoise,vec2(pt.x+pt.y*.21,pt.y+pt.z*.72)*vec2(.12,2.68)+wear.g*.021);
  float lines=.83+.32*knot.g+.46*(knot.r-.5)-.11*(1.-smoothstep(.42,.47,knot.b));
  diffuseColor.rgb*=lines;
`);So($l,"boulder",`
  float stone=texture2D(surfaceNoise,q*.16).b;
  diffuseColor.rgb*=.95+.72*(wear.r-.5)+1.34*(stone-.5);
  diffuseColor.rgb*=mix(vec3(.8,.89,1.),vec3(1.08,1.,.82),wear.g);
`);So(ql,"woven",`
  float fold=texture2D(surfaceNoise,vec2(q.x*.92,pt.y*.19+pt.z*.45)).g;
  diffuseColor.rgb*=.84+.25*fold+.23*(wear.r-.5);
`);function z0(i){return/^(cart|jeep|bike)/.test(i)?yo:/^(prop(crate|sign|barrel|table|chair)|deck|jump|sumo)/.test(i)?Xl:/^prop(rock|boulder)/.test(i)?$l:/^(prop(tent|bag)|shell|sleeve|trousers|arm)/.test(i)?ql:ps}const ca=new Map;function De(i,t,e,n=0,r=0,s=0){if(!ca.has(t)){let _=function(E,T,w,x,A,C=0,U=0,z=0){const B=E.index?E.toNonIndexed():E;B.deleteAttribute("uv"),B.rotateX(C).rotateY(U).rotateZ(z).translate(w,x,A);const I=new Float32Array(B.attributes.position.count*3),G=new xt(T);for(let N=0;N<I.length;N+=3)G.toArray(I,N);B.setAttribute("color",new Ce(I,3)),g.push(B)},m=function(E,T,w,x,A,C,U,...z){_(new wi(A,C,U),E,T,w,x,...z)},p=function(E,T,w,x,A,C,U,z,...B){_(new ka(A,C,U,1,z),E,T,w,x,...B)},M=function(E,T,w,x,A,C,U,...z){_(new li(1,10,7).scale(A,C,U),E,T,w,x,...z)},S=function(E,T,w,x,A,C,...U){_(new Tr(A,A,C,14),E,T,w,x,...U)},v=function(E,T,w,x){const A=Yt(...T),C=Yt(...w),U=A.clone().lerp(C,.5),z=new Tr(x,x,A.distanceTo(C),8);z.applyQuaternion(new bi().setFromUnitVectors(Yt(0,1),C.sub(A).normalize())),_(z,E,...U)},b=function(E,T,w=12){const x=[],A=[];T.forEach(([U,z,B,I=0,G=0],N)=>{for(let D=0;D<w;D++){const V=2*Math.PI*D/w;x.push(G+z*Math.cos(V),U,I+B*Math.sin(V));const $=N*w+D,nt=N*w+(D+1)%w;N&&A.push($-w,$,nt,nt,nt-w,$-w)}});const C=new se;C.setAttribute("position",new Ft(x,3)),C.setIndex(A),C.computeVertexNormals(),_(C,E,0,0,0)};var a=_,l=m,c=p,f=M,u=S,h=v,d=b;const g=[];e({add:_,box:m,rounded:p,oval:M,cylinder:S,beam:v,loft:b});const y=Ol(g);ca.set(t,y);for(const E of g)E.dispose()}const o=new ge(ca.get(t),z0(t));return o.position.set(n,r,s),o.castShadow=o.receiveShadow=!0,i?.add(o),o}function il(i,t,e,n="#143e39",r="#fff8de",s=4){const o=document.createElement("canvas");o.width=768,o.height=Math.round(768/s);const a=o.getContext("2d");a.fillStyle=n,a.fillRect(0,0,768,o.height),a.strokeStyle=r,a.lineWidth=6,a.strokeRect(10,10,748,o.height-20),a.fillStyle=r,a.textAlign="center",a.textBaseline="middle",a.font="bold "+Math.round(o.height*.53)+"px Microsoft YaHei, sans-serif",a.fillText(t,384,o.height*.51,706);const l=new Ca(o);l.colorSpace=rn,l.anisotropy=4;const c=new ge(new Wn(e,e/s),new Ir({map:l}));return i.add(c),c}function fo(i,t,e,n,r=16751660){return De(i,"pole"+r,({box:s,cylinder:o,add:a})=>{o(He,0,1.75,0,.038,3.5);for(let l=0;l<4;l++)s(l%2?He:r,.13,3.14-l*.48,0,.32,.5,.045);a(new Pa(.13,.32,8),r,0,3.62,0)},t,e,n)}const{sin:Oi,cos:k0}=Math,G0=[13651508,1335932,15049272,7824804,4417602,13330522,4745379,16746273],V0=[2831686,5853768,3359042],H0=[13011038,15907724,14062955,16107424];function W0(i,t=!1){const e=t?7:i%7,n=G0[e],r=V0[e%3],s=H0[i%4],o=t?2701382:e%2?He:n,a=ze(),l=ze(a,0,.884),c=ze(l,0,.592);De(l,"shell"+e,({loft:h,box:d,beam:g,oval:_,rounded:m})=>{h(n,[[0,.138,.105],[.084,.151,.11],[.228,.142,.096],[.373,.178,.123],[.487,.193,.104],[.536,.115,.087],[.55,.084,.071]]),h(r,[[-.054,.13,.079],[.015,.16,.11],[.088,.151,.101]]),d(me,0,.295,-.111,.012,.43,.014),d(11975604,0,.4,-.121,.017,.035,.01);for(const p of[-1,1])g(2505536,[p*.132,.206,-.064],[p*.063,.164,-.104],.008),d(12301984,p*.119,.38,-.103,.036,.024,.018),g(2702657,[p*.11,.165,-.078],[p*.129,.505,-.075],.022),g(2702657,[p*.129,.505,-.075],[p*.12,.48,.154],.024);if(t)d(He,0,.35,-.122,.342,.049,.012),d(He,0,.37,.118,.34,.058,.01);else{_(2636100,0,.323,.151,.176,.249,.112),m(9595209,0,.323,.228,.243,.253,.088,.021),d(He,0,.372,.277,.077,.036,.007),d(5389108,0,.313,.273,.19,.01,.012);for(const p of[-1,1])d(me,p*.096,.191,.217,.017,.202,.022)}}),De(c,"face"+e,({loft:h,oval:d,box:g,cylinder:_})=>{_(s,0,-.029,0,.067,.124),h(s,[[.003,.046,.058,-.034],[.043,.079,.093,-.017],[.11,.102,.112],[.19,.105,.114,.005],[.243,.082,.092],[.27,.01,.02]]),d(3548960,0,.176,.038,.117,.122,.113),d(s,0,.101,-.108,.017,.027,.022),d(7814449,0,.065,-.108,.028,.004,.004);for(const m of[-1,1])d(s,.102*m,.117,0,.021,.033,.018),d(2761504,.046*m,.128,-.101,.011,.009,.007),g(4402468,.048*m,.147,-.099,.036,.006,.006),e%3===1&&d(me,.048*m,.128,-.109,.045,.03,.014);e!==4&&(d(o,0,.243,.006,.127,.078,.139),d(o,0,.221,e%2?0:-.1,e%2?.183:.109,.014,e%2?.194:.117)),e%3===2&&d(4796712,0,.061,.121,.084,.19,.058)});const f=[];for(const h of[-1,1]){const d=ze(l,.182*h,.466),g=ze(d,0,-.299);De(d,"arm"+e,({loft:p})=>p(n,[[-.326,.045,.047],[-.267,.061,.066],[-.095,.075,.075],[-.009,.071,.077],[.045,.043,.053],[.057,.01,.01]])),De(g,"sleeve"+e,({loft:p,oval:M,cylinder:S})=>{p(n,[[-.27,.041,.043],[-.13,.053,.058],[.014,.054,.055],[.032,.035,.03]]),S(me,0,-.253,0,.044,.04),M(s,0,-.321,0,.039,.061,.048)});const _=ze(l,.087*h,.025),m=ze(_,0,-.438);De(_,"trousers"+e,({loft:p})=>p(r,[[-.464,.053,.051],[-.39,.063,.071],[-.18,.076,.087],[.012,.089,.107],[.042,.067,.071]])),De(m,"boot"+e,({loft:p,oval:M,box:S})=>{p(r,[[-.384,.051,.047],[-.31,.049,.054],[-.121,.068,.072,.012],[.024,.058,.058]]),M(5718584,0,-.392,-.037,.067,.069,.137),S(Pn,0,-.444,-.041,.127,.036,.25),S(13079098,0,-.371,-.124,.083,.019,.032)}),f.push({s:h,arm:d,elbow:g,thigh:_,shin:m})}const u=De(f[1].elbow,"phone",({box:h,oval:d})=>{h(me,0,0,0,.084,.159,.016),d(9485262,0,0,-.009,.031,.06,.004)},0,-.337,-.029);return{root:a,chest:l,head:c,limbs:f,phone:u}}function X0(i,t,e){const{limbs:n,chest:r}=i.model;r.updateWorldMatrix(!0,!0);const s=Math.min(t,.035);for(const{arm:o,elbow:a,thigh:l,shin:c,s:f}of n)for(const[u,h,d,g]of[[o,a,.299,.316],[l,c,.438,.433]]){const _=u.getWorldPosition(Yt());if(!u.chain){const S=h.localToWorld(Yt(0,-g,0)),v=h.getWorldPosition(Yt());u.chain=[v,S].map(b=>({p:b,last:b.clone().addScaledVector(i.v,-s).add(Yt(f*.028,0,.043))}))}const[m,p]=u.chain;for(const S of u.chain){const v=S.p.clone().sub(S.last).multiplyScalar(.947).clampLength(0,.4);S.last.copy(S.p),S.p.add(v),S.p.y-=17*s*s}for(let S=0;S<5;S++){for(const{p:y}of u.chain)y.y=Math.max(y.y,e.floor(y.x,y.z)+.062);const v=p.p.clone().sub(m.p),b=v.clone().normalize().multiplyScalar((v.length()-g)*.5);p.p.sub(b),m.p.add(b),m.p.sub(_).setLength(d).add(_)}const M=Yt(0,-1);for(const[S,v]of[[u,m.p.clone().sub(_)],[h,p.p.clone().sub(m.p)]])v.normalize().applyQuaternion(S.parent.getWorldQuaternion(new bi).invert()),S.quaternion.setFromUnitVectors(M,v)}}function rl(i,t,e,n){const{root:r,chest:s,head:o,limbs:a,phone:l}=i.model;r.position.copy(i.p),r.rotation.y=i.yaw;const c=i.down>0,f=Math.hypot(i.v.x,i.v.z),u=t*(f>2?10:6)+i.id,h=Math.min(1,f),d=i.passenger||i.action==="rest",g=i.action==="photo"||i.action==="selfie";l.visible=g&&!c;const _=c?Math.min(1,i.down*4):0;if(s.position.y=Me(s.position.y,c?.211:d?.48:.902+.029*h*Oi(u*2),15,e),s.rotation.x=Me(s.rotation.x,c?-1.49*_:d?-.08:-h*.13,13,e),s.rotation.z=c?Oi(i.rotation.x)*_*.64:0,o.rotation.y=Oi(t*1.3+i.id)*.34,o.rotation.x=g?.12:Oi(t*2+i.id)*.073,c){X0(i,e,n);return}for(const{arm:m,elbow:p,thigh:M,shin:S,s:v}of a){m.chain=M.chain=null;const b=Oi(u)*v*h,y=i.action==="talk"||i.action==="chase";m.rotation.set(g&&(v>0||i.action==="photo")?1.03:y?1.13+.28*Oi(t*5):d?.52:-.43*b,0,v*(y?.41:.13)),p.rotation.set(g?i.action==="selfie"?.68:1.42:y?.83:d?.62:.19+f*.084,0,-v*.11),M.rotation.set(d?1.45:.57*b+.13*h,0,v*.036),S.rotation.set(d?-1.42:-.12-.64*Math.max(0,k0(u)*v)*h,0,0)}}class q0{constructor(t){this.g=t,this.people=[],this.nearest=1/0,this.photoLock=0;const e=[[1.6,39.4,"photo"],[3,40.4,"selfie"],[-5,35,"hike"],[-8.1,24,"selfie"],[7,24,"photo"],[9,22,"hike"],[-18.5,35,"photo"],[-20,36,"selfie"],[-21.5,36,"talk"],[-14,11,"hike"],[-16,-14,"hike"],[-30,-53,"hike"],[-6.3,47,"staff"],[10,39,"staff"],[-16,35,"staff"],[-24,14,"staff"],[-9,-5,"staff"],[26,23,"staff"]];for(const[n,r]of[[-16,23],[13,33],[-22,42],[22,10]])e.push([n+1.1,r+1.2,"talk"],[n+2.74,r+2.03,"rest"],[n+1,r+2.72,"picnic"]);t.world?.expanded&&e.push([-222,51,"talk"],[-218,48,"photo"],[-245,-53,"photo"],[-228,-181,"selfie"],[-96,-140,"photo"],[-97,-215,"talk"],[153,86,"selfie"],[216,-14,"photo"],[221,-170,"photo"]);for(const[n,[r,s,o]]of e.entries()){const a=t.sim.create(o==="staff"?"staff":"visitor",r,s,{job:o,human:!0,mass:57+n%4*5,h:1.72,r:.29,action:o,home:Yt(r,0,s),staff:o==="staff",idling:0});o==="rest"&&(a.ignore=t.sim.list.find(l=>l.kind==="chair"&&le(l.p,a.p)<.3)),t.scene&&(a.model=W0(n,a.staff),t.scene.add(a.model.root)),this.people.push(a)}}step(t){const{score:e,sim:n,player:r,land:s,race:o}=this.g,a=n.now,l=r.pos;this.nearest=1/0;for(const c of this.people){if(c.passenger||!c.active)continue;const f=le(l,c.p);if(c.staff&&(this.nearest=Math.min(this.nearest,f)),c.down){c.wasDown=!0,c.ignore=null;continue}if(c.wasDown&&(c.rotation.setScalar(0),c.wasDown=!1,c.angry=a+5),c.ignore&&le(c.ignore.p,c.p)>.49&&(c.ignore=null),f>44&&!c.staff&&c.ownerUntil<a){c.awake=!1;continue}if(c.awake=!0,c.idling>a)continue;const u=e.level,h=f<4.8&&u>=2;let d=c.job,g=0,_=c.yaw;if(!o?.current&&(c.staff&&u>=3&&(u===5||f<38)||c.angry>a&&c.id%3===0))d="chase",_=Ve(c.p,l),g=u===5?7.4:5.1,f<1.14&&Math.abs(c.p.y-l.y)<1.7&&c.staff&&a>(this.caught||0)&&!r.vehicle&&(this.caught=a+3,r.body.v.addScaledVector($e(_),6),r.body.down=1.3,e.heat=Math.max(0,e.heat-23),e.notify("被护林员逮住了！按 R 蹦起来",2));else if(h||f<2.8||c.angry>a||r.held?.kind==="food"&&f<8)d="flee",_=Ve(l,c.p),g=3.5,u===1&&f>1.5&&["photo","selfie"].includes(c.job)&&(g=0);else if(c.job==="hike"){const p=ie[(Math.floor(a*1.45)+c.id*9)%ie.length];_=Ve(c.p,p),g=1.52}else le(c.p,c.home)>1.25?(_=Ve(c.p,c.home),g=1.6,d="hike"):c.job==="talk"||c.job==="picnic"?(_=c.job==="talk"?Math.PI:0,d=Oi(a*.8+c.id)>0?"talk":"rest"):c.job==="rest"&&!c.ignore?d="talk":_=c.job==="selfie"?Math.PI:0;(c.job==="photo"||c.job==="selfie")&&f<2.55&&!c.inShot&&Math.abs(c.p.y-l.y)<1.6&&a>this.photoLock&&(e.photos++,e.award("意外入镜",c),this.photoLock=a+1.4,e.photos>=10&&e.unlock(6)),c.inShot=f<3,(c.stuck||!s.clear(c.p.x-Math.sin(_)*.65,c.p.z-Math.cos(_)*.65,.26))&&(_+=c.id%2?1.39:-1.39,c.stuck&&c.ground&&(c.v.y=3.6)),c.action=d,c.yaw+=ii(c.yaw,_)*(1-Math.exp(-t*6));const m=$e(c.yaw);c.v.x=Me(c.v.x,m.x*g,6,t),c.v.z=Me(c.v.z,m.z*g,6,t),f>26&&(c.idling=a+.17)}}}const{sin:xi,cos:la,PI:$0}=Math,Y0=[16761397,2604973,4491230,15029553,10137414,11497671];function j0(i=0){const t=ze(),e=ze(t,0,.71),n=ze(e,0,.27,-.536),r=[],s=[15852748,14007714,15787483,12097653,14864570,16050638][i%6];De(e,"kid"+i,({loft:o,oval:a,beam:l})=>{o(s,[[-.28,.05,.22],[-.24,.144,.39],[-.148,.21,.51],[.054,.228,.578],[.202,.18,.537],[.256,.08,.38],[.262,.01,.03]]),a(s,0,.168,-.426,.165,.291,.206,-.46),a(s,0,.126,.523,.065,.066,.143,-.49),l(Y0[i%6],[0,.233,-.465],[0,.298,-.507],.179)}),De(n,"muzzle"+i,({oval:o,beam:a})=>{o(s,0,.114,-.064,.129,.145,.176),o(s,0,.047,-.19,.092,.087,.141,-.42),o(6637373,0,.018,-.301,.061,.041,.039),o(s,0,-.054,-.215,.037,.09,.034);for(const l of[-1,1])o(s,l*.145,.164,-.017,.112,.046,.051,0,0,.4*l),o(4600365,l*.107,.135,-.144,.027,.025,.026),a(7623739,[.062*l,.209,-.052],[.105*l,.35,.068],.043),a(6570804,[.105*l,.35,.068],[.17*l,.362,.247],.032),a(5323819,[.17*l,.362,.247],[.182*l,.289,.335],.018)});for(const o of[-1,1])for(const a of[-1,1]){const l=ze(e,.137*o,-.058,.36*a);De(l,"kidleg"+i,({oval:c,beam:f})=>{c(s,0,-.119,0,.073,.217,.106),f(s,[0,-.22,0],[0,-.413,.039],.052),f(s,[0,-.413,.039],[0,-.596,0],.034),c(Pn,0,-.61,-.022,.05,.055,.069)}),r.push({pivot:l,offset:(o===a?0:$0)+a*.24})}return{root:t,body:e,head:n,legs:r}}function sl(i,t){const{root:e,body:n,head:r,legs:s}=i.model;e.position.copy(i.p),e.rotation.y=i.yaw;const o=i.down>0,a=t*(i.v.length()>4?14:8)+i.id,l=Math.min(1,i.v.length()/2);n.rotation.z=o?1.43+xi(t*8)*.24:0,n.rotation.x=-(i.stunt||0),n.position.y=o?.26:.71+.031*l*xi(a*2),r.rotation.x=i.dash>0?-.96:i.follow?.031*xi(t*4):-.28+.45*xi(t*1.6+i.id);for(const{pivot:c,offset:f}of s)c.rotation.x=xi(a+f)*.56*l+(i.ground?0:.38)}function ho(i,t,e,n,r){const s=le(i.p,t);let o=Ve(i.p,t);const a=$e(o);for(const c of e.near(i.p.x,i.p.z)){if(!c.tree)continue;const f=c.x-i.p.x,u=c.z-i.p.z;if(f*f+u*u>4||a.x*f+a.z*u<0)continue;const h=f*a.z-u*a.x;Math.abs(h)<c.r+i.r+.15&&(o+=h>0?-.96:.96)}i.yaw+=ii(i.yaw,o)*(1-Math.exp(-r*9)),i.stuck&&i.ground&&(i.v.y=5.4);const l=$e(i.yaw).multiplyScalar(Math.min(n,s*3));i.v.x=Me(i.v.x,l.x,7,r),i.v.z=Me(i.v.z,l.z,7,r)}class K0{constructor(t){this.g=t,this.members=[];const e=[[-4,48],[5,41],[-14,31],[14,26],[-19,16],[13,4],[-9,-9],[25,39]];for(let n=0;n<24;n++){const[r,s]=e[n%e.length],o=this.add(n%6,r+xi(n*3.7)*2.5,s+la(n*3.7)*2.5);o.yaw=n*2.4,o.index=n,this.members.push(o)}if(t.world?.expanded)for(const[n,r]of[[-217,52],[-92,-218],[157,83],[226,-169]])for(const s of[-1,1]){const o=this.members.length,a=t.land.safe(n+s*4.5,r-2.6),l=this.add(o%6,a.x,a.z);l.yaw=o*2.4,l.index=o,this.members.push(l)}}add(t,e,n){const r=this.g,s=r.sim.create("goat",e,n,{animal:!0,h:1.09,r:.4,mass:41,dash:0,color:t,follow:!1,think:0});return r.scene&&(s.model=j0(t),r.scene.add(s.model.root)),s}call(){const{race:t,score:e,player:n,sim:r}=this.g;if(t?.current)return;let s=0;for(const o of this.members)le(o.p,n.pos)<24&&(o.follow=!0,o.awake=!0,o.think=0),o.follow&&s++;this.count=s,s>=20&&e.unlock(3),e.notify(s?"咩！ "+s+" 只山羊跟你走":"附近没有听见叫声的山羊")}jump(){for(const t of this.members)t.active&&t.follow&&!t.passenger&&t.ground&&!t.down&&(t.v.y=6.6)}attack(t){for(const e of this.members)e.active&&e.follow&&!e.passenger&&le(e.p,this.g.player.pos)<17&&(e.dash=.55,e.yaw=t,e.targets=new Set)}step(t){const{sim:e,land:n,player:r}=this.g,s=e.now;for(const o of this.members){if(!o.active||o.passenger||o.down||r.held===o)continue;const a=le(o.p,r.pos);if(!o.follow&&a>32){o.awake=!1;continue}if(o.awake=!0,o.dash>0){o.dash-=t;const l=$e(o.yaw);o.v.x=l.x*10,o.v.z=l.z*10,e.strike(o,o.yaw,9,"羊群出击",0,o.targets);continue}if(!(o.think>s))if(o.follow){const l=2.4*o.index,c=2.4+.79*Math.sqrt(o.index),f=r.pos.clone().add(Yt(xi(l)*c,0,la(l)*c));ho(o,f,n,Math.min(12,r.speed+3.1+a*.47),t)}else{const l=s*.21+o.index;ho(o,o.start.clone().add(Yt(xi(l)*2,0,la(l)*2)),n,.64,.08),o.think=s+.078}}}}const{sin:xr,cos:Kr,PI:ke,abs:Z0}=Math,ol={cart:"观光车",jeep:"越野车",bike:"山地车"},J0=[15905581,2069644,3306401,14241841,9678915,9789868];function Q0(i){const t=i.kind==="bike",e=i.kind==="jeep",n=i.staff?14966309:J0[i.color%6],r=ze(),s=ze(r),o=[];De(s,i.kind+n,({box:a,rounded:l,oval:c,cylinder:f,beam:u,add:h})=>{if(t){for(const d of[-1,1])u(me,[d*.07,.36,-.78],[d*.055,1.14,-.58],.027),u(n,[d*.058,.35,.77],[0,.88,.25],.029),u(n,[d*.058,.35,.77],[0,.38,.12],.03),u(Pn,[d*.34,1.17,-.52],[0,1.17,-.59],.022);u(n,[0,.38,.12],[0,.89,-.63],.052),u(n,[0,.81,.24],[0,.89,-.63],.042),u(me,[0,.38,.12],[0,.98,.26],.038),c(Pn,0,1,.29,.122,.049,.186),f(me,0,.38,.12,.115,.058,0,0,ke/2);return}l(me,0,.39,0,1.38,.25,2.83,.035),l(n,0,.585,0,1.48,.3,2.9,.054),l(n,0,.828,-1.115,1.49,.37,.71,.081),l(n,0,.784,1.214,1.48,.43,.46,.059),l(Pn,0,.432,-1.5,1.59,.164,.172,.05),l(Pn,0,.401,1.47,1.57,.166,.16,.046),a(me,0,.78,-1.482,.707,.22,.045);for(let d=-3;d<=3;d++)a(7372157,d*.088,.78,-1.509,.022,.157,.018);for(let d=0;d<5;d++)a(5134678,0,.477+d*.019,1.459,.405,.009,.009);l(3360074,0,.862,1.46,.417,.053,.031,.01),a(14341831,0,.867,1.485,.24,.013,.015);for(const d of[-1,1]){f(me,.555*d,.843,-1.476,.141,.049,ke/2),f(16773042,.555*d,.843,-1.497,.112,.045,ke/2),l(2634036,.56*d,.773,1.447,.277,.139,.042,.022),l(11740194,.53*d,.773,1.475,.163,.096,.021,.01),a(16755766,.65*d,.773,1.471,.061,.094,.02),a(16247511,.53*d,.804,1.49,.126,.014,.009),a(12792350,.593*d,.411,1.554,.183,.044,.015),a(He,d*.749,.597,0,.021,.135,2.8),a(me,d*.791,.365,0,.14,.091,1.35);for(let g=-3;g<=3;g++)a(8884624,d*.79,.414,g*.149,.122,.016,.055);for(const g of[-1,1])u(me,[d*.67,.861,g*.98],[d*.67,2.012,g*.82],.033),l(Pn,d*.697,.819,g*.966,.278,.091,.87,.036),a(3752010,d*.675,1.887,g*.836,.079,.09,.075);e?a(n,.714*d,.91,0,.083,.49,1.54):u(He,[d*.68,1.01,.379],[d*.68,1.021,1.04],.029),l(me,.802*d,1.31,-.944,.18,.146,.087,.03),l(9416121,.802*d,1.31,-.896,.147,.118,.011,.005),e||(u(me,[d*.663,1.08,.99],[d*.663,1.12,1.346],.022),u(me,[d*.663,1.12,1.346],[d*.663,.93,1.346],.022))}for(const d of[-.385,.647]){l(3228746,0,.774,d,1.22,.165,.48,.053),l(3360586,0,.989,d+.218,1.21,.417,.109,.05,.088),a(8755346,0,1.14,d+.292,1.12,.018,.01);for(const g of[-.46,-.23,0,.23,.46])a(4939875,g,1.01,d+.153,.012,.29,.009,.088)}if(e)f(Pn,0,1.075,1.532,.369,.183,ke/2);else{l(He,0,2.06,0,1.745,.111,2.764,.05),l(n,0,2.113,0,1.76,.055,2.78,.024);for(const d of[-.31,.31])u(me,[d,2.01,1.08],[d,1.925,1.08],.022);l(1653046,0,1.86,1.06,.805,.182,.063,.026);for(const[d,g]of[[-.17,.081],[-.055,.123],[.095,.086],[.19,.062]])for(const _ of[-1,1])u(He,[d,1.801+g,1.096],[d+_*g*.85,1.801,1.096],.009);a(16163638,.255,1.902,1.1,.046,.046,.01)}u(me,[-.31,.79,-.945],[-.31,1.136,-.713],.034),h(new cs(.157,.019,6,18),Pn,-.31,1.136,-.713,-.55),a(2177335,0,.656,1.466,.466,.129,.025),a(He,0,.656,1.482,.441,.108,.01);for(const d of[-.15,.15])f(me,d,.658,1.489,.012,.009,ke/2);for(let d=0;d<4;d++)a(2114626,(d-1.5)*.058,.655,1.49,.016+d*.003,.061,.009)});for(const a of t?[0]:[-1,1])for(const l of[-1,1]){const c=t?.356:e?.387:.339,f=ze(r,a*.747,c,l*(t?.775:.988)),u=De(f,"tyre"+c,({cylinder:h,add:d,beam:g})=>{if(t){d(new cs(.323,.037,8,24),Pn,0,0,0,0,ke/2);for(let _=0;_<8;_++)g(14211275,[0,0,0],[0,.32*Kr(_*ke/4),.32*xr(_*ke/4)],.009)}else{h(Pn,0,0,0,c,.225,0,0,ke/2);for(let _=0;_<16;_++){const m=_*ke/8;g(3159098,[-.086,c*Kr(m),c*xr(m)],[.086,c*Kr(m+.09),c*xr(m+.09)],.012)}h(10202033,0,0,0,c*.584,.242,0,0,ke/2),h(me,0,0,0,c*.32,.254,0,0,ke/2);for(let _=0;_<6;_++)h(He,0,.143*xr(_*ke/3),.143*Kr(_*ke/3),.021,.25,0,0,ke/2)}});o.push({hub:f,wheel:u,end:l,r:c})}return{root:r,shell:s,wheels:o}}function tg(i){const{root:t,shell:e,wheels:n}=i.model;t.position.copy(i.p),t.rotation.order="YXZ",t.rotation.set(i.pitch,i.yaw,i.bank+i.roll),t.position.y+=Math.abs(i.roll)>.1?.87*(1-Kr(i.roll))+.52*Z0(xr(i.roll)):0,e.position.y=i.spring;for(const{hub:r,wheel:s,end:o,r:a}of n)s.rotation.x=-i.odometer/a,o<0&&(r.rotation.y=i.steering*.43)}class eg{constructor(t){this.g=t,this.cars=[],this.add("cart",-3.15,43.93,.91,0),this.add("bike",4.1,45.5,-1,5),this.add("jeep",-15,38,.36,1);for(const[n,r]of["cart","bike","jeep"].entries()){const s=12+43*n,o=ie[s],a=this.add(r,o.x,o.z,Ve(o,ie[s+2]),n+2);a.auto=!0,a.next=s+1}const e=this.add("jeep",-23,30,ke,0);e.staff=!0,t.world?.expanded&&(this.add("cart",-220,55,.28,1),this.add("bike",-237,-49,-1,4),this.add("bike",161,86,.75,2))}add(t,e,n,r,s){const o=t==="bike",a=this.g.sim.create(t,e,n,{vehicle:!0,mass:o?76:t==="jeep"?615:398,r:o?.55:1.035,h:o?1:1.61,bounce:.17,odometer:0,steering:0,roll:0,tip:0,spring:0,pitch:0,bank:0,yaw:r,color:s,auto:!1,next:0,passengers:[],stalled:0});return this.g.scene&&(a.model=Q0(a),this.g.scene.add(a.model.root)),this.cars.push(a),a}board(t,e){!e||e.passenger||t.passengers.length>=(t.kind==="bike"?1:3)||(t.passengers.push(e),e.passenger=!0,e.seat=t,e.down=0,e.v.setScalar(0))}unboard(t,e){t.passengers=t.passengers.filter(r=>r!==e),e.passenger=!1,e.seat=null;const n=this.g.land.safe(t.p.x+2.4,t.p.z,.39,(r,s)=>Math.hypot(t.p.x-r,t.p.z-s)<2);this.g.sim.reset(e,n)}nearby(){const t=this.g.player.pos;return this.cars.filter(e=>e.active&&e.p.distanceTo(t)<3.55).sort((e,n)=>e.p.distanceTo(t)-n.p.distanceTo(t))[0]}enter(t,e=!1){const{player:n,score:r,herd:s}=this.g;if(!n.vehicle&&(t.passengers[0]?.human&&t.auto&&this.unboard(t,t.passengers[0]),n.held=null,n.down=!1,n.body.down=0,n.body.passenger=!0,n.vehicle=t,n.charging=!1,n.ram=0,n.looking=0,n.pitch=n.first?-.045:-.24,n.first&&(n.yaw=t.yaw,n.camReset=!0),t.auto=!1,t.driver=0,t.staff=!1,!e&&(r.award("征用观光车",t,t.kind==="cart"?500:250),r.notify("已上车，转弯前先减速。",2),t.kind==="cart"&&s))){const o=s.members.find(a=>a.follow&&le(a.p,t.p)<9&&!a.passenger);o&&this.board(t,o)}}leave(t=!1){const{player:e,score:n,sim:r,land:s,race:o}=this.g,a=e.vehicle;if(!a)return;if(!t&&o?.current){n.notify("比赛中可复位，打开暂停菜单可退赛。");return}for(const u of[...a.passengers])u.animal&&this.unboard(a,u);const l=a.p.clone().addScaledVector(Ar(a.yaw),2.35),c=s.safe(l.x,l.z,.45,(u,h)=>r.list.some(d=>d.active&&!d.passenger&&Math.hypot(d.p.x-u,d.p.z-h)<d.r+.51)),f=e.first;a.driver=void 0,e.reset(c),e.yaw=a.yaw,e.body.yaw=a.yaw,e.first=f}reset(t){const e=this.g,n=e.race?.current?.mode===2?e.race.previous(t):null,r=n||e.land.safe(t.p.x,t.p.z,1.12);e.sim.reset(t,r),t.roll=t.tip=t.bank=t.pitch=t.stalled=t.steering=0,n&&(t.yaw=Ve(n,e.race.target(t))),t.driver===0&&(e.player.yaw=t.yaw)}drive(t,e,n,r,s=!1,o=16){const{land:a}=this.g,l=$e(t.yaw),c=Ar(t.yaw),f=t.v.dot(l),u=t.kind==="bike",h=t.ground;t.steering=Me(t.steering,r,9,e),t.yaw+=t.steering*(f<-.25?-1:1)*Math.min(1,Math.abs(f)*.48)*(u?2.49:1.85)*e*(h?1:.21);const d=a.slope(t.p.x,t.p.z,1.08),g=d.dot(c),_=d.dot(l);if(h){const m=a.surface(t.p.x,t.p.z)==="snow"?.37:1,p=n*(n<0?6:o),M=s?9:f*n<0?4.5:n?1.26:.92;t.v.addScaledVector(l,Me(f,s?0:p,M,e)-f),t.v.addScaledVector(c,-t.v.dot(c)*(1-Math.exp(-e*m*(s?2:9)))),t.v.addScaledVector(d.clampLength(0,1.42),-e*(s?1:4.1)),!u&&Math.abs(f)>10&&(Math.abs(g)>.72&&Math.abs(t.steering)>.62||s&&Math.abs(t.steering)>.8)&&(t.tip=Math.sign(t.steering)||1)}t.pitch=Me(t.pitch,h?Ee(Math.atan(_),-.65,.65):Ee(t.v.y*.043,-.42,.42),10,e),t.bank=Me(t.bank,Ee(Math.atan(g),-.65,.65)+t.steering*f*(u?.022:-.012),9,e),t.spring=Me(t.spring,h?.024*xr(t.odometer*2.1):.091,13,e),t.landed&&(t.spring=-.11,t.landed=0),t.odometer+=f*e}step(t){const{player:e,score:n,race:r,keys:s,land:o}=this.g;for(const a of this.cars)if(a.active){if(a.tip){a.roll=Me(a.roll,Math.sign(a.tip)*ke,5,t),a.stalled+=t,a.driver!==0&&a.stalled>3&&this.reset(a);continue}if(a.driver===0){const l=this.g.stick;this.drive(a,t,l?.y??+s.has("KeyW")-s.has("KeyS"),l?-l.x:+s.has("KeyA")-s.has("KeyD"),s.has("Space"),e.running?20:16),a.passengers.some(c=>c.animal)&&e.speed>1&&n.unlock(1)}else if(a.auto||a.staff&&n.level>=4&&!r.current){const l=a.staff?e.pos:ie[a.next];!a.staff&&le(a.p,l)<2.1&&(a.next=(a.next+1)%ie.length);const c=a.staff?l:ie[a.next],f=ii(a.yaw,Ve(a.p,c));if(this.drive(a,t,Math.abs(f)>1.05?.32:1,Ee(f*2.15,-1,1),!1,a.staff?10:a.kind==="bike"?4.5:5.85),a.stalled=a.stuck||a.v.length()<.6?a.stalled+t:0,a.stalled>2&&!a.staff){const u=ie[(a.next+3)%ie.length];this.g.sim.reset(a,Yt(u.x,o.floor(u.x,u.z),u.z)),a.next=(a.next+5)%ie.length,a.yaw=Ve(u,ie[a.next]),a.stalled=0}}else a.driver==null&&this.drive(a,t,0,0,!0);for(const l of a.passengers)l.p.copy(a.p)}}}const ng={crate:[.428,.8,16],barrel:[.39,1.06,29],chair:[.39,.9,7],tent:[1.18,1.74,33],bin:[.38,.93,14],bag:[.27,.59,6],sign:[.34,1.78,13],table:[.83,.83,30],rock:[.31,.55,27],boulder:[1.09,2.15,188],food:[.18,.25,2]};function ig(i){const t=ze();return De(t,"prop"+i,({box:e,rounded:n,cylinder:r,beam:s,oval:o,add:a,loft:l})=>{if(i==="crate"){e(5520689,0,0,0,.773,.772,.773);for(let c=-2;c<=2;c++){for(const f of[-1,1]){const u=c%2?12026451:10974534;e(u,c*.158,0,.391*f,.15,.79,.016),e(u,.391*f,0,c*.158,.016,.79,.15)}e(13342559,c*.158,.393,0,.151,.014,.78)}for(const c of[-1,1]){for(const f of[-1,1]){e(14330740,0,.34*c,.4*f,.84,.11,.046),e(12949086,.36*c,0,f*.4,.1,.78,.052),e(13474915,f*.41,.34*c,0,.041,.11,.78);for(const u of[-.351,.351])r(5852482,u,.34*c,f*.43,.014,.013,Math.PI/2)}e(15711619,0,0,c*.413,.94,.085,.046,0,0,c*.77)}}else if(i==="table"||i==="chair"){const c=i==="table",f=c?.85:.28,u=c?.361:0;for(let h=-2;h<=2;h++)e(h%2?14193748:Wi,0,u,h*f*.22,2*f,.072,f*.207);for(const h of[-1,1]){for(const d of[-1,1])s(me,[h*f*.78,u,d*f*.38],[h*f*.94,c?-.407:-.45,-d*f*.49],.034);c||s(me,[h*.235,0,.13],[h*.235,.45,.23],.025)}c?e(14440501,0,u+.043,0,.55,.015,1):e(14242606,0,.323,.204,.53,.215,.046,.18)}else if(i==="barrel"||i==="bin")if(i==="bin"){e(2451806,0,0,0,.64,.85,.62),e(2443074,0,.41,0,.72,.12,.71);for(const f of[-1,1])r(me,f*.32,-.39,.19,.086,.057,0,0,Math.PI/2),e(He,0,0,f*.316,.19,.17,.01)}else{l(Wi,[[-.53,0,0],[-.53,.33,.33],[0,.404,.404],[.53,.33,.33],[.53,0,0]]),r(13081194,0,.528,0,.302,.015);for(let f=0;f<12;f++){const u=f*Math.PI/6;for(const h of[-1,1])s(5848619,[.404*Math.sin(u),0,.404*Math.cos(u)],[.33*Math.sin(u),h*.52,.33*Math.cos(u)],.005)}for(const f of[-.4,0,.4])r(4211527,0,f,0,f?.36:.411,.056)}else if(i==="tent"){const c=(f,u)=>{const h=new se;h.setAttribute("position",new Ft(u,3)),h.computeVertexNormals(),a(h,f,0,0,0)};for(const f of[-1,1]){const u=(h,d)=>[f*(1.19*h-.077*Math.sin(3.14*h)),.95-1.8*h-.058*(1-d*d),d*1.25];for(let h=0;h<10;h++){const d=[];for(let g=0;g<10;g++){const _=h/10,m=g/5-1,p=u(_,m),M=u(_+.1,m),S=u(_+.1,m+.2),v=u(_,m+.2);d.push(...p,...M,...S,...S,...v,...p),(g===2||g===8)&&s(9785134,p,M,.009)}c(h===9?2116420:h===8?15585162:14978357,d)}for(const h of[-1,1])s(He,[f*1.19,-.85,h*1.28],[0,.95,h*1.28],.025),r(4868930,f*1.19,-.8,h*1.28,.037,.23);c(2905937,[0,.904,1.246,f*1.18,-.85,1.246,f*.74,-.85,1.247]),s(13874038,[0,.91,1.26],[f*.75,-.85,1.255],.021)}c(2641997,[-1.175,-.85,-1.24,0,.92,-1.24,1.175,-.85,-1.24]),e(2382420,0,-.85,0,2.36,.045,2.55),s(me,[0,.94,-1.34],[0,.94,1.34],.046)}else if(i==="sign"){r(Wi,0,0,0,.065,1.76),n(2247491,0,.55,0,1.14,.44,.11,.035);for(const c of[-1,1])e(He,c*.13,.55,.061,.36,.07,.026,0,0,-c*.65);for(const c of[-1,1])r(12168608,.47*c,.55,.063,.022,.019,Math.PI/2)}else if(i==="bag"){l(14243629,[[-.3,.08,.06],[-.235,.235,.169],[.18,.219,.124],[.29,.13,.08],[.3,0,0]]),e(10107424,0,-.09,.128,.36,.23,.142);for(const c of[-1,1])e(me,c*.136,0,.147,.036,.46,.04);o(16758602,0,.212,0,.23,.1,.176)}else if(i==="food"){o(9851693,0,-.01,0,.18,.045,.17),o(6656821,0,.016,0,.193,.031,.177);for(const c of[-.064,.068])o(16168283,0,c,0,.18,.064,.18)}else{const c=i==="boulder"?1.07:.295,f=new ji(c,3),u=f.attributes.position;for(let h=0;h<u.count;h++){const d=Yt().fromBufferAttribute(u,h);d.multiplyScalar(1+.078*Math.sin(6*d.x-2*d.z)*Math.cos(5*d.y)),u.setXYZ(h,...d)}f.computeVertexNormals(),a(f,8418924,0,0,0);for(let h=0;h<6;h++)o(9538166,c*Math.cos(h)*.87,.22*c,c*Math.sin(h)*.87,c*.16,c*.18,c*.15)}}),t}function Yl(i,t,e,n,r={}){const[s,o,a]=ng[t],l=i.sim.create(t,e,n,{r:s,h:o,mass:a,prop:!0,...r});return i.scene&&(l.node=ig(t),i.scene.add(l.node)),l}function rg(i){const t=(e,n,r,s)=>Yl(i,e,n,r,s);for(const[e,n]of[[-16,23],[13,33],[-22,42],[22,10]])t("tent",e,n),t("table",e+2.86,n+.67),t("chair",e+2.74,n+2.03),t("chair",e+4.35,n+.45),t("bag",e+.67,n+1.84),t("food",e+1.57,n+1.42),t("bin",e-1.74,n+1.17);for(const[e,n]of[[-3,41.2],[6,46],[-6,31],[-19,11],[10,21],[-32,-41]])t("sign",e,n);t("crate",.12,41.68),t("bin",-.16,40.51),t("barrel",.14,39.25),t("bag",2.25,42),t("rock",-1.88,42.63);for(let e=0;e<12;e++)t(e%2?"rock":"barrel",16*Math.sin(e*37),29-e*3);for(const[e,n]of[[-31,43],[-30,24],[32,42],[-20,-88],[-15,-111],[-27,-60],[44,14]]){t("boulder",e,n);const r=i.land.slope(e,n,2).normalize().negate();for(let s=0;s<3;s++)t(["sign","crate","chair"][s],e+r.x*(2.3+s*1.3),n+r.z*(2.3+s*1.3))}}function sg(i){const{scene:t,land:e}=i;y0(t,De);const n=ze(t),r=new Set;for(const m of ie)for(let p=-4;p<=4;p++)for(let M=-4;M<=4;M++)r.add((Math.floor(m.x)+p)*1e3+Math.floor(m.z)+M);const s=(m,p)=>r.has(Math.floor(m)*1e3+Math.floor(p))&&E0(m,p)<2.26;for(const m of t.children){if(!m.isInstancedMesh||m.layers.mask===1||!m.frustumCulled)continue;const p=m.instanceMatrix.array;for(let M=0;M<m.count;M++)s(p[M*16+12],p[M*16+14])&&(p[M*16+13]-=1.2);m.instanceMatrix.needsUpdate=!0}const o=[],a=[],l=[],c=[],f=ie.length*4;for(let m=0;m<=f;m++){const p=Math.floor(m/4)%ie.length,M=ie[p].clone().lerp(ie[(p+1)%ie.length],m%4*.25),S=ie[(p+1)%ie.length].clone().sub(ie[(p-1+ie.length)%ie.length]).normalize();for(let v=0;v<=20;v++){const b=(v-10)*.232,y=M.x+S.z*b,E=M.z-S.x*b;o.push(y,e.ground(y,E)+.034,E),c.push((v-10)/10,m*.25);const T=new xt(v===0||v===20?8552775:12494211).multiplyScalar(.8+.1*Math.cos(m*17+v*12));a.push(...T);const w=m*21+v;m&&v&&l.push(w-22,w-21,w,w,w-1,w-22)}}const u=new se;u.setAttribute("position",new Ft(o,3)),u.setAttribute("color",new Ft(a,3)),u.setIndex(l),u.computeVertexNormals(),u.setAttribute("uv",new Ft(c,2));const h=zl(),d=new ge(u,h);d.receiveShadow=!0,n.add(d),De(t,"jump",({box:m})=>{for(let p=0;p<32;p++){const M=nn.z-nn.length*p/32;m(p%4?Wi:16759865,nn.x,e.ground(nn.x,M)+nn.rise*p/32,M,nn.width*2,.13,.18,.24)}}),De(t,"deck",({box:m})=>{for(let p=-13;p<=13;p++)m(p%2?Wi:11895895,0,-.09,p*.195,6.8,.18,.19);for(let p of[-1,1])for(let M of[-3,0,3])m(me,M,-.65,p*2.2,.2,1.15,.2);for(let p=-3;p<=3;p+=1.5)m(Wi,p,.5,-2.45,.12,1,.12);m(Wi,0,1,-2.45,6.6,.115,.115)},vi.x,e.deckY,vi.z);const g=De(t,"sumo",({cylinder:m,add:p})=>{m(11961424,0,-.95,0,is+.32,1.9),m(13940344,0,-.035,0,is,.08);for(const M of[is-.12,1.8])p(new cs(M,.055,6,80),He,0,.04,0,Math.PI/2)},fn[0],e.ringY,fn[1]);g.castShadow=!1;const _=ze(t,qi[0],e.floor(...qi),qi[1]);_.rotation.y=2.04;for(const m of[-1,1])fo(_,1.36*m,0,0,182209);il(_,"山地运动会  /  报名",3.17,"#074844","#fff5ca",5).position.set(0,3.33,.1);for(const[m,p]of[uo,[-32,-49]]){const M=fo(t,m,e.floor(m,p),p,16732224);M.userData.nearbySign=!0,il(M,p<-100?"幺妹峰南脊":"速降终点",2.75).position.set(0,3,.1)}for(let m=0;m<ie.length;m+=6){const p=ie[m],M=ie[(m+1)%ie.length].clone().sub(p).normalize();for(const S of[-1,1]){const v=p.x+M.z*2.49*S,b=p.z-M.x*2.49*S;Number.isFinite(lo(v,b,.3))||De(n,"marker",({box:y})=>{y(He,0,.27,0,.09,.54,.09),y(15233825,0,.46,0,.1,.12,.1)},v,e.floor(v,b),b)}}return s}const Ga=[["四姑娘山极限速降赛","从幺妹峰南脊出发，依次穿过六座旗门。可在下坡时翻滚加速。"],["山羊破坏王","90 秒内撞飞更多目标。同一物件只计一次，空翻和连锁也得分。"],["观光车越野赛","驾驶观光车穿过环路的全部旗门。急弯前减速，翻车后可复位。"],["山羊相扑","蓄力冲撞，把其他羊顶出白圈。最后留在圈内的羊获胜。"]],og=["你","酥油","芝麻","雪团","胡椒","青稞"];class ag{constructor(t){this.g=t,this.current=null,this.results=null}start(t){const{player:e,sim:n,land:r,score:s,traffic:o,herd:a,keys:l}=this.g;this.current&&this.close(),e.vehicle&&o.leave(!0),l.clear(),this.results=null;const c=t===0?S0.map(([u,h])=>Yt(u,r.floor(u,h),h)):t===2?[...ie.filter((u,h)=>h%11===0),ie[0]].map(u=>Yt(u.x,r.floor(u.x,u.z),u.z)):[],f=this.current={mode:t,path:c,time:0,scored:new Set,licked:new Set,scores:Array(6).fill(0),entries:[],hidden:[],temporary:[],removed:[],order:[],countdown:2.7};s.round=f,s.combo=0,s.last=-50,s.until=0,s.popUntil=0;for(const u of n.list)u.active&&!u.player&&(f.hidden.push(u),u.active=!1);if(e.reset(),t===1)for(let u=0;u<55;u++){const h=-17+Math.cos(2.4*u)*Math.sqrt(u+1)*1.67,d=30+Math.sin(2.4*u)*Math.sqrt(u+1)*1.59;f.temporary.push(Yl(this.g,["barrel","table","chair","crate","bin","bag","sign","tent","boulder"][u%9],h,d))}for(let u=0;u<6;u++){const h=u*Math.PI/3,d=c[0]||Yt(...t===1?[-17,0,30]:[fn[0],0,fn[1]]),g=c.length?Ve(d,c[1]):h,_=(u+5)%6,m=u===0?0:_<3?_-1:_-3.5,p=c.length?d.clone().addScaledVector(Ar(g),m*(t===0?1.45:2.31)).addScaledVector($e(g),u===0?-3.95:_<3?2.55:-.65):d.clone().addScaledVector($e(g),t===1?-8:-5.4);p.y=r.floor(p.x,p.z);const M=u===0?e.body:a.add(u,p.x,p.z);u&&f.temporary.push(M);let S=M;t===2&&(S=o.add("cart",p.x,p.z,g,u),f.temporary.push(S),S.driver=u,u===0?o.enter(S,!0):(M.passenger=!0,S.pilot=M)),n.reset(S,p),S.yaw=g,S.index=u,S.gate=1,S.finish=0,S.eliminated=!1,S.lastDistance=1/0,S.cooldown=.28+Math.random()*.43,S.wander=(Math.random()-.5)*(t===0?4.4:1.32),S.outAt=void 0,S.maxSpeed=t===0?7.05+Math.random()*1.88:9.25+Math.random()*2.8,S.hang=0,S.progressTime=0,S.dash=0,f.entries.push(S),u||(f.startPoint=p.clone(),e.yaw=g,e.pitch=t===0?-.66:t===3?-.41:-.26,e.camReset=!0)}this.g.audio?.play("start")}close(){const t=this.current;if(!t)return;const{player:e,sim:n,traffic:r,score:s,land:o}=this.g;this.current=null,s.round=null,e.vehicle&&r.leave(!0);for(const l of t.temporary)n.remove(l),(l.model?.root||l.node)?.removeFromParent();r.cars=r.cars.filter(l=>!t.temporary.includes(l));for(const l of t.hidden)l.active=!0;const a=e.body;a.active=!0,a.passenger=!1,delete a.index,e.reset(o.safe(qi[0]+1,qi[1])),this.g.returnPoint=null,this.results=null}previous(t){const e=this.current;return e?.path.length?e.path[Math.max(0,t.gate-1)].clone():null}target(t){return this.current?.path[t.gate]}respawn(){const t=this.current,{player:e,sim:n}=this.g;if(!t||t.mode===3)return;const r=e.body;e.reset(this.previous(r)||t.startPoint),r.yaw=e.yaw=this.target(r)?Ve(r.p,this.target(r)):0}get standings(){const t=this.current;return t?t.mode===1?[...t.entries].sort((e,n)=>t.scores[n.index]-t.scores[e.index]):t.mode===3?[...t.entries].sort((e,n)=>(n.outAt??1/0)-(e.outAt??1/0)):[...t.entries].sort((e,n)=>n.gate-e.gate||(e.finish&&n.finish?e.finish-n.finish:le(e.p,this.target(e))-le(n.p,this.target(n)))):[]}get remaining(){const t=this.current,e=t.entries[0];if(!this.target(e))return 0;let n=le(e.p,this.target(e));for(let r=e.gate+1;r<t.path.length;r++)n+=le(t.path[r-1],t.path[r]);return Math.ceil(n)}before(t){const e=this.current;if(!e)return;const{sim:n,land:r,traffic:s}=this.g;for(const o of e.entries.slice(1))if(!(o.finish||o.down||o.tip||o.eliminated))if(o.cooldown-=t,e.path.length){const a=this.target(o),l=le(o.p,a),c=Ar(Ve(e.path[o.gate-1],a)).multiplyScalar(o.wander*Math.min(1,l/6)),f=a.clone().add(c);if(l<o.lastDistance-.32&&(o.lastDistance=l,o.progressTime=e.time),e.time-o.progressTime>4.4&&(n.reset(o,this.previous(o)),o.yaw=Ve(o.p,a),o.progressTime=e.time,o.lastDistance=1/0,o.wander*=-.56),e.mode===0)ho(o,f,r,o.maxSpeed,t),o.ground&&o.cooldown<=0&&l>6&&(o.cooldown=1.45+Math.random(),o.v.y=3.1+Math.random()*1.8);else{const u=ii(o.yaw,Ve(o.p,f));s.drive(o,t,Math.abs(u)>1.18?.45:1,Ee(u*2.5,-1,1),!1,o.maxSpeed)}}else{const a=e.mode===3;if(o.dash>0){o.dash-=t;const f=$e(o.yaw);o.v.x=f.x*8,o.v.z=f.z*8,n.strike(o,o.yaw,a?11:14,"普通冲撞",o.index,o.targets);continue}if(!o.aim||!o.aim.active||e.scored.has(o.aim.id)||e.time>o.pick){const f=a?e.entries.filter(u=>u.active&&u!==o):e.temporary.filter(u=>u.prop&&!e.scored.has(u.id));o.aim=f.sort((u,h)=>le(u.p,o.p)-le(h.p,o.p))[0],o.pick=e.time+.95+Math.random()*.5}if(!o.aim){o.ground&&o.cooldown<0&&(o.v.y=7.54,o.cooldown=5+Math.random()*3,o.stunt=0);continue}const l=o.aim.p,c=a&&Math.hypot(o.p.x-fn[0],o.p.z-fn[1])>6;ho(o,c?Yt(fn[0],0,fn[1]):l,r,a?4.3:5.8,t),le(l,o.p)<2.23&&o.cooldown<0&&!c&&(o.yaw=Ve(o.p,l),o.dash=.195,o.targets=new Set,o.cooldown=a?1.9:1.04)}}after(t){const e=this.current;if(e){e.time+=t;for(const n of e.entries)if(!(n.eliminated||n.finish)){if(e.mode===3&&Math.hypot(n.p.x-fn[0],n.p.z-fn[1])>is&&(n.eliminated=!0,n.outAt=e.time,n.active=!1,e.removed.push(n),n.credit===0&&n.ownerUntil>this.g.sim.now&&this.g.score.award("相扑出界",n)),e.mode===1&&n.index&&n.stunt!=null)if(n.ground||n.down)n.stunt=null;else{const r=n.stunt;n.stunt=Math.min(Math.PI*2,r+t*8.8),r<Math.PI*2&&n.stunt>=Math.PI*2&&this.g.score.award("空中翻转",null,300,n.index)}if(e.path.length){const r=this.target(n);le(n.p,r)<(e.mode===0?5:4.1)&&Math.abs(n.p.y-r.y)<(e.mode===0?10:5)&&(n.gate++,n.lastDistance=1/0,n.progressTime=e.time,n.index||this.g.audio?.play("gate"),n.gate===e.path.length&&(n.finish=e.time,e.order.push(n),n.index&&(n.active=!1)))}}(e.mode===1&&e.time>=90||e.mode===3&&(e.entries[0].eliminated||e.removed.length>=5)||e.entries[0].finish||e.path.length&&e.time>150)&&(this.results={mode:e.mode,time:e.time,rank:this.standings.indexOf(e.entries[0])+1,rows:this.standings.map(n=>[og[n.index],e.mode===1?e.scores[n.index]+" 分":e.mode===3?n.eliminated?"出界":"在场":n.finish?n.finish.toFixed(2)+" s":"通过 "+(n.gate-1)+" 门"])},this.g.finish?.())}}}const{min:cg,max:Va,sin:qe,cos:Sn,abs:Zr,hypot:lg,PI:$i}=Math,Rr=7622714,fs=4470830,jl=13017713,ue=(i,t,e)=>new O(i,t,e),yi=(i,t)=>new xt(i).multiplyScalar(t);function ug(i,t,e){if(!i){const M=()=>{};return{box:M,beam:M,quad:M,rock:M,guard:M,finish:M}}const n=[],r=[],s=[],o=[];let a=0;function l(M){a=M}const c=new wi,f=new ji(1);function u(M,S){n.push(M.x,M.y,M.z),o.push(a),r.push(S.r,S.g,S.b)}function h(M,S,v,b,y=0){const E=M.attributes.position,T=n.length/3,w=ue(0,1,0),x=new xt(S),A=ue();for(let C=0;C<E.count;C++)A.fromBufferAttribute(E,C).multiply(b),y&&A.applyAxisAngle(w,y),u(A.add(v),x);if(M.index)for(const C of M.index.array)s.push(T+C);else for(let C=0;C<E.count;C++)s.push(T+C)}function d(M,S,v,b,y,E,T){h(c,M,ue(S,v,b),ue(y,E,T))}function g(M,S,v,b,y,E,T,w){h(f,M,ue(S,v,b),ue(y,E,T),w)}function _(M,S,v,b,y){const E=n.length/3,T=new xt(M);for(const w of[S,v,b,y])u(w,T);a<0&&(o[E]=o[E+3]=0),s.push(E,E+1,E+2,E,E+2,E+3)}function m(M,S,v,b,y=b,E=6,T=!1){const w=v.clone().sub(S).normalize(),x=ue(0,0,1);Zr(w.z)>.92&&x.set(1,0,0),x.cross(w).normalize();const A=w.clone().cross(x),C=n.length/3;for(let U=0;U<E;U++){const z=U*2*$i/E,B=x.clone().multiplyScalar(Sn(z)).addScaledVector(A,qe(z)),I=T?1+.12*qe(7*U+S.x*4):1,G=yi(M,T?.8+.27*Sn(3*U+S.z):1);u(S.clone().addScaledVector(B,b*I),G),u(v.clone().addScaledVector(B,y*I),G);const N=C+2*U,D=C+2*((U+1)%E);s.push(N,D,N+1,N+1,D,D+1),E<16&&U&&U<E-1&&s.push(C,D,N,C+1,N+1,D+1)}if(E>=16){const U=n.length/3,z=new xt(M);for(let B=0;B<E;B++){const I=B*2*$i/E,G=x.clone().multiplyScalar(Sn(I)).addScaledVector(A,qe(I));u(S.clone().addScaledVector(G,b),z),u(v.clone().addScaledVector(G,y),z);const N=U+B*2;B&&B<E-1&&s.push(U,N+2,N,U+1,N+1,N+3)}}}function p(){const M=new se;M.setAttribute("position",new Ft(n,3)),M.setAttribute("color",new Ft(r,3)),M.setAttribute("guard",new Ft(o,1)),M.setIndex(s),M.computeVertexNormals();const S=new ge(M,e);S.name=t,S.receiveShadow=S.castShadow=!0,i.add(S)}return{box:d,beam:m,quad:_,rock:g,guard:l,finish:p}}function Js(i,t,e,n,r,s,o=!1){const a=t.ground(n,r),l=e()*2*$i,c=.09+.017*s+.085*e(),f=yi(12430484,.72+.44*e()),u=ue(n,a-.13,r),h=o?.97:.03+.24*e(),d=s*h,g=o?t.ground(n+Sn(l)*d,r+qe(l)*d)+.11:a+s,_=[u];for(let p=1;p<=6;p++){const M=p/6,S=ue(n+d*M*Sn(l)+.28*qe(4*M)*qe(l),a+(g-a)*M+(o?.37*qe($i*M):0),r+d*M*qe(l)+.23*qe(5*M)*Sn(l)),v=_.at(-1),b=c*(1.05-.76*M),y=p===1?c*1.7:b+c*.16;i.beam(p===1?yi(f,.55):f,v,S,y,b,9,!0),_.push(S)}for(let p=0;p<5;p++){const M=l+p*2.4,S=.39+.47*e(),v=S*Sn(M),b=S*qe(M),y=ue(n+v*.47,a+.2*e(),r+b*.47);i.beam(7891030,_[1],y,c*.63,.08,6,!0),i.beam(9008992,y,ue(n+v,t.ground(n+v,r+b)-.05,r+b),.085,.035,5,!0)}const m=2+Math.floor(e()*4);for(let p=0;p<m;p++){const M=l+p*2.4+.43*e(),S=_[2+p%4],v=cg(2,s*(.14+.35*e())),b=S.clone().add(ue(Sn(M)*v*.49,v*(e()-.18),qe(M)*v*.49)),y=b.clone().add(ue(.32*v*Sn(M+.54),v*(.14+.4*e()),.32*v*qe(M+.54)));i.beam(f,S,b,c*.42,.045,6,!0),i.beam(f,b,y,.049,.012,5,!0),p%2===0&&i.beam(f,b,b.clone().add(ue(.47*v*Sn(M-.7),v*.33,.47*v*qe(M-.7))),.035,.007,5,!0)}o||t.addObstacle(n,r,c)}function po(i,t,e,n,r,s,o,a,l=!1){const c=2*(l?o:s),f=2*(l?s:o),u=Math.ceil(f/.22),h=f/u,d=(_,m,p,M,S,v,b)=>l?i.box(_,n+p,a+M,r+m,b,v,S):i.box(_,n+m,a+M,r+p,S,v,b),g=(_,m,p,M,S,v=.003)=>{const b=(y,E)=>l?ue(n+p+E*S,a+v,r+m+y*M):ue(n+m+y*M,a+v,r+p+E*S);i.quad(_,b(-.5,-.5),b(-.5,.5),b(.5,.5),b(.5,-.5))};for(let _=0;_<u;_++){const m=(_+.5)*h-f/2,p=yi(10188372,.73+e()*.48);d(p,0,m,-.058,c,.116,h-.009),g(yi(p,1.23),0,m-.5*h+.013,c,.013);for(let M=0;M<4;M++){const S=(.12+e()*.42)*c;g(yi(p,.91+e()*.17),(c-S)*(e()-.5),m+(e()-.5)*.15,S,.002+e()*.008)}for(const M of[-1,1])g(fs,(.5*c-.19)*M,m,.025,.025,.005)}for(const _ of[-1,1])d(Rr,(.5*c-.19)*_,0,-.21,.17,.21,f);t.addDeck(n,r,s+.005,o+.005,a)}function Ha(i,t,e,n,r,s,o,a){for(let c=0;c<6;c++){const f=e+r*.37*(c+.5),u=n+s*.37*(c+.5),h=a-.17*(c+1);if(h<=t.ground(f,u))break;const d=r?.37:o,g=s?.37:o;i.box(Rr,f,h-.11,u,d,.22,g),i.box(11898982,f,h-.018,u,d,.036,g),t.addDeck(f,u,d/2+.005,g/2+.005,h)}}function br(i,t,e,n,r,s,o,a=!1){i.guard(e===r?1:2);const l=Math.ceil(lg(r-e,s-n)/2.2);t.addDeck((e+r)/2,(n+s)/2,Zr(r-e)/2+.072,Zr(s-n)/2+.072,o+(a?.73:.84));let c;for(let f=0;f<=l;f++){const u=e+(r-e)*f/l,h=n+(s-n)*f/l,d=t.ground(u,h)-.21,g=o+.94;i.box(Rr,u,(g+d)/2,h,.145,g-d,.145),i.box(11503967,u,g,h,.17,.058,.17),i.box(fs,u,g-.086,h,.16,.058,.16);const _=ue(u,g-.17,h);if(c)if(a)for(const m of[0,.4]){let p=c.clone().setY(c.y-m);for(let M=1;M<=6;M++){const S=c.clone().lerp(_,M/6);S.y-=m+.13*qe($i*M/6),i.beam(jl,p,S,.021),p=S}}else{const m=Zr(_.x-c.x)+.104,p=Zr(_.z-c.z)+.104;for(const M of[.02,-.49])i.box(Rr,(_.x+c.x)/2,_.y+M,(_.z+c.z)/2,m,.099,p)}c=_}i.guard(0)}function hs(i,t,e,n,r){let s=-1/0;for(let o=-n;o<=n+.01;o+=.5)for(let a=-r;a<=r+.01;a+=.5)s=Va(s,i.ground(t+o,e+a));return s}function fg(i,t,e){const n=Va(.62,hs(t,-240,-58,1.5,6)+.17,hs(t,-240,-66,3,2)+.17);po(i,t,e,-240,-58,1.5,6,n),po(i,t,e,-240,-66,3,2,n),Ha(i,t,-240,-52,0,1,3,n);for(const r of[-1,1]){const s=-240+r*1.43,o=-240+r*2.93;br(i,t,s,-52.12,s,-64.08,n,!0),br(i,t,o,-64.08,o,-67.92,n,!0),i.beam(jl,ue(s,n+.77,-64.08),ue(o,n+.77,-64.08),.024)}br(i,t,-242.93,-67.92,-237.07,-67.92,n,!0);for(const[r,s,o]of[[-247,-74,4.4],[-250,-76,2.1],[-233,-79,3.7],[-228,-83,5.1],[-231,-86,2.7],[-252,-92,6.1],[-254,-95,3.5],[-259,-99,2.3],[-244,-108,3.7],[-223,-112,4.1],[-224,-109,2.8],[-252,-128,5.9],[-237,-131,2.9],[-248,-126,3.7]])Js(i,t,e,r,s,o);Js(i,t,e,-248,-70,3.7,!0),Js(i,t,e,-228,-75,4.6,!0)}function hg(i,t,e){const n=Va(.78,hs(t,-86,-137,9,1.5)+.19);po(i,t,e,-86,-137,9,1.5,n,!0);for(const r of[-1,1])Ha(i,t,-86+9*r,-137,r,0,3,n),br(i,t,-94.9,-137+1.42*r,-77.1,-137+1.42*r,n);for(let r=0;r<37;r++){const s=-137+(r%2?1:-1)*(4.8+24*e()),o=t.river(s)+(e()-.5)*17;Js(i,t,e,o,s,.83+3.3*e()**2,r%7===0)}for(let r=0;r<240;r++){const s=-137+(e()-.5)*42,o=r%2?1:-1,a=t.river(s)+o*(2.7+e()*5.5),l=t.ground(a,s),c=.045+e()**3*.29;i.rock(yi(11708568,.48+.55*e()),a,l+.018,s,c,c*.56,c*.83,e()*$i)}}function Sa(i,t,e,n){const r=[2643348,15459016,12928300,3242333,14988854],s=Math.floor(t.distanceTo(e)/.33);function o(l){const c=t.clone().lerp(e,l);return c.y-=n*qe($i*l),c}for(let l=0;l<s;l++){let c=function(f,u){const h=o((l+.05+f*.9)/s);return h.y-=u*(.35+.036*Sn(l*3+f)),h.x+=u*.086,h.z+=u*(.13+.074*qe(5*f+l+u*1.3)),h};var a=c;i.beam(fs,o(l/s),o((l+1)/s),.012,.012,4);for(let f=0;f<4;f++){const u=f/4,h=(f+1)/4;i.guard(-1),i.quad(yi(r[l%5],.89+.19*Sn(5*u+l)),c(u,0),c(u,1),c(h,1),c(h,0)),i.guard(0)}}}function dg(i,t,e,n){const r=hs(t,74,175,5,2.5)+.31;po(i,t,e,74,175,5,2.5,r),Ha(i,t,74,177.5,0,1,4,r),br(i,t,69.1,172.6,78.9,172.6,r);for(const c of[69.1,78.9])br(i,t,c,172.6,c,177.4,r);for(const[c,f]of[[69.1,2.65],[72,1.09],[77.1,1.09],[78.9,2.36]])i.beam(fs,ue(c,r,172.6),ue(c,r+f,172.6),.043,.03);Sa(i,ue(69.1,r+2.6,172.6),ue(72,r+1.09,172.6),.18),Sa(i,ue(77.1,r+1.09,172.6),ue(78.9,r+2.32,172.6),.16);for(const c of[69.71,70.87])i.box(Rr,c,r+.58,173.5,.12,1.16,.12),t.addObstacle(c,173.5,.11);if(i.box(fs,70.29,r+1.21,173.5,1.82,.67,.13),i.box(10052413,70.29,r+1.56,173.5,1.89,.075,.23),!n||typeof document>"u")return;const s=document.createElement("canvas");s.width=768,s.height=256;const o=s.getContext("2d");o.fillStyle="#22443e",o.fillRect(0,0,768,256),o.strokeStyle="#d2b584",o.lineWidth=5,o.strokeRect(11,11,746,234),o.textAlign="center",o.fillStyle="#f9efd4",o.font="bold 91px Microsoft YaHei, sans-serif",o.fillText("猫鼻梁观景台",384,133),o.font="37px Arial, sans-serif",o.fillText("MAOBILIANG  VIEWPOINT",384,204);const a=new Ca(s);a.colorSpace=rn,a.anisotropy=4;const l=new ge(new Wn(1.75,.583),new pn({map:a}));l.position.set(70.29,r+1.21,173.57),n.add(l)}function pg(i,t){const r=hs(t,-215,-185,2,2),s=15788504,o=8468267,a=12685890,l=u=>ue(-215,r+u,-185),c=(u,h,d,g)=>i.box(u,-215,r+h,-185,d,g,d),f=(u,h,d,g,_)=>i.beam(u,l(h),l(h+_),d,g,28);c(7959912,-.31,4.4,.99),c(s,.36,4.16,.38),c(o,.59,4.24,.13),c(s,.93,3.94,.58),c(o,1.26,4.09,.1);for(let u=0;u<4;u++)c(s,1.41+u*.19,3.63-.32*u,.2);f(s,2.06,.96,1.21,.82),f(s,2.88,1.21,1.18,.3),f(s,3.18,1.18,.93,.38),f(s,3.56,.93,.68,.15),c(o,3.76,1.52,.13),c(s,3.95,1.35,.27),c(a,4.13,1.54,.12),f(o,4.19,.52,.13,1.57);for(let u=0;u<13;u++)f(a,4.2+u*.12,.6-u*.03,.54-u*.03,.062);f(a,5.78,.51,.14,.24),f(a,6,.09,.04,.49),i.rock(a,-215,r+6.48,-185,.13,.17,.13,0),t.addObstacle(-215,-185,2.22);for(const u of[-1,1]){for(const h of[-1.64,1.64])t.addObstacle(-215+u*1.65,-185+h,.55);for(const h of[-1,1]){const d=-215+u*6.1,g=-185+h*4.6,_=t.ground(d,g),m=ue(d,_+2.33,g);i.beam(Rr,ue(d,_-.16,g),m,.069,.044),t.addObstacle(d,g,.07),Sa(i,l(5.77),m,.5)}}}function mg(i,t){const e=i&&l0();e&&(t.viewer=e.userData.viewer),e&&(e.userData.gust=co);let n=41719;const r=()=>(n=n*16807%2147483647)/2147483647;for(const[s,o]of[["四姑娜措",fg],["枯树滩",hg],["猫鼻梁",dg],["布达拉峰白塔",pg]]){const a=ug(i,s,e);o(a,t,r,i),a.finish()}}class gg{constructor(t,e=null,n=null){this.world=t,this.scene=e,this.audio=n,this.keys=new Set,this.land=A0(t),this.score=new L0,t.expanded&&mg(e,this.land),this.sim=new C0(this.land,this.score),this.player=new O0(this),rg(this),this.crowd=new q0(this),this.traffic=new eg(this),this.herd=new K0(this),this.race=new ag(this);for(const[r,s]of this.traffic.cars.filter(o=>o.auto).entries())this.traffic.board(s,this.crowd.people[9+r]),r||this.traffic.board(s,this.crowd.people[5]);this.rest=0,this.started=!1,this.panel="start",this.elapsed=0}get atHub(){const t=this.player.pos;return Math.hypot(qi[0]-t.x,qi[1]-t.z)<2.95}get hidden(){const t=this.player.pos;return this.sim.list.some(e=>e.kind==="tent"&&le(e.p,t)<1.1&&!e.crushed)}open(t){const e=this.panel;this.keys.clear(),this.player.charging=!1,this.player.jumpBuffer=0,this.player.sprint=!1,this.stick=null,this.panel=t,t||(this.started||(this.elapsed=0),this.started=!0),this.onPanel?.(t,e)}finish(){this.open("results")}start(t){this.race.start(t),this.open(null)}travel(t,e,n=-.16){this.race.current||(this.player.vehicle&&this.traffic.leave(!0),this.returnPoint={point:t,aim:e,pitch:n},this.reposition(),this.open(null))}reposition(){const t=this.returnPoint,e=this.player.first;if(!t){this.player.reset(),this.player.first=e;return}const{point:n,aim:r,pitch:s}=t;if(this.player.reset(this.land.safe(...n)),this.player.first=e,r){const[o,a]=n;this.player.body.yaw=this.player.yaw=Math.atan2(o-r[0],a-r[1]),this.player.pitch=s}}input(t,e){if(!e){this.keys.delete(t),this.panel||this.player.release(t);return}if(t==="Escape"){if(this.panel==="start")return;this.panel==="results"?(this.race.close(),this.open("events")):this.open(this.panel?null:"pause");return}if(!(this.panel==="start"||this.panel==="results")){if(t==="Tab"||t==="KeyM"){const n=t==="Tab"?"events":"map";this.open(this.panel===n?null:n);return}if(this.panel==="events"&&/^Digit[1-4]$/.test(t)){this.start(Number(t.slice(-1))-1);return}if(!this.panel){if(this.race.current?.countdown>0){["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight"].includes(t)&&(this.keys.add(t),t.startsWith("Shift")&&this.player.press(t));return}this.keys.add(t),this.player.press(t)}}}frame(t){if(!this.panel)for(this.rest+=Math.min(.13,t);this.rest>=ln&&!this.panel;){this.rest-=ln,this.elapsed+=ln;const e=this.race.current;if(e&&e.countdown>0){const n=Math.ceil(e.countdown);e.countdown-=ln,n!==Math.ceil(e.countdown)&&this.audio?.play(n===1?"gate":"start");continue}this.player.before(ln),this.traffic.step(ln),this.crowd.step(ln),this.herd.step(ln),this.race.before(ln),this.sim.step(ln),this.player.after(ln),this.race.after(ln),this.score.tick(ln,this.crowd.nearest,this.hidden)}}}const{sin:Qs,PI:_g}=Math;function vg(i){function e(f){const u=document.createElement("canvas");u.width=u.height=1024;const h=u.getContext("2d");f||(h.fillStyle="#d7d0c5",h.fillRect(0,0,1024,1024)),h.lineCap="round";for(let M=0;M<(f?580:32e3);M++){const S=f?36+i()*950:i()*1024,v=f?-8:i()*1240-210,b=S/1024,y=f?1024*(.66+.31*Qs(b*_g)-i()*.24):v+70+i()*170,E=f?90*Qs(S*.021)+i()*140-70:8*Qs(S*.047+v*.011)+i()*11,T=Math.floor(155+i()*100);h.strokeStyle="rgba("+T+","+(T-5)+","+(T-11)+","+(f?.83:.57)+")",h.lineWidth=f?1+i()*3:1+i()*2,h.beginPath(),h.moveTo(S,v),h.bezierCurveTo(S+E*.7,v+(y-v)*.36,S-E*.54,v+(y-v)*.71,f?S*.51+247+E:S+E,y),h.stroke()}const d=new Ca(u);d.wrapS=d.wrapT=1e3,d.anisotropy=4;const g=h.getImageData(0,0,1024,1024).data,_=new Uint8Array(g.length),m=new Uint8Array(g.length);for(let M=0;M<g.length;M+=4){const S=(g[M]-g[(M+4)%g.length])*.94,v=(g[M]-g[(M+1024*4)%g.length])*.72;_[M]=Fn.clamp(128+S,0,255),_[M+1]=Fn.clamp(128-v,0,255),_[M+2]=246,_[M+3]=255,m[M+1]=Math.min(255,250-(g[M]-160)*.44),m[M+3]=255}function p(M){const S=new ds(M,1024,1024);return S.flipY=!0,S.wrapS=S.wrapT=1e3,S.magFilter=1006,S.minFilter=1008,S.generateMipmaps=!0,S.needsUpdate=!0,S}return{map:d,normalMap:p(_),roughnessMap:p(m)}}const n=e(!1),r=e(!0),s=(f,u={})=>new pn({color:f,roughness:1,side:2,...u}),o=s(16051422,{...n,vertexColors:!0}),a=s(16380648,{...r,alphaTest:.07,transparent:!0,depthWrite:!1,opacity:.74,forceSinglePass:!0,vertexColors:!0}),l=s(9597523,{...n,vertexColors:!0,roughness:.79}),c=s(5326398,{...n,vertexColors:!0,roughness:.6});return{fur:o,cards:a,horn:l,hoof:c,standard:s}}function xg(i){const t=[],e=[],n=[],r=[],s=[];function o(l,c,f,u,h,d){const g=new O().crossVectors(c,f).normalize();if(g.lengthSq()<.1)return;const _=i()-.5,m=.12+.19*i(),p=t.length/3;for(let M=0;M<=3;M++){const S=M/3,v=l.clone().addScaledVector(f,u*S).addScaledVector(c,u*(m*Qs(S*2.14)+.1*S)-.009).addScaledVector(g,_*u*.42*S*S);for(const y of[-1,1]){const E=v.clone().addScaledVector(g,h*y*(1-.24*S)),T=c.clone().addScaledVector(g,y*.32).addScaledVector(f,(S-.58)*.27).normalize();t.push(...E),n.push(...T),e.push((y+1)/2,1-S);const w=d*(.59+.46*Math.sqrt(S))*(1+.04*y);s.push(w,w*.976,w*.934)}const b=p+2*M;M&&r.push(b-2,b,b+1,b-2,b+1,b-1)}}function a(){if(!t.length)return;const l=new se;for(const[c,f,u]of[["position",t,3],["uv",e,2],["normal",n,3],["color",s,3]])l.setAttribute(c,new Ft(f,u));return l.setIndex(r),l}return{add:o,build:a}}const{sin:Jn,cos:ua,PI:al}=Math,dr=(...i)=>new O(...i);function Mg(i,t){const{fur:e,cards:n,horn:r}=i;function s(a,l,c){const f=new ge(l,c);return f.castShadow=c!==n,f.receiveShadow=!0,a.add(f),f}function o(a,l,c=e,f=14,u=0,h=""){const d=new oo(l.map(([E,T,,,w=0])=>dr(E,T,w))),g=new oo(l.map((E,T)=>dr(E[2],E[3],T)),!1,"catmullrom",.34),_=(l.length-1)*(c===r?12:h==="face"?4:2),m=[],p=[],M=[],S=[],v=xg(t);for(let E=0;E<=_;E++){const T=E/_,w=d.getPoint(T),x=d.getTangent(T),A=g.getPoint(T),C=dr(-x.y,x.x,0).normalize(),U=dr().crossVectors(x,C),z=Jn(2*al*(T*20+1.1*T*T))*.5+.5;for(let B=0;B<=f;B++){const I=B/f,G=I*2*al,N=ua(G),D=C.clone().multiplyScalar(N).addScaledVector(U,Jn(G)),V=c===r?1+.067*z+.026*ua(G*8+T*3):1,$=w.clone().addScaledVector(C,N*A.x*V).addScaledVector(U,Jn(G)*A.y*V);let nt=1;if(h==="face"){const q=Math.exp(-((($.x-.088)/.041)**2+(($.y-.035)/.035)**2)),K=Math.exp(-((($.x-.068)/.074)**2+(($.y+.042)/.05)**2));$.z*=1-.097*q+.096*K,nt=.94-.48*q+.08*N-.15*K}else c===r?nt=.49+.45*z+.19*T+.09*t():c===e&&(nt=.84+.17*D.y+.035*ua(B*2+E));m.push(...$),S.push(nt,nt,nt),h==="body"?p.push(T*1.38+.09*N,I*2):h==="face"?p.push(I*1.3,T):p.push(I,T);const Q=E*(f+1)+B;if(B&&E&&M.push(Q-f-2,Q-f-1,Q,Q-f-2,Q,Q-1),!u||E<1||E>=_||B===f)continue;const et=dr().crossVectors(x,D),ht=h==="body"||h==="neck"?2:1;for(let q=0;q<ht;q++){const K=$.clone().addScaledVector(x,(t()-.5)*.036).addScaledVector(et,(t()-.5)*.026);let ct=dr(-.07,-1,.13*Jn(G)),lt=1;h==="body"&&(ct.set(-.48-.79*Math.max(N,0),-.97+.76*N,.18*Jn(G)),lt=.99-.17*N+.18*Jn(T*7)),h==="neck"&&ct.set(-.93,-.28+.23*N,.22*Jn(G)),h==="tail"&&ct.set(-1,-.38,.12*Jn(G)),h==="brow"&&ct.set(-.94,.28,.15*Jn(G)),ct.addScaledVector(D,-.77*ct.dot(D)).normalize(),v.add(K,D,ct,u*lt*(.59+.62*t()),u*(.105+.118*t()),(.82+.25*t())*(.89+.12*D.y))}}}const b=new se;for(const[E,T,w]of[["position",m,3],["uv",p,2],["color",S,3]])b.setAttribute(E,new Ft(T,w));b.setIndex(M),b.computeVertexNormals(),s(a,b,c);const y=v.build();y&&s(a,y,n)}return{mesh:s,loft:o}}const{sin:fa,cos:cl,PI:ha}=Math;function Mn(i,t=0,e=0,n=0){const r=new ei;return i.add(r),r.position.set(t,e,n),r}function yg(i){let t=471;const e=()=>(t=t*16807%2147483647)/2147483647,n=vg(e),{standard:r,fur:s,horn:o,hoof:a}=n,{mesh:l,loft:c}=Mg(n,e),f=r(2168853,{roughness:.52}),u=r(10248787,{roughness:.36}),h=r(8542253,{roughness:.14}),d=new Ir({color:16775656});function g(x,A,C,U,z,B,I,G){const N=l(x,new li(1,14,10),A);return N.scale.set(B,I,G),N.position.set(C,U,z),N}const _=Mn(i),m=Mn(_,0,.79);c(m,[[-.674,.05,.001,.001],[-.635,.042,.13,.13],[-.55,.028,.227,.201],[-.427,.025,.263,.234],[-.287,.032,.237,.204],[-.12,.002,.265,.213],[.06,-.021,.305,.245],[.22,-.018,.318,.236],[.34,.016,.32,.22],[.431,.035,.302,.212],[.53,.056,.226,.18],[.594,.083,.139,.112],[.616,.105,.001,.001]],s,30,.158,"body");const p=Mn(m,-.565,.156);c(p,[[0,0,.048,.04],[-.07,.053,.063,.058],[-.142,.062,.053,.052],[-.212,.034,.034,.042],[-.27,-.009,.002,.002]],s,14,.106,"tail");const M=Mn(m,.347,.088);c(M,[[-.165,0,.036,.05],[-.062,-.012,.212,.182],[.063,-.018,.251,.198],[.184,.007,.209,.173],[.305,.035,.168,.135],[.404,.044,.127,.122],[.493,.046,.104,.099],[.55,.041,.018,.02]],s,24,.172,"neck");const S=Mn(M,.478,.049);c(S,[[-.139,.006,.013,.014],[-.107,.011,.095,.077],[-.051,.016,.137,.119],[.012,.02,.153,.137],[.073,.01,.143,.135],[.111,.003,.127,.118],[.155,-.008,.108,.091],[.209,-.023,.091,.076],[.261,-.032,.079,.074],[.302,-.043,.063,.078],[.327,-.052,.042,.067],[.338,-.052,.006,.012]],s,32,0,"face");const v=Mn(S,.058,-.059);c(v,[[0,0,.022,.043],[.073,-.041,.043,.081],[.141,-.062,.039,.067],[.21,-.059,.033,.067],[.252,-.044,.015,.051],[.264,-.041,.003,.003]],s,16),c(v,[[.165,-.051,.021,.044],[.164,-.105,.041,.046],[.189,-.175,.026,.031],[.183,-.242,.013,.02],[.171,-.326,.001,.001]],s,14,.088);const b=r(6766906,{roughness:.27});c(S,[[.285,-.017,.012,.021],[.307,-.019,.033,.064],[.331,-.025,.029,.06],[.345,-.032,.009,.041],[.347,-.034,.002,.002]],b,18);const y=[],E=[],T=[];for(const x of[-1,1]){const A=D=>x*D;c(S,[[.007,.1,.067,.061,A(.072)],[-.026,.199,.061,.055,A(.111)],[-.113,.272,.054,.046,A(.17)],[-.214,.299,.043,.041,A(.212)],[-.326,.269,.033,.031,A(.248)],[-.422,.194,.019,.017,A(.276)],[-.49,.112+x*.012,.002,.002,A(.291)]],o,18),c(S,[[.042,.085,.052,.052,A(.064)],[.017,.147,.066,.062,A(.078)],[-.011,.185,.054,.051,A(.103)]],s,12,.029,"brow");const C=Mn(S,-.028,.058,A(.105));y.push(C);const U=[],z=[],B=[],I=[];for(let D=0;D<=14;D++)for(let V=0;V<=20;V++){const $=D/14,nt=V*ha/10,Q=.012*(1-$)+.057*fa(ha*$)**.78,et=Math.max(0,cl(nt)),ht=fa(nt);U.push(-.085*$+Q*(.35*cl(nt)-.55*et**4),.094*$+.018*$*$+Q*ht,A(.235*$)),z.push($,V/20);const q=et**.65*fa(ha*$)**.42;B.push(1-.27*q,.96-.7*q,.87-.66*q);const K=D*21+V;D&&V&&I.push(K-22,K-21,K,K-22,K,K-1)}const G=new se;for(const[D,V,$]of[["position",U,3],["uv",z,2],["color",B,3]])G.setAttribute(D,new Ft(V,$));G.setIndex(I),G.computeVertexNormals(),l(C,G,s);const N=Mn(S,.093,.036,A(.12));N.rotation.y=x*.32,T.push(N),g(N,f,0,0,0,.037,.025,.018),g(N,h,.003,0,A(.009),.028,.02,.016),g(N,f,.004,.001,A(.024),.018,.006,.003).rotation.z=.17,g(N,d,.012,.009,A(.022),.004,.003,.002),c(S,[[.012,.069,.013,.009,A(.105)],[.059,.081,.023,.023,A(.118)],[.104,.079,.018,.021,A(.113)],[.137,.049,.009,.01,A(.096)],[.15,.037,.001,.001,A(.086)]],s,12,.029,"brow"),c(S,[[.16,-.089,.001,.001,A(.061)],[.218,-.106,.003,.004,A(.057)],[.282,-.108,.003,.005,A(.063)],[.319,-.092,.002,.004,A(.043)],[.333,-.088,.002,.002,0]],f,8),g(S,u,.326,-.027,A(.048),.015,.018,.019),g(S,f,.338,-.029,A(.048),.008,.009,.016).rotation.x=x*.54;for(const D of[-1,1]){const V=Mn(m,D*.398,-.025,A(.146)),$=Mn(V,0,-.374),nt=Mn($,0,-.346),Q=D<0;c(V,[[0,.189,.018,.017],[0,.111,Q?.137:.098,.078],[0,-.028,Q?.161:.121,Q?.11:.089],[.017,-.142,Q?.141:.094,.082],[.021,-.231,Q?.11:.077,.057],[.009,-.307,.061,.049],[0,-.369,.049,.044],[0,-.409,.012,.015]],s,14,Q?.084:.061),c($,[[0,.047,.009,.01],[-.007,.01,.047,.046],[0,-.039,.041,.036],[.011,-.119,.031,.031],[.001,-.227,.027,.027],[-.012,-.288,.039,.039],[-.004,-.339,.038,.041],[.009,-.361,.018,.024]],s,12,.031);for(const et of[-1,1])c(nt,[[0,.034,.023,.016,et*.016],[.003,.009,.046,.022,et*.019],[.014,-.023,.056,.025,et*.023],[.023,-.044,.07,.026,et*.028],[.024,-.053,.064,.025,et*.029],[.024,-.055,.001,.001,et*.029]],a,12);E.push({upper:V,lower:$,foot:nt,s:x,front:D})}}const w=Mn(v,.255,-.043);return{root:_,body:m,neck:M,head:S,tail:p,ears:y,eyes:T,legs:E,jaw:v,mouth:w}}const{sin:On,cos:ll,PI:da}=Math;function Sg(i){const{root:t,body:e,neck:n,head:r,tail:s,ears:o,eyes:a,legs:l,jaw:c,mouth:f}=yg(i);let u=0,h=0;function d(g,_,m,p,M,S,v,b,y){const E=Math.min(1,m/1.8),T=Fn.smoothstep(m,3,8);u=Fn.damp(u,p,16,g),h+=g*m*(5.65-2.6*T),e.position.y=.786+.005*On(_*2.6)+E*(.011+.027*T)*On(h*2)-M*.094-.44*y,e.rotation.x=y*da*.54,n.rotation.z=.97-.32*T-1.94*v-1.47*S+.23*b+.036*On(_*3)+.049*E*On(h),r.rotation.z=-1.17+.83*v-.27*S+.32*b;for(const w of a)w.scale.y=1-.93*Math.max(0,ll(_*1.48-3))**380;r.rotation.y=.17*On(_*1.43)*(1-E),c.rotation.z=-b*.29-.09*v*(.5+.5*On(_*12)),s.rotation.z=.15*On(_*5)+T*.42,o.forEach((w,x)=>w.rotation.z=.08*On(_*4+x)+.21*bg(_+x));for(const{front:w,s:x,upper:A,lower:C,foot:U}of l){const z=h+(x<0?da-T*2.31:0)+(w<0?da+.26:0),B=Math.max(0,ll(z))*E,I=(.31+.78*B+.68*M+u*.87+y*.76)*w;A.rotation.z=On(z)*E*(.295+.31*T)*(1-u)+I*.52+.1*u,C.rotation.z=-I,U.rotation.z=-A.rotation.z+I-.36*B}}return{root:t,body:e,mouth:f,animate:d}}const bg=i=>Math.max(0,On(i*2.83))**25,{sin:dn,cos:Un,PI:ci,min:Gn,max:Vn,floor:Qe,abs:ba}=Math,{smoothstep:Ge}=Fn,zi=(i,t=1)=>new xt(i).multiplyScalar(t),Le=i=>[i,i,i],ms=i=>()=>((i=Math.imul(1664525,i)+1013904223|0)>>>0)/4294967296,wg=ms(49072),Ws=Float32Array.from({length:65536},wg);function ri(i,t){const e=Qe(i),n=Qe(t),r=Ge(i-e,0,1),s=Ge(t-n,0,1),o=e&255,a=e+1&255,l=(n&255)*256,c=(n+1&255)*256;return(Ws[o+l]*(1-r)+Ws[a+l]*r)*(1-s)+(Ws[o+c]*(1-r)+Ws[a+c]*r)*s}const Kl=(i,t)=>i>-359&&i<359&&t>-314&&t<224&&(i<-51||i>57||t<-46||t>53),ul=(i,t,e)=>Kl(t,e)&&!i.corridor(t,e);function Wa(i){const t=[],e=[];i((r,s,o,a,l=a,c=l)=>{t.push(...r,...s,...o),e.push(...a,...l,...c)});const n=new se;return n.setAttribute("position",new Ft(t,3)),n.setAttribute("color",new Ft(e,3)),n.computeVertexNormals(),n}function fl(i=!1){const t=ms(i?461:1951);return Wa(e=>{if(!i){const r=(s,o,a)=>[a*Un(s*ci/4),o,a*dn(s*ci/4)];for(let s=0;s<8;s++){const o=r(s,-.05,.021),a=r(s,.9,.002),l=[2.7,.58,.43].map(c=>c*(.47+.42*t()));e(o,r(s+1,-.05,.021),a,l),e(a,r(s+1,-.05,.021),r(s+1,.9,.002),l)}}const n=i?25:101;for(let r=0;r<n;r++){const s=r/n,o=r*2.39996+t()*.42,a=i?.04+s*.77:.157+.843*s,l=(i?.64:.205)*(.64+t()*.51)*(1-s)**(i?.45:.73),c=i?.35+t()*.54:t()*.32-.4+s*.21,f=(_,m,p=0)=>[l*(_*Un(o)-m*dn(o)),a+l*(_*c+p),l*(_*dn(o)+m*Un(o))],u=.5+.44*s+t()*.24,h=Le(u*.38),d=Le(u*.86),g=Le(u*1.38);for(const _ of[-1,1]){e(f(0,0),f(.56,.26*_,-.1),f(1,0,.08),h,d,g);for(let m=0;m<(i?1:3);m++){const p=i?.23:.12+m*.22;e(f(p,0),f(p+.41,0,.13),f(p+.29,_*(.37-.24*p),t()*.39-.23),d,g,d)}}}})}function Eg(i){const n=new Uint8Array(294912),{position:r,color:s}=i.attributes,o=h=>[(r.getX(h)+.25)*192*2,(r.getY(h)+.05)*384/1.08];for(let h=0;h<r.count;h+=3){const[d,g]=o(h),[_,m]=o(h+1),[p,M]=o(h+2),S=(_-d)*(M-g)-(m-g)*(p-d);if(ba(S)<.01)continue;const v=189+66*r.getZ(h)*4+23*dn(h),b=Gn(191,Vn(d,_,p)),y=Gn(383,Vn(g,m,M));for(let E=Vn(0,Qe(Gn(g,m,M)));E<=y;E++)for(let T=Vn(0,Qe(Gn(d,_,p)));T<=b;T++){const w=((T-d)*(M-g)-(E-g)*(p-d))/S,x=((_-d)*(E-g)-(m-g)*(T-d))/S;if(w<0||x<0||w+x>1)continue;const A=4*(T+192*E);for(let C=0;C<3;C++)n[A+C]=Gn(255,v*((1-w-x)*s.array[h*3+C]+w*s.array[h*3+3+C]+x*s.array[h*3+6+C]));n[A+3]=255}}for(let h=0;h<n.length;h+=4)n[h+3]||n.fill(172,h,h+3);const a=new ds(n,192,384);a.generateMipmaps=!0,a.minFilter=1008,a.magFilter=1006,a.needsUpdate=!0;const l=new se,c=[],f=[],u=[];for(let h=0;h<3;h++){const d=h*ci/3,g=h*4;for(const _ of[0,1])for(const m of[0,1]){const p=(m-.5)*.5;c.push(Un(d)*p,_*1.11-.08,dn(d)*p),f.push(m,_)}u.push(g,g+1,g+2,g+1,g+2,g+3)}return l.setAttribute("position",new Ft(c,3)),l.setAttribute("uv",new Ft(f,2)),l.setIndex(u),[l,new Ir({side:2,map:a,alphaTest:.31,alphaToCoverage:!0})]}function Tg(){const i=new ji(1,1),t=i.attributes.position,e=[];for(let n=0;n<t.count;n++){const r=t.getX(n),s=t.getY(n),o=t.getZ(n),a=ri(r*5+o*2,s*4-o),l=.86+.23*a;t.setXYZ(n,r*l+s*.14,Gn(.85+r*.09,s*l),o*l),e.push(...Le(.51+.35*s+.32*a))}return i.setAttribute("color",new Ft(e,3)),i.computeVertexNormals(),i}const wa={low:{tree:21,bush:38,stone:64,grass:13},medium:{tree:33,bush:55,stone:86,grass:19},high:{tree:45,bush:78,stone:115,grass:25}},hl=new ne;function mo(i,t,e,n,r,s,o,a,l,c){const f=Un(s),u=dn(s);hl.set(o*f,0,l*u,e,0,a,0,n,-o*u,0,l*f,r,0,0,0,1),i.setMatrixAt(t,hl),i.setColorAt(t,c)}function Ag(i,t){const r=new Float32Array(1555200);for(const s of t.values())for(const[o,,a,,l,c]of s){const f=1.8+l*.49,u=(360+o)*2,h=(315+a)*2;for(let d=Vn(0,Qe(h-f));d<=Gn(1079,h+f);d++)for(let g=Vn(0,Qe(u-f));g<=Gn(1439,u+f);g++){const _=Vn(0,1-((g-u)**2+(d-h)**2)/(f*f));r[d*1440+g]+=_*_*Gn(.57,.17+c*.042)}}for(const s of i.children){const{position:o,color:a}=s.geometry.attributes;for(let l=0;l<o.count;l++){const c=Qe((360+o.getX(l))*2),f=Qe((315+o.getZ(l))*2);if(c<0||c>=1440||f<0||f>=1080)continue;const u=Gn(.72,r[f*1440+c]);u>0&&a.setXYZ(l,a.getX(l)*(1-u),a.getY(l)*(1-.9*u),a.getZ(l)*(1-.58*u))}a.needsUpdate=!0}}function Rg(i,t){const e=ms(61715),n=new Map,r=new Map;let s=0;function o(l,c,f,u,h,d,g,_){const m=Qe(c/36)+Qe(u/36)*32;r.has(m)||r.set(m,{bush:[],stone:[]}),r.get(m)[l].push([c,f,u,e()*2*ci,h,d,g,_])}function a(l){const c=Qe(l[0]/16)+Qe(l[2]/16)*64;n.has(c)||n.set(c,[]),n.get(c).push(l),s++}for(let l=-359;l<359;l+=2.65)for(let c=-314;c<224;c+=2.65){const f=l+.38+e()*1.89,u=c+.38+e()*1.89,h=i.ground(f,u);if(!Number.isFinite(h)||h<.24||h>38||!ul(i,f,u))continue;const d=i.slope(f,u,.8).length();if(d>1.15)continue;const g=.7*ri(f/25,u/29)+.3*ri(u/9,f/8),_=Ge(h+g*5,26,40),m=Vn(Ge(f,110,193)*(1-Ge(h,6,17)),1-Ge(Math.hypot(f+217,(u-48)*.67),25,52),1-Ge(Math.hypot((f+215)*1.2,(u+187)*.75),18,30),1-Ge(Math.hypot(f-149,(u-70)*.65),28,53),1-Ge(Math.hypot(f-75,(u-151)*.61),19,40),1-Ge(Math.hypot(f-82,u+46),26,40)),p=.37+.63*Ge(h,1,8),M=Ge(g,.26,.76)*p*(1-m)*(1-_)*(1-Ge(d,.46,1.15));if(h>.74&&e()<M){const S=ri(f/37,u/47)>.64,v=(4+e()*6.7)*(.72+g*.58)*(1-.52*_),b=v*(.76+.37*e())*(S?.87:1),y=zi(S?5073985:2181183).lerp(zi(S?9215828:5602389),e()*.82);a([f,h,u,e()*ci*2,b,v,b,y]),i.addObstacle(f,u,b*.02)}if(e()<.12+g*.28+_*.11){const S=.34+e()*.76;o("bush",f,h-.08,u,S*1.54,S,S*1.23,zi(4413995).lerp(zi(8885064),e()))}}for(let l=0;l<24500;l++){const c=e()*720-360,f=e()*540-315,u=i.ground(c,f);if(!Number.isFinite(u)||u<-.3||u>55)continue;const h=Vn(Ge(u,24,41),1-Ge(u,.2,.85));if(e()>(.046+.54*h)*(.18+ri(c/13,f/9)))continue;const d=.23+e()**2*.74,g=e();for(let _=0;_<4;_++){const m=c+(e()-.5)*2.6,p=f+(e()-.5)*2.6,M=i.ground(m,p);if(!Number.isFinite(M)||M<-.33||!ul(i,m,p))continue;const S=_?d*(.12+.54*e()):d;i.slope(m,p,Math.max(.3,S)).length()>1.13||(o("stone",m,M-.19*S,p,S,S*.85,S*(.73+e()*.49),zi(7499365,.77+e()*.48).lerp(zi(10065811),g*.72)),S>.24&&i.addRock(m,p,S))}}if(t){for(const[l,c,f,u,h,d,g,_]of t.camp.pines)a([l,c,f,_,u,h,d,g,!0]);for(const[l,c,f,u,h,d,g]of t.camp.shrubs)o("bush",l,c,f,u,h,d,g);Ag(t.tiles,n)}return{stands:n,tiles:r,treeCount:s}}function Cg(i,t,e){const{stands:n,tiles:r,treeCount:s}=Rg(t,e),o=fl(),a=fl(!0),l=Tg(),c=new ao({side:2,vertexColors:!0});c.onBeforeCompile=p=>{p.vertexShader=p.vertexShader.replace("#include <color_vertex>",`
      #include <color_vertex>
      if(color.r>color.g*1.8)vColor=vec3(.127,.081,.047)*(.6+color.g);
    `)};const f=[];for(const p of r.values())for(const M of["bush","stone"]){const S=p[M];if(!S.length)continue;const v=new Hn(M==="bush"?a:l,c,S.length);S.forEach((b,y)=>mo(v,y,...b)),v.computeBoundingSphere(),v.receiveShadow=!0,i.add(v),f.push({mesh:v,type:M})}const u=new Hn(...Eg(o),s),h=[];u.frustumCulled=!1,i.add(u);const d=Vn(0,...Array.from(n.values(),p=>p.length));function g(p){if(!h[p]){const S=new Hn(o,c,d);S.castShadow=S.receiveShadow=!0,i.add(S),h.push(S)}const M=h[p];return M.count=0,M.visible=!0,M}const _=new O(1e6,0,0);let m;return(p,M)=>{if(m===M&&_.distanceToSquared(p)<4)return;_.copy(p),m=M;for(const{mesh:v,type:b}of f){const y=v.boundingSphere.center.distanceTo(p)-v.boundingSphere.radius;v.visible=y<M[b],v.castShadow=y<36}u.count=0;let S=0;for(const v of n.values()){let b;for(const y of v){const T=(p.x-y[0])**2+(p.z-y[2])**2+(p.y-y[1]-y[5]*.5)**2<M.tree**2?b??=g(S++):u;mo(T,T.count++,...y)}b&&(b.computeBoundingSphere(),b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=!0)}for(let v=S;v<h.length;v++)h[v].visible=!1;u.instanceMatrix.needsUpdate=!0,u.instanceColor&&(u.instanceColor.needsUpdate=!0)}}function dl(i=!1){const t=ms(1560);return Wa(e=>{for(let n=0;n<(i?15:9);n++){const r=n*2.4,s=t()*.43,o=.19+s*.87,a=(g,_,m)=>[Un(r)*g-m*dn(r),_,dn(r)*g+m*Un(r)],l=.38+t()*.62,c=a(s,-.14,.04),f=a(s,-.14,-.04),u=a(s+o,l,0);if(!i){e(c,f,u,Le(.44),Le(.54),Le(1.32));continue}const h=a(s+o*.24,l*.63,.029),d=a(s+o*.24,l*.63,-.029);e(c,f,d,Le(.4),Le(.49),Le(.93)),e(c,d,h,Le(.4),Le(.93),Le(1.06)),e(h,d,u,Le(1.06),Le(.93),Le(1.53))}})}function Pg(){return Wa(i=>{const t=[.14,.23,.036],e=[1,.48,.017];i([-.012,0,0],[.012,0,0],[.075,1,0],t),i([0,0,-.012],[0,0,.012],[.075,1,0],t);for(let r=0;r<6;r++){const s=r*2.4,o=.14+.104*r;i([.075*o,o,0],[.23*Un(s),o+.19,.23*dn(s)],[.1*Un(s)-.07*dn(s),o+.03,.1*dn(s)+.07*Un(s)],t,[.36,.46,.07],t)}const n=(r,s,o)=>[.075+s*Un(r),1+o+.036*dn(r),s*dn(r)];for(let r=0;r<8;r++){const s=r*ci/4,o=n(s,.163,.083);for(const a of[-1,1])i([.075,1,0],n(s+a*.44,.115,.05),o,Le(.34),Le(1),Le(1.3));i([.075,1.03,0],n(s,.056,.021),n(s+ci/4,.056,.021),e)}})}function Dg(i,t){const e={value:0},n=8,r=17*n**2,s=new Map,o=[],a=dl(),l=dl(!0),c=Pg(),f=[7826398,14919380,15908147,16446934,5209554],u=new ao({side:2,vertexColors:!0});u.onBeforeCompile=M=>{M.uniforms.grassRange=e,M.vertexShader=`uniform float grassRange;
`+M.vertexShader.replace("#include <color_vertex>",`
        #include <color_vertex>
        if (color.r != color.b) vColor = color;
      `).replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float dist = distance(cameraPosition, instanceMatrix[3].xyz);
        transformed *= 1. - smoothstep(.65 * grassRange, grassRange, dist);
      `)},Ma(u);function h(M,S){const v=new Hn(M,u,S);return v.layers.set(1),v.receiveShadow=!0,i.add(v),v}const d=new xt,g=zi(10266961);function _(M,S){const v=o.pop()||[h(a,r),h(c,r/3)],[b,y]=v,E=ms(M*2135587861^S*370672441^3217);b.count=y.count=0;for(let T=0;T<r;T++){const w=(M+E())*n,x=(S+E())*n;if(!Kl(w,x))continue;const A=t.onTrail(w,x);if(A&&t.inTrail(w,x,.01-E()*.21))continue;const C=t.ground(w,x);if(!(C>.08&&C<38)||t.floor(w,x)>C+.04||ba(t.ground(w+.15,x)-C)+ba(t.ground(w,x+.15)-C)>.17)continue;const U=ri(w/3,x/4),z=Ge(C,20,38);if(E()>(.58+U*.83)*(1-z))continue;const B=(.14+E()*.28)*(.74+U*.63)*(A?.47:1);if(d.setHex(4283700).lerp(g,.2*E()+.75*ri(w/6,x/9)).multiplyScalar(.77+E()*.47),mo(b,b.count++,w,C-.009,x,ci*2*E(),.33,B,.33,d),A)continue;const I=Ge(U+.35*ri(w/1.3,x/1.5),.54,1);if(y.count>=y.instanceMatrix.count||E()>.032+I*(w>135?.42:.21))continue;const G=Qe((.79*ri(x/7,w/6)+.21*E())*f.length);d.setHex(f[G]).multiplyScalar(.78+E()*.45);const N=.23+E()*.23;mo(y,y.count++,w,C-.025,x,ci*2*E(),.32,N,.32,d)}for(const T of v)T.visible=T.count>0,T.visible&&(T.computeBoundingSphere(),T.instanceMatrix.needsUpdate=T.instanceColor.needsUpdate=!0);return v}let m=1/0,p=1/0;return(M,S)=>{if(S.grass===e.value&&(M.x-m)**2+(M.z-p)**2<1)return;m=M.x,p=M.z,e.value=S.grass;const v=S.grass+n*.71+1,b=(y,E)=>((y+.5)*n-M.x)**2+((E+.5)*n-M.z)**2<v*v;for(const[y,E]of s)if(!b(E.i,E.j)){for(const T of E.tile)T.visible=!1;s.delete(y),o.push(E.tile)}for(let y=Qe((M.x-v)/n);y*n<M.x+v;y++)for(let E=Qe((M.z-v)/n);E*n<M.z+v;E++){const T=y+E*128;b(y,E)&&!s.has(T)&&s.set(T,{i:y,j:E,tile:_(y,E)});const w=s.get(T);w&&(w.tile[0].geometry=S!==wa.low&&((y+.5)*n-M.x)**2+((E+.5)*n-M.z)**2<90?l:a)}}}function Lg(i,t,e){const n=new ei;n.name="高山植被与冰碛石",i.add(n);const r=Cg(n,t,e),s=Dg(n,t);return(o,a)=>{const l=wa[a]||wa.medium;r(o,l),s(o,l)}}function Zl({path:i},t){for(let e=0;e<i.length;e++){const n=i[e],r=i[Math.min(i.length-1,e+1)].clone().sub(i[Math.max(0,e-1)]).normalize();t(e,n.x,n.z,r.z,-r.x)}}function Ig(i,t,e,n){const r=t.a.length,s=i.slice(),o=new Float32Array(i.length);for(const a of Mo){const l=a.path.map(u=>n(u.x,u.z)),c=a.width,f=l.map((u,h)=>{let d=0,g=0;for(let _=-17;_<=17;_++){const m=18-Math.abs(_);d+=m*l[Math.min(l.length-1,Math.max(h+_,0))],g+=m}return d/g});Zl(a,(u,h,d)=>{const g=c+4.6;for(let _=e.cell(d-g);e.a[_]<=d+g;_++)for(let m=t.cell(h-g);t.a[m]<=h+g;m++){const p=_*r+m,M=Math.hypot(t.a[m]-h,e.a[_]-d),S=(1-Fn.smoothstep(M,c*.82,g))*Math.min(1,u/13,(l.length-1-u)/13);S<=o[p]||s[p]<.06||(o[p]=S,i[p]=s[p]+(f[u]-s[p])*S)}})}}function Ug(i,t){const e=zl(),n=new xt;for(const r of Mo){const s=r.width>2,o=[],a=[],l=[],c=[];Zl(r,(h,d,g,_,m)=>{for(let p=0;p<13;p++){const M=.032*Math.sin(h*3+p*5)+.023*Math.cos(h*.74),S=r.width*((p-6)/6+M)*1.08;c.push((p-6)/6,h*.55);const v=d+_*S,b=g+m*S;o.push(v,t.ground(v,b)+.037,b);const y=p===0||p===12,E=s?10065033:11705209;n.setHex(y?8484439:E).multiplyScalar(.89+M*2+.11*Math.sin(h*16+p*7)),a.push(...n);const T=h*13+p;h&&p&&l.push(T-14,T-13,T,T,T-1,T-14)}});const f=new se;f.setAttribute("position",new Ft(o,3)),f.setAttribute("uv",new Ft(c,2)),f.setAttribute("color",new Ft(a,3)),f.setIndex(l),f.computeVertexNormals();const u=new ge(f,e);u.name=s?"双桥沟观光路":"山谷步道",u.receiveShadow=!0,i.add(u)}}function Fg(i,t){const e=new Map,n=[],r=new WeakMap,s=new Hn(new Wn(2,2).rotateX(-Math.PI/2),new wn({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetUnits:-2,vertexShader:`varying vec2 pos; varying float amount;
       void main(){
         amount=instanceColor.r;
         pos=uv*2.-1.;
         gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }`,fragmentShader:`varying vec2 pos; varying float amount;
       void main(){
         float a=max(0.,1.-dot(pos,pos));
         gl_FragColor=vec4(.034,.074,.072,amount*a*a);
         #include <colorspace_fragment>
       }`}),256);s.name="接触阴影",s.frustumCulled=!1,s.renderOrder=2,s.layers.set(1),i.add(s);const o=new Re,a=new O(0,1,0),l=new O,c=new xt;function f(g,_){if(g.passenger||!g.active||s.count>=s.instanceMatrix.count)return;const{x:m,z:p,y:M}=g.p;if((m-_.x)**2+(p-_.z)**2>32**2)return;const S=t.floor(m,p),v=M-S;if(v>1.65||S<-.04)return;const b=g.vehicle&&g.kind!=="bike"?1.13:g.human?.39:g.player?.48:g.animal?.39:g.r*1.18,y=g.player?.94:g.animal?.73:g.vehicle?1.95:b,E=t.slope(m,p,Math.min(.58,b));l.set(-E.x,1,-E.z).normalize(),o.position.set(m,S+.047,p),o.quaternion.setFromUnitVectors(a,l),o.rotateY(g.yaw||0),o.scale.set(b,1,y),o.updateMatrix();const T=s.count++;s.setMatrixAt(T,o.matrix),s.setColorAt(T,c.setScalar((g.player?.52:.38)*Math.min(1,1-v*.61)))}function u(g){if(!r.has(g)){const _=[];g.traverse(m=>{m.isMesh&&_.push(m)}),r.set(g,_)}return r.get(g)}function h(g){if(g?.visible)for(const _ of u(g)){if(!_.visible)continue;const m=_.geometry;let p=e.get(m);p||(p={nodes:[]},e.set(m,p)),p.nodes.push(_)}}function d(g){const{nodes:_}=g;if(_.length<3){g.mesh&&(g.mesh.visible=!1),_.length=0;return}if(!g.mesh||_.length>g.mesh.instanceMatrix.count){g.mesh&&(g.mesh.removeFromParent(),g.mesh.dispose());const p=g.mesh=new Hn(_[0].geometry,_[0].material,Fn.ceilPowerOfTwo(Math.max(8,_.length)));p.castShadow=p.receiveShadow=!0,p.instanceMatrix.setUsage(35048),i.add(p)}const m=g.mesh;m.visible=!0,m.count=_.length;for(let p=0;p<_.length;p++){const M=_[p];m.setMatrixAt(p,M.matrixWorld),M.visible=!1,n.push(M)}m.instanceMatrix.needsUpdate=!0,m.computeBoundingSphere(),_.length=0}return(g,_,m)=>{s.count=0;for(const p of g){const M=p.node||p.model?.root;(p.player||M?.visible)&&f(p,_),!(!M?.visible||p.player)&&(M.updateMatrixWorld(),h(M))}s.instanceMatrix.needsUpdate=!0,s.instanceColor&&(s.instanceColor.needsUpdate=!0),s.visible=!!s.count;try{for(const p of e.values())d(p);m()}finally{for(const p of n)p.visible=!0;n.length=0}}}const{sin:en,cos:Xi,PI:Mi,min:pa,max:Ui}=Math;function Ng(i){const t=new se,e=[],n=new Ce(new Float32Array(405),3);for(let s=1;s<15;s++)for(let o=0;o<9;o++){const a=s*9+o,l=s*9+(o+1)%9;e.push(a-9,l-9,l,l,a,a-9)}t.setAttribute("position",n),t.setIndex(e);const r=new ge(t,new pn({color:14703734,roughness:.36,side:2}));return r.frustumCulled=!1,i.add(r),(s,o,a)=>{if(r.visible=!!o,!o)return;const l=o.p.clone();l.y+=o.down?.33:o.h*.48;const c=l.clone().sub(s),f=c.length(),u=Yt(-c.z,0,c.x).normalize(),h=c.clone().cross(u).normalize();for(let d=0;d<15;d++){const g=d/14,_=s.clone().lerp(l,g).addScaledVector(u,en(Mi*g)*.042*en(14*a+7*g));_.y-=Math.max(.024,.29-f*.067)*en(Mi*g);for(let m=0;m<9;m++){const p=m*2*Mi/9,M=.041+.017*Xi(g*Mi*2);n.setXYZ(d*9+m,..._.clone().addScaledVector(u,M*Xi(p)).addScaledVector(h,.62*M*en(p)))}}n.needsUpdate=!0,t.computeVertexNormals()}}function pl(i,t){const e=new Hn(new ji(.05),new Ir({color:t,transparent:!0,opacity:.77}),120);e.frustumCulled=!1,i.add(e);const n=[],r=new Re;return{burst(s,o){for(let a=0;a<15;a++){const l=Yt(en(a*6.7),1+Math.random(),Xi(a*6.7)).multiplyScalar((.5+Math.random()*1.5)*o);n.push({v:l,p:s.clone(),life:.29+.27*Math.random()})}n.length>120&&n.splice(0,n.length-120)},tick(s){let o=0;for(let a=n.length-1;a>=0;a--){const l=n[a];if((l.life-=s)<=0){n.splice(a,1);continue}l.p.addScaledVector(l.v,s),l.v.y-=10*s,r.position.copy(l.p),r.scale.setScalar(2.3*l.life),r.updateMatrix(),e.setMatrixAt(o++,r.matrix)}e.count=o,e.instanceMatrix.needsUpdate=!0}}}function Bg(i,t){const{scene:e,camera:n}=t,{player:r,land:s,sim:o}=i,a=sg(i),l=Lg(e,s,t);Ug(e,s);const c=Fg(e,s),f=e.children.filter(I=>I.userData.nearbySign),u=Sg(e),h=Yt(),d=Ng(e),g=pl(e,15451530),_=pl(e,11726591),m=Yt(),p=ze(e),M=De(p,"gateArrow",({box:I})=>{for(const G of[-1,1])I(1657661,G*.42,.22,0,1.14,.37,.09,0,0,G*.5),I(16765496,G*.42,.26,0,1.08,.247,.12,0,0,G*.5)});M.castShadow=!1;const S=[fo(p,0,0,0),fo(p,0,0,0)];let v=0,b=3.8,y=3.8,E=0,T=0,w=-1,x=0,A=0;function C(I,G){const N=I.node||I.model?.root;if(!N)return;const D=le(I.p,r.pos);if(N.visible=I.active&&!I.passenger&&(i.started||D>9)&&D<(I.vehicle?84:I.kind==="boulder"?104:48),!!N.visible&&!(D>26&&I.skip>v))if(I.skip=v+(D>26?.14:0),I.prop){const V=I.crushed?.38:1;N.scale.y=Me(N.scale.y,V,11,G),N.position.copy(I.p),N.position.y+=I.h*.5*V,N.rotation.set(I.rotation.x,I.rotation.y,I.rotation.z)}else I.vehicle?tg(I):I.human?rl(I,v,G,s):I.animal&&sl(I,v)}function U(I){const G=I.model.root;if(!G.visible)return;const N=I.pilot?[I.pilot]:I.passengers;for(const[D,V]of N.entries()){const $=I.kind==="bike",nt=V.model.root,Q=I.auto&&D===0;V.animal?sl(V,v):rl(V,v,.04,s),nt.visible=V.active;const et=Yt($?0:Q?-.31:D%2?.31:-.31,$?.58:V.animal?.83:.39,$?.13:Q?-.33:.63);nt.position.copy(et.applyQuaternion(G.quaternion)).add(G.position),nt.quaternion.copy(G.quaternion),V.animal&&nt.scale.setScalar(I.pilot?.82:.68)}}function z(I){const G=r.body,N=r.vehicle,D=r.pos,V=!i.started,$=N?6.7:r.zoom,nt=V?n.aspect<1?77:59:i.settings.fov;if(n.fov!==nt&&(n.fov=nt,n.updateProjectionMatrix()),N&&r.first){const lt=N.kind==="bike";u.root.visible=!1,n.position.set(lt?0:-.248,lt?1.71:1.62,lt?-.26:-.57),n.position.applyQuaternion(N.model.root.quaternion).add(N.model.root.position),n.position.y=Ui(n.position.y,s.floor(n.position.x,n.position.z)+.3),n.rotation.set(r.pitch+N.pitch*.66,r.yaw,i.settings.shake?N.bank*.27:0),r.camReset&&(t.water.refreshNow=!0),r.camReset=!1;return}const Q=D.clone();Q.y+=N?1.43:.99-.31*r.roll,!N&&!r.first&&(Q.y+=pa(.72,Ui(0,en(r.pitch)*$*.58))),(r.camReset||V)&&(m.copy(Q),b=y=$,r.camReset=!1,E=N?.13:0,T=0,V||(t.water.refreshNow=!0)),m.lerp(Q,1-Math.exp(-I*14)),b=Me(b,$,6,I),E=Me(E,N?.13:0,7,I);const et=i.settings?.shake===!1?0:r.shake*.27,ht=r.yaw+et*en(v*74),q=r.pitch-E+et*Xi(v*53);if(!r.first&&!V){let lt=0;const vt=en(ht),Nt=Xi(ht),Qt=b*Xi(q);for(let kt=1;kt<=15;kt++){const Rt=Qt*kt/15,Dt=s.floor(m.x+vt*Rt,m.z+Nt*Rt)-m.y+.26;lt=Ui(lt,q+Math.atan2(Dt,Rt))}const F=pa(q+1.28,lt);T=Ui(F,Me(T,F,7,I))}else T=0;n.rotation.set(Ui(-1.28,q-T),ht,0);const K=n.getWorldDirection(Yt()).negate();let ct=b;for(let lt=.54;lt<b;lt+=.16){const vt=m.x+lt*K.x,Nt=m.z+lt*K.z,Qt=m.y+lt*K.y;if(Qt<s.floor(vt,Nt)+.18||s.near(vt,Nt).some(F=>F.tree&&Qt<F.y+5&&(F.x-vt)**2+(F.z-Nt)**2<(F.r+.16)**2)){ct=lt-.18;break}}if(y=pa(ct,Me(y,ct,6.8,I)),u.root.visible=!!N||!r.first&&y>1.11,u.root.visible?n.position.copy(m).addScaledVector(K,Math.max(N?2.15:.5,y)):n.position.copy(Q).addScaledVector($e(G.yaw),.56).y+=.37,V){const lt=n.aspect<1;n.position.set(D.x-(lt?.24:1.03),D.y+(lt?1.18:1.34),D.z+(lt?4.46:3.36)),n.rotation.set(lt?-.19:-.053,lt?-.025:.01,0)}n.position.y=Ui(n.position.y,s.floor(n.position.x,n.position.z)+.21)}function B(I){i.panel&&i.started&&(I=0),v+=I;const G=r.pos,N=r.body,D=r.vehicle;for(const et of f)et.visible=!i.race.current&&le(et.position,G)<64;for(const et of t.flock)et.root.visible=!i.race.current&&le(et.root.position,G)<51,et.root.visible&&et.animate(v,(ht,q,K)=>s.clear(ht,q,.5)&&s.floor(ht,q)>-.28&&Math.abs(K-s.floor(ht,q))<.33);for(const et of o.list)C(et,I);for(const et of i.traffic.cars)U(et);const V=i.race.current;if(p.visible=!!i.race.target(r.active),p.visible){const et=i.race.target(r.active),ht=V.mode===0?4.78:3.45,q=Ve(V.path[r.active.gate-1],et);p.position.copy(et),p.rotation.y=q,M.rotation.y=r.yaw-q,M.position.y=3.2+.09*en(v*3.2),M.visible=le(r.pos,et)>4.5,S.forEach((K,ct)=>{const lt=(ct?1:-1)*ht;K.position.set(lt,s.floor(et.x+lt*Xi(q),et.z-lt*en(q))-et.y,0)})}for(const et of o.effects){const ht=le(G,et.p);ht>28||(et.kind==="water"?_.burst(et.p,1.3):et.kind!=="lick"&&g.burst(et.p,et.strength),ht<2.6&&et.kind==="hit"&&(r.shake=.09),w<v-.08&&et.kind!=="dust"&&(i.audio.play(et.kind==="thud"?"hit":et.kind,ht),w=v))}o.effects.length=0,_.tick(I),g.tick(I);const $=D?0:r.speed,nt=r.charging?.4+.38*r.power:en(Mi*r.ram/.46);u.animate(I,v,$,+(!D&&!N.ground),D?.69:Ui(0,r.jumping/.105,r.landTime/.185),nt,r.graze*(.91+.09*en(v*3)),en(r.call/.94*Mi),D?0:r.roll);const Q=u.root;if(Q.scale.setScalar(D?.73:1),D){const et=D.model.root,ht=D.kind==="bike"?Yt(0,.81,.05):Yt(-.247,.715,-.38);Q.position.copy(ht.applyQuaternion(et.quaternion)).add(et.position),Q.quaternion.copy(et.quaternion),Q.rotateY(Mi/2)}else{Q.position.copy(G),Q.rotation.set(0,i.started?N.yaw+Mi/2:-1.04,0,"YXZ");const et=i.started&&N.ground&&r.roll<.1,ht=et?s.slope(G.x,G.z,.47):null,q=et?Ee(Math.atan(ht.dot($e(N.yaw))),-.64,.64):0,K=et?Ee(Math.atan(ht.dot(Ar(N.yaw))),-.36,.36):0;if(x=r.camReset?q:Me(x,q,14,I),A=r.camReset?K:Me(A,K,12,I),Q.rotation.z=x*.87,Q.rotation.x=-A*.75,Q.position.y+=Math.abs(x)*.055,!N.ground||r.roll>.01||Math.abs(r.flip)+Math.abs(r.twist)>.01){const ct=u.body.position.clone();Q.rotation.y+=r.twist,Q.rotateZ(-r.flip),Q.position.add(ct.clone().sub(ct.applyQuaternion(Q.quaternion))),u.body.rotation.x+=r.roll*1.2*en(N.rotation.x+N.rotation.z+v*3)}}z(I),s.viewer.copy(G),l(n.position,t.quality),u.mouth.getWorldPosition(h),d(h,r.held,v),i.audio.tick(i),c(o.list,G,()=>t.render(v*1e3))}return{draw:B,goat:u,road:a}}const Og={play:"M6.5 3.8 20 12 6.5 20.2z",map:"m2 5 6.7-2.8L15.3 5 22 2.2V19l-6.7 2.8L8.7 19 2 21.8zM8.7 2.2V19m6.6-14v16.8",flag:"M5 21V4c5-5 9 4 15-1v10c-6 5-10-4-15 1",cup:"M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 3v5M7 21h10",settings:"m10 2-.6 2.5-2.3 1.3-2.5-.7-2 3.5 1.8 1.8v3.2l-1.8 1.8 2 3.5 2.5-.7 2.3 1.3L10 22h4l.6-2.5 2.3-1.3 2.5.7 2-3.5-1.8-1.8v-3.2l1.8-1.8-2-3.5-2.5.7-2.3-1.3L14 2zM8.6 12a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0",expand:"M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",shrink:"M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6",keyboard:"M2 5h20v14H2zM5 9h.5m3.5 0h.5m3.5 0h.5m3.5 0h1M5 12h.5m3.5 0h.5m3.5 0h.5m3.5 0h1M8 15h8",locate:"M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0",pin:"M20 10q0 4-8 12-8-8-8-12a8 8 0 1 1 16 0zM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",back:"M20 12H4m7-7-7 7 7 7",right:"M4 12h16m-7-7 7 7-7 7",controls:"M9 14H5L3 20a2.2 2.2 0 0 1-2-2.5l2-10A3 3 0 0 1 6 5h12a3 3 0 0 1 3 2.5l2 10a2.2 2.2 0 0 1-2 2.5l-2-6H9M6 10h4m-2-2v4m8-2h.3M18 8h.3",pause:"M8.5 5v14m7-14v14",view:"M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0",jump:"M12 18V3M5 10l7-7 7 7M5 21h14",more:"M5 11v1m7-1v1m7-1v1",turn:"M5 4v5h5M5 9a8 8 0 1 1 0 7",boot:"M5 3h6l-.3 8 4 3 5 1q2 .4 2 3v2H3V10h2zm-1 14h17M5 8h5",screen:"M4 4h16a2 2 0 0 1 2 2v10H2V6a2 2 0 0 1 2-2zM12 16v4M7 20h10M6 13l4-5 3 4 2-2 3 3",sound:"M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12",mouse:"M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4",layout:"M3 4h18v16H3zM3 10h18M10 10v10",check:"M5 12l5 5 9-10",reset:"M4 5v6h6M4 11a8 8 0 1 1 2 7",home:"M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",race:"M3 20l7-14 4 7 2-3 6 10zm7-14V2h6l-2 2 2 2z",timer:"M4 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 2v4M9 2h6M12 14l3-4M19 7l2-2"};function Oe(i){return`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="${i==="play"?"currentColor":"none"}" stroke="currentColor" stroke-width="${i==="pause"||i==="more"?3.4:1.9}" stroke-linejoin="round" stroke-linecap="round"><path d="${Og[i]}"/></svg>`}function zg(i=document){for(const t of i.querySelectorAll("[data-icon]"))t.insertAdjacentHTML("afterbegin",Oe(t.dataset.icon)),delete t.dataset.icon}const gs=[["KeyW","前进 / 油门"],["KeyS","后退 / 刹车"],["KeyA","向左"],["KeyD","向右"],["ShiftLeft","奔跑 / 加速"],["Space","跳跃 / 手刹"],["KeyE","交互 / 上下车"],["KeyQ","召唤羊群"],["Mouse0","冲撞（左键）","KeyJ"],["Mouse2","舔取（右键）","KeyK"],["KeyR","翻滚 / 起身"],["KeyT","复位"],["KeyG","吃草"],["KeyV","切换视角"],["KeyH","隐藏界面"],["KeyM","游览地图"],["Tab","比赛与成就"]],ai=Object.fromEntries(gs.map(([i,,t])=>[i,t||i])),Xa=i=>typeof i=="string"&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|Tab)$/.test(i),Jl=i=>i==="ShiftRight"?"ShiftLeft":i;function kg(i){const t={...ai};if(!i||typeof i!="object")return t;for(const e of Object.keys(t)){if(!Xa(i[e]))return{...ai};t[e]=i[e]}return new Set(Object.values(t)).size===gs.length?t:{...ai}}function Gg(i,t,e){const n=Jl(e);if(!Xa(n)||!Object.hasOwn(ai,t))return!1;const r=Object.keys(i).find(s=>i[s]===n&&s!==t);return r&&(i[r]=i[t]),i[t]=n,r||!0}function Vg(i,t){const e=Jl(t),n=i.settings?.bindings||ai;for(const[r]of gs)if(n[r]===e)return r;return e==="KeyF"&&n.KeyQ==="KeyQ"?"KeyQ":Xa(e)?null:e}const Hg=i=>i==="ShiftLeft"?"Shift":i==="Space"?"空格":i==="Escape"?"Esc":i.replace(/^(Key|Digit)/,""),_s=(i,t)=>Hg(i.settings?.bindings?.[t]||ai[t]||t),Ql=i=>["KeyW","KeyA","KeyS","KeyD"].map(t=>_s(i,t)).join(" ");function Wg(i,t){if(i.touch){const e={KeyE:"交互",KeyR:"翻滚",KeyT:"复位",KeyM:"地图",KeyQ:"召唤",Space:"跳跃",Mouse0:"冲撞",Mouse2:"舔取",Tab:"比赛",ShiftLeft:"加速",KeyS:"向后推摇杆"};if(e[t])return e[t]}return t==="Mouse0"?"左键":t==="Mouse2"?"右键":_s(i,t)}const ve=i=>document.getElementById(i),Ea="siguniang.park.settings.v1",tu={quality:"medium",fov:59,master:85,ambient:100,effects:100,sensitivity:100,invert:!1,shake:!0,radar:!0,reticle:!0,hotkeys:!0,toggleRun:!1,recenter:!0,bindings:ai},qa={low:["流畅","减少远处花草、阴影和倒影，优先保持流畅。"],medium:["均衡","按运行速度调节场景分辨率，界面保持清晰。"],high:["精细","提高画面清晰度，显示更远处的花草。"]},go={fov:["视野角度",48,86,1,"°"],master:["总音量",0,100,1,"%"],ambient:["环境音",0,100,1,"%"],effects:["动作音效",0,100,1,"%"],sensitivity:["视角灵敏度",25,200,5,"%"]};function qr(i){const[t,e,n,r]=go[i];return`<div class="pref-row">
   <label for="pref-${i}">${t}</label>
   <input type="range" name="${i}" id="pref-${i}" min="${e}" max="${n}" step="${r}">
   <b aria-hidden="true"></b>
 </div>`}function Fi(i,t){return`<label class="pref-row">${t}<input type="checkbox" name="${i}" role="switch"></label>`}function Xg(){return`<div id="settingsForm">
  <nav class="pref-tabs" aria-label="设置分类">
    <button id="general" aria-pressed="true">${Oe("settings")}<span class="wideLabel">通用设置</span><span class="smallLabel">画面与声音</span></button>
    <button id="controlsTab" aria-pressed="false">${Oe("mouse")}操作与界面</button>
    <button id="customize" aria-pressed="false">${Oe("keyboard")}自定义按键</button>
  </nav>
  <div class="pref-groups">
   <section>
    <h3>${Oe("screen")}画面</h3>
    <div class="pref-quality" role="radiogroup" aria-label="画面质量" aria-describedby="qualityHint">
     ${Object.entries(qa).map(([i,[t]])=>`<label><input type="radio" name="quality" value="${i}"><span>${t}</span></label>`).join("")}
    </div>
    <p id="qualityHint"></p>
    ${qr("fov")}
   </section>
   <section>
    <h3>${Oe("sound")}声音</h3>
    ${qr("master")}${qr("ambient")}${qr("effects")}
   </section>
   <section>
    <h3>${Oe("mouse")}操作与镜头</h3>
    ${qr("sensitivity")}${Fi("invert","反转垂直视角")}${Fi("shake","碰撞震动")}${Fi("recenter","驾驶时自动回正视角")}
   </section>
   <section>
    <h3>${Oe("layout")}游戏界面</h3>
    ${Fi("radar","小地图")}${Fi("reticle","瞄准点")}${Fi("hotkeys","快捷键提示")}${Fi("toggleRun","按一下切换奔跑")}
   </section>
  </div>
  <section id="bindingPage" hidden>
    <p class="muted">选中要改的操作，再按字母、数字、空格、Shift 或 Tab。已有按键会互换。按 Esc 取消。</p>
    <div class="bindings">${gs.map(([i,t])=>`<button data-bind="${i}"><span>${t}</span><kbd></kbd></button>`).join("")}</div>
    <p class="muted">鼠标左右键仍可冲撞和舔取。方向键可转动镜头。</p>
  </section>
  <div class="pref-footer">
   <span role="status" id="prefStatus"></span>
   <button id="prefReset">${Oe("reset")}重置本页</button>
   <button id="prefDone" class="primary">完成</button>
  </div>
 </div>`}function qg(){const i={...tu,bindings:{...ai}};try{const t=JSON.parse(localStorage.getItem(Ea));if(!t)return i;for(const[e,n]of Object.entries(i)){const r=t[e];if(e==="bindings"){i.bindings=kg(r);continue}if(typeof n==typeof r&&!(e==="quality"&&!Object.hasOwn(qa,r))){if(go[e]){const[,s,o,a]=go[e];if(r<s||r>o||(r-s)%a!==0)continue}i[e]=r}}}catch{}return i}function $g(i,t){const e=i.settings=qg();let n="start",r=null;function s(h){(!h||h==="quality")&&t.setQuality(e.quality),(!h||h==="fov")&&(t.camera.fov=e.fov,t.camera.updateProjectionMatrix()),(!h||["master","ambient","effects"].includes(h))&&i.audio?.setLevels(e.master/100,e.ambient/100,e.effects/100);for(const d of["radar","reticle","hotkeys"])ve(d).hidden=!e[d]}function o(){for(const h of ve("settingsForm").querySelectorAll("input")){const d=h.name,g=e[d];if(h.type==="radio")h.checked=h.value===g;else if(h.type==="checkbox")h.checked=g;else{const[,_,m,,p]=go[d];h.value=g,h.nextElementSibling.textContent=g+p,h.setAttribute("aria-valuetext",g+p),h.style.setProperty("--filled",100*(g-_)/(m-_)+"%")}}for(const h of ve("bindingPage").querySelectorAll("[data-bind]")){const d=h===r;h.classList.toggle("isRecording",d),h.querySelector("kbd").textContent=d?"请按键":_s(i,h.dataset.bind)}ve("qualityHint").textContent=qa[e.quality][1]}function a(h){s(h),o();try{localStorage.setItem(Ea,JSON.stringify(e)),ve("prefStatus").innerHTML=Oe("check")+(h?"已保存在本机":"已恢复默认设置")}catch{ve("prefStatus").textContent="无法写入本机，仅本次游戏有效"}}function l(){r=null,i.open(n),(n==="start"?ve("settingsBtn"):document.querySelector('[data-cmd="settings"]'))?.focus({preventScroll:!0})}function c(){ve("heading").textContent="游戏设置",ve("back").innerHTML=Oe("back")+"返回",ve("content").innerHTML=Xg(),r=null;const h=ve("settingsForm"),d=matchMedia("(max-width:700px),(max-height:540px)");function g(_){r=null;for(const m of["general","controlsTab","customize"])ve(m).setAttribute("aria-pressed",_===m);h.classList.toggle("controlsPage",_==="controlsTab"),h.querySelector(".pref-groups").hidden=_==="customize",ve("bindingPage").hidden=_!=="customize",document.querySelector("#modal .sheet").scrollTop=0,o()}for(const _ of["general","controlsTab","customize"])ve(_).onclick=()=>g(_);ve("bindingPage").onclick=_=>{const m=_.target.closest("[data-bind]");m&&(r=r===m?null:m,o())},o(),f(),h.oninput=_=>{const{name:m,type:p,value:M,checked:S}=_.target;e[m]=p==="checkbox"?S:p==="range"?Number(M):M,a(m)},ve("prefReset").onclick=()=>{if(r=null,!ve("bindingPage").hidden)e.bindings={...ai};else for(const _ of h.querySelectorAll("input"))(!d.matches||_.getClientRects().length)&&(e[_.name]=tu[_.name]);a()},ve("prefDone").onclick=l,h.querySelector("input:checked").focus({preventScroll:!0}),document.querySelector("#modal .sheet").scrollTop=0}window.addEventListener("resize",()=>{const h=matchMedia("(max-width:700px),(max-height:540px)");i.panel==="settings"&&!h.matches&&ve("settingsForm")?.classList.contains("controlsPage")&&ve("general").click()});function f(){try{localStorage.getItem(Ea),ve("prefStatus").innerHTML=Oe("check")+"更改会自动保存在本机"}catch{ve("prefStatus").textContent="本次游戏有效"}}function u(h){if(!r)return!1;if(h.preventDefault(),h.repeat)return!0;if(h.code==="Escape")return r=null,o(),f(),!0;const d=r.dataset.bind,g=Gg(e.bindings,d,h.code);if(!g)return ve("prefStatus").textContent="该键不能绑定，请换一个按键。",!0;if(r=null,a("bindings"),typeof g=="string"){const _=gs.find(m=>m[0]===g)[1];ve("prefStatus").textContent+=" · 已与「"+_+"」互换"}return!0}return s(),{open(){n=i.panel||"pause",i.open("settings")},capture:u,show:c,back:l}}const gi=i=>document.getElementById(i),ml=i=>i.ctrlKey||i.metaKey||i.altKey;function Yg(i,t,{back:e,settings:n,updateLabels:r}){const s=i.player,o=new Map,a=new Map;let l=null,c=null,f=!1,u=!1,h=0,d=0;const g=gi("touch"),_=gi("stick"),m=g.querySelector(".secondaryTouch"),p=gi("touchMore"),M=()=>document.pointerLockElement===t;i.touch=matchMedia("(pointer:coarse)").matches;function S(){gi("hud").hidden=!!i.panel||u,g.hidden=!!i.panel||!i.touch||u,gi("restoreHud").hidden=!!i.panel||!u||!i.touch,document.body.classList.toggle("touching",i.touch)}function v(D){m.hidden=!D,p.setAttribute("aria-expanded",D)}function b(D,V){if(!V||o.has(D))return;if(V==="KeyH"){u=!u,v(!1),S();return}const $=Array.from(o.values()).includes(V);o.set(D,V),$||i.input(V,!0)}function y(D,V=!1){const $=o.get(D);$&&(o.delete(D),!Array.from(o.values()).includes($)&&(V&&$==="Mouse0"&&(s.charging=!1),i.input($,!1)))}function E(){i.stick=null,c=null,_.firstElementChild.style.transform="",_.classList.remove("running")}function T(){for(const D of o.keys())y(D,!0);for(const D of a.values())D.classList.remove("pressed");a.clear(),E(),l=null,v(!1)}function w(){if(i.panel||i.touch||document.pointerLockElement===t)return;const D=++d,V=()=>{D!==d||i.panel||i.touch||document.pointerLockElement||i.score.notify("拖动画面或使用方向键转动视角",3)};try{if(!t.requestPointerLock){V();return}t.requestPointerLock()?.catch(V)}catch{V()}}function x(){T(),d++,i.panel?(f=!1,document.pointerLockElement&&document.exitPointerLock()):w(),S()}function A(D){i.touch!==D&&(i.touch=D,T(),i.touch&&document.pointerLockElement&&document.exitPointerLock(),S(),r())}function C(D){D.pointerType==="touch"||D.pointerType==="pen"?A(!0):D.pointerType==="mouse"&&A(!1)}window.addEventListener("pointerdown",C,!0),document.addEventListener("pointerlockchange",()=>{const D=f;if(f=M(),f&&(i.panel||i.touch)){document.exitPointerLock();return}D&&!f&&!i.panel&&!i.touch&&(h=performance.now(),i.open("pause"))});function U(){i.panel||i.open("pause")}window.addEventListener("blur",U),document.addEventListener("visibilitychange",()=>{document.hidden&&U()});function z(D){const V=Array.from(gi("modal").querySelectorAll('button,input,[tabindex="0"]')).filter(Q=>Q.getClientRects().length&&!Q.disabled&&(Q.type!=="radio"||Q.checked)),$=V[0],nt=V.at(-1);$&&(D.shiftKey&&D.target===$||!D.shiftKey&&D.target===nt||!gi("modal").contains(D.target))&&(D.preventDefault(),(D.shiftKey?nt:$).focus())}window.addEventListener("keydown",D=>{if(ml(D)||D.isComposing||i.panel==="settings"&&n.capture(D))return;const V=Vg(i,D.code);if(i.panel){if(D.code==="Tab"){i.panel!=="start"&&z(D);return}if(D.repeat)return;if(D.code==="Escape"){i.panel!=="start"&&performance.now()-h>120&&(D.preventDefault(),e());return}if(i.panel==="settings"||D.code==="Space"||D.code==="Enter")return;if(i.panel==="events"&&/^Digit[1-4]$/.test(D.code)){document.querySelector('[data-race="'+(Number(D.code.slice(-1))-1)+'"]')?.click();return}V==="KeyM"&&(i.panel==="map"?e():(i.panel==="start"||i.panel==="pause")&&i.open("map"));return}if(V&&((D.code==="Tab"||D.code==="Space"||D.code.startsWith("Arrow")||V==="Escape")&&D.preventDefault(),!D.repeat)){if(V==="Escape"){U();return}i.touch&&/^(Key|Arrow|Space|Tab)/.test(D.code)&&A(!1),b(D.code,V)}}),window.addEventListener("keyup",D=>y(D.code)),t.oncontextmenu=D=>D.preventDefault(),t.onwheel=D=>{if(i.panel||ml(D)||(D.preventDefault(),s.vehicle||s.first))return;const V=D.deltaY*(D.deltaMode===1?16:D.deltaMode===2?innerHeight:1);s.zoom=Ee(s.zoom+Ee(V,-360,360)*.0021,1.65,7.5)},document.addEventListener("mousemove",D=>{!i.panel&&M()&&!i.touch&&Math.abs(D.movementX)+Math.abs(D.movementY)<1024&&s.look(D.movementX,D.movementY)}),t.addEventListener("mousedown",D=>{i.panel||i.touch||!M()||![0,2].includes(D.button)||(D.preventDefault(),b("mouse"+D.button,"Mouse"+D.button))}),window.addEventListener("mouseup",D=>y("mouse"+D.button)),t.addEventListener("pointerdown",D=>{if(!(i.panel||M()||l)){if(D.preventDefault(),D.button===2){b("mouse2","Mouse2"),t.setPointerCapture(D.pointerId);return}l={id:D.pointerId,x:D.clientX,y:D.clientY,moved:0},t.setPointerCapture(D.pointerId)}}),t.addEventListener("pointermove",D=>{if(i.panel||M()||l?.id!==D.pointerId)return;const V=D.clientX-l.x,$=D.clientY-l.y;l.x=D.clientX,l.y=D.clientY,l.moved+=Math.abs(V)+Math.abs($);const nt=i.touch?Ee(1230/innerWidth,1.5,2.9):1;s.look(V*nt,$*nt)});function B(D){if(!c||c.id!==D.pointerId)return;const V=(D.clientX-c.x)/c.radius,$=(c.y-D.clientY)/c.radius,nt=Math.hypot(V,$),Q=nt<.12?0:Math.min(1,(nt-.12)/.88)/nt;i.stick={x:Q*V,y:Q*$,speed:Q*nt},_.firstElementChild.style.transform="translate("+V*Q*c.radius+"px,"+-$*Q*c.radius+"px)",_.classList.toggle("running",i.stick.speed>.91)}_.addEventListener("pointerdown",D=>{if(c||i.panel)return;D.preventDefault();const V=_.getBoundingClientRect();c={x:V.left+V.width/2,y:V.top+V.height/2,id:D.pointerId,radius:V.width*.36},_.setPointerCapture(D.pointerId),B(D)}),_.addEventListener("pointermove",B);const I=new Set(["Mouse0","Space"]);g.addEventListener("click",D=>{const V=D.target.closest("[data-action]")?.dataset.action;!V||I.has(V)||i.panel||(b("tap",V),y("tap"))}),g.addEventListener("pointerdown",D=>{const V=D.target.closest("[data-action]");!V||i.panel||!I.has(V.dataset.action)||(V.setPointerCapture(D.pointerId),D.preventDefault(),V.classList.add("pressed"),a.set(D.pointerId,V),b("touch"+D.pointerId,V.dataset.action))});function G(D){D.pointerType==="mouse"&&D.button===2&&y("mouse2"),l?.id===D.pointerId&&(!i.touch&&l.moved<4&&D.type==="pointerup"&&w(),l=null),c?.id===D.pointerId&&E();const V=a.get(D.pointerId);V&&(V.classList.remove("pressed"),a.delete(D.pointerId),y("touch"+D.pointerId,D.type!=="pointerup"))}for(const D of["pointerup","pointercancel","lostpointercapture"])window.addEventListener(D,G);p.onclick=()=>v(m.hidden),gi("restoreHud").onclick=()=>{u=!1,S()};function N(){for(const D of document.querySelectorAll("[data-fullscreen]"))D.hidden=!document.fullscreenEnabled,D.title=document.fullscreenElement?"退出全屏":"全屏",D.setAttribute("aria-label",D.title),D.innerHTML=Oe(document.fullscreenElement?"shrink":"expand")+(D.id==="fullBtn"?"":D.title)}return document.addEventListener("click",async D=>{const V=D.target.closest("[data-fullscreen]");if(V)try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{V.title="浏览器阻止了全屏，请按 F11"}}),document.addEventListener("fullscreenchange",N),N(),S(),{panel:x,fullscreenLabels:N,showHud(){u=!1,S()}}}const[eu,gl,nu,_l]=un,iu=2,rs=i=>(i-eu)*iu,ss=i=>(i-nu)*iu,to="#142f31",Ni="#ffdc4d",Jr="#fffbea",jg=' "Microsoft YaHei",sans-serif';function eo(i,t,e,n){i.beginPath();for(const{x:r,z:s}of t)i.lineTo(rs(r),ss(s));i.strokeStyle=e,i.lineWidth=n,i.lineJoin=i.lineCap="round",i.stroke()}function pr(i,t,e,n,r=7){i.beginPath(),i.arc(t,e,r,0,7),i.fillStyle=n,i.fill(),i.strokeStyle=to,i.lineWidth=r*.26,i.stroke()}function Kg(i){const t=document.createElement("canvas");t.width=rs(gl),t.height=ss(_l);const e=t.getContext("2d"),n=e.createImageData(t.width/2,t.height/2),r=[[56,158,176],[112,163,108],[72,128,95],[103,137,106],[150,148,120],[137,151,150],[213,223,218],[250,252,250]],s=[-1,0,8,18,29,41,56,75];let o=0;for(let a=nu;a<_l;a++)for(let l=eu;l<gl;l++){const c=i.ground(l,a),f=i.ground(l+1.05,a+1.1)-c;let u=0;for(;u<7&&c>=s[u+1];)u++;const h=r[u],d=r[Math.min(u+1,7)],g=u===0||u===7?0:(c-s[u])/(s[u+1]-s[u]),_=c<0?1.22+c*.21:1+Ee(f*.39,-.46,.35)-(c>3&&c%5<.4?.12:0);for(let m=0;m<3;m++)n.data[o++]=_*(h[m]+g*(d[m]-h[m]));n.data[o++]=255}e.putImageData(n,0,0),e.drawImage(t,0,0,n.width,n.height,0,0,t.width,t.height);for(const a of Mo)eo(e,a.path,"#25433296",a.width*2+3),eo(e,a.path,"#fee1a6",a.width*2+1);return eo(e,[...ie,ie[0]],"#ffdb8c",6),t}const vl=[[0,18,-12],[4,23,5],[5,22,7],[6,20,7],[7,23,6],[8,24,7],[9,-24,4],[10,22,6],[11,-22,6],[12,-25,54],[13,23,6],[14,22,6],[15,22,6]],Zg=[[0,11,-34],[1,-31,49],[2,-22,-6],[3,23,22]];function $r(i,t,e,n,r,s="left",o=Jr){i.textAlign=s,i.lineWidth=r*.18,i.strokeStyle="#102d30e6",i.fillStyle=o,i.font="bold "+r+"px"+jg,i.strokeText(t,e,n),i.fillText(t,e,n)}const Jg=[["观景",[4,12]],["双桥沟",[5,6,7]],["长坪沟",[8,9,10,11]],["海子沟",[13,14,15]],["营地",[0,1,2,3]]],xl="点击地名快速到达。首次游览建议先去猫鼻梁看四峰。";function Qg(i){const t=Kg(i.land),e=t.width,n=t.height,r=()=>({x:rs(i.player.pos.x),y:ss(i.player.pos.z)});function s(a,l){const c=a.getContext("2d"),{player:f,race:u}=i,h=u.current,d=!!l,g=l||r(),_=d?l.zoom:2.97,m=a.width/2-g.x*_,p=a.height/2-g.y*_,M=b=>m+rs(b)*_,S=b=>p+ss(b)*_;if(c.setTransform(1,0,0,1,0,0),c.fillStyle=to,c.fillRect(0,0,a.width,a.height),c.drawImage(t,m,p,e*_,n*_),h?.path.length){c.save(),c.translate(m,p),c.scale(_,_),eo(c,[f.pos,...h.path.slice(f.active.gate)],Ni,(d?9:7)/_),c.restore();for(const b of h.path)pr(c,M(b.x),S(b.z),b===u.target(f.active)?Ni:Jr,d?13:8)}if(!h&&d){const{active:b}=l;l.boxes=[];for(const[T,w,x]of Na)$r(c,"▲",M(w),S(x),23,"center","#ecf8fd"),$r(c,T,M(w),S(x)-29,25,"center","#ecf8fd");const y=_>=2.65,E=y?[...vl.slice(1),...Zg]:vl;for(const[T,w,x]of E){const[A,C]=bn[T].point,U=M(A),z=S(C),B=b===T||!y&&T===0&&b>0&&b<=3,I=T===7?"布达拉峰":bn[B?b:T].name;Math.abs(x)>30&&(c.beginPath(),c.moveTo(U,z),c.lineTo(U+w,z+x-(x>0?24:0)),c.strokeStyle=to,c.lineWidth=4,c.stroke()),pr(c,U,z,B?Ni:Jr,B?17:12),$r(c,I,U+w,z+x,30,w<0?"right":"left",B?Ni:Jr),l.boxes.push({i:T,u:U,v:z,x:U+w,y:z+x-9,len:I.length*31,side:Math.sign(w)})}for(const[T,w,x]of[["双 桥 沟",-241,134],["长 坪 沟",-103,46],["海 子 沟",245,127]])$r(c,T,M(w),S(x),37,"center","#e5ffde")}else if(!h)for(const[b,y]of bn.entries()){const[E,T]=y.point,w=M(E),x=S(T);pr(c,w,x,b===1?Ni:Jr,9),b===1&&$r(c,"★",w+15,x+24,24,"left",Ni)}if(!d||h){const b=d?11:8;for(const y of i.traffic.cars)y.active&&pr(c,M(y.p.x),S(y.p.z),"#70f0ec",b);for(const y of i.crowd.people)y.active&&!y.passenger&&y.action==="chase"&&pr(c,M(y.p.x),S(y.p.z),"#ff674a",b);for(const y of h?.entries.slice(1)||[])y.active&&pr(c,M(y.p.x),S(y.p.z),"#ff7746",b)}c.save(),c.translate(M(f.pos.x),S(f.pos.z)),c.rotate(-f.yaw);const v=d?2.25:1.96;c.scale(v,v),c.beginPath(),c.moveTo(0,-12),c.lineTo(-8,9),c.lineTo(0,5),c.lineTo(8,9),c.closePath(),c.fillStyle=Ni,c.strokeStyle=to,c.lineWidth=2,c.fill(),c.stroke(),c.restore()}function o(a){const l=i.race.current,c=[["zoomIn","plus","放大"],["zoomOut","minus","缩小"],["locate","locate","定位到我"],["all","expand","全图"]];a.innerHTML=`<div class="guide">
    <div><div class="plot">
     <canvas width="${e}" height="${n}" id="atlas" tabindex="0" aria-label="上北下南，使用加减键缩放，方向键移动"></canvas><i>↑ N</i>
     <div class="zoomControls">${c.map(([x,A,C])=>`<button id="${x}" aria-label="${C}" title="${C}">${Oe(A)}</button>`).join("")}</div>
    </div>
    <div class="legend"><strong>➤</strong> 我的位置　${l?"● 对手":"● 到达点　▲ 山峰"}<span>${i.touch?"双指缩放":"滚轮缩放"} · 拖动查看</span></div></div>
    <div class="guideList">${l?`<h3>比赛进行中</h3><p>${l.path.length?"黄色路线连接剩余旗门，沿线依次通过。":"红点表示场上的其他选手。"}</p><p>比赛期间暂停快速到达。</p><button class="primary" data-cmd="continue">返回比赛</button>`:Jg.map(([x,A])=>`<section><h3>${x}</h3><div>${A.map(C=>`<button data-trip="${C}">${bn[C].name}</button>`).join("")}</div></section>`).join("")+'<p id="travelTip">'+xl+"</p>"}<small>游戏比例 · 仅供探索</small></div></div>`;const f=x=>a.querySelector(x),u=f("#atlas"),h=a.querySelectorAll("[data-trip]"),d=l?.path,g=d?.length?d[Math.floor(d.length/2)]:i.player.pos,_={x:l?rs(g.x):e/2,y:l?ss(g.z):n/2,zoom:l?4:1,active:-1,boxes:[]};function m(){const x=e/(_.zoom*2),A=n/(_.zoom*2);_.x=Ee(_.x,x,e-x),_.y=Ee(_.y,A,n-A),f("#zoomOut").disabled=_.zoom<=1,f("#zoomIn").disabled=_.zoom>=6,s(u,_)}function p(x,A=e/2,C=n/2){const U=_.zoom;_.zoom=Ee(U*x,1,6),_.x+=(A-e/2)*(1/U-1/_.zoom),_.y+=(C-n/2)*(1/U-1/_.zoom),m()}f("#zoomIn").onclick=()=>p(1.5),f("#zoomOut").onclick=()=>p(1/1.5),f("#all").onclick=()=>p(1/_.zoom),f("#locate").onclick=()=>{Object.assign(_,r(),{zoom:4}),m()};function M(x){if(!(l||x===_.active)){_.active=x;for(const A of h)A.classList.toggle("selected",Number(A.dataset.trip)===x);f("#travelTip").textContent=bn[x]?.tip||xl,m()}}function S({x,y:A}){const C=_.boxes.find(z=>Math.hypot(x-z.u,A-z.v)<22);return C?C.i:_.boxes.find(z=>Math.abs(A-z.y)<22&&(x-z.x)*z.side>=-8&&(x-z.x)*z.side<z.len+8)?.i??-1}for(const x of h)x.onfocus=x.onpointerenter=()=>M(Number(x.dataset.trip));const v=x=>{const A=u.getBoundingClientRect();return{x:(x.clientX-A.left)*e/A.width,y:(x.clientY-A.top)*n/A.height}};u.onwheel=x=>{if(x.altKey||x.metaKey)return;x.preventDefault();const A=v(x);p(Math.exp(-Ee(x.deltaY*(x.deltaMode?12:1),-190,190)*.0023),A.x,A.y)},u.onkeydown=x=>{if(x.key==="+"||x.key==="=")p(1.5);else if(x.key==="-")p(1/1.5);else if(x.key==="Home")p(1/_.zoom);else if(x.key.startsWith("Arrow"))_.x+=100*((x.key==="ArrowRight")-(x.key==="ArrowLeft"))/_.zoom,_.y+=100*((x.key==="ArrowDown")-(x.key==="ArrowUp"))/_.zoom,m();else return;x.preventDefault(),x.stopPropagation()};const b=new Map;let y=!1,E,T=0;function w(){const[x,A]=b.values();return Math.hypot(x.x-A.x,x.y-A.y)}u.onpointerdown=x=>{x.button===0&&(u.setPointerCapture(x.pointerId),b.set(x.pointerId,v(x)),b.size===1&&(E={x:x.clientX,y:x.clientY},y=!1),b.size===2&&(T=w(),y=!0))},u.onpointermove=x=>{const A=v(x),C=b.get(x.pointerId);if(!C){const U=S(A);u.style.cursor=U>=0?"pointer":_.zoom>1?"grab":"default",x.pointerType==="mouse"&&M(U);return}if(y||=Math.hypot(E.x-x.clientX,E.y-x.clientY)>5,b.set(x.pointerId,A),!!y)if(b.size>=2){const[U,z]=b.values(),B=w();T>1&&B>1&&p(B/T,(U.x+z.x)/2,(U.y+z.y)/2),T=B}else _.x+=(C.x-A.x)/_.zoom,_.y+=(C.y-A.y)/_.zoom,u.style.cursor="grabbing",m()},u.onpointerup=x=>{if(b.delete(x.pointerId)&&!y&&!b.size){const A=S(v(x));A>=0&&f('[data-trip="'+A+'"]').click()}},u.onpointercancel=u.onlostpointercapture=x=>{b.delete(x.pointerId)},m()}return{show:o,paint:s}}const kn=(i,t,e,n="")=>`<button class="${n}" data-cmd="${i}">${Oe(t)}${e}</button>`,$a=i=>kn("continue","play",i.started?"继续游戏":"自由探索","primary");function ma(i){const t=n=>_s(i,n),e=n=>n.map(([r,s])=>`<span><kbd>${r}</kbd>${s}</span>`).join("");document.getElementById("coverKeys").innerHTML=i.touch?"左手移动　右手拖动视角　横屏体验更佳":e([[Ql(i),"移动"],[t("ShiftLeft"),"奔跑"],[t("Space"),"跳跃"],["左键","冲撞"],["右键","舔取"],[t("KeyE"),"交互"]]),document.getElementById("hotkeys").innerHTML=e([[t("KeyV"),"视角"],[t("KeyH"),"界面"],[t("KeyM"),"地图"],[t("Tab"),"比赛"],["Esc","暂停"]])}function t1(i){const t=i.race.current;return`<nav class="pauseMenu">
  ${$a(i)}
  ${kn("map","map",t?"查看赛道":"游览地图")}
  ${kn("events","cup","比赛与成就")}
  ${kn("help","controls","操作指南")}
  ${kn("settings","settings","游戏设置")}
  <button data-fullscreen></button>
  ${t?kn("quit","flag","退出本场比赛","leave"):kn("home","home","回到首页")}
 </nav>`}function e1(i){const t=r=>_s(i,r),e=i.touch?[["左摇杆","移动，推到底奔跑"],["拖动画面","转动视角"],["跳跃","跳跃，驾驶时为手刹"],["冲撞","按住蓄力，松开冲撞"],["舔取","再次点击即可松开"],["交互","上下车、报名比赛"],["召唤","召集附近的山羊"],["翻滚","翻滚或重新站起"],["眼睛图标","切换第一、第三人称"],["地图图标","选择地点快速到达"],["更多","复位、吃草、比赛、隐藏界面"],["暂停","查看设置或返回首页"]]:[[Ql(i),"移动或驾驶"],["鼠标 / 方向键","转动镜头"],[t("ShiftLeft"),i.settings.toggleRun?"切换奔跑 / 加速":"按住奔跑 / 加速"],[t("Space"),"跳跃 / 手刹"],["左键 / "+t("Mouse0"),"按住蓄力，松开冲撞"],["右键 / "+t("Mouse2"),"舔取或松开"],[t("KeyE"),"上车、下车或报名"],[t("KeyQ"),"召唤附近的山羊"],[t("KeyR"),"翻滚或起身"],[t("KeyT"),"复位 / 翻正车辆"],[t("KeyG"),"吃草"],[t("KeyV"),"第一、第三人称切换"],["滚轮","第三人称步行时缩放"],[t("KeyH"),"隐藏或显示界面"],[t("KeyM"),"地图与快速到达"],[t("Tab"),"比赛与成就"],["Esc","暂停、返回或继续"]],n=i.touch?"在空中按住跳跃键前翻，配合摇杆方向可以后翻或旋转。":"在空中按住 "+t("Space")+" 前翻，配合 "+t("KeyS")+" 后翻，配合 "+t("KeyA")+" 或 "+t("KeyD")+" 旋转。";return`<div class="controls">${e.map(([r,s])=>`<div><kbd>${r}</kbd><span>${s}</span></div>`).join("")}</div>
  <p class="muted">${n} 自由探索时复位会回到上次快速到达的位置，比赛复位遵循当前赛道规则。</p>
  <div class="actions">${kn("settings","settings","游戏设置")}${$a(i)}</div>`}function n1(i){const t=i.score;return`<div class="grid">${Ga.map(([e,n],r)=>`
   <button data-race="${r}"><em>${r+1}</em>${e}<small>${n}</small></button>`).join("")}</div>
   <h3>隐藏成就　${t.earned.size} / ${ya.length}</h3>
   <div class="badges">${ya.map(([e,n],r)=>`<div>${t.earned.has(r)?"<b>★ "+e+"</b>":"☆ "+e}<small>${n}</small></div>`).join("")}</div>
   <div class="actions">${i.race.current?kn("quit","flag","退出本场比赛","leave"):""}${$a(i)}</div>`}function i1(i){return`<h3>${Ga[i.mode][0]}　 /　第 ${i.rank} 名　 /　${i.time.toFixed(1)} 秒</h3>
  ${i.rows.map(([t,e],n)=>`<div class="result ${t==="你"?"me":""}"><b>${n+1}　${t}</b><span>${e}</span></div>`).join("")}
  <div class="actions"><button class="primary" data-race="${i.mode}">${Oe("reset")}再来一局</button>${kn("quit","home","返回草甸")}</div>`}const Jt=i=>document.getElementById(i),r1=["","开门红","好顶！","一羊当先","乱成一团","山崩羊啸","全场起飞","无人能拦","羊名天下"],s1=i=>i.toLocaleString("zh-CN"),o1=["↑","↗","→","↘","↓","↙","←","↖"],Cn=(i,t)=>{i.textContent!==t&&(i.textContent=t)},Xs=(i,t)=>{i._html!==t&&(i.innerHTML=t,i._html=t)};function a1(i,t){zg();const{paint:e,show:n}=Qg(i),r=t.renderer.domElement,s=$g(i,t),{player:o,score:a,race:l}=i,c=Jt("content"),f=document.querySelector(".sheet"),u=Jt("hud").querySelector("output"),h=new Map,d=Yg(i,r,{back:M,settings:s,updateLabels:()=>ma(i)}),g=y=>Wg(i,y);let _=-1,m=-1;function p(y,E){if((y==="map"||y==="events"||y==="help")&&E!=="settings"&&h.set(y,{from:E==="results"?null:E,opener:document.activeElement}),Jt("modal").dataset.panel=y||"",Jt("cover").hidden=y!=="start",Jt("modal").hidden=!y||y==="start",d.panel(),!y){_=-1,i.audio.start();return}if(i.audio.pause(),ma(i),y==="start"){Cn(Jt("play").querySelector("span"),i.started?"继续游戏":"开始撒野"),Jt("play").focus({preventScroll:!0});return}if(y==="settings"){s.show();return}Jt("heading").textContent={events:"山地运动会",pause:"暂停游戏",map:"四姑娘山游览图",results:"比赛结束",help:"操作指南"}[y],Jt("back").innerHTML=Oe("back")+(y==="results"?"返回报名处":"返回"),y==="events"&&(c.innerHTML=n1(i)),y==="map"&&n(c),y==="pause"&&(c.innerHTML=t1(i)),y==="help"&&(c.innerHTML=e1(i)),y==="results"&&(c.innerHTML=i1(l.results)),d.fullscreenLabels(),f.scrollTop=0,(y==="pause"?c.querySelector('[data-cmd="continue"]'):Jt("back")).focus({preventScroll:!0})}function M(){if(i.panel==="settings")return s.back();if(l.results){l.close(),i.open("events");return}const y=h.get(i.panel);if(i.open(y?.from??(i.started?null:"start")),i.panel&&y?.opener){const E=y.opener;E.isConnected&&E.closest("button")?E.focus({preventScroll:!0}):E.dataset.cmd&&c.querySelector('[data-cmd="'+E.dataset.cmd+'"]')?.focus({preventScroll:!0})}}i.onPanel=p,ma(i),Jt("play").onclick=()=>i.open(null),Jt("register").onclick=()=>i.open("events"),Jt("back").onclick=M,Jt("settingsBtn").onclick=s.open,Jt("explore").onclick=()=>i.open("map"),Jt("helpBtn").onclick=()=>i.open("help"),c.onclick=y=>{const E=y.target.closest("button");if(!E)return;const{cmd:T,race:w,trip:x}=E.dataset;if(w!=null)d.showHud(),i.start(Number(w));else if(x!=null){const A=bn[Number(x)];i.travel(A.point,A.aim,A.pitch),a.notify(A.area==="营地"&&A.name==="比赛报名"?"按 "+g("KeyE")+" 报名参加山地运动会。":A.tip,3.6)}else T==="settings"?s.open():T==="quit"?(l.close(),i.open(null)):T==="continue"?i.open(null):T==="home"?i.open("start"):["events","help","map"].includes(T)&&i.open(T)};function S(y,E){if(y)return y.tip?g("KeyT")+"  翻正车辆":i.touch?"向后推摇杆刹车或倒车":E?g("Space")+" 手刹  ·  "+g("KeyT")+" 复位":g("KeyE")+" 下车  ·  "+g("KeyS")+" 刹车 / 倒车";if(o.down||o.body.down)return g("KeyR")+" 起身";if(o.held)return g("Mouse2")+" 松开舌头";if(!E&&i.atHub)return g("KeyE")+" 比赛报名";const T=!E&&i.traffic.nearby();return T?g("KeyE")+" 驾驶"+ol[T.kind]:o.focus()?g("Mouse2")+" 舔取  ·  "+g("Mouse0")+" 冲撞":""}function v(){if(i.panel||Jt("hud").hidden)return;const y=l.current,E=a.now,T=o.vehicle;if(_<i.elapsed){i.settings.radar&&e(Jt("mini")),_=i.elapsed+.084,Cn(Jt("total"),s1(a.total)),m!==a.level&&(m=a.level,Jt("stars").innerHTML="★".repeat(a.level)+"<span>"+"★".repeat(5-a.level)+"</span>",Cn(Jt("rankName"),P0[a.level-1]));const w=y?Ga[y.mode][0]:i.atHub?"比赛报名":M0(o.pos.x,o.pos.z,o.wet);Xs(Jt("destination"),Oe("pin")+w);const x=l.target(o.active);let A="",C="";y&&(C="<b>"+(l.standings.indexOf(o.active)+1)+"</b> / 6　",x?A=o1[(Math.round(-ii(o.yaw,Ve(o.pos,x))*4/Math.PI)+8)%8]+"　旗门 "+o.active.gate+" / "+(y.path.length-1)+"　·　余 "+l.remaining+" m　·　"+y.time.toFixed(1)+" s":y.mode===1?A="破坏分 "+y.scores[0]+"　·　剩余 "+Math.ceil(90-y.time)+" s":A="圈内剩余　"+(6-y.removed.length)+" 只"),Cn(Jt("eventText"),A),T?C+="<b>"+Math.round(o.speed*3.6)+"</b> km/h　"+ol[T.kind]:!y&&i.herd.count&&(C+="羊群 × "+i.herd.count),o.sprint&&i.settings.toggleRun&&(C+="　加速已开"),Xs(Jt("status"),C),Cn(u,S(T,y)),i.touch&&b(T,y)}Cn(Jt("count"),y?.countdown>0?Math.ceil(y.countdown)+"":y&&y.time<.55?"冲！":""),Cn(Jt("notice"),a.until>E?a.notice:""),Xs(Jt("badge"),a.badgeUntil>E?"<b>✦ 成就解锁</b>"+a.badge:""),Xs(Jt("combo"),a.popUntil>E?a.pop+(a.combo>1?"　<b>×"+(1+.25*(a.combo-1))+"</b><br>"+r1[a.combo]:""):""),Jt("power").hidden=!o.charging,o.charging&&(Jt("power").firstChild.style.width=o.power*100+"%")}function b(y,E){Jt("touch").classList.toggle("driving",!!y),Jt("useBtn").hidden=!!E,Cn(Jt("jumpBtn"),y?"手刹":"跳跃"),Cn(Jt("rollBtn"),o.down||o.body.down?"起身":"翻滚"),Cn(Jt("grabBtn"),o.held?"松开":"舔取"),Cn(Jt("useBtn"),y?"下车":i.atHub?"报名":i.traffic.nearby()?"上车":"交互")}return v}function c1(){let i,t,e,n,r,s,o,a,l=4,c=[1,1,1];function f(d,g,_){c=[d,g,_],t&&(t.gain.value=d,e.gain.value=g,n.gain.value=_)}function u(d,g,_,m,p,M="sine",S=n){const v=i.createOscillator(),b=i.createGain();return v.type=M,v.frequency.setValueAtTime(_,d),v.frequency.exponentialRampToValueAtTime(m,d+g),b.gain.setValueAtTime(0,d),b.gain.linearRampToValueAtTime(p,d+g*.15),b.gain.exponentialRampToValueAtTime(1e-4,d+g),v.connect(b).connect(S),v.start(d),v.stop(d+g),v}function h(d,g,_=0){const m=i.createBufferSource(),p=i.createBiquadFilter(),M=i.createGain();if(!a){a=i.createBuffer(1,i.sampleRate*3,i.sampleRate);const S=a.getChannelData(0);for(let v=0;v<S.length;v++)S[v]=Math.random()*2-1}return m.buffer=a,m.loop=!0,p.frequency.value=d,M.gain.value=g,m.connect(p).connect(M).connect(_?n:e),m.start(0,Math.random()*2.9),_&&(M.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+_),m.stop(i.currentTime+_)),M}return{setLevels:f,start(){if(!i){try{i=new AudioContext}catch{return}t=i.createGain(),t.connect(i.destination),e=i.createGain(),e.connect(t),n=i.createGain(),n.connect(t),f(...c),r=h(390,.083),s=h(1390,.01),o=h(3550,.006)}i.resume()},pause(){i?.suspend()},oscillator(d){if(!i)return()=>{};const g=i.createOscillator(),_=i.createGain();return g.type=d,_.gain.value=0,g.connect(_).connect(n),g.start(),(m,p)=>{g.frequency.setTargetAtTime(m,i.currentTime,.09),_.gain.setTargetAtTime(p,i.currentTime,.08)}},play(d,g=0){if(!i)return;const _=i.currentTime;if(d==="gate"||d==="start"||d==="lick"){const m=d==="lick"?360:d==="start"?490:810;u(_,.17,m,m*1.04,.09),d!=="start"&&u(_+.095,.28,m*1.42,m*1.72,.08)}else if(d==="bleat")for(const[m,p]of[[1,.113],[2,.072],[3,.052],[5,.022],[6,.02]]){const M=u(_,.92,220*m,152*m,p);M.frequency.cancelScheduledValues(_);for(let S=0;S<85;S++)M.frequency.linearRampToValueAtTime(m*(183+54*Math.sin(S*.044)+13*Math.sin(S*.51)),_+S*.01)}else if(d==="water")h(3290,.21/(1+g*.13),.36);else if(d==="step"||d==="rock"||d==="snow"||d==="board"){const m=d==="rock"?398:d==="board"?219:d==="snow"?107:136;h(d==="snow"?3400:d==="rock"?4200:1930,.079,.092),u(_,.081,m*(.94+Math.random()*.11),d==="board"?116:61,d==="snow"?.022:.049,"triangle")}else d==="hit"?u(_,.32,164,42,.34/(1+g*.28),"triangle"):u(_,.094,d==="rock"?470:147,61,.069,"triangle")},update(d,g,_){if(!i)return;let m=_(g.x,g.z)<0?0:15;for(let v=1;v<m;v+=1.65)for(let b=0;b<8;b++){const y=b*Math.PI*.25;if(_(g.x+Math.cos(y)*v,g.z+Math.sin(y)*v)<0){m=v;break}}const p=Math.abs(g.x)>150,M=Math.max(0,1-m/15)**2,S=Math.min(1,Math.max(0,g.y/55));if(r.gain.setTargetAtTime(.072+.106*S+.019*Math.sin(d*.31)+.013*Math.sin(d*.73),i.currentTime,.4),s.gain.setTargetAtTime(M*(p?.063+.018*Math.sin(d*1.42):.114),i.currentTime,.24),o.gain.setTargetAtTime(M*(p?.012:.045+.007*Math.cos(d*2.5)),i.currentTime,.28),d>l&&(l=d+7+Math.random()*7,S<.64))for(let v=0;v<3;v++)u(i.currentTime+v*.2,.17,2120+v*230,3240,.015,"sine",e)}}}function l1(){const i=c1();let t,e,n,r=0;const s=()=>{t=i.oscillator("triangle"),n=i.oscillator("sine"),e=!0};return{setLevels:i.setLevels,start(){i.start(),e||s()},pause(){i.pause()},play:(o,a)=>i.play(o,a),tick(o){if(!e||o.panel)return;const{player:a,land:l,sim:c,traffic:f}=o,u=c.now;if(u-r<.08)return;r=u,i.update(u,a.pos,l.ground);let h=0,d=0,g=0;for(const _ of f.cars)if(_.active&&_.kind!=="bike"){const p=(_.driver===0||_.auto||_.v.lengthSq()>1?.077:.007)/(1+le(_.p,a.pos)*.64);p>h&&(h=p,d=_.v.length())}for(const _ of c.list)_.active&&_.kind==="boulder"&&_.awake&&(g=Math.max(g,Math.min(.15,_.v.length()*.027)/(1+le(_.p,a.pos)*.43)));t(48+d*6+Math.sin(u*6)*1.5,h),n(43+Math.sin(20*u)*12,g)}}}const{abs:Wt,max:xe,min:Be,sin:Qn,cos:u1,hypot:ru,floor:f1}=Math,Ke=(i,t,e)=>i+(t-i)*e,Qr=i=>Be(1,xe(0,i)),St=(i,t,e)=>{const n=Qr((e-i)/(t-i));return n*n*(3-2*n)};function Ml(i,t,e,n){const r=[],s=(f,u,h)=>{for(let d=0;d<h;d++)r.push(f+(u-f)*d/h)},o=59.5092936802974;s(i-550,i,90),s(i,t,Math.ceil((t-i)/1.48)),s(t,-o,Math.ceil((Wt(t)-o)/.73)),s(-o,o,348),s(o,e,Math.ceil((e-o)/.79)),s(e,n,Math.ceil((n-e)/1.48)),s(n,n+550,90),r.push(n+550);const a=new Int32Array((n-i+1100)*4);for(let f=0,u=0;f<a.length;f++){for(;r[u+1]<=r[0]+f*.25;)u++;a[f]=u}const l=Float32Array.from(r);function c(f){const u=f1((f-l[0])*4);if(u<0||u>=a.length)return-1;const h=a[u];return h+ +(f>=l[h+1])}return{a:l,cell:c}}function h1(i,t,e){function n(o){if(o>-55)return e(o);const a=o+137;return-86+Qn(a*.058)*5.6+Qn(a*.17)*1.1+46*St(-118,-28,o)}const r=[...Na,["",-41,-202,37,1.05,.87],["",10,-251,58,1.23,.98],["",84,-233,54,.85,.68],["",-165,-236,59,1,.89],["",-161,-117,47,.88,.62],["",-142,-39,35,.74,.65],["",-208,-289,79,.98,1.06],["",-234,-313,63,.84,.85],["",-289,-295,72,.97,.91],["",-348,-182,63,.82,.73],["",-351,-67,56,.76,.62],["",-365,57,47,.87,.51],["",-79,-321,70,.77,.97],["",134,-293,69,.81,.74],["",256,-317,76,.91,.83],["",317,-240,67,.81,.95],["",351,-141,64,.77,.84],["",355,5,53,.84,.66]];function s(o,a){const l=xe(0,Wt(o)-53),c=xe(0,-a-48,a-57),f=Math.sqrt(l*l+c*c);if(f<=0)return t(o,a);const u=o+5*i(o/26,a/29)+1.22*i(o/8,a/11),h=Wt(u+238+14*Qn(a/49)),d=Wt(u+89-97*St(-110,54,a)),g=Wt(u-225+17*u1(a/54)),_=Be(h,d,g),m=xe(0,Wt(o)-333+10*i(o/46,a/62),a-218+13*i(o/37,a/65),-a-294+13*i(o/54,a/33)),p=1-.71*St(154,42,Wt(o-59))*St(-129,-36,a),M=xe(0,_-25)*(.19+.13*i(o/35,a/54))*St(170,-50,a)*p*St(165,49,m),S=2.4*i(o/31,a/26)+.86*i(o/11,a/8)+.2*i(o/2.8,a/2.35),v=21*St(103,182,a)*St(194,8,Wt(o-67))+11*St(110,57,Wt(a-93))*St(70,20,Wt(o-145)),b=xe(.2,2.85+.77*S+M+v+Be(46,m*.35)*(1+.39*i(o/61,a/55)));let y=1e3,E=100,T=-40;if(a<120)for(const[,x,A,C,U,z]of r){const B=a-A;if(Wt(o-x)>136||Wt(B)>143)continue;const I=o-x,G=Math.sqrt(I*I+B*B);if(G>144)continue;const N=x>=-9&&x<=131&&A>=-165&&A<=-103;N&&G<y&&(y=G,E=C);const D=(u-o)*St(.25,N?19:10,G),V=I+D+B*(x>150?-.16:x===-9?.055:.19),$=Wt(V)*U,nt=Wt(B)*z,Q=xe($+.33*nt,nt+.31*$);let et=C-Q+.056*Wt(B);if(N&&G<96){const ht=V>0,q=Wt(V-(ht?.5:-.68)*Wt(B)),K=St(8,.6,q)*St(86,29,G),ct=1.18*i(o/9+B*.039,a/19)+.74*i(o/17,a/13),lt=x===-9?ht?-.135:.095:x===44?ht?.059:-.054:x===87?ht?-.052:.091:.046;et+=Be(33,$)*lt+St(0,12,G)*(ct*1.9+K*4.4),x===-9&&(et-=Be(5,G*.23)*St(49,12,G))}T=xe(T,et)}if(T>-16||m>0){let x=0,A=1;for(let I=22;I>.65;I*=.49){const G=1-Wt(i((u+.23*a)/I,a/(I*1.58)));x+=A*(G*G-.42)*I*.51,A=.36+G*.83}const C=Wt(i((u+.31*a)/1.7,a/7))+Wt(i(o/.9,a/2.1))*.55,U=1-Wt(i((u+.25*a)/6,a/20)),z=(U*U-.45)*(1.3+1.9*St(-5,44,T)),B=Wt(i((o+.36*a)/.95,a/3.5))+.7*Wt(i((o-.21*a)/.68,a/2.08));if(T+=(x*.91-1.02*C+z)*St(.42,13,y),T+=St(13,42,T)*(.68-1.25*B)*St(1,9,y),y<34){const I=(2.37*Wt(i((u+.31*a)/4.1,a/11))+1.13*C+.49*B)*St(.28,6,y),G=E-y*(.705+.13*i(o/9,a/10))-I;T=Ke(T,Be(T,G),St(34,15,y))}m>0&&(T=xe(T,Be(63,m*.5)+St(0,45,m)*(x*1.28+15*i(o/43,a/53))))}let w=xe(b,T)+xe(0,9-Wt(b-T))**2/36;if(w+=St(2,17,w)*(.46*i(o/3.1,a/5)+.19*i(o/1.4,a/2.1)),a<-60&&o<-30){const x=Wt(o-n(a)),A=St(66,13,x)*St(-30,-47,o)*St(-60,-111,a)*St(-297,-238,a);w=Ke(w,Be(w,2.6+.63*S+.022*xe(0,x-15)**2),A)}if(o<-174&&a<-134){const x=Wt(o+233+6*Qn(a/32)),A=St(58,13,x)*St(-134,-180,a)*St(-279,-232,a);w=Ke(w,Be(w,3.5+.63*S+.016*xe(0,x-8)**2),A)}if(a>-152&&a<-44){const x=(-a-48)/87,A=Wt(o+33-24*x);if(A<13){const U=3+xe(0,x)*50+S*.51;w=Ke(w,U,St(13,2,A)*St(-159,-135,a)*St(-45,-67,a))}const C=St(9,3,Wt(o+9))*St(-151,-142,a)*St(-128,-135,a);w=Ke(w,52.9-.46*(a+135)+.077*S,C)}if(a<-44&&a>-273&&o<-27){const x=(2.42+1.38*Qn((a+161)*.053)+.72*i(o/6,a/9))*St(-273,-244,a)*St(-44,-70,a),A=Wt(o-n(a))-x,C=St(-55,-70,a)*St(-273,-246,a);w=Ke(w,Ke(-.43,.5+.14*S,St(-.84,1.58,A)),C*St(15,2,A))}if(o>-48&&o<30&&a>56){const x=Wt(o-Ke(e(a),-7-26*St(66,182,a)+4*Qn(a*.14),St(58,78,a)));w=Ke(w,Ke(-.47,.78,St(.35,3.1,x)),St(12,3,x))}if(o<-172||o>126)for(const[x,A,C,U]of kl){if(Wt(o-x)>C+24||Wt(a-A)>U+24)continue;const z=o-x,B=a-A,I=2.65*i(o/14,a/17)+1.2*i(o/4,a/5)+.33*i(o/1.7,a/1.9),G=St(.9,.2,Wt(B)/U),N=Qn(B/16)*4.9+Qn(B/9)*1.6,D=G*(6*i(o/22,a/33)+4*Qn(B*.18)+1.1*i(o/3,a/11)),V=(ru((z+N)/C,B/U)-1)*Be(C,U)+I+D,$=Ke(-.66+.09*i(o/5,a/5),.52+.071*S,St(-4.3,3.1,V)),nt=1-St(0,8,Wt(V));w=Ke(w,$+.09*nt*i(o/.95,a/1.18),St(22,2,V))}return a<-172&&a>-202&&o<-200&&o>-237&&(w=Ke(w,2.5,St(14,6,xe(Wt(o+215),Wt(a+185))))),a>158&&o>50&&o<98&&(w=Ke(w,23.2,St(16,7,xe(Wt(o-74),Wt(a-175))))),f<17&&(w=Ke(t(o,a),w,St(0,17,f))),w}return{elevation:s,river:n}}function d1({n:i,height:t,river:e},n){const{elevation:r,river:s}=h1(i,t,e),o=Ml(-390,-123,158,390),a=Ml(-345,-223,75,255),l=o.a,c=a.a,f=l.length,u=c.length,h=n?.length===f*u,d=h?n:new Float32Array(f*u);function g(_,m){const p=o.cell(_),M=a.cell(m);if(p<0||M<0)return 0;const S=p+f*M,v=(_-l[p])/(l[p+1]-l[p]),b=(m-c[M])/(c[M+1]-c[M]);return v+b<1?d[S]*(1-v-b)+d[S+1]*v+d[S+f]*b:d[S+f+1]*(v+b-1)+d[S+f]*(1-v)+d[S+1]*(1-b)}if(!h){for(let _=0;_<u;_++)for(let m=0;m<f;m++)d[_*f+m]=r(l[m],c[_]);Ig(d,o,a,g);for(let _=0;_<d.length;_++)d[_]=Math.round(d[_]*512)/512}return{height:g,river:s,grid:d,xs:l,zs:c,nx:f,nz:u}}function p1(i,t,e){const{n}=t,{height:r,river:s,grid:o,xs:a,zs:l,nx:c,nz:f}=d1(t,e),u=c0(),h=new Float32Array(o.length*3),d=new Float32Array(o.length),g=new Float32Array(o.length*3),_=new xt,m=new xt,p=new xt,M=new xt(10201185),S=new xt(8945785),v=new xt(2176594),b=new xt(9864819),y=new xt(3236192),E=new xt(16775921),T=new xt(4678972),w=new xt(2707269),x=new xt(5002596),A=new xt(10205920),C=new xt(8157029);let U=6842;const z=()=>(U=U*16807%2147483647)/2147483647,B=[],I=[];for(let $=0;$<f;$++){let nt=-100;for(let Q=0;Q<c;Q++){const et=Q+$*c,ht=o[et],q=a[Q],K=l[$],ct=xe(0,Q-1),lt=Be(Q+1,c-1),vt=xe(0,$-1),Nt=Be($+1,f-1),Qt=(o[ct+$*c]-o[lt+$*c])/(a[lt]-a[ct]),F=(o[Q+vt*c]-o[Q+Nt*c])/(l[Nt]-l[vt]),kt=1/Math.sqrt(1+Qt*Qt+F*F);g[et*3]=Qt*kt,g[et*3+1]=kt,g[et*3+2]=F*kt,nt=xe(ht,nt-(q-a[ct])*.59);const Rt=St(0,3.6,nt-ht),Dt=n(q/8,K/7),_t=n(q/2,K/3),oe=n(q/30,K/39),wt=o[xe(0,Q-3)+c*$]+o[Be(c-1,Q+3)+c*$]+o[Q+c*xe(0,$-3)]+o[Q+c*Be(f-1,$+3)],Vt=xe(-1,Be(1,(wt-4*ht)*.21*kt)),Te=d[et]=xe(St(26,44,ht+Dt*5),St(.94,.54,kt)*St(2.1,12,ht)),Se=Qr(.49+.36*Dt+.18*n(q,K)+.22*_t+.21*oe+.07*Qt);if(_.copy(T).lerp(M,Se),_.lerp(w,Qr(.27-.48*oe+.13*_t)*St(3,13,ht)),_.lerp(C,St(16,37,ht+6*_t)*.63),_.lerp(b,St(.76,.05,ht)*(.85+.09*_t)).lerp(y,St(.09,-.53,ht)),_.multiplyScalar(.86+.23*z()-.125*Vt),Te>0){const R=5*n(q/5,K/7)+3.4*n(q+.35*K,K/3)+2*(z()-.5),X=43.5+11*St(287,376,xe(Wt(q),Wt(K+36)))-5*St(123,55,ru(q-88,K+118)),J=kt*(Qt*1.6-F*1.4)-Wt(1-kt)*5.1,it=St(X-2.5,X+5,ht+43*(kt-.71)+R+4.9*Vt+J),Z=Qr(.51+.41*Dt+.28*_t+.16*oe-.13*Vt);m.copy(x).lerp(S,Z).multiplyScalar(.7+.45*z()-.18*Vt),p.copy(A).lerp(E,Qr(it*.72+.16-.44*Rt+.14*kt*Qt)).multiplyScalar(1.19+.36*it),_.lerp(m.lerp(p,it),Te)}if(_.lerp(v,Rt*(.34+.25*Te)).toArray(h,et*3),Q===lt||$===Nt||Be(ht,o[et+1],o[et+c],o[et+c+1])>.015)continue;const L=B.length/3;B.push(q,-K,0,q,-l[Nt],0,a[lt],-K,0,a[lt],-l[Nt],0),I.push(L,L+1,L+2,L+2,L+1,L+3)}}const G=new se;G.setAttribute("position",new Ft(B,3)),G.setIndex(I),G.setAttribute("normal",new Ft(new Float32Array(B.length).map(($,nt)=>+(nt%3===2)),3));const N=new ei;N.name="四姑娘山 · 三沟四峰";const D=96;for(let $=0;$<f-1;$+=D)for(let nt=0;nt<c-1;nt+=D){const Q=Be(D+1,c-nt),et=Be(D+1,f-$),ht=new Wn(1,1,Q-1,et-1),q=ht.attributes.position,K=ht.attributes.normal,ct=ht.attributes.uv,lt=new Float32Array(Q*et*3),vt=new Float32Array(Q*et);for(let Qt=0;Qt<et;Qt++)for(let F=0;F<Q;F++){const kt=nt+F+($+Qt)*c,Rt=F+Qt*Q,Dt=a[nt+F],_t=l[$+Qt];q.setXYZ(Rt,Dt,o[kt],_t),K.setXYZ(Rt,g[kt*3],g[kt*3+1],g[kt*3+2]),ct.setXY(Rt,Dt*.121,_t*.121),lt[Rt*3]=h[kt*3],lt[Rt*3+1]=h[kt*3+1],lt[Rt*3+2]=h[kt*3+2],vt[Rt]=d[kt]}ht.setAttribute("color",new Ce(lt,3)),ht.setAttribute("crag",new Ce(vt,1)),ht.computeBoundingSphere();const Nt=new ge(ht,u);Nt.receiveShadow=!0,N.add(Nt)}return i.add(N),{height:r,river:s,bed:G,tiles:N,expanded:!0,onTrail:($,nt)=>Oa($,nt)||Number.isFinite(lo($,nt,.18))}}const no=document.getElementById("loading");function Yr(i,t){return document.getElementById("loadText").textContent=i,document.getElementById("loadMeter").value=t,new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)))}async function m1(){const i=document.getElementById("heights");if(!(!i||typeof DecompressionStream>"u"))try{const t=Uint8Array.from(atob(i.textContent),s=>s.charCodeAt(0)),e=new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip")),n=new Uint16Array(await new Response(e).arrayBuffer()),r=new Float32Array(n.length);for(let s=0,o=0;s<n.length;s++)o=o+n[s]&65535,r[s]=(o-1024)/512;return r}catch{return}finally{i.remove()}}async function g1(){await Yr("展开三沟四峰",12);const i=await m1(),t=_0((c,f)=>p1(c,f,i));await Yr("铺设步道与栈桥",54);const e=new gg(t,t.scene,l1());await Yr("布置林地与草甸",74);const n=Bg(e,t),r=a1(e,t);await Yr("准备出发",94);let s=0,o="";function a(c){const f=(c-s)/1e3,u=Math.max(0,Math.min(.11,f));if(s=c,document.hidden)return;const h=e.panel&&(e.panel!=="start"||e.started),d=h?[e.panel,innerWidth,innerHeight,t.quality,e.settings.fov].join("/"):"";h&&o===d||(o=d,t.adjust(e.panel?0:f),e.frame(u),n.draw(u),r())}const l=t.renderer.domElement;l.addEventListener("webglcontextlost",c=>{c.preventDefault(),e.panel||e.open("pause"),no.hidden=!1,Yr("画面暂时中断，正在恢复",0),document.getElementById("retry").hidden=!1}),l.addEventListener("webglcontextrestored",()=>{no.hidden=!0,o="",t.setQuality(e.settings.quality)}),a(performance.now()),document.getElementById("cover").inert=!1,no.hidden=!0,t.renderer.setAnimationLoop(a)}document.getElementById("retry").onclick=()=>location.reload();g1().catch(i=>{console.error(i),no.hidden=!1,document.getElementById("loadMeter").hidden=!0,document.getElementById("retry").hidden=!1,document.getElementById("loadText").textContent="场景加载失败，请检查浏览器的 WebGL 2 和硬件加速设置后重试。"});
