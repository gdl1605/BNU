// Weather lives in world distance. Nothing runs on its own clock or changes collision timing.
import { W, G, pen, box, dot, cross, oval, mod, clamp, place } from './art.js';

const { floor, round, min, max, sin, cos, PI } = Math;
const white = '#ffffff';
const seasons = ['rain', 'snow', 'night', 'snow', 'rain', 'night', 'rain', 'night', 'snow'];
const names = { clear: '晴天', rain: '夏日暴雨', snow: '冬日初雪', night: '月下京师' };
const ease = (v) => v * v * (3 - 2 * v);

export function weatherState(distance) {
  const section = floor(distance / 400) - 1;
  const local = distance - (section + 1) * 400;
  const end = 320 + [0, 20, -12, 8, -28, 22][mod(section, 6)];
  const kind = section < 0 || local >= end ? 'clear' : seasons[section % seasons.length];
  const amount = kind === 'clear' ? 0 : ease(clamp(min(local, end - local) / 56, 0, 1));
  return {
    kind,
    name: names[kind],
    amount,
    distance,
    cloudAlpha: 1 - amount * (kind === 'snow' ? 0.78 : 1),
    streetAlpha: 0.71 + amount * (kind === 'snow' ? 0.15 : 0.22),
  };
}

// Sample the pre-rendered campus once per resize so snow sits exactly on its
// parapets, lamps and treetops. The scan never occurs in the animation loop.
let snowLine = null;
export function buildSnowLine(street) {
  const { width: w, height: h } = street;
  const ink = street.getContext('2d').getImageData(0, 0, w, h).data;
  snowLine = document.createElement('canvas');
  snowLine.width = w;
  snowLine.height = h;
  const ctx = snowLine.getContext('2d');
  ctx.fillStyle = white;
  for (let x = 0; x < w; x++) {
    for (let y = 1; y < h - 6; y++) {
      if (ink[(y * w + x) * 4 + 3] < 120) continue;
      const depth = 2 + (((x * 19) >> 7) % 3);
      ctx.fillRect(x, y - depth + 1, 1, depth);
      if (x % 61 === 11) ctx.fillRect(x, y, 1, 4);
      break;
    }
  }
}

// Fixed seeds allow repeatable weather, including after a pause or replay.
let seed = 1902;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const motes = Array.from({ length: 192 }, () => ({
  a: random(),
  b: random(),
  c: random(),
  d: random(),
  phase: random() * 2 * PI,
}));

function repeat(period, offset, pad, draw) {
  for (let x = -round(mod(offset, period)) - pad; x < W + pad; x += period) draw(x);
}

// A bank has an angular contour and a thin, broken edge. The upper margin
// remains light for the score, route and other HUD text.
function bank(row, offset, top, cloud, rim) {
  const period = 336;
  repeat(period, offset, 0, (x) => {
    for (let i = 0; i < 28; i++) {
      const wave =
        sin((i * PI) / 7 + row) + 0.67 * cos(((i + row) * PI) / 3.5) + 0.48 * sin((i * PI) / 2);
      const depth = 21 + round(wave * 3) * 2;
      const left = x + i * 12;
      box(left, top, 12, depth, cloud);
      if ((i + row) % 5 !== 0) box(left, top + depth, 12, 2, rim);
    }
    box(x + 47, top + 33, 29, 2, cloud);
    box(x + 80, top + 33, 6, 2, cloud);
    box(x + 233, top + 37, 35, 2, rim);
  });
}
function stormSky(t, travel) {
  box(-3, -3, W + 6, G + 11, '#cdcdcd');
  box(-3, -3, W + 6, 111, '#e7e7e7');
  bank(1, travel * 0.047 + t * 13, 103, '#a5a5a5', '#b3b3b3');
  bank(3, travel * 0.064 + t * 22, 88, '#888888', '#969696');
  bank(5, travel * 0.019 + t * 11, 77, '#c5c5c5', '#c5c5c5');
  // Overlapping mist at the skyline.
  box(-3, G - 144, W + 6, 27, '#d8d8d8');
  box(-3, G - 117, W + 6, 118, '#e3e3e3');
  box(-3, G - 28, W + 6, 28, '#bebebe');
}

