// Run from the repository root with node viewer/muduo/tests/records.mjs.
import assert from 'node:assert/strict';
import {record, loadRecord, saveRecord, loadArchive, exportRecords, importRecords} from '../web/records.js';

const seat='bnu.muduo-echo.seat.save.v5', north='bnu.muduo-echo.north.save.v6';
const old='bnu.muduo-echo.case1.save.v1', fallback='bnu.muduo-echo.seat.save.v2';
const data=new Map();
let blocked;
Object.defineProperty(globalThis,'localStorage',{configurable:true, value:{
  getItem:key=>data.get(key)??null,
  setItem(key,value){if(key===blocked) throw Error('quota'); data.set(key,value);},
  removeItem:key=>data.delete(key)
}});

// Little-endian progress structs captured from the two engine replays.
function bytes(...words) {
  const b=new Uint8Array(words.length*4), view=new DataView(b.buffer);
  words.forEach((v,i)=>view.setInt32(i*4,v,true));
  return b;
}
const opening=bytes(0x53454132,0,0,2,0,0,0,0,0,0,1<<30,0);
const credit=bytes(0x53454132,0,5,10,0,0,0,1,63,63,0x7fffffff,4159);
const ending=bytes(0x4e4f5236,18,0,0,0,4,15,7,0,0,7,15,0,0,0,1,2,3,0,15,2,3,1,0);
const asJSON=b=>JSON.stringify([...b]);

data.set(old,'untouched');
data.set(seat+'.revisit',asJSON(credit));
assert.equal(record('seat').status,'待调查');
assert.equal(record('north').review,null);
assert.throws(exportRecords);
assert.equal(loadRecord(76),null);
assert.equal(saveRecord(76,new Uint8Array(76)),0);

// A corrupt current slot must not hide a valid historical one.
data.set(seat,'bad json');
data.set(fallback,asJSON(credit));
assert.equal(record('seat').status,'已结案');
assert.equal(saveRecord(48,opening),1);
assert.equal(record('seat').status,'调查中');
assert.equal(record('seat').review.ending,'补上的名字');
assert.deepEqual(loadArchive(48),credit);
assert.equal(data.get(fallback),asJSON(credit));
assert.equal(data.get(old),'untouched');
assert.equal(data.get(seat+'.revisit'),asJSON(credit));

assert.equal(saveRecord(96,ending),1);
assert.equal(record('north').status,'已结案');
assert.match(JSON.stringify(record('north').review),/第九只箱/);
const other=ending.slice();
other[11*4]=7; // Only three versos read.
other[13*4]=1; // Mail the card to the teacher.
saveRecord(96,other);
assert.equal(record('north').review.ending,'下一堂课');
assert.doesNotMatch(JSON.stringify(record('north').review),/第九只箱/);

const backup=exportRecords();
data.clear();
assert.equal(importRecords(backup),2);
assert.deepEqual(loadRecord(48),opening);
assert.deepEqual(loadArchive(48),credit);
assert.deepEqual(loadRecord(96),other);
assert.equal(exportRecords(),backup);

const partial=JSON.parse(backup);
delete partial.saves.seat;
assert.equal(importRecords(JSON.stringify(partial)),1);
assert.deepEqual(loadRecord(48),opening);
const malformed=JSON.parse(backup);
malformed.saves.north.current[8]=9; // Invalid role.
saveRecord(48,credit);
const before=[...data];
assert.throws(()=>importRecords(JSON.stringify(malformed)));
assert.deepEqual([...data],before);
blocked=north;
assert.throws(()=>importRecords(backup));
assert.deepEqual([...data],before);
blocked=seat+'.closed';
assert.equal(saveRecord(48,opening),0);
assert.deepEqual(loadRecord(48),credit);

delete globalThis.localStorage;
assert.equal(record('seat').status,'待调查');
assert.equal(saveRecord(48,opening),0);
console.log('PASS archive compatibility, endings, replay, import validation and rollback');
