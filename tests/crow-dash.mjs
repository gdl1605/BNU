// Run from the root with node --test tests/crow-dash.mjs .
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';

import {
  clearance,
  distanceAt,
  isHazard,
  makeCourse,
  needsDuck,
  needsTwo,
  paceAt,
  pixelsPerMetre,
  roadAt,
  stageFor,
  targetPace,
  timeAt,
} from '../viewer/crow-dash/course.js';

// Attach a read-only state probe to an in-memory test build. The production bundle has no test hooks.
function playfield(width = 1366, height = 768, data = new Map(), routeSeed = 21, hz = 60) {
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
      style: {},
      ownerDocument: document,
      children: [],
      append(...items) {
        this.children.push(...items);
        for (const item of items) if (item.id) nodes.set(item.id, item);
      },
      replaceChildren() {
        for (const item of this.children) if (item.id) nodes.delete(item.id);
        this.children = [];
      },
      removeAttribute: noop,
      getContext: () => graphics,
      querySelector: () => el,
      querySelectorAll: () => [],
      blur: noop,
      setAttribute: noop,
      addEventListener: noop,
      classList: { add: noop, remove: noop },
    };
    graphics.canvas = el;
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
    createTextNode: (textContent) => ({ textContent }),
    querySelector: (selector) => (selector === '.scores' ? getElementById('scores') : null),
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
    `
import { weatherState as climate } from './crow-dash/weather.js';
    globalThis.inspect=()=>({alt,velocity,jumps,health,mode,score,guard,duck,best,overlay,obstacles,
      runTime,stamps,stampRun,stage,issues:Number(issues),runIssues:Number(runIssues),readIssues:Number(readIssues),hurtAt,previewStamp,weather:climate(distance).kind,
      lane:lane?.id,info:challenge?.info(),edition,delivery});`;
  const code = buildSync({
    stdin: { contents: src, resolveDir: process.cwd() + '/viewer' },
    bundle: true,
    write: false,
    format: 'iife',
  }).outputFiles[0].text;
  runInNewContext(code, env);
  const key = (code, down = true, repeat = false) =>
    events[down ? 'keydown' : 'keyup']({ code, repeat, preventDefault() {} });
  const frame = () => {
    clock += 1000 / hz;
    next(clock);
  };
  return {
    key,
    frame,
    hz,
    state: env.inspect,
    draws: () => draws,
    data,
    nodes,
  };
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
test('a held key never spends the second jump, a fresh press acts now and the third is ignored', () => {
  const { state, key, draws, frame } = playfield();
  key('ArrowUp');
  for (let i = 0; i < 16; i++) frame();
  key('ArrowUp', true, true);
  assert.equal(state().jumps, 1);
  key('ArrowUp', false);
  const before = draws(),
    v = state().velocity;
  key('Space');
  assert.equal(state().jumps, 2);
  assert.ok(state().velocity > v && draws() > before);
  for (let i = 0; i < 14; i++) frame();
  assert.ok(state().alt > 120);
  const next = state().velocity;
  key('KeyW');
  assert.equal(state().velocity, next);
  assert.equal(state().jumps, 2);
  for (let i = 0; i < 40; i++) frame();
  assert.equal(state().jumps, 0);
});

test('v2 saves populate the paper, which freezes play and returns to its caller', () => {
  const data = new Map([
    ['bnu-crow-dash-stamps-v2', '15'],
    ['bnu-crow-dash-best', '5975'],
  ]);
  const { key, frame, state } = playfield(1440, 900, data);
  assert.equal(state().issues, 15);
  assert.equal(state().best, 5975);
  key('KeyB');
  assert.equal(state().overlay, 'album');
  frame();
  key('Escape');
  assert.equal(state().overlay, null);
  key('Enter');
  key('KeyB');
  const t = state().runTime;
  frame();
  assert.equal(state().runTime, t);
  key('KeyB');
  frame();
  assert.ok(state().runTime > t);
  key('KeyP');
  key('KeyB');
  key('Escape');
  assert.equal(state().overlay, 'pause');
});