function snowSky(t, travel) {
  box(-3, -3, W + 6, G + 20, '#d4d4d4');
  box(-3, -3, W + 6, 109, '#eeeeee');
  bank(2, travel * 0.02 + t * 2, 84, '#ececec', '#eeeeee');
  const x = round(W * 0.806 + 5 * cos(t * 0.18)),
    y = round(G * 0.47);
  oval(x, y, 22, 22, '#dfdfdf');
  oval(x, y, 17, 17, '#f1f1f1');
  oval(x, y, 13, 13, white);
  repeat(286, travel * 0.03, 0, (x) => {
    box(x + 20, y + 7, 49, 2, '#ebebeb');
    box(x + 43, y + 10, 54, 2, '#ebebeb');
    box(x + 156, y - 14, 28, 2, '#ebebeb');
  });
  // Distant hills are deliberately much paler than even a faraway obstacle.
  repeat(288, travel * 0.05, 0, (x) => {
    for (let i = 0; i < 36; i++) {
      const y = G - 68 + round((sin((i * PI) / 9) + 0.5 * sin((i * PI) / 3.6)) * 7) * 3;
      box(x + 8 * i, y, 8, G - y, '#ededed');
      box(x + 8 * i, y, 8, 3, white);
    }
  });
  box(-3, G - 31, W + 6, 35, white);
}
function moonSky(t, travel) {
  // The header rests on a silver cloud bank above an indigo-value night.
  box(-3, -3, W + 6, 100, '#dddddd');
  box(-3, 91, W + 6, G - 90, '#5c5c5c');
  box(-3, G - 126, W + 6, 32, '#737373');
  box(-3, G - 94, W + 6, 30, '#929292');
  box(-3, G - 64, W + 6, 44, '#ababab');
  box(-3, G - 28, W + 6, 28, '#cbcbcb');
  bank(5, travel * 0.015 + t * 3, 84, '#aeaeae', '#898989');
  bank(6, travel * 0.023 + t * 2, 73, '#dddddd', '#dddddd');
  const x = round(W * 0.788 + 7 * sin(t * 0.1)),
    y = round(G * 0.465);
  for (let i = 0; i < min(95, W / 10); i++) {
    const p = motes[i],
      sx = mod(W * p.a - travel * 0.014, W),
      sy = 115 + p.b * max(1, G - 154);
    if (Math.abs(sx - x) < 29 && Math.abs(sy - y) < 29) continue;
    const c = sin(t * 1.5 + p.phase) > 0.12 ? white : '#b8b8b8';
    if (i % 11 === 4) cross(sx, sy, 2, c);
    else if (i % 5 === 1) box(sx, sy, 2, 2, c);
    else dot(sx, sy, c);
  }
  oval(x, y, 26, 26, '#707070');
  oval(x, y, 20, 20, '#858585');
  oval(x, y, 16, 16, '#d9d9d9');
  oval(x, y, 15, 15, white);
  box(x + 4, y - 10, 4, 3, '#e3e3e3');
  box(x + 7, y - 7, 3, 2, '#e3e3e3');
  box(x - 9, y + 4, 4, 4, '#e3e3e3');
  box(x - 5, y + 6, 3, 3, '#e3e3e3');
  // Only one shooting star crosses the evening every few seconds.
  const f = mod(t, 5.7) / 0.85;
  if (f < 1) {
    const sx = W * (0.36 - 0.28 * f),
      sy = 112 + f * 47;
    for (let i = 1; i < 8; i++) box(sx + 5 * i, sy - i * 2, 4, 1, i < 4 ? white : '#999999');
    cross(sx, sy, 2, white);
  }
}
export function paintSky(weather, t, travel) {
  const { kind, amount } = weather;
  if (!amount) return;
  pen.save();
  pen.globalAlpha = amount;
  if (kind === 'rain') stormSky(t, travel);
  if (kind === 'snow') snowSky(t, travel);
  if (kind === 'night') moonSky(t, travel);
  pen.restore();
}

