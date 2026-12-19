// Run from the root with node --test tests/crow-dash.mjs .
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';

// Attach a read-only state probe to an in-memory test build. The production bundle has no test hooks.
function playfield(width = 1366, height = 768, data = new Map(), routeSeed = 21) {
  const events = {},
    nodes = new Map();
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
      setAttribute: noop,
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
  let seed = routeSeed;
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
    '\nglobalThis.inspect=()=>({alt,health,mode,zone,score,guard,duck,best,overlay,obstacles,runTime,stamps,visited,stampRun,sceneId,stage,speed,scale});';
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
  return { key, frame, state: env.inspect, draws: () => draws, data, nodes };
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
      if (duck && obstacles.every((o) => !needsDown(o) || Math.abs(o.t) > 0.4)) key('ArrowDown', false);
      const e = obstacles.find((o) => o.step > last);
      if (e && e.t < 0.365) {
        seen.add(e.kind);
        last = e.step;
        if (needsDown(e)) key('ArrowDown');
        else {
          key('ArrowUp');
          key('ArrowUp', false);
        }
      }
      frame();
    }
    assert.equal(state().health, 3);
    assert.equal(state().guard, true);
    assert.equal(state().stamps, 15);
    assert.equal(state().stage, 6);
    assert.equal(seen.size, 8);
    assert.equal(zones.size, 4);
    assert.ok(state().score > 1900);
  });

function needsDown(e) {
  return e.kind === 'low' || e.kind === 'flock' || (e.kind === 'stamp' && e.site === 2);
}
test('all four keepsakes persist across reloads; the album pauses the game and returns to its caller', () => {
  const data = new Map(),
    world = playfield(1440, 900, data),
    { state, key, frame } = world;
  key('KeyB');
  assert.equal(state().overlay, 'album');
  key('Escape');
  assert.equal(state().overlay, null);
  key('Enter');
  let last = -1;
  const first = [];
  while (state().score < 400) {
    const { mode, obstacles, duck } = state();
    assert.equal(mode, 'run');
    if (duck && obstacles.every((e) => !needsDown(e) || Math.abs(e.t) > 0.4)) key('ArrowDown', false);
    const e = obstacles.find((e) => e.step > last);
    if (e && e.t < 0.36) {
      last = e.step;
      if (e.kind === 'stamp') first.push([e.site, state().zone]);
      if (needsDown(e)) key('ArrowDown');
      else {
        key('ArrowUp');
        key('ArrowUp', false);
      }
    }
    frame();
  }
  assert.deepEqual(first, [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
  ]);
  assert.equal(state().stampRun, 15);
  assert.equal(state().health, 3);
  assert.equal(state().visited, 15);
  assert.equal(state().sceneId, 3);
  key('KeyB');
  const t = state().runTime;
  frame();
  assert.equal(state().runTime, t);
  key('Escape');
  frame();
  assert.ok(state().runTime > t);
  key('KeyP');
  key('KeyB');
  key('Escape');
  assert.equal(state().overlay, 'pause');
  const again = playfield(1440, 900, data);
  assert.equal(again.state().stamps, 15);
  assert.equal(again.state().stampRun, 0);
});

import {
  distanceAt,
  makeCourse,
  paceAt,
  pixelsPerMetre,
  stageFor,
  timeAt,
} from '../viewer/crow-dash/course.js';

test('speed ramps preserve distance, reaction time and the position of approaching hazards', () => {
  for (const [index, metres] of [100, 200, 300, 400, 600, 800].entries()) {
    const start = timeAt(metres);
    assert.equal(stageFor(metres), index + 1);
    assert.equal(paceAt(start), 10 + 2 * index);
    assert.equal(paceAt(start + 1.61), 12 + 2 * index);
    for (const t of [start, start + 0.8, start + 1.6]) {
      const dt = 1e-5;
      const slope = (distanceAt(t + dt) - distanceAt(t - dt)) / (2 * dt);
      assert.ok(Math.abs(slope - paceAt(t)) < 1e-4);
      assert.ok(Math.abs(timeAt(distanceAt(t)) - t) < 1e-8);
    }
  }
  for (const width of [337, 442, 553, 902]) {
    assert.ok(width / (pixelsPerMetre(width) * paceAt(120)) >= 1.05 - 1e-9);
  }
});

test('varied openings, landing room and exactly one stamp per 100 m across 64 seeds', () => {
  const openings = new Set();
  for (let seed = 0; seed < 64; seed++) {
    let previous,
      stamps = 0;
    const intro = [];
    for (const event of makeCourse(seed)) {
      const { kind, m, at, step, site } = event;
      if (m >= 3200) break;
      if (step < 4) intro.push(kind);
      if (!previous) {
        assert.ok(at >= 1.5 && at <= 2.3);
        assert.ok(['cone', 'rail', 'poop'].includes(kind));
      } else {
        const gap = at - previous.at;
        assert.ok(gap >= 0.85 - 1e-9);
        if (['pair', 'flock'].includes(previous.kind)) assert.ok(gap >= 0.98 - 1e-9);
      }
      if (kind === 'pair') assert.ok(m >= 100);
      if (kind === 'flock') assert.ok(m >= 200);
      if (kind === 'stamp') {
        assert.equal(Math.floor(m / 100), stamps);
        assert.equal(site, stamps % 4);
        assert.ok(m % 100 >= 38 && m % 100 <= 62);
        stamps++;
      }
      previous = event;
    }
    assert.equal(stamps, 32);
    openings.add(intro.join('/'));
  }
  assert.ok(openings.size >= 16);
});
test('a second lap offers only missed stamps and the high-speed course keeps landing space', () => {
  for (let seed = 0; seed < 96; seed++) {
    let prev = null;
    const seals = [];
    for (const e of makeCourse(seed, (id) => id !== 2)) {
      if (e.m >= 1200) break;
      if (e.kind === 'stamp') seals.push(e.site);
      if (prev) {
        const doubled = [prev.kind, e.kind].some((k) => k === 'pair' || k === 'flock');
        assert.ok(e.at - prev.at >= (doubled ? 0.98 : 0.85) - 1e-8);
      }
      prev = e;
    }
    assert.deepEqual(seals, [0, 1, 2, 3, 2, 2]);
  }
});