// Drive only the regular keyboard handlers. Fire at fixed time offsets, never
// changing physics or moving an obstacle, even during speed and weather ramps.
function runTo({ key, frame, state, hz }, target) {
  const seen = new Set(),
    skies = new Set();
  const pending = [];
  let step = -1;
  const jump = () => {
    key('ArrowUp');
    key('ArrowUp', false);
  };
  const dive = () => key('ArrowDown'),
    stand = () => key('ArrowDown', false);
  for (let i = 0; i < hz * 300; i++) {
    const { mode, score, obstacles, runTime, weather, issues } = state();
    if (score >= target) break;
    assert.equal(mode, 'run', 'interrupted at ' + score);
    skies.add(weather);
    for (const e of obstacles) {
      if (e.step <= step || e.t > 1) continue;
      step = e.step;
      seen.add(e.kind);
      const cue = (offset, fn) => pending.push({ at: e.at + offset, fn });
      if (needsDuck(e)) {
        cue(-0.2, dive);
        cue(0.17, stand);
        if (e.kind === 'stamp' && e.site === 2) {
          cue(0.22, jump);
          cue(0.51, jump);
        }
      } else {
        if (needsTwo(e)) {
          cue(-0.6, jump);
          cue(-0.3, jump);
        } else cue(-0.355, jump);
        if (e.m > 457 && e.m < 660 && !(issues & (1 << 10))) {
          cue(0.15, dive);
          cue(0.23, stand);
        }
      }
    }
    while (pending[0]?.at <= runTime) pending.shift().fn();
    frame();
  }
  assert.ok(state().score >= target, 'stalled at ' + state().score);
  return { skies, seen };
}

for (const [width, height, hz] of [
  [1280, 800, 30],
  [1920, 1080, 60],
  [2560, 1080, 120],
])
  test('6150 m, all classic stories, no hits at ' + width + 'x' + height + ' / ' + hz + ' Hz', () => {
    const field = playfield(width, height, new Map(), hz + 3, hz);
    field.key('Enter');
    const { skies, seen } = runTo(field, 6150);
    const { stamps, stage, issues, health, guard, hurtAt } = field.state();
    assert.deepEqual(skies, new Set(['clear', 'rain', 'snow', 'night']));
    assert.equal(seen.size, 12);
    assert.equal(health, 3);
    assert.equal(guard, true);
    assert.equal(stage, 61);
    assert.ok(hurtAt < 0);
    assert.equal(stamps, 15);
    assert.equal(issues & 0x1fff, 0x1fff, 'unlocked bits ' + issues.toString(2));
    assert.equal((issues >> 13) & 255, 0, 'challenge specials require their own mode');
    assert.ok(issues >> 21, 'at least one scheduled brief');
    const ids = field.state().edition.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, 'same issue was delivered twice');
    assert.equal(Number(field.data.get('bnu-crow-dash-offline-news-v3')), 0x1fff);
    assert.equal(Number(field.data.get('bnu-crow-dash-offline-news-v4')), issues);
    const next = playfield(width, height, field.data);
    assert.equal(next.state().issues, issues);
    assert.equal(next.state().stampRun, 0);
    next.key('KeyB');
    const pages = new Set();
    for (let i = 0; i < 27; i++) {
      pages.add(next.state().previewStamp);
      next.frame();
      next.frame();
      next.key('ArrowRight');
    }
    assert.equal(pages.size, 27);
  });

test('an already read issue reappears in a fresh run, with no extra unread mark', () => {
  const data = new Map([
    ['bnu-crow-dash-news-v3', '8191'],
    ['bnu-crow-dash-read-v3', '8191'],
  ]);
  const field = playfield(1440, 900, data, 21, 30);
  const { key, state, frame, nodes } = field;
  for (let run = 0; run < 2; run++) {
    key('Enter');
    runTo(field, 55);
    assert.equal(state().delivery.id, 0);
    assert.equal(state().delivery.first, false);
    assert.equal(nodes.get('telegram').hidden, false);
    assert.equal(state().readIssues, 0x1fff);
    assert.equal(nodes.get('bookCount').textContent, '');
    assert.match(nodes.get('miniTag').textContent, /再版/);
    key('KeyB');
    assert.equal(state().previewStamp, 0);
    key('Escape');
    for (let i = 0; i < 30 * 20 && state().mode === 'run'; i++) frame();
    assert.equal(state().overlay, 'lost');
  }
  assert.equal(data.get('bnu-crow-dash-offline-read-v3'), '8191');
});

