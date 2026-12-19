import{a as qn,b as Yn,d as An}from"./part-U22GJBTY.js";/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var u1=0,al=1,d1=2;var Zr=1,p1=2,tn=3,er=0,vt=1,Bt=2,zn=0,Jr=1,ol=2,ll=3,cl=4,m1=5,tr=100,f1=101,g1=102,_1=103,v1=104,x1=200,y1=201,M1=202,S1=203,b1=204,T1=205,w1=206,E1=207,A1=208,C1=209,R1=210,P1=211,I1=212,L1=213,D1=214,Ra=0,Pa=1,Ia=2,Kr=3,La=4,Da=5,Ua=6,Na=7,U1=0,N1=1,F1=2,yn=0,O1=1,B1=2,z1=3,G1=4,k1=5,V1=6,H1=7;var hl=300,di=301,pi=302,Fa=303,Oa=304,$r=306,Ws=1e3,Wi=1001,Xs=1002,Dt=1003,W1=1004;var Qr=1005;var en=1006,Ba=1007;var mi=1008;var Mn=1009,ul=1010,dl=1011,nr=1012,za=1013,Gn=1014,qt=1015,ir=1016,Ga=1017,ka=1018,rr=1020,pl=35902,X1=1021,j1=1022,Yt=1023,q1=1024,Y1=1025,Xi=1026,ei=1027,Va=1028,Ha=1029,Z1=1030,ml=1031;var fl=1033,Wa=33776,Xa=33777,ja=33778,qa=33779,gl=35840,_l=35841,vl=35842,xl=35843,yl=36196,Ml=37492,Sl=37496,bl=37808,Tl=37809,wl=37810,El=37811,Al=37812,Cl=37813,Rl=37814,Pl=37815,Il=37816,Ll=37817,Dl=37818,Ul=37819,Nl=37820,Fl=37821,Ya=36492,Ol=36494,Bl=36495,J1=36283,zl=36284,Gl=36285,kl=36286;var Sr=2300,js=2301,Hs=2302,Jo=2400,Ko=2401,$o=2402;var K1=3201;var $1=0,Q1=1,fi="",_t="srgb",ti="srgb-linear",br="linear",Ge="srgb";var Qn=7680;var eh=512,th=513,nh=514,Vl=515,ih=516,rh=517,sh=518,ah=519,Qo=35044;var Hl="300 es",ni=2e3,Tr=2001,fn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let i=n.indexOf(t);i!==-1&&n.splice(i,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let i=0,s=n.length;i<s;i++)n[i].call(this,e);e.target=null}}},ut=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Oc=1234567,Vi=Math.PI/180,ji=180/Math.PI;function gi(){let r=4294967295*Math.random()|0,e=4294967295*Math.random()|0,t=4294967295*Math.random()|0,n=4294967295*Math.random()|0;return(ut[255&r]+ut[r>>8&255]+ut[r>>16&255]+ut[r>>24&255]+"-"+ut[255&e]+ut[e>>8&255]+"-"+ut[e>>16&15|64]+ut[e>>24&255]+"-"+ut[63&t|128]+ut[t>>8&255]+"-"+ut[t>>16&255]+ut[t>>24&255]+ut[255&n]+ut[n>>8&255]+ut[n>>16&255]+ut[n>>24&255]).toLowerCase()}function Le(r,e,t){return Math.max(e,Math.min(t,r))}function el(r,e){return(r%e+e)%e}function xr(r,e,t){return(1-t)*r+t*e}function Gi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function gt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(4294967295*r);case Uint16Array:return Math.round(65535*r);case Uint8Array:return Math.round(255*r);case Int32Array:return Math.round(2147483647*r);case Int16Array:return Math.round(32767*r);case Int8Array:return Math.round(127*r);default:throw new Error("Invalid component type.")}}var Za={DEG2RAD:Vi,RAD2DEG:ji,generateUUID:gi,clamp:Le,euclideanModulo:el,mapLinear:function(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)},inverseLerp:function(r,e,t){return r!==e?(t-r)/(e-r):0},lerp:xr,damp:function(r,e,t,n){return xr(r,e,1-Math.exp(-t*n))},pingpong:function(r,e=1){return e-Math.abs(el(r,2*e)-e)},smoothstep:function(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e))*r*(3-2*r)},smootherstep:function(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e))*r*r*(r*(6*r-15)+10)},randInt:function(r,e){return r+Math.floor(Math.random()*(e-r+1))},randFloat:function(r,e){return r+Math.random()*(e-r)},randFloatSpread:function(r){return r*(.5-Math.random())},seededRandom:function(r){r!==void 0&&(Oc=r);let e=Oc+=1831565813;return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296},degToRad:function(r){return r*Vi},radToDeg:function(r){return r*ji},isPowerOfTwo:function(r){return!(r&r-1)&&r!==0},ceilPowerOfTwo:function(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))},floorPowerOfTwo:function(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))},setQuaternionFromProperEuler:function(r,e,t,n,i){let s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),h=a((e+n)/2),d=s((e-n)/2),u=a((e-n)/2),p=s((n-e)/2),f=a((n-e)/2);switch(i){case"XYX":r.set(o*h,l*d,l*u,o*c);break;case"YZY":r.set(l*u,o*h,l*d,o*c);break;case"ZXZ":r.set(l*d,l*u,o*h,o*c);break;case"XZX":r.set(o*h,l*f,l*p,o*c);break;case"YXY":r.set(l*p,o*h,l*f,o*c);break;case"ZYZ":r.set(l*f,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}},normalize:gt,denormalize:Gi},ie=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Le(this.x,e.x,t.x),this.y=Le(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Le(this.x,e,t),this.y=Le(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Le(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ae=class r{constructor(e,t,n,i,s,a,o,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c)}set(e,t,n,i,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],v=i[0],m=i[3],g=i[6],_=i[1],x=i[4],y=i[7],A=i[2],w=i[5],P=i[8];return s[0]=a*v+o*_+l*A,s[3]=a*m+o*x+l*w,s[6]=a*g+o*y+l*P,s[1]=c*v+h*_+d*A,s[4]=c*m+h*x+d*w,s[7]=c*g+h*y+d*P,s[2]=u*v+p*_+f*A,s[5]=u*m+p*x+f*w,s[8]=u*g+p*y+f*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*s*h+n*o*l+i*s*c-i*a*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*s,p=c*s-a*l,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/f;return e[0]=d*v,e[1]=(i*c-h*n)*v,e[2]=(o*n-i*a)*v,e[3]=u*v,e[4]=(h*t-i*l)*v,e[5]=(i*s-o*t)*v,e[6]=p*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*s)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(To.makeScale(e,t)),this}rotate(e){return this.premultiply(To.makeRotation(-e)),this}translate(e,t){return this.premultiply(To.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},To=new Ae;function Wl(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function wr(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function oh(){let r=wr("canvas");return r.style.display="block",r}var Bc={};function _i(r){r in Bc||(Bc[r]=!0,console.warn(r))}function lh(r,e,t){return new Promise((function(n,i){setTimeout((function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}),t)}))}function ch(r){let e=r.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function hh(r){let e=r.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=1-e[14])}var zc=new Ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Gc=new Ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Du(){let r={enabled:!0,workingColorSpace:ti,spaces:{},convert:function(i,s,a){return this.enabled!==!1&&s!==a&&s&&a&&(this.spaces[s].transfer===Ge&&(i.r=pn(i.r),i.g=pn(i.g),i.b=pn(i.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ge&&(i.r=Hi(i.r),i.g=Hi(i.g),i.b=Hi(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===""?br:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,a){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[ti]:{primaries:e,whitePoint:n,transfer:br,toXYZ:zc,fromXYZ:Gc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_t},outputColorSpaceConfig:{drawingBufferColorSpace:_t}},[_t]:{primaries:e,whitePoint:n,transfer:Ge,toXYZ:zc,fromXYZ:Gc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_t}}}),r}var Oe=Du();function pn(r){return r<.04045?.0773993808*r:Math.pow(.9478672986*r+.0521327014,2.4)}function Hi(r){return r<.0031308?12.92*r:1.055*Math.pow(r,.41666)-.055}var Ci,qs=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ci===void 0&&(Ci=wr("canvas")),Ci.width=e.width,Ci.height=e.height;let n=Ci.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Ci}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=255*pn(s[a]/255);return n.putImageData(i,0,0),t}if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(255*pn(t[n]/255)):t[n]=pn(t[n]);return{data:t,width:e.width,height:e.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Uu=0,Er=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=gi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(wo(i[a].image)):s.push(wo(i[a]))}else s=wo(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function wo(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?qs.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Nu=0,yt=class r extends fn{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=1001,i=1001,s=1006,a=1008,o=1023,l=1009,c=r.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nu++}),this.uuid=gi(),this.name="",this.source=new Er(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ae,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==hl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ws:e.x=e.x-Math.floor(e.x);break;case Wi:e.x=e.x<0?0:1;break;case Xs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Ws:e.y=e.y-Math.floor(e.y);break;case Wi:e.y=e.y<0?0:1;break;case Xs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};yt.DEFAULT_IMAGE=null,yt.DEFAULT_MAPPING=hl,yt.DEFAULT_ANISOTROPY=1;var qe=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],p=l[5],f=l[9],v=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(f-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(f+m)<.1&&Math.abs(c+p+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let x=(c+1)/2,y=(p+1)/2,A=(g+1)/2,w=(h+u)/4,P=(d+v)/4,N=(f+m)/4;return x>y&&x>A?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=w/n,s=P/n):y>A?y<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(y),n=w/i,s=N/i):A<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(A),n=P/s,i=N/s),this.set(n,i,s,t),this}let _=Math.sqrt((m-f)*(m-f)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(m-f)/_,this.y=(d-v)/_,this.z=(u-h)/_,this.w=Math.acos((c+p+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Le(this.x,e.x,t.x),this.y=Le(this.y,e.y,t.y),this.z=Le(this.z,e.z,t.z),this.w=Le(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Le(this.x,e,t),this.y=Le(this.y,e,t),this.z=Le(this.z,e,t),this.w=Le(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ys=class extends fn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new qe(0,0,e,t),this.scissorTest=!1,this.viewport=new qe(0,0,e,t);let i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let s=new yt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let t=Object.assign({},e.texture.image);return this.texture.source=new Er(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ut=class extends Ys{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ar=class extends yt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Zs=class extends yt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var jt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3],u=s[a+0],p=s[a+1],f=s[a+2],v=s[a+3];if(o===0)return e[t+0]=l,e[t+1]=c,e[t+2]=h,void(e[t+3]=d);if(o===1)return e[t+0]=u,e[t+1]=p,e[t+2]=f,void(e[t+3]=v);if(d!==v||l!==u||c!==p||h!==f){let m=1-o,g=l*u+c*p+h*f+d*v,_=g>=0?1:-1,x=1-g*g;if(x>Number.EPSILON){let A=Math.sqrt(x),w=Math.atan2(A,g*_);m=Math.sin(m*w)/A,o=Math.sin(o*w)/A}let y=o*_;if(l=l*m+u*y,c=c*m+p*y,h=h*m+f*y,d=d*m+v*y,m===1-o){let A=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=A,c*=A,h*=A,d*=A}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,s,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],d=s[a],u=s[a+1],p=s[a+2],f=s[a+3];return e[t]=o*f+h*d+l*p-c*u,e[t+1]=l*f+h*u+c*d-o*p,e[t+2]=c*f+h*p+o*u-l*d,e[t+3]=h*f-o*d-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),d=o(s/2),u=l(n/2),p=l(i/2),f=l(s/2);switch(a){case"XYZ":this._x=u*h*d+c*p*f,this._y=c*p*d-u*h*f,this._z=c*h*f+u*p*d,this._w=c*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+c*p*f,this._y=c*p*d-u*h*f,this._z=c*h*f-u*p*d,this._w=c*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-c*p*f,this._y=c*p*d+u*h*f,this._z=c*h*f+u*p*d,this._w=c*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-c*p*f,this._y=c*p*d+u*h*f,this._z=c*h*f-u*p*d,this._w=c*h*d+u*p*f;break;case"YZX":this._x=u*h*d+c*p*f,this._y=c*p*d+u*h*f,this._z=c*h*f-u*p*d,this._w=c*h*d-u*p*f;break;case"XZY":this._x=u*h*d-c*p*f,this._y=c*p*d-u*h*f,this._z=c*h*f+u*p*d,this._w=c*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(s-c)*p,this._z=(a-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(s+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(s-c)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-i)/p,this._x=(s+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Le(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-s*l,this._y=i*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},E=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(kc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(kc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-s*i),d=2*(s*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-s*d,this.z=i+l*d+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Le(this.x,e.x,t.x),this.y=Le(this.y,e.y,t.y),this.z=Le(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Le(this.x,e,t),this.y=Le(this.y,e,t),this.z=Le(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Eo.copy(this).projectOnVector(e),this.sub(Eo)}reflect(e){return this.sub(Eo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Le(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,4*t)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,3*t)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=2*Math.random()-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Eo=new E,kc=new jt,Nt=class{constructor(e=new E(1/0,1/0,1/0),t=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ht.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ht.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ht.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ht):Ht.fromBufferAttribute(s,a),Ht.applyMatrix4(e.matrixWorld),this.expandByPoint(Ht);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),vs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),vs.copy(n.boundingBox)),vs.applyMatrix4(e.matrixWorld),this.union(vs)}let i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ht),Ht.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(pr),xs.subVectors(this.max,pr),Ri.subVectors(e.a,pr),Pi.subVectors(e.b,pr),Ii.subVectors(e.c,pr),Cn.subVectors(Pi,Ri),Rn.subVectors(Ii,Pi),Zn.subVectors(Ri,Ii);let t=[0,-Cn.z,Cn.y,0,-Rn.z,Rn.y,0,-Zn.z,Zn.y,Cn.z,0,-Cn.x,Rn.z,0,-Rn.x,Zn.z,0,-Zn.x,-Cn.y,Cn.x,0,-Rn.y,Rn.x,0,-Zn.y,Zn.x,0];return!!Ao(t,Ri,Pi,Ii,xs)&&(t=[1,0,0,0,1,0,0,0,1],!!Ao(t,Ri,Pi,Ii,xs)&&(ys.crossVectors(Cn,Rn),t=[ys.x,ys.y,ys.z],Ao(t,Ri,Pi,Ii,xs)))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ht).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=.5*this.getSize(Ht).length()),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(on[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),on[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),on[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),on[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),on[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),on[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),on[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),on[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(on)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},on=[new E,new E,new E,new E,new E,new E,new E,new E],Ht=new E,vs=new Nt,Ri=new E,Pi=new E,Ii=new E,Cn=new E,Rn=new E,Zn=new E,pr=new E,xs=new E,ys=new E,Jn=new E;function Ao(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){Jn.fromArray(r,s);let o=i.x*Math.abs(Jn.x)+i.y*Math.abs(Jn.y)+i.z*Math.abs(Jn.z),l=e.dot(Jn),c=t.dot(Jn),h=n.dot(Jn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Fu=new Nt,mr=new E,Co=new E,Ft=class{constructor(e=new E,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Fu.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mr.subVectors(e,this.center);let t=mr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=.5*(n-this.radius);this.center.addScaledVector(mr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Co.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mr.copy(e.center).add(Co)),this.expandByPoint(mr.copy(e.center).sub(Co))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},ln=new E,Ro=new E,Ms=new E,Pn=new E,Po=new E,Ss=new E,Io=new E,ii=class{constructor(e=new E,t=new E(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ln)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ln.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ln.copy(this.origin).addScaledVector(this.direction,t),ln.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ro.copy(e).add(t).multiplyScalar(.5),Ms.copy(t).sub(e).normalize(),Pn.copy(this.origin).sub(Ro);let s=.5*e.distanceTo(t),a=-this.direction.dot(Ms),o=Pn.dot(this.direction),l=-Pn.dot(Ms),c=Pn.lengthSq(),h=Math.abs(1-a*a),d,u,p,f;if(h>0)if(d=a*l-o,u=a*o-l,f=s*h,d>=0)if(u>=-f)if(u<=f){let v=1/h;d*=v,u*=v,p=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u=-s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u<=-f?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-l),s),p=-d*d+u*(u+2*l)+c):u<=f?(d=0,u=Math.min(Math.max(-s,-l),s),p=u*(u+2*l)+c):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-l),s),p=-d*d+u*(u+2*l)+c);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Ro).addScaledVector(Ms,u),p}intersectSphere(e,t){ln.subVectors(e.center,this.origin);let n=ln.dot(this.direction),i=ln.dot(ln)-n*n,s=e.radius*e.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0?!0:e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,i=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,i=(e.min.x-u.x)*c),h>=0?(s=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||s>i?null:((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>i?null:((o>n||n!=n)&&(n=o),(l<i||i!=i)&&(i=l),i<0?null:this.at(n>=0?n:i,t)))}intersectsBox(e){return this.intersectBox(e,ln)!==null}intersectTriangle(e,t,n,i,s){Po.subVectors(t,e),Ss.subVectors(n,e),Io.crossVectors(Po,Ss);let a,o=this.direction.dot(Io);if(o>0){if(i)return null;a=1}else{if(!(o<0))return null;a=-1,o=-o}Pn.subVectors(this.origin,e);let l=a*this.direction.dot(Ss.crossVectors(Pn,Ss));if(l<0)return null;let c=a*this.direction.dot(Po.cross(Pn));if(c<0||l+c>o)return null;let h=-a*Pn.dot(Io);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ce=class r{constructor(e,t,n,i,s,a,o,l,c,h,d,u,p,f,v,m){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c,h,d,u,p,f,v,m)}set(e,t,n,i,s,a,o,l,c,h,d,u,p,f,v,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=s,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=p,g[7]=f,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/Li.setFromMatrixColumn(e,0).length(),s=1/Li.setFromMatrixColumn(e,1).length(),a=1/Li.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=a*h,p=a*d,f=o*h,v=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=p+f*c,t[5]=u-v*c,t[9]=-o*l,t[2]=v-u*c,t[6]=f+p*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,p=l*d,f=c*h,v=c*d;t[0]=u+v*o,t[4]=f*o-p,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=p*o-f,t[6]=v+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,p=l*d,f=c*h,v=c*d;t[0]=u-v*o,t[4]=-a*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=a*h,t[9]=v-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,p=a*d,f=o*h,v=o*d;t[0]=l*h,t[4]=f*c-p,t[8]=u*c+v,t[1]=l*d,t[5]=v*c+u,t[9]=p*c-f,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,p=a*c,f=o*l,v=o*c;t[0]=l*h,t[4]=v-u*d,t[8]=f*d+p,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=p*d+f,t[10]=u-v*d}else if(e.order==="XZY"){let u=a*l,p=a*c,f=o*l,v=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+v,t[5]=a*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=v*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ou,e,Bu)}lookAt(e,t,n){let i=this.elements;return bt.subVectors(e,t),bt.lengthSq()===0&&(bt.z=1),bt.normalize(),In.crossVectors(n,bt),In.lengthSq()===0&&(Math.abs(n.z)===1?bt.x+=1e-4:bt.z+=1e-4,bt.normalize(),In.crossVectors(n,bt)),In.normalize(),bs.crossVectors(bt,In),i[0]=In.x,i[4]=bs.x,i[8]=bt.x,i[1]=In.y,i[5]=bs.y,i[9]=bt.y,i[2]=In.z,i[6]=bs.z,i[10]=bt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],v=n[6],m=n[10],g=n[14],_=n[3],x=n[7],y=n[11],A=n[15],w=i[0],P=i[4],N=i[8],F=i[12],k=i[1],H=i[5],G=i[9],j=i[13],V=i[2],Y=i[6],J=i[10],re=i[14],te=i[3],fe=i[7],ve=i[11],ee=i[15];return s[0]=a*w+o*k+l*V+c*te,s[4]=a*P+o*H+l*Y+c*fe,s[8]=a*N+o*G+l*J+c*ve,s[12]=a*F+o*j+l*re+c*ee,s[1]=h*w+d*k+u*V+p*te,s[5]=h*P+d*H+u*Y+p*fe,s[9]=h*N+d*G+u*J+p*ve,s[13]=h*F+d*j+u*re+p*ee,s[2]=f*w+v*k+m*V+g*te,s[6]=f*P+v*H+m*Y+g*fe,s[10]=f*N+v*G+m*J+g*ve,s[14]=f*F+v*j+m*re+g*ee,s[3]=_*w+x*k+y*V+A*te,s[7]=_*P+x*H+y*Y+A*fe,s[11]=_*N+x*G+y*J+A*ve,s[15]=_*F+x*j+y*re+A*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],p=e[14];return e[3]*(+s*l*d-i*c*d-s*o*u+n*c*u+i*o*p-n*l*p)+e[7]*(+t*l*p-t*c*u+s*a*u-i*a*p+i*c*h-s*l*h)+e[11]*(+t*c*d-t*o*p-s*a*d+n*a*p+s*o*h-n*c*h)+e[15]*(-i*o*h-t*l*d+t*o*u+i*a*d-n*a*u+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],v=e[13],m=e[14],g=e[15],_=d*m*c-v*u*c+v*l*p-o*m*p-d*l*g+o*u*g,x=f*u*c-h*m*c-f*l*p+a*m*p+h*l*g-a*u*g,y=h*v*c-f*d*c+f*o*p-a*v*p-h*o*g+a*d*g,A=f*d*l-h*v*l-f*o*u+a*v*u+h*o*m-a*d*m,w=t*_+n*x+i*y+s*A;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/w;return e[0]=_*P,e[1]=(v*u*s-d*m*s-v*i*p+n*m*p+d*i*g-n*u*g)*P,e[2]=(o*m*s-v*l*s+v*i*c-n*m*c-o*i*g+n*l*g)*P,e[3]=(d*l*s-o*u*s-d*i*c+n*u*c+o*i*p-n*l*p)*P,e[4]=x*P,e[5]=(h*m*s-f*u*s+f*i*p-t*m*p-h*i*g+t*u*g)*P,e[6]=(f*l*s-a*m*s-f*i*c+t*m*c+a*i*g-t*l*g)*P,e[7]=(a*u*s-h*l*s+h*i*c-t*u*c-a*i*p+t*l*p)*P,e[8]=y*P,e[9]=(f*d*s-h*v*s-f*n*p+t*v*p+h*n*g-t*d*g)*P,e[10]=(a*v*s-f*o*s+f*n*c-t*v*c-a*n*g+t*o*g)*P,e[11]=(h*o*s-a*d*s-h*n*c+t*d*c+a*n*p-t*o*p)*P,e[12]=A*P,e[13]=(h*v*i-f*d*i+f*n*u-t*v*u-h*n*m+t*d*m)*P,e[14]=(f*o*i-a*v*i-f*n*l+t*v*l+a*n*m-t*o*m)*P,e[15]=(a*d*i-h*o*i+h*n*l-t*d*l-a*n*u+t*o*u)*P,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,d=o+o,u=s*c,p=s*h,f=s*d,v=a*h,m=a*d,g=o*d,_=l*c,x=l*h,y=l*d,A=n.x,w=n.y,P=n.z;return i[0]=(1-(v+g))*A,i[1]=(p+y)*A,i[2]=(f-x)*A,i[3]=0,i[4]=(p-y)*w,i[5]=(1-(u+g))*w,i[6]=(m+_)*w,i[7]=0,i[8]=(f+x)*P,i[9]=(m-_)*P,i[10]=(1-(u+v))*P,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=Li.set(i[0],i[1],i[2]).length(),a=Li.set(i[4],i[5],i[6]).length(),o=Li.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Wt.copy(this);let l=1/s,c=1/a,h=1/o;return Wt.elements[0]*=l,Wt.elements[1]*=l,Wt.elements[2]*=l,Wt.elements[4]*=c,Wt.elements[5]*=c,Wt.elements[6]*=c,Wt.elements[8]*=h,Wt.elements[9]*=h,Wt.elements[10]*=h,t.setFromRotationMatrix(Wt),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=2e3){let l=this.elements,c=2*s/(t-e),h=2*s/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===ni)p=-(a+s)/(a-s),f=-2*a*s/(a-s);else{if(o!==Tr)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);p=-a/(a-s),f=-a*s/(a-s)}return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=f,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=2e3){let l=this.elements,c=1/(t-e),h=1/(n-i),d=1/(a-s),u=(t+e)*c,p=(n+i)*h,f,v;if(o===ni)f=(a+s)*d,v=-2*d;else{if(o!==Tr)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);f=s*d,v=-1*d}return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=v,l[14]=-f,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Li=new E,Wt=new Ce,Ou=new E(0,0,0),Bu=new E(1,1,1),In=new E,bs=new E,bt=new E,Vc=new Ce,Hc=new jt,Ot=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(Le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Le(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Le(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Le(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Vc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Vc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Hc.setFromEuler(this),this.setFromQuaternion(Hc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ot.DEFAULT_ORDER="XYZ";var Cr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return!!(this.mask&e.mask)}isEnabled(e){return!!(this.mask&1<<e)}},zu=0,Wc=new E,Di=new jt,cn=new Ce,Ts=new E,fr=new E,Gu=new E,ku=new jt,Xc=new E(1,0,0),jc=new E(0,1,0),qc=new E(0,0,1),Yc={type:"added"},Vu={type:"removed"},Ui={type:"childadded",child:null},Lo={type:"childremoved",child:null},it=class r extends fn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new E,t=new Ot,n=new jt,i=new E(1,1,1);t._onChange((function(){n.setFromEuler(t,!1)})),n._onChange((function(){t.setFromQuaternion(n,void 0,!1)})),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ce},normalMatrix:{value:new Ae}}),this.matrix=new Ce,this.matrixWorld=new Ce,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Cr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Di.setFromAxisAngle(e,t),this.quaternion.multiply(Di),this}rotateOnWorldAxis(e,t){return Di.setFromAxisAngle(e,t),this.quaternion.premultiply(Di),this}rotateX(e){return this.rotateOnAxis(Xc,e)}rotateY(e){return this.rotateOnAxis(jc,e)}rotateZ(e){return this.rotateOnAxis(qc,e)}translateOnAxis(e,t){return Wc.copy(e).applyQuaternion(this.quaternion),this.position.add(Wc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Xc,e)}translateY(e){return this.translateOnAxis(jc,e)}translateZ(e){return this.translateOnAxis(qc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(cn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ts.copy(e):Ts.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?cn.lookAt(fr,Ts,this.up):cn.lookAt(Ts,fr,this.up),this.quaternion.setFromRotationMatrix(cn),i&&(cn.extractRotation(i.matrixWorld),Di.setFromRotationMatrix(cn),this.quaternion.premultiply(Di.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Yc),Ui.child=e,this.dispatchEvent(Ui),Ui.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Vu),Lo.child=e,this.dispatchEvent(Lo),Lo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Yc),Ui.child=e,this.dispatchEvent(Ui),Ui.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let s=this.children[n].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,e,Gu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,ku,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map((o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()}))),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()})),this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];s(e.shapes,d)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),p=a(e.animations),f=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};it.DEFAULT_UP=new E(0,1,0),it.DEFAULT_MATRIX_AUTO_UPDATE=!0,it.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Xt=new E,hn=new E,Do=new E,un=new E,Ni=new E,Fi=new E,Zc=new E,Uo=new E,No=new E,Fo=new E,Oo=new qe,Bo=new qe,zo=new qe,dn=class r{constructor(e=new E,t=new E,n=new E){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Xt.subVectors(e,t),i.cross(Xt);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Xt.subVectors(i,t),hn.subVectors(n,t),Do.subVectors(e,t);let a=Xt.dot(Xt),o=Xt.dot(hn),l=Xt.dot(Do),c=hn.dot(hn),h=hn.dot(Do),d=a*c-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(c*l-o*h)*u,f=(a*h-o*l)*u;return s.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,un)!==null&&un.x>=0&&un.y>=0&&un.x+un.y<=1}static getInterpolation(e,t,n,i,s,a,o,l){return this.getBarycoord(e,t,n,i,un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,un.x),l.addScaledVector(a,un.y),l.addScaledVector(o,un.z),l)}static getInterpolatedAttribute(e,t,n,i,s,a){return Oo.setScalar(0),Bo.setScalar(0),zo.setScalar(0),Oo.fromBufferAttribute(e,t),Bo.fromBufferAttribute(e,n),zo.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(Oo,s.x),a.addScaledVector(Bo,s.y),a.addScaledVector(zo,s.z),a}static isFrontFacing(e,t,n,i){return Xt.subVectors(n,t),hn.subVectors(e,t),Xt.cross(hn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Xt.subVectors(this.c,this.b),hn.subVectors(this.a,this.b),.5*Xt.cross(hn).length()}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,a,o;Ni.subVectors(i,n),Fi.subVectors(s,n),Uo.subVectors(e,n);let l=Ni.dot(Uo),c=Fi.dot(Uo);if(l<=0&&c<=0)return t.copy(n);No.subVectors(e,i);let h=Ni.dot(No),d=Fi.dot(No);if(h>=0&&d<=h)return t.copy(i);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Ni,a);Fo.subVectors(e,s);let p=Ni.dot(Fo),f=Fi.dot(Fo);if(f>=0&&p<=f)return t.copy(s);let v=p*c-l*f;if(v<=0&&c>=0&&f<=0)return o=c/(c-f),t.copy(n).addScaledVector(Fi,o);let m=h*f-p*d;if(m<=0&&d-h>=0&&p-f>=0)return Zc.subVectors(s,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(Zc,o);let g=1/(m+v+u);return a=v*g,o=u*g,t.copy(n).addScaledVector(Ni,a).addScaledVector(Fi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},uh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},ws={h:0,s:0,l:0};function Go(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+6*(e-r)*t:t<.5?e:t<2/3?r+6*(e-r)*(2/3-t):r}var ye=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(255&e)/255,Oe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Oe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Oe.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Oe.workingColorSpace){if(e=el(e,1),t=Le(t,0,1),n=Le(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Go(a,s,e+1/3),this.g=Go(a,s,e),this.b=Go(a,s,e-1/3)}return Oe.toWorkingColorSpace(this,i),this}setStyle(e,t=_t){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_t){let n=uh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=pn(e.r),this.g=pn(e.g),this.b=pn(e.b),this}copyLinearToSRGB(e){return this.r=Hi(e.r),this.g=Hi(e.g),this.b=Hi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_t){return Oe.fromWorkingColorSpace(dt.copy(this),e),65536*Math.round(Le(255*dt.r,0,255))+256*Math.round(Le(255*dt.g,0,255))+Math.round(Le(255*dt.b,0,255))}getHexString(e=_t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Oe.workingColorSpace){Oe.fromWorkingColorSpace(dt.copy(this),t);let n=dt.r,i=dt.g,s=dt.b,a=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(i-s)/d+(i<s?6:0);break;case i:l=(s-n)/d+2;break;case s:l=(n-i)/d+4}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Oe.workingColorSpace){return Oe.fromWorkingColorSpace(dt.copy(this),t),e.r=dt.r,e.g=dt.g,e.b=dt.b,e}getStyle(e=_t){Oe.fromWorkingColorSpace(dt.copy(this),e);let t=dt.r,n=dt.g,i=dt.b;return e!==_t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(255*t)},${Math.round(255*n)},${Math.round(255*i)})`}offsetHSL(e,t,n){return this.getHSL(Ln),this.setHSL(Ln.h+e,Ln.s+t,Ln.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ln),e.getHSL(ws);let n=xr(Ln.h,ws.h,t),i=xr(Ln.s,ws.s,t),s=xr(Ln.l,ws.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},dt=new ye;ye.NAMES=uh;var Hu=0,gn=class extends fn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hu++}),this.uuid=gi(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ye(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qn,this.stencilZFail=Qn,this.stencilZPass=Qn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];i!==void 0?i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n:console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`)}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};function i(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Qn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Qn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Qn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData),t){let s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ri=class extends gn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ot,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ap=Wu();function Wu(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[256|l]=32768,i[l]=24,i[256|l]=24):c<-14?(n[l]=1024>>-c-14,n[256|l]=1024>>-c-14|32768,i[l]=-c-1,i[256|l]=-c-1):c<=15?(n[l]=c+15<<10,n[256|l]=c+15<<10|32768,i[l]=13,i[256|l]=13):c<128?(n[l]=31744,n[256|l]=64512,i[l]=24,i[256|l]=24):(n[l]=31744,n[256|l]=64512,i[l]=13,i[256|l]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(8388608&c);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:a,offsetTable:o}}var nt=new E,Es=new ie,ct=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Qo,this.updateRanges=[],this.gpuType=qt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Es.fromBufferAttribute(this,t),Es.applyMatrix3(e),this.setXY(t,Es.x,Es.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)nt.fromBufferAttribute(this,t),nt.applyMatrix3(e),this.setXYZ(t,nt.x,nt.y,nt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)nt.fromBufferAttribute(this,t),nt.applyMatrix4(e),this.setXYZ(t,nt.x,nt.y,nt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)nt.fromBufferAttribute(this,t),nt.applyNormalMatrix(e),this.setXYZ(t,nt.x,nt.y,nt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)nt.fromBufferAttribute(this,t),nt.transformDirection(e),this.setXYZ(t,nt.x,nt.y,nt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Gi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=gt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Gi(t,this.array)),t}setX(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Gi(t,this.array)),t}setY(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Gi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Gi(t,this.array)),t}setW(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),i=gt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),i=gt(i,this.array),s=gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Qo&&(e.usage=this.usage),e}};var Rr=class extends ct{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Pr=class extends ct{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Se=class extends ct{constructor(e,t,n){super(new Float32Array(e),t,n)}},Xu=0,It=new Ce,ko=new it,Oi=new E,Tt=new Nt,gr=new Nt,lt=new E,Ke=class r extends fn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xu++}),this.uuid=gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Wl(e)?Pr:Rr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Ae().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return It.makeRotationFromQuaternion(e),this.applyMatrix4(It),this}rotateX(e){return It.makeRotationX(e),this.applyMatrix4(It),this}rotateY(e){return It.makeRotationY(e),this.applyMatrix4(It),this}rotateZ(e){return It.makeRotationZ(e),this.applyMatrix4(It),this}translate(e,t,n){return It.makeTranslation(e,t,n),this.applyMatrix4(It),this}scale(e,t,n){return It.makeScale(e,t,n),this.applyMatrix4(It),this}lookAt(e){return ko.lookAt(e),ko.updateMatrix(),this.applyMatrix4(ko.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Oi).negate(),this.translate(Oi.x,Oi.y,Oi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Se(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Nt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),void this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];Tt.setFromBufferAttribute(s),this.morphTargetsRelative?(lt.addVectors(this.boundingBox.min,Tt.min),this.boundingBox.expandByPoint(lt),lt.addVectors(this.boundingBox.max,Tt.max),this.boundingBox.expandByPoint(lt)):(this.boundingBox.expandByPoint(Tt.min),this.boundingBox.expandByPoint(Tt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ft);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),void this.boundingSphere.set(new E,1/0);if(e){let n=this.boundingSphere.center;if(Tt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];gr.setFromBufferAttribute(o),this.morphTargetsRelative?(lt.addVectors(Tt.min,gr.min),Tt.expandByPoint(lt),lt.addVectors(Tt.max,gr.max),Tt.expandByPoint(lt)):(Tt.expandByPoint(gr.min),Tt.expandByPoint(gr.max))}Tt.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)lt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(lt));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)lt.fromBufferAttribute(o,c),l&&(Oi.fromBufferAttribute(e,c),lt.add(Oi)),i=Math.max(i,n.distanceToSquared(lt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ct(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let N=0;N<n.count;N++)o[N]=new E,l[N]=new E;let c=new E,h=new E,d=new E,u=new ie,p=new ie,f=new ie,v=new E,m=new E;function g(N,F,k){c.fromBufferAttribute(n,N),h.fromBufferAttribute(n,F),d.fromBufferAttribute(n,k),u.fromBufferAttribute(s,N),p.fromBufferAttribute(s,F),f.fromBufferAttribute(s,k),h.sub(c),d.sub(c),p.sub(u),f.sub(u);let H=1/(p.x*f.y-f.x*p.y);isFinite(H)&&(v.copy(h).multiplyScalar(f.y).addScaledVector(d,-p.y).multiplyScalar(H),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-f.x).multiplyScalar(H),o[N].add(v),o[F].add(v),o[k].add(v),l[N].add(m),l[F].add(m),l[k].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let N=0,F=_.length;N<F;++N){let k=_[N],H=k.start;for(let G=H,j=H+k.count;G<j;G+=3)g(e.getX(G+0),e.getX(G+1),e.getX(G+2))}let x=new E,y=new E,A=new E,w=new E;function P(N){A.fromBufferAttribute(i,N),w.copy(A);let F=o[N];x.copy(F),x.sub(A.multiplyScalar(A.dot(F))).normalize(),y.crossVectors(w,F);let k=y.dot(l[N])<0?-1:1;a.setXYZW(N,x.x,x.y,x.z,k)}for(let N=0,F=_.length;N<F;++N){let k=_[N],H=k.start;for(let G=H,j=H+k.count;G<j;G+=3)P(e.getX(G+0)),P(e.getX(G+1)),P(e.getX(G+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ct(new Float32Array(3*t.count),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new E,s=new E,a=new E,o=new E,l=new E,c=new E,h=new E,d=new E;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),v=e.getX(u+1),m=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),o.fromBufferAttribute(n,f),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)lt.fromBufferAttribute(e,t),lt.normalize(),e.setXYZ(t,lt.x,lt.y,lt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),p=0,f=0;for(let v=0,m=l.length;v<m;v++){p=o.isInterleavedBufferAttribute?l[v]*o.data.stride+o.offset:l[v]*h;for(let g=0;g<h;g++)u[f++]=c[p++]}return new ct(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let o in i){let l=e(i[o],n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,d=c.length;h<d;h++){let u=e(c[h],n);l.push(u)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let p=c[d];h.push(p.toJSON(e.data))}h.length>0&&(i[l]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],d=s[c];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Jc=new Ce,Kn=new ii,As=new Ft,Kc=new E,Cs=new E,Rs=new E,Ps=new E,Vo=new E,Is=new E,$c=new E,Ls=new E,et=class extends it{constructor(e=new Ke,t=new ri){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,s=n.length;i<s;i++){let a=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=i}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){Is.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],d=s[l];h!==0&&(Vo.fromBufferAttribute(d,e),a?Is.addScaledVector(Vo,h):Is.addScaledVector(Vo.sub(t),h))}t.add(Is)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;if(i!==void 0){if(n.boundingSphere===null&&n.computeBoundingSphere(),As.copy(n.boundingSphere),As.applyMatrix4(s),Kn.copy(e.ray).recast(e.near),As.containsPoint(Kn.origin)===!1&&(Kn.intersectSphere(As,Kc)===null||Kn.origin.distanceToSquared(Kc)>(e.far-e.near)**2))return;Jc.copy(s).invert(),Kn.copy(e.ray).applyMatrix4(Jc),n.boundingBox!==null&&Kn.intersectsBox(n.boundingBox)===!1||this._computeIntersections(e,t,Kn)}}_computeIntersections(e,t,n){let i,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,v=u.length;f<v;f++){let m=u[f],g=a[m.materialIndex];for(let _=Math.max(m.start,p.start),x=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));_<x;_+=3)i=Ds(this,g,e,n,c,h,d,o.getX(_),o.getX(_+1),o.getX(_+2)),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}else for(let f=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);f<v;f+=3)i=Ds(this,a,e,n,c,h,d,o.getX(f),o.getX(f+1),o.getX(f+2)),i&&(i.faceIndex=Math.floor(f/3),t.push(i));else if(l!==void 0)if(Array.isArray(a))for(let f=0,v=u.length;f<v;f++){let m=u[f],g=a[m.materialIndex];for(let _=Math.max(m.start,p.start),x=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));_<x;_+=3)i=Ds(this,g,e,n,c,h,d,_,_+1,_+2),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}else for(let f=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);f<v;f+=3)i=Ds(this,a,e,n,c,h,d,f,f+1,f+2),i&&(i.faceIndex=Math.floor(f/3),t.push(i))}};function Ds(r,e,t,n,i,s,a,o,l,c){r.getVertexPosition(o,Cs),r.getVertexPosition(l,Rs),r.getVertexPosition(c,Ps);let h=(function(d,u,p,f,v,m,g,_){let x;if(x=u.side===1?f.intersectTriangle(g,m,v,!0,_):f.intersectTriangle(v,m,g,u.side===0,_),x===null)return null;Ls.copy(_),Ls.applyMatrix4(d.matrixWorld);let y=p.ray.origin.distanceTo(Ls);return y<p.near||y>p.far?null:{distance:y,point:Ls.clone(),object:d}})(r,e,t,n,Cs,Rs,Ps,$c);if(h){let d=new E;dn.getBarycoord($c,Cs,Rs,Ps,d),i&&(h.uv=dn.getInterpolatedAttribute(i,o,l,c,d,new ie)),s&&(h.uv1=dn.getInterpolatedAttribute(s,o,l,c,d,new ie)),a&&(h.normal=dn.getInterpolatedAttribute(a,o,l,c,d,new E),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new E,materialIndex:0};dn.getNormal(Cs,Rs,Ps,u.normal),h.face=u,h.barycoord=d}return h}var _n=class r extends Ke{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};let o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,p=0;function f(v,m,g,_,x,y,A,w,P,N,F){let k=y/P,H=A/N,G=y/2,j=A/2,V=w/2,Y=P+1,J=N+1,re=0,te=0,fe=new E;for(let ve=0;ve<J;ve++){let ee=ve*H-j;for(let se=0;se<Y;se++){let de=se*k-G;fe[v]=de*_,fe[m]=ee*x,fe[g]=V,c.push(fe.x,fe.y,fe.z),fe[v]=0,fe[m]=0,fe[g]=w>0?1:-1,h.push(fe.x,fe.y,fe.z),d.push(se/P),d.push(1-ve/N),re+=1}}for(let ve=0;ve<N;ve++)for(let ee=0;ee<P;ee++){let se=u+ee+Y*ve,de=u+ee+Y*(ve+1),pe=u+(ee+1)+Y*(ve+1),oe=u+(ee+1)+Y*ve;l.push(se,de,oe),l.push(de,pe,oe),te+=6}o.addGroup(p,te,F),p+=te,u+=re}f("z","y","x",-1,-1,n,t,e,a,s,0),f("z","y","x",1,-1,n,t,-e,a,s,1),f("x","z","y",1,1,e,n,t,i,a,2),f("x","z","y",1,-1,e,n,-t,i,a,3),f("x","y","z",1,-1,e,t,n,i,s,4),f("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new Se(c,3)),this.setAttribute("normal",new Se(h,3)),this.setAttribute("uv",new Se(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function vi(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function mt(r){let e={};for(let t=0;t<r.length;t++){let n=vi(r[t]);for(let i in n)e[i]=n[i]}return e}function Xl(r){let e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Oe.workingColorSpace}var dh={clone:vi,merge:mt},Mt=class extends gn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=vi(e.uniforms),this.uniformsGroups=(function(t){let n=[];for(let i=0;i<t.length;i++)n.push(t[i].clone());return n})(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let s=this.uniforms[i].value;s&&s.isTexture?t.uniforms[i]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[i]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[i]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[i]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[i]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[i]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[i]={type:"m4",value:s.toArray()}:t.uniforms[i]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},qi=class extends it{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ce,this.projectionMatrix=new Ce,this.projectionMatrixInverse=new Ce,this.coordinateSystem=ni}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Dn=new E,Qc=new ie,e1=new ie,pt=class extends qi{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=2*ji*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(.5*Vi*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return 2*ji*Math.atan(Math.tan(.5*Vi*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Dn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Dn.x,Dn.y).multiplyScalar(-e/Dn.z),Dn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Dn.x,Dn.y).multiplyScalar(-e/Dn.z)}getViewSize(e,t){return this.getViewBounds(e,Qc,e1),t.subVectors(e1,Qc)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(.5*Vi*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Bi=-90,Js=class extends it{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new pt(Bi,1,e,t);i.layers=this.layers,this.add(i);let s=new pt(Bi,1,e,t);s.layers=this.layers,this.add(s);let a=new pt(Bi,1,e,t);a.layers=this.layers,this.add(a);let o=new pt(Bi,1,e,t);o.layers=this.layers,this.add(o);let l=new pt(Bi,1,e,t);l.layers=this.layers,this.add(l);let c=new pt(Bi,1,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===ni)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else{if(e!==Tr)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1)}for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(d,u,p),e.xr.enabled=f,n.texture.needsPMREMUpdate=!0}},Ir=class extends yt{constructor(e,t,n,i,s,a,o,l,c,h){super(e=e!==void 0?e:[],t=t!==void 0?t:di,n,i,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ks=class extends Ut{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Ir(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:en}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new _n(5,5,5),s=new Mt({name:"CubemapFromEquirect",uniforms:vi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=t;let a=new et(i,s),o=t.minFilter;return t.minFilter===mi&&(t.minFilter=en),new Js(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}},Lr=class r{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new ye(e),this.density=t}clone(){return new r(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Yi=class extends it{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ot,this.environmentIntensity=1,this.environmentRotation=new Ot,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var op=new E;var lp=new E,cp=new E,hp=new E,up=new ie,dp=new ie,pp=new Ce,mp=new E,fp=new E,gp=new E,_p=new ie,vp=new ie,xp=new ie;var yp=new E,Mp=new E;var Sp=new E,bp=new qe,Tp=new qe,wp=new E,Ep=new Ce,Ap=new E,Cp=new Ft,Rp=new Ce,Pp=new ii;var $s=class extends yt{constructor(e=null,t=1,n=1,i,s,a,o,l,c=1003,h=1003,d,u){super(null,a,o,l,c,h,i,s,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ip=new Ce,Lp=new Ce;var Dr=class extends ct{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},zi=new Ce,t1=new Ce,Us=[],n1=new Nt,ju=new Ce,_r=new et,vr=new Ft,si=class extends et{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Dr(new Float32Array(16*n),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,ju)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Nt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zi),n1.copy(e.boundingBox).applyMatrix4(zi),this.boundingBox.union(n1)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ft),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zi),vr.copy(e.boundingSphere).applyMatrix4(zi),this.boundingSphere.union(vr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,3*e)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,16*e)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=e*(n.length+1)+1;for(let a=0;a<n.length;a++)n[a]=i[s+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(_r.geometry=this.geometry,_r.material=this.material,_r.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vr.copy(this.boundingSphere),vr.applyMatrix4(n),e.ray.intersectsSphere(vr)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,zi),t1.multiplyMatrices(n,zi),_r.matrixWorld=t1,_r.raycast(e,Us);for(let a=0,o=Us.length;a<o;a++){let l=Us[a];l.instanceId=s,l.object=this,t.push(l)}Us.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Dr(new Float32Array(3*this.instanceMatrix.count).fill(1),3)),t.toArray(this.instanceColor.array,3*e)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,16*e)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new $s(new Float32Array(i*this.count),i,this.count,Va,qt));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*e;s[l]=o,s.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},Ho=new E,qu=new E,Yu=new Ae,Qt=class{constructor(e=new E(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Ho.subVectors(n,t).cross(qu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Ho),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Yu.getNormalMatrix(e),i=this.coplanarPoint(Ho).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},$n=new Ft,Ns=new E,ai=class{constructor(e=new Qt,t=new Qt,n=new Qt,i=new Qt,s=new Qt,a=new Qt){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){let n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],v=i[10],m=i[11],g=i[12],_=i[13],x=i[14],y=i[15];if(n[0].setComponents(l-s,u-c,m-p,y-g).normalize(),n[1].setComponents(l+s,u+c,m+p,y+g).normalize(),n[2].setComponents(l+a,u+h,m+f,y+_).normalize(),n[3].setComponents(l-a,u-h,m-f,y-_).normalize(),n[4].setComponents(l-o,u-d,m-v,y-x).normalize(),t===ni)n[5].setComponents(l+o,u+d,m+v,y+x).normalize();else{if(t!==Tr)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);n[5].setComponents(o,d,v,x).normalize()}return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(e){return $n.center.set(0,0,0),$n.radius=.7071067811865476,$n.applyMatrix4(e.matrixWorld),this.intersectsSphere($n)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Ns.x=i.normal.x>0?e.max.x:e.min.x,Ns.y=i.normal.y>0?e.max.y:e.min.y,Ns.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Ns)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var tl=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,i){let s=this.pool,a=this.list;this.index>=s.length&&s.push({start:-1,count:-1,z:-1,index:-1});let o=s[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=i}reset(){this.list.length=0,this.index=0}},Dp=new Ce,Up=new ye(1,1,1),Np=new ai,Fp=new Nt,Op=new Ft,Bp=new E,zp=new E,Gp=new E,kp=new tl,Vp=new et;var Hp=new E,Wp=new E,Xp=new Ce,jp=new ii,qp=new Ft,Yp=new E,Zp=new E;var Jp=new E,Kp=new E;var $p=new Ce,Qp=new ii,em=new Ft,tm=new E;var vn=class extends it{constructor(){super(),this.isGroup=!0,this.type="Group"}};var oi=class extends yt{constructor(e,t,n,i,s,a,o,l,c,h=1026){if(h!==Xi&&h!==ei)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Xi&&(n=Gn),n===void 0&&h===ei&&(n=1020),super(null,i,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Dt,this.minFilter=l!==void 0?l:Dt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},wt=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),i=0,s=n.length,a;a=t||e*n[s-1];let o,l=0,c=s-1;for(;l<=c;)if(i=Math.floor(l+(c-l)/2),o=n[i]-a,o<0)l=i+1;else{if(!(o>0)){c=i;break}c=i-1}if(i=c,n[i]===a)return i/(s-1);let h=n[i];return(i+(a-h)/(n[i+1]-h))/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);let a=this.getPoint(i),o=this.getPoint(s),l=t||(a.isVector2?new ie:new E);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new E,i=[],s=[],a=[],o=new E,l=new Ce;for(let p=0;p<=e;p++){let f=p/e;i[p]=this.getTangentAt(f,new E)}s[0]=new E,a[0]=new E;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let p=1;p<=e;p++){if(s[p]=s[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(i[p-1],i[p]),o.length()>Number.EPSILON){o.normalize();let f=Math.acos(Le(i[p-1].dot(i[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,f))}a[p].crossVectors(i[p],s[p])}if(t===!0){let p=Math.acos(Le(s[0].dot(s[e]),-1,1));p/=e,i[0].dot(o.crossVectors(s[0],s[e]))>0&&(p=-p);for(let f=1;f<=e;f++)s[f].applyMatrix4(l.makeRotationAxis(i[f],p*f)),a[f].crossVectors(i[f],s[f])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Zi=class extends wt{constructor(e=0,t=0,n=1,i=1,s=0,a=2*Math.PI,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ie){let n=t,i=2*Math.PI,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(s=a?0:i),this.aClockwise!==!0||a||(s===i?s=-i:s-=i);let o=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*d+this.aX,c=u*d+p*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Qs=class extends Zi{constructor(e,t,n,i,s,a){super(e,t,n,n,i,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function jl(){let r=0,e=0,t=0,n=0;function i(s,a,o,l){r=s,e=o,t=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){i(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,d){let u=(a-s)/c-(o-s)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,p*=h,i(a,o,u,p)},calc:function(s){let a=s*s;return r+e*s+t*a+n*(a*s)}}}var Fs=new E,Wo=new jl,Xo=new jl,jo=new jl,ea=class extends wt{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new E){let n=t,i=this.points,s=i.length,a=(s-(this.closed?0:1))*e,o,l,c=Math.floor(a),h=a-c;this.closed?c+=c>0?0:(Math.floor(Math.abs(c)/s)+1)*s:h===0&&c===s-1&&(c=s-2,h=1),this.closed||c>0?o=i[(c-1)%s]:(Fs.subVectors(i[0],i[1]).add(i[0]),o=Fs);let d=i[c%s],u=i[(c+1)%s];if(this.closed||c+2<s?l=i[(c+2)%s]:(Fs.subVectors(i[s-1],i[s-2]).add(i[s-1]),l=Fs),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,f=Math.pow(o.distanceToSquared(d),p),v=Math.pow(d.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(l),p);v<1e-4&&(v=1),f<1e-4&&(f=v),m<1e-4&&(m=v),Wo.initNonuniformCatmullRom(o.x,d.x,u.x,l.x,f,v,m),Xo.initNonuniformCatmullRom(o.y,d.y,u.y,l.y,f,v,m),jo.initNonuniformCatmullRom(o.z,d.z,u.z,l.z,f,v,m)}else this.curveType==="catmullrom"&&(Wo.initCatmullRom(o.x,d.x,u.x,l.x,this.tension),Xo.initCatmullRom(o.y,d.y,u.y,l.y,this.tension),jo.initCatmullRom(o.z,d.z,u.z,l.z,this.tension));return n.set(Wo.calc(h),Xo.calc(h),jo.calc(h)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new E().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function i1(r,e,t,n,i){let s=.5*(n-e),a=.5*(i-t),o=r*r;return(2*t-2*n+s+a)*(r*o)+(-3*t+3*n-2*s-a)*o+s*r+t}function yr(r,e,t,n){return(function(i,s){let a=1-i;return a*a*s})(r,e)+(function(i,s){return 2*(1-i)*i*s})(r,t)+(function(i,s){return i*i*s})(r,n)}function Mr(r,e,t,n,i){return(function(s,a){let o=1-s;return o*o*o*a})(r,e)+(function(s,a){let o=1-s;return 3*o*o*s*a})(r,t)+(function(s,a){return 3*(1-s)*s*s*a})(r,n)+(function(s,a){return s*s*s*a})(r,i)}var Ur=class extends wt{constructor(e=new ie,t=new ie,n=new ie,i=new ie){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new ie){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Mr(e,i.x,s.x,a.x,o.x),Mr(e,i.y,s.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ta=class extends wt{constructor(e=new E,t=new E,n=new E,i=new E){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new E){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Mr(e,i.x,s.x,a.x,o.x),Mr(e,i.y,s.y,a.y,o.y),Mr(e,i.z,s.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Nr=class extends wt{constructor(e=new ie,t=new ie){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ie){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ie){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},na=class extends wt{constructor(e=new E,t=new E){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new E){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new E){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Fr=class extends wt{constructor(e=new ie,t=new ie,n=new ie){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ie){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(yr(e,i.x,s.x,a.x),yr(e,i.y,s.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Or=class extends wt{constructor(e=new E,t=new E,n=new E){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new E){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(yr(e,i.x,s.x,a.x),yr(e,i.y,s.y,a.y),yr(e,i.z,s.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Br=class extends wt{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ie){let n=t,i=this.points,s=(i.length-1)*e,a=Math.floor(s),o=s-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set(i1(o,l.x,c.x,h.x,d.x),i1(o,l.y,c.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new ie().fromArray(i))}return this}},ia=Object.freeze({__proto__:null,ArcCurve:Qs,CatmullRomCurve3:ea,CubicBezierCurve:Ur,CubicBezierCurve3:ta,EllipseCurve:Zi,LineCurve:Nr,LineCurve3:na,QuadraticBezierCurve:Fr,QuadraticBezierCurve3:Or,SplineCurve:Br}),ra=class extends wt{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ia[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let a=i[s]-n,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,s=this.curves;i<s.length;i++){let a=s[i],o=a.isEllipseCurve?2*e:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new ia[i.type]().fromJSON(i))}return this}},Ji=class extends ra{constructor(e){super(),this.type="Path",this.currentPoint=new ie,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Nr(this.currentPoint.clone(),new ie(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let s=new Fr(this.currentPoint.clone(),new ie(e,t),new ie(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,s,a){let o=new Ur(this.currentPoint.clone(),new ie(e,t),new ie(n,i),new ie(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Br(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,i,s,a),this}absarc(e,t,n,i,s,a){return this.absellipse(e,t,n,n,i,s,a),this}ellipse(e,t,n,i,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,s,a,o,l),this}absellipse(e,t,n,i,s,a,o,l){let c=new Zi(e,t,n,i,s,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},zr=class r extends Ke{constructor(e=[new ie(0,-.5),new ie(.5,0),new ie(0,.5)],t=12,n=0,i=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Le(i,0,2*Math.PI);let s=[],a=[],o=[],l=[],c=[],h=1/t,d=new E,u=new ie,p=new E,f=new E,v=new E,m=0,g=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:m=e[_+1].x-e[_].x,g=e[_+1].y-e[_].y,p.x=1*g,p.y=-m,p.z=0*g,v.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:m=e[_+1].x-e[_].x,g=e[_+1].y-e[_].y,p.x=1*g,p.y=-m,p.z=0*g,f.copy(p),p.x+=v.x,p.y+=v.y,p.z+=v.z,p.normalize(),l.push(p.x,p.y,p.z),v.copy(f)}for(let _=0;_<=t;_++){let x=n+_*h*i,y=Math.sin(x),A=Math.cos(x);for(let w=0;w<=e.length-1;w++){d.x=e[w].x*y,d.y=e[w].y,d.z=e[w].x*A,a.push(d.x,d.y,d.z),u.x=_/t,u.y=w/(e.length-1),o.push(u.x,u.y);let P=l[3*w+0]*y,N=l[3*w+1],F=l[3*w+0]*A;c.push(P,N,F)}}for(let _=0;_<t;_++)for(let x=0;x<e.length-1;x++){let y=x+_*e.length,A=y,w=y+e.length,P=y+e.length+1,N=y+1;s.push(A,w,N),s.push(P,N,w)}this.setIndex(s),this.setAttribute("position",new Se(a,3)),this.setAttribute("uv",new Se(o,2)),this.setAttribute("normal",new Se(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.points,e.segments,e.phiStart,e.phiLength)}},sa=class r extends zr{constructor(e=1,t=1,n=4,i=8){let s=new Ji;s.absarc(0,-t/2,e,1.5*Math.PI,0),s.absarc(0,t/2,e,0,.5*Math.PI),super(s.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:i}}static fromJSON(e){return new r(e.radius,e.length,e.capSegments,e.radialSegments)}},aa=class r extends Ke{constructor(e=1,t=32,n=0,i=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let s=[],a=[],o=[],l=[],c=new E,h=new ie;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){let p=n+d/t*i;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)s.push(d,d+1,0);this.setIndex(s),this.setAttribute("position",new Se(a,3)),this.setAttribute("normal",new Se(o,3)),this.setAttribute("uv",new Se(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.segments,e.thetaStart,e.thetaLength)}},xn=class r extends Ke{constructor(e=1,t=1,n=1,i=32,s=1,a=!1,o=0,l=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],d=[],u=[],p=[],f=0,v=[],m=n/2,g=0;function _(x){let y=f,A=new ie,w=new E,P=0,N=x===!0?e:t,F=x===!0?1:-1;for(let H=1;H<=i;H++)d.push(0,m*F,0),u.push(0,F,0),p.push(.5,.5),f++;let k=f;for(let H=0;H<=i;H++){let G=H/i*l+o,j=Math.cos(G),V=Math.sin(G);w.x=N*V,w.y=m*F,w.z=N*j,d.push(w.x,w.y,w.z),u.push(0,F,0),A.x=.5*j+.5,A.y=.5*V*F+.5,p.push(A.x,A.y),f++}for(let H=0;H<i;H++){let G=y+H,j=k+H;x===!0?h.push(j,j+1,G):h.push(j+1,j,G),P+=3}c.addGroup(g,P,x===!0?1:2),g+=P}(function(){let x=new E,y=new E,A=0,w=(t-e)/n;for(let P=0;P<=s;P++){let N=[],F=P/s,k=F*(t-e)+e;for(let H=0;H<=i;H++){let G=H/i,j=G*l+o,V=Math.sin(j),Y=Math.cos(j);y.x=k*V,y.y=-F*n+m,y.z=k*Y,d.push(y.x,y.y,y.z),x.set(V,w,Y).normalize(),u.push(x.x,x.y,x.z),p.push(G,1-F),N.push(f++)}v.push(N)}for(let P=0;P<i;P++)for(let N=0;N<s;N++){let F=v[N][P],k=v[N+1][P],H=v[N+1][P+1],G=v[N][P+1];(e>0||N!==0)&&(h.push(F,k,G),A+=3),(t>0||N!==s-1)&&(h.push(k,H,G),A+=3)}c.addGroup(g,A,0),g+=A})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new Se(d,3)),this.setAttribute("normal",new Se(u,3)),this.setAttribute("uv",new Se(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ki=class r extends xn{constructor(e=1,t=1,n=32,i=1,s=!1,a=0,o=2*Math.PI){super(0,e,t,n,i,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new r(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Fn=class r extends Ke{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let s=[],a=[];function o(u,p,f,v){let m=v+1,g=[];for(let _=0;_<=m;_++){g[_]=[];let x=u.clone().lerp(f,_/m),y=p.clone().lerp(f,_/m),A=m-_;for(let w=0;w<=A;w++)g[_][w]=w===0&&_===m?x:x.clone().lerp(y,w/A)}for(let _=0;_<m;_++)for(let x=0;x<2*(m-_)-1;x++){let y=Math.floor(x/2);x%2==0?(l(g[_][y+1]),l(g[_+1][y]),l(g[_][y])):(l(g[_][y+1]),l(g[_+1][y+1]),l(g[_+1][y]))}}function l(u){s.push(u.x,u.y,u.z)}function c(u,p){let f=3*u;p.x=e[f+0],p.y=e[f+1],p.z=e[f+2]}function h(u,p,f,v){v<0&&u.x===1&&(a[p]=u.x-1),f.x===0&&f.z===0&&(a[p]=v/2/Math.PI+.5)}function d(u){return Math.atan2(u.z,-u.x)}(function(u){let p=new E,f=new E,v=new E;for(let m=0;m<t.length;m+=3)c(t[m+0],p),c(t[m+1],f),c(t[m+2],v),o(p,f,v,u)})(i),(function(u){let p=new E;for(let f=0;f<s.length;f+=3)p.x=s[f+0],p.y=s[f+1],p.z=s[f+2],p.normalize().multiplyScalar(u),s[f+0]=p.x,s[f+1]=p.y,s[f+2]=p.z})(n),(function(){let u=new E;for(let f=0;f<s.length;f+=3){u.x=s[f+0],u.y=s[f+1],u.z=s[f+2];let v=d(u)/2/Math.PI+.5,m=(p=u,Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))/Math.PI+.5);a.push(v,1-m)}var p;(function(){let f=new E,v=new E,m=new E,g=new E,_=new ie,x=new ie,y=new ie;for(let A=0,w=0;A<s.length;A+=9,w+=6){f.set(s[A+0],s[A+1],s[A+2]),v.set(s[A+3],s[A+4],s[A+5]),m.set(s[A+6],s[A+7],s[A+8]),_.set(a[w+0],a[w+1]),x.set(a[w+2],a[w+3]),y.set(a[w+4],a[w+5]),g.copy(f).add(v).add(m).divideScalar(3);let P=d(g);h(_,w+0,f,P),h(x,w+2,v,P),h(y,w+4,m,P)}})(),(function(){for(let f=0;f<a.length;f+=6){let v=a[f+0],m=a[f+2],g=a[f+4],_=Math.max(v,m,g),x=Math.min(v,m,g);_>.9&&x<.1&&(v<.2&&(a[f+0]+=1),m<.2&&(a[f+2]+=1),g<.2&&(a[f+4]+=1))}})()})(),this.setAttribute("position",new Se(s,3)),this.setAttribute("normal",new Se(s.slice(),3)),this.setAttribute("uv",new Se(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.details)}},$i=class r extends Fn{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=1/n;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Os=new E,Bs=new E,qo=new E,zs=new dn,oa=class extends Ke{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let i=Math.pow(10,4),s=Math.cos(Vi*t),a=e.getIndex(),o=e.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),u={},p=[];for(let f=0;f<l;f+=3){a?(c[0]=a.getX(f),c[1]=a.getX(f+1),c[2]=a.getX(f+2)):(c[0]=f,c[1]=f+1,c[2]=f+2);let{a:v,b:m,c:g}=zs;if(v.fromBufferAttribute(o,c[0]),m.fromBufferAttribute(o,c[1]),g.fromBufferAttribute(o,c[2]),zs.getNormal(qo),d[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,d[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,d[2]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,d[0]!==d[1]&&d[1]!==d[2]&&d[2]!==d[0])for(let _=0;_<3;_++){let x=(_+1)%3,y=d[_],A=d[x],w=zs[h[_]],P=zs[h[x]],N=`${y}_${A}`,F=`${A}_${y}`;F in u&&u[F]?(qo.dot(u[F].normal)<=s&&(p.push(w.x,w.y,w.z),p.push(P.x,P.y,P.z)),u[F]=null):N in u||(u[N]={index0:c[_],index1:c[x],normal:qo.clone()})}}for(let f in u)if(u[f]){let{index0:v,index1:m}=u[f];Os.fromBufferAttribute(o,v),Bs.fromBufferAttribute(o,m),p.push(Os.x,Os.y,Os.z),p.push(Bs.x,Bs.y,Bs.z)}this.setAttribute("position",new Se(p,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Gr=class extends Ji{constructor(e){super(e),this.uuid=gi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new Ji().fromJSON(i))}return this}},Zu=function(r,e,t=2){let n=e&&e.length,i=n?e[0]*t:r.length,s=r1(r,0,i,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c,h,d,u,p;if(n&&(s=(function(f,v,m,g){let _=[],x,y,A,w,P;for(x=0,y=v.length;x<y;x++)A=v[x]*g,w=x<y-1?v[x+1]*g:f.length,P=r1(f,A,w,g,!1),P===P.next&&(P.steiner=!0),_.push(id(P));for(_.sort(ed),x=0;x<_.length;x++)m=td(_[x],m);return m})(r,e,s,t)),r.length>80*t){o=c=r[0],l=h=r[1];for(let f=t;f<i;f+=t)d=r[f],u=r[f+1],d<o&&(o=d),u<l&&(l=u),d>c&&(c=d),u>h&&(h=u);p=Math.max(c-o,h-l),p=p!==0?32767/p:0}return kr(s,a,t,o,l,p,0),a};function r1(r,e,t,n,i){let s,a;if(i===(function(o,l,c,h){let d=0;for(let u=l,p=c-h;u<c;u+=h)d+=(o[p]-o[u])*(o[u+1]+o[p+1]),p=u;return d})(r,e,t,n)>0)for(s=e;s<t;s+=n)a=s1(s,r[s],r[s+1],a);else for(s=t-n;s>=e;s-=n)a=s1(s,r[s],r[s+1],a);return a&&Ja(a,a.next)&&(Hr(a),a=a.next),a}function li(r,e){if(!r)return r;e||(e=r);let t,n=r;do if(t=!1,n.steiner||!Ja(n,n.next)&&Je(n.prev,n,n.next)!==0)n=n.next;else{if(Hr(n),n=e=n.prev,n===n.next)break;t=!0}while(t||n!==e);return e}function kr(r,e,t,n,i,s,a){if(!r)return;!a&&s&&(function(h,d,u,p){let f=h;do f.z===0&&(f.z=nl(f.x,f.y,d,u,p)),f.prevZ=f.prev,f.nextZ=f.next,f=f.next;while(f!==h);f.prevZ.nextZ=null,f.prevZ=null,(function(v){let m,g,_,x,y,A,w,P,N=1;do{for(g=v,v=null,y=null,A=0;g;){for(A++,_=g,w=0,m=0;m<N&&(w++,_=_.nextZ,_);m++);for(P=N;w>0||P>0&&_;)w!==0&&(P===0||!_||g.z<=_.z)?(x=g,g=g.nextZ,w--):(x=_,_=_.nextZ,P--),y?y.nextZ=x:v=x,x.prevZ=y,y=x;g=_}y.nextZ=null,N*=2}while(A>1)})(f)})(r,n,i,s);let o,l,c=r;for(;r.prev!==r.next;)if(o=r.prev,l=r.next,s?Ku(r,n,i,s):Ju(r))e.push(o.i/t|0),e.push(r.i/t|0),e.push(l.i/t|0),Hr(r),r=l.next,c=l.next;else if((r=l)===c){a?a===1?kr(r=$u(li(r),e,t),e,t,n,i,s,2):a===2&&Qu(r,e,t,n,i,s):kr(li(r),e,t,n,i,s,1);break}}function Ju(r){let e=r.prev,t=r,n=r.next;if(Je(e,t,n)>=0)return!1;let i=e.x,s=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=i<s?i<a?i:a:s<a?s:a,d=o<l?o<c?o:c:l<c?l:c,u=i>s?i>a?i:a:s>a?s:a,p=o>l?o>c?o:c:l>c?l:c,f=n.next;for(;f!==e;){if(f.x>=h&&f.x<=u&&f.y>=d&&f.y<=p&&ki(i,o,s,l,a,c,f.x,f.y)&&Je(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function Ku(r,e,t,n){let i=r.prev,s=r,a=r.next;if(Je(i,s,a)>=0)return!1;let o=i.x,l=s.x,c=a.x,h=i.y,d=s.y,u=a.y,p=o<l?o<c?o:c:l<c?l:c,f=h<d?h<u?h:u:d<u?d:u,v=o>l?o>c?o:c:l>c?l:c,m=h>d?h>u?h:u:d>u?d:u,g=nl(p,f,e,t,n),_=nl(v,m,e,t,n),x=r.prevZ,y=r.nextZ;for(;x&&x.z>=g&&y&&y.z<=_;){if(x.x>=p&&x.x<=v&&x.y>=f&&x.y<=m&&x!==i&&x!==a&&ki(o,h,l,d,c,u,x.x,x.y)&&Je(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=p&&y.x<=v&&y.y>=f&&y.y<=m&&y!==i&&y!==a&&ki(o,h,l,d,c,u,y.x,y.y)&&Je(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=g;){if(x.x>=p&&x.x<=v&&x.y>=f&&x.y<=m&&x!==i&&x!==a&&ki(o,h,l,d,c,u,x.x,x.y)&&Je(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=_;){if(y.x>=p&&y.x<=v&&y.y>=f&&y.y<=m&&y!==i&&y!==a&&ki(o,h,l,d,c,u,y.x,y.y)&&Je(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function $u(r,e,t){let n=r;do{let i=n.prev,s=n.next.next;!Ja(i,s)&&ph(i,n,n.next,s)&&Vr(i,s)&&Vr(s,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(s.i/t|0),Hr(n),Hr(n.next),n=r=s),n=n.next}while(n!==r);return li(n)}function Qu(r,e,t,n,i,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&rd(a,o)){let l=mh(a,o);return a=li(a,a.next),l=li(l,l.next),kr(a,e,t,n,i,s,0),void kr(l,e,t,n,i,s,0)}o=o.next}a=a.next}while(a!==r)}function ed(r,e){return r.x-e.x}function td(r,e){let t=(function(i,s){let a,o=s,l=-1/0,c=i.x,h=i.y;do{if(h<=o.y&&h>=o.next.y&&o.next.y!==o.y){let m=o.x+(h-o.y)*(o.next.x-o.x)/(o.next.y-o.y);if(m<=c&&m>l&&(l=m,a=o.x<o.next.x?o:o.next,m===c))return a}o=o.next}while(o!==s);if(!a)return null;let d=a,u=a.x,p=a.y,f,v=1/0;o=a;do c>=o.x&&o.x>=u&&c!==o.x&&ki(h<p?c:l,h,u,p,h<p?l:c,h,o.x,o.y)&&(f=Math.abs(h-o.y)/(c-o.x),Vr(o,i)&&(f<v||f===v&&(o.x>a.x||o.x===a.x&&nd(a,o)))&&(a=o,v=f)),o=o.next;while(o!==d);return a})(r,e);if(!t)return e;let n=mh(t,r);return li(n,n.next),li(t,t.next)}function nd(r,e){return Je(r.prev,r,e.prev)<0&&Je(e.next,r,r.next)<0}function nl(r,e,t,n,i){return(r=1431655765&((r=858993459&((r=252645135&((r=16711935&((r=(r-t)*i|0)|r<<8))|r<<4))|r<<2))|r<<1))|(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-n)*i|0)|e<<8))|e<<4))|e<<2))|e<<1))<<1}function id(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function ki(r,e,t,n,i,s,a,o){return(i-a)*(e-o)>=(r-a)*(s-o)&&(r-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(i-a)*(n-o)}function rd(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!(function(t,n){let i=t;do{if(i.i!==t.i&&i.next.i!==t.i&&i.i!==n.i&&i.next.i!==n.i&&ph(i,i.next,t,n))return!0;i=i.next}while(i!==t);return!1})(r,e)&&(Vr(r,e)&&Vr(e,r)&&(function(t,n){let i=t,s=!1,a=(t.x+n.x)/2,o=(t.y+n.y)/2;do i.y>o!=i.next.y>o&&i.next.y!==i.y&&a<(i.next.x-i.x)*(o-i.y)/(i.next.y-i.y)+i.x&&(s=!s),i=i.next;while(i!==t);return s})(r,e)&&(Je(r.prev,r,e.prev)||Je(r,e.prev,e))||Ja(r,e)&&Je(r.prev,r,r.next)>0&&Je(e.prev,e,e.next)>0)}function Je(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function Ja(r,e){return r.x===e.x&&r.y===e.y}function ph(r,e,t,n){let i=ks(Je(r,e,t)),s=ks(Je(r,e,n)),a=ks(Je(t,n,r)),o=ks(Je(t,n,e));return i!==s&&a!==o||!(i!==0||!Gs(r,t,e))||!(s!==0||!Gs(r,n,e))||!(a!==0||!Gs(t,r,n))||!(o!==0||!Gs(t,e,n))}function Gs(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function ks(r){return r>0?1:r<0?-1:0}function Vr(r,e){return Je(r.prev,r,r.next)<0?Je(r,e,r.next)>=0&&Je(r,r.prev,e)>=0:Je(r,e,r.prev)<0||Je(r,r.next,e)<0}function mh(r,e){let t=new il(r.i,r.x,r.y),n=new il(e.i,e.x,e.y),i=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=i,i.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function s1(r,e,t,n){let i=new il(r,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Hr(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function il(r,e,t){this.i=r,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}var mn=class r{static area(e){let t=e.length,n=0;for(let i=t-1,s=0;s<t;i=s++)n+=e[i].x*e[s].y-e[s].x*e[i].y;return .5*n}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let n=[],i=[],s=[];a1(e),o1(n,e);let a=e.length;t.forEach(a1);for(let l=0;l<t.length;l++)i.push(a),a+=t[l].length,o1(n,t[l]);let o=Zu(n,i);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function a1(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function o1(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var la=class r extends Ke{constructor(e=new Gr([new ie(.5,.5),new ie(-.5,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],s=[];for(let o=0,l=e.length;o<l;o++)a(e[o]);function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,u=t.bevelEnabled===void 0||t.bevelEnabled,p=t.bevelThickness!==void 0?t.bevelThickness:.2,f=t.bevelSize!==void 0?t.bevelSize:p-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:sd,x,y,A,w,P,N=!1;g&&(x=g.getSpacedPoints(h),N=!0,u=!1,y=g.computeFrenetFrames(h,!1),A=new E,w=new E,P=new E),u||(m=0,p=0,f=0,v=0);let F=o.extractPoints(c),k=F.shape,H=F.holes;if(!mn.isClockWise(k)){k=k.reverse();for(let L=0,C=H.length;L<C;L++){let I=H[L];mn.isClockWise(I)&&(H[L]=I.reverse())}}let G=mn.triangulateShape(k,H),j=k;for(let L=0,C=H.length;L<C;L++){let I=H[L];k=k.concat(I)}function V(L,C,I){return C||console.error("THREE.ExtrudeGeometry: vec does not exist"),L.clone().addScaledVector(C,I)}let Y=k.length,J=G.length;function re(L,C,I){let M,R,B,$=L.x-C.x,O=L.y-C.y,Z=I.x-L.x,q=I.y-L.y,Q=$*$+O*O,he=$*q-O*Z;if(Math.abs(he)>Number.EPSILON){let le=Math.sqrt(Q),ge=Math.sqrt(Z*Z+q*q),Me=C.x-O/le,Be=C.y+$/le,Ue=((I.x-q/ge-Me)*q-(I.y+Z/ge-Be)*Z)/($*q-O*Z);M=Me+$*Ue-L.x,R=Be+O*Ue-L.y;let _e=M*M+R*R;if(_e<=2)return new ie(M,R);B=Math.sqrt(_e/2)}else{let le=!1;$>Number.EPSILON?Z>Number.EPSILON&&(le=!0):$<-Number.EPSILON?Z<-Number.EPSILON&&(le=!0):Math.sign(O)===Math.sign(q)&&(le=!0),le?(M=-O,R=$,B=Math.sqrt(Q)):(M=$,R=O,B=Math.sqrt(Q/2))}return new ie(M/B,R/B)}let te=[];for(let L=0,C=j.length,I=C-1,M=L+1;L<C;L++,I++,M++)I===C&&(I=0),M===C&&(M=0),te[L]=re(j[L],j[I],j[M]);let fe=[],ve,ee=te.concat();for(let L=0,C=H.length;L<C;L++){let I=H[L];ve=[];for(let M=0,R=I.length,B=R-1,$=M+1;M<R;M++,B++,$++)B===R&&(B=0),$===R&&($=0),ve[M]=re(I[M],I[B],I[$]);fe.push(ve),ee=ee.concat(ve)}for(let L=0;L<m;L++){let C=L/m,I=p*Math.cos(C*Math.PI/2),M=f*Math.sin(C*Math.PI/2)+v;for(let R=0,B=j.length;R<B;R++){let $=V(j[R],te[R],M);pe($.x,$.y,-I)}for(let R=0,B=H.length;R<B;R++){let $=H[R];ve=fe[R];for(let O=0,Z=$.length;O<Z;O++){let q=V($[O],ve[O],M);pe(q.x,q.y,-I)}}}let se=f+v;for(let L=0;L<Y;L++){let C=u?V(k[L],ee[L],se):k[L];N?(w.copy(y.normals[0]).multiplyScalar(C.x),A.copy(y.binormals[0]).multiplyScalar(C.y),P.copy(x[0]).add(w).add(A),pe(P.x,P.y,P.z)):pe(C.x,C.y,0)}for(let L=1;L<=h;L++)for(let C=0;C<Y;C++){let I=u?V(k[C],ee[C],se):k[C];N?(w.copy(y.normals[L]).multiplyScalar(I.x),A.copy(y.binormals[L]).multiplyScalar(I.y),P.copy(x[L]).add(w).add(A),pe(P.x,P.y,P.z)):pe(I.x,I.y,d/h*L)}for(let L=m-1;L>=0;L--){let C=L/m,I=p*Math.cos(C*Math.PI/2),M=f*Math.sin(C*Math.PI/2)+v;for(let R=0,B=j.length;R<B;R++){let $=V(j[R],te[R],M);pe($.x,$.y,d+I)}for(let R=0,B=H.length;R<B;R++){let $=H[R];ve=fe[R];for(let O=0,Z=$.length;O<Z;O++){let q=V($[O],ve[O],M);N?pe(q.x,q.y+x[h-1].y,x[h-1].x+I):pe(q.x,q.y,d+I)}}}function de(L,C){let I=L.length;for(;--I>=0;){let M=I,R=I-1;R<0&&(R=L.length-1);for(let B=0,$=h+2*m;B<$;B++){let O=Y*B,Z=Y*(B+1);T(C+M+O,C+R+O,C+R+Z,C+M+Z)}}}function pe(L,C,I){l.push(L),l.push(C),l.push(I)}function oe(L,C,I){b(L),b(C),b(I);let M=i.length/3,R=_.generateTopUV(n,i,M-3,M-2,M-1);U(R[0]),U(R[1]),U(R[2])}function T(L,C,I,M){b(L),b(C),b(M),b(C),b(I),b(M);let R=i.length/3,B=_.generateSideWallUV(n,i,R-6,R-3,R-2,R-1);U(B[0]),U(B[1]),U(B[3]),U(B[1]),U(B[2]),U(B[3])}function b(L){i.push(l[3*L+0]),i.push(l[3*L+1]),i.push(l[3*L+2])}function U(L){s.push(L.x),s.push(L.y)}(function(){let L=i.length/3;if(u){let C=0,I=Y*C;for(let M=0;M<J;M++){let R=G[M];oe(R[2]+I,R[1]+I,R[0]+I)}C=h+2*m,I=Y*C;for(let M=0;M<J;M++){let R=G[M];oe(R[0]+I,R[1]+I,R[2]+I)}}else{for(let C=0;C<J;C++){let I=G[C];oe(I[2],I[1],I[0])}for(let C=0;C<J;C++){let I=G[C];oe(I[0]+Y*h,I[1]+Y*h,I[2]+Y*h)}}n.addGroup(L,i.length/3-L,0)})(),(function(){let L=i.length/3,C=0;de(j,C),C+=j.length;for(let I=0,M=H.length;I<M;I++){let R=H[I];de(R,C),C+=R.length}n.addGroup(L,i.length/3-L,1)})()}this.setAttribute("position",new Se(i,3)),this.setAttribute("uv",new Se(s,2)),this.computeVertexNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n,i){if(i.shapes=[],Array.isArray(t))for(let s=0,a=t.length;s<a;s++){let o=t[s];i.shapes.push(o.uuid)}else i.shapes.push(t.uuid);return i.options=Object.assign({},n),n.extrudePath!==void 0&&(i.options.extrudePath=n.extrudePath.toJSON()),i})(this.parameters.shapes,this.parameters.options,e)}static fromJSON(e,t){let n=[];for(let s=0,a=e.shapes.length;s<a;s++){let o=t[e.shapes[s]];n.push(o)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new ia[i.type]().fromJSON(i)),new r(n,e.options)}},sd={generateTopUV:function(r,e,t,n,i){let s=e[3*t],a=e[3*t+1],o=e[3*n],l=e[3*n+1],c=e[3*i],h=e[3*i+1];return[new ie(s,a),new ie(o,l),new ie(c,h)]},generateSideWallUV:function(r,e,t,n,i,s){let a=e[3*t],o=e[3*t+1],l=e[3*t+2],c=e[3*n],h=e[3*n+1],d=e[3*n+2],u=e[3*i],p=e[3*i+1],f=e[3*i+2],v=e[3*s],m=e[3*s+1],g=e[3*s+2];return Math.abs(o-h)<Math.abs(a-c)?[new ie(a,1-l),new ie(c,1-d),new ie(u,1-f),new ie(v,1-g)]:[new ie(o,1-l),new ie(h,1-d),new ie(p,1-f),new ie(m,1-g)]}},ca=class r extends Fn{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2;super([-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Qi=class r extends Fn{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},On=class r extends Ke{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,d=e/o,u=t/l,p=[],f=[],v=[],m=[];for(let g=0;g<h;g++){let _=g*u-a;for(let x=0;x<c;x++){let y=x*d-s;f.push(y,-_,0),v.push(0,0,1),m.push(x/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let _=0;_<o;_++){let x=_+c*g,y=_+c*(g+1),A=_+1+c*(g+1),w=_+1+c*g;p.push(x,y,w),p.push(y,A,w)}this.setIndex(p),this.setAttribute("position",new Se(f,3)),this.setAttribute("normal",new Se(v,3)),this.setAttribute("uv",new Se(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}},ha=class r extends Ke{constructor(e=.5,t=1,n=32,i=1,s=0,a=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:a},n=Math.max(3,n);let o=[],l=[],c=[],h=[],d=e,u=(t-e)/(i=Math.max(1,i)),p=new E,f=new ie;for(let v=0;v<=i;v++){for(let m=0;m<=n;m++){let g=s+m/n*a;p.x=d*Math.cos(g),p.y=d*Math.sin(g),l.push(p.x,p.y,p.z),c.push(0,0,1),f.x=(p.x/t+1)/2,f.y=(p.y/t+1)/2,h.push(f.x,f.y)}d+=u}for(let v=0;v<i;v++){let m=v*(n+1);for(let g=0;g<n;g++){let _=g+m,x=_,y=_+n+1,A=_+n+2,w=_+1;o.push(x,y,w),o.push(y,A,w)}}this.setIndex(o),this.setAttribute("position",new Se(l,3)),this.setAttribute("normal",new Se(c,3)),this.setAttribute("uv",new Se(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},ua=class r extends Ke{constructor(e=new Gr([new ie(0,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],s=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;function c(h){let d=i.length/3,u=h.extractPoints(t),p=u.shape,f=u.holes;mn.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,g=f.length;m<g;m++){let _=f[m];mn.isClockWise(_)===!0&&(f[m]=_.reverse())}let v=mn.triangulateShape(p,f);for(let m=0,g=f.length;m<g;m++){let _=f[m];p=p.concat(_)}for(let m=0,g=p.length;m<g;m++){let _=p[m];i.push(_.x,_.y,0),s.push(0,0,1),a.push(_.x,_.y)}for(let m=0,g=v.length;m<g;m++){let _=v[m],x=_[0]+d,y=_[1]+d,A=_[2]+d;n.push(x,y,A),l+=3}}this.setIndex(n),this.setAttribute("position",new Se(i,3)),this.setAttribute("normal",new Se(s,3)),this.setAttribute("uv",new Se(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n){if(n.shapes=[],Array.isArray(t))for(let i=0,s=t.length;i<s;i++){let a=t[i];n.shapes.push(a.uuid)}else n.shapes.push(t.uuid);return n})(this.parameters.shapes,e)}static fromJSON(e,t){let n=[];for(let i=0,s=e.shapes.length;i<s;i++){let a=t[e.shapes[i]];n.push(a)}return new r(n,e.curveSegments)}},Bn=class r extends Ke{constructor(e=1,t=32,n=16,i=0,s=2*Math.PI,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new E,u=new E,p=[],f=[],v=[],m=[];for(let g=0;g<=n;g++){let _=[],x=g/n,y=0;g===0&&a===0?y=.5/t:g===n&&l===Math.PI&&(y=-.5/t);for(let A=0;A<=t;A++){let w=A/t;d.x=-e*Math.cos(i+w*s)*Math.sin(a+x*o),d.y=e*Math.cos(a+x*o),d.z=e*Math.sin(i+w*s)*Math.sin(a+x*o),f.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(w+y,1-x),_.push(c++)}h.push(_)}for(let g=0;g<n;g++)for(let _=0;_<t;_++){let x=h[g][_+1],y=h[g][_],A=h[g+1][_],w=h[g+1][_+1];(g!==0||a>0)&&p.push(x,y,w),(g!==n-1||l<Math.PI)&&p.push(y,A,w)}this.setIndex(p),this.setAttribute("position",new Se(f,3)),this.setAttribute("normal",new Se(v,3)),this.setAttribute("uv",new Se(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},da=class r extends Fn{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},pa=class r extends Ke{constructor(e=1,t=.4,n=12,i=48,s=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],l=[],c=[],h=new E,d=new E,u=new E;for(let p=0;p<=n;p++)for(let f=0;f<=i;f++){let v=f/i*s,m=p/n*Math.PI*2;d.x=(e+t*Math.cos(m))*Math.cos(v),d.y=(e+t*Math.cos(m))*Math.sin(v),d.z=t*Math.sin(m),o.push(d.x,d.y,d.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),u.subVectors(d,h).normalize(),l.push(u.x,u.y,u.z),c.push(f/i),c.push(p/n)}for(let p=1;p<=n;p++)for(let f=1;f<=i;f++){let v=(i+1)*p+f-1,m=(i+1)*(p-1)+f-1,g=(i+1)*(p-1)+f,_=(i+1)*p+f;a.push(v,m,_),a.push(m,g,_)}this.setIndex(a),this.setAttribute("position",new Se(o,3)),this.setAttribute("normal",new Se(l,3)),this.setAttribute("uv",new Se(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},ma=class r extends Ke{constructor(e=1,t=.4,n=64,i=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:i,p:s,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],l=[],c=[],h=[],d=new E,u=new E,p=new E,f=new E,v=new E,m=new E,g=new E;for(let x=0;x<=n;++x){let y=x/n*s*Math.PI*2;_(y,s,a,e,p),_(y+.01,s,a,e,f),m.subVectors(f,p),g.addVectors(f,p),v.crossVectors(m,g),g.crossVectors(v,m),v.normalize(),g.normalize();for(let A=0;A<=i;++A){let w=A/i*Math.PI*2,P=-t*Math.cos(w),N=t*Math.sin(w);d.x=p.x+(P*g.x+N*v.x),d.y=p.y+(P*g.y+N*v.y),d.z=p.z+(P*g.z+N*v.z),l.push(d.x,d.y,d.z),u.subVectors(d,p).normalize(),c.push(u.x,u.y,u.z),h.push(x/n),h.push(A/i)}}for(let x=1;x<=n;x++)for(let y=1;y<=i;y++){let A=(i+1)*(x-1)+(y-1),w=(i+1)*x+(y-1),P=(i+1)*x+y,N=(i+1)*(x-1)+y;o.push(A,w,N),o.push(w,P,N)}function _(x,y,A,w,P){let N=Math.cos(x),F=Math.sin(x),k=A/y*x,H=Math.cos(k);P.x=w*(2+H)*.5*N,P.y=w*(2+H)*F*.5,P.z=w*Math.sin(k)*.5}this.setIndex(o),this.setAttribute("position",new Se(l,3)),this.setAttribute("normal",new Se(c,3)),this.setAttribute("uv",new Se(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}},fa=class r extends Ke{constructor(e=new Or(new E(-1,-1,0),new E(-1,1,0),new E(1,1,0)),t=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new E,l=new E,c=new ie,h=new E,d=[],u=[],p=[],f=[];function v(m){h=e.getPointAt(m/t,h);let g=a.normals[m],_=a.binormals[m];for(let x=0;x<=i;x++){let y=x/i*Math.PI*2,A=Math.sin(y),w=-Math.cos(y);l.x=w*g.x+A*_.x,l.y=w*g.y+A*_.y,l.z=w*g.z+A*_.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}(function(){for(let m=0;m<t;m++)v(m);v(s===!1?t:0),(function(){for(let m=0;m<=t;m++)for(let g=0;g<=i;g++)c.x=m/t,c.y=g/i,p.push(c.x,c.y)})(),(function(){for(let m=1;m<=t;m++)for(let g=1;g<=i;g++){let _=(i+1)*(m-1)+(g-1),x=(i+1)*m+(g-1),y=(i+1)*m+g,A=(i+1)*(m-1)+g;f.push(_,x,A),f.push(x,y,A)}})()})(),this.setIndex(f),this.setAttribute("position",new Se(d,3)),this.setAttribute("normal",new Se(u,3)),this.setAttribute("uv",new Se(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new r(new ia[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},ga=class extends Ke{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,i=new E,s=new E;if(e.index!==null){let a=e.attributes.position,o=e.index,l=e.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let d=l[c],u=d.start;for(let p=u,f=u+d.count;p<f;p+=3)for(let v=0;v<3;v++){let m=o.getX(p+v),g=o.getX(p+(v+1)%3);i.fromBufferAttribute(a,m),s.fromBufferAttribute(a,g),l1(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}}else{let a=e.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,d=3*o+(c+1)%3;i.fromBufferAttribute(a,h),s.fromBufferAttribute(a,d),l1(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}this.setAttribute("position",new Se(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function l1(r,e,t){let n=`${r.x},${r.y},${r.z}-${e.x},${e.y},${e.z}`,i=`${e.x},${e.y},${e.z}-${r.x},${r.y},${r.z}`;return t.has(n)!==!0&&t.has(i)!==!0&&(t.add(n),t.add(i),!0)}var nm=Object.freeze({__proto__:null,BoxGeometry:_n,CapsuleGeometry:sa,CircleGeometry:aa,ConeGeometry:Ki,CylinderGeometry:xn,DodecahedronGeometry:$i,EdgesGeometry:oa,ExtrudeGeometry:la,IcosahedronGeometry:ca,LatheGeometry:zr,OctahedronGeometry:Qi,PlaneGeometry:On,PolyhedronGeometry:Fn,RingGeometry:ha,ShapeGeometry:ua,SphereGeometry:Bn,TetrahedronGeometry:da,TorusGeometry:pa,TorusKnotGeometry:ma,TubeGeometry:fa,WireframeGeometry:ga});var ci=class extends gn{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new ye(16777215),this.specular=new ye(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ot,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Wr=class extends gn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ot,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},_a=class extends gn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},va=class extends gn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Vs(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function ad(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var hi=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];t:{e:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break e}a=t.length;break n}if(e>=s)break t;{let o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=t[--n-1],e>=s)break e}a=n,n=0}}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},xa=class extends hi{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Jo,endingEnd:Jo}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,a=e+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ko:s=e,o=2*t-n;break;case $o:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ko:a=e,l=2*n-t;break;case $o:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}let c=.5*(n-t),h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),v=f*f,m=v*f,g=-u*m+2*u*v-u*f,_=(1+u)*m+(-1.5-2*u)*v+(-.5+u)*f+1,x=(-1-p)*m+(1.5+p)*v+.5*f,y=p*m-p*v;for(let A=0;A!==o;++A)s[A]=g*a[h+A]+_*a[c+A]+x*a[l+A]+y*a[d+A];return s}},ya=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)s[u]=a[c+u]*d+a[l+u]*h;return s}},Ma=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Lt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Vs(t,this.TimeBufferType),this.values=Vs(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Vs(e.times,Array),values:Vs(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ma(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Sr:t=this.InterpolantFactoryMethodDiscrete;break;case js:t=this.InterpolantFactoryMethodLinear;break;case Hs:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(e===this.DefaultInterpolation)throw new Error(n);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sr;case this.InterpolantFactoryMethodLinear:return js;case this.InterpolantFactoryMethodSmooth:return Hs}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!=0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&ad(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Hs,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o];if(c!==e[o+1]&&(o!==1||c!==e[0]))if(i)l=!0;else{let h=o*n,d=h-n,u=h+n;for(let p=0;p!==n;++p){let f=t[h+p];if(f!==t[d+p]||f!==t[u+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*n,d=a*n;for(let u=0;u!==n;++u)t[d+u]=t[h+u]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};Lt.prototype.TimeBufferType=Float32Array,Lt.prototype.ValueBufferType=Float32Array,Lt.prototype.DefaultInterpolation=js;var Un=class extends Lt{constructor(e,t,n){super(e,t,n)}};Un.prototype.ValueTypeName="bool",Un.prototype.ValueBufferType=Array,Un.prototype.DefaultInterpolation=Sr,Un.prototype.InterpolantFactoryMethodLinear=void 0,Un.prototype.InterpolantFactoryMethodSmooth=void 0;var Sa=class extends Lt{};Sa.prototype.ValueTypeName="color";var ba=class extends Lt{};ba.prototype.ValueTypeName="number";var Ta=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)jt.slerpFlat(s,0,a,c-o,a,c,l);return s}},Xr=class extends Lt{InterpolantFactoryMethodLinear(e){return new Ta(this.times,this.values,this.getValueSize(),e)}};Xr.prototype.ValueTypeName="quaternion",Xr.prototype.InterpolantFactoryMethodSmooth=void 0;var Nn=class extends Lt{constructor(e,t,n){super(e,t,n)}};Nn.prototype.ValueTypeName="string",Nn.prototype.ValueBufferType=Array,Nn.prototype.DefaultInterpolation=Sr,Nn.prototype.InterpolantFactoryMethodLinear=void 0,Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var wa=class extends Lt{};wa.prototype.ValueTypeName="vector";var Ea=class{constructor(e,t,n){let i=this,s,a=!1,o=0,l=0,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){l++,a===!1&&i.onStart!==void 0&&i.onStart(h,o,l),a=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,l),o===l&&(a=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return s?s(h):h},this.setURLModifier=function(h){return s=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let p=c[d],f=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},fh=new Ea,Aa=class{constructor(e){this.manager=e!==void 0?e:fh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise((function(i,s){n.load(e,i,t,s)}))}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Aa.DEFAULT_MATERIAL_NAME="__DEFAULT";var jr=class extends it{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ye(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},qr=class extends jr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(it.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ye(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Yo=new Ce,c1=new E,h1=new E,rl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ie(512,512),this.map=null,this.mapPass=null,this.matrix=new Ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ai,this._frameExtents=new ie(1,1),this._viewportCount=1,this._viewports=[new qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;c1.setFromMatrixPosition(e.matrixWorld),t.position.copy(c1),h1.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(h1),t.updateMatrixWorld(),Yo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Yo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),this.mapSize.x===512&&this.mapSize.y===512||(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var im=new Ce,rm=new E,sm=new E;var ui=class extends qi{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},sl=class extends rl{constructor(){super(new ui(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Yr=class extends jr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(it.DEFAULT_UP),this.updateMatrix(),this.target=new it,this.shadow=new sl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var am=new Ce,om=new Ce,lm=new Ce;var Ca=class extends pt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}};var cm=new E,hm=new jt,um=new E,dm=new E;var pm=new E,mm=new jt,fm=new E,gm=new E;var ql="\\[\\]\\.:\\/",od=new RegExp("["+ql+"]","g"),Zo="[^"+ql+"]",ld="[^"+ql.replace("\\.","")+"]",cd=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",Zo)+/(WCOD+)?/.source.replace("WCOD",ld)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zo)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zo)+"$"),hd=["material","materials","bones","map"],je=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(od,"")}static parseTrackName(e){let t=cd.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);hd.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);e=e.material.materials;break;case"bones":if(!e.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);e=e.material.map;break;default:if(e[n]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);e=e[n]}if(c!==void 0){if(e[c]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e)}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!e.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};je.Composite=class{constructor(r,e,t){let n=t||je.parseTrackName(e);this._targetGroup=r,this._bindings=r.subscribe_(e,n)}getValue(r,e){this.bind();let t=this._targetGroup.nCachedObjects_,n=this._bindings[t];n!==void 0&&n.getValue(r,e)}setValue(r,e){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=t.length;n!==i;++n)t[n].setValue(r,e)}bind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].bind()}unbind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].unbind()}},je.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},je.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},je.prototype.GetterByBindingType=[je.prototype._getValue_direct,je.prototype._getValue_array,je.prototype._getValue_arrayElement,je.prototype._getValue_toArray],je.prototype.SetterByBindingTypeAndVersioning=[[je.prototype._setValue_direct,je.prototype._setValue_direct_setNeedsUpdate,je.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[je.prototype._setValue_array,je.prototype._setValue_array_setNeedsUpdate,je.prototype._setValue_array_setMatrixWorldNeedsUpdate],[je.prototype._setValue_arrayElement,je.prototype._setValue_arrayElement_setNeedsUpdate,je.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[je.prototype._setValue_fromArray,je.prototype._setValue_fromArray_setNeedsUpdate,je.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var _m=new Float32Array(1);var vm=new Ce;var xm=new ie;var ym=new E,Mm=new E;var Sm=new E;var bm=new E,Tm=new Ce,wm=new Ce;var Em=new E,Am=new ye,Cm=new ye;var Rm=new E,Pm=new E,Im=new E;var Lm=new E,Dm=new qi;var Um=new Nt;var Nm=new E;function Yl(r,e,t,n){let i=(function(s){switch(s){case Mn:case ul:return{byteLength:1,components:1};case nr:case dl:case ir:return{byteLength:2,components:1};case Ga:case ka:return{byteLength:2,components:4};case Gn:case za:case qt:return{byteLength:4,components:1};case pl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)})(n);switch(t){case 1021:case 1024:return r*e;case 1025:return r*e*2;case Va:case Ha:return r*e/i.components*i.byteLength;case 1030:case 1031:return r*e*2/i.components*i.byteLength;case 1022:return r*e*3/i.components*i.byteLength;case Yt:case 1033:return r*e*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(r,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(r,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case 37496:case 37808:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(r/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(r/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"172"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="172");/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function zh(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function dd(r){let e=new WeakMap;return{get:function(t){return t.isInterleavedBufferAttribute&&(t=t.data),e.get(t)},remove:function(t){t.isInterleavedBufferAttribute&&(t=t.data);let n=e.get(t);n&&(r.deleteBuffer(n.buffer),e.delete(t))},update:function(t,n){if(t.isInterleavedBufferAttribute&&(t=t.data),t.isGLBufferAttribute){let s=e.get(t);return void((!s||s.version<t.version)&&e.set(t,{buffer:t.buffer,type:t.type,bytesPerElement:t.elementSize,version:t.version}))}let i=e.get(t);if(i===void 0)e.set(t,(function(s,a){let o=s.array,l=s.usage,c=o.byteLength,h=r.createBuffer(),d;if(r.bindBuffer(a,h),r.bufferData(a,o,l),s.onUploadCallback(),o instanceof Float32Array)d=r.FLOAT;else if(o instanceof Uint16Array)d=s.isFloat16BufferAttribute?r.HALF_FLOAT:r.UNSIGNED_SHORT;else if(o instanceof Int16Array)d=r.SHORT;else if(o instanceof Uint32Array)d=r.UNSIGNED_INT;else if(o instanceof Int32Array)d=r.INT;else if(o instanceof Int8Array)d=r.BYTE;else if(o instanceof Uint8Array)d=r.UNSIGNED_BYTE;else{if(!(o instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+o);d=r.UNSIGNED_BYTE}return{buffer:h,type:d,bytesPerElement:o.BYTES_PER_ELEMENT,version:s.version,size:c}})(t,n));else if(i.version<t.version){if(i.size!==t.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(s,a,o){let l=a.array,c=a.updateRanges;if(r.bindBuffer(o,s),c.length===0)r.bufferSubData(o,0,l);else{c.sort(((d,u)=>d.start-u.start));let h=0;for(let d=1;d<c.length;d++){let u=c[h],p=c[d];p.start<=u.start+u.count+1?u.count=Math.max(u.count,p.start+p.count-u.start):(++h,c[h]=p)}c.length=h+1;for(let d=0,u=c.length;d<u;d++){let p=c[d];r.bufferSubData(o,p.start*l.BYTES_PER_ELEMENT,l,p.start,p.count)}a.clearUpdateRanges()}a.onUploadCallback()})(i.buffer,t,n),i.version=t.version}}}}var Pe={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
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
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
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
#endif`,common:`#define PI 3.141592653589793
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
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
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
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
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
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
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
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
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
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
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
}`,lights_fragment_begin:`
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
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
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
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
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
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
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
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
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
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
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
}`,distanceRGBA_frag:`#define DISTANCE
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
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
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
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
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
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},ae={common:{diffuse:{value:new ye(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ae}},envmap:{envMap:{value:null},envMapRotation:{value:new Ae},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ae},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ye(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ye(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0},uvTransform:{value:new Ae}},sprite:{diffuse:{value:new ye(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}}},nn={basic:{uniforms:mt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:Pe.meshbasic_vert,fragmentShader:Pe.meshbasic_frag},lambert:{uniforms:mt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new ye(0)}}]),vertexShader:Pe.meshlambert_vert,fragmentShader:Pe.meshlambert_frag},phong:{uniforms:mt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new ye(0)},specular:{value:new ye(1118481)},shininess:{value:30}}]),vertexShader:Pe.meshphong_vert,fragmentShader:Pe.meshphong_frag},standard:{uniforms:mt([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new ye(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Pe.meshphysical_vert,fragmentShader:Pe.meshphysical_frag},toon:{uniforms:mt([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new ye(0)}}]),vertexShader:Pe.meshtoon_vert,fragmentShader:Pe.meshtoon_frag},matcap:{uniforms:mt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:Pe.meshmatcap_vert,fragmentShader:Pe.meshmatcap_frag},points:{uniforms:mt([ae.points,ae.fog]),vertexShader:Pe.points_vert,fragmentShader:Pe.points_frag},dashed:{uniforms:mt([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Pe.linedashed_vert,fragmentShader:Pe.linedashed_frag},depth:{uniforms:mt([ae.common,ae.displacementmap]),vertexShader:Pe.depth_vert,fragmentShader:Pe.depth_frag},normal:{uniforms:mt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:Pe.meshnormal_vert,fragmentShader:Pe.meshnormal_frag},sprite:{uniforms:mt([ae.sprite,ae.fog]),vertexShader:Pe.sprite_vert,fragmentShader:Pe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Pe.background_vert,fragmentShader:Pe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ae}},vertexShader:Pe.backgroundCube_vert,fragmentShader:Pe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Pe.cube_vert,fragmentShader:Pe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Pe.equirect_vert,fragmentShader:Pe.equirect_frag},distanceRGBA:{uniforms:mt([ae.common,ae.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Pe.distanceRGBA_vert,fragmentShader:Pe.distanceRGBA_frag},shadow:{uniforms:mt([ae.lights,ae.fog,{color:{value:new ye(0)},opacity:{value:1}}]),vertexShader:Pe.shadow_vert,fragmentShader:Pe.shadow_frag}};nn.physical={uniforms:mt([nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ae},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ae},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ae},sheen:{value:0},sheenColor:{value:new ye(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ae},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ae},attenuationDistance:{value:0},attenuationColor:{value:new ye(0)},specularColor:{value:new ye(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ae},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ae}}]),vertexShader:Pe.meshphysical_vert,fragmentShader:Pe.meshphysical_frag};var Ka={r:0,b:0,g:0},xi=new Ot,pd=new Ce;function md(r,e,t,n,i,s,a){let o=new ye(0),l,c,h=s===!0?0:1,d=null,u=0,p=null;function f(m){let g=m.isScene===!0?m.background:null;return g&&g.isTexture&&(g=(m.backgroundBlurriness>0?t:e).get(g)),g}function v(m,g){m.getRGB(Ka,Xl(r)),n.buffers.color.setClear(Ka.r,Ka.g,Ka.b,g,a)}return{getClearColor:function(){return o},setClearColor:function(m,g=1){o.set(m),h=g,v(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(m){h=m,v(o,h)},render:function(m){let g=!1,_=f(m);_===null?v(o,h):_&&_.isColor&&(v(_,1),g=!0);let x=r.xr.getEnvironmentBlendMode();x==="additive"?n.buffers.color.setClear(0,0,0,1,a):x==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||g)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))},addToRenderList:function(m,g){let _=f(g);_&&(_.isCubeTexture||_.mapping===$r)?(c===void 0&&(c=new et(new _n(1,1,1),new Mt({name:"BackgroundCubeMaterial",uniforms:vi(nn.backgroundCube.uniforms),vertexShader:nn.backgroundCube.vertexShader,fragmentShader:nn.backgroundCube.fragmentShader,side:vt,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(x,y,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),xi.copy(g.backgroundRotation),xi.x*=-1,xi.y*=-1,xi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),c.material.uniforms.envMap.value=_,c.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=g.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(pd.makeRotationFromEuler(xi)),c.material.toneMapped=Oe.getTransfer(_.colorSpace)!==Ge,d===_&&u===_.version&&p===r.toneMapping||(c.material.needsUpdate=!0,d=_,u=_.version,p=r.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new et(new On(2,2),new Mt({name:"BackgroundMaterial",uniforms:vi(nn.background.uniforms),vertexShader:nn.background.vertexShader,fragmentShader:nn.background.fragmentShader,side:er,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,l.material.toneMapped=Oe.getTransfer(_.colorSpace)!==Ge,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),d===_&&u===_.version&&p===r.toneMapping||(l.material.needsUpdate=!0,d=_,u=_.version,p=r.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){c!==void 0&&(c.geometry.dispose(),c.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}}}function fd(r,e){let t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=c(null),s=i,a=!1;function o(g){return r.bindVertexArray(g)}function l(g){return r.deleteVertexArray(g)}function c(g){let _=[],x=[],y=[];for(let A=0;A<t;A++)_[A]=0,x[A]=0,y[A]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:_,enabledAttributes:x,attributeDivisors:y,object:g,attributes:{},index:null}}function h(){let g=s.newAttributes;for(let _=0,x=g.length;_<x;_++)g[_]=0}function d(g){u(g,0)}function u(g,_){let x=s.newAttributes,y=s.enabledAttributes,A=s.attributeDivisors;x[g]=1,y[g]===0&&(r.enableVertexAttribArray(g),y[g]=1),A[g]!==_&&(r.vertexAttribDivisor(g,_),A[g]=_)}function p(){let g=s.newAttributes,_=s.enabledAttributes;for(let x=0,y=_.length;x<y;x++)_[x]!==g[x]&&(r.disableVertexAttribArray(x),_[x]=0)}function f(g,_,x,y,A,w,P){P===!0?r.vertexAttribIPointer(g,_,x,A,w):r.vertexAttribPointer(g,_,x,y,A,w)}function v(){m(),a=!0,s!==i&&(s=i,o(s.object))}function m(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(g,_,x,y,A){let w=!1,P=(function(N,F,k){let H=k.wireframe===!0,G=n[N.id];G===void 0&&(G={},n[N.id]=G);let j=G[F.id];j===void 0&&(j={},G[F.id]=j);let V=j[H];return V===void 0&&(V=c(r.createVertexArray()),j[H]=V),V})(y,x,_);s!==P&&(s=P,o(s.object)),w=(function(N,F,k,H){let G=s.attributes,j=F.attributes,V=0,Y=k.getAttributes();for(let J in Y)if(Y[J].location>=0){let re=G[J],te=j[J];if(te===void 0&&(J==="instanceMatrix"&&N.instanceMatrix&&(te=N.instanceMatrix),J==="instanceColor"&&N.instanceColor&&(te=N.instanceColor)),re===void 0||re.attribute!==te||te&&re.data!==te.data)return!0;V++}return s.attributesNum!==V||s.index!==H})(g,y,x,A),w&&(function(N,F,k,H){let G={},j=F.attributes,V=0,Y=k.getAttributes();for(let J in Y)if(Y[J].location>=0){let re=j[J];re===void 0&&(J==="instanceMatrix"&&N.instanceMatrix&&(re=N.instanceMatrix),J==="instanceColor"&&N.instanceColor&&(re=N.instanceColor));let te={};te.attribute=re,re&&re.data&&(te.data=re.data),G[J]=te,V++}s.attributes=G,s.attributesNum=V,s.index=H})(g,y,x,A),A!==null&&e.update(A,r.ELEMENT_ARRAY_BUFFER),(w||a)&&(a=!1,(function(N,F,k,H){h();let G=H.attributes,j=k.getAttributes(),V=F.defaultAttributeValues;for(let Y in j){let J=j[Y];if(J.location>=0){let re=G[Y];if(re===void 0&&(Y==="instanceMatrix"&&N.instanceMatrix&&(re=N.instanceMatrix),Y==="instanceColor"&&N.instanceColor&&(re=N.instanceColor)),re!==void 0){let te=re.normalized,fe=re.itemSize,ve=e.get(re);if(ve===void 0)continue;let ee=ve.buffer,se=ve.type,de=ve.bytesPerElement,pe=se===r.INT||se===r.UNSIGNED_INT||re.gpuType===za;if(re.isInterleavedBufferAttribute){let oe=re.data,T=oe.stride,b=re.offset;if(oe.isInstancedInterleavedBuffer){for(let U=0;U<J.locationSize;U++)u(J.location+U,oe.meshPerAttribute);N.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let U=0;U<J.locationSize;U++)d(J.location+U);r.bindBuffer(r.ARRAY_BUFFER,ee);for(let U=0;U<J.locationSize;U++)f(J.location+U,fe/J.locationSize,se,te,T*de,(b+fe/J.locationSize*U)*de,pe)}else{if(re.isInstancedBufferAttribute){for(let oe=0;oe<J.locationSize;oe++)u(J.location+oe,re.meshPerAttribute);N.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let oe=0;oe<J.locationSize;oe++)d(J.location+oe);r.bindBuffer(r.ARRAY_BUFFER,ee);for(let oe=0;oe<J.locationSize;oe++)f(J.location+oe,fe/J.locationSize,se,te,fe*de,fe/J.locationSize*oe*de,pe)}}else if(V!==void 0){let te=V[Y];if(te!==void 0)switch(te.length){case 2:r.vertexAttrib2fv(J.location,te);break;case 3:r.vertexAttrib3fv(J.location,te);break;case 4:r.vertexAttrib4fv(J.location,te);break;default:r.vertexAttrib1fv(J.location,te)}}}}p()})(g,_,x,y),A!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(A).buffer))},reset:v,resetDefaultState:m,dispose:function(){v();for(let g in n){let _=n[g];for(let x in _){let y=_[x];for(let A in y)l(y[A].object),delete y[A];delete _[x]}delete n[g]}},releaseStatesOfGeometry:function(g){if(n[g.id]===void 0)return;let _=n[g.id];for(let x in _){let y=_[x];for(let A in y)l(y[A].object),delete y[A];delete _[x]}delete n[g.id]},releaseStatesOfProgram:function(g){for(let _ in n){let x=n[_];if(x[g.id]===void 0)continue;let y=x[g.id];for(let A in y)l(y[A].object),delete y[A];delete x[g.id]}},initAttributes:h,enableAttribute:d,disableUnusedAttributes:p}}function gd(r,e,t){let n;function i(s,a,o){o!==0&&(r.drawArraysInstanced(n,s,a,o),t.update(a,n,o))}this.setMode=function(s){n=s},this.render=function(s,a){r.drawArrays(n,s,a),t.update(a,n,1)},this.renderInstances=i,this.renderMultiDraw=function(s,a,o){if(o===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,s,0,a,0,o);let l=0;for(let c=0;c<o;c++)l+=a[c];t.update(l,n,1)},this.renderMultiDrawInstances=function(s,a,o,l){if(o===0)return;let c=e.get("WEBGL_multi_draw");if(c===null)for(let h=0;h<s.length;h++)i(s[h],a[h],l[h]);else{c.multiDrawArraysInstancedWEBGL(n,s,0,a,0,l,0,o);let h=0;for(let d=0;d<o;d++)h+=a[d]*l[d];t.update(h,n,1)}}}function _d(r,e,t,n){let i;function s(u){if(u==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";u="mediump"}return u==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=t.precision!==void 0?t.precision:"highp",o=s(a);o!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",o,"instead."),a=o);let l=t.logarithmicDepthBuffer===!0,c=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),h=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),d=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let u=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(u.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:s,textureFormatReadable:function(u){return u===Yt||n.convert(u)===r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(u){let p=u===ir&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(u!==Mn&&n.convert(u)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&u!==qt&&!p)},precision:a,logarithmicDepthBuffer:l,reverseDepthBuffer:c,maxTextures:h,maxVertexTextures:d,maxTextureSize:r.getParameter(r.MAX_TEXTURE_SIZE),maxCubemapSize:r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),maxAttributes:r.getParameter(r.MAX_VERTEX_ATTRIBS),maxVertexUniforms:r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),maxVaryings:r.getParameter(r.MAX_VARYING_VECTORS),maxFragmentUniforms:r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),vertexTextures:d>0,maxSamples:r.getParameter(r.MAX_SAMPLES)}}function vd(r){let e=this,t=null,n=0,i=!1,s=!1,a=new Qt,o=new Ae,l={value:null,needsUpdate:!1};function c(h,d,u,p){let f=h!==null?h.length:0,v=null;if(f!==0){if(v=l.value,p!==!0||v===null){let m=u+4*f,g=d.matrixWorldInverse;o.getNormalMatrix(g),(v===null||v.length<m)&&(v=new Float32Array(m));for(let _=0,x=u;_!==f;++_,x+=4)a.copy(h[_]).applyMatrix4(g,o),a.normal.toArray(v,x),v[x+3]=a.constant}l.value=v,l.needsUpdate=!0}return e.numPlanes=f,e.numIntersection=0,v}this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let u=h.length!==0||d||n!==0||i;return i=d,n=h.length,u},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){t=c(h,d,0)},this.setState=function(h,d,u){let p=h.clippingPlanes,f=h.clipIntersection,v=h.clipShadows,m=r.get(h);if(!i||p===null||p.length===0||s&&!v)s?c(null):(function(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0})();else{let g=s?0:n,_=4*g,x=m.clippingState||null;l.value=x,x=c(p,d,_,u);for(let y=0;y!==_;++y)x[y]=t[y];m.clippingState=x,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=g}}}function xd(r){let e=new WeakMap;function t(i,s){return s===Fa?i.mapping=di:s===Oa&&(i.mapping=pi),i}function n(i){let s=i.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(i){if(i&&i.isTexture){let s=i.mapping;if(s===Fa||s===Oa){if(e.has(i))return t(e.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new Ks(a.height);return o.fromEquirectangularTexture(r,i),e.set(i,o),i.addEventListener("dispose",n),t(o.texture,i.mapping)}return null}}}return i},dispose:function(){e=new WeakMap}}}var gh=[.125,.215,.35,.446,.526,.582],es=20,Zl=new ui,_h=new ye,Jl=null,Kl=0,$l=0,Ql=!1,Mi=(1+Math.sqrt(5))/2,sr=1/Mi,vh=[new E(-Mi,sr,0),new E(Mi,sr,0),new E(-sr,0,Mi),new E(sr,0,Mi),new E(0,Mi,-sr),new E(0,Mi,sr),new E(-1,1,-1),new E(1,1,-1),new E(-1,1,1),new E(1,1,1)],eo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){Jl=this._renderer.getRenderTarget(),Kl=this._renderer.getActiveCubeFace(),$l=this._renderer.getActiveMipmapLevel(),Ql=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Jl,Kl,$l),this._renderer.xr.enabled=Ql,e.scissorTest=!1,$a(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===di||e.mapping===pi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Jl=this._renderer.getRenderTarget(),Kl=this._renderer.getActiveCubeFace(),$l=this._renderer.getActiveMipmapLevel(),Ql=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:en,minFilter:en,generateMipmaps:!1,type:ir,format:Yt,colorSpace:ti,depthBuffer:!1},i=xh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xh(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=(function(a){let o=[],l=[],c=[],h=a,d=a-4+1+gh.length;for(let u=0;u<d;u++){let p=Math.pow(2,h);l.push(p);let f=1/p;u>a-4?f=gh[u-a+4-1]:u===0&&(f=0),c.push(f);let v=1/(p-2),m=-v,g=1+v,_=[m,m,g,m,g,g,m,m,g,g,m,g],x=6,y=6,A=3,w=2,P=1,N=new Float32Array(A*y*x),F=new Float32Array(w*y*x),k=new Float32Array(P*y*x);for(let G=0;G<x;G++){let j=G%3*2/3-1,V=G>2?0:-1,Y=[j,V,0,j+2/3,V,0,j+2/3,V+1,0,j,V,0,j+2/3,V+1,0,j,V+1,0];N.set(Y,A*y*G),F.set(_,w*y*G);let J=[G,G,G,G,G,G];k.set(J,P*y*G)}let H=new Ke;H.setAttribute("position",new ct(N,A)),H.setAttribute("uv",new ct(F,w)),H.setAttribute("faceIndex",new ct(k,P)),o.push(H),h>4&&h--}return{lodPlanes:o,sizeLods:l,sigmas:c}})(s)),this._blurMaterial=(function(a,o,l){let c=new Float32Array(es),h=new E(0,1,0);return new Mt({name:"SphericalGaussianBlur",defines:{n:es,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/l,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:c},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:h}},vertexShader:cc(),fragmentShader:`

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
		`,blending:zn,depthTest:!1,depthWrite:!1})})(s,e,t)}return i}_compileMaterial(e){let t=new et(this._lodPlanes[0],e);this._renderer.compile(t,Zl)}_sceneToCubeUV(e,t,n,i){let s=new pt(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],l=this._renderer,c=l.autoClear,h=l.toneMapping;l.getClearColor(_h),l.toneMapping=yn,l.autoClear=!1;let d=new ri({name:"PMREM.Background",side:vt,depthWrite:!1,depthTest:!1}),u=new et(new _n,d),p=!1,f=e.background;f?f.isColor&&(d.color.copy(f),e.background=null,p=!0):(d.color.copy(_h),p=!0);for(let v=0;v<6;v++){let m=v%3;m===0?(s.up.set(0,a[v],0),s.lookAt(o[v],0,0)):m===1?(s.up.set(0,0,a[v]),s.lookAt(0,o[v],0)):(s.up.set(0,a[v],0),s.lookAt(0,0,o[v]));let g=this._cubeSize;$a(i,m*g,v>2?g:0,g,g),l.setRenderTarget(i),p&&l.render(u,s),l.render(e,s)}u.geometry.dispose(),u.material.dispose(),l.toneMapping=h,l.autoClear=c,e.background=f}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===di||e.mapping===pi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=yh());let s=i?this._cubemapMaterial:this._equirectMaterial,a=new et(this._lodPlanes[0],s);s.uniforms.envMap.value=e;let o=this._cubeSize;$a(t,0,0,3*o,2*o),n.setRenderTarget(t),n.render(a,Zl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let i=this._lodPlanes.length;for(let s=1;s<i;s++){let a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=vh[(i-s-1)%vh.length];this._blur(e,s-1,s,a,o)}t.autoClear=n}_blur(e,t,n,i,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=new et(this._lodPlanes[i],c),d=c.uniforms,u=this._sizeLods[n]-1,p=isFinite(s)?Math.PI/(2*u):2*Math.PI/39,f=s/p,v=isFinite(s)?1+Math.floor(3*f):es;v>es&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${v} samples when the maximum is set to 20`);let m=[],g=0;for(let y=0;y<es;++y){let A=y/f,w=Math.exp(-A*A/2);m.push(w),y===0?g+=w:y<v&&(g+=2*w)}for(let y=0;y<m.length;y++)m[y]=m[y]/g;d.envMap.value=e.texture,d.samples.value=v,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:_}=this;d.dTheta.value=p,d.mipInt.value=_-n;let x=this._sizeLods[i];$a(t,3*x*(i>_-4?i-_+4:0),4*(this._cubeSize-x),3*x,2*x),l.setRenderTarget(t),l.render(h,Zl)}};function xh(r,e,t){let n=new Ut(r,e,t);return n.texture.mapping=$r,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function $a(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function yh(){return new Mt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:cc(),fragmentShader:`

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
		`,blending:zn,depthTest:!1,depthWrite:!1})}function Mh(){return new Mt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:cc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function cc(){return`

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
	`}function yd(r){let e=new WeakMap,t=null;function n(i){let s=i.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(i){if(i&&i.isTexture){let s=i.mapping,a=s===Fa||s===Oa,o=s===di||s===pi;if(a||o){let l=e.get(i),c=l!==void 0?l.texture.pmremVersion:0;if(i.isRenderTargetTexture&&i.pmremVersion!==c)return t===null&&(t=new eo(r)),l=a?t.fromEquirectangular(i,l):t.fromCubemap(i,l),l.texture.pmremVersion=i.pmremVersion,e.set(i,l),l.texture;if(l!==void 0)return l.texture;{let h=i.image;return a&&h&&h.height>0||o&&h&&(function(d){let u=0,p=6;for(let f=0;f<p;f++)d[f]!==void 0&&u++;return u===p})(h)?(t===null&&(t=new eo(r)),l=a?t.fromEquirectangular(i):t.fromCubemap(i),l.texture.pmremVersion=i.pmremVersion,e.set(i,l),i.addEventListener("dispose",n),l.texture):null}}}return i},dispose:function(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}}}function Md(r){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&_i("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Sd(r,e,t,n){let i={},s=new WeakMap;function a(l){let c=l.target;c.index!==null&&e.remove(c.index);for(let d in c.attributes)e.remove(c.attributes[d]);c.removeEventListener("dispose",a),delete i[c.id];let h=s.get(c);h&&(e.remove(h),s.delete(c)),n.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,t.memory.geometries--}function o(l){let c=[],h=l.index,d=l.attributes.position,u=0;if(h!==null){let v=h.array;u=h.version;for(let m=0,g=v.length;m<g;m+=3){let _=v[m+0],x=v[m+1],y=v[m+2];c.push(_,x,x,y,y,_)}}else{if(d===void 0)return;{let v=d.array;u=d.version;for(let m=0,g=v.length/3-1;m<g;m+=3){let _=m+0,x=m+1,y=m+2;c.push(_,x,x,y,y,_)}}}let p=new(Wl(c)?Pr:Rr)(c,1);p.version=u;let f=s.get(l);f&&e.remove(f),s.set(l,p)}return{get:function(l,c){return i[c.id]===!0||(c.addEventListener("dispose",a),i[c.id]=!0,t.memory.geometries++),c},update:function(l){let c=l.attributes;for(let h in c)e.update(c[h],r.ARRAY_BUFFER)},getWireframeAttribute:function(l){let c=s.get(l);if(c){let h=l.index;h!==null&&c.version<h.version&&o(l)}else o(l);return s.get(l)}}}function bd(r,e,t){let n,i,s;function a(o,l,c){c!==0&&(r.drawElementsInstanced(n,l,i,o*s,c),t.update(l,n,c))}this.setMode=function(o){n=o},this.setIndex=function(o){i=o.type,s=o.bytesPerElement},this.render=function(o,l){r.drawElements(n,l,i,o*s),t.update(l,n,1)},this.renderInstances=a,this.renderMultiDraw=function(o,l,c){if(c===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,l,0,i,o,0,c);let h=0;for(let d=0;d<c;d++)h+=l[d];t.update(h,n,1)},this.renderMultiDrawInstances=function(o,l,c,h){if(c===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let u=0;u<o.length;u++)a(o[u]/s,l[u],h[u]);else{d.multiDrawElementsInstancedWEBGL(n,l,0,i,o,0,h,0,c);let u=0;for(let p=0;p<c;p++)u+=l[p]*h[p];t.update(u,n,1)}}}function Td(r){let e={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:e,programs:null,autoReset:!0,reset:function(){e.calls=0,e.triangles=0,e.points=0,e.lines=0},update:function(t,n,i){switch(e.calls++,n){case r.TRIANGLES:e.triangles+=i*(t/3);break;case r.LINES:e.lines+=i*(t/2);break;case r.LINE_STRIP:e.lines+=i*(t-1);break;case r.LINE_LOOP:e.lines+=i*t;break;case r.POINTS:e.points+=i*t;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",n)}}}}function wd(r,e,t){let n=new WeakMap,i=new qe;return{update:function(s,a,o){let l=s.morphTargetInfluences,c=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=c!==void 0?c.length:0,d=n.get(a);if(d===void 0||d.count!==h){let N=function(){w.dispose(),n.delete(a),a.removeEventListener("dispose",N)};d!==void 0&&d.texture.dispose();let u=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,f=a.morphAttributes.color!==void 0,v=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],g=a.morphAttributes.color||[],_=0;u===!0&&(_=1),p===!0&&(_=2),f===!0&&(_=3);let x=a.attributes.position.count*_,y=1;x>e.maxTextureSize&&(y=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let A=new Float32Array(x*y*4*h),w=new Ar(A,x,y,h);w.type=qt,w.needsUpdate=!0;let P=4*_;for(let F=0;F<h;F++){let k=v[F],H=m[F],G=g[F],j=x*y*4*F;for(let V=0;V<k.count;V++){let Y=V*P;u===!0&&(i.fromBufferAttribute(k,V),A[j+Y+0]=i.x,A[j+Y+1]=i.y,A[j+Y+2]=i.z,A[j+Y+3]=0),p===!0&&(i.fromBufferAttribute(H,V),A[j+Y+4]=i.x,A[j+Y+5]=i.y,A[j+Y+6]=i.z,A[j+Y+7]=0),f===!0&&(i.fromBufferAttribute(G,V),A[j+Y+8]=i.x,A[j+Y+9]=i.y,A[j+Y+10]=i.z,A[j+Y+11]=G.itemSize===4?i.w:1)}}d={count:h,texture:w,size:new ie(x,y)},n.set(a,d),a.addEventListener("dispose",N)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)o.getUniforms().setValue(r,"morphTexture",s.morphTexture,t);else{let u=0;for(let f=0;f<l.length;f++)u+=l[f];let p=a.morphTargetsRelative?1:1-u;o.getUniforms().setValue(r,"morphTargetBaseInfluence",p),o.getUniforms().setValue(r,"morphTargetInfluences",l)}o.getUniforms().setValue(r,"morphTargetsTexture",d.texture,t),o.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}}}function Ed(r,e,t,n){let i=new WeakMap;function s(a){let o=a.target;o.removeEventListener("dispose",s),t.remove(o.instanceMatrix),o.instanceColor!==null&&t.remove(o.instanceColor)}return{update:function(a){let o=n.render.frame,l=a.geometry,c=e.get(a,l);if(i.get(c)!==o&&(e.update(c),i.set(c,o)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),i.get(a)!==o&&(t.update(a.instanceMatrix,r.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,r.ARRAY_BUFFER),i.set(a,o))),a.isSkinnedMesh){let h=a.skeleton;i.get(h)!==o&&(h.update(),i.set(h,o))}return c},dispose:function(){i=new WeakMap}}}var Gh=new yt,Sh=new oi(1,1),kh=new Ar,Vh=new Zs,Hh=new Ir,bh=[],Th=[],wh=new Float32Array(16),Eh=new Float32Array(9),Ah=new Float32Array(4);function or(r,e,t){let n=r[0];if(n<=0||n>0)return r;let i=e*t,s=bh[i];if(s===void 0&&(s=new Float32Array(i),bh[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function rt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function st(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function no(r,e){let t=Th[e];t===void 0&&(t=new Int32Array(e),Th[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Ad(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Cd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(rt(t,e))return;r.uniform2fv(this.addr,e),st(t,e)}}function Rd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)t[0]===e.r&&t[1]===e.g&&t[2]===e.b||(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(rt(t,e))return;r.uniform3fv(this.addr,e),st(t,e)}}function Pd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(rt(t,e))return;r.uniform4fv(this.addr,e),st(t,e)}}function Id(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(rt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),st(t,e)}else{if(rt(t,n))return;Ah.set(n),r.uniformMatrix2fv(this.addr,!1,Ah),st(t,n)}}function Ld(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(rt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),st(t,e)}else{if(rt(t,n))return;Eh.set(n),r.uniformMatrix3fv(this.addr,!1,Eh),st(t,n)}}function Dd(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(rt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),st(t,e)}else{if(rt(t,n))return;wh.set(n),r.uniformMatrix4fv(this.addr,!1,wh),st(t,n)}}function Ud(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Nd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(rt(t,e))return;r.uniform2iv(this.addr,e),st(t,e)}}function Fd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(rt(t,e))return;r.uniform3iv(this.addr,e),st(t,e)}}function Od(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(rt(t,e))return;r.uniform4iv(this.addr,e),st(t,e)}}function Bd(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function zd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(rt(t,e))return;r.uniform2uiv(this.addr,e),st(t,e)}}function Gd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(rt(t,e))return;r.uniform3uiv(this.addr,e),st(t,e)}}function kd(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(rt(t,e))return;r.uniform4uiv(this.addr,e),st(t,e)}}function Vd(r,e,t){let n=this.cache,i=t.allocateTextureUnit(),s;n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),this.type===r.SAMPLER_2D_SHADOW?(Sh.compareFunction=Vl,s=Sh):s=Gh,t.setTexture2D(e||s,i)}function Hd(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Vh,i)}function Wd(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||Hh,i)}function Xd(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||kh,i)}function jd(r,e){r.uniform1fv(this.addr,e)}function qd(r,e){let t=or(e,this.size,2);r.uniform2fv(this.addr,t)}function Yd(r,e){let t=or(e,this.size,3);r.uniform3fv(this.addr,t)}function Zd(r,e){let t=or(e,this.size,4);r.uniform4fv(this.addr,t)}function Jd(r,e){let t=or(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function Kd(r,e){let t=or(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function $d(r,e){let t=or(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function Qd(r,e){r.uniform1iv(this.addr,e)}function e0(r,e){r.uniform2iv(this.addr,e)}function t0(r,e){r.uniform3iv(this.addr,e)}function n0(r,e){r.uniform4iv(this.addr,e)}function i0(r,e){r.uniform1uiv(this.addr,e)}function r0(r,e){r.uniform2uiv(this.addr,e)}function s0(r,e){r.uniform3uiv(this.addr,e)}function a0(r,e){r.uniform4uiv(this.addr,e)}function o0(r,e,t){let n=this.cache,i=e.length,s=no(t,i);rt(n,s)||(r.uniform1iv(this.addr,s),st(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||Gh,s[a])}function l0(r,e,t){let n=this.cache,i=e.length,s=no(t,i);rt(n,s)||(r.uniform1iv(this.addr,s),st(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Vh,s[a])}function c0(r,e,t){let n=this.cache,i=e.length,s=no(t,i);rt(n,s)||(r.uniform1iv(this.addr,s),st(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||Hh,s[a])}function h0(r,e,t){let n=this.cache,i=e.length,s=no(t,i);rt(n,s)||(r.uniform1iv(this.addr,s),st(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||kh,s[a])}var tc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=(function(i){switch(i){case 5126:return Ad;case 35664:return Cd;case 35665:return Rd;case 35666:return Pd;case 35674:return Id;case 35675:return Ld;case 35676:return Dd;case 5124:case 35670:return Ud;case 35667:case 35671:return Nd;case 35668:case 35672:return Fd;case 35669:case 35673:return Od;case 5125:return Bd;case 36294:return zd;case 36295:return Gd;case 36296:return kd;case 35678:case 36198:case 36298:case 36306:case 35682:return Vd;case 35679:case 36299:case 36307:return Hd;case 35680:case 36300:case 36308:case 36293:return Wd;case 36289:case 36303:case 36311:case 36292:return Xd}})(t.type)}},nc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=(function(i){switch(i){case 5126:return jd;case 35664:return qd;case 35665:return Yd;case 35666:return Zd;case 35674:return Jd;case 35675:return Kd;case 35676:return $d;case 5124:case 35670:return Qd;case 35667:case 35671:return e0;case 35668:case 35672:return t0;case 35669:case 35673:return n0;case 5125:return i0;case 36294:return r0;case 36295:return s0;case 36296:return a0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return l0;case 35680:case 36300:case 36308:case 36293:return c0;case 36289:case 36303:case 36311:case 36292:return h0}})(t.type)}},ic=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let s=0,a=i.length;s!==a;++s){let o=i[s];o.setValue(e,t[o.id],n)}}},ec=/(\w+)(\])?(\[|\.)?/g;function Ch(r,e){r.seq.push(e),r.map[e.id]=e}function u0(r,e,t){let n=r.name,i=n.length;for(ec.lastIndex=0;;){let s=ec.exec(n),a=ec.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o|=0),c===void 0||c==="["&&a+2===i){Ch(t,c===void 0?new tc(o,r,e):new nc(o,r,e));break}{let h=t.map[o];h===void 0&&(h=new ic(o),Ch(t,h)),t=h}}}var ar=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let s=e.getActiveUniform(t,i);u0(s,e.getUniformLocation(t,s.name),this)}}setValue(e,t,n,i){let s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,s=e.length;i!==s;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function Rh(r,e,t){let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}var d0=0,Ph=new Ae;function Ih(r,e,t){let n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";let s=/ERROR: 0:(\d+)/.exec(i);if(s){let a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+(function(o,l){let c=o.split(`
`),h=[],d=Math.max(l-6,0),u=Math.min(l+6,c.length);for(let p=d;p<u;p++){let f=p+1;h.push(`${f===l?">":" "} ${f}: ${c[p]}`)}return h.join(`
`)})(r.getShaderSource(e),a)}return i}function p0(r,e){let t=(function(n){Oe._getMatrix(Ph,Oe.workingColorSpace,n);let i=`mat3( ${Ph.elements.map((s=>s.toFixed(4)))} )`;switch(Oe.getTransfer(n)){case br:return[i,"LinearTransferOETF"];case Ge:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[i,"LinearTransferOETF"]}})(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function m0(r,e){let t;switch(e){case O1:t="Linear";break;case B1:t="Reinhard";break;case z1:t="Cineon";break;case G1:t="ACESFilmic";break;case V1:t="AgX";break;case H1:t="Neutral";break;case k1:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Qa=new E;function f0(){return Oe.getLuminanceCoefficients(Qa),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${Qa.x.toFixed(4)}, ${Qa.y.toFixed(4)}, ${Qa.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ts(r){return r!==""}function Lh(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Dh(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var g0=/^[ \t]*#include +<([\w\d./]+)>/gm;function rc(r){return r.replace(g0,v0)}var _0=new Map;function v0(r,e){let t=Pe[e];if(t===void 0){let n=_0.get(e);if(n===void 0)throw new Error("Can not resolve #include <"+e+">");t=Pe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n)}return rc(t)}var x0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uh(r){return r.replace(x0,y0)}function y0(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function Nh(r){let e=`precision ${r.precision} float;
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
#define LOW_PRECISION`),e}function M0(r,e,t,n){let i=r.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=(function(H){let G="SHADOWMAP_TYPE_BASIC";return H.shadowMapType===Zr?G="SHADOWMAP_TYPE_PCF":H.shadowMapType===p1?G="SHADOWMAP_TYPE_PCF_SOFT":H.shadowMapType===tn&&(G="SHADOWMAP_TYPE_VSM"),G})(t),c=(function(H){let G="ENVMAP_TYPE_CUBE";if(H.envMap)switch(H.envMapMode){case di:case pi:G="ENVMAP_TYPE_CUBE";break;case $r:G="ENVMAP_TYPE_CUBE_UV"}return G})(t),h=(function(H){let G="ENVMAP_MODE_REFLECTION";return H.envMap&&H.envMapMode===pi&&(G="ENVMAP_MODE_REFRACTION"),G})(t),d=(function(H){let G="ENVMAP_BLENDING_NONE";if(H.envMap)switch(H.combine){case U1:G="ENVMAP_BLENDING_MULTIPLY";break;case N1:G="ENVMAP_BLENDING_MIX";break;case F1:G="ENVMAP_BLENDING_ADD"}return G})(t),u=(function(H){let G=H.envMapCubeUVHeight;if(G===null)return null;let j=Math.log2(G)-2,V=1/G;return{texelWidth:1/(3*Math.max(Math.pow(2,j),112)),texelHeight:V,maxMip:j}})(t),p=(function(H){return[H.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",H.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ts).join(`
`)})(t),f=(function(H){let G=[];for(let j in H){let V=H[j];V!==!1&&G.push("#define "+j+" "+V)}return G.join(`
`)})(s),v=i.createProgram(),m,g,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(ts).join(`
`),m.length>0&&(m+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(ts).join(`
`),g.length>0&&(g+=`
`)):(m=[Nh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ts).join(`
`),g=[Nh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==yn?"#define TONE_MAPPING":"",t.toneMapping!==yn?Pe.tonemapping_pars_fragment:"",t.toneMapping!==yn?m0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Pe.colorspace_pars_fragment,p0("linearToOutputTexel",t.outputColorSpace),f0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ts).join(`
`)),a=rc(a),a=Lh(a,t),a=Dh(a,t),o=rc(o),o=Lh(o,t),o=Dh(o,t),a=Uh(a),o=Uh(o),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,g=["#define varying in",t.glslVersion===Hl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Hl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let x=_+m+a,y=_+g+o,A=Rh(i,i.VERTEX_SHADER,x),w=Rh(i,i.FRAGMENT_SHADER,y);function P(H){if(r.debug.checkShaderErrors){let G=i.getProgramInfoLog(v).trim(),j=i.getShaderInfoLog(A).trim(),V=i.getShaderInfoLog(w).trim(),Y=!0,J=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(Y=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,v,A,w);else{let re=Ih(i,A,"vertex"),te=Ih(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+H.name+`
Material Type: `+H.type+`

Program Info Log: `+G+`
`+re+`
`+te)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):j!==""&&V!==""||(J=!1);J&&(H.diagnostics={runnable:Y,programLog:G,vertexShader:{log:j,prefix:m},fragmentShader:{log:V,prefix:g}})}i.deleteShader(A),i.deleteShader(w),N=new ar(i,v),F=(function(G,j){let V={},Y=G.getProgramParameter(j,G.ACTIVE_ATTRIBUTES);for(let J=0;J<Y;J++){let re=G.getActiveAttrib(j,J),te=re.name,fe=1;re.type===G.FLOAT_MAT2&&(fe=2),re.type===G.FLOAT_MAT3&&(fe=3),re.type===G.FLOAT_MAT4&&(fe=4),V[te]={type:re.type,location:G.getAttribLocation(j,te),locationSize:fe}}return V})(i,v)}let N,F;i.attachShader(v,A),i.attachShader(v,w),t.index0AttributeName!==void 0?i.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v),this.getUniforms=function(){return N===void 0&&P(this),N},this.getAttributes=function(){return F===void 0&&P(this),F};let k=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return k===!1&&(k=i.getProgramParameter(v,37297)),k},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=d0++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=A,this.fragmentShader=w,this}var S0=0,sc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ac(e),t.set(e,n)),n}},ac=class{constructor(e){this.id=S0++,this.code=e,this.usedTimes=0}};function b0(r,e,t,n,i,s,a){let o=new Cr,l=new sc,c=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures,p=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(m){return c.add(m),m===0?"uv":`uv${m}`}return{getParameters:function(m,g,_,x,y){let A=x.fog,w=y.geometry,P=m.isMeshStandardMaterial?x.environment:null,N=(m.isMeshStandardMaterial?t:e).get(m.envMap||P),F=N&&N.mapping===$r?N.image.height:null,k=f[m.type];m.precision!==null&&(p=i.getMaxPrecision(m.precision),p!==m.precision&&console.warn("THREE.WebGLProgram.getParameters:",m.precision,"not supported, using",p,"instead."));let H=w.morphAttributes.position||w.morphAttributes.normal||w.morphAttributes.color,G=H!==void 0?H.length:0,j,V,Y,J,re=0;if(w.morphAttributes.position!==void 0&&(re=1),w.morphAttributes.normal!==void 0&&(re=2),w.morphAttributes.color!==void 0&&(re=3),k){let ur=nn[k];j=ur.vertexShader,V=ur.fragmentShader}else j=m.vertexShader,V=m.fragmentShader,l.update(m),Y=l.getVertexShaderID(m),J=l.getFragmentShaderID(m);let te=r.getRenderTarget(),fe=r.state.buffers.depth.getReversed(),ve=y.isInstancedMesh===!0,ee=y.isBatchedMesh===!0,se=!!m.map,de=!!m.matcap,pe=!!N,oe=!!m.aoMap,T=!!m.lightMap,b=!!m.bumpMap,U=!!m.normalMap,L=!!m.displacementMap,C=!!m.emissiveMap,I=!!m.metalnessMap,M=!!m.roughnessMap,R=m.anisotropy>0,B=m.clearcoat>0,$=m.dispersion>0,O=m.iridescence>0,Z=m.sheen>0,q=m.transmission>0,Q=R&&!!m.anisotropyMap,he=B&&!!m.clearcoatMap,le=B&&!!m.clearcoatNormalMap,ge=B&&!!m.clearcoatRoughnessMap,Me=O&&!!m.iridescenceMap,Be=O&&!!m.iridescenceThicknessMap,Ue=Z&&!!m.sheenColorMap,_e=Z&&!!m.sheenRoughnessMap,ze=!!m.specularMap,He=!!m.specularColorMap,Ze=!!m.specularIntensityMap,me=q&&!!m.transmissionMap,Ne=q&&!!m.thicknessMap,Ve=!!m.gradientMap,wi=!!m.alphaMap,ms=m.alphaTest>0,zt=!!m.alphaHash,Jt=!!m.extensions,Wn=yn;m.toneMapped&&(te!==null&&te.isXRRenderTarget!==!0||(Wn=r.toneMapping));let D={shaderID:k,shaderType:m.type,shaderName:m.name,vertexShader:j,fragmentShader:V,defines:m.defines,customVertexShaderID:Y,customFragmentShaderID:J,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:p,batching:ee,batchingColor:ee&&y._colorsTexture!==null,instancing:ve,instancingColor:ve&&y.instanceColor!==null,instancingMorph:ve&&y.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:te===null?r.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:ti,alphaToCoverage:!!m.alphaToCoverage,map:se,matcap:de,envMap:pe,envMapMode:pe&&N.mapping,envMapCubeUVHeight:F,aoMap:oe,lightMap:T,bumpMap:b,normalMap:U,displacementMap:u&&L,emissiveMap:C,normalMapObjectSpace:U&&m.normalMapType===Q1,normalMapTangentSpace:U&&m.normalMapType===$1,metalnessMap:I,roughnessMap:M,anisotropy:R,anisotropyMap:Q,clearcoat:B,clearcoatMap:he,clearcoatNormalMap:le,clearcoatRoughnessMap:ge,dispersion:$,iridescence:O,iridescenceMap:Me,iridescenceThicknessMap:Be,sheen:Z,sheenColorMap:Ue,sheenRoughnessMap:_e,specularMap:ze,specularColorMap:He,specularIntensityMap:Ze,transmission:q,transmissionMap:me,thicknessMap:Ne,gradientMap:Ve,opaque:m.transparent===!1&&m.blending===Jr&&m.alphaToCoverage===!1,alphaMap:wi,alphaTest:ms,alphaHash:zt,combine:m.combine,mapUv:se&&v(m.map.channel),aoMapUv:oe&&v(m.aoMap.channel),lightMapUv:T&&v(m.lightMap.channel),bumpMapUv:b&&v(m.bumpMap.channel),normalMapUv:U&&v(m.normalMap.channel),displacementMapUv:L&&v(m.displacementMap.channel),emissiveMapUv:C&&v(m.emissiveMap.channel),metalnessMapUv:I&&v(m.metalnessMap.channel),roughnessMapUv:M&&v(m.roughnessMap.channel),anisotropyMapUv:Q&&v(m.anisotropyMap.channel),clearcoatMapUv:he&&v(m.clearcoatMap.channel),clearcoatNormalMapUv:le&&v(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&v(m.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&v(m.iridescenceMap.channel),iridescenceThicknessMapUv:Be&&v(m.iridescenceThicknessMap.channel),sheenColorMapUv:Ue&&v(m.sheenColorMap.channel),sheenRoughnessMapUv:_e&&v(m.sheenRoughnessMap.channel),specularMapUv:ze&&v(m.specularMap.channel),specularColorMapUv:He&&v(m.specularColorMap.channel),specularIntensityMapUv:Ze&&v(m.specularIntensityMap.channel),transmissionMapUv:me&&v(m.transmissionMap.channel),thicknessMapUv:Ne&&v(m.thicknessMap.channel),alphaMapUv:wi&&v(m.alphaMap.channel),vertexTangents:!!w.attributes.tangent&&(U||R),vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!w.attributes.color&&w.attributes.color.itemSize===4,pointsUvs:y.isPoints===!0&&!!w.attributes.uv&&(se||wi),fog:!!A,useFog:m.fog===!0,fogExp2:!!A&&A.isFogExp2,flatShading:m.flatShading===!0,sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:fe,skinning:y.isSkinnedMesh===!0,morphTargets:w.morphAttributes.position!==void 0,morphNormals:w.morphAttributes.normal!==void 0,morphColors:w.morphAttributes.color!==void 0,morphTargetsCount:G,morphTextureStride:re,numDirLights:g.directional.length,numPointLights:g.point.length,numSpotLights:g.spot.length,numSpotLightMaps:g.spotLightMap.length,numRectAreaLights:g.rectArea.length,numHemiLights:g.hemi.length,numDirLightShadows:g.directionalShadowMap.length,numPointLightShadows:g.pointShadowMap.length,numSpotLightShadows:g.spotShadowMap.length,numSpotLightShadowsWithMaps:g.numSpotLightShadowsWithMaps,numLightProbes:g.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:m.dithering,shadowMapEnabled:r.shadowMap.enabled&&_.length>0,shadowMapType:r.shadowMap.type,toneMapping:Wn,decodeVideoTexture:se&&m.map.isVideoTexture===!0&&Oe.getTransfer(m.map.colorSpace)===Ge,decodeVideoTextureEmissive:C&&m.emissiveMap.isVideoTexture===!0&&Oe.getTransfer(m.emissiveMap.colorSpace)===Ge,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Bt,flipSided:m.side===vt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Jt&&m.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Jt&&m.extensions.multiDraw===!0||ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return D.vertexUv1s=c.has(1),D.vertexUv2s=c.has(2),D.vertexUv3s=c.has(3),c.clear(),D},getProgramCacheKey:function(m){let g=[];if(m.shaderID?g.push(m.shaderID):(g.push(m.customVertexShaderID),g.push(m.customFragmentShaderID)),m.defines!==void 0)for(let _ in m.defines)g.push(_),g.push(m.defines[_]);return m.isRawShaderMaterial===!1&&((function(_,x){_.push(x.precision),_.push(x.outputColorSpace),_.push(x.envMapMode),_.push(x.envMapCubeUVHeight),_.push(x.mapUv),_.push(x.alphaMapUv),_.push(x.lightMapUv),_.push(x.aoMapUv),_.push(x.bumpMapUv),_.push(x.normalMapUv),_.push(x.displacementMapUv),_.push(x.emissiveMapUv),_.push(x.metalnessMapUv),_.push(x.roughnessMapUv),_.push(x.anisotropyMapUv),_.push(x.clearcoatMapUv),_.push(x.clearcoatNormalMapUv),_.push(x.clearcoatRoughnessMapUv),_.push(x.iridescenceMapUv),_.push(x.iridescenceThicknessMapUv),_.push(x.sheenColorMapUv),_.push(x.sheenRoughnessMapUv),_.push(x.specularMapUv),_.push(x.specularColorMapUv),_.push(x.specularIntensityMapUv),_.push(x.transmissionMapUv),_.push(x.thicknessMapUv),_.push(x.combine),_.push(x.fogExp2),_.push(x.sizeAttenuation),_.push(x.morphTargetsCount),_.push(x.morphAttributeCount),_.push(x.numDirLights),_.push(x.numPointLights),_.push(x.numSpotLights),_.push(x.numSpotLightMaps),_.push(x.numHemiLights),_.push(x.numRectAreaLights),_.push(x.numDirLightShadows),_.push(x.numPointLightShadows),_.push(x.numSpotLightShadows),_.push(x.numSpotLightShadowsWithMaps),_.push(x.numLightProbes),_.push(x.shadowMapType),_.push(x.toneMapping),_.push(x.numClippingPlanes),_.push(x.numClipIntersection),_.push(x.depthPacking)})(g,m),(function(_,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),_.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),_.push(o.mask)})(g,m),g.push(r.outputColorSpace)),g.push(m.customProgramCacheKey),g.join()},getUniforms:function(m){let g=f[m.type],_;if(g){let x=nn[g];_=dh.clone(x.uniforms)}else _=m.uniforms;return _},acquireProgram:function(m,g){let _;for(let x=0,y=h.length;x<y;x++){let A=h[x];if(A.cacheKey===g){_=A,++_.usedTimes;break}}return _===void 0&&(_=new M0(r,g,m,s),h.push(_)),_},releaseProgram:function(m){if(--m.usedTimes==0){let g=h.indexOf(m);h[g]=h[h.length-1],h.pop(),m.destroy()}},releaseShaderCache:function(m){l.remove(m)},programs:h,dispose:function(){l.dispose()}}}function T0(){let r=new WeakMap;return{has:function(e){return r.has(e)},get:function(e){let t=r.get(e);return t===void 0&&(t={},r.set(e,t)),t},remove:function(e){r.delete(e)},update:function(e,t,n){r.get(e)[t]=n},dispose:function(){r=new WeakMap}}}function w0(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Fh(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Oh(){let r=[],e=0,t=[],n=[],i=[];function s(a,o,l,c,h,d){let u=r[e];return u===void 0?(u={id:a.id,object:a,geometry:o,material:l,groupOrder:c,renderOrder:a.renderOrder,z:h,group:d},r[e]=u):(u.id=a.id,u.object=a,u.geometry=o,u.material=l,u.groupOrder=c,u.renderOrder=a.renderOrder,u.z=h,u.group=d),e++,u}return{opaque:t,transmissive:n,transparent:i,init:function(){e=0,t.length=0,n.length=0,i.length=0},push:function(a,o,l,c,h,d){let u=s(a,o,l,c,h,d);l.transmission>0?n.push(u):l.transparent===!0?i.push(u):t.push(u)},unshift:function(a,o,l,c,h,d){let u=s(a,o,l,c,h,d);l.transmission>0?n.unshift(u):l.transparent===!0?i.unshift(u):t.unshift(u)},finish:function(){for(let a=e,o=r.length;a<o;a++){let l=r[a];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}},sort:function(a,o){t.length>1&&t.sort(a||w0),n.length>1&&n.sort(o||Fh),i.length>1&&i.sort(o||Fh)}}}function E0(){let r=new WeakMap;return{get:function(e,t){let n=r.get(e),i;return n===void 0?(i=new Oh,r.set(e,[i])):t>=n.length?(i=new Oh,n.push(i)):i=n[t],i},dispose:function(){r=new WeakMap}}}function A0(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new E,color:new ye};break;case"SpotLight":t={position:new E,direction:new E,color:new ye,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new E,color:new ye,distance:0,decay:0};break;case"HemisphereLight":t={direction:new E,skyColor:new ye,groundColor:new ye};break;case"RectAreaLight":t={color:new ye,position:new E,halfWidth:new E,halfHeight:new E}}return r[e.id]=t,t}}}var C0=0;function R0(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function P0(r){let e=new A0,t=(function(){let o={};return{get:function(l){if(o[l.id]!==void 0)return o[l.id];let c;switch(l.type){case"DirectionalLight":case"SpotLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3}}return o[l.id]=c,c}}})(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let o=0;o<9;o++)n.probe.push(new E);let i=new E,s=new Ce,a=new Ce;return{setup:function(o){let l=0,c=0,h=0;for(let P=0;P<9;P++)n.probe[P].set(0,0,0);let d=0,u=0,p=0,f=0,v=0,m=0,g=0,_=0,x=0,y=0,A=0;o.sort(R0);for(let P=0,N=o.length;P<N;P++){let F=o[P],k=F.color,H=F.intensity,G=F.distance,j=F.shadow&&F.shadow.map?F.shadow.map.texture:null;if(F.isAmbientLight)l+=k.r*H,c+=k.g*H,h+=k.b*H;else if(F.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(F.sh.coefficients[V],H);A++}else if(F.isDirectionalLight){let V=e.get(F);if(V.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let Y=F.shadow,J=t.get(F);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.directionalShadow[d]=J,n.directionalShadowMap[d]=j,n.directionalShadowMatrix[d]=F.shadow.matrix,m++}n.directional[d]=V,d++}else if(F.isSpotLight){let V=e.get(F);V.position.setFromMatrixPosition(F.matrixWorld),V.color.copy(k).multiplyScalar(H),V.distance=G,V.coneCos=Math.cos(F.angle),V.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),V.decay=F.decay,n.spot[p]=V;let Y=F.shadow;if(F.map&&(n.spotLightMap[x]=F.map,x++,Y.updateMatrices(F),F.castShadow&&y++),n.spotLightMatrix[p]=Y.matrix,F.castShadow){let J=t.get(F);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.spotShadow[p]=J,n.spotShadowMap[p]=j,_++}p++}else if(F.isRectAreaLight){let V=e.get(F);V.color.copy(k).multiplyScalar(H),V.halfWidth.set(.5*F.width,0,0),V.halfHeight.set(0,.5*F.height,0),n.rectArea[f]=V,f++}else if(F.isPointLight){let V=e.get(F);if(V.color.copy(F.color).multiplyScalar(F.intensity),V.distance=F.distance,V.decay=F.decay,F.castShadow){let Y=F.shadow,J=t.get(F);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,J.shadowCameraNear=Y.camera.near,J.shadowCameraFar=Y.camera.far,n.pointShadow[u]=J,n.pointShadowMap[u]=j,n.pointShadowMatrix[u]=F.shadow.matrix,g++}n.point[u]=V,u++}else if(F.isHemisphereLight){let V=e.get(F);V.skyColor.copy(F.color).multiplyScalar(H),V.groundColor.copy(F.groundColor).multiplyScalar(H),n.hemi[v]=V,v++}}f>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ae.LTC_FLOAT_1,n.rectAreaLTC2=ae.LTC_FLOAT_2):(n.rectAreaLTC1=ae.LTC_HALF_1,n.rectAreaLTC2=ae.LTC_HALF_2)),n.ambient[0]=l,n.ambient[1]=c,n.ambient[2]=h;let w=n.hash;w.directionalLength===d&&w.pointLength===u&&w.spotLength===p&&w.rectAreaLength===f&&w.hemiLength===v&&w.numDirectionalShadows===m&&w.numPointShadows===g&&w.numSpotShadows===_&&w.numSpotMaps===x&&w.numLightProbes===A||(n.directional.length=d,n.spot.length=p,n.rectArea.length=f,n.point.length=u,n.hemi.length=v,n.directionalShadow.length=m,n.directionalShadowMap.length=m,n.pointShadow.length=g,n.pointShadowMap.length=g,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=m,n.pointShadowMatrix.length=g,n.spotLightMatrix.length=_+x-y,n.spotLightMap.length=x,n.numSpotLightShadowsWithMaps=y,n.numLightProbes=A,w.directionalLength=d,w.pointLength=u,w.spotLength=p,w.rectAreaLength=f,w.hemiLength=v,w.numDirectionalShadows=m,w.numPointShadows=g,w.numSpotShadows=_,w.numSpotMaps=x,w.numLightProbes=A,n.version=C0++)},setupView:function(o,l){let c=0,h=0,d=0,u=0,p=0,f=l.matrixWorldInverse;for(let v=0,m=o.length;v<m;v++){let g=o[v];if(g.isDirectionalLight){let _=n.directional[c];_.direction.setFromMatrixPosition(g.matrixWorld),i.setFromMatrixPosition(g.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(f),c++}else if(g.isSpotLight){let _=n.spot[d];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(f),_.direction.setFromMatrixPosition(g.matrixWorld),i.setFromMatrixPosition(g.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(f),d++}else if(g.isRectAreaLight){let _=n.rectArea[u];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(f),a.identity(),s.copy(g.matrixWorld),s.premultiply(f),a.extractRotation(s),_.halfWidth.set(.5*g.width,0,0),_.halfHeight.set(0,.5*g.height,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),u++}else if(g.isPointLight){let _=n.point[h];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(f),h++}else if(g.isHemisphereLight){let _=n.hemi[p];_.direction.setFromMatrixPosition(g.matrixWorld),_.direction.transformDirection(f),p++}}},state:n}}function Bh(r){let e=new P0(r),t=[],n=[],i={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:function(s){i.camera=s,t.length=0,n.length=0},state:i,setupLights:function(){e.setup(t)},setupLightsView:function(s){e.setupView(t,s)},pushLight:function(s){t.push(s)},pushShadow:function(s){n.push(s)}}}function I0(r){let e=new WeakMap;return{get:function(t,n=0){let i=e.get(t),s;return i===void 0?(s=new Bh(r),e.set(t,[s])):n>=i.length?(s=new Bh(r),i.push(s)):s=i[n],s},dispose:function(){e=new WeakMap}}}function L0(r,e,t){let n=new ai,i=new ie,s=new ie,a=new qe,o=new _a({depthPacking:K1}),l=new va,c={},h=t.maxTextureSize,d={[er]:vt,[vt]:er,[Bt]:Bt},u=new Mt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fragmentShader:`uniform sampler2D shadow_pass;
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
}`}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let f=new Ke;f.setAttribute("position",new ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new et(f,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Zr;let g=this.type;function _(w,P){let N=e.update(v);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Ut(i.x,i.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,r.setRenderTarget(w.mapPass),r.clear(),r.renderBufferDirect(P,null,N,u,v,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,r.setRenderTarget(w.map),r.clear(),r.renderBufferDirect(P,null,N,p,v,null)}function x(w,P,N,F){let k=null,H=N.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(H!==void 0)k=H;else if(k=N.isPointLight===!0?l:o,r.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let G=k.uuid,j=P.uuid,V=c[G];V===void 0&&(V={},c[G]=V);let Y=V[j];Y===void 0&&(Y=k.clone(),V[j]=Y,P.addEventListener("dispose",A)),k=Y}return k.visible=P.visible,k.wireframe=P.wireframe,k.side=F===tn?P.shadowSide!==null?P.shadowSide:P.side:P.shadowSide!==null?P.shadowSide:d[P.side],k.alphaMap=P.alphaMap,k.alphaTest=P.alphaTest,k.map=P.map,k.clipShadows=P.clipShadows,k.clippingPlanes=P.clippingPlanes,k.clipIntersection=P.clipIntersection,k.displacementMap=P.displacementMap,k.displacementScale=P.displacementScale,k.displacementBias=P.displacementBias,k.wireframeLinewidth=P.wireframeLinewidth,k.linewidth=P.linewidth,N.isPointLight===!0&&k.isMeshDistanceMaterial===!0&&(r.properties.get(k).light=N),k}function y(w,P,N,F,k){if(w.visible===!1)return;if(w.layers.test(P.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&k===tn)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,w.matrixWorld);let G=e.update(w),j=w.material;if(Array.isArray(j)){let V=G.groups;for(let Y=0,J=V.length;Y<J;Y++){let re=V[Y],te=j[re.materialIndex];if(te&&te.visible){let fe=x(w,te,F,k);w.onBeforeShadow(r,w,P,N,G,fe,re),r.renderBufferDirect(N,null,G,fe,w,re),w.onAfterShadow(r,w,P,N,G,fe,re)}}}else if(j.visible){let V=x(w,j,F,k);w.onBeforeShadow(r,w,P,N,G,V,null),r.renderBufferDirect(N,null,G,V,w,null),w.onAfterShadow(r,w,P,N,G,V,null)}}let H=w.children;for(let G=0,j=H.length;G<j;G++)y(H[G],P,N,F,k)}function A(w){w.target.removeEventListener("dispose",A);for(let P in c){let N=c[P],F=w.target.uuid;F in N&&(N[F].dispose(),delete N[F])}}this.render=function(w,P,N){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let F=r.getRenderTarget(),k=r.getActiveCubeFace(),H=r.getActiveMipmapLevel(),G=r.state;G.setBlending(zn),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);let j=g!==tn&&this.type===tn,V=g===tn&&this.type!==tn;for(let Y=0,J=w.length;Y<J;Y++){let re=w[Y],te=re.shadow;if(te===void 0){console.warn("THREE.WebGLShadowMap:",re,"has no shadow.");continue}if(te.autoUpdate===!1&&te.needsUpdate===!1)continue;i.copy(te.mapSize);let fe=te.getFrameExtents();if(i.multiply(fe),s.copy(te.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/fe.x),i.x=s.x*fe.x,te.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/fe.y),i.y=s.y*fe.y,te.mapSize.y=s.y)),te.map===null||j===!0||V===!0){let ee=this.type!==tn?{minFilter:Dt,magFilter:Dt}:{};te.map!==null&&te.map.dispose(),te.map=new Ut(i.x,i.y,ee),te.map.texture.name=re.name+".shadowMap",te.camera.updateProjectionMatrix()}r.setRenderTarget(te.map),r.clear();let ve=te.getViewportCount();for(let ee=0;ee<ve;ee++){let se=te.getViewport(ee);a.set(s.x*se.x,s.y*se.y,s.x*se.z,s.y*se.w),G.viewport(a),te.updateMatrices(re,ee),n=te.getFrustum(),y(P,N,te.camera,re,this.type)}te.isPointLightShadow!==!0&&this.type===tn&&_(te,N),te.needsUpdate=!1}g=this.type,m.needsUpdate=!1,r.setRenderTarget(F,k,H)}}var D0={[Ra]:Pa,[Ia]:Ua,[La]:Na,[Kr]:Da,[Pa]:Ra,[Ua]:Ia,[Na]:La,[Da]:Kr};function U0(r,e){let t=new function(){let M=!1,R=new qe,B=null,$=new qe(0,0,0,0);return{setMask:function(O){B===O||M||(r.colorMask(O,O,O,O),B=O)},setLocked:function(O){M=O},setClear:function(O,Z,q,Q,he){he===!0&&(O*=Q,Z*=Q,q*=Q),R.set(O,Z,q,Q),$.equals(R)===!1&&(r.clearColor(O,Z,q,Q),$.copy(R))},reset:function(){M=!1,B=null,$.set(-1,0,0,0)}}},n=new function(){let M=!1,R=!1,B=null,$=null,O=null;return{setReversed:function(Z){if(R!==Z){let q=e.get("EXT_clip_control");R?q.clipControlEXT(q.LOWER_LEFT_EXT,q.ZERO_TO_ONE_EXT):q.clipControlEXT(q.LOWER_LEFT_EXT,q.NEGATIVE_ONE_TO_ONE_EXT);let Q=O;O=null,this.setClear(Q)}R=Z},getReversed:function(){return R},setTest:function(Z){Z?pe(r.DEPTH_TEST):oe(r.DEPTH_TEST)},setMask:function(Z){B===Z||M||(r.depthMask(Z),B=Z)},setFunc:function(Z){if(R&&(Z=D0[Z]),$!==Z){switch(Z){case Ra:r.depthFunc(r.NEVER);break;case Pa:r.depthFunc(r.ALWAYS);break;case Ia:r.depthFunc(r.LESS);break;case Kr:r.depthFunc(r.LEQUAL);break;case La:r.depthFunc(r.EQUAL);break;case Da:r.depthFunc(r.GEQUAL);break;case Ua:r.depthFunc(r.GREATER);break;case Na:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}$=Z}},setLocked:function(Z){M=Z},setClear:function(Z){O!==Z&&(R&&(Z=1-Z),r.clearDepth(Z),O=Z)},reset:function(){M=!1,B=null,$=null,O=null,R=!1}}},i=new function(){let M=!1,R=null,B=null,$=null,O=null,Z=null,q=null,Q=null,he=null;return{setTest:function(le){M||(le?pe(r.STENCIL_TEST):oe(r.STENCIL_TEST))},setMask:function(le){R===le||M||(r.stencilMask(le),R=le)},setFunc:function(le,ge,Me){B===le&&$===ge&&O===Me||(r.stencilFunc(le,ge,Me),B=le,$=ge,O=Me)},setOp:function(le,ge,Me){Z===le&&q===ge&&Q===Me||(r.stencilOp(le,ge,Me),Z=le,q=ge,Q=Me)},setLocked:function(le){M=le},setClear:function(le){he!==le&&(r.clearStencil(le),he=le)},reset:function(){M=!1,R=null,B=null,$=null,O=null,Z=null,q=null,Q=null,he=null}}},s=new WeakMap,a=new WeakMap,o={},l={},c=new WeakMap,h=[],d=null,u=!1,p=null,f=null,v=null,m=null,g=null,_=null,x=null,y=new ye(0,0,0),A=0,w=!1,P=null,N=null,F=null,k=null,H=null,G=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,V=0,Y=r.getParameter(r.VERSION);Y.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(Y)[1]),j=V>=1):Y.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),j=V>=2);let J=null,re={},te=r.getParameter(r.SCISSOR_BOX),fe=r.getParameter(r.VIEWPORT),ve=new qe().fromArray(te),ee=new qe().fromArray(fe);function se(M,R,B,$){let O=new Uint8Array(4),Z=r.createTexture();r.bindTexture(M,Z),r.texParameteri(M,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(M,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let q=0;q<B;q++)M===r.TEXTURE_3D||M===r.TEXTURE_2D_ARRAY?r.texImage3D(R,0,r.RGBA,1,1,$,0,r.RGBA,r.UNSIGNED_BYTE,O):r.texImage2D(R+q,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,O);return Z}let de={};function pe(M){o[M]!==!0&&(r.enable(M),o[M]=!0)}function oe(M){o[M]!==!1&&(r.disable(M),o[M]=!1)}de[r.TEXTURE_2D]=se(r.TEXTURE_2D,r.TEXTURE_2D,1),de[r.TEXTURE_CUBE_MAP]=se(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),de[r.TEXTURE_2D_ARRAY]=se(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),de[r.TEXTURE_3D]=se(r.TEXTURE_3D,r.TEXTURE_3D,1,1),t.setClear(0,0,0,1),n.setClear(1),i.setClear(0),pe(r.DEPTH_TEST),n.setFunc(Kr),L(!1),C(al),pe(r.CULL_FACE),U(zn);let T={[tr]:r.FUNC_ADD,[f1]:r.FUNC_SUBTRACT,[g1]:r.FUNC_REVERSE_SUBTRACT};T[_1]=r.MIN,T[v1]=r.MAX;let b={[x1]:r.ZERO,[y1]:r.ONE,[M1]:r.SRC_COLOR,[b1]:r.SRC_ALPHA,[R1]:r.SRC_ALPHA_SATURATE,[A1]:r.DST_COLOR,[w1]:r.DST_ALPHA,[S1]:r.ONE_MINUS_SRC_COLOR,[T1]:r.ONE_MINUS_SRC_ALPHA,[C1]:r.ONE_MINUS_DST_COLOR,[E1]:r.ONE_MINUS_DST_ALPHA,[P1]:r.CONSTANT_COLOR,[I1]:r.ONE_MINUS_CONSTANT_COLOR,[L1]:r.CONSTANT_ALPHA,[D1]:r.ONE_MINUS_CONSTANT_ALPHA};function U(M,R,B,$,O,Z,q,Q,he,le){if(M!==zn){if(u===!1&&(pe(r.BLEND),u=!0),M===m1)O=O||R,Z=Z||B,q=q||$,R===f&&O===g||(r.blendEquationSeparate(T[R],T[O]),f=R,g=O),B===v&&$===m&&Z===_&&q===x||(r.blendFuncSeparate(b[B],b[$],b[Z],b[q]),v=B,m=$,_=Z,x=q),Q.equals(y)!==!1&&he===A||(r.blendColor(Q.r,Q.g,Q.b,he),y.copy(Q),A=he),p=M,w=!1;else if(M!==p||le!==w){if(f===tr&&g===tr||(r.blendEquation(r.FUNC_ADD),f=tr,g=tr),le)switch(M){case Jr:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ol:r.blendFunc(r.ONE,r.ONE);break;case ll:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case cl:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",M)}else switch(M){case Jr:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ol:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case ll:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case cl:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",M)}v=null,m=null,_=null,x=null,y.set(0,0,0),A=0,p=M,w=le}}else u===!0&&(oe(r.BLEND),u=!1)}function L(M){P!==M&&(M?r.frontFace(r.CW):r.frontFace(r.CCW),P=M)}function C(M){M!==u1?(pe(r.CULL_FACE),M!==N&&(M===al?r.cullFace(r.BACK):M===d1?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):oe(r.CULL_FACE),N=M}function I(M,R,B){M?(pe(r.POLYGON_OFFSET_FILL),k===R&&H===B||(r.polygonOffset(R,B),k=R,H=B)):oe(r.POLYGON_OFFSET_FILL)}return{buffers:{color:t,depth:n,stencil:i},enable:pe,disable:oe,bindFramebuffer:function(M,R){return l[M]!==R&&(r.bindFramebuffer(M,R),l[M]=R,M===r.DRAW_FRAMEBUFFER&&(l[r.FRAMEBUFFER]=R),M===r.FRAMEBUFFER&&(l[r.DRAW_FRAMEBUFFER]=R),!0)},drawBuffers:function(M,R){let B=h,$=!1;if(M){B=c.get(R),B===void 0&&(B=[],c.set(R,B));let O=M.textures;if(B.length!==O.length||B[0]!==r.COLOR_ATTACHMENT0){for(let Z=0,q=O.length;Z<q;Z++)B[Z]=r.COLOR_ATTACHMENT0+Z;B.length=O.length,$=!0}}else B[0]!==r.BACK&&(B[0]=r.BACK,$=!0);$&&r.drawBuffers(B)},useProgram:function(M){return d!==M&&(r.useProgram(M),d=M,!0)},setBlending:U,setMaterial:function(M,R){M.side===Bt?oe(r.CULL_FACE):pe(r.CULL_FACE);let B=M.side===vt;R&&(B=!B),L(B),M.blending===Jr&&M.transparent===!1?U(zn):U(M.blending,M.blendEquation,M.blendSrc,M.blendDst,M.blendEquationAlpha,M.blendSrcAlpha,M.blendDstAlpha,M.blendColor,M.blendAlpha,M.premultipliedAlpha),n.setFunc(M.depthFunc),n.setTest(M.depthTest),n.setMask(M.depthWrite),t.setMask(M.colorWrite);let $=M.stencilWrite;i.setTest($),$&&(i.setMask(M.stencilWriteMask),i.setFunc(M.stencilFunc,M.stencilRef,M.stencilFuncMask),i.setOp(M.stencilFail,M.stencilZFail,M.stencilZPass)),I(M.polygonOffset,M.polygonOffsetFactor,M.polygonOffsetUnits),M.alphaToCoverage===!0?pe(r.SAMPLE_ALPHA_TO_COVERAGE):oe(r.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:L,setCullFace:C,setLineWidth:function(M){M!==F&&(j&&r.lineWidth(M),F=M)},setPolygonOffset:I,setScissorTest:function(M){M?pe(r.SCISSOR_TEST):oe(r.SCISSOR_TEST)},activeTexture:function(M){M===void 0&&(M=r.TEXTURE0+G-1),J!==M&&(r.activeTexture(M),J=M)},bindTexture:function(M,R,B){B===void 0&&(B=J===null?r.TEXTURE0+G-1:J);let $=re[B];$===void 0&&($={type:void 0,texture:void 0},re[B]=$),$.type===M&&$.texture===R||(J!==B&&(r.activeTexture(B),J=B),r.bindTexture(M,R||de[M]),$.type=M,$.texture=R)},unbindTexture:function(){let M=re[J];M!==void 0&&M.type!==void 0&&(r.bindTexture(M.type,null),M.type=void 0,M.texture=void 0)},compressedTexImage2D:function(){try{r.compressedTexImage2D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},compressedTexImage3D:function(){try{r.compressedTexImage3D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},texImage2D:function(){try{r.texImage2D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},texImage3D:function(){try{r.texImage3D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},updateUBOMapping:function(M,R){let B=a.get(R);B===void 0&&(B=new WeakMap,a.set(R,B));let $=B.get(M);$===void 0&&($=r.getUniformBlockIndex(R,M.name),B.set(M,$))},uniformBlockBinding:function(M,R){let B=a.get(R).get(M);s.get(R)!==B&&(r.uniformBlockBinding(R,B,M.__bindingPointIndex),s.set(R,B))},texStorage2D:function(){try{r.texStorage2D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},texStorage3D:function(){try{r.texStorage3D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},texSubImage2D:function(){try{r.texSubImage2D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},texSubImage3D:function(){try{r.texSubImage3D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},compressedTexSubImage2D:function(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},compressedTexSubImage3D:function(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(M){console.error("THREE.WebGLState:",M)}},scissor:function(M){ve.equals(M)===!1&&(r.scissor(M.x,M.y,M.z,M.w),ve.copy(M))},viewport:function(M){ee.equals(M)===!1&&(r.viewport(M.x,M.y,M.z,M.w),ee.copy(M))},reset:function(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),n.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),o={},J=null,re={},l={},c=new WeakMap,h=[],d=null,u=!1,p=null,f=null,v=null,m=null,g=null,_=null,x=null,y=new ye(0,0,0),A=0,w=!1,P=null,N=null,F=null,k=null,H=null,ve.set(0,0,r.canvas.width,r.canvas.height),ee.set(0,0,r.canvas.width,r.canvas.height),t.reset(),n.reset(),i.reset()}}}function N0(r,e,t,n,i,s,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),c=new ie,h=new WeakMap,d,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(T,b){return p?new OffscreenCanvas(T,b):wr("canvas")}function v(T,b,U){let L=1,C=oe(T);if((C.width>U||C.height>U)&&(L=U/Math.max(C.width,C.height)),L<1){if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let I=Math.floor(L*C.width),M=Math.floor(L*C.height);d===void 0&&(d=f(I,M));let R=b?f(I,M):d;return R.width=I,R.height=M,R.getContext("2d").drawImage(T,0,0,I,M),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+C.width+"x"+C.height+") to ("+I+"x"+M+")."),R}return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+C.width+"x"+C.height+")."),T}return T}function m(T){return T.generateMipmaps}function g(T){r.generateMipmap(T)}function _(T){return T.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?r.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function x(T,b,U,L,C=!1){if(T!==null){if(r[T]!==void 0)return r[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let I=b;if(b===r.RED&&(U===r.FLOAT&&(I=r.R32F),U===r.HALF_FLOAT&&(I=r.R16F),U===r.UNSIGNED_BYTE&&(I=r.R8)),b===r.RED_INTEGER&&(U===r.UNSIGNED_BYTE&&(I=r.R8UI),U===r.UNSIGNED_SHORT&&(I=r.R16UI),U===r.UNSIGNED_INT&&(I=r.R32UI),U===r.BYTE&&(I=r.R8I),U===r.SHORT&&(I=r.R16I),U===r.INT&&(I=r.R32I)),b===r.RG&&(U===r.FLOAT&&(I=r.RG32F),U===r.HALF_FLOAT&&(I=r.RG16F),U===r.UNSIGNED_BYTE&&(I=r.RG8)),b===r.RG_INTEGER&&(U===r.UNSIGNED_BYTE&&(I=r.RG8UI),U===r.UNSIGNED_SHORT&&(I=r.RG16UI),U===r.UNSIGNED_INT&&(I=r.RG32UI),U===r.BYTE&&(I=r.RG8I),U===r.SHORT&&(I=r.RG16I),U===r.INT&&(I=r.RG32I)),b===r.RGB_INTEGER&&(U===r.UNSIGNED_BYTE&&(I=r.RGB8UI),U===r.UNSIGNED_SHORT&&(I=r.RGB16UI),U===r.UNSIGNED_INT&&(I=r.RGB32UI),U===r.BYTE&&(I=r.RGB8I),U===r.SHORT&&(I=r.RGB16I),U===r.INT&&(I=r.RGB32I)),b===r.RGBA_INTEGER&&(U===r.UNSIGNED_BYTE&&(I=r.RGBA8UI),U===r.UNSIGNED_SHORT&&(I=r.RGBA16UI),U===r.UNSIGNED_INT&&(I=r.RGBA32UI),U===r.BYTE&&(I=r.RGBA8I),U===r.SHORT&&(I=r.RGBA16I),U===r.INT&&(I=r.RGBA32I)),b===r.RGB&&U===r.UNSIGNED_INT_5_9_9_9_REV&&(I=r.RGB9_E5),b===r.RGBA){let M=C?br:Oe.getTransfer(L);U===r.FLOAT&&(I=r.RGBA32F),U===r.HALF_FLOAT&&(I=r.RGBA16F),U===r.UNSIGNED_BYTE&&(I=M===Ge?r.SRGB8_ALPHA8:r.RGBA8),U===r.UNSIGNED_SHORT_4_4_4_4&&(I=r.RGBA4),U===r.UNSIGNED_SHORT_5_5_5_1&&(I=r.RGB5_A1)}return I!==r.R16F&&I!==r.R32F&&I!==r.RG16F&&I!==r.RG32F&&I!==r.RGBA16F&&I!==r.RGBA32F||e.get("EXT_color_buffer_float"),I}function y(T,b){let U;return T?b===null||b===Gn||b===rr?U=r.DEPTH24_STENCIL8:b===qt?U=r.DEPTH32F_STENCIL8:b===nr&&(U=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Gn||b===rr?U=r.DEPTH_COMPONENT24:b===qt?U=r.DEPTH_COMPONENT32F:b===nr&&(U=r.DEPTH_COMPONENT16),U}function A(T,b){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==Dt&&T.minFilter!==en?Math.log2(Math.max(b.width,b.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?b.mipmaps.length:1}function w(T){let b=T.target;b.removeEventListener("dispose",w),(function(U){let L=n.get(U);if(L.__webglInit===void 0)return;let C=U.source,I=u.get(C);if(I){let M=I[L.__cacheKey];M.usedTimes--,M.usedTimes===0&&N(U),Object.keys(I).length===0&&u.delete(C)}n.remove(U)})(b),b.isVideoTexture&&h.delete(b)}function P(T){let b=T.target;b.removeEventListener("dispose",P),(function(U){let L=n.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),n.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let I=0;I<6;I++){if(Array.isArray(L.__webglFramebuffer[I]))for(let M=0;M<L.__webglFramebuffer[I].length;M++)r.deleteFramebuffer(L.__webglFramebuffer[I][M]);else r.deleteFramebuffer(L.__webglFramebuffer[I]);L.__webglDepthbuffer&&r.deleteRenderbuffer(L.__webglDepthbuffer[I])}else{if(Array.isArray(L.__webglFramebuffer))for(let I=0;I<L.__webglFramebuffer.length;I++)r.deleteFramebuffer(L.__webglFramebuffer[I]);else r.deleteFramebuffer(L.__webglFramebuffer);if(L.__webglDepthbuffer&&r.deleteRenderbuffer(L.__webglDepthbuffer),L.__webglMultisampledFramebuffer&&r.deleteFramebuffer(L.__webglMultisampledFramebuffer),L.__webglColorRenderbuffer)for(let I=0;I<L.__webglColorRenderbuffer.length;I++)L.__webglColorRenderbuffer[I]&&r.deleteRenderbuffer(L.__webglColorRenderbuffer[I]);L.__webglDepthRenderbuffer&&r.deleteRenderbuffer(L.__webglDepthRenderbuffer)}let C=U.textures;for(let I=0,M=C.length;I<M;I++){let R=n.get(C[I]);R.__webglTexture&&(r.deleteTexture(R.__webglTexture),a.memory.textures--),n.remove(C[I])}n.remove(U)})(b)}function N(T){let b=n.get(T);r.deleteTexture(b.__webglTexture);let U=T.source;delete u.get(U)[b.__cacheKey],a.memory.textures--}let F=0;function k(T,b){let U=n.get(T);if(T.isVideoTexture&&(function(L){let C=a.render.frame;h.get(L)!==C&&(h.set(L,C),L.update())})(T),T.isRenderTargetTexture===!1&&T.version>0&&U.__version!==T.version){let L=T.image;if(L===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(L.complete!==!1)return void J(U,T,b);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}t.bindTexture(r.TEXTURE_2D,U.__webglTexture,r.TEXTURE0+b)}let H={[Ws]:r.REPEAT,[Wi]:r.CLAMP_TO_EDGE,[Xs]:r.MIRRORED_REPEAT},G={[Dt]:r.NEAREST,[W1]:r.NEAREST_MIPMAP_NEAREST,[Qr]:r.NEAREST_MIPMAP_LINEAR,[en]:r.LINEAR,[Ba]:r.LINEAR_MIPMAP_NEAREST,[mi]:r.LINEAR_MIPMAP_LINEAR},j={[eh]:r.NEVER,[ah]:r.ALWAYS,[th]:r.LESS,[Vl]:r.LEQUAL,[nh]:r.EQUAL,[sh]:r.GEQUAL,[ih]:r.GREATER,[rh]:r.NOTEQUAL};function V(T,b){if(b.type!==qt||e.has("OES_texture_float_linear")!==!1||b.magFilter!==en&&b.magFilter!==Ba&&b.magFilter!==Qr&&b.magFilter!==mi&&b.minFilter!==en&&b.minFilter!==Ba&&b.minFilter!==Qr&&b.minFilter!==mi||console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(T,r.TEXTURE_WRAP_S,H[b.wrapS]),r.texParameteri(T,r.TEXTURE_WRAP_T,H[b.wrapT]),T!==r.TEXTURE_3D&&T!==r.TEXTURE_2D_ARRAY||r.texParameteri(T,r.TEXTURE_WRAP_R,H[b.wrapR]),r.texParameteri(T,r.TEXTURE_MAG_FILTER,G[b.magFilter]),r.texParameteri(T,r.TEXTURE_MIN_FILTER,G[b.minFilter]),b.compareFunction&&(r.texParameteri(T,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(T,r.TEXTURE_COMPARE_FUNC,j[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Dt||b.minFilter!==Qr&&b.minFilter!==mi||b.type===qt&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let U=e.get("EXT_texture_filter_anisotropic");r.texParameterf(T,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Y(T,b){let U=!1;T.__webglInit===void 0&&(T.__webglInit=!0,b.addEventListener("dispose",w));let L=b.source,C=u.get(L);C===void 0&&(C={},u.set(L,C));let I=(function(M){let R=[];return R.push(M.wrapS),R.push(M.wrapT),R.push(M.wrapR||0),R.push(M.magFilter),R.push(M.minFilter),R.push(M.anisotropy),R.push(M.internalFormat),R.push(M.format),R.push(M.type),R.push(M.generateMipmaps),R.push(M.premultiplyAlpha),R.push(M.flipY),R.push(M.unpackAlignment),R.push(M.colorSpace),R.join()})(b);if(I!==T.__cacheKey){C[I]===void 0&&(C[I]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,U=!0),C[I].usedTimes++;let M=C[T.__cacheKey];M!==void 0&&(C[T.__cacheKey].usedTimes--,M.usedTimes===0&&N(b)),T.__cacheKey=I,T.__webglTexture=C[I].texture}return U}function J(T,b,U){let L=r.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(L=r.TEXTURE_2D_ARRAY),b.isData3DTexture&&(L=r.TEXTURE_3D);let C=Y(T,b),I=b.source;t.bindTexture(L,T.__webglTexture,r.TEXTURE0+U);let M=n.get(I);if(I.version!==M.__version||C===!0){t.activeTexture(r.TEXTURE0+U);let R=Oe.getPrimaries(Oe.workingColorSpace),B=b.colorSpace===fi?null:Oe.getPrimaries(b.colorSpace),$=b.colorSpace===fi||R===B?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,b.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,b.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let O=v(b.image,!1,i.maxTextureSize);O=pe(b,O);let Z=s.convert(b.format,b.colorSpace),q=s.convert(b.type),Q,he=x(b.internalFormat,Z,q,b.colorSpace,b.isVideoTexture);V(L,b);let le=b.mipmaps,ge=b.isVideoTexture!==!0,Me=M.__version===void 0||C===!0,Be=I.dataReady,Ue=A(b,O);if(b.isDepthTexture)he=y(b.format===ei,b.type),Me&&(ge?t.texStorage2D(r.TEXTURE_2D,1,he,O.width,O.height):t.texImage2D(r.TEXTURE_2D,0,he,O.width,O.height,0,Z,q,null));else if(b.isDataTexture)if(le.length>0){ge&&Me&&t.texStorage2D(r.TEXTURE_2D,Ue,he,le[0].width,le[0].height);for(let _e=0,ze=le.length;_e<ze;_e++)Q=le[_e],ge?Be&&t.texSubImage2D(r.TEXTURE_2D,_e,0,0,Q.width,Q.height,Z,q,Q.data):t.texImage2D(r.TEXTURE_2D,_e,he,Q.width,Q.height,0,Z,q,Q.data);b.generateMipmaps=!1}else ge?(Me&&t.texStorage2D(r.TEXTURE_2D,Ue,he,O.width,O.height),Be&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,O.width,O.height,Z,q,O.data)):t.texImage2D(r.TEXTURE_2D,0,he,O.width,O.height,0,Z,q,O.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){ge&&Me&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ue,he,le[0].width,le[0].height,O.depth);for(let _e=0,ze=le.length;_e<ze;_e++)if(Q=le[_e],b.format!==Yt)if(Z!==null)if(ge){if(Be)if(b.layerUpdates.size>0){let He=Yl(Q.width,Q.height,b.format,b.type);for(let Ze of b.layerUpdates){let me=Q.data.subarray(Ze*He/Q.data.BYTES_PER_ELEMENT,(Ze+1)*He/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,_e,0,0,Ze,Q.width,Q.height,1,Z,me)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,_e,0,0,0,Q.width,Q.height,O.depth,Z,Q.data)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,_e,he,Q.width,Q.height,O.depth,0,Q.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ge?Be&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,_e,0,0,0,Q.width,Q.height,O.depth,Z,q,Q.data):t.texImage3D(r.TEXTURE_2D_ARRAY,_e,he,Q.width,Q.height,O.depth,0,Z,q,Q.data)}else{ge&&Me&&t.texStorage2D(r.TEXTURE_2D,Ue,he,le[0].width,le[0].height);for(let _e=0,ze=le.length;_e<ze;_e++)Q=le[_e],b.format!==Yt?Z!==null?ge?Be&&t.compressedTexSubImage2D(r.TEXTURE_2D,_e,0,0,Q.width,Q.height,Z,Q.data):t.compressedTexImage2D(r.TEXTURE_2D,_e,he,Q.width,Q.height,0,Q.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ge?Be&&t.texSubImage2D(r.TEXTURE_2D,_e,0,0,Q.width,Q.height,Z,q,Q.data):t.texImage2D(r.TEXTURE_2D,_e,he,Q.width,Q.height,0,Z,q,Q.data)}else if(b.isDataArrayTexture)if(ge){if(Me&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ue,he,O.width,O.height,O.depth),Be)if(b.layerUpdates.size>0){let _e=Yl(O.width,O.height,b.format,b.type);for(let ze of b.layerUpdates){let He=O.data.subarray(ze*_e/O.data.BYTES_PER_ELEMENT,(ze+1)*_e/O.data.BYTES_PER_ELEMENT);t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,ze,O.width,O.height,1,Z,q,He)}b.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,O.width,O.height,O.depth,Z,q,O.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,he,O.width,O.height,O.depth,0,Z,q,O.data);else if(b.isData3DTexture)ge?(Me&&t.texStorage3D(r.TEXTURE_3D,Ue,he,O.width,O.height,O.depth),Be&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,O.width,O.height,O.depth,Z,q,O.data)):t.texImage3D(r.TEXTURE_3D,0,he,O.width,O.height,O.depth,0,Z,q,O.data);else if(b.isFramebufferTexture){if(Me)if(ge)t.texStorage2D(r.TEXTURE_2D,Ue,he,O.width,O.height);else{let _e=O.width,ze=O.height;for(let He=0;He<Ue;He++)t.texImage2D(r.TEXTURE_2D,He,he,_e,ze,0,Z,q,null),_e>>=1,ze>>=1}}else if(le.length>0){if(ge&&Me){let _e=oe(le[0]);t.texStorage2D(r.TEXTURE_2D,Ue,he,_e.width,_e.height)}for(let _e=0,ze=le.length;_e<ze;_e++)Q=le[_e],ge?Be&&t.texSubImage2D(r.TEXTURE_2D,_e,0,0,Z,q,Q):t.texImage2D(r.TEXTURE_2D,_e,he,Z,q,Q);b.generateMipmaps=!1}else if(ge){if(Me){let _e=oe(O);t.texStorage2D(r.TEXTURE_2D,Ue,he,_e.width,_e.height)}Be&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,Z,q,O)}else t.texImage2D(r.TEXTURE_2D,0,he,Z,q,O);m(b)&&g(L),M.__version=I.version,b.onUpdate&&b.onUpdate(b)}T.__version=b.version}function re(T,b,U,L,C,I){let M=s.convert(U.format,U.colorSpace),R=s.convert(U.type),B=x(U.internalFormat,M,R,U.colorSpace),$=n.get(b),O=n.get(U);if(O.__renderTarget=b,!$.__hasExternalTextures){let Z=Math.max(1,b.width>>I),q=Math.max(1,b.height>>I);C===r.TEXTURE_3D||C===r.TEXTURE_2D_ARRAY?t.texImage3D(C,I,B,Z,q,b.depth,0,M,R,null):t.texImage2D(C,I,B,Z,q,0,M,R,null)}t.bindFramebuffer(r.FRAMEBUFFER,T),de(b)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,L,C,O.__webglTexture,0,se(b)):(C===r.TEXTURE_2D||C>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&C<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,L,C,O.__webglTexture,I),t.bindFramebuffer(r.FRAMEBUFFER,null)}function te(T,b,U){if(r.bindRenderbuffer(r.RENDERBUFFER,T),b.depthBuffer){let L=b.depthTexture,C=L&&L.isDepthTexture?L.type:null,I=y(b.stencilBuffer,C),M=b.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,R=se(b);de(b)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,R,I,b.width,b.height):U?r.renderbufferStorageMultisample(r.RENDERBUFFER,R,I,b.width,b.height):r.renderbufferStorage(r.RENDERBUFFER,I,b.width,b.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,M,r.RENDERBUFFER,T)}else{let L=b.textures;for(let C=0;C<L.length;C++){let I=L[C],M=s.convert(I.format,I.colorSpace),R=s.convert(I.type),B=x(I.internalFormat,M,R,I.colorSpace),$=se(b);U&&de(b)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,$,B,b.width,b.height):de(b)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,$,B,b.width,b.height):r.renderbufferStorage(r.RENDERBUFFER,B,b.width,b.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function fe(T){let b=n.get(T),U=T.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==T.depthTexture){let L=T.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),L){let C=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,L.removeEventListener("dispose",C)};L.addEventListener("dispose",C),b.__depthDisposeCallback=C}b.__boundDepthTexture=L}if(T.depthTexture&&!b.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");(function(L,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,L),!C.depthTexture||!C.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let I=n.get(C.depthTexture);I.__renderTarget=C,I.__webglTexture&&C.depthTexture.image.width===C.width&&C.depthTexture.image.height===C.height||(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),k(C.depthTexture,0);let M=I.__webglTexture,R=se(C);if(C.depthTexture.format===Xi)de(C)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,M,0,R):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,M,0);else{if(C.depthTexture.format!==ei)throw new Error("Unknown depthTexture format");de(C)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,M,0,R):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,M,0)}})(b.__webglFramebuffer,T)}else if(U){b.__webglDepthbuffer=[];for(let L=0;L<6;L++)if(t.bindFramebuffer(r.FRAMEBUFFER,b.__webglFramebuffer[L]),b.__webglDepthbuffer[L]===void 0)b.__webglDepthbuffer[L]=r.createRenderbuffer(),te(b.__webglDepthbuffer[L],T,!1);else{let C=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,I=b.__webglDepthbuffer[L];r.bindRenderbuffer(r.RENDERBUFFER,I),r.framebufferRenderbuffer(r.FRAMEBUFFER,C,r.RENDERBUFFER,I)}}else if(t.bindFramebuffer(r.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=r.createRenderbuffer(),te(b.__webglDepthbuffer,T,!1);else{let L=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,C=b.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,C),r.framebufferRenderbuffer(r.FRAMEBUFFER,L,r.RENDERBUFFER,C)}t.bindFramebuffer(r.FRAMEBUFFER,null)}let ve=[],ee=[];function se(T){return Math.min(i.maxSamples,T.samples)}function de(T){let b=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function pe(T,b){let U=T.colorSpace,L=T.format,C=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||U!==ti&&U!==fi&&(Oe.getTransfer(U)===Ge?L===Yt&&C===Mn||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),b}function oe(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=function(){let T=F;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),F+=1,T},this.resetTextureUnits=function(){F=0},this.setTexture2D=k,this.setTexture2DArray=function(T,b){let U=n.get(T);T.version>0&&U.__version!==T.version?J(U,T,b):t.bindTexture(r.TEXTURE_2D_ARRAY,U.__webglTexture,r.TEXTURE0+b)},this.setTexture3D=function(T,b){let U=n.get(T);T.version>0&&U.__version!==T.version?J(U,T,b):t.bindTexture(r.TEXTURE_3D,U.__webglTexture,r.TEXTURE0+b)},this.setTextureCube=function(T,b){let U=n.get(T);T.version>0&&U.__version!==T.version?(function(L,C,I){if(C.image.length!==6)return;let M=Y(L,C),R=C.source;t.bindTexture(r.TEXTURE_CUBE_MAP,L.__webglTexture,r.TEXTURE0+I);let B=n.get(R);if(R.version!==B.__version||M===!0){t.activeTexture(r.TEXTURE0+I);let $=Oe.getPrimaries(Oe.workingColorSpace),O=C.colorSpace===fi?null:Oe.getPrimaries(C.colorSpace),Z=C.colorSpace===fi||$===O?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,C.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,C.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let q=C.isCompressedTexture||C.image[0].isCompressedTexture,Q=C.image[0]&&C.image[0].isDataTexture,he=[];for(let me=0;me<6;me++)he[me]=q||Q?Q?C.image[me].image:C.image[me]:v(C.image[me],!0,i.maxCubemapSize),he[me]=pe(C,he[me]);let le=he[0],ge=s.convert(C.format,C.colorSpace),Me=s.convert(C.type),Be=x(C.internalFormat,ge,Me,C.colorSpace),Ue=C.isVideoTexture!==!0,_e=B.__version===void 0||M===!0,ze=R.dataReady,He,Ze=A(C,le);if(V(r.TEXTURE_CUBE_MAP,C),q){Ue&&_e&&t.texStorage2D(r.TEXTURE_CUBE_MAP,Ze,Be,le.width,le.height);for(let me=0;me<6;me++){He=he[me].mipmaps;for(let Ne=0;Ne<He.length;Ne++){let Ve=He[Ne];C.format!==Yt?ge!==null?Ue?ze&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne,0,0,Ve.width,Ve.height,ge,Ve.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne,Be,Ve.width,Ve.height,0,Ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ue?ze&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne,0,0,Ve.width,Ve.height,ge,Me,Ve.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne,Be,Ve.width,Ve.height,0,ge,Me,Ve.data)}}}else{if(He=C.mipmaps,Ue&&_e){He.length>0&&Ze++;let me=oe(he[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,Ze,Be,me.width,me.height)}for(let me=0;me<6;me++)if(Q){Ue?ze&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,0,0,he[me].width,he[me].height,ge,Me,he[me].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,Be,he[me].width,he[me].height,0,ge,Me,he[me].data);for(let Ne=0;Ne<He.length;Ne++){let Ve=He[Ne].image[me].image;Ue?ze&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne+1,0,0,Ve.width,Ve.height,ge,Me,Ve.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne+1,Be,Ve.width,Ve.height,0,ge,Me,Ve.data)}}else{Ue?ze&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,0,0,ge,Me,he[me]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,Be,ge,Me,he[me]);for(let Ne=0;Ne<He.length;Ne++){let Ve=He[Ne];Ue?ze&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne+1,0,0,ge,Me,Ve.image[me]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,Ne+1,Be,ge,Me,Ve.image[me])}}}m(C)&&g(r.TEXTURE_CUBE_MAP),B.__version=R.version,C.onUpdate&&C.onUpdate(C)}L.__version=C.version})(U,T,b):t.bindTexture(r.TEXTURE_CUBE_MAP,U.__webglTexture,r.TEXTURE0+b)},this.rebindTextures=function(T,b,U){let L=n.get(T);b!==void 0&&re(L.__webglFramebuffer,T,T.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),U!==void 0&&fe(T)},this.setupRenderTarget=function(T){let b=T.texture,U=n.get(T),L=n.get(b);T.addEventListener("dispose",P);let C=T.textures,I=T.isWebGLCubeRenderTarget===!0,M=C.length>1;if(M||(L.__webglTexture===void 0&&(L.__webglTexture=r.createTexture()),L.__version=b.version,a.memory.textures++),I){U.__webglFramebuffer=[];for(let R=0;R<6;R++)if(b.mipmaps&&b.mipmaps.length>0){U.__webglFramebuffer[R]=[];for(let B=0;B<b.mipmaps.length;B++)U.__webglFramebuffer[R][B]=r.createFramebuffer()}else U.__webglFramebuffer[R]=r.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){U.__webglFramebuffer=[];for(let R=0;R<b.mipmaps.length;R++)U.__webglFramebuffer[R]=r.createFramebuffer()}else U.__webglFramebuffer=r.createFramebuffer();if(M)for(let R=0,B=C.length;R<B;R++){let $=n.get(C[R]);$.__webglTexture===void 0&&($.__webglTexture=r.createTexture(),a.memory.textures++)}if(T.samples>0&&de(T)===!1){U.__webglMultisampledFramebuffer=r.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let R=0;R<C.length;R++){let B=C[R];U.__webglColorRenderbuffer[R]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,U.__webglColorRenderbuffer[R]);let $=s.convert(B.format,B.colorSpace),O=s.convert(B.type),Z=x(B.internalFormat,$,O,B.colorSpace,T.isXRRenderTarget===!0),q=se(T);r.renderbufferStorageMultisample(r.RENDERBUFFER,q,Z,T.width,T.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+R,r.RENDERBUFFER,U.__webglColorRenderbuffer[R])}r.bindRenderbuffer(r.RENDERBUFFER,null),T.depthBuffer&&(U.__webglDepthRenderbuffer=r.createRenderbuffer(),te(U.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(I){t.bindTexture(r.TEXTURE_CUBE_MAP,L.__webglTexture),V(r.TEXTURE_CUBE_MAP,b);for(let R=0;R<6;R++)if(b.mipmaps&&b.mipmaps.length>0)for(let B=0;B<b.mipmaps.length;B++)re(U.__webglFramebuffer[R][B],T,b,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+R,B);else re(U.__webglFramebuffer[R],T,b,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+R,0);m(b)&&g(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(M){for(let R=0,B=C.length;R<B;R++){let $=C[R],O=n.get($);t.bindTexture(r.TEXTURE_2D,O.__webglTexture),V(r.TEXTURE_2D,$),re(U.__webglFramebuffer,T,$,r.COLOR_ATTACHMENT0+R,r.TEXTURE_2D,0),m($)&&g(r.TEXTURE_2D)}t.unbindTexture()}else{let R=r.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(R=T.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(R,L.__webglTexture),V(R,b),b.mipmaps&&b.mipmaps.length>0)for(let B=0;B<b.mipmaps.length;B++)re(U.__webglFramebuffer[B],T,b,r.COLOR_ATTACHMENT0,R,B);else re(U.__webglFramebuffer,T,b,r.COLOR_ATTACHMENT0,R,0);m(b)&&g(R),t.unbindTexture()}T.depthBuffer&&fe(T)},this.updateRenderTargetMipmap=function(T){let b=T.textures;for(let U=0,L=b.length;U<L;U++){let C=b[U];if(m(C)){let I=_(T),M=n.get(C).__webglTexture;t.bindTexture(I,M),g(I),t.unbindTexture()}}},this.updateMultisampleRenderTarget=function(T){if(T.samples>0){if(de(T)===!1){let b=T.textures,U=T.width,L=T.height,C=r.COLOR_BUFFER_BIT,I=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,M=n.get(T),R=b.length>1;if(R)for(let B=0;B<b.length;B++)t.bindFramebuffer(r.FRAMEBUFFER,M.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+B,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,M.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+B,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,M.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,M.__webglFramebuffer);for(let B=0;B<b.length;B++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(C|=r.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(C|=r.STENCIL_BUFFER_BIT)),R){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,M.__webglColorRenderbuffer[B]);let $=n.get(b[B]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,$,0)}r.blitFramebuffer(0,0,U,L,0,0,U,L,C,r.NEAREST),l===!0&&(ve.length=0,ee.length=0,ve.push(r.COLOR_ATTACHMENT0+B),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ve.push(I),ee.push(I),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,ee)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ve))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),R)for(let B=0;B<b.length;B++){t.bindFramebuffer(r.FRAMEBUFFER,M.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+B,r.RENDERBUFFER,M.__webglColorRenderbuffer[B]);let $=n.get(b[B]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,M.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+B,r.TEXTURE_2D,$,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,M.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){let b=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[b])}}},this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=re,this.useMultisampledRTT=de}function F0(r,e){return{convert:function(t,n=fi){let i,s=Oe.getTransfer(n);if(t===Mn)return r.UNSIGNED_BYTE;if(t===Ga)return r.UNSIGNED_SHORT_4_4_4_4;if(t===ka)return r.UNSIGNED_SHORT_5_5_5_1;if(t===pl)return r.UNSIGNED_INT_5_9_9_9_REV;if(t===ul)return r.BYTE;if(t===dl)return r.SHORT;if(t===nr)return r.UNSIGNED_SHORT;if(t===za)return r.INT;if(t===Gn)return r.UNSIGNED_INT;if(t===qt)return r.FLOAT;if(t===ir)return r.HALF_FLOAT;if(t===X1)return r.ALPHA;if(t===j1)return r.RGB;if(t===Yt)return r.RGBA;if(t===q1)return r.LUMINANCE;if(t===Y1)return r.LUMINANCE_ALPHA;if(t===Xi)return r.DEPTH_COMPONENT;if(t===ei)return r.DEPTH_STENCIL;if(t===Va)return r.RED;if(t===Ha)return r.RED_INTEGER;if(t===Z1)return r.RG;if(t===ml)return r.RG_INTEGER;if(t===fl)return r.RGBA_INTEGER;if(t===Wa||t===Xa||t===ja||t===qa)if(s===Ge){if(i=e.get("WEBGL_compressed_texture_s3tc_srgb"),i===null)return null;if(t===Wa)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(t===Xa)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(t===ja)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(t===qa)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(i=e.get("WEBGL_compressed_texture_s3tc"),i===null)return null;if(t===Wa)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(t===Xa)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(t===ja)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(t===qa)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(t===gl||t===_l||t===vl||t===xl){if(i=e.get("WEBGL_compressed_texture_pvrtc"),i===null)return null;if(t===gl)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(t===_l)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(t===vl)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(t===xl)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(t===yl||t===Ml||t===Sl){if(i=e.get("WEBGL_compressed_texture_etc"),i===null)return null;if(t===yl||t===Ml)return s===Ge?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(t===Sl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}if(t===bl||t===Tl||t===wl||t===El||t===Al||t===Cl||t===Rl||t===Pl||t===Il||t===Ll||t===Dl||t===Ul||t===Nl||t===Fl){if(i=e.get("WEBGL_compressed_texture_astc"),i===null)return null;if(t===bl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(t===Tl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(t===wl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(t===El)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(t===Al)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(t===Cl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(t===Rl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(t===Pl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(t===Il)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(t===Ll)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(t===Dl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(t===Ul)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(t===Nl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(t===Fl)return s===Ge?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}if(t===Ya||t===Ol||t===Bl){if(i=e.get("EXT_texture_compression_bptc"),i===null)return null;if(t===Ya)return s===Ge?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(t===Ol)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(t===Bl)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(t===J1||t===zl||t===Gl||t===kl){if(i=e.get("EXT_texture_compression_rgtc"),i===null)return null;if(t===Ya)return i.COMPRESSED_RED_RGTC1_EXT;if(t===zl)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(t===Gl)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(t===kl)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return t===rr?r.UNSIGNED_INT_24_8:r[t]!==void 0?r[t]:null}}}var O0={type:"move"},ns=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,n),g=this._getHandJoint(c,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,f=.005;c.inputState.pinching&&u>p+f?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-f&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(O0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},oc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let i=new yt;e.properties.get(i).__webglTexture=t.texture,t.depthNear===n.depthNear&&t.depthFar===n.depthFar||(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Mt({vertexShader:`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fragmentShader:`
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

}`,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new et(new On(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lc=class extends fn{constructor(e,t){super();let n=this,i=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,p=null,f=null,v=new oc,m=t.getContextAttributes(),g=null,_=null,x=[],y=[],A=new ie,w=null,P=new pt;P.viewport=new qe;let N=new pt;N.viewport=new qe;let F=[P,N],k=new Ca,H=null,G=null;function j(ee){let se=y.indexOf(ee.inputSource);if(se===-1)return;let de=x[se];de!==void 0&&(de.update(ee.inputSource,ee.frame,c||a),de.dispatchEvent({type:ee.type,data:ee.inputSource}))}function V(){i.removeEventListener("select",j),i.removeEventListener("selectstart",j),i.removeEventListener("selectend",j),i.removeEventListener("squeeze",j),i.removeEventListener("squeezestart",j),i.removeEventListener("squeezeend",j),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",Y);for(let ee=0;ee<x.length;ee++){let se=y[ee];se!==null&&(y[ee]=null,x[ee].disconnect(se))}H=null,G=null,v.reset(),e.setRenderTarget(g),p=null,u=null,d=null,i=null,_=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}function Y(ee){for(let se=0;se<ee.removed.length;se++){let de=ee.removed[se],pe=y.indexOf(de);pe>=0&&(y[pe]=null,x[pe].disconnect(de))}for(let se=0;se<ee.added.length;se++){let de=ee.added[se],pe=y.indexOf(de);if(pe===-1){for(let T=0;T<x.length;T++){if(T>=y.length){y.push(de),pe=T;break}if(y[T]===null){y[T]=de,pe=T;break}}if(pe===-1)break}let oe=x[pe];oe&&oe.connect(de)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ee){let se=x[ee];return se===void 0&&(se=new ns,x[ee]=se),se.getTargetRaySpace()},this.getControllerGrip=function(ee){let se=x[ee];return se===void 0&&(se=new ns,x[ee]=se),se.getGripSpace()},this.getHand=function(ee){let se=x[ee];return se===void 0&&(se=new ns,x[ee]=se),se.getHandSpace()},this.setFramebufferScaleFactor=function(ee){s=ee,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ee){o=ee,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(ee){c=ee},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(ee){if(i=ee,i!==null){if(g=e.getRenderTarget(),i.addEventListener("select",j),i.addEventListener("selectstart",j),i.addEventListener("selectend",j),i.addEventListener("squeeze",j),i.addEventListener("squeezestart",j),i.addEventListener("squeezeend",j),i.addEventListener("end",V),i.addEventListener("inputsourceschange",Y),m.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(A),i.enabledFeatures!==void 0&&i.enabledFeatures.includes("layers")){let se=null,de=null,pe=null;m.depth&&(pe=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=m.stencil?ei:Xi,de=m.stencil?rr:Gn);let oe={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:s};d=new XRWebGLBinding(i,t),u=d.createProjectionLayer(oe),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),_=new Ut(u.textureWidth,u.textureHeight,{format:Yt,type:Mn,depthTexture:new oi(u.textureWidth,u.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}else{let se={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(i,t,se),i.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new Ut(p.framebufferWidth,p.framebufferHeight,{format:Yt,type:Mn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ve.setContext(i),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};let J=new E,re=new E;function te(ee,se){se===null?ee.matrixWorld.copy(ee.matrix):ee.matrixWorld.multiplyMatrices(se.matrixWorld,ee.matrix),ee.matrixWorldInverse.copy(ee.matrixWorld).invert()}this.updateCamera=function(ee){if(i===null)return;let se=ee.near,de=ee.far;v.texture!==null&&(v.depthNear>0&&(se=v.depthNear),v.depthFar>0&&(de=v.depthFar)),k.near=N.near=P.near=se,k.far=N.far=P.far=de,H===k.near&&G===k.far||(i.updateRenderState({depthNear:k.near,depthFar:k.far}),H=k.near,G=k.far),P.layers.mask=2|ee.layers.mask,N.layers.mask=4|ee.layers.mask,k.layers.mask=P.layers.mask|N.layers.mask;let pe=ee.parent,oe=k.cameras;te(k,pe);for(let T=0;T<oe.length;T++)te(oe[T],pe);oe.length===2?(function(T,b,U){J.setFromMatrixPosition(b.matrixWorld),re.setFromMatrixPosition(U.matrixWorld);let L=J.distanceTo(re),C=b.projectionMatrix.elements,I=U.projectionMatrix.elements,M=C[14]/(C[10]-1),R=C[14]/(C[10]+1),B=(C[9]+1)/C[5],$=(C[9]-1)/C[5],O=(C[8]-1)/C[0],Z=(I[8]+1)/I[0],q=M*O,Q=M*Z,he=L/(-O+Z),le=he*-O;if(b.matrixWorld.decompose(T.position,T.quaternion,T.scale),T.translateX(le),T.translateZ(he),T.matrixWorld.compose(T.position,T.quaternion,T.scale),T.matrixWorldInverse.copy(T.matrixWorld).invert(),C[10]===-1)T.projectionMatrix.copy(b.projectionMatrix),T.projectionMatrixInverse.copy(b.projectionMatrixInverse);else{let ge=M+he,Me=R+he,Be=q-le,Ue=Q+(L-le),_e=B*R/Me*ge,ze=$*R/Me*ge;T.projectionMatrix.makePerspective(Be,Ue,_e,ze,ge,Me),T.projectionMatrixInverse.copy(T.projectionMatrix).invert()}})(k,P,N):k.projectionMatrix.copy(P.projectionMatrix),(function(T,b,U){U===null?T.matrix.copy(b.matrixWorld):(T.matrix.copy(U.matrixWorld),T.matrix.invert(),T.matrix.multiply(b.matrixWorld)),T.matrix.decompose(T.position,T.quaternion,T.scale),T.updateMatrixWorld(!0),T.projectionMatrix.copy(b.projectionMatrix),T.projectionMatrixInverse.copy(b.projectionMatrixInverse),T.isPerspectiveCamera&&(T.fov=2*ji*Math.atan(1/T.projectionMatrix.elements[5]),T.zoom=1)})(ee,k,pe)},this.getCamera=function(){return k},this.getFoveation=function(){if(u!==null||p!==null)return l},this.setFoveation=function(ee){l=ee,u!==null&&(u.fixedFoveation=ee),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=ee)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(k)};let fe=null,ve=new zh;ve.setAnimationLoop((function(ee,se){if(h=se.getViewerPose(c||a),f=se,h!==null){let de=h.views;p!==null&&(e.setRenderTargetFramebuffer(_,p.framebuffer),e.setRenderTarget(_));let pe=!1;de.length!==k.cameras.length&&(k.cameras.length=0,pe=!0);for(let T=0;T<de.length;T++){let b=de[T],U=null;if(p!==null)U=p.getViewport(b);else{let C=d.getViewSubImage(u,b);U=C.viewport,T===0&&(e.setRenderTargetTextures(_,C.colorTexture,u.ignoreDepthValues?void 0:C.depthStencilTexture),e.setRenderTarget(_))}let L=F[T];L===void 0&&(L=new pt,L.layers.enable(T),L.viewport=new qe,F[T]=L),L.matrix.fromArray(b.transform.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale),L.projectionMatrix.fromArray(b.projectionMatrix),L.projectionMatrixInverse.copy(L.projectionMatrix).invert(),L.viewport.set(U.x,U.y,U.width,U.height),T===0&&(k.matrix.copy(L.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),pe===!0&&k.cameras.push(L)}let oe=i.enabledFeatures;if(oe&&oe.includes("depth-sensing")){let T=d.getDepthInformation(de[0]);T&&T.isValid&&T.texture&&v.init(e,T,i.renderState)}}for(let de=0;de<x.length;de++){let pe=y[de],oe=x[de];pe!==null&&oe!==void 0&&oe.update(pe,se,c||a)}fe&&fe(ee,se),se.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:se}),f=null})),this.setAnimationLoop=function(ee){fe=ee},this.dispose=function(){}}},yi=new Ot,B0=new Ce;function z0(r,e){function t(i,s){i.matrixAutoUpdate===!0&&i.updateMatrix(),s.value.copy(i.matrix)}function n(i,s){i.opacity.value=s.opacity,s.color&&i.diffuse.value.copy(s.color),s.emissive&&i.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(i.map.value=s.map,t(s.map,i.mapTransform)),s.alphaMap&&(i.alphaMap.value=s.alphaMap,t(s.alphaMap,i.alphaMapTransform)),s.bumpMap&&(i.bumpMap.value=s.bumpMap,t(s.bumpMap,i.bumpMapTransform),i.bumpScale.value=s.bumpScale,s.side===vt&&(i.bumpScale.value*=-1)),s.normalMap&&(i.normalMap.value=s.normalMap,t(s.normalMap,i.normalMapTransform),i.normalScale.value.copy(s.normalScale),s.side===vt&&i.normalScale.value.negate()),s.displacementMap&&(i.displacementMap.value=s.displacementMap,t(s.displacementMap,i.displacementMapTransform),i.displacementScale.value=s.displacementScale,i.displacementBias.value=s.displacementBias),s.emissiveMap&&(i.emissiveMap.value=s.emissiveMap,t(s.emissiveMap,i.emissiveMapTransform)),s.specularMap&&(i.specularMap.value=s.specularMap,t(s.specularMap,i.specularMapTransform)),s.alphaTest>0&&(i.alphaTest.value=s.alphaTest);let a=e.get(s),o=a.envMap,l=a.envMapRotation;o&&(i.envMap.value=o,yi.copy(l),yi.x*=-1,yi.y*=-1,yi.z*=-1,o.isCubeTexture&&o.isRenderTargetTexture===!1&&(yi.y*=-1,yi.z*=-1),i.envMapRotation.value.setFromMatrix4(B0.makeRotationFromEuler(yi)),i.flipEnvMap.value=o.isCubeTexture&&o.isRenderTargetTexture===!1?-1:1,i.reflectivity.value=s.reflectivity,i.ior.value=s.ior,i.refractionRatio.value=s.refractionRatio),s.lightMap&&(i.lightMap.value=s.lightMap,i.lightMapIntensity.value=s.lightMapIntensity,t(s.lightMap,i.lightMapTransform)),s.aoMap&&(i.aoMap.value=s.aoMap,i.aoMapIntensity.value=s.aoMapIntensity,t(s.aoMap,i.aoMapTransform))}return{refreshFogUniforms:function(i,s){s.color.getRGB(i.fogColor.value,Xl(r)),s.isFog?(i.fogNear.value=s.near,i.fogFar.value=s.far):s.isFogExp2&&(i.fogDensity.value=s.density)},refreshMaterialUniforms:function(i,s,a,o,l){s.isMeshBasicMaterial||s.isMeshLambertMaterial?n(i,s):s.isMeshToonMaterial?(n(i,s),(function(c,h){h.gradientMap&&(c.gradientMap.value=h.gradientMap)})(i,s)):s.isMeshPhongMaterial?(n(i,s),(function(c,h){c.specular.value.copy(h.specular),c.shininess.value=Math.max(h.shininess,1e-4)})(i,s)):s.isMeshStandardMaterial?(n(i,s),(function(c,h){c.metalness.value=h.metalness,h.metalnessMap&&(c.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,c.metalnessMapTransform)),c.roughness.value=h.roughness,h.roughnessMap&&(c.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,c.roughnessMapTransform)),h.envMap&&(c.envMapIntensity.value=h.envMapIntensity)})(i,s),s.isMeshPhysicalMaterial&&(function(c,h,d){c.ior.value=h.ior,h.sheen>0&&(c.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),c.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(c.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,c.sheenColorMapTransform)),h.sheenRoughnessMap&&(c.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,c.sheenRoughnessMapTransform))),h.clearcoat>0&&(c.clearcoat.value=h.clearcoat,c.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(c.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,c.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(c.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,c.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(c.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,c.clearcoatNormalMapTransform),c.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===vt&&c.clearcoatNormalScale.value.negate())),h.dispersion>0&&(c.dispersion.value=h.dispersion),h.iridescence>0&&(c.iridescence.value=h.iridescence,c.iridescenceIOR.value=h.iridescenceIOR,c.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],c.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(c.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,c.iridescenceMapTransform)),h.iridescenceThicknessMap&&(c.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,c.iridescenceThicknessMapTransform))),h.transmission>0&&(c.transmission.value=h.transmission,c.transmissionSamplerMap.value=d.texture,c.transmissionSamplerSize.value.set(d.width,d.height),h.transmissionMap&&(c.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,c.transmissionMapTransform)),c.thickness.value=h.thickness,h.thicknessMap&&(c.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,c.thicknessMapTransform)),c.attenuationDistance.value=h.attenuationDistance,c.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(c.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(c.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,c.anisotropyMapTransform))),c.specularIntensity.value=h.specularIntensity,c.specularColor.value.copy(h.specularColor),h.specularColorMap&&(c.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,c.specularColorMapTransform)),h.specularIntensityMap&&(c.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,c.specularIntensityMapTransform))})(i,s,l)):s.isMeshMatcapMaterial?(n(i,s),(function(c,h){h.matcap&&(c.matcap.value=h.matcap)})(i,s)):s.isMeshDepthMaterial?n(i,s):s.isMeshDistanceMaterial?(n(i,s),(function(c,h){let d=e.get(h).light;c.referencePosition.value.setFromMatrixPosition(d.matrixWorld),c.nearDistance.value=d.shadow.camera.near,c.farDistance.value=d.shadow.camera.far})(i,s)):s.isMeshNormalMaterial?n(i,s):s.isLineBasicMaterial?((function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform))})(i,s),s.isLineDashedMaterial&&(function(c,h){c.dashSize.value=h.dashSize,c.totalSize.value=h.dashSize+h.gapSize,c.scale.value=h.scale})(i,s)):s.isPointsMaterial?(function(c,h,d,u){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.size.value=h.size*d,c.scale.value=.5*u,h.map&&(c.map.value=h.map,t(h.map,c.uvTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(i,s,a,o):s.isSpriteMaterial?(function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.rotation.value=h.rotation,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(i,s):s.isShadowMaterial?(i.color.value.copy(s.color),i.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}}}function G0(r,e,t,n){let i={},s={},a=[],o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function l(d,u,p,f){let v=d.value,m=u+"_"+p;if(f[m]===void 0)return f[m]=typeof v=="number"||typeof v=="boolean"?v:v.clone(),!0;{let g=f[m];if(typeof v=="number"||typeof v=="boolean"){if(g!==v)return f[m]=v,!0}else if(g.equals(v)===!1)return g.copy(v),!0}return!1}function c(d){let u={boundary:0,storage:0};return typeof d=="number"||typeof d=="boolean"?(u.boundary=4,u.storage=4):d.isVector2?(u.boundary=8,u.storage=8):d.isVector3||d.isColor?(u.boundary=16,u.storage=12):d.isVector4?(u.boundary=16,u.storage=16):d.isMatrix3?(u.boundary=48,u.storage=48):d.isMatrix4?(u.boundary=64,u.storage=64):d.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",d),u}function h(d){let u=d.target;u.removeEventListener("dispose",h);let p=a.indexOf(u.__bindingPointIndex);a.splice(p,1),r.deleteBuffer(i[u.id]),delete i[u.id],delete s[u.id]}return{bind:function(d,u){let p=u.program;n.uniformBlockBinding(d,p)},update:function(d,u){let p=i[d.id];p===void 0&&((function(m){let g=m.uniforms,_=0,x=16;for(let A=0,w=g.length;A<w;A++){let P=Array.isArray(g[A])?g[A]:[g[A]];for(let N=0,F=P.length;N<F;N++){let k=P[N],H=Array.isArray(k.value)?k.value:[k.value];for(let G=0,j=H.length;G<j;G++){let V=c(H[G]),Y=_%x,J=Y%V.boundary,re=Y+J;_+=J,re!==0&&x-re<V.storage&&(_+=x-re),k.__data=new Float32Array(V.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=_,_+=V.storage}}}let y=_%x;y>0&&(_+=x-y),m.__size=_,m.__cache={}})(d),p=(function(m){let g=(function(){for(let A=0;A<o;A++)if(a.indexOf(A)===-1)return a.push(A),A;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0})();m.__bindingPointIndex=g;let _=r.createBuffer(),x=m.__size,y=m.usage;return r.bindBuffer(r.UNIFORM_BUFFER,_),r.bufferData(r.UNIFORM_BUFFER,x,y),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,g,_),_})(d),i[d.id]=p,d.addEventListener("dispose",h));let f=u.program;n.updateUBOMapping(d,f);let v=e.render.frame;s[d.id]!==v&&((function(m){let g=i[m.id],_=m.uniforms,x=m.__cache;r.bindBuffer(r.UNIFORM_BUFFER,g);for(let y=0,A=_.length;y<A;y++){let w=Array.isArray(_[y])?_[y]:[_[y]];for(let P=0,N=w.length;P<N;P++){let F=w[P];if(l(F,y,P,x)===!0){let k=F.__offset,H=Array.isArray(F.value)?F.value:[F.value],G=0;for(let j=0;j<H.length;j++){let V=H[j],Y=c(V);typeof V=="number"||typeof V=="boolean"?(F.__data[0]=V,r.bufferSubData(r.UNIFORM_BUFFER,k+G,F.__data)):V.isMatrix3?(F.__data[0]=V.elements[0],F.__data[1]=V.elements[1],F.__data[2]=V.elements[2],F.__data[3]=0,F.__data[4]=V.elements[3],F.__data[5]=V.elements[4],F.__data[6]=V.elements[5],F.__data[7]=0,F.__data[8]=V.elements[6],F.__data[9]=V.elements[7],F.__data[10]=V.elements[8],F.__data[11]=0):(V.toArray(F.__data,G),G+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,k,F.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)})(d),s[d.id]=v)},dispose:function(){for(let d in i)r.deleteBuffer(i[d]);a=[],i={},s={}}}}var to=class{constructor(e={}){let{canvas:t=oh(),context:n=null,depth:i=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=e,p;if(this.isWebGLRenderer=!0,n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let f=new Uint32Array(4),v=new Int32Array(4),m=null,g=null,_=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=_t,this.toneMapping=yn,this.toneMappingExposure=1;let y=this,A=!1,w=0,P=0,N=null,F=-1,k=null,H=new qe,G=new qe,j=null,V=new ye(0),Y=0,J=t.width,re=t.height,te=1,fe=null,ve=null,ee=new qe(0,0,J,re),se=new qe(0,0,J,re),de=!1,pe=new ai,oe=!1,T=!1;this.transmissionResolutionScale=1;let b=new Ce,U=new Ce,L=new E,C=new qe,I={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},M=!1;function R(){return N===null?te:1}let B,$,O,Z,q,Q,he,le,ge,Me,Be,Ue,_e,ze,He,Ze,me,Ne,Ve,wi,ms,zt,Jt,Wn,D=n;function ur(S,z){return t.getContext(S,z)}try{let S={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"172"}`),t.addEventListener("webglcontextlost",Mc,!1),t.addEventListener("webglcontextrestored",Sc,!1),t.addEventListener("webglcontextcreationerror",bc,!1),D===null){let z="webgl2";if(D=ur(z,S),D===null)throw ur(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}function yc(){B=new Md(D),B.init(),zt=new F0(D,B),$=new _d(D,B,e,zt),O=new U0(D,B),$.reverseDepthBuffer&&u&&O.buffers.depth.setReversed(!0),Z=new Td(D),q=new T0,Q=new N0(D,B,O,q,$,zt,Z),he=new xd(y),le=new yd(y),ge=new dd(D),Jt=new fd(D,ge),Me=new Sd(D,ge,Z,Jt),Be=new Ed(D,Me,ge,Z),Ve=new wd(D,$,Q),Ze=new vd(q),Ue=new b0(y,he,le,B,$,Jt,Ze),_e=new z0(y,q),ze=new E0,He=new I0(B),Ne=new md(y,he,le,O,Be,p,l),me=new L0(y,Be,$),Wn=new G0(D,Z,$,O),wi=new gd(D,B,Z),ms=new bd(D,B,Z),Z.programs=Ue.programs,y.capabilities=$,y.extensions=B,y.properties=q,y.renderLists=ze,y.shadowMap=me,y.state=O,y.info=Z}yc();let ot=new lc(y,D);function Mc(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function Sc(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let S=Z.autoReset,z=me.enabled,X=me.autoUpdate,K=me.needsUpdate,W=me.type;yc(),Z.autoReset=S,me.enabled=z,me.autoUpdate=X,me.needsUpdate=K,me.type=W}function bc(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Tc(S){let z=S.target;z.removeEventListener("dispose",Tc),(function(X){(function(K){let W=q.get(K).programs;W!==void 0&&(W.forEach((function(ne){Ue.releaseProgram(ne)})),K.isShaderMaterial&&Ue.releaseShaderCache(K))})(X),q.remove(X)})(z)}function wc(S,z,X){S.transparent===!0&&S.side===Bt&&S.forceSinglePass===!1?(S.side=vt,S.needsUpdate=!0,gs(S,z,X),S.side=er,S.needsUpdate=!0,gs(S,z,X),S.side=Bt):gs(S,z,X)}this.xr=ot,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let S=B.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=B.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return te},this.setPixelRatio=function(S){S!==void 0&&(te=S,this.setSize(J,re,!1))},this.getSize=function(S){return S.set(J,re)},this.setSize=function(S,z,X=!0){ot.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(J=S,re=z,t.width=Math.floor(S*te),t.height=Math.floor(z*te),X===!0&&(t.style.width=S+"px",t.style.height=z+"px"),this.setViewport(0,0,S,z))},this.getDrawingBufferSize=function(S){return S.set(J*te,re*te).floor()},this.setDrawingBufferSize=function(S,z,X){J=S,re=z,te=X,t.width=Math.floor(S*X),t.height=Math.floor(z*X),this.setViewport(0,0,S,z)},this.getCurrentViewport=function(S){return S.copy(H)},this.getViewport=function(S){return S.copy(ee)},this.setViewport=function(S,z,X,K){S.isVector4?ee.set(S.x,S.y,S.z,S.w):ee.set(S,z,X,K),O.viewport(H.copy(ee).multiplyScalar(te).round())},this.getScissor=function(S){return S.copy(se)},this.setScissor=function(S,z,X,K){S.isVector4?se.set(S.x,S.y,S.z,S.w):se.set(S,z,X,K),O.scissor(G.copy(se).multiplyScalar(te).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(S){O.setScissorTest(de=S)},this.setOpaqueSort=function(S){fe=S},this.setTransparentSort=function(S){ve=S},this.getClearColor=function(S){return S.copy(Ne.getClearColor())},this.setClearColor=function(){Ne.setClearColor.apply(Ne,arguments)},this.getClearAlpha=function(){return Ne.getClearAlpha()},this.setClearAlpha=function(){Ne.setClearAlpha.apply(Ne,arguments)},this.clear=function(S=!0,z=!0,X=!0){let K=0;if(S){let W=!1;if(N!==null){let ne=N.texture.format;W=ne===fl||ne===ml||ne===Ha}if(W){let ne=N.texture.type,ce=ne===Mn||ne===Gn||ne===nr||ne===rr||ne===Ga||ne===ka,ue=Ne.getClearColor(),xe=Ne.getClearAlpha(),we=ue.r,be=ue.g,Ee=ue.b;ce?(f[0]=we,f[1]=be,f[2]=Ee,f[3]=xe,D.clearBufferuiv(D.COLOR,0,f)):(v[0]=we,v[1]=be,v[2]=Ee,v[3]=xe,D.clearBufferiv(D.COLOR,0,v))}else K|=D.COLOR_BUFFER_BIT}z&&(K|=D.DEPTH_BUFFER_BIT),X&&(K|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Mc,!1),t.removeEventListener("webglcontextrestored",Sc,!1),t.removeEventListener("webglcontextcreationerror",bc,!1),Ne.dispose(),ze.dispose(),He.dispose(),q.dispose(),he.dispose(),le.dispose(),Be.dispose(),Jt.dispose(),Wn.dispose(),Ue.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",Ec),ot.removeEventListener("sessionend",Ac),Xn.stop()},this.renderBufferDirect=function(S,z,X,K,W,ne){z===null&&(z=I);let ce=W.isMesh&&W.matrixWorld.determinant()<0,ue=(function(ke,$e,ft,Ie,Te){$e.isScene!==!0&&($e=I),Q.resetTextureUnits();let Gt=$e.fog,xo=Ie.isMeshStandardMaterial?$e.environment:null,_s=N===null?y.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:ti,wn=(Ie.isMeshStandardMaterial?le:he).get(Ie.envMap||xo),Kt=Ie.vertexColors===!0&&!!ft.attributes.color&&ft.attributes.color.itemSize===4,Ei=!!ft.attributes.tangent&&(!!Ie.normalMap||Ie.anisotropy>0),an=!!ft.morphAttributes.position,yo=!!ft.morphAttributes.normal,Ai=!!ft.morphAttributes.color,Dc=yn;Ie.toneMapped&&(N!==null&&N.isXRRenderTarget!==!0||(Dc=y.toneMapping));let Uc=ft.morphAttributes.position||ft.morphAttributes.normal||ft.morphAttributes.color,Pu=Uc!==void 0?Uc.length:0,Fe=q.get(Ie),Iu=g.state.lights;if(oe===!0&&(T===!0||ke!==k)){let Pt=ke===k&&Ie.id===F;Ze.setState(Ie,ke,Pt)}let kt=!1;Ie.version===Fe.__version?Fe.needsLights&&Fe.lightsStateVersion!==Iu.state.version||Fe.outputColorSpace!==_s||Te.isBatchedMesh&&Fe.batching===!1?kt=!0:Te.isBatchedMesh||Fe.batching!==!0?Te.isBatchedMesh&&Fe.batchingColor===!0&&Te.colorTexture===null||Te.isBatchedMesh&&Fe.batchingColor===!1&&Te.colorTexture!==null||Te.isInstancedMesh&&Fe.instancing===!1?kt=!0:Te.isInstancedMesh||Fe.instancing!==!0?Te.isSkinnedMesh&&Fe.skinning===!1?kt=!0:Te.isSkinnedMesh||Fe.skinning!==!0?Te.isInstancedMesh&&Fe.instancingColor===!0&&Te.instanceColor===null||Te.isInstancedMesh&&Fe.instancingColor===!1&&Te.instanceColor!==null||Te.isInstancedMesh&&Fe.instancingMorph===!0&&Te.morphTexture===null||Te.isInstancedMesh&&Fe.instancingMorph===!1&&Te.morphTexture!==null||Fe.envMap!==wn||Ie.fog===!0&&Fe.fog!==Gt?kt=!0:Fe.numClippingPlanes===void 0||Fe.numClippingPlanes===Ze.numPlanes&&Fe.numIntersection===Ze.numIntersection?(Fe.vertexAlphas!==Kt||Fe.vertexTangents!==Ei||Fe.morphTargets!==an||Fe.morphNormals!==yo||Fe.morphColors!==Ai||Fe.toneMapping!==Dc||Fe.morphTargetsCount!==Pu)&&(kt=!0):kt=!0:kt=!0:kt=!0:kt=!0:(kt=!0,Fe.__version=Ie.version);let jn=Fe.currentProgram;kt===!0&&(jn=gs(Ie,$e,Te));let Nc=!1,dr=!1,Mo=!1,Qe=jn.getUniforms(),En=Fe.uniforms;if(O.useProgram(jn.program)&&(Nc=!0,dr=!0,Mo=!0),Ie.id!==F&&(F=Ie.id,dr=!0),Nc||k!==ke){O.buffers.depth.getReversed()?(b.copy(ke.projectionMatrix),ch(b),hh(b),Qe.setValue(D,"projectionMatrix",b)):Qe.setValue(D,"projectionMatrix",ke.projectionMatrix),Qe.setValue(D,"viewMatrix",ke.matrixWorldInverse);let Pt=Qe.map.cameraPosition;Pt!==void 0&&Pt.setValue(D,L.setFromMatrixPosition(ke.matrixWorld)),$.logarithmicDepthBuffer&&Qe.setValue(D,"logDepthBufFC",2/(Math.log(ke.far+1)/Math.LN2)),(Ie.isMeshPhongMaterial||Ie.isMeshToonMaterial||Ie.isMeshLambertMaterial||Ie.isMeshBasicMaterial||Ie.isMeshStandardMaterial||Ie.isShaderMaterial)&&Qe.setValue(D,"isOrthographic",ke.isOrthographicCamera===!0),k!==ke&&(k=ke,dr=!0,Mo=!0)}if(Te.isSkinnedMesh){Qe.setOptional(D,Te,"bindMatrix"),Qe.setOptional(D,Te,"bindMatrixInverse");let Pt=Te.skeleton;Pt&&(Pt.boneTexture===null&&Pt.computeBoneTexture(),Qe.setValue(D,"boneTexture",Pt.boneTexture,Q))}Te.isBatchedMesh&&(Qe.setOptional(D,Te,"batchingTexture"),Qe.setValue(D,"batchingTexture",Te._matricesTexture,Q),Qe.setOptional(D,Te,"batchingIdTexture"),Qe.setValue(D,"batchingIdTexture",Te._indirectTexture,Q),Qe.setOptional(D,Te,"batchingColorTexture"),Te._colorsTexture!==null&&Qe.setValue(D,"batchingColorTexture",Te._colorsTexture,Q));let So=ft.morphAttributes;So.position===void 0&&So.normal===void 0&&So.color===void 0||Ve.update(Te,ft,jn),(dr||Fe.receiveShadow!==Te.receiveShadow)&&(Fe.receiveShadow=Te.receiveShadow,Qe.setValue(D,"receiveShadow",Te.receiveShadow)),Ie.isMeshGouraudMaterial&&Ie.envMap!==null&&(En.envMap.value=wn,En.flipEnvMap.value=wn.isCubeTexture&&wn.isRenderTargetTexture===!1?-1:1),Ie.isMeshStandardMaterial&&Ie.envMap===null&&$e.environment!==null&&(En.envMapIntensity.value=$e.environmentIntensity),dr&&(Qe.setValue(D,"toneMappingExposure",y.toneMappingExposure),Fe.needsLights&&(Vt=Mo,($t=En).ambientLightColor.needsUpdate=Vt,$t.lightProbe.needsUpdate=Vt,$t.directionalLights.needsUpdate=Vt,$t.directionalLightShadows.needsUpdate=Vt,$t.pointLights.needsUpdate=Vt,$t.pointLightShadows.needsUpdate=Vt,$t.spotLights.needsUpdate=Vt,$t.spotLightShadows.needsUpdate=Vt,$t.rectAreaLights.needsUpdate=Vt,$t.hemisphereLights.needsUpdate=Vt),Gt&&Ie.fog===!0&&_e.refreshFogUniforms(En,Gt),_e.refreshMaterialUniforms(En,Ie,te,re,g.state.transmissionRenderTarget[ke.id]),ar.upload(D,Ic(Fe),En,Q));var $t,Vt;if(Ie.isShaderMaterial&&Ie.uniformsNeedUpdate===!0&&(ar.upload(D,Ic(Fe),En,Q),Ie.uniformsNeedUpdate=!1),Ie.isSpriteMaterial&&Qe.setValue(D,"center",Te.center),Qe.setValue(D,"modelViewMatrix",Te.modelViewMatrix),Qe.setValue(D,"normalMatrix",Te.normalMatrix),Qe.setValue(D,"modelMatrix",Te.matrixWorld),Ie.isShaderMaterial||Ie.isRawShaderMaterial){let Pt=Ie.uniformsGroups;for(let bo=0,Lu=Pt.length;bo<Lu;bo++){let Fc=Pt[bo];Wn.update(Fc,jn),Wn.bind(Fc,jn)}}return jn})(S,z,X,K,W);O.setMaterial(K,ce);let xe=X.index,we=1;if(K.wireframe===!0){if(xe=Me.getWireframeAttribute(X),xe===void 0)return;we=2}let be=X.drawRange,Ee=X.attributes.position,De=be.start*we,We=(be.start+be.count)*we;ne!==null&&(De=Math.max(De,ne.start*we),We=Math.min(We,(ne.start+ne.count)*we)),xe!==null?(De=Math.max(De,0),We=Math.min(We,xe.count)):Ee!=null&&(De=Math.max(De,0),We=Math.min(We,Ee.count));let ht=We-De;if(ht<0||ht===1/0)return;let Xe;Jt.setup(W,K,ue,X,xe);let Ye=wi;if(xe!==null&&(Xe=ge.get(xe),Ye=ms,Ye.setIndex(Xe)),W.isMesh)K.wireframe===!0?(O.setLineWidth(K.wireframeLinewidth*R()),Ye.setMode(D.LINES)):Ye.setMode(D.TRIANGLES);else if(W.isLine){let ke=K.linewidth;ke===void 0&&(ke=1),O.setLineWidth(ke*R()),W.isLineSegments?Ye.setMode(D.LINES):W.isLineLoop?Ye.setMode(D.LINE_LOOP):Ye.setMode(D.LINE_STRIP)}else W.isPoints?Ye.setMode(D.POINTS):W.isSprite&&Ye.setMode(D.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)Ye.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if(B.get("WEBGL_multi_draw"))Ye.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let ke=W._multiDrawStarts,$e=W._multiDrawCounts,ft=W._multiDrawCount,Ie=xe?ge.get(xe).bytesPerElement:1,Te=q.get(K).currentProgram.getUniforms();for(let Gt=0;Gt<ft;Gt++)Te.setValue(D,"_gl_DrawID",Gt),Ye.render(ke[Gt]/Ie,$e[Gt])}else if(W.isInstancedMesh)Ye.renderInstances(De,ht,W.count);else if(X.isInstancedBufferGeometry){let ke=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,$e=Math.min(X.instanceCount,ke);Ye.renderInstances(De,ht,$e)}else Ye.render(De,ht)},this.compile=function(S,z,X=null){X===null&&(X=S),g=He.get(X),g.init(z),x.push(g),X.traverseVisible((function(W){W.isLight&&W.layers.test(z.layers)&&(g.pushLight(W),W.castShadow&&g.pushShadow(W))})),S!==X&&S.traverseVisible((function(W){W.isLight&&W.layers.test(z.layers)&&(g.pushLight(W),W.castShadow&&g.pushShadow(W))})),g.setupLights();let K=new Set;return S.traverse((function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let ne=W.material;if(ne)if(Array.isArray(ne))for(let ce=0;ce<ne.length;ce++){let ue=ne[ce];wc(ue,X,W),K.add(ue)}else wc(ne,X,W),K.add(ne)})),x.pop(),g=null,K},this.compileAsync=function(S,z,X=null){let K=this.compile(S,z,X);return new Promise((W=>{function ne(){K.forEach((function(ce){q.get(ce).currentProgram.isReady()&&K.delete(ce)})),K.size!==0?setTimeout(ne,10):W(S)}B.get("KHR_parallel_shader_compile")!==null?ne():setTimeout(ne,10)}))};let _o=null;function Ec(){Xn.stop()}function Ac(){Xn.start()}let Xn=new zh;function vo(S,z,X,K){if(S.visible===!1)return;if(S.layers.test(z.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(z);else if(S.isLight)g.pushLight(S),S.castShadow&&g.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||pe.intersectsSprite(S)){K&&C.setFromMatrixPosition(S.matrixWorld).applyMatrix4(U);let ne=Be.update(S),ce=S.material;ce.visible&&m.push(S,ne,ce,X,C.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||pe.intersectsObject(S))){let ne=Be.update(S),ce=S.material;if(K&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),C.copy(S.boundingSphere.center)):(ne.boundingSphere===null&&ne.computeBoundingSphere(),C.copy(ne.boundingSphere.center)),C.applyMatrix4(S.matrixWorld).applyMatrix4(U)),Array.isArray(ce)){let ue=ne.groups;for(let xe=0,we=ue.length;xe<we;xe++){let be=ue[xe],Ee=ce[be.materialIndex];Ee&&Ee.visible&&m.push(S,ne,Ee,X,C.z,be)}}else ce.visible&&m.push(S,ne,ce,X,C.z,null)}}let W=S.children;for(let ne=0,ce=W.length;ne<ce;ne++)vo(W[ne],z,X,K)}function Cc(S,z,X,K){let W=S.opaque,ne=S.transmissive,ce=S.transparent;g.setupLightsView(X),oe===!0&&Ze.setGlobalState(y.clippingPlanes,X),K&&O.viewport(H.copy(K)),W.length>0&&fs(W,z,X),ne.length>0&&fs(ne,z,X),ce.length>0&&fs(ce,z,X),O.buffers.depth.setTest(!0),O.buffers.depth.setMask(!0),O.buffers.color.setMask(!0),O.setPolygonOffset(!1)}function Rc(S,z,X,K){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[K.id]===void 0&&(g.state.transmissionRenderTarget[K.id]=new Ut(1,1,{generateMipmaps:!0,type:B.has("EXT_color_buffer_half_float")||B.has("EXT_color_buffer_float")?ir:Mn,minFilter:mi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Oe.workingColorSpace}));let W=g.state.transmissionRenderTarget[K.id],ne=K.viewport||H;W.setSize(ne.z*y.transmissionResolutionScale,ne.w*y.transmissionResolutionScale);let ce=y.getRenderTarget();y.setRenderTarget(W),y.getClearColor(V),Y=y.getClearAlpha(),Y<1&&y.setClearColor(16777215,.5),y.clear(),M&&Ne.render(X);let ue=y.toneMapping;y.toneMapping=yn;let xe=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),g.setupLightsView(K),oe===!0&&Ze.setGlobalState(y.clippingPlanes,K),fs(S,X,K),Q.updateMultisampleRenderTarget(W),Q.updateRenderTargetMipmap(W),B.has("WEBGL_multisampled_render_to_texture")===!1){let we=!1;for(let be=0,Ee=z.length;be<Ee;be++){let De=z[be],We=De.object,ht=De.geometry,Xe=De.material,Ye=De.group;if(Xe.side===Bt&&We.layers.test(K.layers)){let ke=Xe.side;Xe.side=vt,Xe.needsUpdate=!0,Pc(We,X,K,ht,Xe,Ye),Xe.side=ke,Xe.needsUpdate=!0,we=!0}}we===!0&&(Q.updateMultisampleRenderTarget(W),Q.updateRenderTargetMipmap(W))}y.setRenderTarget(ce),y.setClearColor(V,Y),xe!==void 0&&(K.viewport=xe),y.toneMapping=ue}function fs(S,z,X){let K=z.isScene===!0?z.overrideMaterial:null;for(let W=0,ne=S.length;W<ne;W++){let ce=S[W],ue=ce.object,xe=ce.geometry,we=K===null?ce.material:K,be=ce.group;ue.layers.test(X.layers)&&Pc(ue,z,X,xe,we,be)}}function Pc(S,z,X,K,W,ne){S.onBeforeRender(y,z,X,K,W,ne),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),W.onBeforeRender(y,z,X,K,S,ne),W.transparent===!0&&W.side===Bt&&W.forceSinglePass===!1?(W.side=vt,W.needsUpdate=!0,y.renderBufferDirect(X,z,K,W,S,ne),W.side=er,W.needsUpdate=!0,y.renderBufferDirect(X,z,K,W,S,ne),W.side=Bt):y.renderBufferDirect(X,z,K,W,S,ne),S.onAfterRender(y,z,X,K,W,ne)}function gs(S,z,X){z.isScene!==!0&&(z=I);let K=q.get(S),W=g.state.lights,ne=g.state.shadowsArray,ce=W.state.version,ue=Ue.getParameters(S,W.state,ne,z,X),xe=Ue.getProgramCacheKey(ue),we=K.programs;K.environment=S.isMeshStandardMaterial?z.environment:null,K.fog=z.fog,K.envMap=(S.isMeshStandardMaterial?le:he).get(S.envMap||K.environment),K.envMapRotation=K.environment!==null&&S.envMap===null?z.environmentRotation:S.envMapRotation,we===void 0&&(S.addEventListener("dispose",Tc),we=new Map,K.programs=we);let be=we.get(xe);if(be!==void 0){if(K.currentProgram===be&&K.lightsStateVersion===ce)return Lc(S,ue),be}else ue.uniforms=Ue.getUniforms(S),S.onBeforeCompile(ue,y),be=Ue.acquireProgram(ue,xe),we.set(xe,be),K.uniforms=ue.uniforms;let Ee=K.uniforms;return(S.isShaderMaterial||S.isRawShaderMaterial)&&S.clipping!==!0||(Ee.clippingPlanes=Ze.uniform),Lc(S,ue),K.needsLights=(function(De){return De.isMeshLambertMaterial||De.isMeshToonMaterial||De.isMeshPhongMaterial||De.isMeshStandardMaterial||De.isShadowMaterial||De.isShaderMaterial&&De.lights===!0})(S),K.lightsStateVersion=ce,K.needsLights&&(Ee.ambientLightColor.value=W.state.ambient,Ee.lightProbe.value=W.state.probe,Ee.directionalLights.value=W.state.directional,Ee.directionalLightShadows.value=W.state.directionalShadow,Ee.spotLights.value=W.state.spot,Ee.spotLightShadows.value=W.state.spotShadow,Ee.rectAreaLights.value=W.state.rectArea,Ee.ltc_1.value=W.state.rectAreaLTC1,Ee.ltc_2.value=W.state.rectAreaLTC2,Ee.pointLights.value=W.state.point,Ee.pointLightShadows.value=W.state.pointShadow,Ee.hemisphereLights.value=W.state.hemi,Ee.directionalShadowMap.value=W.state.directionalShadowMap,Ee.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ee.spotShadowMap.value=W.state.spotShadowMap,Ee.spotLightMatrix.value=W.state.spotLightMatrix,Ee.spotLightMap.value=W.state.spotLightMap,Ee.pointShadowMap.value=W.state.pointShadowMap,Ee.pointShadowMatrix.value=W.state.pointShadowMatrix),K.currentProgram=be,K.uniformsList=null,be}function Ic(S){if(S.uniformsList===null){let z=S.currentProgram.getUniforms();S.uniformsList=ar.seqWithValue(z.seq,S.uniforms)}return S.uniformsList}function Lc(S,z){let X=q.get(S);X.outputColorSpace=z.outputColorSpace,X.batching=z.batching,X.batchingColor=z.batchingColor,X.instancing=z.instancing,X.instancingColor=z.instancingColor,X.instancingMorph=z.instancingMorph,X.skinning=z.skinning,X.morphTargets=z.morphTargets,X.morphNormals=z.morphNormals,X.morphColors=z.morphColors,X.morphTargetsCount=z.morphTargetsCount,X.numClippingPlanes=z.numClippingPlanes,X.numIntersection=z.numClipIntersection,X.vertexAlphas=z.vertexAlphas,X.vertexTangents=z.vertexTangents,X.toneMapping=z.toneMapping}Xn.setAnimationLoop((function(S){_o&&_o(S)})),typeof self<"u"&&Xn.setContext(self),this.setAnimationLoop=function(S){_o=S,ot.setAnimationLoop(S),S===null?Xn.stop():Xn.start()},ot.addEventListener("sessionstart",Ec),ot.addEventListener("sessionend",Ac),this.render=function(S,z){if(z!==void 0&&z.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(A===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(z),z=ot.getCamera()),S.isScene===!0&&S.onBeforeRender(y,S,z,N),g=He.get(S,x.length),g.init(z),x.push(g),U.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),pe.setFromProjectionMatrix(U),T=this.localClippingEnabled,oe=Ze.init(this.clippingPlanes,T),m=ze.get(S,_.length),m.init(),_.push(m),ot.enabled===!0&&ot.isPresenting===!0){let ne=y.xr.getDepthSensingMesh();ne!==null&&vo(ne,z,-1/0,y.sortObjects)}vo(S,z,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(fe,ve),M=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,M&&Ne.addToRenderList(m,S),this.info.render.frame++,oe===!0&&Ze.beginShadows();let X=g.state.shadowsArray;me.render(X,S,z),oe===!0&&Ze.endShadows(),this.info.autoReset===!0&&this.info.reset();let K=m.opaque,W=m.transmissive;if(g.setupLights(),z.isArrayCamera){let ne=z.cameras;if(W.length>0)for(let ce=0,ue=ne.length;ce<ue;ce++)Rc(K,W,S,ne[ce]);M&&Ne.render(S);for(let ce=0,ue=ne.length;ce<ue;ce++){let xe=ne[ce];Cc(m,S,xe,xe.viewport)}}else W.length>0&&Rc(K,W,S,z),M&&Ne.render(S),Cc(m,S,z);N!==null&&P===0&&(Q.updateMultisampleRenderTarget(N),Q.updateRenderTargetMipmap(N)),S.isScene===!0&&S.onAfterRender(y,S,z),Jt.resetDefaultState(),F=-1,k=null,x.pop(),x.length>0?(g=x[x.length-1],oe===!0&&Ze.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),m=_.length>0?_[_.length-1]:null},this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(S,z,X){q.get(S.texture).__webglTexture=z,q.get(S.depthTexture).__webglTexture=X;let K=q.get(S);K.__hasExternalTextures=!0,K.__autoAllocateDepthBuffer=X===void 0,K.__autoAllocateDepthBuffer||B.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),K.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(S,z){let X=q.get(S);X.__webglFramebuffer=z,X.__useDefaultFramebuffer=z===void 0};let Au=D.createFramebuffer();this.setRenderTarget=function(S,z=0,X=0){N=S,w=z,P=X;let K=!0,W=null,ne=!1,ce=!1;if(S){let ue=q.get(S);if(ue.__useDefaultFramebuffer!==void 0)O.bindFramebuffer(D.FRAMEBUFFER,null),K=!1;else if(ue.__webglFramebuffer===void 0)Q.setupRenderTarget(S);else if(ue.__hasExternalTextures)Q.rebindTextures(S,q.get(S.texture).__webglTexture,q.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let be=S.depthTexture;if(ue.__boundDepthTexture!==be){if(be!==null&&q.has(be)&&(S.width!==be.image.width||S.height!==be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Q.setupDepthRenderbuffer(S)}}let xe=S.texture;(xe.isData3DTexture||xe.isDataArrayTexture||xe.isCompressedArrayTexture)&&(ce=!0);let we=q.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(W=Array.isArray(we[z])?we[z][X]:we[z],ne=!0):W=S.samples>0&&Q.useMultisampledRTT(S)===!1?q.get(S).__webglMultisampledFramebuffer:Array.isArray(we)?we[X]:we,H.copy(S.viewport),G.copy(S.scissor),j=S.scissorTest}else H.copy(ee).multiplyScalar(te).floor(),G.copy(se).multiplyScalar(te).floor(),j=de;if(X!==0&&(W=Au),O.bindFramebuffer(D.FRAMEBUFFER,W)&&K&&O.drawBuffers(S,W),O.viewport(H),O.scissor(G),O.setScissorTest(j),ne){let ue=q.get(S.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue.__webglTexture,X)}else if(ce){let ue=q.get(S.texture),xe=z;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,ue.__webglTexture,X,xe)}else if(S!==null&&X!==0){let ue=q.get(S.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ue.__webglTexture,X)}F=-1},this.readRenderTargetPixels=function(S,z,X,K,W,ne,ce){if(!S||!S.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ue=q.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ce!==void 0&&(ue=ue[ce]),ue){O.bindFramebuffer(D.FRAMEBUFFER,ue);try{let xe=S.texture,we=xe.format,be=xe.type;if(!$.textureFormatReadable(we))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");if(!$.textureTypeReadable(be))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");z>=0&&z<=S.width-K&&X>=0&&X<=S.height-W&&D.readPixels(z,X,K,W,zt.convert(we),zt.convert(be),ne)}finally{let xe=N!==null?q.get(N).__webglFramebuffer:null;O.bindFramebuffer(D.FRAMEBUFFER,xe)}}},this.readRenderTargetPixelsAsync=async function(S,z,X,K,W,ne,ce){if(!S||!S.isWebGLRenderTarget)throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ue=q.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ce!==void 0&&(ue=ue[ce]),ue){let xe=S.texture,we=xe.format,be=xe.type;if(!$.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!$.textureTypeReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(z>=0&&z<=S.width-K&&X>=0&&X<=S.height-W){O.bindFramebuffer(D.FRAMEBUFFER,ue);let Ee=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Ee),D.bufferData(D.PIXEL_PACK_BUFFER,ne.byteLength,D.STREAM_READ),D.readPixels(z,X,K,W,zt.convert(we),zt.convert(be),0);let De=N!==null?q.get(N).__webglFramebuffer:null;O.bindFramebuffer(D.FRAMEBUFFER,De);let We=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await lh(D,We,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Ee),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ne),D.deleteBuffer(Ee),D.deleteSync(We),ne}throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(S,z=null,X=0){S.isTexture!==!0&&(_i("WebGLRenderer: copyFramebufferToTexture function signature has changed."),z=arguments[0]||null,S=arguments[1]);let K=Math.pow(2,-X),W=Math.floor(S.image.width*K),ne=Math.floor(S.image.height*K),ce=z!==null?z.x:0,ue=z!==null?z.y:0;Q.setTexture2D(S,0),D.copyTexSubImage2D(D.TEXTURE_2D,X,0,0,ce,ue,W,ne),O.unbindTexture()};let Cu=D.createFramebuffer(),Ru=D.createFramebuffer();this.copyTextureToTexture=function(S,z,X=null,K=null,W=0,ne=null){let ce,ue,xe,we,be,Ee,De,We,ht;S.isTexture!==!0&&(_i("WebGLRenderer: copyTextureToTexture function signature has changed."),K=arguments[0]||null,S=arguments[1],z=arguments[2],ne=arguments[3]||0,X=null),ne===null&&(W!==0?(_i("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ne=W,W=0):ne=0);let Xe=S.isCompressedTexture?S.mipmaps[ne]:S.image;if(X!==null)ce=X.max.x-X.min.x,ue=X.max.y-X.min.y,xe=X.isBox3?X.max.z-X.min.z:1,we=X.min.x,be=X.min.y,Ee=X.isBox3?X.min.z:0;else{let Kt=Math.pow(2,-W);ce=Math.floor(Xe.width*Kt),ue=Math.floor(Xe.height*Kt),xe=S.isDataArrayTexture?Xe.depth:S.isData3DTexture?Math.floor(Xe.depth*Kt):1,we=0,be=0,Ee=0}K!==null?(De=K.x,We=K.y,ht=K.z):(De=0,We=0,ht=0);let Ye=zt.convert(z.format),ke=zt.convert(z.type),$e;z.isData3DTexture?(Q.setTexture3D(z,0),$e=D.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(Q.setTexture2DArray(z,0),$e=D.TEXTURE_2D_ARRAY):(Q.setTexture2D(z,0),$e=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,z.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,z.unpackAlignment);let ft=D.getParameter(D.UNPACK_ROW_LENGTH),Ie=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Te=D.getParameter(D.UNPACK_SKIP_PIXELS),Gt=D.getParameter(D.UNPACK_SKIP_ROWS),xo=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,Xe.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Xe.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,we),D.pixelStorei(D.UNPACK_SKIP_ROWS,be),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Ee);let _s=S.isDataArrayTexture||S.isData3DTexture,wn=z.isDataArrayTexture||z.isData3DTexture;if(S.isDepthTexture){let Kt=q.get(S),Ei=q.get(z),an=q.get(Kt.__renderTarget),yo=q.get(Ei.__renderTarget);O.bindFramebuffer(D.READ_FRAMEBUFFER,an.__webglFramebuffer),O.bindFramebuffer(D.DRAW_FRAMEBUFFER,yo.__webglFramebuffer);for(let Ai=0;Ai<xe;Ai++)_s&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,q.get(S).__webglTexture,W,Ee+Ai),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,q.get(z).__webglTexture,ne,ht+Ai)),D.blitFramebuffer(we,be,ce,ue,De,We,ce,ue,D.DEPTH_BUFFER_BIT,D.NEAREST);O.bindFramebuffer(D.READ_FRAMEBUFFER,null),O.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(W!==0||S.isRenderTargetTexture||q.has(S)){let Kt=q.get(S),Ei=q.get(z);O.bindFramebuffer(D.READ_FRAMEBUFFER,Cu),O.bindFramebuffer(D.DRAW_FRAMEBUFFER,Ru);for(let an=0;an<xe;an++)_s?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Kt.__webglTexture,W,Ee+an):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Kt.__webglTexture,W),wn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ei.__webglTexture,ne,ht+an):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ei.__webglTexture,ne),W!==0?D.blitFramebuffer(we,be,ce,ue,De,We,ce,ue,D.COLOR_BUFFER_BIT,D.NEAREST):wn?D.copyTexSubImage3D($e,ne,De,We,ht+an,we,be,ce,ue):D.copyTexSubImage2D($e,ne,De,We,we,be,ce,ue);O.bindFramebuffer(D.READ_FRAMEBUFFER,null),O.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else wn?S.isDataTexture||S.isData3DTexture?D.texSubImage3D($e,ne,De,We,ht,ce,ue,xe,Ye,ke,Xe.data):z.isCompressedArrayTexture?D.compressedTexSubImage3D($e,ne,De,We,ht,ce,ue,xe,Ye,Xe.data):D.texSubImage3D($e,ne,De,We,ht,ce,ue,xe,Ye,ke,Xe):S.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ne,De,We,ce,ue,Ye,ke,Xe.data):S.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ne,De,We,Xe.width,Xe.height,Ye,Xe.data):D.texSubImage2D(D.TEXTURE_2D,ne,De,We,ce,ue,Ye,ke,Xe);D.pixelStorei(D.UNPACK_ROW_LENGTH,ft),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Ie),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Te),D.pixelStorei(D.UNPACK_SKIP_ROWS,Gt),D.pixelStorei(D.UNPACK_SKIP_IMAGES,xo),ne===0&&z.generateMipmaps&&D.generateMipmap($e),O.unbindTexture()},this.copyTextureToTexture3D=function(S,z,X=null,K=null,W=0){return S.isTexture!==!0&&(_i("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,K=arguments[1]||null,S=arguments[2],z=arguments[3],W=arguments[4]||0),_i('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(S,z,X,K,W)},this.initRenderTarget=function(S){q.get(S).__webglFramebuffer===void 0&&Q.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Q.setTextureCube(S,0):S.isData3DTexture?Q.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Q.setTexture2DArray(S,0):Q.setTexture2D(S,0),O.unbindTexture()},this.resetState=function(){w=0,P=0,N=null,O.reset(),Jt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ni}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=Oe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Oe._getUnpackColorSpace()}};var Xh={roads:[["\u65B0\u8857\u53E3\u5916\u5927\u8857",18.7,[[352.6,824.1],[406.5,-37.5],[423.8,-260.7]]],["\u674F\u575B\u8DEF",14.76,[[-452.5,820.3],[-412.1,-35.2],[-398.3,-277]]],["\u5B66\u9662\u5357\u8DEF",20.34,[[-478.6,-24.3],[435.3,-21.8]]],["\u6821\u56ED\u897F\u4FA7\u8DEF",7.87,[[-392.1,744.3],[-380.3,507.1],[-349.5,236.9],[-345.7,121.9],[-340.7,31]]],["\u52B1\u8018\u8DEF",8.86,[[-395,741.7],[-5.4,756.8]]],["\u4E3D\u6CFD\u8DEF",8.53,[[-5.4,756.8],[261.1,765]]],["\u5317\u533A\u4E2D\u8DEF",8.53,[[-116.5,756.8],[-105,511.1]]],["\u5317\u533A\u4E1C\u4E2D\u8DEF",9.18,[[-5.4,756.8],[10.4,512]]],["\u4E3D\u6CFD\u533A\u4E1C\u8DEF",7.87,[[163.4,767.7],[171.5,621.3]]],["\u4E3D\u6CFD\u4E2D\u6A2A\u8DEF",8.2,[[-1.5,681.6],[264.3,691.2]]],["\u5317\u533A\u5357\u6A2A\u8DEF",8.53,[[-105.1,614.3],[263.2,618.6]]],["\u8F85\u4EC1\u8DEF",9.18,[[-421.7,501.1],[-282.4,505.7],[-111.9,511.4],[10.4,512]]],["\u4EAC\u5E08\u8DEF",9.84,[[10.4,512],[19,386.2],[25.5,268.9],[37.8,125.2],[51.6,.7]]],["\u4E50\u80B2\u8DEF",9.84,[[19,386.2],[150.7,395.8],[340.5,410]]],["\u6728\u94CE\u8DEF",8.86,[[147.7,397.4],[154,266.4],[161.3,99.4],[163.7,1.7]]],["\u91D1\u58F0\u8DEF",8.2,[[253.8,400.9],[261.4,272.2],[273,100.3],[285,-.3]]],["\u6668\u66E6\u8DEF",8.86,[[-407,233.8],[-98.5,234.6],[35.6,235]]],["\u7ACB\u8EAB\u8DEF",9.18,[[-407.8,121],[-214.2,121.2],[-96.6,121.2],[37.8,125.2]]],["\u4F53\u80B2\u573A\u4E2D\u8F74\u8DEF",8.2,[[-242.9,460.7],[-220.1,237.9],[-215.2,121.9]]],["\u4F53\u80B2\u533A\u4E1C\u8DEF",7.54,[[-117,450.3],[-106.4,320.5],[-98.5,234.6],[-96.6,121.2]]],["\u56DB\u5408\u9662\u5357\u4FA7\u8DEF",8.2,[[-96.6,121.2],[37.8,125.2]]],["\u5B66\u751F\u6D3B\u52A8\u4E2D\u5FC3\u5357\u8DEF",7.22,[[-348.7,454.9],[-118.7,462]]],["\u4E3B\u697C\u5357\u4FA7\u8DEF",8.2,[[41.3,98.7],[375.2,104.2]]],["\u5357\u533A\u5BBF\u820D\u6A2A\u8DEF",7.54,[[-400.5,30.5],[44.2,31.7]]],["\u5357\u533A\u5BBF\u820D\u897F\u8DEF",6.56,[[-363.7,121.2],[-363.3,33.6]]],["\u5357\u533A\u5BBF\u820D\u4E2D\u8DEF",7.54,[[-216.8,121.6],[-212.8,34]]],["\u5357\u533A\u5BBF\u820D\u4E1C\u8DEF",7.54,[[-95.9,121.2],[-96.2,33]]],["\u6559\u4E03\u697C\u5357\u4FA7\u8DEF",7.87,[[25.5,268.9],[153.9,278.1],[261.6,285.9],[341.4,300.2]]],["\u6821\u533A\u5357\u4FA7\u8DEF",7.22,[[-400.6,4.7],[50.3,5.9],[284.9,2.7],[377.5,10.8]]],["\u6821\u533A\u5317\u4FA7\u8DEF",6.56,[[-427.4,764.1],[-5.6,782.9],[260.5,791.2]]],["\u79D1\u6280\u56ED\u5317\u8DEF",6.89,[[-391.1,-68.8],[-35.2,-67.8]]],["\u79D1\u6280\u56ED\u4E2D\u8DEF",5.9,[[-249.7,-80.2],[-248.6,-215.1]]],["\u79D1\u6280\u56ED\u6A2A\u8DEF",6.23,[[-322.2,-135.6],[-155.9,-135.1]]],["\u79D1\u6280\u56ED\u897F\u8DEF",5.9,[[-325.9,-122.2],[-325.6,-210.4]]],["\u79D1\u6280\u56ED\u5357\u8DEF",7.22,[[-387.3,-210.9],[-180.6,-210.4],[-104,-140.2]]],["\u79D1\u6280\u56ED\u5165\u53E3\u8DEF",7.54,[[-404.7,-212.3],[-325.6,-210.8]]]],places:[["\u52B1\u80186\u697C",-335,755],["\u52B1\u80184\u697C",-201,761],["\u52B1\u80182\u697C",-82,769],["\u52B1\u80185\u697C",-333,722],["\u52B1\u80183\u697C",-224,724],["\u52B1\u80181\u697C",-49,732],["\u52B1\u80187\u697C",-411,744],["\u52B1\u801811\u697C",-420,709],["\u52B1\u80188\u697C",-405,670],["\u52B1\u801812\u697C",-416,634],["\u52B1\u80189\u697C",-401,595],["\u52B1\u801813\u697C",-413,559],["\u52B1\u801810\u697C",-399,519],["\u52B1\u8018\u7EA27\u697C",-95,731],["\u52B1\u8018\u7EA26\u697C",-89,698],["\u52B1\u8018\u7EA25\u697C",-42,702],["\u52B1\u8018\u7EA24\u697C",-92,666],["\u52B1\u8018\u7EA23\u697C",-35,668],["\u52B1\u8018\u7EA22\u697C",-87,632],["\u52B1\u8018\u7EA21\u697C",-37,635],["\u52B1\u8018\u8D85\u5E02",-14,740],["\u52B1\u8018\u6D3B\u52A8\u7AD9",-16,705],["\u9505\u7089\u623F",-141,727],["\u751F\u7269\u56ED\u5B9E\u9A8C\u7528\u623F",-326,675],["\u751F\u7269\u56ED\u5357\u4FA7\u7528\u623F",-340,632],["\u897F\u5317\u8F85\u52A9\u7528\u623F\u7532",-225,696],["\u897F\u5317\u8F85\u52A9\u7528\u623F\u4E59",-191,679],["\u897F\u5317\u8F85\u52A9\u7528\u623F\u4E19",-149,677],["\u897F\u5317\u8F85\u52A9\u7528\u623F\u4E01",-146,618],["\u57FA\u5EFA\u697C",-218,612],["\u57FA\u5EFA\u697C\u897F\u4FA7\u8F85\u52A9\u7528\u623F",-332,605],["\u5316\u5B66\u697C",-316,565],["\u751F\u5730\u697C",-187,563],["\u751F\u5730\u697C\u5317\u4FA7\u7528\u623F",-224,589],["\u897F\u95E8\u5317\u4FA7\u8F85\u52A9\u7528\u623F",-256,525],["\u4E3D\u6CFD14\u697C",37,774],["\u4E3D\u6CFD13\u697C",116,778],["\u4E3D\u6CFD12\u697C",213,782],["\u4E3D\u6CFD11\u697C",46,733],["\u4E3D\u6CFD9\u697C",214,745],["\u4E3D\u6CFD8\u697C",55,698],["\u4E3D\u6CFD10\u697C",136,704],["\u4E3D\u6CFD7\u697C",217,712],["\u4E3D\u6CFD6\u697C",56,664],["\u4E3D\u6CFD5\u697C",141,668],["\u4E3D\u6CFD4\u697C",218,671],["\u4E3D\u6CFD3\u697C",57,629],["\u4E3D\u6CFD2\u697C",144,630],["\u4E3D\u6CFD1\u697C",220,635],["\u6821\u533B\u9662",49,597],["\u4E8C\u516C\u5BD3",104,593],["\u4E09\u98DF\u5802",106,565],["\u6821\u533B\u9662\u5357\u4FA7\u7528\u623F",29,550],["\u5458\u5DE5\u98DF\u5802",60,524],["\u5B9E\u4E60\u9910\u5385",106,526],["\u5B9E\u9A8C\u5E7C\u513F\u56ED",-46,576],["\u5B9E\u9A8C\u5C0F\u5B66",197,562],["\u7530\u5BB6\u70B3\u827A\u672F\u697C",-317,481],["\u5B66\u751F\u6D3B\u52A8\u4E2D\u5FC3",-242,484],["\u4FDD\u536B\u5904",-270,483],["\u540E\u52E4\u529E\u516C\u697C",-185,486],["\u73AF\u79D1\u697C",-141,482],["\u7EFF\u56ED\u9644\u5C5E\u7528\u623F",-85,479],["\u4E00\u53F7\u9662",-22,496],["\u4E8C\u53F7\u9662",-20,467],["\u4E09\u53F7\u9662",-28,438],["\u4E94\u53F7\u9662",-88,427],["\u5B661\u697C\uFF08G\u5EA7\uFF09",-383,431],["\u5B662\u697C\uFF08E\u5EA7\uFF09",-383,371],["\u5B663\u697C\uFF08C\u5EA7\uFF09",-382,312],["\u5B664\u697C\uFF08A\u5EA7\uFF09",-382,253],["\u5B66\u751F\u5BBF\u820DF\u5EA7",-402,402],["\u5B66\u751F\u5BBF\u820DD\u5EA7",-401,343],["\u5B66\u751F\u5BBF\u820DB\u5EA7",-401,284],["\u4E50\u80B28\u697C",97,474],["\u4E50\u80B26\u697C",172,481],["\u4E50\u80B23\u697C",299,488],["\u4E50\u80B22\u697C",280,438],["\u4E50\u80B27\u697C",100,422],["\u4E50\u80B25\u697C",175,428],["\u4E50\u80B21\u697C",340,460],["\u4E50\u80B29\u697C",35,445],["\u4E50\u80B24\u697C",213,457],["\u7269\u7F8E\u8D85\u5E02",113,448],["\u79D1\u6280\u697C",-63,384],["\u7535\u5B50\u697C",88,359],["\u6F14\u64AD\u697C",63,337],["\u4EAC\u5E08\u5B66\u5802",-21,285],["\u656C\u6587\u8BB2\u5802",56,289],["\u6559\u4E03\u697C",101,289],["\u6559\u516B\u697C",102,230],["\u6559\u4E5D\u697C",64,173],["\u6559\u5341\u697C",102,116],["\u6559\u56DB\u697C",317,254],["\u6559\u4E09\u697C",325,195],["\u6559\u4E8C\u697C",325,133],["\u524D\u4E3B\u697C",209,179],["\u4E3B\u697C\u4E2D\u90E8\u62A5\u544A\u5385",210,247],["\u540E\u4E3B\u697C\uFF0F\u56FE\u4E66\u9986",202,318],["\u4E13\u5BB6\u697C\u516C\u5BD3",270,368],["\u7559\u5B66\u751F\u516C\u5BD3\uFF08\u5317\uFF09",300,385],["\u7559\u5B66\u751F\u516C\u5BD3\uFF08\u5357\uFF09",304,348],["\u7559\u5B66\u751F\u98DF\u5802",283,350],["\u52B1\u8018\u5B66\u82D1",336,355],["\u6821\u957F\u57F9\u8BAD\u5B66\u9662",296,313],["\u65B0\u677E\u516C\u5BD3",295,278],["\u5B665\u697C",-385,179],["\u5B666\u697C",-289,213],["\u5B667\u697C",-288,142],["\u5B6618\u697C",-325,178],["\u5B6617\u697C",-256,181],["\u5B66\u751F\u670D\u52A1\u533A\u5546\u5E97",-379,124],["\u90B1\u5B63\u7AEF\u4F53\u80B2\u9986",-159,184],["\u56DB\u5408\u9662",-34,177],["\u5170\u8559\u516C\u5BD3",-389,73],["\u65B0\u4E50\u7FA4\u98DF\u5802",-347,59],["\u4E2D\u6C34\u7AD9",-317,95],["\u5B66\u4E94\u98DF\u5802",-280,103],["\u5B66\u516B\u98DF\u5802",-280,58],["\u5B66\u5B50\u8D85\u5E02",-235,101],["\u5927\u6D74\u5BA4",-238,63],["\u5B668\u697C",-161,97],["\u5B669\u697C",-165,58],["\u5B6616\u697C",-37,77],["\u5B6610\u697C",-361,16],["\u5B6611\u697C",-303,15],["\u5B6612\u697C",-227,20],["\u5B6613\u697C",-157,17],["\u5B6614\u697C",-90,19],["\u5B6615\u697C",-6,18],["\u82F1\u4E1C\u697C",99,46],["\u4EAC\u5E08\u5927\u53A6",322,57],["\u521B\u4E1A\u793A\u8303\u57FA\u5730",-278,-73],["\u79D1\u6280\u56EDN\u5EA7",-377,-85],["\u79D1\u6280\u56EDM\u5EA7",-312,-86],["\u79D1\u6280\u56EDK\u5EA7",-279,-87],["\u79D1\u6280\u56EDH\u5EA7",-222,-91],["\u4E1C\u65B9\u611F\u5149\u6750\u6599\u7814\u7A76\u6240",-185,-88],["57\u53F7\u697C",-155,-102],["\u79D1\u6280\u56EDB\u5EA7",-207,-106],["\u79D1\u6280\u56EDA\u5EA7",-238,-118],["\u79D1\u6280\u56EDE\u5EA7",-204,-125],["\u79D1\u6280\u56EDD\u5EA7",-179,-125],["\u914D\u7535\u7AD9",-185,-109],["\u79D1\u6280\u56EDF\u5EA7",-285,-119],["\u4E2D\u56FD\u6559\u80B2\u62A5\u520A\u793E",-363,-136],["\u4E2D\u56FD\u6559\u5B66\u4EEA\u5668\u8BBE\u5907\u603B\u516C\u53F8",-363,-168],["\u653E\u5316\u697C\u540E\u5B9E\u9A8C\u5BA4",-304,-143],["\u653E\u5316\u697C",-295,-154],["\u6838\u79D1\u9662\u5317\u697C",-213,-155],["\u94B4\u6E90\u5B9E\u9A8C\u5BA4",-300,-183],["\u56DE\u65CB\u52A0\u901F\u5668\u5B9E\u9A8C\u5BA4",-238,-199],["\u5317\u5E08\u5927\u79D1\u7814\u7EFC\u5408\u697C",-367,-186],["\u79D1\u6280\u56EDC\u5EA7",-141,-180],["\u4EAC\u5E08\u79D1\u6280\u5927\u53A6",-96,-124],["\u79D1\u6280\u56EDS\u5EA7",-155,-211],["\u6838\u79D1\u9662\u5357\u697C",-251,-229],["\u79D1\u82D1\u9910\u5385",-196,-235],["\u52A0\u6CB9\u7AD9",-343,-233]]};var jh=[[341.86,820.53,12.7,1],[363.15,821.67,10.1,1],[342.53,811.91,8.4,0],[364.68,813.28,9,0],[343.22,804.52,11.3,1],[364.55,808.37,10.1,0],[343.81,798.67,10.3,0],[365.74,799.26,12.5,1],[343.59,791.56,12.3,0],[366.06,792.42,11,1],[343.9,783.94,13.8,0],[365.69,787.17,11.2,1],[343.88,778.88,11.4,0],[366.13,777.94,15.4,1],[345.17,772.07,14.2,1],[366.64,770.86,9.4,0],[345.27,765.34,15.1,1],[367.55,765.93,10.9,0],[345.25,756.77,13.7,0],[367.92,758.14,13.4,1],[346.53,748.6,11,0],[368.69,750.79,21.5,1],[347.21,741.59,14.9,0],[367.99,744.15,16.2,1],[347.67,735.44,13.8,0],[368.39,737.18,9.1,1],[347.54,728.55,10,1],[369.29,729.29,15.8,1],[347.97,722.2,13.7,1],[369.55,723.19,17.6,1],[348.71,714.22,11.3,0],[370.2,715.18,15,1],[348.64,707.7,12.8,0],[370.06,710.33,10.4,0],[349.32,701.72,19.7,1],[370.96,703.69,13,0],[350.35,693.58,16,1],[371.56,695.06,14.8,1],[350.21,686.47,8.6,0],[372.19,688.38,10.8,1],[351.28,679.1,11.1,0],[372.18,682.32,12.3,0],[350.57,672.54,16.1,0],[373.51,674.74,13.2,1],[352.2,665.18,17.3,1],[373.02,666.91,7.3,0],[352.56,658.43,13,1],[373.58,659.93,7.9,0],[352.4,652.71,15.7,1],[373.78,654.87,14,0],[353.03,645.37,12,0],[374.6,646.85,8.2,0],[352.85,638.18,12.6,0],[375.68,638.79,23.5,1],[353.66,630.15,8,0],[376.01,632.58,14.9,0],[354.31,624.9,13.4,0],[375.76,626.29,18.1,1],[354.68,617.78,12.3,0],[376.7,619.21,8.8,0],[355.38,608.92,15,1],[376.41,610.55,7.2,0],[355,604.27,14,1],[376.83,603.61,10.8,1],[356.33,594.9,12.8,1],[378.32,598.53,13.7,1],[356.09,588,14.3,0],[378.33,589.8,11.2,0],[357.23,583.1,14.3,1],[378.24,582.6,10.1,1],[357.81,574.43,12.5,0],[379.52,576.58,8.1,0],[357.67,567.56,13.1,1],[380.01,568.3,10.7,1],[357.59,562.35,14.6,1],[380.26,562.99,11.5,1],[357.77,555.62,13.3,0],[380.06,554.43,9.2,0],[359,548.09,10.4,1],[380.39,549.71,12.4,1],[359.16,540.16,13.6,0],[381.51,541.72,19.1,1],[359.24,534.05,15.1,0],[382,534,9.7,0],[360.57,526.17,9.8,0],[381.53,528.78,16.9,1],[360.97,519.91,10.4,0],[381.9,521.28,22.2,1],[361.47,513.88,21.5,1],[383.53,512.65,8.9,0],[362.06,505.83,9.6,1],[383.48,508.31,10.9,0],[362.57,498.31,11.5,0],[384.42,500.5,19.3,1],[361.8,491.29,14.5,0],[384.13,493.87,10.4,1],[363.32,485.24,11.9,0],[385.38,485.18,9.1,0],[363.43,476.62,13.2,0],[384.93,477.58,16,1],[363.25,471.43,11.5,0],[385.47,472.49,10,0],[364.05,463.3,14.2,1],[385.44,466.38,9.1,0],[364.95,457.91,15.9,0],[385.84,458.48,12.5,0],[365.57,449.18,14.7,1],[386.95,451.8,17.3,1],[365.12,441.15,14.2,0],[387.18,443.27,9.6,0],[366.04,435,15.4,0],[387.69,438.1,13.2,0],[366.53,428.61,12.1,0],[387.97,430.57,11.3,0],[366.34,422.41,11.5,0],[388.4,424.47,10.2,1],[367.75,413.89,16.2,1],[389.26,417.47,7.3,0],[368.38,406.27,9.2,0],[389.16,409.65,11,0],[368.63,401.17,17.6,1],[390.01,400.97,18.2,1],[368.59,394.53,16.5,1],[390.94,393.92,14.2,1],[368.66,386.84,23.4,1],[391.44,388.23,17.4,1],[369.58,379.06,9.3,0],[390.7,380.88,15.8,0],[369.28,372.15,11.5,0],[392.16,373.87,11.4,0],[370.07,365.14,9.2,1],[391.73,367.19,9,0],[370.33,358.13,20.8,1],[393.15,360.49,11.7,1],[371.75,352.52,13.4,1],[392.44,353.34,12.1,0],[372.22,343.74,11.1,0],[393.19,345.56,16.4,1],[372,337.53,16,1],[394.3,338.04,14.3,1],[372.85,330.34,10.2,1],[394.57,333.02,10.3,0],[372.26,323.96,13.5,0],[394.78,324.27,11.6,1],[373.6,318.01,8.7,0],[395.15,318.49,12.1,0],[373.91,310.94,13.4,1],[395.41,309.94,10.1,0],[374.17,302.94,20.3,1],[396.35,305.48,16.4,1],[375.22,295.48,16,1],[396.69,297.77,14.5,0],[375.64,287.61,8.4,0],[396.67,291.36,9.7,0],[376,281.08,14.2,0],[396.95,282.78,14.4,1],[375.42,274.57,15.6,1],[398.08,275.81,9.1,0],[376.74,267.34,14.3,1],[397.76,270.41,10.9,0],[377.29,261.86,8.6,0],[398.71,261.54,10.1,0],[376.57,255.17,7.5,0],[399.1,256.17,9.3,0],[377.84,248.36,16.1,1],[399.65,248.79,11.6,0],[378.08,240.64,13.8,0],[399.9,242.06,21.4,1],[377.95,233.37,6.8,0],[400.61,233.81,18.6,1],[379.56,224.86,10.9,0],[401.33,226.72,16.9,0],[378.95,218.66,15.7,1],[402.02,220.34,9.3,0],[379.41,211.38,13.1,1],[401.89,212.27,12.7,0],[402.16,207.19,18.8,1],[403.14,198.68,11.3,0],[403.09,191.15,12.4,0],[381.89,184.97,13.3,1],[404.08,186.99,8.4,0],[381.99,178.6,12.9,0],[404.48,178.95,10.2,0],[404.5,171.31,12.1,0],[404.2,164.82,9.2,1],[405.29,157.67,9.8,1],[406.08,151.44,20,1],[405.61,142.43,14.3,0],[407.08,138.06,20.5,1],[406.86,129.39,18.1,1],[406.86,123.09,12,0],[407.55,115.19,15.6,1],[408.11,108.49,10.1,0],[408.31,102.02,12.5,0],[408.81,93.25,9.9,0],[409.6,86.31,13,0],[388.26,78.29,11.4,1],[409.66,82.2,9.6,0],[389.05,72.53,12.1,1],[410.68,74.53,10.6,0],[388.62,65.16,14.7,1],[411.57,67.37,13.3,0],[390.17,57.66,8.9,0],[411.58,58.4,7.8,0],[389.48,50.1,11.1,1],[412.33,54.28,17.5,1],[390.28,45.32,13.1,0],[412.19,44.54,13.3,1],[390.95,38.84,12.1,0],[412.44,38.14,20.9,1],[390.58,31.35,19.9,1],[413.54,33.05,8.1,0],[392.2,24.5,8.7,0],[413.66,25.43,9.7,0],[392.4,15.2,13.7,1],[414.55,17.7,13.2,0],[392.15,10.17,12,0],[414.06,10.09,16.2,1],[392.52,2.87,14.2,1],[415.38,2.91,16.5,1],[393.66,-5.69,9.6,0],[415.64,-3.51,10.4,0],[394.02,-10.96,11.3,0],[416.22,-9.94,11.4,0],[394.48,-19.67,16,1],[416.37,-17.06,11.9,1],[394.2,-24.03,13.6,1],[416.42,-23.12,16.9,1],[395.25,-33.15,12.5,1],[416.78,-30.9,13.7,1],[396.36,-41.62,12.2,0],[418.09,-40.76,11.2,0],[396.78,-49.57,9.1,0],[417.98,-48.1,8.8,0],[396.61,-56.72,18.1,1],[419.2,-54.69,11.9,1],[397.17,-61.6,20.7,1],[419.95,-61.66,9.5,0],[397.56,-71.23,12.9,0],[419.56,-67.02,11.5,0],[398.1,-75.76,15.6,1],[420.63,-75.82,13.5,1],[399.1,-83.59,7.7,0],[420.57,-81.17,11,0],[399.68,-91.1,17.2,1],[421.23,-89.27,13.4,1],[400.12,-96.64,20.9,1],[422.22,-97.42,8.4,0],[400.56,-103.85,15.3,1],[421.96,-102,12.8,1],[401.66,-112.08,15.2,0],[423.64,-108.6,14.1,1],[401.55,-119.73,10.7,0],[423.08,-116.87,19.3,1],[401.97,-126.6,10.5,0],[423.93,-124.38,9.4,0],[403.05,-131.42,15.1,1],[425.29,-130.52,10.8,1],[403.68,-140.58,10.5,1],[425.23,-137.79,9.8,0],[404.27,-146.4,11.4,0],[426.11,-145.9,12.3,1],[404.96,-152.73,17.5,1],[426.04,-151.83,14.5,0],[404.66,-161.73,10.8,0],[427.58,-159.42,12.3,0],[405.71,-167.85,11.7,1],[427.87,-166.62,8.9,0],[405.84,-173.07,10.8,0],[427.83,-171.61,12,1],[406.88,-181.03,9.2,0],[428.51,-180.55,12.3,0],[407.75,-189.45,9.8,0],[429.5,-187.07,13.4,1],[407.99,-195.54,12.4,1],[429.11,-195.15,11,1],[407.98,-201.39,10.4,1],[430.22,-201.27,8.8,0],[409.17,-208.61,13.2,0],[430.24,-206.23,17.5,1],[409.47,-217.76,11.9,0],[431.24,-215.3,12.6,1],[409.7,-222.56,17,1],[431.75,-222.31,11.3,1],[410.64,-229.25,13.9,1],[432.49,-228.85,12.8,0],[411.54,-238.38,23.8,1],[433.37,-234.77,8.9,0],[411.11,-243.95,16.4,1],[432.85,-241.67,10.6,0],[411.64,-251.64,11.8,0],[433.3,-248.42,11.9,1],[-461.6,817.42,13.5,1],[-443.93,817,11,0],[-461.64,810.48,15.5,1],[-442.34,809.35,10.5,1],[-460.69,803.78,15.4,0],[-442.21,801.86,14,0],[-460.29,795.21,8.6,0],[-442.75,796.52,12.9,0],[-459.75,788,14.1,1],[-441.84,789.57,14.3,0],[-459.3,780.34,10.4,0],[-442.15,781.69,12,0],[-459.96,774.9,16.5,0],[-441.54,775.68,10.3,0],[-458.69,766.95,12.5,1],[-440.9,767.7,11.8,0],[-459.02,761.45,19.4,1],[-440.52,762.51,11.8,0],[-458.48,753.1,10.9,0],[-440.72,753.69,10,1],[-457.73,745.16,10.3,0],[-439.75,746.62,8.6,0],[-457.74,740.04,11.3,1],[-440.16,738.86,17.6,1],[-457.67,732.25,16,0],[-438.96,733.18,15.3,0],[-456.85,724.77,15.3,1],[-439.42,725.75,12.7,0],[-456.58,717.1,13.9,1],[-438.3,718.66,13.3,1],[-455.76,712.29,12.2,0],[-439.01,713.56,12.6,0],[-456.06,703.29,15.3,1],[-437.79,706.55,15.5,0],[-456.28,697.09,23.1,1],[-438.01,698.7,14.7,0],[-456,690.22,9.5,0],[-438.08,692.48,15.2,1],[-455.25,682.11,16,1],[-437.01,684.28,10.3,1],[-454.51,675.32,12,0],[-437.1,677.7,15.5,1],[-454.67,670.88,9.1,0],[-436.39,671.69,16.4,1],[-453.86,662.43,12.2,0],[-435.71,664.48,12.6,1],[-453.85,655.64,16.9,1],[-435.74,655.81,12.2,0],[-453.85,648.57,8.4,1],[-434.84,650.86,11.2,1],[-453.35,640.48,10.8,0],[-435.25,641.24,12.4,0],[-452.69,633.7,15.4,0],[-434.66,636.35,12.6,1],[-452.54,626.63,16.6,1],[-434.66,629.08,22.6,1],[-452.18,619.54,11.5,0],[-434.53,621.87,10.9,1],[-452.09,612.77,12.6,1],[-434.36,614.63,12.4,0],[-450.86,606.57,14.7,1],[-433.07,607.17,18.8,1],[-450.59,599.55,18,1],[-433.5,599.07,18.6,1],[-450.64,593.13,18.5,1],[-432.3,594.92,11.4,0],[-450.32,586.27,14.5,1],[-431.97,585.26,10.1,1],[-450.26,579.45,12.7,0],[-432.48,578.57,10.6,0],[-450.2,572.02,17.5,1],[-431.95,572.26,16.1,1],[-450.09,565.84,7.5,0],[-431.96,564.18,16.3,1],[-448.7,557.03,11.4,0],[-430.94,557.95,9.5,0],[-449.33,549.56,16.1,1],[-430.23,552.41,10.8,0],[-448.38,544.72,15.4,0],[-429.86,545.19,13,0],[-448.51,536.31,12.5,0],[-430.47,536.99,13.8,0],[-447.34,529.68,10.4,0],[-430.36,529.72,8.8,0],[-447.5,521.34,14,0],[-429.85,523.15,11.5,0],[-447.62,514.2,14.2,0],[-428.73,515.39,11.9,1],[-446.19,508.66,17.1,0],[-429.43,510.82,8.3,0],[-446.14,501.91,9,1],[-428.08,502.53,19.2,1],[-446.17,494.09,8.6,0],[-427.89,494.08,9.6,0],[-445.34,487.6,11.2,0],[-427.26,489.98,12.2,0],[-444.91,479.25,13.4,0],[-427.45,481.87,15.7,1],[-445.56,474.59,12.4,0],[-427,474.12,16.3,1],[-444.98,467.67,16.5,1],[-426.43,466.98,17.3,1],[-444.54,459.31,13.8,0],[-425.92,461.73,19.4,1],[-443.81,453.62,12.9,1],[-425.66,455.04,12.7,0],[-444.36,444.7,18.6,1],[-426.22,446.35,14.3,0],[-443.18,439.1,17.3,1],[-425.06,440.01,22.2,1],[-443.47,430.47,9,1],[-425.31,431.31,14.2,1],[-443.43,423.96,8.9,0],[-424.85,426.92,14.2,1],[-442.54,416.99,12.5,0],[-424.49,419.96,11.4,0],[-441.51,409.39,13.7,0],[-423.66,411.72,10.3,0],[-441.19,402.52,11.1,0],[-423.43,404.02,16.8,0],[-441.52,396.59,12.3,1],[-423.49,397.01,15.6,1],[-441.47,389.22,8.3,0],[-423.63,391.53,8.4,0],[-440.82,382.15,10.8,1],[-422.52,382.38,14.3,0],[-440.96,377.2,18,1],[-423.1,376.4,9.3,0],[-439.9,367.53,10.5,0],[-421.82,368.58,14.3,1],[-439.93,361.33,12,0],[-421.79,363.69,13.5,0],[-439.71,353.6,10.2,0],[-420.94,356.6,14,1],[-439.02,348.71,17.9,1],[-421.67,349.3,8.5,0],[-439.53,341.5,8.3,0],[-420.51,342.38,10.5,0],[-438.12,334.33,11.5,0],[-420.62,335.71,10.5,0],[-438.82,327.26,12.7,1],[-419.99,328.16,16.1,0],[-437.3,321.16,9.6,1],[-420.09,321.8,8.6,0],[-438.06,313.11,12.5,1],[-419.04,312.74,8.4,0],[-436.9,306.87,9.8,0],[-419.69,307.34,8.4,0],[-436.55,299.98,15.3,1],[-419.23,301.03,17.8,1],[-437.24,293.25,13.4,1],[-418.63,292,11.3,1],[-436.48,285.33,18.6,1],[-418.24,284.62,10.3,0],[-436.32,279.07,14,1],[-418.22,277.46,14.3,0],[-434.96,270.14,12,0],[-417.93,270.7,12,1],[-435.24,265.03,14.7,1],[-417.53,265.89,16.4,1],[-435.41,257.05,12,0],[-416.79,258.37,8.6,0],[-434.54,250.51,14.6,0],[-416.1,250.85,10.6,0],[-434.6,242.67,17.7,1],[-415.89,245.02,12.3,1],[-434.5,237.33,13.9,0],[-415.37,237.35,11.8,0],[-433.09,228.78,12.6,0],[-415.53,229.56,9.3,0],[-433.62,222.27,11.3,0],[-415.09,221.88,17.4,1],[-433.52,215.15,8.7,0],[-414.4,214.94,12.6,1],[-432.28,208.7,8.7,1],[-414.69,207.44,13,1],[-432.84,201.81,13,1],[-414.95,203.23,14.1,1],[-431.35,194.34,11.3,0],[-413.86,196.15,14.5,0],[-431.58,186.7,16.2,1],[-413.93,187.79,9.7,0],[-431.64,179.26,8.5,1],[-413.19,180.16,10.4,0],[-430.46,173.24,8.9,0],[-413.1,173.2,10.2,0],[-430.65,165.56,13.4,1],[-411.99,166.22,9.7,0],[-430.01,158.7,10.8,1],[-412.24,159.74,13,0],[-430.44,150.8,13.5,1],[-412.44,152.6,9.3,0],[-429.78,145.73,15.6,1],[-411.68,147,17.3,1],[-428.79,139.27,11.3,1],[-411.63,139.5,10.7,0],[-429.16,130.5,8.5,0],[-411.57,131.19,9.8,0],[-428.26,125.6,10.7,0],[-410.39,125.09,11,0],[-427.74,116.24,9.7,0],[-410.43,118.65,11.3,1],[-427.54,110.77,13.3,1],[-410.19,111.91,8.2,0],[-427.49,103.82,10.8,0],[-409.72,103.67,11.4,1],[-427.06,96.87,16.4,1],[-409.72,95.69,15.4,1],[-426.63,90.2,13.7,0],[-409.4,89.98,15.4,1],[-426.12,80.69,11.2,0],[-408.78,83.86,10.5,0],[-425.82,76.55,15.5,1],[-408.71,75.34,12.7,1],[-425.96,66.81,15.5,1],[-408.47,67.82,11.4,0],[-425.88,61.78,9.8,0],[-407.41,62.82,17,1],[-425.17,55.18,9.1,0],[-407.43,56.4,12.2,0],[-424.96,48.07,19.2,1],[-407.43,49.08,13.4,0],[-425.07,40.54,13.2,0],[-406.48,40.77,12.1,0],[-423.96,33.09,10.1,0],[-405.75,34.6,13.7,0],[-424.34,27.27,16.3,1],[-406.22,27.8,11.8,0],[-423.69,18.6,7.9,0],[-406.32,20.82,15.1,0],[-423.77,12.46,10.2,0],[-405.77,12.21,12.3,0],[-423.21,4.73,8.7,0],[-404.65,6.71,12.2,0],[-422.55,-.58,13.2,1],[-404.15,.16,11.1,1],[-422.7,-8.56,14.5,1],[-404.14,-8.58,18,1],[-421.39,-16.28,10.7,1],[-404.58,-15,15.2,1],[-421.65,-21.88,12.2,0],[-403.62,-21.87,10,1],[-421.76,-30.94,16.5,1],[-403.42,-27.79,11.9,1],[-420.48,-38.05,9.7,0],[-402.49,-37.81,15.9,0],[-419.93,-44.87,14.1,1],[-402.4,-45.97,9.9,0],[-419.69,-53.97,11,0],[-401.87,-52.27,18.6,1],[-419.57,-59.92,16.7,1],[-402.23,-60.46,11.3,0],[-418.67,-68.56,13,1],[-401.41,-66.51,9.3,0],[-418.99,-75.23,8.1,0],[-401.23,-73.14,17.3,1],[-418.8,-82.62,15,1],[-400.07,-79.7,14.3,1],[-417.99,-86.99,15.6,1],[-400.79,-85.71,8.8,0],[-417.16,-94.3,11.1,1],[-400.18,-93.66,14.9,1],[-417.07,-102.33,18.1,1],[-398.9,-100.66,12.9,1],[-416.38,-107.8,15.1,1],[-398.94,-107.3,15.1,1],[-416.81,-116.38,12.9,1],[-397.87,-114.93,14.1,1],[-416.61,-122.5,11.7,1],[-398.63,-120.79,10.7,0],[-415.35,-129.58,12.8,1],[-397.86,-128.92,8.1,1],[-415.7,-136.85,10.4,0],[-397.24,-136.84,12.6,0],[-415.3,-142.66,13.7,0],[-397.03,-141.53,13,1],[-414.11,-151.98,16,1],[-397.19,-149.57,11.5,0],[-414.03,-156.85,9.1,1],[-395.68,-157.29,13.4,1],[-413.6,-166.17,10.4,0],[-395.57,-163.3,14.4,0],[-413.81,-171.4,17.5,1],[-394.82,-171.52,15,1],[-412.32,-180.17,14.5,1],[-395.04,-178.9,14.8,1],[-412.93,-185.52,13.2,1],[-394.36,-183.68,16.8,1],[-412.01,-191.65,11.5,1],[-394.47,-191.1,13,0],[-412.33,-200.48,12.6,0],[-394.13,-198.99,9.2,0],[-410.85,-206.98,14,0],[-393.74,-207.27,17.1,1],[-410.94,-213.57,10.1,1],[-393.43,-212.78,9.5,0],[-410.71,-221.67,10.9,1],[-392.54,-218.47,9.4,1],[-409.79,-229.11,7.7,0],[-392.19,-227.69,13.9,0],[-410.13,-233.55,19.7,1],[-391.77,-233.49,10.4,0],[-409.19,-242.11,11.5,0],[-391.23,-239.34,13,1],[-408.63,-247.47,14.1,1],[-390.94,-247.36,21.4,1],[-408.65,-255.1,13.3,1],[-390.59,-254.98,8.8,0],[-407.82,-261.6,11.7,1],[-389.91,-261.96,10.4,1],[-408.31,-270.97,7.9,0],[-389.63,-269.36,14.9,1],[-473.66,-36.05,17.6,1],[-474.93,-11.82,10.1,0],[-467.43,-35.87,10.9,1],[-467.97,-12.97,15.7,1],[-460.15,-36.44,8.2,0],[-461.27,-12.05,11.7,0],[-454.97,-36.2,17.9,1],[-453.3,-12.28,11.9,0],[-447.52,-35.45,13.4,1],[-446.94,-12.45,11.8,0],[-439.81,-35.82,16.2,1],[-440.68,-12.21,8.4,0],[-433.24,-35.7,16.3,1],[-432.05,-12.63,14.7,1],[-425.35,-35.8,13.3,0],[-426.18,-11.97,9.7,0],[-418.99,-35.28,13,0],[-418.72,-12.78,13.8,1],[-411.15,-35.53,15.1,1],[-412.02,-11.69,10,0],[-403.93,-35.5,8,0],[-403.81,-12.55,14.8,1],[-399.11,-35.73,12.8,0],[-398.8,-12.36,13,1],[-392.31,-35.69,14.5,1],[-392.23,-12.26,13.5,1],[-384.11,-35.43,8.4,0],[-383.51,-11.76,10.3,0],[-377.87,-36.18,18.3,1],[-377.97,-11.88,14,0],[-370.95,-35.68,9.9,0],[-370.53,-11.94,17.9,1],[-362.98,-35.57,12.2,0],[-361.87,-12.5,9.7,0],[-355.52,-35.19,20.5,1],[-357.08,-12.5,10.6,0],[-349.93,-35.64,15.8,1],[-350.15,-12.08,12.3,0],[-341.58,-35.39,9.9,0],[-342.42,-12.57,12.8,0],[-333.78,-36.15,8.1,0],[-334.38,-12.3,11.7,1],[-327.1,-35.62,10.1,1],[-327.38,-12.04,11.6,0],[-321.51,-35.04,10,0],[-320.34,-12.29,9.6,1],[-312.81,-36.07,13,0],[-314.55,-11.6,15.1,0],[-305.96,-35.06,14.6,0],[-306.45,-12.49,8.3,1],[-298.93,-35.14,10.9,0],[-301.26,-11.61,12.9,0],[-292.24,-36.14,9.6,0],[-293.79,-11.39,11.8,0],[-285.11,-35.6,12.6,1],[-287.58,-11.94,14.2,0],[-279.63,-35.83,11.9,0],[-278.93,-11.73,19.3,1],[-272.89,-35.91,17.8,1],[-270.61,-11.86,9.8,0],[-266.47,-35.7,9.3,1],[-266.15,-12.44,19.2,1],[-258.52,-34.89,15.6,1],[-259.02,-11.48,9.5,0],[-249.93,-35.42,7.9,0],[-249.9,-11.89,12.1,1],[-242.93,-35.27,15.9,1],[-243.45,-12.31,14,1],[-236.6,-35.75,14.1,1],[-236.5,-12.09,16.1,1],[-229.23,-35.52,18.1,1],[-229.63,-12.28,9.4,0],[-224.03,-35.07,11.9,0],[-223.91,-11.3,13.3,1],[-217,-34.97,13.7,1],[-217.1,-12.11,15.1,0],[-209.92,-35.46,10,0],[-209.28,-11.5,11.6,0],[-202.97,-35.29,16.2,0],[-202.74,-11.31,8.9,0],[-195.53,-34.87,10.7,0],[-195.93,-11.82,9.5,0],[-188.46,-35.77,9.1,0],[-189.3,-11.68,13.3,0],[-179.84,-35.71,9.1,0],[-180.6,-12.19,9,1],[-174.31,-35.57,12.7,1],[-173.3,-11.55,12.9,0],[-165.7,-34.65,16.1,0],[-167.47,-11.63,7.1,0],[-160.46,-34.9,11.4,1],[-160.85,-11.09,9.4,0],[-151.73,-35.27,11.3,0],[-153.07,-11.83,12.2,0],[-146.85,-35.64,13.3,0],[-147.58,-12.08,12.7,0],[-137.72,-35.45,14.9,1],[-137.76,-11.93,10.5,0],[-130.92,-35.6,9.2,0],[-133.38,-12.15,9.9,0],[-123.71,-35.25,9.4,1],[-124.79,-12.08,11.7,0],[-119.44,-34.43,13.7,0],[-119.15,-11.08,13.7,1],[-110.44,-34.79,13.3,1],[-111.89,-10.89,15.3,1],[-96.62,-11.69,12.3,0],[-90.67,-35.31,17.5,1],[-89.58,-10.99,10.4,0],[-84.29,-35.24,10.4,0],[-83.47,-12,7.9,0],[-75.22,-35.04,11.5,1],[-76.3,-10.83,10.7,0],[-69.94,-34.64,15.5,1],[-68.88,-10.85,8.3,0],[-60.79,-34.93,9.1,0],[-62.17,-11.16,12,0],[-55.74,-34.88,13.8,0],[-55.03,-11.84,15.6,1],[-48.59,-35.29,12.1,0],[-48.62,-10.79,13.8,1],[-41.58,-34.76,8.8,0],[-42.37,-10.94,18.5,1],[-33.58,-35.3,13,1],[-34.53,-11.26,15,1],[-27.18,-34.79,16.2,1],[-26.86,-10.7,9.7,0],[-18.65,-34.9,11.5,1],[-20.21,-11.02,12.1,1],[-11.77,-34.22,13.6,1],[-13.48,-11.81,15,1],[-6.14,-34.94,10.1,1],[-6,-10.71,12.6,0],[-.48,-34.59,13.1,1],[1.74,-10.89,11.3,0],[7.13,-35.23,12.4,0],[7.22,-10.74,10,1],[15.75,-34.66,11,0],[14.57,-11.24,8.6,0],[21.59,-34.25,9.9,0],[21.59,-10.89,11.7,0],[28.42,-35.04,16.4,0],[29.7,-11.53,14.1,0],[34.95,-34.33,7.8,0],[34.46,-11.19,14.2,0],[43.31,-34.15,10.2,0],[42.16,-10.42,12.5,1],[51.18,-34.76,11.6,1],[49.74,-11.03,15.9,1],[55.66,-34.71,11,0],[56.56,-11.6,11.5,0],[62.82,-34.45,10.5,0],[64.54,-10.61,17,1],[69.99,-34.42,20.3,1],[70.48,-11.22,13.6,1],[77.1,-33.97,10.4,1],[78.28,-11.58,17.8,1],[86.23,-34.13,13.7,1],[83.74,-10.31,8.9,0],[93.44,-33.87,9.5,0],[91.17,-10.73,11.4,1],[98.61,-34.51,11.4,1],[100.14,-11.36,19,1],[107.32,-34.41,20.1,1],[107.32,-10.85,12.7,1],[112.88,-34.84,10.1,0],[113.93,-10.77,16.8,1],[119.99,-34.17,15.6,1],[118.83,-11.45,7.8,0],[127.02,-33.8,12.8,1],[127.15,-10.18,8.1,0],[133.58,-34.11,11.4,0],[135.36,-10.17,12.2,1],[139.59,-34.95,11.4,0],[147.51,-33.87,9.8,0],[154.79,-34.51,14,0],[162.23,-34.54,10.1,0],[170.43,-33.68,14.4,1],[176.26,-34.18,9.5,1],[182.51,-34.27,18.5,1],[189.05,-34.05,16.6,1],[195.93,-34.63,15.5,1],[202.52,-34.08,16.5,1],[210.5,-34.08,9.8,1],[217.46,-33.5,16.5,1],[223.87,-33.99,15.3,1],[233.24,-34.39,11.5,1],[239.84,-33.66,13,1],[245.18,-34.73,13.8,0],[252.07,-33.47,10.6,0],[260.21,-33.6,12.8,1],[266.6,-33.88,9.6,0],[274.42,-33.54,10.8,0],[280.05,-33.86,12.7,1],[281.15,-10.03,12.6,0],[287.91,-34.39,9.8,0],[287.41,-10.89,14.7,1],[294.8,-33.64,14.6,1],[296.22,-10.9,10.1,1],[301.82,-33.32,11.1,0],[300.5,-9.74,16.8,1],[309.44,-34.3,11.2,0],[310.03,-9.74,15.9,1],[315.4,-34.27,11.7,0],[317.26,-10.93,15.7,1],[323.79,-34.11,11.2,0],[323.6,-10,8.1,0],[328.7,-33.22,13,0],[330.59,-10.86,13.4,0],[338.12,-33.38,9.4,0],[335.65,-9.85,11.8,0],[342.82,-34.39,9.5,0],[345.02,-10.17,12.3,0],[350.8,-34.13,12.4,1],[351.35,-10.22,18.6,1],[356.7,-33.56,14.8,1],[357.61,-9.59,10.9,0],[365.17,-33.28,9.3,1],[365.48,-9.68,12.4,1],[370.66,-33.73,15.9,0],[372.35,-9.7,7.9,0],[380.21,-33.78,12.1,0],[380.17,-10.42,12.7,1],[385.35,-34.19,8.8,0],[387.3,-9.67,12.8,1],[393.94,-33.68,12.4,1],[393.4,-10.24,23.3,1],[399.99,-33.58,19.9,1],[399.15,-9.78,14.7,1],[407.03,-34.02,11.1,1],[407.05,-10.5,18.3,1],[414.94,-33.04,11.4,1],[413.9,-10.48,17.7,1],[421.05,-33.13,18.1,1],[420.46,-10.54,12.4,1],[428.15,-33.61,11.4,0],[426.65,-9.61,10,0],[-397.46,740.87,8.7,0],[-385.91,741.88,12.8,0],[-397.16,734.8,12.5,1],[-386.12,734.88,15,0],[-396.37,726.49,13.6,1],[-385.9,727.83,16.1,1],[-395.76,718.32,15,1],[-385.64,721.22,8.3,0],[-395.52,712.6,14.9,1],[-384.57,712.13,20.5,1],[-396.08,704.84,14.2,1],[-385.2,706.56,10.2,1],[-395.15,698.4,17.2,1],[-384.88,698.99,8.8,0],[-395.49,692.45,7.3,0],[-383.83,691.82,8.9,0],[-394.24,684.71,9.1,0],[-383.4,685.28,10.6,0],[-382.74,678.31,15,0],[-382.62,671.66,13.5,1],[-382.67,662.82,10.7,0],[-382.87,658.22,8.1,0],[-393.1,650.81,8.1,0],[-381.62,651.33,15.4,1],[-391.91,641.18,9.5,0],[-381.13,642.66,19.7,1],[-391.94,637.02,10,1],[-380.63,637.04,11.7,0],[-391.52,627.26,11.8,0],[-381.09,628.79,12.9,0],[-391.57,620.47,10.2,0],[-380.44,622.14,12,0],[-391.18,613.93,10.4,0],[-379.81,615.42,12,0],[-390.57,609.19,10.3,1],[-379.51,609.17,15.4,1],[-379.26,601.46,12.9,0],[-378.91,595.75,14.2,1],[-378.21,587.34,17.3,1],[-389.5,579.66,8.6,0],[-378.09,579.94,10.6,0],[-389.38,572.88,10,1],[-378.45,572.57,14,0],[-388.38,565.44,18.6,1],[-377.72,567.32,14.6,1],[-388.54,559.57,16.9,1],[-376.86,560.45,11.8,0],[-387.72,552.3,10.6,1],[-377.18,550.85,16.9,1],[-387.37,545.22,11.4,1],[-376.99,544.39,8.9,0],[-387.41,537.05,11.9,0],[-376.8,537.16,14.7,0],[-375.98,529.82,11.1,0],[-375.54,523.95,10,0],[-375.82,517.51,10.9,1],[-385.15,501.58,10,1],[-374.53,503.19,14.2,1],[-384.7,495.32,9.7,0],[-373.73,496.37,14.1,1],[-383.21,488.58,13.2,0],[-372.96,489.4,10.1,0],[-383.41,483.41,17.9,1],[-371.61,483.64,15.5,1],[-382.36,476.05,12.7,0],[-371.15,476.73,19.2,1],[-381.76,468.05,11.8,1],[-370.66,469.69,16.9,1],[-381.1,462.26,8.7,0],[-369.64,463.45,9,0],[-379.55,453.95,19.2,1],[-368.35,454.2,12.6,0],[-379.66,446.84,8.5,1],[-368.12,448.11,13.2,1],[-377.31,426.08,11.6,0],[-375.68,412.66,9.4,0],[-363.32,412.58,12.1,0],[-374.05,405.65,12.2,0],[-363.7,406.18,14,1],[-373.52,398.23,18.2,1],[-362.41,401.23,10.2,0],[-372.33,393.04,20.4,1],[-361.97,391.64,13.7,1],[-371.45,385.62,14,0],[-361.02,386.06,9.1,0],[-369.11,355.92,24.1,1],[-358.03,357.35,12.9,0],[-368.47,349.02,9.5,0],[-357.01,350.72,10.1,0],[-367.77,343.56,12,0],[-355.95,344.28,12,0],[-366.64,335.18,10.6,0],[-354.88,336.83,11.5,1],[-365.96,329.09,15.3,0],[-354.17,331.15,13.6,0],[-350.94,301.97,16.4,1],[-362.01,294.27,11.1,0],[-350.28,296.6,12.8,0],[-360.78,287.19,9.6,1],[-349.45,288.3,12.5,0],[-359.84,279.51,9.1,0],[-348.84,280.25,15.6,1],[-358.86,274.19,12.8,1],[-348.66,273.18,14.3,1],[-358.29,266.75,13.7,1],[-346.84,266.91,12.4,0],[-346.9,260.25,11,0],[-346.08,254.61,9.2,0],[-345.41,247.26,14.5,0],[-354.42,232.42,10.6,1],[-343.6,234.33,8.4,0],[-354.29,224.88,12.5,0],[-344.05,226.06,7.8,0],[-354.82,219.51,9.3,0],[-343.93,218.23,23.7,1],[-354.69,211.14,22.1,1],[-343.41,213.5,18.4,1],[-354.12,205.76,11.1,0],[-343.23,204.24,13.9,1],[-354.21,197.98,8.4,0],[-342.98,197.53,15.7,1],[-353.95,192.69,9.9,0],[-342.9,190.18,12.5,0],[-353.06,185.04,12.1,0],[-342.1,183.96,12.7,1],[-352.64,177.62,12.4,0],[-341.97,176.29,12.8,0],[-353.07,171.23,13.9,1],[-341.39,170.24,13.9,1],[-352.44,164.39,8.9,0],[-341.37,163.8,16,1],[-352.83,155.05,10.3,0],[-340.97,156.86,12.4,1],[-351.78,148.95,12.2,0],[-341.16,150.74,14.4,0],[-352.24,141.92,18.9,1],[-341.32,143.01,12.5,1],[-340.27,136.69,17,1],[-340.21,128.64,9.3,0],[-350.98,117.44,10.3,0],[-340.27,118.19,18.7,1],[-349.99,110.24,10.6,1],[-339.92,111.28,10.8,0],[-350.37,102.79,9.1,0],[-339.53,105.43,9.4,0],[-349.85,96.75,11.3,1],[-338.81,97.54,18.8,1],[-349.82,89.87,14,1],[-337.79,91.12,10.7,0],[-349.52,82.71,20,1],[-337.43,83.03,13.6,1],[-348.77,75.38,12.1,0],[-337.25,75.98,20,1],[-346.29,41.28,16.3,1],[-335.52,41.75,9.6,0],[-390.76,735.58,19.1,1],[-391.92,747.87,15.8,0],[-385.11,736.61,12.7,1],[-383.44,747.81,13.2,0],[-378.7,736.04,13.6,0],[-371.7,737.13,10.6,1],[-364.06,736.8,10.7,0],[-355.34,736.82,12.5,0],[-348.01,737.69,9.8,0],[-341.95,737.89,13.7,0],[-336.71,737.36,12.1,0],[-328.48,737.72,12.9,1],[-320.13,738.42,8.2,0],[-314.14,739.2,9.6,1],[-307.93,739.44,14.5,0],[-301.78,739.36,11.5,1],[-292.33,739.23,12.6,1],[-284.98,739.6,15,1],[-286.76,752.2,13.8,1],[-280.16,740.2,10.4,0],[-280.86,751.83,15.8,1],[-273.06,739.96,15.3,0],[-274.22,752.82,17,1],[-263.86,740.11,8.1,0],[-265.82,753.15,9.6,0],[-257.66,740.35,7.6,0],[-260.15,752.55,15,1],[-251.69,741.08,12.7,1],[-251.75,752.96,16.4,1],[-243.34,741.76,17.8,1],[-244.14,752.98,14.7,0],[-236.35,742.04,21.6,1],[-238.25,753.46,11.8,1],[-229.27,742.62,14.6,0],[-232.16,753.8,17.2,1],[-223.24,742.46,12.1,0],[-224.31,754.08,12.4,1],[-216.85,743.08,12.5,0],[-217.8,754.16,9,1],[-209.84,742.81,9.7,0],[-201.17,743.49,9.6,1],[-196.63,742.79,13,0],[-188.09,743.78,14.9,0],[-181.96,743.93,11.2,0],[-173.25,744.2,13.7,1],[-167.93,744.55,18,1],[-161.14,744.69,11.7,0],[-154.9,744.45,18.7,1],[-146.26,745.28,15.9,1],[-138.92,745.44,8.7,0],[-127.36,757.77,17.6,1],[-119,757.88,19.6,1],[-111.34,746.36,15.9,0],[-112.77,758.3,11,0],[-104.18,747.22,13,0],[-103.63,759.65,13.5,1],[-96.48,747.18,17.6,1],[-96.75,759.32,16,1],[-90.81,747.67,15.3,1],[-91.42,759.91,11.6,0],[-82.21,747.2,14.5,1],[-83.58,760.25,18.8,1],[-75.38,747.82,12.9,0],[-77.66,759.6,19.3,1],[-70.86,747.7,11.1,0],[-70.92,760.22,15.8,1],[-63.59,748.69,19,1],[-55.13,748.37,20.2,1],[-48.84,749.48,12.2,0],[-42.73,749.56,13.3,1],[-34.12,749.07,12.5,1],[-28.61,750.41,20.9,1],[-28.54,762.09,14.1,1],[-21.9,761.8,15.5,1],[-14.21,763.12,10.7,0],[-2.35,751.3,12,1],[-3.55,762.46,10,0],[5.98,750.77,12.9,1],[4.2,762.87,13.7,1],[11.75,751.86,14.9,1],[11.06,763.03,10.9,0],[18.22,752.18,16.8,1],[17.56,763.78,14,1],[25.68,752.34,23.7,1],[26.39,763.18,15.7,1],[34.62,751.79,12.8,1],[34.04,763.77,14.9,1],[40.17,752.04,13.6,0],[39.58,764.18,8.4,0],[45.98,752.23,11.1,1],[47.09,764.55,20.8,1],[53.8,752.95,11.5,0],[53.43,764.98,8.9,0],[60.6,752.48,14.5,0],[59.93,765.31,14.5,0],[68.21,753.08,10.1,0],[67,764.47,12.9,0],[74.33,753.87,9.9,1],[73.89,764.85,14.2,1],[82.06,754.05,14.3,1],[81.31,765.11,12.1,1],[87.84,753.29,14.5,0],[88.96,766.24,11.2,0],[95.77,754.18,11.2,0],[95.78,765.82,16.3,1],[102.67,754.04,13.1,1],[103.12,765.75,9.6,0],[111.6,753.88,11.7,0],[110.09,765.95,12.7,0],[117.05,754.93,10.2,0],[116.85,766.58,9.7,0],[124.7,754.92,10.8,0],[122.57,767.23,17,1],[129.82,755.52,10,0],[131.42,766.27,17.1,1],[137.69,754.88,16.4,1],[136.94,767.26,8.9,0],[145.65,755.96,15.6,1],[145.81,766.81,9.6,0],[151.35,756.15,13.6,1],[151.13,767.13,12.2,1],[159.81,756.17,12.4,1],[159.83,767.85,13.3,0],[166.38,755.68,11,0],[166.17,768.02,11.8,1],[171.78,756.37,13.6,1],[172.48,768.6,16,1],[179.75,756.16,9.5,1],[178.93,767.94,17.9,1],[186.69,757.25,16.8,1],[186.34,768.9,9,0],[194.06,756.4,14,1],[192.83,768.96,10.5,0],[200.71,756.73,18.3,1],[200.27,768.84,14.3,1],[208.48,757.77,10.4,1],[208.86,769.47,14.7,1],[214.8,757.07,11.9,0],[216.03,769.75,10.8,0],[221.84,757.79,15.9,1],[223.2,770.04,16.6,1],[228.39,758.27,13.5,0],[229.04,769.66,19.5,1],[236.08,758.05,10,1],[235.63,769.9,11.1,1],[244.36,759.05,14,1],[243.85,769.98,16.9,0],[250.97,758.17,12.3,0],[250.53,770.75,8.6,0],[256.58,759.17,10,0],[256.44,770.18,11,0],[-122.78,754.1,15.9,1],[-110.72,753.03,10.7,1],[-110.64,746.03,10.5,0],[-110,740.38,16.2,0],[-121.18,731.27,11.1,1],[-109.67,733.43,12.5,0],[-109.73,726.76,8.4,1],[-108.4,717.31,16.3,1],[-108.02,710.72,7.9,0],[-119.68,703.14,9.3,0],[-107.98,705.12,10,1],[-108.2,697.17,20.3,1],[-107.3,689.59,11.1,1],[-106.68,683.98,11.9,0],[-118.27,676.85,19.9,1],[-106.7,677.5,11.4,0],[-118.63,670.05,10.2,0],[-106.89,668.3,8.3,0],[-118.33,663.32,9.3,0],[-105.97,661.39,10.3,0],[-118.22,655.08,11.3,1],[-106,654.43,10.5,0],[-116.84,647.98,20.6,1],[-106.02,648.75,16.3,1],[-116.4,641.9,15.8,0],[-105.08,641.13,14.9,1],[-105.28,634.82,11.6,0],[-116.11,626.41,11.4,0],[-105,628.42,15.1,1],[-115.69,621.48,15.1,1],[-104.79,622.17,17.9,1],[-104.18,614.46,15.2,0],[-103.54,607.97,18.4,1],[-114.76,599.14,13.7,0],[-102.73,599.28,13.2,0],[-114.93,591.66,11.7,0],[-102.97,591.5,15.6,0],[-114.84,585.4,13.5,0],[-102.29,585.58,12.6,0],[-114.57,578.38,14.6,0],[-101.54,577.42,19.6,1],[-113.89,570.34,18.4,1],[-102.15,572.58,11.6,1],[-113.37,564.63,11.6,0],[-101.22,565.58,12.1,0],[-113.23,557.33,21.3,1],[-100.91,557.68,22.5,1],[-113.22,549.05,9.9,0],[-101.44,550.54,10.6,0],[-112.43,541.85,15,1],[-100.07,542.98,10,0],[-112.22,536.53,9.7,0],[-100.1,536.88,8.2,0],[-111.58,529.15,9.8,0],[-99.44,529.05,11.2,0],[-111.31,521.65,18.1,1],[-100.21,523.39,11.3,0],[-110.83,515.33,10.1,0],[-99.08,516.55,12.7,1],[-11.93,753.93,11.8,1],[.86,754.06,10.5,1],[1.63,745.59,9.3,0],[2.34,738.62,9.1,0],[2.36,732.46,9,0],[-10.14,724.37,8.2,0],[3.3,724.28,8.7,0],[2.83,718.29,11.8,0],[3.51,712.76,13.5,1],[4,703.8,9.9,0],[5.14,698.94,12.5,0],[-6.92,688.56,10.4,1],[4.88,690.46,19.8,1],[-6.64,684.44,7.8,0],[5.66,684.69,18.1,1],[-6.99,677.33,8.2,0],[5.95,675.49,16.6,0],[-5.63,667.96,12.4,0],[-5.5,663.57,11.3,0],[-5.47,654.16,14.5,1],[7.2,654.73,12.7,0],[-4.04,647.39,13.9,1],[7.17,649.76,10.1,1],[-4.09,642.28,14.5,1],[8.29,641.32,15.2,1],[-4.32,635.08,13.3,0],[-2.68,627.38,15.3,1],[-2.35,619.66,17.1,1],[9.61,619.53,17.8,1],[-2.53,614.07,10.9,0],[10.06,614.36,11.1,0],[-2.52,606.65,12.7,1],[11.11,605.66,13.1,0],[-1.93,599.71,15.7,1],[11.06,601.24,9.9,0],[-.53,592.58,9.2,0],[11.67,591.92,12.5,0],[-.3,585.18,12.3,0],[11.44,586,15.1,1],[-.01,579.35,13.1,1],[12.64,578.86,13.1,0],[.97,570.76,8.1,0],[13.06,572.8,8.2,0],[.73,563.86,14.1,1],[12.61,564.53,11,0],[1.4,556.72,17.9,1],[13.03,558.11,8.9,0],[13.91,551.59,11.6,1],[15.03,544.72,11.4,1],[2.68,535.82,12.3,1],[14.9,538.09,16.9,1],[2.56,528.17,12.7,1],[16.07,529.81,16.1,1],[2.83,523.74,9.3,0],[15.53,524.06,15.7,1],[4.03,516.44,11,0],[16.52,515.01,8.5,0],[158.02,762.83,8.1,0],[169.44,765.98,12.1,1],[158.75,756.66,7.6,0],[169.76,758.84,12.9,1],[159.16,749.89,15.8,1],[158.61,743.33,10.6,0],[160.09,735.56,13.8,1],[170.71,735.49,17,1],[159.92,729.31,14.1,1],[170.88,729.43,8.2,0],[160.89,722.63,8.2,0],[171.44,724.02,13.2,0],[160.22,716.33,16.2,1],[172.54,714.64,15.1,0],[172.66,708.32,12.8,0],[172.76,701.07,16.3,1],[172.74,695.52,11.2,1],[162.37,685.6,11.8,0],[172.83,687.82,17.6,1],[162.97,679.87,8.9,0],[173.54,681.27,14.7,1],[174.66,674.72,13,1],[174.28,665.58,12.7,0],[163.67,659,8.7,0],[174.83,658.94,18.6,1],[164.04,651.63,10.8,1],[175.26,652.83,10.1,0],[165.16,645.31,10.4,0],[175.84,644.57,9.7,1],[165.15,637.96,10.8,1],[176.05,639.8,7.8,0],[1.18,676.29,10.3,0],[.47,687.34,20.9,1],[10.41,676.3,15.3,1],[10.06,687.91,10.2,0],[14.69,677.11,11.8,1],[16.42,688.59,8.7,0],[23.74,677.12,12.1,1],[21.6,688.18,15.4,0],[29.89,676.43,14.2,1],[28.39,688.3,11,0],[36.41,676.7,9.1,0],[35.44,688.45,9,0],[43.94,677.04,7.9,0],[44.3,688.45,11.2,0],[51.52,677.64,10,0],[51.12,689.34,8.5,0],[58.91,677.7,12.6,0],[57.27,688.88,13.7,0],[65.21,678.11,13.8,0],[65.63,689.16,13.1,1],[71.83,678.8,10.1,0],[70.66,690.17,15.4,1],[79.38,678.47,8.5,0],[78.07,689.69,18.5,1],[86.59,679.61,17,1],[85.07,689.88,12.9,1],[92.51,679.01,12.8,1],[92.07,690.58,9.9,0],[99.25,679.58,9.5,0],[98.91,690.8,12.5,0],[108.38,680.23,11.6,0],[106.08,690.74,17.8,1],[114.69,679.8,13.8,0],[113.16,691.68,10.5,0],[120.46,680.88,9.7,0],[120.65,691.49,15.3,1],[127.6,680.14,16.7,1],[127,691.82,14,1],[133.96,681.15,15.4,0],[133.53,692.35,9.8,0],[141.33,681.25,12.7,1],[140.28,691.85,10.7,0],[149.75,680.81,10,0],[149.12,693.3,14,0],[156.5,681.75,9.3,0],[155.58,693.23,10.1,0],[161.62,681.25,15.5,1],[162.4,692.96,9,0],[170.77,682.16,16.4,1],[170.7,693.78,17.8,1],[178.52,682.75,14.1,0],[176.6,694.07,8.5,0],[185.21,682.72,7.2,0],[182.52,694.39,16.1,1],[190.96,683.09,9.1,1],[190.3,693.6,15.8,1],[197.15,682.83,12.1,1],[197.39,694.9,10.6,0],[206.53,683.71,10.3,0],[205.42,695.14,11.2,1],[213.04,683.03,16.8,1],[210.99,695.32,21.7,1],[220.57,683.73,13.6,1],[219.36,695.58,8.7,0],[226.88,684.34,15.6,1],[225.62,695.77,14.4,1],[234.24,683.82,14.3,1],[232.16,696.35,17.5,1],[240.03,684.47,13.6,0],[240.45,696.14,20.8,1],[247.98,684.98,17.8,1],[246.96,696.04,12.8,1],[254.9,685.65,14.3,1],[253.91,696.16,16.3,1],[-101.71,609,15.1,1],[-103,619.99,10,1],[-95.38,608.46,8.2,0],[-95.6,620.62,20.2,1],[-87.43,620.94,10.4,0],[-81.43,619.98,20.4,1],[-74.65,620.58,10.5,0],[-67.91,620.45,12.8,0],[-59.24,620.71,10.5,0],[-53.45,620.54,18.7,1],[-45.34,620.99,16.9,1],[-38.3,620.55,8.3,0],[-30.8,621.17,9.6,0],[-25.4,620.93,13.5,0],[-19.1,621.23,12.7,1],[-11.38,621.4,12.9,0],[-3.57,610.25,13.2,1],[-5.02,621.26,10.2,0],[3.43,609.95,15.1,1],[2.31,621.27,9.9,0],[9.74,609.52,8.8,0],[10.55,621.16,11,1],[17.32,610.47,17.8,1],[25.06,609.4,9.5,0],[32.92,609.44,16.1,1],[39,610.57,8.6,0],[45.4,610.45,14.8,0],[53.03,610.17,10.1,0],[51.56,621.6,8.8,0],[59.52,610.95,16,1],[66.64,611.01,14.2,1],[65.37,621.6,9.1,0],[74.65,610.99,17.2,1],[80.77,610.91,18.3,1],[88.75,610.96,14.3,1],[95.91,610.83,13.2,1],[101.35,610.85,11.1,0],[108.61,610.91,14.6,1],[108.22,622.92,12.1,1],[115.54,611.04,13.4,1],[116.49,622.81,15.4,0],[121.46,611.02,16,1],[121.38,622.73,18.3,1],[129.74,610.82,12.9,1],[128.45,622.52,13.4,0],[136.95,611.05,11.6,1],[137.66,622.95,15,0],[150.32,611.65,10.2,0],[157.93,611.89,13.5,1],[163.93,611.45,12.2,0],[163.33,622.81,13.9,1],[172.13,611.16,12.2,1],[179.08,611.44,14.2,1],[178.33,624.12,17.5,1],[185.19,611.98,12.3,0],[184.58,624.07,12.2,0],[191.91,612.08,11.1,0],[193.38,624.34,14.4,1],[199.45,623.4,11,0],[207.23,623.68,9.2,0],[212.47,623.8,16.1,1],[221.66,623.43,8.6,0],[226.21,623.43,11.9,0],[232.84,624.22,10.8,0],[240.21,623.88,19.9,1],[247.71,624.78,9.7,0],[254.98,624.85,10.4,0],[-418.97,495.4,12.7,0],[-417.3,506.84,10.8,1],[-412.37,494.74,12,0],[-403.43,495.78,14.6,0],[-396.39,495.29,15.1,1],[-389.91,495.57,14.2,1],[-383.6,495.68,10.7,1],[-382.64,508.34,17,1],[-375.15,497.02,14.7,1],[-377.56,508.11,8.7,0],[-369.31,496.28,10,1],[-370.13,508.44,10.3,0],[-360.7,496.64,16.8,1],[-361.15,509.17,9.8,0],[-354.61,497.09,10.7,0],[-355.89,509.27,9.7,0],[-347.98,509.22,15.6,1],[-300.06,511.87,15.9,1],[-292.74,510.97,12.2,0],[-277.36,500,17.4,1],[-277.93,512.66,14.4,1],[-271.17,500.47,12.8,0],[-271.78,512.03,9.7,0],[-265.25,500.66,11.2,0],[-266.57,512.64,8.3,0],[-258.35,500.29,9,0],[-257.37,512.33,12.3,1],[-250.41,501.09,14.7,1],[-250.3,512.44,8.6,0],[-244.36,501.02,13.4,1],[-243.08,513.08,8.5,0],[-235.56,501.56,8.1,0],[-237.39,513.19,12.6,1],[-229.77,501.48,7.8,0],[-223.03,501.19,10.3,0],[-216.01,501.9,8.3,0],[-208.59,501.49,9.1,0],[-208.47,514.23,14.7,0],[-203.18,502.27,9.9,0],[-203.39,514.77,15.1,1],[-195.12,514.71,11.3,0],[-188.01,515.1,14.7,0],[-182.16,514.86,14.8,1],[-173.35,515.09,12.2,0],[-165.43,502.95,12.7,1],[-161.19,504.1,14.7,0],[-152.77,503.41,14.4,1],[-152.82,516.23,14.7,1],[-146.76,504.39,14.8,1],[-145,516.21,13,0],[-137.89,503.68,10.1,1],[-139.01,517.29,19.5,1],[-131.03,504.22,15.8,1],[-130.82,516.86,17.3,1],[-124.2,505.2,14.8,1],[-125.76,516.89,13.3,1],[-118.24,504.94,14.3,0],[-119.15,517.79,9.4,0],[-108.54,504.64,13.9,0],[-108.96,518.03,18.8,1],[-102.13,505.05,10.3,1],[-102.13,517.34,13.6,1],[-92.89,504.82,12,0],[-95.41,518.33,11.1,1],[-86.16,505.11,10.4,1],[-86.85,517.91,10.3,0],[-79.18,505.49,16.1,1],[-79.72,517.56,19.2,1],[-72.02,505.59,13.1,1],[-72.18,517.5,14.5,1],[-65.92,506.04,16.2,1],[-66.61,517.91,13.3,1],[-60.42,504.96,12.4,1],[-60.78,518.12,8.9,0],[-52.54,505.96,15.4,1],[-52.43,517.52,16.2,1],[-43.93,518.47,8.4,0],[-39.65,518.24,11.5,0],[-30.93,517.48,13.9,0],[-24.9,517.55,8.5,0],[-16.27,518.4,12.7,0],[-10.66,517.86,9.9,0],[-4.62,518.45,10.3,0],[3.35,518.73,14.9,0],[16.85,509.94,12.1,0],[17.46,501.42,15.1,1],[17.61,496.35,12.9,0],[18.13,487.07,15.4,1],[6.03,481.37,8,0],[18.58,482.48,9.1,1],[19.72,474.85,16.4,1],[7.33,466.92,11.2,0],[19.65,467.12,15.9,1],[20.44,458.97,11.6,0],[7.56,451.68,12.1,0],[21.33,451.86,9.4,0],[8.79,444.72,16,1],[20.93,446.38,8.8,0],[8.16,439.55,14,1],[21.36,439.9,13.5,0],[9.93,431.21,13.4,0],[22.24,431.4,10.2,0],[10.42,423.85,9.1,0],[23.03,424.79,11.2,0],[9.8,415.82,10,0],[23.4,417.78,13.3,0],[11.01,410.11,11.3,1],[24.47,410.16,9.6,1],[10.65,404.06,13.5,0],[24.36,405.69,14.5,1],[11.31,396.21,20.7,1],[25.27,398.21,11.3,1],[25.85,390.68,14.4,1],[26.41,375.95,11.8,0],[26.43,369.48,9.9,0],[26.84,360.91,10.3,0],[14.37,355.3,11.5,0],[27.67,355.88,9.6,0],[14.15,346.79,10.4,0],[27.5,348.67,8.7,0],[15.02,339.46,9.7,0],[28.08,342.67,8,0],[15.44,334.78,13.3,1],[28.63,335.52,13.3,1],[15.91,325.24,13,0],[29.24,327.38,19.4,1],[16.2,319.43,12.3,0],[29.44,318.74,10.5,1],[16.53,313.98,10,0],[29.35,313.54,17.3,1],[30.11,300.04,18.4,1],[31.35,291.59,11.1,1],[18.02,283.87,8.4,0],[30.59,285.09,11.1,1],[18.01,277.63,18.6,1],[31.04,277.27,11,0],[32.12,266.99,12,1],[32.76,260.25,13,0],[20.75,250.05,12.2,1],[33.03,251,15.3,1],[21.41,243.35,14,0],[33.93,245.21,18.1,1],[21.76,235.74,11.8,0],[34.93,238.16,12.6,0],[22.52,230.44,15,1],[35.45,229.87,10,1],[22.61,221.65,16.6,1],[35.63,225.37,8.2,0],[23.17,215.1,14.3,1],[36.67,216.82,12.3,1],[24.65,207.73,19.6,1],[37.76,208.79,10.8,1],[24.2,201.54,13.4,0],[37.79,203.92,13.9,0],[25.36,194.55,12.4,0],[38.88,196.56,13.4,0],[25.23,188.85,15.1,1],[38.74,190.69,8.8,0],[26.41,181.29,13.2,0],[35.06,181.09,9.4,0],[27.17,173.35,10.5,0],[40.09,175.45,14.2,1],[27.38,167.72,11.8,0],[40.46,168.77,15.5,1],[28.82,158.95,8.6,0],[41.13,162.37,13.1,0],[29.4,152.55,11.1,0],[42.07,155.72,9.6,1],[29.05,145.74,10.2,1],[41.94,148.81,17.9,1],[30.23,140.45,10.1,0],[43.46,139.11,12.5,0],[30.35,133.54,13.9,0],[43.96,134.04,13.4,0],[31.75,122.11,11.1,0],[44.7,121.52,15.5,1],[33.05,113.27,16.7,1],[46.03,115.36,12.1,1],[33.03,107.49,10.4,0],[46.39,109.29,10,1],[33.82,99.3,13.5,0],[47.65,101.44,9.5,0],[34.22,94.1,10.6,0],[47.7,94.63,10.5,1],[35.53,85.29,10.3,0],[48.13,87,14.8,1],[36.15,78.88,14.6,1],[49.95,79.34,15.9,1],[36.9,72.94,12.7,1],[50.63,73.72,15.2,1],[38.27,65.65,14.8,1],[50.55,67.91,13,1],[38.75,58.13,11.3,0],[51.49,59.65,18.9,1],[39.78,50.93,14.6,1],[52.57,51.9,12.3,1],[40.4,43.1,10.6,0],[53.42,47,10.7,0],[40.75,37.78,13.2,1],[54.61,39.08,7.7,0],[42.38,29.97,14.9,0],[54.91,32.54,11,1],[42.74,24.35,20.9,1],[55.18,24.98,12.3,0],[43.17,17.39,15.9,1],[44.79,8.67,16.7,1],[57.69,11.04,19.6,1],[23.23,392.48,12.1,1],[31.1,380.98,16.6,1],[30.02,393.36,15.1,1],[38.38,380.89,10.6,1],[34.9,393.85,15.7,1],[44.01,382.06,16.5,1],[51.96,382.15,15.4,0],[51.13,395.48,11.9,0],[57.39,381.84,12.4,0],[57.05,395.92,9.2,1],[65.81,383.38,21.7,1],[62.58,396.38,17.4,1],[70.51,383.2,11.7,1],[72.23,396.47,9.6,1],[79.04,383.51,16.6,1],[78.93,397.67,12.5,0],[85.68,384.71,10.3,0],[83.89,397.34,12.5,1],[93.67,384.53,9.5,0],[91.37,398.09,7.8,0],[99.25,385.78,13.6,0],[97.59,398.69,11.8,0],[107.98,386.31,21.6,1],[106.31,399.73,15.6,1],[112.37,386.49,10.2,0],[120.92,386.89,8.4,0],[120.53,400.66,11.4,1],[128.45,388.1,10.3,0],[134.75,388.12,13.3,0],[140.37,388.76,10.8,0],[155.45,389.5,8.3,0],[154.46,402.91,9.4,0],[161.67,389.85,18.5,1],[160.51,403.64,10.8,0],[167.52,390.85,13.5,1],[175.94,390.62,14.8,1],[175.26,404.28,17.6,1],[181.7,391.75,11.8,0],[180.77,405.07,11.5,1],[189.31,392.27,12.4,1],[189.93,405.67,9.6,0],[195.68,392.53,10.8,1],[194.69,405.99,13.1,1],[201.27,406.45,14,1],[210.64,393.57,11.8,0],[208.62,406.73,13.9,0],[216.11,394.03,17.3,1],[216.77,407,15.8,1],[222.8,407.45,10.3,0],[231.6,394.88,15.5,1],[229.76,408.9,13.6,0],[237.53,408.74,13.4,1],[244.73,409.44,11.5,0],[250.09,410.33,8.9,0],[257.06,410.5,11,1],[264.7,411.18,13.4,0],[272.02,411.8,10.5,0],[278.33,411.6,16.4,1],[287.42,412.13,19.9,1],[292.12,412.45,20.4,1],[300.59,413.36,7.4,0],[306.7,414.14,8.6,0],[314.77,414.57,11.6,0],[321.45,402.16,10.7,1],[321.09,415.2,8.8,0],[328.12,402.51,11.7,0],[328.82,415.1,9.8,0],[334.89,402.83,15.9,1],[336.31,416.85,13.3,0],[141.96,386.94,13.8,1],[154.78,387.71,12.9,1],[143.14,379.22,9.5,0],[154.27,381.29,14.6,1],[146.33,378.01,10.7,0],[159.59,378.93,12.4,1],[147.02,378.75,15.9,1],[160.18,378.28,14.9,1],[147.42,379.8,11.7,0],[161,379.01,10.1,0],[143.28,326.91,10.2,1],[161.39,354.63,12.3,0],[144.52,328.83,16.1,1],[161.9,336.47,14.3,1],[145.11,329.16,17.7,1],[144.2,331.58,17.1,0],[144.62,324.71,14.6,0],[145.28,315.5,9,1],[159.17,295.12,14.8,1],[158.43,290.51,14.1,1],[147.02,281.95,15.8,1],[147.66,274.5,10.8,0],[159.29,276.07,10.2,1],[148.24,263.74,14.2,1],[160.6,262.2,12.2,0],[148.98,255.93,8.5,0],[160.68,256.17,9.7,0],[148.54,247.99,9.5,0],[161.23,248.06,13.3,1],[148.76,241.41,15,0],[161.5,241.76,10.6,0],[148.86,234.78,14.7,1],[160.95,235.52,10.6,0],[149.23,226.31,9.2,1],[162.26,227.95,12.1,0],[150.23,220.02,10.2,0],[161.32,222.63,14.3,1],[150.73,214.1,11.1,0],[162.51,214.27,12.8,0],[150.69,207.02,16.2,1],[162.63,206.74,9.9,0],[150.49,200.58,10.4,0],[163.52,200.37,15.7,1],[260.08,396.56,15.5,1],[248.84,390.62,11,1],[260.62,392.06,13.7,0],[249.6,383.42,15.5,1],[260.34,385.29,13.1,0],[250.01,375.87,16.2,1],[250.3,367.82,14.9,1],[250.48,362.58,18,1],[251.16,354.46,11,0],[261.65,357.06,16.7,1],[250.8,347.74,12.7,0],[262.62,348.91,10.1,0],[251.95,341.06,14.4,0],[262.63,340.83,19.8,1],[252.37,333.16,11.7,1],[263.78,333.79,17.4,1],[252.4,325.84,13.4,0],[264.43,327.61,13.3,0],[253.3,319.26,12.8,1],[264.83,320.03,13.6,0],[252.59,314.56,7.8,0],[264.96,314,15.2,1],[253.54,305.76,17.3,1],[265.15,306.12,9.5,0],[254.39,298.46,11.9,1],[265.27,301.32,12.5,0],[254.12,293.62,15.3,1],[265.6,293.33,10.1,0],[254.32,285.85,13.7,0],[266.43,286.61,12.8,1],[255.81,277.54,11.1,0],[255.33,268.1,14.2,1],[267.78,268.46,14.8,0],[256.71,261.33,10.2,0],[267.84,262.73,11.4,0],[256.38,252.91,17.5,1],[268.15,254.66,8.7,0],[257.42,246.35,9.8,0],[268.48,249.38,13.7,1],[258.06,241.36,9.6,0],[269.29,242.2,12.6,1],[257.68,233.22,13.9,1],[269.35,235.64,18.9,1],[258.71,226.35,18.6,1],[269.56,227.75,21,1],[259.41,218.11,9.3,0],[271.36,219.02,8.8,0],[259.09,213.13,16.1,1],[271.13,214.52,10.8,0],[259.53,206.32,9.8,0],[271.75,205.21,10.6,1],[277.2,121.89,8.8,0],[278.28,116.35,11.5,1],[278.15,109.94,10.3,1],[278.66,97.85,13.1,0],[280.44,89.99,10.9,0],[281.09,85.15,12.5,0],[281.05,76.37,7.8,0],[282.43,69.52,8.4,0],[283.61,63.74,9.4,0],[284.16,54.41,10.9,1],[284.67,49.91,14.4,1],[287.31,26.84,7.3,0],[288.75,20.68,15.5,0],[277.79,11.71,11.6,0],[288.74,13.24,12.2,0],[278.31,4.61,9.4,0],[290.5,5.99,12.8,0],[-404.03,227.56,15.1,1],[-404.49,239.47,14.4,1],[-397.39,227.13,11.2,1],[-397.86,239.54,11.7,0],[-388.12,227.83,6.9,0],[-390.2,239.98,11.1,0],[-383.57,227.8,15.4,1],[-383.65,239.63,13.5,0],[-375.57,228.18,10.3,0],[-376.87,239.55,9.8,0],[-367.83,227.28,13.2,0],[-369.76,240.22,8.7,0],[-360.79,228.01,12.1,0],[-362.53,239.45,15.4,1],[-354.13,228.19,7.9,0],[-353.43,239.41,9.9,1],[-346.79,228.28,7.6,0],[-348.61,239.56,12.9,1],[-341.39,228.34,10.9,0],[-339.21,240.56,14.7,0],[-332.47,228.08,14.1,1],[-332.41,240.49,10.1,0],[-326.14,227.33,11,0],[-325.61,239.67,9,0],[-319.95,228.14,13.8,0],[-320.93,240.38,8.7,0],[-311.43,228.52,17.4,1],[-312.53,240.65,10.6,0],[-304.09,227.61,17.7,1],[-306.34,240.56,15,1],[-298.84,228.32,9,0],[-298.18,239.81,10.5,0],[-292.34,228.53,8.3,0],[-291.92,239.87,9.7,1],[-66.77,228.52,11.2,0],[-66.63,240.72,7.7,0],[-60.67,229.19,13.9,1],[-59.5,241.37,19.4,1],[-51.52,228.2,10.8,0],[-52.97,240.44,17.9,1],[-46.86,229.14,10.2,0],[-46.78,241.31,10.1,0],[-39.86,228.84,8.9,0],[-40.43,240.7,21.7,1],[-33.34,228.61,16.1,1],[-32.07,240.26,8.7,0],[-24.3,228.84,13.4,1],[-25.12,241.37,13.3,0],[-17.63,228.48,11.9,0],[-19.4,240.99,11.2,0],[-9.55,228.34,14,0],[-11.3,240.48,9.9,1],[-3.52,228.67,9.9,0],[-2.95,241.05,9.2,0],[1.95,228.36,7.9,0],[2.96,241,12.1,1],[9.35,228.89,13.1,1],[10.63,241,15.1,1],[16.47,228.53,13.2,1],[16.42,240.42,8.5,0],[23.73,228.96,22.3,1],[23.16,240.98,9.2,0],[31.8,228.35,9.2,0],[31.45,240.73,12,1],[-383.41,115.02,14.9,0],[-375.64,114.71,16.2,1],[-368.43,114.9,9.5,1],[-361.11,114.68,10.3,0],[-355.51,114.41,13.3,1],[-349.31,115.41,13.1,0],[-349.65,127.74,13.9,1],[-339.88,115.12,10.9,0],[-340.72,127.04,11.8,0],[-333.16,114.31,14.6,1],[-335.52,127.62,14.5,1],[-326.1,115.5,10.8,0],[-327.59,127.6,11.5,1],[-319.24,114.33,8,0],[-321.27,127.12,9.1,0],[-311.81,114.84,15.1,1],[-312.98,127.43,9.6,0],[-306.6,115.34,18.1,1],[-307.13,127.69,10.1,0],[-211.26,114.93,12.2,0],[-209.84,127.08,10.1,0],[-202.56,115.01,8.6,1],[-205.05,127.87,11.9,0],[-197.12,114.85,10.8,1],[-197.46,127.51,8.2,0],[-190.74,114.5,12,1],[-190.7,127.22,13.9,0],[-182.48,115,12.3,1],[-183.01,127.77,10.3,0],[-175.16,115.51,14,0],[-174.69,127.57,8.3,0],[-167.46,115.41,10.9,0],[-170.08,127.36,11.4,1],[-162.93,114.67,14.6,1],[-162.77,127.64,17.2,1],[-155.54,115.56,10.5,1],[-154.66,127.42,8.5,1],[-147.85,114.7,11.8,1],[-148.08,126.89,10.9,1],[-139.44,115.53,16.3,1],[-139.33,127.33,12.3,1],[-134.34,115.16,11.5,1],[-134.96,127.66,11.6,0],[-126.42,115.39,18.7,1],[-126.54,127.27,14.5,1],[-120.33,114.62,13.1,0],[-120.6,127.25,10,0],[-111.77,114.5,16.6,1],[-113.31,127.85,15.3,0],[-105.39,115.34,10.3,1],[-106.61,127.99,15.5,1],[-91.49,114.92,15.3,1],[-93.77,127.15,11.4,0],[-86.1,115.06,15.6,1],[-86.55,128.25,10.8,0],[-78.14,115.51,11.9,0],[-79.15,128.48,7,0],[-72.41,115.71,10,0],[-72.92,128.72,13.5,1],[-63.45,115.72,10.4,0],[-64.02,128.68,16.5,1],[-56.98,116.61,10.1,1],[-58.51,129.07,12.9,1],[-49.69,116.38,9.9,0],[-51.82,128.6,13.4,1],[-43.69,116.53,10.7,0],[-43.08,129.35,13.9,1],[-36.06,116.86,10.6,1],[-38.47,128.76,10.9,1],[-30.91,116.94,13,0],[-30.3,129.85,13.9,1],[-21.6,116.72,13,1],[-24,130.15,9.4,1],[-14.99,117.69,14.9,0],[-16.35,129.65,9.5,0],[-9.45,117.55,15,1],[-9.32,129.43,11.3,0],[-2.12,118.17,11.1,0],[-1.11,130.18,10.2,0],[5.73,118.34,11.3,1],[5.01,130.23,13.6,1],[13.16,118.21,12.8,1],[13.08,130.3,10.1,0],[18.87,118.77,11.9,1],[19.18,131.05,16.2,1],[25.91,118.63,9.6,0],[24.27,131.54,13.5,0],[32.34,119.36,9.7,0],[32.46,131.17,22.6,1],[-236.57,457.4,15.6,1],[-235.43,449.58,15.3,1],[-235.62,443.28,12.2,0],[-234.19,435.54,14,1],[-232.41,295.88,12.1,0],[-230.76,289.53,16.6,1],[-231.16,283.58,10.2,0],[-225.39,219.86,16.1,1],[-213.36,219.24,20.8,1],[-224.52,212.26,9.3,0],[-224.87,204.92,12,1],[-212.24,199.02,13.5,1],[-212.4,192.67,8.3,0],[-211.45,184.26,13.4,0],[-212.53,180.15,11.1,1],[-211.45,158.98,16.8,1],[-221.41,136.27,11.9,0],[-210.18,130.03,14.2,1],[-121.47,445.66,13.7,0],[-111.07,447.64,15.4,0],[-121.56,438.73,12.5,0],[-120.78,431.6,9.8,1],[-120.96,426.15,12,0],[-119.72,418.31,21.4,1],[-119.45,410.85,19.2,1],[-107.95,412.83,18.4,1],[-118.18,403.51,13.4,1],[-108.08,403.84,11.4,1],[-118.57,398.06,12.3,0],[-107.81,397.31,15.7,1],[-116.89,389.95,9.1,1],[-106.46,391.14,11.6,0],[-117.12,382.38,18.7,1],[-105.7,385.82,9.5,0],[-115.77,375.67,12.2,0],[-105.87,378.63,9.3,0],[-116.23,368.88,13.1,1],[-104.56,370.19,12.2,1],[-115.34,361.6,20.1,1],[-104.77,363.55,10.5,0],[-114.64,356.71,11.5,0],[-104.34,356.1,13.2,1],[-114.25,347.81,12.2,0],[-103.11,350.12,9.6,1],[-113.75,340.92,18,1],[-102.34,342.11,14.5,1],[-113.18,333.97,13.3,0],[-101.91,337.01,9,1],[-112.18,326.6,8.6,0],[-101.73,327.22,16.5,1],[-111.41,315.58,13.3,0],[-100.57,318.04,9.7,1],[-110.29,308.75,21.9,1],[-100.4,310.76,14.2,0],[-110.12,302.59,12.1,0],[-98.87,303.17,10.9,0],[-109.96,296.44,12.1,0],[-99.34,297.21,13.8,1],[-108.81,288.57,10.8,1],[-97.86,290.77,17,1],[-107.9,281.8,9,0],[-97.93,283.25,12.1,1],[-107.61,276.16,14.4,1],[-97.32,275.03,9.6,0],[-107.56,267.93,7.1,0],[-95.97,268.5,10,1],[-105.83,262.19,14.3,0],[-96.1,262.55,16.9,1],[-106.22,254.28,7.8,0],[-94.62,253.9,16.8,1],[-105.24,246.87,12.8,0],[-94.03,248.16,10.6,0],[-92.69,223.56,11.6,0],[-103.68,216.93,12.6,0],[-92.26,216.84,9.3,0],[-102.94,211.04,17.6,1],[-92.99,209.1,18.6,1],[-103.61,204.48,8.8,0],[-93.04,202.25,8.8,0],[-103.63,196.28,9.5,0],[-92.07,195.29,13.9,0],[-102.58,187.71,14.1,1],[-91.81,189.36,10.3,0],[-102.63,182.86,13.3,1],[-91.98,183.02,19.3,1],[-102.42,176.51,8.4,0],[-92.31,174.73,10.7,0],[-102.7,168.65,13.4,0],[-92.02,168.09,16,1],[-102.12,160.12,11.6,0],[-92.42,160.61,11.4,1],[-102.89,152.93,9.9,0],[-91.28,155.55,14.2,0],[-102.38,146.18,13.5,1],[-91,146.76,12.9,1],[-102.3,140.19,16.5,1],[-91.05,139.53,10.8,1],[-102.45,133.66,15.9,1],[-91.58,133.53,12.6,1],[-102.66,124.72,20.9,1],[-91.24,127.13,14.4,0],[-92.9,115.84,18.1,1],[-92.99,127.21,13.8,0],[-85.36,115.67,11.2,0],[-85.57,127.09,17.5,1],[-78.66,115.75,7.9,0],[-79.92,126.98,11.5,1],[-70.62,116.21,8.5,0],[-72.65,127.39,12.8,0],[-64.84,116.66,18.2,1],[-64.99,128.5,11.5,1],[-56.64,116.81,11.3,1],[-56.82,127.6,14.1,0],[-50.34,116.86,13,0],[-51.61,127.89,19,1],[-44.96,117.18,11,1],[-44.37,129.11,8.7,0],[-37.46,116.76,14,1],[-38.47,128.33,17.6,1],[-28.84,117.9,17.5,1],[-31.46,129.5,9,0],[-22.3,117.54,11.6,0],[-22.13,129.34,12.6,0],[-14.68,117.4,16.8,0],[-16.95,129.57,8.5,0],[-7.98,118.61,10.3,0],[-10.73,129.03,13.8,0],[-1.32,118.88,7.4,0],[-3.21,129.48,17.8,1],[4.75,118.94,14.9,0],[6.11,129.7,12.4,1],[12.68,118.07,11.9,0],[11.33,130.47,19.1,1],[18.26,118.88,16,1],[19.13,130.1,10.8,0],[24.69,119.21,8.5,0],[27.21,130.06,13.6,0],[32.13,118.89,9.7,0],[33.46,131.36,14.4,0],[-344.14,449.35,14.8,1],[-346.38,460.63,12,1],[-338.02,450.34,14.2,1],[-338.59,459.86,9.7,0],[-331.69,460.68,11.6,0],[-325.59,460.93,14.1,0],[-295.5,461.17,15.4,1],[-288.91,461.58,11.1,0],[-283.63,461.97,11.1,1],[-275.52,462.8,10.7,1],[-269.5,462.65,13.6,1],[-262.64,462.88,9.6,0],[-254.97,462.93,11.3,0],[-245.94,463.62,17.2,0],[-241.17,453.15,9.9,0],[-240.11,462.9,13.5,1],[-233.67,453.81,10,0],[-234.08,463.33,11.1,1],[-226.6,454.03,9.3,0],[-226.34,464.06,9.3,0],[-219.58,464.35,8.8,0],[-211.84,464.65,19.1,1],[-206.63,465.04,7,0],[-197.85,465.44,18.3,1],[-192.32,464.77,14.2,0],[-183.6,465.3,7.4,0],[-178.61,465.47,13.5,0],[-169.63,465.54,14.1,0],[-163.3,466.36,12.4,0],[-156.28,466.33,12.3,0],[-135.6,466.72,9.4,0],[44.67,92.6,10.8,0],[45.55,105.08,11.2,0],[52.78,92.87,12.5,0],[51.55,104.14,17.6,1],[59.87,93.23,13.7,0],[64.52,93.76,12.2,0],[72.04,93.3,16.5,1],[80.98,93.52,13.9,0],[79.62,104.57,17.9,1],[86.11,93.65,9.9,1],[86.95,105.76,12.7,0],[93.87,105.59,12.4,1],[120.78,106.32,14.3,1],[129.66,106.03,8.5,0],[281.89,96.71,13,0],[282.91,107.81,12.2,0],[289.72,96.55,20.2,1],[289.07,108.33,7.8,1],[295.41,96.53,14.7,1],[297.18,108.31,11.2,0],[303.99,97.84,12.6,0],[302.2,108.71,10.3,0],[309.79,97.72,18.9,1],[311.34,109.19,13.6,0],[316.62,96.99,10.9,1],[316.36,108.94,11.3,0],[326.07,97.88,15,1],[323.59,109.56,11.6,0],[332.63,97.85,9.8,0],[330.2,109.26,23.5,1],[337.43,98.14,11.2,0],[338.96,109.48,14.1,1],[344.46,98.08,19.3,1],[346.4,109.38,8.7,0],[353.4,97.68,12.9,1],[351.45,110.17,10.1,0],[360,98.79,11.4,1],[360.09,110.34,11.2,1],[365.4,97.68,14.9,0],[366.18,109.78,17.1,1],[-397.91,24.95,9.5,0],[-395.99,35.6,14.1,1],[-389.29,25.74,10.1,0],[-388.62,35.58,8.8,0],[-383.46,36.24,11.4,0],[-376.94,25.23,10.2,0],[-374.55,35.82,14.5,1],[-368.17,25.34,9.4,1],[-367.74,35.88,15,1],[-361.97,25.47,11.3,0],[-362.46,35.42,8.4,0],[-356.03,25.84,11.3,0],[-354.49,36,8.4,0],[-348.26,25.38,13,1],[-347.03,35.89,11.5,0],[-341.58,25.38,13.2,0],[-342.45,36.72,9.2,1],[-335.27,35.59,14.2,1],[-328.33,25.41,12.3,1],[-328.18,36.44,13.1,1],[-320.92,25.71,20.9,1],[-319.25,36.6,11.4,0],[-314.03,25.38,8.5,0],[-314.36,36.14,10.7,0],[-307.4,25.95,12.3,1],[-304.7,36.61,19,1],[-298.46,26.03,12.7,1],[-299.28,35.98,8.1,0],[-291.02,25.65,9.6,1],[-290.83,36.18,14.8,0],[-285.57,25.29,14.4,1],[-284.34,35.83,10.1,0],[-278.27,25.97,11.7,0],[-277.06,36.54,11.3,1],[-272.2,26.08,11.6,1],[-270.86,35.69,14.2,0],[-263.95,36.87,25,1],[-256.33,36.44,11.2,1],[-249.33,36.04,11.5,0],[-242.72,35.81,9.6,1],[-235.56,36.92,14.8,0],[-230.22,36.99,12.6,1],[-220.73,36.95,12,1],[-214.23,35.84,9.9,0],[-206.66,36.41,13.2,0],[-201.67,36.28,15.8,1],[-195.43,36.23,8.9,0],[-186.95,37.16,16,1],[-180.82,25.12,12.6,1],[-181.18,36.61,13.2,1],[-171.51,36.43,19.2,1],[-166.09,36.33,15.1,1],[-159.81,36.98,15.8,1],[-151.02,36.87,18,1],[-146.22,37.12,9.9,0],[-138.85,36.49,12.3,1],[-132.34,37.3,10.3,1],[-124.24,36.72,11.3,1],[-116.73,36.94,15.1,1],[-108.6,26.34,8.6,0],[-109.78,36.98,11.8,1],[-102.81,36.37,10.8,1],[-95.59,36.32,13.7,1],[-88.03,37.3,16.3,1],[-82.6,36.59,12.1,0],[-75.4,36.61,11.1,0],[-68.31,37.05,13.2,1],[-60.88,37.05,21.4,1],[-55.23,36.99,13,1],[-48.11,37.03,13.9,1],[-39.3,36.93,8.9,1],[-32.7,37.51,12,0],[-24.5,36.83,12,1],[-19.72,37.21,12.7,0],[-12.55,36.51,8.6,0],[-5.31,36.9,12.2,1],[3.33,36.39,15.3,0],[8.93,37.04,8.9,0],[16.13,37.61,18.8,1],[22.42,37.07,14.2,1],[29.89,37.06,10.2,0],[36.51,26.83,15.7,1],[37.43,36.51,10.5,1],[-369.05,118.27,11.2,1],[-358.91,116.25,8.6,0],[-368.51,111.25,10.1,0],[-358.32,110.21,10,0],[-368.08,102.43,12.8,0],[-359.28,103.08,11.5,0],[-368.7,97.47,13.2,1],[-359.16,96.61,10.2,1],[-368.63,90.29,11,1],[-359.07,88.29,13,1],[-368.27,81.93,12.4,1],[-358.54,83.25,9.3,0],[-368.73,75.93,10.8,0],[-358.01,76.36,12.8,0],[-368.37,40.07,18.8,1],[-357.81,40.51,11.1,0],[-211.33,117.54,9.7,0],[-210.88,111.82,17.5,1],[-210.94,105.14,8.7,1],[-209.87,96.52,9.5,0],[-209.42,91.59,10.5,0],[-220.64,83.42,13.3,1],[-210.11,82.33,8.8,0],[-209.15,77.54,10.9,1],[-219.81,69.65,12.4,0],[-209.3,69.25,13.1,0],[-219.22,60.81,14.6,0],[-219.49,54.4,13.7,1],[-208.59,56.25,11.9,1],[-218.54,49.03,15.7,1],[-218.48,41.58,13.6,0],[-207.42,41.73,13.3,1],[-101.72,119.12,15.3,1],[-90.92,118.6,11.4,1],[-100.99,111.76,12.1,1],[-91.02,110.92,10.7,1],[-101.76,105.13,12.9,0],[-91.1,104.38,10.9,0],[-101.42,98.07,20,1],[-101.51,90.25,8.1,1],[-101.87,81.33,14.4,1],[-101.32,76.89,12.5,0],[-101.45,69.37,11.2,1],[-101.68,61.8,14.7,0],[-100.93,55.43,9,0],[-101.46,46.46,13.9,0],[-90.94,46.98,17.9,1],[-101.12,42.21,14.2,1],[-90.33,41.61,10.1,0],[28.37,263.57,15.5,0],[29.22,275.36,11.5,0],[36.12,264.66,15.2,1],[35.16,275.35,14.6,0],[42.75,264.91,16.7,1],[50.05,265.68,10.8,1],[55.83,265.9,17.9,1],[63.15,266.1,10.1,0],[69.92,266.31,14.8,1],[79.66,266.81,13.5,0],[85.11,267,20,1],[93.5,267.71,11.1,1],[99.44,268.82,10.3,1],[106.51,269.66,12,0],[113.36,269.57,18,1],[119.47,269.96,8.7,0],[128.62,270.32,13,0],[134.73,270.76,9.2,0],[133.06,282.05,18.3,1],[142.13,271.94,10.8,0],[148.59,271.97,13.2,0],[158.15,272.19,13.9,1],[165.31,272.87,15.7,1],[171.48,273.99,9.2,0],[178.93,274.39,9.3,0],[186.17,275.25,11.8,1],[221.61,276.82,14.4,1],[219.22,288.91,16.1,1],[226.61,278.36,8.8,1],[226.47,289.5,13.4,1],[234.78,278.37,10.7,1],[234.16,290.16,12.9,0],[241.93,278.77,14,1],[241.85,290.04,15,1],[249.08,278.96,11.6,0],[248.37,290.99,15.7,1],[256.96,279.91,9,0],[253.76,291.46,14.1,1],[265.55,291.86,9.8,0],[270.66,293.5,11.1,0],[276.87,294,11.4,0],[285.93,295.98,11.7,1],[291.44,297.27,14.3,0],[300.57,286.71,19,1],[299.36,298.54,10,0],[307.04,288.18,15,1],[306.55,300,13.7,1],[314.43,289.89,11.8,0],[312.67,301.05,9.7,1],[321.22,290.4,11.5,0],[320.54,301.74,19.7,1],[327,291.65,10.4,0],[327.61,303,12.2,0],[335.04,293.46,9.7,1],[331.97,304.19,15.2,1],[-395.62,-.41,10.4,0],[-396.97,10.21,10,0],[-389.73,-.28,9.6,0],[-391.53,9.77,11.8,1],[-382.92,-.77,11.4,1],[-374.62,-.1,14.7,1],[-369.17,-.27,16.8,1],[-361.92,-.74,12,0],[-355.55,-.78,17.3,1],[-346.88,.22,16.6,1],[-340.66,-.54,12,1],[-334.23,-.75,9.5,0],[-327.8,-.77,15,1],[-320.09,-.13,12.3,0],[-314.39,-.38,12.3,1],[-305.93,-.27,13.4,0],[-298.36,-.16,8.9,0],[-293.49,-.58,12.1,1],[-285.65,.03,10.3,0],[-279.38,-.07,12.3,0],[-269.59,.37,10.9,1],[-272.59,10.25,11.5,0],[-265.56,-.49,10.8,0],[-256.19,-.62,14.5,0],[-250.64,-.44,18.4,1],[-243.16,-.65,12.2,1],[-243,9.84,13.5,0],[-236.72,-.56,13.2,0],[-229.62,.4,10,0],[-223.54,.02,12.9,0],[-214.15,-.63,8.2,0],[-208.45,.26,12.4,1],[-201.87,-.02,10.6,0],[-192.83,-.6,20.4,1],[-185.6,.42,10.9,0],[-181.12,-.35,11.1,0],[-171.96,.03,7.9,0],[-165.58,.66,14.1,0],[-159.02,-.21,12.5,1],[-153.45,.08,12,0],[-146.11,.67,11.4,0],[-137.34,.01,8.9,0],[-131.75,-.2,12.7,0],[-123.95,.77,9.1,0],[-116.43,.39,11.7,0],[-109.26,.46,11.2,0],[-110.44,10.55,12.6,0],[-102.96,.17,10.8,1],[-104.3,10.56,9.9,0],[-95.28,.45,9.9,0],[-97.28,11.02,10,0],[-89.8,.95,7.7,0],[-87.71,10.43,7.9,0],[-80.9,.47,14.5,1],[-82.59,10.21,14,1],[-76.17,.28,13.5,1],[-68.16,.45,12.4,1],[-67.9,10.51,11.8,0],[-60.14,-.11,10.6,0],[-55.12,.68,10.2,0],[-47.2,.22,13.2,0],[-39.18,1.05,15.2,0],[-32.13,.39,11.1,0],[-25.25,.53,11.7,0],[-19.27,.5,14.7,1],[-11.77,.34,17.8,1],[-4.3,1.18,10.8,0],[.62,.81,12.6,1],[7.63,.46,13,0],[15.49,.86,12.5,1],[22.54,.91,14.3,1],[30.33,.37,15.8,1],[37.6,.97,9.8,1],[38.08,10.99,11.7,0],[44.85,.75,11.6,1],[42.54,10.97,13,0],[52.69,.19,10.6,0],[54.61,10.95,12.5,0],[61.46,.4,11.3,0],[59.51,11.65,11.1,0],[67.6,.75,15.4,0],[68.84,11.03,11.6,0],[75.12,.67,15.9,1],[74.63,11.02,10,0],[82.94,.61,11.8,1],[81.48,10.44,12.2,1],[87.68,.08,11.9,0],[88.34,10.71,12.2,1],[96.08,.36,13.9,0],[96.58,10.04,12.4,1],[103.54,-.13,13.2,1],[102.86,11.01,8.6,0],[110.25,.15,12,1],[110.48,9.94,9.6,0],[117.35,.25,16.2,1],[115.57,9.75,20.1,1],[123.37,-.39,11.9,0],[124.79,10.55,9.5,1],[132.17,-.59,16.8,1],[131.36,10.6,19,1],[137.81,-.49,17.4,1],[138.06,9.75,7.8,0],[277.51,-2.92,12.2,1],[277.53,7.52,12.6,0],[287.72,8.39,13,0],[295.54,9.17,10.4,0],[301.39,-1.54,11.5,1],[310.61,-.91,20.3,1],[317.11,.78,12.1,0],[323.96,1.31,10.5,0],[330.19,1.38,8.9,0],[337,1.82,8.5,0],[345.99,2.1,11.6,0],[352.35,3.9,8.5,0],[359.93,3.32,8.9,1],[364.55,4.66,9.9,0],[365.92,14.5,11.3,0],[371.36,5.42,11.4,0],[370.47,16.03,15.5,1],[-424.5,759.91,12.3,0],[-422.71,769.18,9.5,0],[-416.77,760.19,13.1,1],[-416.28,769.57,17.2,1],[-408.91,760.66,12.7,0],[-410.92,769.51,11.5,0],[-402,760.63,17.9,1],[-402.16,769.81,14.3,1],[-396.19,760.38,11.5,1],[-395.66,770.88,17.8,1],[-387.53,760.95,15.4,1],[-388.42,770.9,13.8,1],[-381.51,771.61,14.6,0],[-375.88,771.7,12.4,0],[-366.81,772.15,16.7,1],[-361.27,762.46,10.3,0],[-359.69,771.77,14,1],[-352.64,762.43,19.3,1],[-353.84,772.54,10.6,1],[-345.98,763.1,11.5,0],[-347.53,772.29,12,0],[-340.34,762.84,13.4,0],[-338.94,772.5,9.6,1],[-331.42,763.99,9.4,0],[-331.87,773.29,10.4,0],[-326.71,763.3,10.8,0],[-325.63,773.95,13.2,0],[-319.46,763.82,10.5,0],[-319,773.96,7.6,0],[-312.72,764.11,13.6,1],[-312.7,773.9,9.9,0],[-306.2,764.33,8.8,0],[-305.77,774.54,13.7,0],[-296.73,765.13,14.5,0],[-299.71,775.15,10.5,0],[-290.9,765.53,15.8,0],[-290.66,775.67,15.1,1],[-284.93,764.91,16.8,1],[-285.18,774.81,11.7,1],[-277.68,765.3,9.8,0],[-277.77,775.74,12.5,0],[-270.93,775.56,10.5,0],[-264.22,776.66,14.5,1],[-257.53,776.6,13.4,0],[-248.16,776.73,14.2,0],[-242.38,777.03,8.2,0],[-233.99,777.83,10.4,0],[-229.65,777.86,12.1,0],[-220,768.26,9.8,0],[-222.05,778.65,12.4,0],[-214.44,768.76,13.8,0],[-214.37,778.75,8.2,0],[-206.37,768.76,15,1],[-206.6,778.8,12.1,1],[-201.31,768.88,13.4,0],[-201.77,778.86,10.7,0],[-191.83,769.35,9.9,1],[-192.25,779.68,12,1],[-184.44,769.67,12.2,1],[-187.31,779.47,18.1,1],[-178.06,770.42,15.5,1],[-177.96,780.13,13.3,0],[-172.55,770.52,9.8,0],[-171.52,779.8,12.9,1],[-164.29,771.47,11.5,1],[-164.96,780.6,12.3,1],[-157.89,770.97,10.5,0],[-157.73,780.9,17.2,1],[-151.56,771.91,11.8,0],[-150.23,781.49,10.3,0],[-143.26,772.18,13,0],[-143.4,781.67,13.1,0],[-137.39,772.65,17.7,1],[-138.16,781.99,14.1,1],[-130.06,782.77,7.4,0],[-123.45,783.08,13.7,0],[-116.46,783.5,20.2,1],[-109.49,783.82,15.3,1],[-103.01,783.2,17.3,1],[-94.99,783.77,11.8,1],[-87.81,784.32,19.7,1],[-81.82,784.78,10,0],[-74.92,784.84,13.2,1],[-68.75,784.76,8.9,1],[-61.95,785.09,14.2,1],[-54.43,786.28,10.7,1],[-47.93,786.52,9.8,0],[-39.79,785.96,12.5,1],[-32.67,786.48,15,0],[-26.1,777.24,12.9,1],[-26.98,786.94,10.9,1],[-17.45,777.74,9.5,0],[-19.43,787.07,13.1,1],[-10.67,777.15,12.5,1],[-11.67,788.06,10.9,0],[-3.12,777.49,12.1,1],[-3.04,787.73,15.3,1],[3.7,788.11,12.8,0],[11.42,788.28,10.4,1],[18.32,788.1,15.3,1],[25.8,789.18,11.9,0],[32.19,788.59,15.3,0],[38.98,789.45,12,1],[46.51,789.58,14.9,1],[52.83,789.53,9.7,0],[61.17,789.97,11.5,0],[66.82,789.7,9.9,0],[75.33,789.75,15.8,1],[82.26,790.5,16.5,1],[88.56,790.24,21.4,1],[94.7,791.42,9.6,1],[104.2,790.99,11.5,0],[108.23,791.19,8.7,0],[116.39,791.09,12.6,0],[124.17,791.23,10.1,0],[129.58,791.63,10.2,0],[139.12,791.88,10.2,0],[145.42,792.74,11.6,0],[152.94,792.89,13.4,1],[159.14,782.52,15,0],[158.26,792.74,12.7,0],[164.74,782.75,11.1,1],[165.63,793.71,11.3,1],[173.78,792.96,9.8,0],[180.38,794.19,12.8,0],[187.57,793.49,7.7,0],[193.18,794.25,8,0],[200.15,794.78,12.1,1],[208.23,793.95,13.7,0],[214.08,794.11,14.9,0],[221.37,794.48,14.8,1],[227.7,794.44,8.4,0],[235.35,795.24,14.3,0],[242,795.99,9.5,0],[249.5,795.84,13.1,0],[257.64,796.42,13.3,1],[-388.76,-64.34,13.2,1],[-381.55,-63.19,13.5,0],[-374.62,-64.11,11.2,0],[-366.07,-63.7,9.4,0],[-359.34,-64.23,11.4,1],[-352.6,-63.25,10.6,0],[-344.4,-63.75,9.3,0],[-337.87,-63.86,12.7,0],[-332.03,-63.3,10.9,0],[-326.1,-63.37,10.9,0],[-317.92,-62.99,20.1,1],[-309.42,-63.98,19.6,1],[-303.02,-63.34,15.8,1],[-297.15,-63.14,15.7,1],[-289.41,-63.11,9.5,0],[-281.62,-62.95,13.1,0],[-275.37,-62.77,11.1,1],[-268.43,-62.86,20.2,1],[-260.91,-62.81,14.4,1],[-254.91,-63.39,9.8,0],[-248.93,-63.67,13.4,1],[-239.94,-63.37,17.2,1],[-234.61,-63.68,10.5,1],[-225.65,-63.47,12.9,1],[-218.48,-63.11,11.1,0],[-213.08,-63.27,8.8,0],[-205.22,-63.71,11.7,1],[-198.07,-63.2,14.4,1],[-192,-63.23,11.1,1],[-185.21,-73.41,11.6,1],[-185.8,-63.02,12.6,0],[-177.87,-73.34,10.9,0],[-177.87,-62.99,13.7,1],[-170.81,-73.41,11.2,0],[-171.43,-63.13,11.2,0],[-164.32,-73.85,9.8,1],[-162.34,-62.81,17,1],[-155.14,-72.85,14.3,1],[-156.6,-62.72,9.6,0],[-149.18,-73.07,10.8,0],[-148.17,-62.96,18.5,1],[-143.14,-73.16,12.5,1],[-142.03,-63.38,13.1,0],[-134.48,-73.29,13.4,0],[-134.57,-62.54,11.3,0],[-128.89,-72.52,10.3,0],[-128.34,-63.2,11.4,0],[-122.08,-72.97,11.7,1],[-121.07,-63.46,13.7,0],[-115.33,-73.55,13.6,1],[-114.99,-63.4,10.8,1],[-107.09,-72.94,13.6,0],[-108.89,-62.43,10,0],[-101.74,-72.9,10.9,0],[-100.36,-62.39,10.4,0],[-93.79,-72.67,9.3,0],[-94.01,-62.64,15.8,1],[-86.72,-72.88,13.5,0],[-87.2,-63.08,14.6,0],[-80.76,-73.32,17.9,1],[-79.71,-63.4,13,1],[-73.12,-73.01,10.1,0],[-73.84,-63.27,10.5,0],[-67,-62.82,11.6,0],[-57.55,-73.26,9.2,0],[-59.24,-62.42,11.4,0],[-51.3,-73.46,8.7,0],[-51.12,-62.58,19.4,1],[-44.07,-72.8,10.8,1],[-45.17,-62.23,17.8,1],[-254.23,-83.15,7,0],[-254.17,-91.41,10.3,0],[-254.37,-97.32,12.9,1],[-253.83,-103.42,12.5,1],[-245.41,-105.53,7.9,0],[-254.49,-112.36,15.8,1],[-254.36,-119.79,8.8,0],[-254.03,-124.43,9.3,0],[-253.39,-133.22,17.2,1],[-244.47,-132.64,9.8,0],[-253.7,-139.89,9.1,0],[-254.32,-146.41,9.5,1],[-253.12,-153.39,9.9,1],[-253.68,-161.6,21.1,1],[-253.59,-167.37,8.2,0],[-253.22,-173.74,11.6,1],[-244.32,-176,13.7,1],[-254.02,-182.82,16.7,1],[-244.41,-181.47,12.6,0],[-253.13,-187.8,19,1],[-244.8,-189.62,16.7,1],[-253.26,-196.03,7,0],[-253.83,-208.36,12.1,1],[-243.88,-208.35,15.4,1],[-317.27,-130.18,12.2,0],[-312.53,-131.18,10.2,1],[-305.66,-130.37,10.5,0],[-297,-130.13,13.8,0],[-289.58,-130.53,10.9,1],[-284.12,-139.85,15.7,1],[-284.31,-131.3,9.8,0],[-276.89,-140.56,20.1,1],[-276.18,-130.15,13.5,1],[-270.83,-140.28,12.9,1],[-269.66,-131.19,9,0],[-262.14,-140.5,8.5,0],[-262.72,-131.17,11.5,0],[-257.17,-140.79,13.6,1],[-257.05,-130.54,9.4,1],[-247.87,-130.3,12,0],[-241.71,-130.18,19,1],[-233.45,-130.96,9.6,0],[-227.73,-130.35,9.9,0],[-222.19,-140.71,11.6,0],[-219.35,-130.61,9.8,1],[-213.37,-139.93,11.5,1],[-206.31,-140.37,9.1,0],[-201.05,-140,10.1,1],[-193,-139.62,11.5,0],[-193.35,-131.1,12,0],[-184.25,-139.77,8.3,0],[-178.51,-139.75,13.3,1],[-178.38,-130.96,10.3,0],[-171.79,-140.54,12.1,1],[-171.52,-131.07,8.1,0],[-166.07,-139.75,10.7,0],[-163.66,-130.71,10,0],[-330.93,-126.05,13.7,0],[-321.93,-124.47,10.9,0],[-330.16,-131.23,9.8,0],[-321.05,-133.76,12.2,0],[-329.84,-141.02,13.3,0],[-329.95,-145.75,8.5,0],[-330.68,-153.89,17.2,1],[-331,-160.78,8,0],[-330.58,-166.36,15.8,1],[-329.7,-175.78,9.3,1],[-321.03,-173.34,12.3,0],[-329.9,-181.89,9.6,0],[-320.63,-180.52,13.2,0],[-330.21,-189.3,11.2,1],[-330.37,-194.53,13.4,1],[-321.05,-194.35,14.5,1],[-330.28,-202.84,9.9,0],[-320.69,-204.11,12.1,0],[-384.16,-216.48,17.8,1],[-382.61,-206.23,8.9,0],[-377.85,-206.3,14.4,1],[-371.18,-216.46,12,1],[-369.11,-206.13,7.3,0],[-362.05,-216.11,12.8,1],[-362.81,-206.16,11.1,1],[-356.97,-205.36,14.5,1],[-348.93,-215.69,24,1],[-348.44,-205.58,10.4,1],[-343.09,-216.2,12.9,1],[-342.17,-205.51,12.8,1],[-334.26,-206.16,23.3,1],[-326.66,-216.32,15.9,1],[-327.89,-205.72,11.7,1],[-320.61,-216.37,11.9,0],[-321.28,-205.57,15.7,1],[-313.38,-215.38,20.6,1],[-314.57,-205.84,17,1],[-306.51,-216.21,13.9,1],[-306.56,-205.03,11.5,1],[-301.03,-215.79,11.8,0],[-299.64,-206.03,11.6,0],[-292.92,-215.63,10.6,1],[-292.53,-205.79,8.7,1],[-286.16,-215.56,12.9,0],[-286.48,-205.66,14.4,0],[-279.85,-216.23,13.8,1],[-271.92,-216.2,9.3,0],[-266.3,-216.09,10.2,0],[-257.81,-215.71,15.9,1],[-250.71,-215.26,10.9,0],[-243.7,-215.89,12.3,1],[-243.02,-205.13,16.5,1],[-237.35,-215.54,12.1,1],[-236.59,-205.53,12.1,0],[-230.82,-215.78,11,1],[-228.73,-204.71,15.6,1],[-223.96,-215.86,8.9,0],[-222.9,-205.21,11,1],[-216.58,-215.59,10.1,0],[-215.68,-204.93,11,0],[-209.39,-216.22,13,0],[-208.43,-205.55,13.6,0],[-202.34,-215.65,11.9,0],[-201.17,-204.62,12.1,1],[-193.91,-216.25,11.2,0],[-193.93,-205.64,11,1],[-187.58,-215.61,10.3,0],[-188.71,-205.41,13.2,0],[-173.96,-211.64,16.5,1],[-180.8,-203.32,11.5,0],[-160.11,-184.22,15.8,1],[-156.59,-181.26,10.8,0],[-133.71,-175.25,16,1],[-141.5,-166.69,12,1],[-127.41,-168.68,10.3,1],[-135.5,-162.38,8.6,0],[-122.99,-164.24,10.8,1],[-131.22,-157.64,13.2,1],[-117.8,-160.63,10.3,0],[-124.11,-151.24,9.5,0],[-112.42,-155.26,14.2,0],[-119.71,-146.97,16.8,0],[-115.68,-143.54,17.9,1],[-401.63,-218.25,11.6,1],[-400.03,-206.46,18.5,1],[-392.83,-217.19,16.2,1],[-394,-206.43,10,0],[-386.32,-216.83,13.9,0],[-388.38,-206.72,18.3,1],[-381.54,-206.67,12.4,1],[-374.27,-206.61,15.1,1],[-366.87,-206.35,9.9,0],[-360.29,-206.16,10.7,0],[-353.8,-206.14,13.1,1],[-346.51,-205.32,13.8,0],[-338.74,-216.3,10.2,0],[-337.79,-205.93,11.1,0],[-331.66,-215.72,10.5,1],[-331.76,-205.04,20.3,1],[27.4,764.43,8.4,0],[46.9,763.15,13,0],[27.89,763.19,5.6,0],[91.13,766.18,5.4,0],[94.19,763.24,11.4,1],[78.75,764.54,8,0],[-287.17,759.81,11.8,1],[33.26,762.36,8.1,0],[31.38,761.3,6.3,0],[123.57,751.63,8.8,0],[143.13,751.66,7.1,0],[136.29,735.75,8.5,0],[132.39,736.89,10.2,0],[109.19,731.86,8.9,0],[131.08,737.71,6.3,1],[107.94,737.03,10,1],[124.12,727.24,10.8,0],[105.02,745,11.9,0],[133.57,741.57,7,1],[98.93,743.79,11.5,1],[118.13,737.53,5.7,0],[112.2,738.99,8.7,1],[154.11,741.58,8.7,0],[87.03,746.27,12.7,1],[-173.46,736.89,8.2,0],[-203.25,741.17,11.7,1],[-176.81,737.43,7.8,0],[-122.74,728.94,8,1],[152.19,737.35,10.2,1],[-400.72,727.38,18.2,1],[-213.32,738.63,6.8,1],[-233.87,738.87,10.8,1],[-276.82,738.5,12.5,1],[-368.76,733.39,7.3,0],[-297.29,733.38,7.4,0],[-324.35,734.66,16,1],[-366.51,732.95,7,0],[-246.11,735.55,11.2,1],[2.61,730.32,7.6,0],[245.68,731.36,9.9,1],[177.42,730.7,13.9,1],[241.11,732.58,17.2,1],[240.45,733.53,16.5,1],[223.38,735.04,15.4,1],[241.37,736.42,10.2,1],[173.91,731.41,6.3,1],[255.2,733.64,13.6,1],[250.6,733.5,9.2,0],[-379.24,730.57,5.5,0],[81.69,726.2,10.2,0],[88.44,712.02,18,1],[80.07,721.04,8.8,1],[80.27,716.95,7,1],[7.83,719.09,11.4,1],[19.08,712.22,11.3,1],[42.49,724.79,8.6,0],[22.42,714.13,7.8,1],[56.26,711.37,8,1],[53.43,714.27,7.1,0],[67.21,714.31,9.4,0],[17.52,722.6,18.2,1],[63.18,717.08,5.8,0],[46.55,725.41,9.4,1],[59.96,716.58,7,0],[31.06,722.57,12.5,0],[-398.7,710.36,4.9,0],[8.83,717.76,7.5,1],[-260.01,717.15,17.7,1],[-313.73,714.31,13.2,1],[-297.14,713.46,11.6,0],[-61.6,713.05,10.8,1],[-63.69,715.36,9,0],[-37.93,715.61,5.3,0],[-42.94,716.7,10.6,0],[-359.74,697.72,13.9,0],[-359.35,701.5,8.5,1],[-355.11,703.3,16.1,1],[-371.68,705,14.4,1],[-347.08,696.36,14.7,1],[-354.76,696.4,11.4,1],[-359.4,701.88,4.9,0],[-352.16,697.14,8.2,0],[-373.24,696.7,10,0],[-364.66,700.85,11.3,0],[-358.11,695.3,11.5,1],[-101.21,712.65,7.1,0],[-83.4,711.26,11.6,0],[24.94,707.85,8.3,1],[-75.71,700.98,9.9,0],[16.31,700.98,12.2,1],[-69.14,694.17,10.3,0],[-58.62,692.88,7.7,0],[154.85,693.13,10.4,1],[-368.49,692.14,19.8,1],[-77.34,691.42,16.1,1],[-45.28,688.09,13.3,0],[-35.54,691.07,11.9,1],[55.76,691.51,10.3,0],[69.11,689.76,9.2,0],[83.37,691.2,8.2,1],[65.19,688.66,11.1,1],[102.25,690.74,15.6,1],[-89.66,686.24,10.6,0],[-90.15,686.57,8.4,1],[136.43,690.97,7.6,0],[-368.78,666.23,7.8,1],[-371.97,667.14,7,1],[-375.85,670.2,10.8,0],[-375.19,660.68,8.7,1],[-369.13,661.65,9.6,1],[-373.74,654.13,10.7,1],[-366.2,637.96,15.3,1],[-366.65,672.36,11.9,1],[-371.49,673.28,10.8,0],[-378.37,655.97,8.2,0],[74.17,686.69,4.8,0],[26.78,686.13,6,0],[26.53,685.89,12.9,0],[-13.51,683.53,10.1,1],[-6.35,679.23,13.1,1],[-12.46,681.19,11.1,0],[-362.67,665.69,14.6,1],[-364.73,666.05,9.7,1],[-86.46,679.36,6.1,0],[-301.18,672.6,11.4,0],[-335.89,673.32,14.9,1],[-347.4,675.01,4.9,0],[-340.59,672.02,13.5,1],[-350.79,673.53,10.1,0],[-322.5,675.09,5.7,0],[-306.29,671.13,10.8,0],[-275.44,654.44,6.2,0],[-239.84,668.75,10.5,0],[-275.66,662.3,9.1,1],[-268.17,650.41,6.4,0],[-241.71,659.45,10.2,1],[-241.01,661.96,10.5,0],[-236.98,667.25,12.2,1],[-265.02,668.65,8.6,1],[-276.95,649.21,7,0],[-253.1,653.82,8.9,1],[-241.78,659.65,9.9,0],[-72.32,661.48,7.4,1],[-58.38,671.16,8.8,1],[-7.3,677.41,8.9,0],[-78.46,668.55,7.8,0],[-69.79,667.01,11.4,1],[-18.66,674.35,11.4,1],[-360.25,658.02,11.6,1],[-353.62,663.55,10.7,0],[-354.32,668.23,9.6,1],[-359.54,661.49,9.4,0],[-313.05,658.43,12.6,1],[-316.68,663.64,9.1,0],[-318.93,654.25,7.9,0],[-317.76,657.72,8,1],[-293.52,667.87,13.9,0],[-316.41,658.45,16,1],[-311.22,655.42,11.2,1],[-292.33,662,8.4,1],[-291.53,662.13,10.3,0],[-7.8,657.97,5.9,1],[-13.17,665.47,7.4,0],[-14.97,666.81,11.5,1],[-15.84,667.76,11.8,1],[-219.51,662,7.5,0],[-217.59,657.72,5.2,0],[-211.57,653.7,12,1],[-220.64,651.34,10.6,0],[-206.89,646.85,9.2,0],[254.13,660.47,7.2,1],[249.57,658.8,10.2,1],[236.39,660.35,7.9,0],[247.43,659.71,13.2,1],[-326.62,656.99,8.6,1],[-334.77,655.77,8.3,0],[-38.62,659.48,10.2,0],[-40.11,655.33,6.6,0],[-39.95,655.96,11.3,1],[97.47,655.09,10.7,1],[94.44,656.66,7.7,0],[203.98,660.97,10.1,0],[191.73,661.75,15.8,1],[205.82,658.8,7.8,0],[-421.85,654.72,5.8,1],[-86.37,651.77,7.5,0],[-105.51,657.61,5.7,0],[55.61,651.38,9.9,0],[53.12,653.62,10.1,1],[58.07,648.95,12.8,1],[52.26,653.72,13.8,1],[45.72,652.9,9,0],[60.2,648.94,6.1,0],[67.34,653.82,8.1,1],[15.07,656.27,8.4,1],[16.12,651.8,11.2,1],[-401.23,651.47,12,0],[-296.29,650.85,13.7,1],[-355.9,648.69,10.8,0],[-36.73,649.2,9.4,0],[-23.75,648.33,9,0],[-23.67,649.91,5.9,0],[-38.68,648.81,10.7,1],[89,650.78,12,0],[-248.18,646.67,11.3,0],[-265.05,644.63,17.4,1],[-59.16,642.12,5.8,0],[-88.55,643.72,9.1,1],[-79.22,643.2,8.6,1],[-83.43,641.84,11.4,0],[23.15,647.89,13,1],[-99.3,640.15,9.3,0],[-4.67,641.99,20.4,1],[-67.66,640.43,9,0],[-73.6,636.73,14.4,1],[-18.41,638.94,9.1,1],[-59.53,627.4,8.7,0],[-64.7,620.22,11.7,0],[-65.66,629.25,9.9,0],[-14.95,622.85,13.2,1],[-11.6,625.44,8.7,0],[-394.61,625.4,8.3,0],[-48.11,624.06,8.8,0],[-32.21,626.67,11,1],[-75.24,619.89,6.6,0],[-92.42,622.95,13.7,1],[-77.36,621.04,8.3,1],[34.53,620.74,9.1,1],[69.1,619.76,5,0],[79.61,619.75,9.7,0],[62.65,613.06,8.7,1],[10.54,585.48,9.1,0],[10.68,598.62,9.4,1],[60.82,580.58,10.3,1],[59.38,583.52,7,0],[-372.58,573.72,9.2,0],[-367.14,577.54,13,1],[-368.84,530.87,9.7,0],[-366.42,548.72,10.7,1],[-376.26,575.73,15.9,1],[-366.42,551.88,9.6,0],[-372.42,561.81,9.3,0],[-370.47,578.05,8.8,1],[-369.89,546.14,9.3,1],[30.49,583.04,15,1],[17.85,581.05,9.6,0],[46.74,580.18,5.7,0],[-418.14,578.61,9.5,0],[133.54,563.87,8.9,0],[240.4,575.63,9.2,1],[241.99,548.47,9.1,0],[252.37,560.96,12.4,1],[247.08,555.57,9.6,0],[248.93,569.92,9.3,0],[247.11,553.55,6.5,0],[249.61,533.61,12.4,1],[-396.66,575.71,15.7,1],[233.66,579.15,10.8,1],[245.2,564.46,9.3,0],[243.04,569.91,8.5,0],[-253.27,566.08,10.5,1],[70.28,575.67,13.9,1],[38.15,568.36,10.6,1],[31.45,566.54,6.9,0],[52.33,565.9,5.9,1],[43.73,571.56,12.3,1],[52.67,563.62,9.8,1],[28.43,569.14,5.6,0],[15.4,561.76,11.7,1],[26.67,562.12,8.3,1],[51.81,566.11,8.3,1],[67.93,568.37,9.7,0],[237.58,550.48,9.7,0],[227.62,572.1,6.6,0],[231.2,559.42,9.3,0],[237.09,550.93,12.2,1],[237.39,550.21,10.9,0],[237.13,548.28,10.4,1],[-117.67,555.28,7.8,1],[-113.1,556.53,11.8,1],[-114.09,526.55,7.8,0],[-118.16,551.93,10.3,1],[-115.22,543.06,13.9,1],[58.4,564.31,5.7,0],[63.67,562.29,9.3,0],[61.82,559.9,9.7,0],[47.41,558,12,0],[42.95,560.17,10.1,1],[18.32,545.02,9.8,0],[17.73,536.95,16.1,1],[-287.71,541.15,6.5,1],[23.22,540.11,10.6,1],[232.14,543.86,8,1],[232.86,540.84,8.8,0],[-358.52,523.1,11.4,1],[-356.92,520.2,17.2,1],[-353.03,510.16,17.8,1],[-356,525.51,8,0],[-360.49,519.1,13.3,0],[-358.95,515.69,11.1,1],[-358.26,535.05,12.7,1],[-301.95,539.48,7.8,1],[-350.47,523.79,12.7,1],[-291.82,533.91,7.7,0],[-236.11,517.74,7.2,0],[-195.78,536.54,11.4,1],[-121.12,524.59,7.5,0],[-120.39,521.35,17.1,1],[-127.51,520.6,12.6,0],[-296.17,514.61,9.9,0],[-277.62,514.36,13.7,1],[-277.63,532.35,5.5,0],[-277.69,517.95,9.6,1],[-287.59,516.75,9.9,1],[-294.54,517.42,5,0],[-241.14,517.16,8.4,1],[-174.26,517.65,7.5,0],[-169.61,529.64,8.7,0],[-182.58,517.41,5.8,0],[-135.46,532.84,7.9,1],[-147.89,532.78,6.1,0],[-153.38,527.37,6.5,0],[-143.41,526.55,11.3,1],[-130.59,529.46,5.6,0],[1.72,529.79,8.9,1],[-16.35,524.87,15.7,1],[-23.88,526.36,11,0],[-11.26,526.3,5.8,0],[-17.37,530.71,6.7,0],[-299.84,516.76,5.7,0],[-373.56,507.09,5.4,0],[-365.43,510.62,7.8,1],[-136.27,520.01,8,1],[-191.08,515.76,7,0],[24.85,483.17,16.4,1],[20.98,483.46,13.8,1],[23.04,485.36,9.1,0],[30.58,498.02,8.9,0],[45.64,469.83,8.4,0],[20.53,477.19,6.5,1],[255.96,457.09,8.8,1],[250.78,467.65,6.7,0],[258.06,457.23,9.7,1],[249.14,457.54,6.4,0],[264.13,466.85,7.2,0],[257.31,471.14,10.1,0],[24.94,468.68,7.8,0],[238.23,459.55,7.4,0],[246.02,457.16,6.9,0],[-387.43,446.21,10.8,1],[-361.22,445.27,18.3,1],[-356.98,447.63,5.4,0],[27.12,404.4,7.4,0],[25.96,422.62,14.4,1],[6.74,425.1,6,0],[7.19,430.24,8.4,0],[49.5,415.39,10.4,0],[50.19,397.72,9.8,1],[314.5,429.24,17.6,1],[251.44,426.1,8.9,1],[269.58,424.13,14.8,1],[294.13,426.61,8,0],[252.62,423.71,10.6,1],[307.35,421.65,9.1,1],[302.97,422.79,7.7,0],[290.46,420.46,17.4,1],[238.49,418,13.2,1],[240.94,420.37,9.2,0],[286.75,418.42,10.5,0],[.14,413.3,9.8,0],[10.65,405.85,5.3,0],[201.31,410.46,10.8,0],[195.79,411.73,12.5,1],[208.58,413.63,12.9,1],[200.63,411.21,7.6,0],[192.51,410.39,13.5,1],[201.81,416.04,17.1,1],[202.88,410.13,7.3,0],[212.23,408.42,7.9,0],[28.49,406.5,8.3,1],[136.97,413.89,11.2,1],[162.1,410.87,12.3,0],[173.36,411.83,9.2,0],[159.2,408.88,6,0],[164.69,411,10.6,1],[182.1,408.63,9.2,0],[157.74,409.09,11.7,1],[177.18,416.46,5.8,1],[269.71,414.12,6.1,0],[300.46,414.18,8.3,1],[274.06,417.21,5.9,0],[110.24,412.17,11.7,1],[116.96,406.48,10.5,0],[87.05,412.82,7.4,1],[133.8,412.06,7.6,0],[100.47,401.32,9.2,1],[134.81,406.62,11.5,0],[90.68,403.16,10.5,1],[89.52,404.24,13.4,1],[111.55,406.71,9.4,1],[116.04,402.75,6.7,0],[258.95,410.81,14.5,1],[-356.2,403.43,9,0],[-365.3,397.56,5.5,0],[-363.32,407.73,10.9,0],[-112.2,402.97,6.7,0],[44.24,405.25,5.9,0],[33.65,401.45,8.9,0],[33.34,399.24,9.7,1],[32.15,404.68,6.2,1],[76.9,399.92,13.5,1],[58.54,400.44,11.1,0],[70.34,405.11,6.5,1],[63.22,396.76,5.5,0],[50.69,403.19,5.9,0],[82.05,396.4,10.3,1],[52.36,399.13,7.6,0],[70.66,404.61,8.8,1],[208.67,406.61,10.4,1],[-110.9,369.39,8.7,0],[-108.59,383.95,15.2,1],[-111.08,369.92,9.7,1],[-109.31,355.72,10.2,1],[-110.75,367.8,8.1,0],[320.49,397.87,11.3,0],[258.29,396.26,10,0],[-374.91,389.41,11.4,1],[-367.93,387.94,10,0],[-364.95,389.44,10.9,1],[-351,386.46,8,1],[-103.73,351.96,12.4,0],[-105.88,330.82,9.5,0],[-104.84,337.26,13.4,1],[-97.26,390.21,12.2,1],[-76.79,392.28,6.6,0],[-71.8,389.09,14.8,1],[-58.82,388.95,8,0],[-93.23,384.66,11.5,0],[122.86,385.98,12.2,1],[129.87,383.56,7.3,1],[122.92,380.16,10.2,1],[215.9,387.68,8.4,0],[-79.1,383.04,9.6,1],[101.73,378.42,14.1,1],[104.4,381.46,12.9,1],[88.04,383.31,8.5,0],[72.62,378.8,7.5,0],[90.13,383.84,5.7,0],[141.03,383.6,7.4,0],[51.42,380.26,14.8,1],[31.18,379.49,9.6,1],[66.67,378.71,13.4,1],[-71.33,371.33,10.3,1],[-83.86,374.98,12.1,1],[-83.1,367.35,8.9,0],[-78.18,375.37,12,1],[10.47,314.6,10.3,1],[10.03,255.97,7.5,0],[11.24,248.6,9.8,1],[9.75,259.3,7.9,1],[9.33,328.97,8.9,0],[6.92,324.7,12.5,1],[11.3,244.17,15.8,1],[71.88,376.83,7.2,0],[-66.69,366.48,5.9,0],[30.37,371.05,7.2,0],[-7.29,369.18,15.5,1],[13.03,354.27,7.4,1],[12.19,343.93,6.9,0],[12.5,350.9,15.7,1],[12.73,320.29,10.1,0],[31.21,368.96,9.5,1],[35.39,369.83,8.2,0],[4.66,340.95,10.5,1],[-109.41,349.06,9,1],[.48,324.82,10.4,1],[1.41,327.57,7.2,0],[.16,326.58,10.6,0],[37.12,328.81,7.9,1],[32.98,336.19,13.1,1],[32.63,339.15,7.3,0],[34.95,320.69,9.3,0],[-367.96,348.95,12.7,0],[-351.51,334.81,6.4,0],[-380.41,337.26,10.1,0],[-354.94,336.99,7.8,0],[-374.12,331.88,15,1],[-347.54,339.41,13.2,1],[-382.76,327.33,6.6,0],[-367.41,343.31,11.3,0],[-382.64,348.52,10.8,0],[-350.11,344.16,10.6,0],[-366.8,335.42,7.9,0],[-101.28,343.69,9.4,1],[136.18,327.42,9.2,1],[-4.03,333.55,12.1,1],[-5.31,333.29,8.1,0],[102.63,322.96,9.2,1],[105.63,330.18,6.5,1],[103.4,319.6,14.5,1],[-9.15,335.58,9.6,1],[-81.95,335.24,7.4,0],[-85.72,340.62,14.2,1],[-75.96,336.78,6.2,0],[-47.58,288.45,7.5,0],[-50.78,329.24,7.2,0],[-54.35,278.05,7.6,1],[-47.29,311.55,14.5,1],[-53.16,281.7,8,1],[-59.69,302.54,11,0],[-57.34,301.92,11.1,1],[-49.63,316.24,10.6,0],[-44.84,336.55,8.3,1],[-55.55,288.02,8.3,0],[-56.81,325.75,7.3,0],[18.15,316.48,9,0],[17.84,340.31,5,0],[17.86,279.78,12.2,1],[111.56,324.66,13.9,1],[117.32,321.83,12.3,1],[113.56,322.17,9.4,0],[114.94,325.11,5.1,0],[-60.6,296.77,13.3,1],[-63.52,323.81,13.2,1],[-43.43,322.38,9.4,1],[-42.06,312.73,14.2,1],[-43.49,330.88,10.3,1],[-40.59,262.06,11.2,0],[-41.58,308.51,11.3,0],[138.39,316.16,10,1],[138.73,322.43,11.9,0],[-90.19,333.24,10.6,0],[-39.13,327.34,6,0],[-89.63,316.9,10.9,0],[-74.09,316.68,8.3,0],[-99.96,310.33,11.9,0],[73.39,318.08,11.7,1],[54.34,315.9,7.5,0],[66.61,312.61,11.7,1],[-346.5,299.16,17,1],[130.77,304.99,8.8,1],[-71.16,297.38,12.4,0],[37.08,289.68,8.6,1],[-98.01,292.35,11.2,0],[-89.39,283.15,13.5,0],[-40.28,263.19,10.6,0],[145.94,276.21,9.7,0],[-357.09,290.99,6.3,0],[-356.09,288.52,7.9,0],[20.38,284.18,9.8,1],[20.49,279.51,10.7,1],[-370.53,283.93,12.6,1],[-373.15,279.47,6.7,0],[-345.56,274.81,7.8,0],[-349.39,283.33,12.7,1],[-340.34,276.78,11.1,0],[-345.12,286.18,10.3,1],[38.62,277.55,8.6,0],[-30.82,245.43,9.1,1],[-378.41,274.52,10.1,1],[-375.64,275.45,8.6,0],[-51.44,256.04,10.4,1],[-56.65,243.47,9.2,0],[-53.61,249.21,8.3,0],[-55.56,261.43,10.9,0],[-44.96,260.2,13.1,0],[-54.52,255.82,7.8,0],[-56.09,266.67,7.7,0],[254.9,271.07,6.6,1],[135.81,263.9,12.9,1],[135.01,252.9,12,0],[134.77,256.99,12.1,0],[144.1,256,11,1],[158.83,260.81,11.1,1],[162.4,263.86,11.6,0],[-90.63,266.04,8.6,1],[-64.61,253.52,6.2,0],[-63.87,251.44,9.9,1],[-78,250.13,10.8,1],[-71.43,260.28,6,0],[-91.54,261.56,5.7,0],[-63.96,256.72,14.2,1],[-95.76,261.65,10.9,1],[-73.12,255.88,18.4,1],[91.1,264.9,9.5,0],[126.14,264.73,7.6,0],[122.75,263.74,12.1,1],[111.23,254.36,5.9,0],[122.81,255.15,5.9,0],[121.89,259.08,13.9,1],[108.89,261.45,9.2,1],[51,252.11,12.1,1],[73.81,250.29,12.9,1],[65.51,251.28,12.3,0],[53.43,255.54,7.8,0],[53.77,257.17,7.5,0],[88.67,251.7,6.8,0],[90.25,253.3,12.8,1],[56.62,258.67,11.3,1],[82.96,260.58,12.8,0],[38.56,260.47,11.1,0],[89.27,250.88,10.6,1],[95.64,263.25,10.9,0],[35.29,237.23,7.6,0],[-343.69,245.72,10.7,1],[52.97,250.06,6.5,0],[40.82,245.84,6.1,0],[41.61,242.25,6.3,0],[39.16,242.26,10,1],[49.08,240.81,12,0],[85.42,248.77,10.5,0],[-21.95,246.29,13,1],[73.62,245.22,11.4,0],[-356.41,219.86,11.4,1],[-390.72,224.19,10.8,0],[-401.51,231.1,15.8,1],[-390.48,230.77,10.7,0],[-370.77,227.72,6.5,0],[-394.82,230.36,9.5,1],[-372.2,225.98,5.7,0],[-400.72,230.19,10.1,0],[-394.64,227.23,6.9,1],[-382.62,226.14,16.8,1],[-323.84,231.98,7.6,0],[-317.28,232.33,11.1,1],[-329.07,227.36,10.4,1],[-326.53,228.71,7,0],[-303.76,227.16,9.4,1],[-301.28,227.93,7.4,1],[-336.77,231.78,9.8,1],[-52.96,223.81,14.3,1],[-353.27,209.21,11.3,0],[-225.12,212.97,9.7,0],[-225.44,214.5,8.9,0],[-232.29,213.67,12.6,1],[-230.52,207.79,10.5,1],[-231.88,219.61,18.5,1],[-23.46,230.16,5.9,0],[18.5,229.49,12.7,1],[-23.78,228.67,12.4,0],[149.54,223.82,7.3,0],[-338.05,201.24,9.4,1],[-338.97,220.91,7.1,0],[-336.29,213.85,6.1,0],[-302.36,225.19,7.9,0],[-276.56,223.3,6.6,0],[-243.73,200.26,11.7,0],[-241.69,212.35,12.3,1],[-244.22,201.62,6.6,1],[-236.13,200.03,7,1],[-235.76,211.72,12.1,1],[-237.9,211.91,4.8,0],[-89.9,212.72,13.1,1],[-90.34,176.07,9,0],[-91.31,220.7,12.9,0],[-90.28,215.4,9.7,0],[-90.19,188.79,13.5,1],[-68.46,224.92,13.8,1],[-24.02,225.36,7.4,0],[7.64,226.58,12.1,0],[26.55,215.58,6.5,0],[27.18,217.93,11.5,1],[27.05,205.72,5.7,0],[26.81,209.46,8.7,1],[41.37,215.68,15.1,1],[53.61,213.06,7.4,1],[44.28,226.01,6.2,1],[41.43,223.14,4.7,0],[-88.68,221.5,7,0],[-89.11,182.19,10.8,0],[-87.26,212.69,7,1],[-87.43,135.1,15.5,1],[-88.72,168.55,11.3,1],[4.62,220.71,10.3,0],[25.82,174.21,9.2,0],[22.98,199.72,8.7,0],[25.52,178.54,7.3,0],[23.32,179.43,5.8,0],[-83.7,211.87,12.3,0],[293.45,183.93,7.7,1],[277.71,220.69,8.3,0],[292.72,191.78,12.8,1],[311.07,216.39,8.1,0],[279.77,188.48,11.4,0],[276.68,211.16,12.1,1],[283.42,210.88,8.6,0],[20.15,182.42,9.8,0],[20.06,178.61,12.3,1],[21.66,195.96,12.7,1],[31.45,157.66,9.7,0],[31.75,187.9,13.2,1],[29.83,169.19,8.3,1],[30.46,208.73,6.8,1],[111.46,211.59,10.8,1],[269.49,215.27,7.9,0],[-299.01,196.69,7.3,1],[-275.2,197.92,10.2,1],[-312.32,196.46,6.7,0],[-309.56,203.37,12.2,1],[-309.55,194.11,9,1],[-268.1,198.07,11.8,0],[-269.73,200.1,9.2,1],[-278.62,203.26,8.2,0],[93.13,194.96,7.5,1],[92.92,182.2,8.4,1],[90.82,185.66,7.9,1],[91.38,179.9,9.8,0],[130.88,187.62,8.2,0],[119.67,198.24,9.6,1],[115.72,198.03,5.8,0],[122.57,194.71,12,0],[114.01,183.41,6.2,1],[115.9,202.41,10.4,0],[109.37,198.49,11.8,1],[114.62,194.61,9.8,0],[-107.56,197.6,6.7,0],[39.25,190.14,9.1,1],[45.88,200.58,5,0],[105.75,199.81,7.6,1],[-42.98,194.29,7.6,1],[-308.07,190.27,13.6,1],[-281.95,188.18,14.4,1],[-239.63,189.45,8.2,0],[-300.5,184.59,12,0],[-25.67,182.27,9.7,1],[-48.05,183.37,9.4,0],[49.32,182.02,10.2,1],[-296.72,179.18,9.9,1],[-299.01,179.18,13,0],[-283.6,181.11,6.3,0],[-274.39,172.26,11.4,1],[-102.16,144.94,6.6,0],[-102.44,139.04,9,0],[88.33,161.15,5.8,0],[86.46,157.11,7.6,1],[88.4,155.2,10.5,0],[88.89,142.7,9.2,1],[96.54,171.13,9.2,0],[141.01,170.76,8.7,1],[140.11,148.65,11.8,1],[134.49,168.66,11.5,1],[136.66,168.27,6.9,0],[138.52,162.04,8.1,1],[140.1,173.12,9.4,1],[293.28,173.48,11.3,0],[-334.25,156.65,11.1,1],[-333.06,132.01,9.4,1],[-230.42,159.4,5.7,0],[-239.66,169.81,5.9,0],[-241.33,170.43,5.6,1],[-235.22,140.84,6.3,0],[-234.88,154.37,13.9,1],[-237.48,167.2,8.6,1],[-241.28,158.08,17,1],[-241.14,144.81,12.9,1],[-233.01,134.38,9.2,0],[-244.57,138.79,8,1],[119.41,140.32,10.2,0],[117.29,157.2,10.6,0],[120.66,173.12,13.2,1],[118.41,165.71,7.3,0],[113.27,145.56,9,0],[116.64,167.09,9.1,0],[119.3,168.49,7.8,0],[-337.69,143.88,13.4,0],[-337.49,145.77,11.3,0],[-227.48,144.98,15.4,1],[34.39,154.55,9.8,0],[35.64,149.37,10.2,1],[45.29,145.29,10,0],[109.04,155.92,7.7,1],[-225.01,137.05,14.6,1],[-226.84,140.83,11.6,1],[131.24,162.31,14.3,1],[48.7,155.98,6.8,0],[94.85,158.21,5.2,0],[129.13,143.24,11.3,0],[126.35,162.43,14.5,1],[-37.49,161.41,11.6,0],[51.31,145.03,10.2,1],[-81.95,138.18,7.3,0],[-79.63,137.21,4.7,0],[-83.74,131.72,7.6,1],[19.96,145.27,14.5,1],[19.39,130.51,8,0],[-121.57,136.04,8.5,1],[-113.82,129.9,7,0],[-119.37,135.58,11.7,1],[73.44,134.1,9.8,0],[61.93,134.71,9.9,0],[141.58,133.9,7.8,0],[105.73,134.35,8.1,0],[-304.47,130.1,9.2,1],[-263.25,131.29,15.3,1],[-43.56,129.18,12,1],[49.2,130.46,10.8,1],[87.01,132.17,7,0],[107.88,132.51,5.1,0],[-351.22,106.98,6.6,1],[-347.94,83.99,13.6,0],[-346.38,93.61,9,1],[-342.01,114.87,5.8,0],[-345.57,93.37,9.1,0],[-343.46,115.49,12.1,1],[-344.71,114.05,8.7,0],[-332.21,102.24,8.1,1],[-333.82,117.17,11,1],[-327.69,109.82,7.4,1],[-333.66,113.66,13.4,0],[51.14,100.92,5.9,0],[51.71,114.7,11.4,0],[52.27,107.27,10.2,1],[-103.28,101.49,5.3,0],[-114.29,84.52,12.9,0],[-109.96,97.39,9.3,1],[-104.35,94.46,7.8,0],[-103.63,87.84,8.2,1],[-105.02,95,8.9,0],[-102.48,95.58,6.1,0],[82.63,103.29,13.1,1],[80.91,108.5,8.6,0],[94.37,102.9,8.3,1],[125.77,106.56,11.5,1],[68.36,99.32,12,1],[-338.03,95.34,7,0],[-145.8,83.02,5.3,0],[-139.7,83.57,5.8,0],[380.14,59.87,10.1,0],[378.52,93.57,11.7,1],[378.27,85.96,7.9,0],[-327.15,85.82,8.2,0],[-176.59,91.65,12.7,1],[-156,90.67,8.5,0],[378.24,77.88,9,0],[385.28,9.71,13.8,1],[381.89,56.55,8.4,0],[383.25,76.19,11.2,0],[-193.73,75.72,6.7,0],[-129.66,74.97,9.1,1],[-108.34,58.31,9.5,1],[-115.48,54.98,8.3,0],[-116.7,44.37,9.5,1],[-113.72,68.57,10.1,1],[-115.03,46.4,10.7,1],[-115.78,65.39,17.5,1],[-105.41,66.51,8.8,0],[-106.99,56.57,6.1,0],[-112.9,67.81,12.8,0],[-187.1,67.19,6.9,0],[-181.19,68.61,10,0],[-175.8,68.84,10,1],[-148.28,68.36,9.9,1],[-149.89,65.25,9.6,0],[387.33,20.37,13.7,1],[81.52,10.21,5.6,0],[119.37,8.84,8.1,0],[333.81,3.43,7.8,0],[326.92,5.06,6.4,0],[-331.31,276.93,16.8,1],[-325.31,276.93,13.6,1],[-331.31,458.93,14.6,1],[-325.31,458.93,18.6,1],[-319.31,458.93,12.7,1],[-313.31,458.93,16.8,1],[-307.31,458.93,11.9,1],[-301.31,458.93,12.8,1],[-295.31,458.93,8.9,0],[-289.31,458.93,18.3,1],[-283.31,458.93,15.9,0],[-277.31,458.93,17.6,1],[-271.31,458.93,9.9,0],[-265.31,458.93,17.7,1],[-259.31,458.93,17.7,1],[-253.31,458.93,10.5,0],[-247.31,458.93,16.4,1],[-216.62,458.58,14.4,1],[-210.62,458.58,13.5,1],[-204.62,458.58,13.2,1],[-198.62,458.58,12.4,0],[-192.62,458.58,15.1,1],[-186.62,458.58,12,1],[-180.62,458.58,10.1,0],[-174.62,458.58,11.6,1],[-168.62,458.58,13.3,0],[-162.62,458.58,18.1,1],[-132.62,458.58,14.6,1],[-340.2,278,14,1],[-123.52,278,11.3,0],[-341.75,285,24.3,1],[-123.3,285,15.9,1],[-341.75,292,16.1,0],[-124.66,292,17.1,1],[-341.79,299,13.3,0],[-124.91,299,13.1,0],[-340.05,306,17,0],[-124.69,306,10.6,0],[-340.71,313,17.1,1],[-123.53,313,16.7,1],[-340.66,320,26.7,1],[-123.86,320,19.1,1],[-341.15,327,16.8,0],[-124.61,327,12.9,0],[-341.94,334,16.8,1],[-124.42,334,13.1,0],[-341.28,341,15.7,1],[-124.76,341,11.7,0],[-340.7,348,11.2,0],[-124.29,348,13.5,0],[-340.89,355,14.9,0],[-123.59,355,20.9,1],[-340.14,362,10.6,0],[-124.45,362,17.9,1],[-340.23,369,21.3,1],[-123.11,369,25.5,1],[-340.75,376,21,0],[-124.54,376,16.2,0],[-341.54,383,10.1,0],[-123.12,383,17.3,1],[-341.07,390,21.1,1],[-123.18,390,14.5,0],[-340.81,397,22.3,1],[-124.42,397,18.3,1],[-340.95,404,12.5,0],[-124.34,404,17.7,1],[-340.48,411,12,0],[-124.8,411,17,1],[-340.43,418,17.6,1],[-123.7,418,18.1,1],[-341.17,425,12.8,0],[-124.46,425,14.5,1],[-341.84,432,13,0],[-123.49,432,9.7,0],[-340.5,439,17.7,1],[-123.25,439,12.4,0],[-340.83,446,12.9,1],[-123.25,446,17.6,0],[-341.93,453,12.2,0],[-123.76,453,13,0],[-340.83,460,16.6,1],[-124.15,460,18.6,0],[225.16,365.02,8.6,0],[243.16,365.02,8.6,0],[193.64,365.02,8,0],[175.64,365.02,9.3,0],[225.16,381.23,6.9,0],[243.16,381.23,7.2,0],[193.64,381.23,7.8,0],[175.64,381.23,6.6,0],[247.4,359.42,9.2,0],[247.4,368.67,13.9,1],[247.4,377.04,10.7,0],[171.4,359.32,9,0],[171.4,368.31,13.8,1],[171.4,377.01,10.9,0],[176.4,27.8,13.4,1],[182.9,29.1,11.7,1],[182.96,29.07,11.6,1],[239.8,29,10.8,1],[235,39,15.1,1],[235.06,38.97,14.9,1],[186.7,54.3,17.3,1],[192,67,15.1,1],[192.06,66.97,15,1],[226.7,66.6,17,1],[233.7,98.6,12.6,1],[233.76,98.57,12.4,1],[183.3,93.5,13.5,1],[193,106,9.3,1],[193.06,105.97,9.2,1],[222,95,7.7,1],[179,49,7.3,0],[179,49,7.2,0],[181,73,7.9,0],[181,73,7.9,0],[170,99,8.5,0],[170,99,8.6,0],[194,105,11,0],[194,105,10.9,0],[231,110,10,0],[231,110,9.5,0],[245,102,8.2,0],[245,102,8.5,0],[244,94,8.2,0],[244,94,8.1,0],[184,111,8.7,0],[184,111,9.2,0],[234,28,7.9,0],[234,28,7.7,0],[171,30,7.6,0],[171,30,7.7,0],[166,16,9.7,0],[166,16,9.5,0],[189.7,111,7.3,0],[189.7,111,7.4,0],[224,28,8.1,0],[224,28,8.1,0],[229,29,9.8,0],[229,29,10.4,0],[187,26,11.7,0],[187,26,11.7,0],[147,334,7.6,0],[147,334,8,0],[225,356,7.6,0],[225,356,7.5,0],[139,284,7.8,0],[139,284,8,0],[120,338,8.2,0],[120,338,7.8,0],[189,272,11.5,0],[189,272,11.7,0],[228,276,11.5,0],[228,276,11.6,0],[153,80,11,0],[153,80,10.6,0],[167,88,7.9,0],[167,88,8.1,0],[165,56,9.5,0],[165,56,9.1,0],[172,112,10,0],[172,112,9.8,0],[64.33,378.04,7.5,0],[64.33,378.04,7.5,0],[64.33,401.64,11.1,0],[64.33,401.64,11.1,0],[75.66,378.1,10.5,0],[75.66,378.1,10.3,0],[75.66,405.28,9,0],[75.66,405.28,8.9,0],[98.32,381.3,8.7,0],[98.32,381.3,9.1,0],[98.32,405.5,7.5,0],[98.32,405.5,7.4,0],[109.65,380.93,9.1,0],[109.65,380.93,8.7,0],[109.65,406.87,8.6,0],[109.65,406.87,8.3,0],[132.31,383.58,9.4,0],[132.31,383.58,9.9,0],[132.31,408.14,8.9,0],[132.31,408.14,9,0],[143.64,383.01,7.9,0],[143.64,383.01,7.8,0],[143.64,407.42,9.5,0],[143.64,407.42,9.6,0],[166.3,384.3,10.6,0],[166.3,384.3,10.2,0],[166.3,408.19,8.9,0],[166.3,408.19,9.4,0],[177.63,387,10.7,0],[177.63,387,10.4,0],[177.63,409.8,6.9,0],[177.63,409.8,6.9,0],[268.27,392.05,10.5,0],[268.27,392.05,10.5,0],[268.27,416.13,10.6,0],[268.27,416.13,10.5,0],[279.6,392.42,8.6,0],[279.6,392.42,8.9,0],[279.6,417.08,6.8,0],[279.6,417.08,6.8,0],[302.26,395.12,8.8,0],[302.26,395.12,8.8,0],[302.26,416.56,7.7,0],[302.26,416.56,7.7,0],[313.59,394.81,9.4,0],[313.59,394.81,9.3,0],[313.59,417.32,9.9,0],[313.59,417.32,10.4,0],[144.9,83.11,8.5,0],[144.9,83.11,8.4,0],[116.43,82.1,7.4,0],[116.43,82.1,7.4,0],[-302.94,505.3,9.1,0],[-302.94,505.3,9.1,0],[-329.29,538.6,7.5,0],[-329.29,538.6,7.6,0],[-305.05,538.42,8.6,0],[-305.05,538.42,8.3,0],[-200.85,533.49,9.8,0],[-200.85,533.49,10,0],[-171.95,533.7,9.9,0],[-171.95,533.7,9.6,0],[-158.93,467.07,8.5,0],[-158.93,467.07,8.5,0],[-135.76,466.97,9.3,0],[-135.76,466.97,9,0],[90.42,106.12,7.9,0],[90.42,106.12,7.9,0],[115.68,106.41,8.1,0],[115.68,106.41,8.2,0],[307.06,18.09,10.7,0],[307.06,18.09,10.5,0],[335.38,20.56,8.9,0],[335.38,20.56,8.8,0],[379.65,185.08,8.5,0],[379.65,185.08,8,0],[378.93,210.95,9.2,0],[378.93,210.95,9.5,0],[-389.06,387.71,10.3,0],[-389.06,387.71,10.5,0],[-389.38,416.66,8.6,0],[-389.38,416.66,8.6,0],[374.95,120.26,10.2,0],[374.95,120.26,10.4,0],[374.95,144.92,8.3,0],[374.95,144.92,8.4,0],[-172.43,-212.9,7.8,0],[-172.43,-212.9,7.7,0],[-96.92,-103.65,9.1,0],[-96.92,-103.65,9.1,0],[-117.16,-124.09,9.7,0],[-117.16,-124.09,9.5,0],[326.85,718.89,9.3,0],[326.85,718.89,9.2,0],[327.65,752.05,7,0],[327.65,752.05,7.3,0]];var qh=[["-6_-4_0.dat",-726,-462,0,323],["-6_-3_0.dat",-726,-330,0,986],["-6_-2_0.dat",-726,-198,0,710],["-6_-1_0.dat",-726,-66,0,2666],["-6_0_0.dat",-726,66,0,2366],["-6_1_0.dat",-726,198,0,1783],["-6_2_0.dat",-726,330,0,1397],["-6_3_0.dat",-726,462,0,2975],["-6_4_0.dat",-726,594,0,2223],["-6_5_0.dat",-726,726,0,4013],["-6_6_0.dat",-726,858,0,682],["-6_7_0.dat",-726,990,0,538],["-6_8_0.dat",-726,1122,0,589],["-5_-4_0.dat",-594,-462,0,1137],["-5_-3_0.dat",-594,-330,0,5907],["-5_-2_0.dat",-594,-198,0,3386],["-5_-1_0.dat",-594,-66,0,1487],["-5_0_0.dat",-594,66,0,849],["-5_1_0.dat",-594,198,0,2976],["-5_2_0.dat",-594,330,0,2737],["-5_3_0.dat",-594,462,0,4117],["-5_4_0.dat",-594,594,0,5801],["-5_5_0.dat",-594,726,0,682],["-5_6_0.dat",-594,858,0,2111],["-5_7_0.dat",-594,990,0,2138],["-4_-4_0.dat",-462,-462,0,322],["-4_-3_0.dat",-462,-330,0,2311],["-4_-2_0.dat",-462,-198,0,2163],["-4_-1_0.dat",-462,-66,0,2152],["-4_-1_1.dat",-462,-66,1,7359],["-4_-1_2.dat",-462,-66,2,15437],["-4_0_0.dat",-462,66,0,12795],["-4_0_1.dat",-462,66,1,152405],["-4_0_2.dat",-462,66,2,43993],["-4_1_0.dat",-462,198,0,17273],["-4_1_1.dat",-462,198,1,171977],["-4_1_2.dat",-462,198,2,45895],["-4_2_0.dat",-462,330,0,75379],["-4_2_1.dat",-462,330,1,330175],["-4_2_2.dat",-462,330,2,54129],["-4_3_0.dat",-462,462,0,27491],["-4_3_1.dat",-462,462,1,219532],["-4_3_2.dat",-462,462,2,44474],["-4_4_0.dat",-462,594,0,1384],["-4_4_1.dat",-462,594,1,541783],["-4_4_2.dat",-462,594,2,54541],["-4_5_0.dat",-462,726,0,89955],["-4_5_1.dat",-462,726,1,414952],["-4_5_2.dat",-462,726,2,58261],["-4_6_0.dat",-462,858,0,1106],["-4_7_0.dat",-462,990,0,1114],["-3_-5_0.dat",-330,-594,0,1501],["-3_-4_0.dat",-330,-462,0,1783],["-3_-3_0.dat",-330,-330,0,392],["-3_-2_0.dat",-330,-198,0,71811],["-3_-2_1.dat",-330,-198,1,439034],["-3_-2_2.dat",-330,-198,2,86900],["-3_-1_0.dat",-330,-66,0,44513],["-3_-1_1.dat",-330,-66,1,348234],["-3_-1_2.dat",-330,-66,2,100340],["-3_0_0.dat",-330,66,0,91588],["-3_0_1.dat",-330,66,1,691364],["-3_0_2.dat",-330,66,2,236403],["-3_1_0.dat",-330,198,0,74569],["-3_1_1.dat",-330,198,1,716373],["-3_1_2.dat",-330,198,2,7695],["-3_2_0.dat",-330,330,0,3518],["-3_2_1.dat",-330,330,1,613058],["-3_2_2.dat",-330,330,2,138966],["-3_3_1.dat",-330,462,1,750128],["-3_3_2.dat",-330,462,2,1455077],["-3_4_0.dat",-330,594,0,190547],["-3_4_1.dat",-330,594,1,1051883],["-3_4_2.dat",-330,594,2,285768],["-3_5_0.dat",-330,726,0,36206],["-3_5_1.dat",-330,726,1,645158],["-3_5_2.dat",-330,726,2,46043],["-3_6_0.dat",-330,858,0,1263],["-3_7_0.dat",-330,990,0,1630],["-2_-4_0.dat",-198,-462,0,3346],["-2_-3_0.dat",-198,-330,0,764],["-2_-3_1.dat",-198,-330,1,3513],["-2_-3_2.dat",-198,-330,2,10973],["-2_-2_0.dat",-198,-198,0,71633],["-2_-2_1.dat",-198,-198,1,466091],["-2_-2_2.dat",-198,-198,2,167997],["-2_-1_0.dat",-198,-66,0,1518],["-2_-1_1.dat",-198,-66,1,424779],["-2_-1_2.dat",-198,-66,2,62159],["-2_0_0.dat",-198,66,0,103439],["-2_0_1.dat",-198,66,1,888341],["-2_0_2.dat",-198,66,2,386176],["-2_1_0.dat",-198,198,0,83718],["-2_1_1.dat",-198,198,1,395594],["-2_1_2.dat",-198,198,2,505883],["-2_2_0.dat",-198,330,0,9472],["-2_2_1.dat",-198,330,1,99708],["-2_2_2.dat",-198,330,2,191398],["-2_3_1.dat",-198,462,1,455441],["-2_3_2.dat",-198,462,2,1305543],["-2_4_0.dat",-198,594,0,219395],["-2_4_1.dat",-198,594,1,862423],["-2_4_2.dat",-198,594,2,866909],["-2_5_0.dat",-198,726,0,75701],["-2_5_1.dat",-198,726,1,756375],["-2_5_2.dat",-198,726,2,57020],["-2_6_0.dat",-198,858,0,1325],["-2_7_0.dat",-198,990,0,1595],["-1_-4_0.dat",-66,-462,0,2014],["-1_-3_0.dat",-66,-330,0,773],["-1_-2_0.dat",-66,-198,0,71221],["-1_-2_1.dat",-66,-198,1,229376],["-1_-2_2.dat",-66,-198,2,45604],["-1_-1_0.dat",-66,-66,0,3185],["-1_-1_1.dat",-66,-66,1,549004],["-1_-1_2.dat",-66,-66,2,255046],["-1_0_0.dat",-66,66,0,130220],["-1_0_1.dat",-66,66,1,850860],["-1_0_2.dat",-66,66,2,51475],["-1_1_0.dat",-66,198,0,110271],["-1_1_1.dat",-66,198,1,840246],["-1_1_2.dat",-66,198,2,256281],["-1_2_0.dat",-66,330,0,107873],["-1_2_1.dat",-66,330,1,437330],["-1_2_2.dat",-66,330,2,974711],["-1_3_0.dat",-66,462,0,85606],["-1_3_1.dat",-66,462,1,827219],["-1_3_2.dat",-66,462,2,541510],["-1_4_0.dat",-66,594,0,57191],["-1_4_1.dat",-66,594,1,291111],["-1_4_2.dat",-66,594,2,6270],["-1_5_1.dat",-66,726,1,600683],["-1_5_2.dat",-66,726,2,58528],["-1_6_0.dat",-66,858,0,767],["-1_7_0.dat",-66,990,0,1506],["-1_8_0.dat",-66,1122,0,679],["0_-4_0.dat",66,-462,0,1456],["0_-3_0.dat",66,-330,0,1992],["0_-2_0.dat",66,-198,0,1163],["0_-1_0.dat",66,-66,0,1532],["0_-1_1.dat",66,-66,1,6326],["0_-1_2.dat",66,-66,2,5891],["0_0_0.dat",66,66,0,168501],["0_0_1.dat",66,66,1,1565397],["0_0_2.dat",66,66,2,2014693],["0_0_3.dat",66,66,3,3662685],["0_1_0.dat",66,198,0,78701],["0_1_1.dat",66,198,1,556745],["0_1_2.dat",66,198,2,492855],["0_2_0.dat",66,330,0,121942],["0_2_1.dat",66,330,1,632702],["0_2_2.dat",66,330,2,1669825],["0_3_0.dat",66,462,0,104831],["0_3_1.dat",66,462,1,647697],["0_3_2.dat",66,462,2,12749],["0_4_0.dat",66,594,0,33446],["0_4_1.dat",66,594,1,639516],["0_4_2.dat",66,594,2,6451],["0_5_0.dat",66,726,0,51509],["0_5_1.dat",66,726,1,902277],["0_5_2.dat",66,726,2,55134],["0_6_0.dat",66,858,0,1488],["0_7_0.dat",66,990,0,4148],["0_8_0.dat",66,1122,0,2030],["1_-5_0.dat",198,-594,0,171],["1_-4_0.dat",198,-462,0,287],["1_-3_0.dat",198,-330,0,1690],["1_-2_0.dat",198,-198,0,1211],["1_-1_0.dat",198,-66,0,2708],["1_-1_1.dat",198,-66,1,171876],["1_-1_2.dat",198,-66,2,1400763],["1_0_1.dat",198,66,1,431473],["1_0_2.dat",198,66,2,1727040],["1_1_0.dat",198,198,0,107153],["1_1_1.dat",198,198,1,542507],["1_1_2.dat",198,198,2,1897063],["1_2_0.dat",198,330,0,187785],["1_2_1.dat",198,330,1,1146504],["1_2_2.dat",198,330,2,3768966],["1_3_0.dat",198,462,0,92866],["1_3_1.dat",198,462,1,643280],["1_3_2.dat",198,462,2,31451],["1_4_0.dat",198,594,0,138701],["1_4_1.dat",198,594,1,592199],["1_4_2.dat",198,594,2,5069],["1_5_0.dat",198,726,0,99471],["1_5_1.dat",198,726,1,1020389],["1_5_2.dat",198,726,2,78460],["1_6_0.dat",198,858,0,950],["1_7_0.dat",198,990,0,5348],["1_8_0.dat",198,1122,0,526],["2_-5_0.dat",330,-594,0,484],["2_-4_0.dat",330,-462,0,5524],["2_-3_0.dat",330,-330,0,2888],["2_-2_0.dat",330,-198,0,1443],["2_-1_0.dat",330,-66,0,996],["2_-1_1.dat",330,-66,1,5503],["2_-1_2.dat",330,-66,2,4564],["2_0_1.dat",330,66,1,1114007],["2_0_2.dat",330,66,2,286925],["2_1_1.dat",330,198,1,1339683],["2_1_2.dat",330,198,2,2020638],["2_2_0.dat",330,330,0,238019],["2_2_1.dat",330,330,1,1151143],["2_2_2.dat",330,330,2,65648],["2_3_0.dat",330,462,0,38038],["2_3_1.dat",330,462,1,444706],["2_3_2.dat",330,462,2,74380],["2_4_0.dat",330,594,0,402],["2_4_1.dat",330,594,1,11775],["2_4_2.dat",330,594,2,50212],["2_5_0.dat",330,726,0,15675],["2_5_1.dat",330,726,1,91056],["2_5_2.dat",330,726,2,134443],["2_6_0.dat",330,858,0,634],["2_7_0.dat",330,990,0,1989],["3_-4_0.dat",462,-462,0,518],["3_-3_0.dat",462,-330,0,1171],["3_-2_0.dat",462,-198,0,1866],["3_-1_0.dat",462,-66,0,1157],["3_-1_1.dat",462,-66,1,1639],["3_-1_2.dat",462,-66,2,1453],["3_0_0.dat",462,66,0,3983],["3_1_0.dat",462,198,0,4137],["3_2_0.dat",462,330,0,1481],["3_3_0.dat",462,462,0,2592],["3_4_0.dat",462,594,0,3583],["3_5_0.dat",462,726,0,1110],["3_6_0.dat",462,858,0,2507],["3_7_0.dat",462,990,0,5322],["4_-4_0.dat",594,-462,0,1602],["4_-3_0.dat",594,-330,0,2701],["4_-2_0.dat",594,-198,0,2645],["4_-1_0.dat",594,-66,0,3479],["4_0_0.dat",594,66,0,2689],["4_1_0.dat",594,198,0,6308],["4_2_0.dat",594,330,0,2160],["4_3_0.dat",594,462,0,5503],["4_4_0.dat",594,594,0,1555],["4_5_0.dat",594,726,0,1905],["4_6_0.dat",594,858,0,4470],["4_7_0.dat",594,990,0,3447],["5_-5_0.dat",726,-594,0,394],["5_-4_0.dat",726,-462,0,1362],["5_-3_0.dat",726,-330,0,3646],["5_-2_0.dat",726,-198,0,787],["5_-1_0.dat",726,-66,0,1148],["5_0_0.dat",726,66,0,3336],["5_1_0.dat",726,198,0,920],["5_2_0.dat",726,330,0,1304],["5_3_0.dat",726,462,0,4423],["5_4_0.dat",726,594,0,2566],["5_5_0.dat",726,726,0,1900],["5_6_0.dat",726,858,0,876],["5_7_0.dat",726,990,0,5021],["5_8_0.dat",726,1122,0,345]];var kn=E,ss=Za.clamp,D3=Za.lerp,xt=r=>document.getElementById(r),Ct=new Yi,St=new pt(68,1,.16,900),Sn=new to({canvas:xt("world"),antialias:!1});function $h(){Sn.setPixelRatio(Math.min(devicePixelRatio,1.35,1680/innerWidth,1100/innerHeight)),Sn.setSize(innerWidth,innerHeight),St.aspect=innerWidth/innerHeight,St.updateProjectionMatrix()}addEventListener("resize",$h);$h();var Yh=631,Et=()=>(Yh=Math.imul(Yh,1664525)+1013904223>>>0)/4294967296,At=new Yr(16770741,2),Qh=new qr(15070463,16769229,1.65);Sn.shadowMap.enabled=!0;Sn.shadowMap.type=Zr;Ct.add(At,At.target,Qh);At.castShadow=!0;Object.assign(At.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:285});At.shadow.camera.updateProjectionMatrix();At.shadow.mapSize.set(1536,1536);At.shadow.bias=-9e-5;At.shadow.normalBias=.04;Ct.fog=new Lr(16772558,.00385);var rs=new et(new Bn(820,40,24),new Mt({side:vt,depthWrite:!1,uniforms:{horizon:{value:Ct.fog.color},zenith:{value:new ye(3710169)},light:{value:new kn},time:{value:0}},vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}",fragmentShader:`varying vec3 v; uniform vec3 horizon,zenith,light;uniform float time;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec3 col=mix(horizon,zenith,pow(min(h*1.6,1.),.49));
 vec2 p=d.xz/(h+.04)*2.+time*.009;
 float a=n(p)*.6+n(p*2.9)*.26+n(p*7.)*.14;
 col=mix(col,horizon*1.18,smoothstep(.53,.78,a)*smoothstep(0.,.18,h)*.8);
 float s=max(0.,dot(d,normalize(light)));col+=vec3(1.,.77,.38)*(pow(s,14.)*.32+pow(s,600.)*1.7);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));Ct.add(rs);var W0=[["16:35",1350079,16773838,16769471,2.45,1.72,[-83,95,59]],["18:20",10961004,16760932,16750933,2.15,1.12,[110,39,-39]],["21:10",2491960,16721209,16729156,1.05,.45,[-78,108,50]],["09:40",1541555,14216442,16774363,1.94,1.8,[70,120,45]]],hc=new kn,pc={value:0};function mc(r){let[e,t,n,i,s,a,o]=W0[r];xt("clock").textContent=e,rs.material.uniforms.zenith.value.set(t),Ct.fog.color.set(n),At.color.set(i),At.intensity=s,Qh.intensity=a,hc.set(...o),rs.material.uniforms.light.value=hc,pc.value=r===2?1:r===1?.3:0}mc(0);var is=[],eu=new ci({flatShading:!0,side:Bt,vertexColors:!0,specular:526344});eu.onBeforeCompile=r=>{r.vertexShader=r.vertexShader.replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.,1.,0.);"),r.uniforms.twilight=pc,r.fragmentShader=`uniform float twilight;
`+r.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec3 wall=normalize(cross(dFdx(pos),dFdy(pos)));
 vec2 uv=pos.xz;
 float seed=fract(sin(dot(floor(pos.xz*2.),vec2(443.7,125.3)))*124.34);
 if(abs(wall.y)>.94 && pos.y<.65){
 float seam=min(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5));
 if(diffuseColor.g>diffuseColor.r*.94&&diffuseColor.b<diffuseColor.g*.48) diffuseColor.rgb=vec3(.22,.425,.085)*(.94+.06*seed);
 if(diffuseColor.g>.32&&diffuseColor.r>.32) diffuseColor.rgb*=.91+.08*seed-.2*(1.-smoothstep(.0,.015,seam))*(1.-smoothstep(6.,25.,length(vViewPosition)));
 }
 if(diffuseColor.b>diffuseColor.r*1.65 && diffuseColor.b>.15 && abs(wall.y)<.3){
 float k=fract(sin(dot(floor(pos.xyz/vec3(3.,3.6,3.)),vec3(14.,65.,19.)))*134.13);
 diffuseColor.rgb*=.58+.6*k+.5*smoothstep(0.,36.,pos.y);
 totalEmissiveRadiance+=vec3(.98,.58,.21)*twilight*step(.56,k);
 }
 diffuseColor.rgb*=.86+.14*smoothstep(0.,3.,pos.y);
 `)};var Si,ro,tu=2048*2304,fc=(r,e)=>Math.round(r*2+1024)+2048*Math.round(e*2+600),lr=(r,e)=>ro[tu+fc(r,e)]/160||0,X0=(r,e)=>ro[tu*2+fc(r,e)]*.5||0;function rn(r,e,t=.44){if(r<-485||r>424||e<-288||e>837)return!1;for(let n=-t;n<=t+.01;n+=t)for(let i=-t;i<=t+.01;i+=t)if(ro[fc(r+i,e+n)])return!1;return!0}var nu=()=>!0;function iu(r){nu=r}function ru(r,e,t=.64){for(let n=0;n<85;n+=.65)for(let i=0;i<=n*8;i++){let s=i*6.28/(n*8+1),a=r+Math.cos(s)*n,o=e+Math.sin(s)*n;if(rn(a,o,t)&&X0(a,o)<2.5&&nu(a,o))return[a,o]}return[209,115]}var j0={"world.json":Xh,"trees.json":jh,"blocks.json":qh},uc=[],dc=0;async function su(r){if(r.endsWith(".json"))return j0[r];let e=qn[r];if(!e)throw Error("Unknown mesh "+r);let{default:t}=await import(e),n=atob(t),i=new Uint8Array(n.length);for(let a=0;a<i.length;a++)i[a]=n.charCodeAt(a);let s=new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"));return new Response(s).arrayBuffer()}async function au(){let[r,e,t,n]=await Promise.all(["world.json","grid.dat","blocks.json","trees.json"].map(su));Si=r,ro=new Uint8Array(e),uc=t.map(([i,s,a,o])=>({file:i,x:s,y:a,l:o})),Z0(n)}function ou(r){return r.promise||(dc++,r.promise=su("blocks/"+r.file).then(e=>{Y0(e,r),r.loaded=!0}).catch(e=>{throw r.promise=null,r.retry=performance.now()+12e3,e}).finally(()=>dc--)),r.promise}var Zh=-999,Jh=-999,Kh=[];function lu(r,e){if(Math.hypot(Zh-r,Jh-e)<6)return Kh;Zh=r,Jh=e;for(let t of uc){let n=Math.hypot(Math.max(0,Math.abs(t.x-r)-66),Math.max(0,Math.abs(t.y-e)-66));t.distance=t.l===3?-1:n,t.priority=t.distance+[0,58,116,-5][t.l]}return Kh=uc.filter(t=>t.distance<[300,128,54,0][t.l]).sort((t,n)=>t.priority-n.priority)}async function cu(r,e){let t=lu(r,e).filter(s=>s.distance<[136,46,9,0][s.l]),n=0;async function i(){for(;t.length;){let s=t.shift();await ou(s),xt("progress").textContent="\u6821\u51C6\u6821\u56ED\u4FE1\u53F7  /  "+ ++n+" \u5757"}}await Promise.all(Array.from({length:4},i))}function q0(){for(let r of lu(St.position.x,-St.position.z)){if(dc>=3)break;!r.promise&&!(r.retry>performance.now())&&ou(r).catch(console.warn)}for(let r=is.length-1;r>=0;r--){let{mesh:e,block:t}=is[r];t.distance>[400,215,125,1/0][t.l]&&(Ct.remove(e),e.geometry.dispose(),is.splice(r,1),t.promise=null)}}function Y0(r,e){let t=0,n=Array.from({length:256},(i,s)=>Oe.toWorkingColorSpace(new ye(s/255,0,0),_t).r*255+.5);for(;t<r.byteLength;){let[i,s,a,o,l,c]=new Float32Array(r,t,6),[h,d,u]=new Uint32Array(r,t+24,3);t+=36;let p=new Uint16Array(r,t,h*4);t+=h*8;let f=new Uint16Array(r,t,d*3);t+=d*6+d%2*2;let v=new Float32Array(h*3),m=new Uint8Array(h*3);for(let x=0,y=0;x<p.length;x+=4,y+=3){v[y]=i+p[x]*o/65535,v[y+1]=a+p[x+2]*c/65535,v[y+2]=-s-p[x+1]*l/65535;let A=p[x+3];m[y]=n[(A>>11)*8],m[y+1]=n[(A>>5&63)*4],m[y+2]=n[(A&31)*8]}let g=new Ke;g.setAttribute("position",new ct(v,3)),g.setAttribute("color",new ct(m,3,!0)),g.setIndex(new ct(f,1)),g.computeBoundingSphere();let _=new et(g,eu);_.receiveShadow=!0,is.push({block:e,mesh:_,level:u,c:g.boundingSphere.center,r:g.boundingSphere.radius}),Ct.add(_)}}function Z0(r){let e=new Map,t=new it,n=new Wr({flatShading:!0}),i=[new xn(.09,.21,1,6),new $i(1),new Ki(1,1,8)];function s(o,l,c,h,d,u,p,f){let v=[o,Math.floor(l/110),Math.floor(c/110)].join();e.has(v)||e.set(v,{kind:o,rows:[]}),t.position.set(l,h,-c),t.rotation.set(0,Et()*6.28,o===1?(Et()-.5)*.7:0),t.scale.set(d,u,p),t.updateMatrix(),e.get(v).rows.push([t.matrix.clone(),new ye(f).multiplyScalar(.76+Et()*.42)])}let a=[16364836,16764217,15036976,14851109,10662736,15094821,15644194];for(let[o,l,c,h]of r)if(!(c<4||c>22))if(c=ss(c,5,13),s(0,o,l,c*.34,1,c*.68,1,6505266),h)for(let d=0;d<3;d++)s(2,o,l,c*(.47+d*.165),c*(.265-d*.05),c*.46,c*(.265-d*.05),[2446408,3499609,4290919][d]);else{let d=a[Math.floor(Et()*a.length)];for(let u=0;u<7;u++){let p=u*2.39,f=u?c*(.13+.07*Et()):0,v=c*(.155+.073*Et());s(1,o+f*Math.sin(p),l+f*Math.cos(p),c*(u?.57+Et()*.22:.84),v,v*1.18,v,d)}}for(let{kind:o,rows:l}of e.values()){let c=new si(i[o],n,l.length);l.forEach(([h,d],u)=>{c.setMatrixAt(u,h),c.setColorAt(u,d)}),c.castShadow=c.receiveShadow=!0,Ct.add(c)}}function hu(r){rs.position.copy(St.position),rs.material.uniforms.time.value=r,At.target.position.set(Math.round(St.position.x),0,Math.round(St.position.z)),At.position.copy(At.target.position).add(hc);for(let{mesh:e,level:t,c:n,r:i}of is){let s=n.distanceTo(St.position)-i;e.visible=s<[318,141,59][t],e.castShadow=s<65&&t<2}q0(),K0()}var io=new Ut(1,1,{depthTexture:new oi(1,1)}),uu=new Yi,J0=new ui(-1,1,1,-1,0,1),du=new ie;uu.add(new et(new On(2,2),new Mt({uniforms:{print:{value:io.texture},depthMap:{value:io.depthTexture},px:{value:du},phase:pc},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`uniform sampler2D print,depthMap;uniform vec2 px;varying vec2 u;uniform float phase;
 float z(vec2 p){return 1.000178-texture2D(depthMap,p).r;}
 void main(){
  vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
  float d=z(u);
  float edge=abs(z(u+x)+z(u-x)-2.*d)+abs(z(u+y)+z(u-y)-2.*d);
  float line=smoothstep(.065,.24,edge/d);
  vec3 rgb=pow(texture2D(print,u).rgb,vec3(.4545));
  float l=dot(rgb,vec3(.25,.63,.12));
  vec3 c=(rgb-l)*1.22+vec3(l*1.14-.065);
  c=mix(c,floor(c*9.+.5)/9.,.35);
  vec3 ink=vec3(.043,.036,.088);
  c=mix(c,c*vec3(.65,.79,.99)+vec3(.03,.01,.065),1.-smoothstep(.12,.55,l));
  if(phase>.9)c=mix(vec3(.025,.019,.064),vec3(1.,.09,.145),smoothstep(.06,.57,l))+max(0.,l-.53)*vec3(.5,2.,1.85);
  float dotmask=length(fract(mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/4.)-.5);
  c=mix(c,ink,(.23+.12*phase)*(1.-smoothstep(.29,.43,dotmask))*(1.-smoothstep(.23,.65,l)));
  c=mix(c,ink,line*.84);
  gl_FragColor=vec4(c*(1.06-.33*dot(u-.5,u-.5)),1.);
 }`})));function K0(){let{width:r,height:e}=Sn.domElement;io.setSize(r,e),du.set(1/r,1/e),Sn.setRenderTarget(io),Sn.render(Ct,St),Sn.setRenderTarget(null),Sn.render(uu,J0)}var at=1024,$0=1152,os=at*$0,bn=new Uint8Array(os),bi=new Float32Array(os),so=new Int32Array(os),as=(r,e)=>(Math.round(e)+300)*at+Math.round(r)+512,Q0=r=>[r%at-512,(r/at|0)-300];function mu(){for(let[,i,s]of Si.roads)for(let a=1;a<s.length;a++){let[o,l]=s[a-1],c=s[a][0]-o,h=s[a][1]-l,d=Math.hypot(c,h);for(let u=0;u<=d;u+=.5)for(let p=-i*.39;p<i*.39;p+=.6)bn[as(o+(c*u+h*p)/d,l+(h*u-c*p)/d)]=1}for(let i=-289;i<839;i++)for(let s=-487;s<426;s++){let a=as(s,i);bn[a]=rn(s,i,.5)?bn[a]||2:0}let r=new Uint8Array(os),e=new Int32Array(os),t=0,n=1;for(e[0]=as(207,43),r[e[0]]=1;t<n;){let i=e[t++];for(let s of[i-1,i+1,i+at,i-at])!r[s]&&bn[s]&&(r[s]=1,e[n++]=s)}iu((i,s)=>!!r[as(i,s)])}function pu(r,e){for(let t=0;t<26;t++)for(let n=-t;n<=t;n++)for(let i=-t;i<=t;i++){let s=as(r+n,e+i);if(bn[s])return s}return-1}function fu(r,e,t,n){let i=pu(r,e),s=pu(t,n);if(i<0||s<0)return[];let a=[];function o(h,d){let u=a.length;for(;u>0;){let p=u-1>>1;if(a[p][1]<=d)break;a[u]=a[p],u=p}a[u]=[h,d]}function l(){let h=a[0],d=a.pop();if(a.length){let u=0;for(;u*2+1<a.length;){let p=u*2+1;if(a[p+1]&&a[p+1][1]<a[p][1]&&p++,a[p][1]>=d[1])break;a[u]=a[p],u=p}a[u]=d}return h[0]}bi.fill(1/0),bi[i]=0,o(i,0);let c=0;for(;a.length&&c++<16e4;){let h=l();if(h===s){let u=[],p=0;for(let f=s;f!==i;f=so[f])f-so[f]!==p&&u.push(Q0(f)),p=f-so[f];return[[r,e],...u.reverse(),[t,n]]}let d=bi[h];if(!(d<0)){bi[h]=-1;for(let u of[-1,1,at,-at,at+1,at-1,1-at,-at-1]){let p=h+u;if(!bn[p]||bi[p]<0)continue;let f=u!==1&&u!==-1&&Math.abs(u)!==at;if(f&&(!bn[h+Math.sign(u)*at]||!bn[p-Math.sign(u)*at]))continue;let v=d+(f?1.414:1)*(bn[p]===1?1:1.47);if(v>=bi[p])continue;bi[p]=v,so[p]=h;let m=Math.abs(p%at-s%at),g=Math.abs((p/at|0)-(s/at|0));o(p,v+1.22*(Math.max(m,g)+.414*Math.min(m,g)))}}}return[]}var ep=Math.PI,tp=new _n,np=new Bn(.5,16,12),oo=new xn(.5,.5,1,14),gc=new Map,Rt=1385017,sn=16774617,ls=16757504,lo=15677478,gu=1473506,_c=16299914;function _u(r,e,t,n,i){return e.position.set(t,n,i),r.add(e),e}var Tn=(r,e=0,t=0,n=0)=>_u(r,new vn,e,t,n);function cr(r,e,t,n,i,s,a,o,l){gc.has(t)||gc.set(t,new ci({color:t,shininess:18,specular:1381653}));let c=_u(r,new et(e,gc.get(t)),n,i,s);return c.scale.set(a,o,l),c.castShadow=!0,c}var Ti=(r,...e)=>cr(r,tp,...e),tt=(r,...e)=>cr(r,np,...e);function ao(r,e,t,n,i){let s=new kn(...e),a=new kn(...t),o=cr(r,oo,i,...s.clone().lerp(a,.5).toArray(),n,s.distanceTo(a),n);return o.quaternion.setFromUnitVectors(new kn(0,1,0),a.sub(s).normalize()),o}function ip(r,e,t=!1,n=!1){let i=[],s=Tn(r,0,t?.86:.815,t?.17:0),a=Tn(s);a.rotation.x=t?-.19:0,tt(a,e,0,.292,0,.57,.73,.405),cr(a,oo,e,0,.225,0,.48,.39,.35),cr(a,oo,sn,0,.088,0,.49,.045,.37),tt(a,Rt,0,0,0,.48,.246,.38),tt(a,n?lo:Rt,0,.595,0,.49,.18,.48);let o=Tn(a,0,.827,-.023);tt(o,_c,0,0,0,.527,.56,.498),tt(o,Rt,0,.065,.06,.607,.586,.523);for(let c of[-1,1])tt(o,Rt,c*.115,.005,-.226,.035,.076,.029),tt(o,_c,c*.255,0,-.01,.089,.132,.1);let l;if(n){l=Tn(a,-.13,.615,.14),Ti(l,lo,0,0,.36,.137,.046,.72),Ti(l,sn,0,.003,.615,.139,.05,.038),tt(o,sn,0,.144,0,.689,.596,.686),cr(o,oo,Rt,0,.023,0,.657,.048,.646),tt(o,ls,0,.103,-.225,.614,.11,.48),tt(o,gu,0,.148,.004,.13,.607,.694);for(let c of[-1,1])tt(o,ls,.302*c,-.007,0,.085,.236,.21);Ti(a,Rt,0,.324,.218,.413,.446,.192),Ti(a,1137845,0,.36,.297,.38,.323,.09),Ti(a,ls,0,.205,.343,.36,.132,.077),decal(a,"BNU",0,.4,.346,.303,.125,"#145cb6","#ffffff")}for(let c of[-1,1]){let h=Tn(a,c*.246,.478,0),d=Tn(s,c*.14,-.006,0);i.push([h,d,c]);let u=t?[c*.128,-.226,-.122]:[c*.074,-.24,0],p=t?[c*.145,-.148,-.63]:[c*.072,-.508,-.074];tt(h,sn,0,0,0,.18,.201,.18),ao(h,[0,0,0],u,.18,n?sn:e),tt(h,n?sn:e,...u,.167,.176,.171),ao(h,u,p,.137,n?sn:e),tt(h,n?Rt:_c,...p,.147,.148,.15);let f=t?[c*.081,-.127,-.421]:[0,-.346,0],v=t?[c*.07,-.398,-.33]:[0,-.701,0];ao(d,[0,0,0],f,.207,Rt),ao(d,f,v,.169,Rt),tt(d,sn,v[0],v[1],v[2]-.057,.2,.2,.324),Ti(d,n?lo:Rt,v[0],v[1]-.047,v[2]-.045,.18,.056,.255)}return(c,h)=>{if(l&&(l.rotation.x=.38+Math.sin(c*10)*.13-h*.021,l.rotation.y=-.48+Math.cos(c*6)*.16),!t){s.position.y=.815+Math.abs(Math.sin(c))*.064*h;for(let[d,u,p]of i)d.rotation.x=p*Math.sin(c)*.72*h,u.rotation.x=-d.rotation.x}}}function rp(r=Ct){let e=Tn(r),t=[];tt(e,1382707,0,0,0,.43,.52,.83),tt(e,Rt,0,.206,-.292,.427,.4,.48),tt(e,ls,0,.156,-.55,.19,.106,.286),Ti(e,Rt,0,0,.47,.35,.068,.4);for(let n of[-1,1]){let i=Tn(e);t.push(i),tt(i,2237504,n*.463,0,0,1.04,.135,.5);for(let s=0;s<4;s++)tt(i,Rt,n*(.917-s*.07),0,.116*s,.52,.086,.144).rotation.y=n*(.16-s*.186);tt(e,sn,n*.185,.25,-.372,.069,.066,.07)}return{root:e,flap:n=>t.forEach((i,s)=>i.rotation.z=(s?1:-1)*Math.sin(n*9)*.6)}}function vu(){let r=[],e=[],t=Si.roads.slice(3,29).flatMap(([,a,o])=>o.slice(1).map((l,c)=>[o[c],l,a]));t.push([[185,42],[185,135],4],[[229,41],[229,137],4],[[174,66],[245,66],3],[[177,114],[239,114],3]);for(let[a,o,l]of t){let c=o[0]-a[0],h=o[1]-a[1],d=Math.hypot(c,h),u=Math.atan2(c,h);for(let p=0;p<Math.ceil(d/54);p++){let f=(Et()<.5?-1:1)*l*.37,v=Tn(Ct),m=ip(v,[lo,gu,sn,6663571,6305948,ls][p%6]);v.scale.setScalar(.82+Et()*.17);let g=Et()*d,_=Et()>.5?1:-1,x=1+Et();r.push((y,A,w,P)=>{g+=y*x*_,(g>d||g<0)&&(_*=-1);let N=a[0]+(c*g+h*f)/d,F=a[1]+(h*g-c*f)/d;v.visible=Math.hypot(N-w,F-P)<56&&rn(N,F,.29)&&n(N,F,w,P),v.visible&&(v.position.set(N,lr(N,F),-F),v.rotation.y=-u+(_<0?ep:0),m(A*x*3.7,.7))})}}function n(a,o,l,c){return Math.hypot(a-l,o-c)>1.14}for(let a=0;a<9;a++)e.push(rp());let i=new si(new Qi(1),new ri({color:16759842}),170);i.frustumCulled=!1,Ct.add(i);let s=new it;return(a,o,l)=>{for(let c of r)c(a,o,l.x,l.y);e.forEach(({root:c,flap:h},d)=>{let u=o*.24+d*.1,p=25+Math.sin(d*14)*8;c.position.set(209+Math.cos(u)*p,12+d*.57,-78-Math.sin(u)*p),c.rotation.y=u,h(o+d)});for(let c=0;c<170;c++){let h=(d,u)=>(d%u+u)%u-u/2;s.position.set(l.x+h(c*7.435+o*1.79-l.x,52),.14+h(c*12.34-o*1.45,15)+7.5,-l.y+h(c*13.436+Math.sin(o+c)+l.y,55)),s.rotation.set(c+o*2,o+c,o*3+c),s.scale.set(.094,.016,.059),s.updateMatrix(),i.setMatrixAt(c,s.matrix)}i.instanceMatrix.needsUpdate=!0}}var uo=new Image,fo=new Set,Re={x:209,y:103,yaw:0,tilt:.15},co=new kn,yu,cs=0,vc=0,xu=0,xc,hr,po=[],Zt,hs=0,us=0,ho=0,mo=0,ds=!1;function ig(r){ds=r,go(),xt("hud").hidden=r,r&&document.pointerLockElement&&document.exitPointerLock()}var Hn=!1,rg=()=>({...Re}),Mu=r=>Math.hypot(An[r][1]-Re.x,An[r][2]-Re.y);async function sg(){uo.src=Yn.plan,await Promise.all([au(),uo.decode()]),mu();for(let r of An){let[e,t]=ru(r[1],r[2],.36);r[1]=e,r[2]=t}yu=vu(),requestAnimationFrame(Eu)}async function ag(r,e){let t=e;if(!t){let[,n,i,s]=An[r];for(let a of[11,9,7,6,4,2,0]){let o=n-Math.sin(s)*a,l=i-Math.cos(s)*a;if(!rn(o,l,.32))continue;let c=!0;for(let h=.25;h<a;h+=.25)rn(n-Math.sin(s)*h,i-Math.cos(s)*h,.3)||(c=!1);if(c){t={x:o,y:l,yaw:s,tilt:.14};break}}t??={x:n,y:i,yaw:s,tilt:.1}}await cu(t.x,t.y),Object.assign(Re,t),ho=lr(Re.x,Re.y),mo=0}function og(){Hn=!1,xt("hud").hidden=!0,go(),document.pointerLockElement&&document.exitPointerLock()}function lg(r,e,t,n){hr=r,xc=n,Hn=!0,xt("hud").hidden=!1,mo=0,po=[],mc(e),xt("target").dataset.text="",xt("quest").innerHTML="<b>"+t+"</b><span></span>",Tu(0),wu()}var ps=xt("world"),Vn=xt("stick");function go(){Zt=null,fo.clear(),hs=us=0,Vn.firstElementChild.style.transform=""}addEventListener("blur",go);addEventListener("keydown",r=>{Hn&&fo.add(r.code)});addEventListener("keyup",r=>fo.delete(r.code));function Su(r,e){Re.yaw+=r*.003,Re.tilt=ss(Re.tilt-e*.003,-1.21,1.25)}document.addEventListener("mousemove",r=>{Hn&&document.pointerLockElement&&Su(r.movementX,r.movementY)});ps.onpointerdown=r=>{if(Hn){if(document.pointerLockElement){xc();return}Zt={id:r.pointerId,x:r.clientX,y:r.clientY,n:0},ps.setPointerCapture(r.pointerId)}};ps.onpointermove=r=>{if(!Hn||Zt?.id!==r.pointerId)return;let e=r.clientX-Zt.x,t=r.clientY-Zt.y;Zt.x=r.clientX,Zt.y=r.clientY,Zt.n+=Math.abs(e)+Math.abs(t),Su(e*1.5,t*1.5)};ps.onpointerup=r=>{Zt?.id===r.pointerId&&(Zt.n<6&&Hn&&!ds&&(Mu(hr)<=5?xc():r.pointerType==="mouse"&&ps.requestPointerLock?.()?.catch(()=>{})),Zt=null)};function bu(r){let e=Vn.getBoundingClientRect(),t=r.clientX-e.left-e.width/2,n=r.clientY-e.top-e.height/2,i=Math.max(36,Math.hypot(t,n));hs=t/i,us=-n/i,Vn.firstElementChild.style.transform="translate("+hs*32+"px,"+-us*32+"px)"}Vn.onpointerdown=r=>{Vn.setPointerCapture(r.pointerId),bu(r)};Vn.onpointermove=r=>{Vn.hasPointerCapture(r.pointerId)&&bu(r)};Vn.onlostpointercapture=go;function Tu(r){let e=l=>Number(fo.has(l));Re.yaw+=(e("ArrowRight")-e("ArrowLeft"))*r*(ds?1.25:2);let t=e("KeyW")+e("ArrowUp")-e("KeyS")-e("ArrowDown")+us,n=e("KeyD")-e("KeyA")+hs,i=(ds?0:r)*(e("ShiftLeft")||e("ShiftRight")||Math.hypot(hs,us)>.85?10:5)/Math.max(1,Math.hypot(t,n)),s=Math.ceil(i/.13)||1,a=(Math.sin(Re.yaw)*t+Math.cos(Re.yaw)*n)*i/s,o=(Math.cos(Re.yaw)*t-Math.sin(Re.yaw)*n)*i/s;for(let l=0;l<s;l++)rn(Re.x+a,Re.y,.29)&&(Re.x+=a),rn(Re.x,Re.y+o,.29)&&(Re.y+=o);vc+=Math.hypot(a,o)*s*2,ho+=(lr(Re.x,Re.y)-ho)*Math.min(1,r*14),St.position.set(Re.x,ho+1.64+Math.sin(vc)*.034,-Re.y),St.rotation.set(Re.tilt,-Re.yaw,Math.cos(vc*.5)*.007,"YXZ"),St.updateMatrixWorld(),yu(r,cs,Re),hu(cs)}function wu(){let[r,e,t]=An[hr],n=Mu(hr),i=n<=5,s=xt("target"),a=Math.atan2(e-Re.x,t-Re.y)-Re.yaw;co.set(e,2.05+lr(e,t),-t).project(St);let o=Math.cos(a)<0||co.z>1,l=o?Math.sin(a)>0?89:11:ss(50+co.x*50,11,89);s.style.left=(i?50:l)+"%",s.style.top=(i?61:o?50:ss(47-co.y*50,29,73))+"%";let c=i?"[ E ]\u3000"+r+" \xB7 \u4E92\u52A8":r+"\u3000"+Math.ceil(n)+" m";if(s.dataset.text!==c&&(s.dataset.text=c,s.className=i?"near":"",s.innerHTML="<strong>"+c+"</strong>"+(i?"":"<div><em>!</em></div>"),xt("quest").lastElementChild.textContent=i?"\u5DF2\u62B5\u8FBE\u3000/\u3000\u6309 E \u8C03\u67E5":"M  \u5730\u56FE\u5FEB\u79FB\u3000/\u3000"+r),i||(s.querySelector("em").textContent=l<=11?"\u25C0":l>=89?"\u25B6":"!"),cs>=mo){mo=cs+1.1,po=n>6?fu(Re.x,Re.y,e,t):[];let h="\u4EAC\u5E08\u8DEF",d=1e6;for(let[u,p,f]of[...Si.places,...An]){let v=Math.hypot(Re.x-p,Re.y-f);v<d&&(d=v,h=u)}xt("location").textContent="M\u3000"+h.split("\uFF0F")[0]}sp(xt("mini"),!0)}function sp(r,e=!1,t=[]){let n=r.getContext("2d"),i=r.width,s=e?2.55:1,a=l=>e?i/2+(l-Re.x)*s:l+512,o=l=>e?i/2-(l-Re.y)*s:852-l;if(n.fillStyle="#151521",n.fillRect(0,0,r.width,r.height),n.filter=e?"grayscale(1) contrast(1.3)":"grayscale(.86) contrast(1.35)",e?n.drawImage(uo,2*(Re.x+512)-i/s,2*(852-Re.y)-i/s,i*2/s,i*2/s,0,0,i,i):n.drawImage(uo,0,0,1024,1152),n.filter="none",po.length){n.strokeStyle="#ffdd27",n.lineWidth=e?5:8,n.beginPath();for(let[l,c]of po)n.lineTo(a(l),o(c));n.stroke()}n.save(),n.translate(a(Re.x),o(Re.y)),n.rotate(Re.yaw),n.scale(e?1:1.45,e?1:1.45),n.beginPath(),n.moveTo(0,-20),n.lineTo(13,14),n.lineTo(0,9),n.lineTo(-13,14),n.closePath(),n.fillStyle="#55f5f0",n.fill(),n.lineWidth=4,n.strokeStyle="#130c17",n.stroke(),n.restore();for(let l of e?[hr]:t){let[,c,h]=An[l];n.beginPath(),n.arc(a(c),o(h),e?10:26,0,7),n.fillStyle=l===hr?"#ed2117":"#15121a",n.fill(),n.strokeStyle="#fff",n.lineWidth=4,n.stroke(),e||(n.fillStyle="#fff",n.textAlign="center",n.font="bold 32px Arial",n.fillText(l+1,a(c),o(h)+11))}}function Eu(r){requestAnimationFrame(Eu);let e=Math.min(.06,(r-xu)/1e3);xu=r,!(!Hn||document.hidden)&&(cs+=e,Tu(e),ds||wu())}export{Hn as active,sg as boot,Mu as distance,sp as draw,ag as go,ig as listen,og as pause,rg as position,lg as start};
