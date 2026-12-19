// Run from the root with node --test tests/crow-dash.mjs .
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';

// Attach a read-only state probe to an in-memory test build. The production bundle has no test hooks.
function playfield(width = 1366, height = 768) {
  const events = {},
    nodes = new Map(),
    data = new Map();
  let clock = 0,
    next,
    draws = 0;
  function element(id = '') {
    const noop = () => {};
    const graphics = new Proxy(
      {
        drawImage() {
          if (id === 'world') draws++;
        },
        createImageData(w, h) {
          return { data: new Uint8ClampedArray(w * h * 4) };
        },
        getImageData(x, y, w, h) {
          return this.createImageData(w, h);
        },
      },
      { get: (target, name) => target[name] ?? noop },
    );
    const el = {
      width: 32,
      height: 24,
      clientWidth: width,
      clientHeight: height,
      dataset: {},
      getContext: () => graphics,
      querySelector: () => el,
      querySelectorAll: () => [],
      blur: noop,
      addEventListener: noop,
      classList: { add: noop, remove: noop },
    };
    el.firstElementChild = el;
    return el;
  }
  const getElementById = (id) => {
    if (!nodes.has(id)) nodes.set(id, element(id));
    return nodes.get(id);
  };
  const document = {
    getElementById,
    createElement: () => element(),
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const window = { addEventListener: (name, f) => (events[name] = f) };
  const localStorage = { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) };
  const math = Object.create(Math);
  let seed = 21;
  math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const env = {
    document,
    window,
    localStorage,
    HTMLElement: class {},
    Math: math,
    performance: { now: () => clock },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (f) => {
      next = f;
    },
  };
  const src =
    readFileSync('viewer/main.js', 'utf8') +
    '\nglobalThis.inspect=()=>({alt,health,mode,zone,score,guard,duck,best,overlay,obstacles,runTime});';
  const code = buildSync({
    stdin: { contents: src, resolveDir: process.cwd() + '/viewer' },
    bundle: true,
    write: false,
    format: 'iife',
  }).outputFiles[0].text;
  runInNewContext(code, env);
  const key = (code, down = true) => events[down ? 'keydown' : 'keyup']({ code, preventDefault() {} });
  const frame = () => {
    clock += 1000 / 60;
    next(clock);
  };
  return { key, frame, state: env.inspect, draws: () => draws };
}
test('ArrowUp draws a jump before the next animation callback, Down dives, release stands, pause freezes', () => {
  const { key, frame, state, draws } = playfield();
  const count = draws();
  key('ArrowUp');
  assert.ok(state().alt > 0 && draws() > count);
  key('ArrowUp', false);
  for (let i = 0; i < 9; i++) frame();
  key('ArrowDown');
  for (let i = 0; i < 9; i++) frame();
  assert.equal(state().alt, 0);
  assert.equal(state().duck, true);
  key('ArrowDown', false);
  assert.equal(state().duck, false);
  key('Space');
  assert.ok(state().alt > 0);
  key('KeyP');
  const { runTime } = state();
  frame();
  assert.equal(state().runTime, runTime);
  key('KeyP');
  frame();
  assert.ok(state().runTime > runTime);
});
test('misses end the run, W immediately retries and keeps the record', () => {
  const { key, frame, state } = playfield();
  key('Enter');
  for (let i = 0; i < 600; i++) frame();
  assert.equal(state().overlay, 'lost');
  const score = state().score;
  assert.ok(score > 0);
  key('KeyW');
  assert.equal(state().best, score);
  assert.equal(state().health, 3);
  assert.ok(state().alt > 0);
});
for (const [w, h] of [
  [1280, 800],
  [1920, 1080],
  [2560, 1080],
])
  test('Full-speed course ' + w + 'x' + h + ', including swoops, droppings and bell', () => {
    const { key, frame, state } = playfield(w, h);
    const seen = new Set(),
      zones = new Set();
    let last = -1;
    key('Enter');
    for (let i = 0; i < 60 * 150; i++) {
      const { obstacles, duck, zone } = state();
      zones.add(zone);
      if (duck && obstacles.every((o) => o.kind !== 'low' || Math.abs(o.t) > 0.44))
        key('ArrowDown', false);
      const e = obstacles.find((o) => o.step > last);
      if (e && e.t < 0.365) {
        seen.add(e.kind);
        last = e.step;
        if (e.kind === 'low') key('ArrowDown');
        else {
          key('ArrowUp');
          key('ArrowUp', false);
        }
      }
      frame();
    }
    assert.equal(state().health, 3);
    assert.equal(state().guard, true);
    assert.equal(seen.size, 5);
    assert.equal(zones.size, 4);
    assert.ok(state().score > 1900);
  });
