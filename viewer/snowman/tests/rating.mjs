import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../rating.js');
const {grade,tenths,record,limits}=Rating;
assert.equal(limits.length,15);
for (const [i,[three,two]] of limits.entries()){
  assert(three<two);
  assert.equal(grade(i,three),3);
  assert.equal(grade(i,tenths(three+.001)),2);
  assert.equal(grade(i,two),2);
  assert.equal(grade(i,two+.1),1);
  assert.equal(grade(i,3600),1);
  assert.equal(grade(i,tenths(three+Number.EPSILON*100)),3);
}
const old={time:40,found:0};
const faster=record(old,{time:29.9,found:3});
assert.deepEqual(faster,{time:29.9,found:3,least:0});
assert.deepEqual(record(faster,{time:34,found:1}),faster);
assert.equal(record(faster,{time:29.9,found:1}).found,1);
assert.equal(tenths(5.00001),5.1);
console.log('PASS: thresholds, ties and v1 best records');