test('bag block unlocks a story, B pauses, reading persists and the next play reprints it', () => {
  const data = new Map([['bnu-crow-dash-best', '5975']]);
  for (let run = 0; run < 2; run++) {
    const { key, frame, state, nodes } = playfield(1440, 900, data, 5, 20);
    key('KeyT');
    key('Digit1');
    for (let i = 0; i < 66; i++) frame();
    key('ArrowDown');
    for (let i = 0; i < 15; i++) frame();
    key('ArrowDown', false);
    assert.equal(state().info.blocks, 1);
    assert.equal(state().info.hits, 0);
    assert.equal(state().delivery.id, 13);
    assert.equal(state().delivery.first, run === 0);
    assert.equal(!!(state().readIssues & (1 << 13)), run > 0);
    const before = state().info.remaining;
    key('KeyB');
    frame();
    assert.equal(state().info.remaining, before);
    assert.equal(state().previewStamp, 13);
    assert.equal(nodes.get('bookCount').textContent, '');
    assert.equal(Number(data.get('bnu-crow-dash-offline-read-v4')), 1 << 13);
    assert.equal(data.get('bnu-crow-dash-offline-read-v3'), '0');
    key('Escape');
    frame();
    assert.ok(state().info.remaining < before);
  }
});

test('T opens three independent challenges with persistent reports and separate scores', () => {
  const data = new Map([['bnu-crow-dash-best', '149']]);
  const { key, frame, state, nodes } = playfield(1440, 900, data, 13, 15);
  key('KeyT');
  assert.equal(state().overlay, 'trial');
  key('Escape');
  assert.equal(state().overlay, null);
  for (const [index, name] of ['angel', 'late', 'time'].entries()) {
    key('KeyT');
    key('Digit' + (index + 1));
    assert.equal(state().lane, name);
    assert.equal(state().runIssues, 0);
    key('KeyP');
    key('KeyB');
    key('Escape');
    assert.equal(state().overlay, 'pause');
    key('KeyP');
    for (let i = 0; i < 15 * 100 && state().mode === 'run'; i++) frame();
    assert.equal(state().mode, 'over');
    assert.equal(state().info.finished, true);
    assert.ok(state().runIssues >> 21, 'brief arrives even with no player actions');
    assert.equal(nodes.get('recapList').children.length, state().edition.length);
    if (name === 'late') {
      assert.equal(state().info.arrived, false);
      assert.ok(state().info.remaining <= 1e-7);
      assert.equal(data.has('bnu-crow-dash-offline-record-late-v5'), false);
    } else {
      assert.equal(state().info.arrived, true);
      assert.ok(state().runIssues & (1 << (name === 'angel' ? 15 : 20)));
      assert.equal(data.has('bnu-crow-dash-offline-record-' + name + (name === 'angel' ? '-v4' : '-v5')), true);
    }
    key('KeyB');
    key('Escape');
    assert.equal(state().overlay, 'lost');
    key('Escape');
    assert.equal(state().mode, 'ready');
    assert.equal(state().best, 149);
    assert.equal(state().runIssues, 0);
    assert.equal(Number(data.get('bnu-crow-dash-offline-news-v5')), state().issues);
    assert.equal(data.get('bnu-crow-dash-offline-news-v3'), '0');
  }
});

test('speed changes at every leg, including after 5975 m, with smooth motion and a full second of preview', () => {
  for (const leg of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 59, 60, 61, 62, 63, 64, 101, 295, 950]) {
    const m = leg * 100,
      start = timeAt(m);
    assert.equal(stageFor(m), leg);
    assert.ok(Math.abs(paceAt(start) - targetPace(leg - 1)) < 1e-8);
    assert.ok(Math.abs(paceAt(start + 1.6) - targetPace(leg)) < 1e-8);
    assert.notEqual(targetPace(leg), targetPace(leg - 1));
    for (const t of [start, start + 0.8, start + 1.6]) {
      const dt = 1e-5;
      const slope = (distanceAt(t + dt) - distanceAt(t - dt)) / (2 * dt);
      assert.ok(Math.abs(slope - paceAt(t)) < 1e-4);
      assert.ok(Math.abs(timeAt(distanceAt(t)) - t) < 1e-8);
    }
  }
  assert.ok(targetPace(62) > targetPace(22));
  assert.ok(targetPace(63) < targetPace(62));
  for (const width of [337, 442, 553, 902]) {
    const k = pixelsPerMetre(width);
    for (let m = 0; m <= 50000; m += 23) {
      const then = distanceAt(timeAt(m) + 1.05);
      assert.ok(roadAt(then, k) - roadAt(m, k) < width);
    }
  }
});