function rain(t, travel, amount) {
  // Pools follow the pavement, with a separate loop for impact rings.
  pen.globalAlpha = 0.8 * amount;
  repeat(267, travel, 0, (x) => {
    for (let j = 0; j < 3; j++) {
      const a = x + 37 + j * 77,
        b = G - [8, 18, 5][j];
      const w = 22 + j * 4;
      box(a - w, b, w * 2, 2, '#888888');
      box(a - w + 7, b + 2, 2 * w - 18, 1, '#a8a8a8');
      box(a - w + 5, b, w - 3, 1, white);
      box(a + w - 10, b, 6, 1, white);
      const u = mod(t * 2.1 + j * 0.37, 1),
        r = 2 + round(u * 9);
      box(a - r, b - 2, 2 * r, 1, white);
      box(a - r - 2, b - 1, 2, 1, white);
      box(a + r, b - 1, 2, 1, white);
      if (u < 0.5) {
        box(a - r, b - 3 - round(sin(u * PI * 2) * 4), 1, 2, '#848484');
        box(a + r, b - 3 - round(sin(u * PI * 2) * 3), 2, 1, white);
      }
    }
  });
  const n = min(192, round(W * 0.225));
  const gust = sin(t * 1.3);
  for (let i = 0; i < n; i++) {
    const p = motes[i];
    const y = mod(p.b * G + t * (192 + 155 * p.c), G);
    if (y < 44 || (y < 105 && p.c < 0.66)) continue;
    const x = mod(p.a * W - travel * (0.19 + p.d * 0.27) - t * 32 + gust * 6, W);
    const c = i % 3 ? '#787878' : white;
    pen.globalAlpha = amount * (y < 102 ? 0.15 : 0.62);
    const n = 3 + floor(p.d * 4);
    for (let k = 0; k < n; k++) box(x + k, y - k * 2, 1, 3, c);
    if (y >= G - 5) {
      box(x - 3, G - 3, 2, 1, c);
      box(x + 4, G - 4, 2, 1, c);
    }
  }
}
function winter(t, travel, w) {
  pen.globalAlpha = w.amount;
  if (snowLine) {
    const offset = round(mod((W * w.distance) / 100, snowLine.width));
    place(snowLine, -offset, G - 148);
    if (snowLine.width - offset < W) place(snowLine, snowLine.width - offset, G - 148);
  }
  repeat(221, travel * 0.62, 0, (x) => {
    for (let j = 0; j < 4; j++) {
      const a = x + j * 53 + 19,
        b = G - 20;
      const h = 4 + ((j * 7) % 5);
      box(a - 19, b, 40, 2, '#cccccc');
      box(a - 20, b - 5, 42, 5, white);
      box(a - 13, b - h, 28, h, white);
      box(a - 6, b - h - 2, 12, 2, white);
      box(a - 15, b, 24, 1, '#e0e0e0');
    }
  });
  for (let i = 0; i < min(156, round(0.17 * W)); i++) {
    const p = motes[i];
    const x = mod(p.a * W - travel * (0.06 + p.c * 0.22) + sin(t * (1.1 + p.b) + p.phase) * 7, W);
    const y = mod(p.b * G + t * (19 + 34 * p.c), G);
    if (y < 44) continue;
    pen.globalAlpha = w.amount * (y < 110 ? 0.58 : 1);
    if (i % 11 === 0) {
      cross(x, y + 1, 2, '#acacac');
      cross(x, y, 2, white);
    } else if (i % 4 === 0) dot(x, y, white);
    else box(x, y, 2, 2, white);
  }
}
function evening(t, travel, amount) {
  // Floating pinlights dim gently instead of blinking on and off.
  for (let i = 0; i < min(31, W / 28); i++) {
    const p = motes[i];
    const x = mod(p.a * W - travel * (0.11 + 0.07 * p.c) + 6 * sin(t * 0.85 + p.phase), W);
    const y = G - 39 - 58 * p.b + 8 * cos(t * 1.3 + p.phase);
    const a = 0.5 + 0.46 * sin(t * 2 + p.phase);
    pen.globalAlpha = 0.36 * amount * a;
    cross(x, y, 3, white);
    pen.globalAlpha = amount * a;
    box(x, y, 2, 2, white);
  }
}
export function paintAir(weather, t, travel) {
  const { kind, amount } = weather;
  if (!amount) return;
  pen.save();
  if (kind === 'rain') rain(t, travel, amount);
  if (kind === 'snow') winter(t, travel, weather);
  if (kind === 'night') evening(t, travel, amount);
  pen.restore();
}
