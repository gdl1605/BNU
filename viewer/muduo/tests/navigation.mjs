// Run with node viewer/muduo/tests/navigation.mjs. Exercise the shipped Wasm
// and real game assets. GL calls are stubs: this tests navigation, not pixels.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const module=await WebAssembly.compile(await readFile(new URL('web/core.wasm',root)));
const slots=new Map();
let game,quit=false,time=0;
const memory=()=>new Uint8Array(game.memory.buffer);
function compiled(_object,_parameter,ptr){
  new DataView(game.memory.buffer).setInt32(ptr,1,true);
}
const env={
  sinf:Math.sin,cosf:Math.cos,sqrtf:Math.sqrt,atan2f:Math.atan2,floorf:Math.floor,fabsf:Math.abs,
  glCreateShader:()=>1,glCreateProgram:()=>1,glGetShaderiv:compiled,glGetProgramiv:compiled,
  glCheckFramebufferStatus:()=>0x8cd5,host_gl_error:()=>assert.fail('GL initialization'),
  host_assets:(ptr,n)=>Number(ptr===game.data()&&n===game.size()),
  host_quit:()=>{quit=true;},
  host_load(ptr,n){
    assert.ok(n===48||n===96,'unexpected save slot');
    if(!slots.has(n))return 0;
    memory().set(slots.get(n),ptr);return 1;
  },
  host_save(ptr,n){
    assert.ok(n===48||n===96,'unexpected save slot');
    slots.set(n,memory().slice(ptr,ptr+n));return 1;
  },
};
for(const {name} of WebAssembly.Module.imports(module))env[name]??=()=>0;
game=new WebAssembly.Instance(module,{env}).exports;

// Stream the bundled data into the engine once, without extracting executables.
const unpack=spawn('python3',['-c',`
import sys,shutil,zipfile
with zipfile.ZipFile("desktop.zip") as z:
    [name] = [item for item in z.namelist() if item.endswith("/assets.nw")]
    with z.open(name) as data:
        shutil.copyfileobj(data,sys.stdout.buffer)
`],{cwd:root,stdio:['ignore','pipe','inherit']});
const closed=once(unpack,'close');
let offset=0;
for await(const chunk of unpack.stdout){
  assert.ok(offset+chunk.length<=game.size());
  memory().set(chunk,game.data()+offset);offset+=chunk.length;
}
assert.equal((await closed)[0],0);
assert.equal(offset,game.size());

// The launch key is delivered as one input edge, just like web/runtime.js.
const enter=13,esc=27,tab=9;
const pick=33,prologue=34,decision=40,credit=42,cabinet=43,menu=44;
const opening=81,write=97,ending=98,notes=120,pause=147,roam=4;
function tap(key,expected){
  assert.equal(quit,false);
  const keys=memory().subarray(game.keys(),game.keys()+512);
  keys.fill(0);keys[256+(typeof key==='number'?key:key.charCodeAt(0))]=1;
  game.frame(time+=500,-1,-1);keys.fill(0);
  if(expected!==undefined){
    assert.equal(quit,false);
    assert.equal(game.status(),expected,'screen after key '+key);
  }
}
function open(key,expected){quit=false;game.start();tap(key,expected);}
function exit(key){tap(key);assert.equal(quit,true,'return to HTML archive');}
function seed(...words){
  const raw=new Uint8Array(words.length*4),view=new DataView(raw.buffer);
  words.forEach((word,i)=>view.setInt32(i*4,word,true));
  slots.set(raw.length,raw);
}
const word=(size,i)=>new DataView(slots.get(size).buffer).getInt32(i*4,true);

open('J',opening);tap('3',opening);tap('L',opening);tap(esc,pause);exit('G');
open(enter,pick);tap('L',pick);exit(esc);
open('G',roam);tap('L',roam);tap('V',20);tap('V',roam);tap(esc,17);exit('G');
open('G',roam);exit('G');
quit=false;game.start();exit('L');
assert.equal(slots.size,0);

open('J',opening);open(enter,pick);tap('1',prologue);tap(esc,menu);exit('G');
open(enter,prologue);assert.equal(word(48,4),0,'resume did not skip a line');

// Real six-stop and four-sketch checkpoints just before the final choices.
seed(0x53454132,3,5,8,0,0,0,1,63,63,0x7fffffff,4159);
open(enter,decision);tap('1');
for(let i=0;i<4;i++)tap(enter,i===3?credit:41);
assert.equal(word(48,3),10);
tap(tab,cabinet);tap('L',cabinet);tap(tab,credit);exit(enter);
const photo=slots.get(48).slice();
seed(0x4e4f5236,17,0,0,0,4,15,7,0,0,7,15,0,0,0,1,2,3,0,15,2,3,0,0);
open('J',write);tap('2',write);tap('3',ending);
assert.equal(word(96,1),18);assert.equal(word(96,22),1);
tap(tab,notes);tap('F',notes);tap(tab,ending);exit(enter);
assert.deepEqual(slots.get(48),photo);
const map=slots.get(96).slice();
open(enter,credit);exit(esc);assert.deepEqual(slots.get(96),map);
// Cancelling a restart before selecting a new assignment keeps both archives.
open('J',ending);tap(esc,164);tap('N',186);tap('N',opening);
open(enter,credit);tap('N',45);tap(enter,pick);exit(esc);
open('J',ending);exit(enter);
open(enter,credit);exit(enter);
assert.deepEqual(slots.get(48),photo);
assert.deepEqual(slots.get(96),map);
console.log('PASS: two cases, separate saves, both journals, endings, roam and archive return');