test('64 seeds keep landing space, stamp timing and the 1932 sequence under changing feedback', () => {
  const openings = new Set(),
    stampPositions = new Set();
  for (let seed = 0; seed < 64; seed++) {
    let prev,
      bias = 0;
    const intro = [],
      stamps = [],
      breaks = [],
      signs = [];
    for (const e of makeCourse(
      seed,
      (site) => site !== 2,
      0,
      () => bias,
    )) {
      if (e.m >= 8100) break;
      bias = Math.sin(e.step);
      if (e.step < 4) intro.push(e.kind);
      if (!prev) assert.ok(e.at >= 1.5 && e.at <= 2.3);
      else {
        const gap = e.at - prev.at;
        assert.ok(gap >= clearance(prev, e) - 1e-7);
        if (needsTwo(prev) || needsTwo(e)) assert.ok(gap >= 1.1);
        if (prev.kind === 'lunch') assert.ok(gap >= 2.89);
        if (prev.kind === 'stamp' && prev.site === 2) assert.ok(gap >= 2.05);
      }
      if (e.recess) {
        assert.ok(e.at - e.recess > 3.3);
        assert.ok(e.recess > prev.at);
        breaks.push(e.m);
      }
      if (e.kind === 'stamp' && e.m < 1200) {
        stamps.push(e.site);
        if (!e.site) stampPositions.add(e.m);
        assert.equal(Math.floor(e.m / 100) % 4, e.site);
      }
      if (e.kind === 'sign' && e.m < 2200) signs.push(e.site);
      prev = e;
    }
    assert.deepEqual(stamps, [0, 1, 2, 3, 2, 2]);
    assert.deepEqual(signs, [0, 1, 2]);
    assert.equal(breaks.length, 6);
    openings.add(intro.join('/'));
  }
  assert.ok(openings.size >= 16);
  assert.ok(stampPositions.size > 3);
});

test('long streaks generate denser waves than recovery for the same route seeds', () => {
  const total = (bias) => {
    let count = 0;
    for (let seed = 0; seed < 24; seed++) {
      for (const e of makeCourse(
        seed,
        () => true,
        4000,
        () => bias,
      )) {
        if (e.m > 7200) break;
        if (isHazard(e)) count++;
      }
    }
    return count;
  };
  assert.ok(total(1) > 1.1 * total(-1));
});


test('V5 archives preserve the top historical issue and project old V4 bits safely', () => {
  const data=new Map([['bnu-crow-dash-news-v4','134217727'],['bnu-crow-dash-read-v4','8191'],
    ['bnu-crow-dash-news-v5',String((1n<<32n)|(1n<<31n))]]);
  const field=playfield(1366,768,data);
  field.key('KeyB');
  assert.equal(field.state().issues, Number((1n<<32n)|(1n<<31n)|134217727n));
  assert.equal(data.get('bnu-crow-dash-offline-news-v4'),'134217727');
  assert.equal(data.get('bnu-crow-dash-offline-news-v3'),'8191');
  assert.ok(field.nodes.has('story32'));
});

test('offline edition imports old scores and writes only to its own namespace', () => {
  const legacy = [
    ['bnu-crow-dash-best', '1234'],
    ['bnu-crow-dash-stamps-v2', '3'],
    ['bnu-crow-dash-nickname-v5', 'online-only'],
  ];
  const data = new Map(legacy);
  const field = playfield(390, 520, data);
  assert.equal(field.state().best, 1234);
  assert.equal(field.state().stamps, 3);
  assert.equal(data.get('bnu-crow-dash-offline-best'), '1234');
  assert.equal(data.has('bnu-crow-dash-offline-nickname-v5'), false);
  field.key('KeyB');
  assert.deepEqual([...data].filter(([k]) => !k.startsWith('bnu-crow-dash-offline-')), legacy);
  data.set('bnu-crow-dash-best', '9999');
  assert.equal(playfield(390, 520, data).state().best, 1234);
});

test('offline edition ships without registration or score services', () => {
  const page = readFileSync('viewer/index.html', 'utf8');
  assert.match(page, /<title>快跑鸦-离线版<\/title>/);
  assert.match(page, /id="saveOffline"/);
  assert.doesNotMatch(page, /rankPanel|rankHome|rankNick|rankResult|取个鸦名|鸦籍名册/);
  const { outputFiles, metafile } = buildSync({
    entryPoints: ['viewer/main.js'], bundle: true, minify: true, write: false,
    format: 'esm', target: 'es2022', metafile: true,
  });
  assert.equal(outputFiles.length, 1);
  const bundle = outputFiles[0].text;
  assert.doesNotMatch(bundle, /chatgpt\.site|\/api\/|requestTicket|fetchBoard|nickname-v5/);
  assert.equal(Object.values(metafile.outputs)[0].imports.length, 0);
});
