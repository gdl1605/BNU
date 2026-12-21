import {
  ZONE_METRES,
  distanceAt,
  paceAt,
  stageFor,
  speedFactor,
  timeAt,
  roadAt,
  scaleAt,
  isHazard,
  makeCourse,
  pixelsPerMetre,
} from './crow-dash/course.js';
import { drawStamp, drawSecret } from './crow-dash/eggArt.js';
import { pressArt } from './crow-dash/pressArt.js';
import { stories as originalStories } from './crow-dash/stories.js';
import { weatherState } from './crow-dash/weather.js';
import { sfx } from './crow-dash/sound.js';
import {
  $,
  screen,
  pen,
  ink,
  dark,
  grey,
  mid,
  paper,
  dot,
  line,
  box,
  place,
  oval,
  cross,
  lives,
  icon,
  paintScore,
  paintHi,
  logo,
  samples,
  boys,
  cone,
  mess,
  bomb,
  gift,
  rail,
  crowAt,
  W,
  H,
  G,
  px,
  use,
  graduateCrows,
  scenery,
  stops,
  type,
  resizeWorld,
  mod,
  clamp,
} from './crow-dash/art.js';
import { createAngel } from './crow-dash/angel.js';
import { setupRace } from './crow-dash/race.js';
import { createLate } from './crow-dash/late.js';
import { rankNames, onlineRank, normalizeNick, requestTicket, sendResult, fetchBoard, rowScore } from './crow-dash/rank.js';
import { createBonus } from './crow-dash/bonus.js';
import { extraStories, extraArt } from './crow-dash/extraPress.js';
const stories = [...originalStories, ...extraStories];
const isBrief = (id) => id >= 21 && id <= 26;
const bitOf = (id) => 1n << BigInt(id);
const readBits = (key) => {
  try { return BigInt(readVal(key, '0')) & ((1n << BigInt(stories.length)) - 1n); } catch { return 0n; }
};
const { abs, floor, round, min, max, cos, sin, PI } = Math;

let mode = 'ready',
  overlay = null,
  clock = 0,
  runTime = 0,
  travel = 0,
  speed = 0,
  score = 0,
  best = 0,
  lastScore = 0;
let health = 3,
  guard = false,
  duck = false,
  alt = 0,
  velocity = 0,
  buffer = 0,
  hitTime = 0,
  notice = '',
  noticeTime = 0,
  zone = 0,
  shaking = 0,
  reason = '',
  isRecord = false;
let obstacles = [],
  effects = [],
  course = null,
  scale = 18.5,
  distance = 0,
  stage = 0,
  stampRun = 0;
let albumReturn = null,
  previewStamp = 0,
  previewClock = 0;

const readVal = (k, v) => {
  try {
    return localStorage.getItem('bnu-crow-dash-' + k) ?? v;
  } catch {
    return v;
  }
};
function saveVal(k, v) {
  try {
    localStorage.setItem('bnu-crow-dash-' + k, String(v));
  } catch {}
}
let stamps = Number(readVal('stamps-v2', '0')) & 15;
let visited = (Number(readVal('visited-v2', '1')) & 15) | 1 | stamps;
let issues =
  readBits('news-v5') | readBits('news-v4') | readBits('news-v3') | BigInt(stamps);
let readIssues = (readBits('read-v3') | readBits('read-v4') | readBits('read-v5')) & issues;
let latest = -1,
  runIssues = 0n,
  pressUntil = -1,
  signs = 0,
  jumps = 0,
  streak = 0,
  hurtAt = -100;
let flap = 0,
  explained = false;
// Separate a permanent collection from each run's delivery queue. Existing
// V2 stamps and V3 issue/read bits never need to be cleared or re-numbered.
let dispatchQueue = [],
  edition = [],
  delivery = null,
  nextBrief = 0,
  nextDispatch = 0;
let section = 'all',
  visibleIssues = [],
  lastArtFrame = -1;
const issueMask = (1n << BigInt(stories.length)) - 1n;
const v4Mask = (1n << 27n) - 1n;
const baseMask = (1n << BigInt(originalStories.length)) - 1n;
const has = (mask, id) => !!(BigInt(mask) & bitOf(id));
const count = (mask) => stories.filter((_, i) => has(mask, i)).length;
function commitPaper() {
  issues |= (readBits('news-v5') | readBits('news-v4') | readBits('news-v3')) & issueMask;
  readIssues |= (readBits('read-v5') | readBits('read-v4') | readBits('read-v3')) & issues;
  saveVal('news-v5', issues);
  saveVal('read-v5', readIssues);
  saveVal('news-v4', issues & v4Mask);
  saveVal('read-v4', readIssues & v4Mask);
  saveVal('news-v3', issues & baseMask);
  saveVal('read-v3', readIssues & baseMask);
  refreshBook();
}
function resetPaper() {
  runIssues = 0n;
  edition = [];
  dispatchQueue = [];
  delivery = null;
  latest = -1;
  nextBrief = 20 + Math.random() * 7;
  nextDispatch = 0;
  lastArtFrame = -1;
  $('telegram').hidden = true;
}
function refreshBook() {
  graduateCrows(stamps === 15);
  const unread = count(issues & ~readIssues);
  $('bookCount').textContent = unread || '';
  $('viewBook').textContent = unread ? '翻阅校园鸦报 · ' + unread + ' 篇未读' : '翻阅校园鸦报';
  $('openBook').ariaLabel = '校园鸦报，' + unread + ' 篇未读';
  $('collectionCount').textContent = '已收录 ' + count(issues) + ' / ' + stories.length;
  $('currentEdition').textContent = '本局 ' + edition.length;
  $('onlyUnread').textContent = '未读 ' + unread;
  $('currentEdition').disabled = !edition.length;
  $('onlyUnread').disabled = !unread && section !== 'unread';
  use($('bookIcon'), () => {
    box(2, 0, 16, 15);
    box(0, 3, 2, 11);
    box(4, 2, 12, 11, paper);
    box(5, 3, 10, 2);
    box(5, 6, 4, 4);
    box(10, 6, 5, 1);
    box(10, 8, 5, 1);
    box(5, 11, 10, 1);
  });
}
function renderVignette(canvas, id, time) {
  use(canvas, () => {
    pen.save();
    if (id < 4) drawSecret(id, 70, 33, mod(time, 2));
    else if (id < 13) pressArt(id, 70, 33, time);
    else extraArt(pen, id, time % 4);
    pen.restore();
  });
}
function picture(id, t) {
  renderVignette($('souvenir'), id, t);
}
function selectIssue(id) {
  previewStamp = id;
  previewClock = 0.32;
  const [title, clue, hint, copy, history, url] = stories[id],
    unlocked = has(issues, id);
  if (unlocked && !has(readIssues, id)) {
    readIssues |= bitOf(id);
    commitPaper();
  }
  for (const i of visibleIssues) {
    const row = $('story' + i);
    row.setAttribute('aria-pressed', String(id === i));
    row.dataset.state = has(issues & ~readIssues, i) ? 'new' : has(issues, i) ? 'open' : 'locked';
  }
  const row = $('story' + id),
    list = $('issues');
  if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
  else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
    list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  $('sheetNo').textContent = '第 ' + String(id + 1).padStart(2, '0') + ' 期　← → 翻阅';
  const where = edition.find((item) => item.id === id);
  $('issueTag').textContent = unlocked
    ? (isBrief(id) ? '校园短讯' : id >= 13 ? '挑战特刊' : '鸦编故事') +
      ' · ' +
      clue +
      (where && section === 'run' ? '　' + where.distance + ' m' : '')
    : '未刊 · 采编线索';
  $('headline').textContent = unlocked ? title : clue;
  $('bookHint').textContent = unlocked ? copy : hint;
  $('history').hidden = !(unlocked && history);
  $('source').hidden = !(unlocked && url);
  if (unlocked && url) $('source').href = url;
  else $('source').removeAttribute('href');
  $('fact').textContent = unlocked && history ? '校园往事　' + history : '';
  if (unlocked) picture(id, previewClock);
  else
    use($('souvenir'), () => {
      box(39, 17, 62, 37);
      box(41, 19, 58, 33, paper);
      for (const d of [1, -1]) line(70 - d * 29, 20, 70, 41, grey, 2);
      crowAt(69, 17, 0.08);
      box(63, 32, 15, 15);
      type('?', 70, 40, 12, paper, 'monospace');
    });
}
function showSection(which, focus = -1) {
  const ids = stories.map((_, i) => i);
  const list =
    which === 'run'
      ? edition.map((it) => it.id)
      : which === 'unread'
        ? ids.filter((i) => has(issues & ~readIssues, i))
        : ids;
  if (!list.length) return showSection('all', focus);
  section = which;
  visibleIssues = list;
  for (const [id, filter] of [
    ['currentEdition', 'run'],
    ['allEditions', 'all'],
    ['onlyUnread', 'unread'],
  ])
    $(id).setAttribute('aria-pressed', String(which === filter));
  $('issues').replaceChildren();
  for (const id of list) {
    const button = document.createElement('button');
    button.id = 'story' + id;
    const index = document.createElement('b');
    index.textContent = String(id + 1).padStart(2, '0');
    button.append(index, document.createTextNode(stories[id][has(issues, id) ? 0 : 1]));
    button.onclick = () => selectIssue(id);
    $('issues').append(button);
  }
  refreshBook();
  selectIssue(list.includes(focus) ? focus : list[0]);
}
function turnPage(dir) {
  selectIssue(visibleIssues[mod(visibleIssues.indexOf(previewStamp) + dir, visibleIssues.length)]);
}
function openAlbum(id = -1) {
  if (race?.playing) return;
  if (overlay === 'album') return;
  albumReturn = overlay;
  dialog('album');
  const unread = stories.findIndex((_, i) => has(issues & ~readIssues, i));
  const viewingRun = edition.length && mode !== 'ready';
  const current = mode === 'over' ? latest : (delivery?.id ?? latest);
  showSection(
    viewingRun ? 'run' : 'all',
    id >= 0
      ? id
      : viewingRun
        ? current
        : unread >= 0
          ? unread
          : stories.findIndex((_, i) => has(issues, i)),
  );
}
function returnFromAlbum() {
  if (albumReturn) dialog(albumReturn);
  else {
    closeModal();
    paint();
    sfx.play('click');
  }
}
function publish(id) {
  if (has(runIssues, id)) return;
  const entry = { id, first: !has(issues, id), distance: score, at: runTime };
  edition.push(entry);
  runIssues |= bitOf(id);
  issues |= bitOf(id);
  latest = id;
  if (entry.first) commitPaper();
  else refreshBook();
  // Keep fresh stories ahead of reruns without changing the time order in the recap.
  const behind = dispatchQueue.findIndex((other) => !other.first);
  if (entry.first && behind >= 0) dispatchQueue.splice(behind, 0, entry);
  else dispatchQueue.push(entry);
  if (!challenge) dust(px, G - alt - 15, 6, true);
}
function publishBrief() {
  const pool = stories.map((_, i) => i).filter((i) => isBrief(i) && !has(runIssues, i));
  const fresh = pool.filter((i) => !has(issues, i));
  const last = Number(readVal('last-brief-v4', -1));
  const options = fresh.length ? fresh : pool.length > 1 ? pool.filter((i) => i !== last) : pool;
  if (options.length) {
    const id = options[floor(Math.random() * options.length)];
    publish(id);
    saveVal('last-brief-v4', id);
  }
  nextBrief = runTime + 32 + Math.random() * 16;
}
function tickPaper() {
  if (runTime >= nextBrief) publishBrief();
  if (delivery && runTime - delivery.shown >= 4.65) {
    delivery = null;
    $('telegram').hidden = true;
  }
  if (delivery || !dispatchQueue.length || runTime < nextDispatch) return;
  const item = dispatchQueue.shift();
  delivery = { ...item, shown: runTime };
  nextDispatch = runTime + (item.first ? 6.6 : 9.2);
  $('miniTag').textContent =
    (item.first ? '新刊' : isBrief(item.id) ? '短讯' : '再版') +
    ' · 第 ' +
    String(item.id + 1).padStart(2, '0') +
    ' 期';
  $('miniHead').textContent = stories[item.id][0];
  $('telegram').hidden = false;
  inform('鸦报 · ' + stories[item.id][0] + (race?.playing ? '，赛后可读' : '，按 B 阅读'));
  sfx.play(item.first ? 'shield' : 'click');
  lastArtFrame = -1;
}
function paintPaper() {
  if (!delivery || mode !== 'run') return;
  const t = runTime - delivery.shown,
    frame = floor(t * 24);
  if (frame === lastArtFrame) return;
  lastArtFrame = frame;
  const enter = clamp(t / 0.32, 0, 1),
    leave = clamp((4.65 - t) / 0.32, 0, 1);
  const k = reducedMotion.matches ? 1 : min(enter, leave);
  const tag = $('telegram');
  tag.style.opacity = String(k);
  tag.style.transform = 'translateX(' + round(-35 * (1 - k)) + 'px)';
  const tArt = reducedMotion.matches ? 1.2 : max(0, t - 0.32);
  renderVignette($('miniArt'), delivery.id, tArt);
  if (!reducedMotion.matches && t < 1.18) {
    $('messenger').hidden = false;
    $('messenger').style.left = round(79 + 34 * t) + '%';
    $('messenger').style.top = round(-22 - 45 * t * t) + '%';
    $('messenger').style.opacity = String(clamp((1.18 - t) * 3, 0, 1));
    use($('messenger'), () => crowAt(20, 17, t));
  } else $('messenger').hidden = true;
}
function recap() {
  $('recap').hidden = !edition.length;
  $('recapList').replaceChildren();
  $('recapCount').textContent =
    edition.length + ' 篇　' + edition.filter((it) => it.first).length + ' 篇新刊';
  const ordered = edition.slice().reverse();
  for (const entry of ordered) {
    let row = document.createElement('button'),
      label = document.createElement('span'),
      title = document.createElement('b');
    label.textContent = entry.distance + ' m';
    title.textContent = stories[entry.id][0];
    row.append(label, title);
    if (has(issues & ~readIssues, entry.id)) row.dataset.unread = 'true';
    row.onclick = () => openAlbum(entry.id);
    $('recapList').append(row);
  }
}
function collect(e) {
  e.used = true;
  const bit = 1 << e.site,
    graduation = stamps !== 15 && (stamps | bit) === 15;
  stampRun |= bit;
  stamps |= bit;
  saveVal('stamps-v2', stamps);
  if (has(runIssues, e.site)) {
    dust(px, G - alt - 15, 6, true);
    sfx.play('click');
  } else publish(e.site);
  if (graduation) banner('四站到齐 · 学士鸦毕业！');
  if (e.site === 2 && !has(runIssues, 12)) {
    pressUntil = runTime + 1.45;
    banner('已压纸 · 松开 ↓ 再按两次 ↑');
  }
}

const lanes = [
  {
    id: 'angel',
    title: '天使路',
    subtitle: '旧时黄昏',
    art: 13,
    unit: '最少中招',
    desc: '在鸦群下跑过 72 秒，中招越少越好。',
    control: '↓ 举包挡空袭，松开恢复　↑ 跳过污渍',
    tips: [
      ['树上有动静', '看到 ↓ 就在地面按住下键，用书包护头。'],
      ['留意包的耐久', '松开 ↓ 恢复耐久。地上有污渍时按 ↑ 跳过。'],
      ['穿过整条路', '坚持 72 秒，命中次数越少越好。连续躲过六次有特刊。'],
    ],
  },
  {
    id: 'late',
    title: '赶早八',
    subtitle: '7:58',
    art: 16,
    unit: '最多余时',
    desc: '离铃响只剩两分钟！借到单车、甩开人潮，早餐吃不吃？',
    control: '↑ 跨人群　↓ 借车 / 吃早餐　↑↑ 接钟 +3 秒',
    tips: [
      ['冲进教室，拒绝迟到', '120 秒倒计时。碰撞扣 4 秒，还会让你减速。'],
      ['借车冲刺', '看到车位提示时按 ↓，骑行 6 秒提速；遇到人群照样要跳。↓ 也可钻横幅。'],
      ['早餐诱惑', '经过摊位按 ↓ 吃早餐，停步 5 秒，随后短暂恢复体力。二段跳接钟 +3 秒。'],
    ],
  },
  {
    id: 'time',
    title: '京师时空跑',
    subtitle: '1902 至今',
    art: 18,
    unit: '最多集印',
    desc: '穿行五段京师往事，凑齐五代双印。',
    control: '↑↑ 取名章　↓ 取书印 / 翻名牌　↑ 跨路障',
    tips: [
      ['从 1902 一路跑回今天', '穿过五个时代，共有 15 次集印机会。'],
      ['一处可取一枚', '二段跳取名章，下蹲取书印。每个年代两种都取到，即获一对。'],
      ['留心历史往事', '翻名牌、追赶演讲会场、跨过教室里的小白兔。每个年代都有专属趣事。'],
    ],
  },
];

// Lobby registration is opt-in. Guests and offline players start on the same tick.
const rankEnabled = onlineRank();
// A new service gets a fresh opt-in. Never publish a previously saved name by default.
let nickname = rankEnabled ? normalizeNick(readVal('nickname-v6', '')) : '';
let race = null;
let boardMode = 'classic', boardReturn = null, boardSeq = 0, ticket = null;
let startSeq = 0, starting = false, resultSeq = 0, resultRankText = '';
const rankMode = () => lane?.id === 'time' ? 'history' : lane?.id || 'classic';
function rankHome() {
  $('rankHome').hidden = !rankEnabled;
  $('rankName').textContent = nickname ? '鸦名 · ' + nickname : '取个鸦名';
}
function setRankResult(message) {
  resultRankText = message;
  $('rankResultText').textContent = message;
}
function rankSave() {
  const value = normalizeNick($('rankNick').value);
  if (!value) {
    $('rankStatus').textContent = '鸦名限 2–12 个汉字、字母、数字或常见分隔符。';
    return;
  }
  nickname = value;
  saveVal('nickname-v6', value);
  rankHome();
  $('rankStatus').textContent = '鸦名已存本机。连上榜单后，完赛成绩将公开。';
}
function useGuest() {
  nickname = '';
  $('rankNick').value = '';
  saveVal('nickname-v6', '');
  rankHome();
  $('rankStatus').textContent = '游客模式，仅保留本机纪录。';
}
async function showRankRows(kind) {
  boardMode = kind;
  const seq = ++boardSeq;
  for (const btn of $('rankTabs').querySelectorAll('button')) btn.setAttribute('aria-pressed', String(btn.dataset.board === kind));
  $('rankTitle').textContent = rankNames[kind][1];
  $('rankRule').textContent = rankNames[kind][2] + ' · 本季';
  $('rankRows').replaceChildren();
  $('rankBoardStatus').textContent = '乌鸦正在抄榜…';
  try {
    const data = await fetchBoard(kind);
    if (seq !== boardSeq || overlay !== 'rank') return;
    $('rankBoardStatus').textContent = data.entries.length ? '' : '尚无人上榜，第一只鸦在等你。';
    for (const item of data.entries) {
      const row = document.createElement('div');
      row.className = 'rankRow';
      for (const value of [String(item.rank).padStart(2,'0'), item.nick, rowScore(kind,item)]) {
        const cell = document.createElement('span');
        cell.textContent = value;
        row.append(cell);
      }
      $('rankRows').append(row);
    }
  } catch {
    if (seq === boardSeq && overlay === 'rank') $('rankBoardStatus').textContent = '校园榜单暂未连接。可刷新，仍可单人跑。';
  }
}
function openRank() {
  if (!rankEnabled || starting) return;
  if (overlay === 'rank') return;
  boardReturn = overlay;
  dialog('rank');
  $('rankNick').value = nickname;
  $('rankStatus').textContent = nickname ? '已登记 · 成绩按鸦名公开展示。' : '自取绰号，不需要账号；游客也可直接玩。';
  showRankRows(rankMode());
}
function closeRank() {
  boardSeq++;
  const back = boardReturn;
  boardReturn = null;
  if (back) dialog(back); else closeModal();
}
function finishRank() {
  if (!rankEnabled) return;
  const currentTicket = ticket;
  ticket = null;
  if (!currentTicket) return setRankResult(nickname ? '本局已保留本机纪录' : '游客成绩 · 本机纪录');
  const info = challenge?.info();
  const mode = rankMode();
  if (mode === 'late' && !info?.arrived) return setRankResult('迟到结算 · 本局未入榜');
  const seq = ++resultSeq;
  setRankResult('乌鸦正在上报成绩…');
  sendResult(currentTicket, mode, info, score, runTime, health).then((r) => {
    if (seq === resultSeq && r.accepted) setRankResult('已登记入榜 · ' + currentTicket.nick);
    else if (seq === resultSeq) setRankResult('本局已记本机，榜单未接收。');
  }).catch(() => { if (seq === resultSeq) setRankResult('鸦群失联 · 本机纪录已保留。'); });
}

let lane = null,
  challenge = null,
  challengeResult = null,
  lastHUD = '';
function laneRecord(item) {
  const v = readVal('record-' + item.id + (item.id === 'angel' ? '-v4' : '-v5'), '');
  if (v === '') return '';
  return item.unit + ' ' + v + (item.id === 'angel' ? ' 次' : item.id === 'late' ? ' 秒' : ' / 15');
}
function choices() {
  $('choices').replaceChildren();
  lanes.forEach((item, i) => {
    const card = document.createElement('button');
    card.id = 'choice' + i;
    card.innerHTML =
      '<canvas width="140" height="66"></canvas><div><div class="laneTop"><strong>' +
      item.title +
      '</strong><span>' +
      item.subtitle +
      '</span></div><p>' +
      item.desc +
      '</p><small>' +
      item.control +
      '</small><div class="bestLane">' +
      laneRecord(item) +
      '</div></div><kbd>' +
      (i + 1) +
      '</kbd>';
    card.onclick = () => start(false, item.id);
    $('choices').append(card);
    renderVignette(card.querySelector('canvas'), item.art, [1.75, 1.14, 1.6][i]);
  });
}
function setControls() {
  $('specialHUD').hidden = !challenge;
  $('life').hidden = !!challenge;
  document.querySelector('.scores').hidden = !!challenge;
  $('duckWord').textContent = challenge && lane.id === 'angel' ? '举包' : '下蹲';
  $('duckKey').ariaLabel = $('duckWord').textContent;
  $('game').dataset.lane = lane?.id || 'classic';
  if (!challenge) return;
  $('laneName').textContent = lane.title;
  $('bagMeter').hidden = lane.id !== 'angel';
  lastHUD = '';
  updateHUD();
}
function updateHUD() {
  const info = challenge.info();
  const seconds = Math.ceil(max(0, info.remaining - 1e-7));
  const id = lane.id;
  const progress = id === 'angel' ? 1 - info.remaining / info.duration : info.metres / info.total;
  const stamp = [
    info.metres,
    seconds,
    info.hits,
    info.combo,
    info.tokens,
    round((info.capacity || 0) * 100),
    info.phase, info.phaseLabel, info.bikes, info.breakfast, info.ride > 0, info.eating > 0,
  ].join(':');
  if (stamp === lastHUD) return;
  lastHUD = stamp;
  $('sector').textContent = info.phase + (info.phaseLabel && info.phaseLabel !== info.phase ? ' · ' + info.phaseLabel : '');
  $('progressFill').style.width = clamp(progress * 100, 0, 100) + '%';
  $('countdown').textContent =
    String(floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  $('tally').textContent =
    id === 'angel'
      ? '中招 ' + info.hits
      : id === 'late'
        ? '还差 ' + (info.total - info.metres) + ' m'
        : '集印 ' + info.tokens + ' / ' + (info.totalTokens || 15);
  $('metric').textContent =
    id === 'angel'
      ? '连躲 ' + info.combo
      : id === 'late'
        ? (info.eating > 0 ? '早餐中' : info.ride > 0 ? '骑行中' : '钟 ' + info.tokens + ' · 车 ' + (info.bikes || 0))
        : '名章 ' + info.high + '　书印 ' + info.low;
  if (id === 'angel') {
    $('bagMeter').firstElementChild.style.width = round(info.capacity * 100) + '%';
    $('bagMeter').dataset.low = info.capacity < 0.18 ? 'true' : 'false';
    $('bagMeter').ariaLabel = '书包耐久 ' + round(info.capacity * 100) + '%';
  }
}
function advanceChallenge(step) {
  runTime += step;
  travel = runTime * 185;
  advancePlayer(step);
  const events = challenge.step(step, { alt, duck, jumps, velocity }) || [];
  score = distance = challenge.info().metres;
  for (const ev of events) {
    if (ev.type === 'sound') {
      sfx.play(ev.key);
      if (ev.key === 'break') {
        hitTime = 0.85;
        shaking = 0.13;
      }
    } else if (ev.type === 'notice') banner(ev.text);
    else if (ev.type === 'story') publish(ev.id);
    else if (ev.type === 'end') end(ev.reason);
  }
}
function recordChallenge() {
  const data = challenge.info(),
    id = lane.id,
    key = 'record-' + id + (id === 'angel' ? '-v4' : '-v5');
  const old = readVal(key, '');
  const value = id === 'angel' ? data.hits : id === 'late' ? floor(data.remaining) : data.tokens;
  isRecord =
    (id !== 'late' || data.arrived) &&
    (old === '' || (id === 'angel' ? value < Number(old) : value > Number(old)));
  if (isRecord) saveVal(key, value);
  if (id === 'angel') {
    return [
      '中招 ' + data.hits + ' 次',
      '格挡 ' + data.blocks + ' 次　·　最长连躲 ' + data.bestCombo + ' 次',
    ];
  }
  if (id === 'late') {
    return [
      data.arrived ? '余 ' + value + ' 秒' : '差 ' + (data.total - data.metres) + ' 米',
      '闹钟 ' + data.tokens + ' · 借车 ' + (data.bikes || 0) + ' · 早餐 ' + (data.breakfast || 0) + ' · 碰撞 ' + data.hits,
    ];
  }
  return [
    data.tokens + ' / ' + (data.totalTokens || 15) + ' 枚',
    '名章 ' +
      data.high +
      '　·　书印 ' +
      data.low +
      '　·　双印 ' +
      data.pairs +
      ' / ' + (data.totalPairs || 5) + '　·　碰撞 ' +
      data.hits +
      ' 次',
  ];
}
function renderChallenge() {
  pen.save();
  challenge.draw(pen, W, H, G, px, () => player(false, runTime));
  pen.restore();
  updateHUD();
  if (noticeTime > 0) {
    pen.save();
    pen.globalAlpha = clamp(noticeTime * 4, 0, 1);
    const y = round(H * 0.205);
    const w = notice.length * 12 + 15;
    box(W / 2 - w / 2, y - 10, w, 20, paper);
    type(notice, W / 2, y, 12, ink);
    pen.restore();
  }
}

let enabled = readVal('sound', '1') === '1';
best = max(0, Number(readVal('best', '0')) || 0);
function audioIcon() {
  sfx.setEnabled(enabled);
  icon('mute', enabled ? 'on' : 'off');
  $('mute').title = (enabled ? '关闭' : '开启') + '声音 (M)';
  $('mute').ariaLabel = enabled ? '关闭声音' : '开启声音';
}
function toggleSound() {
  enabled = !enabled;
  saveVal('sound', enabled ? 1 : 0);
  audioIcon();
  if (enabled) {
    sfx.unlock();
    sfx.play('click');
  }
}
function layout() {
  resizeWorld();
  scale = pixelsPerMetre(W - px);
  travel = roadAt(distance, scale);
  speed = paceAt(runTime) * scaleAt(distance, scale);
  effects = [];
  paint();
}
function inform(text) {
  $('say').textContent = text;
}
function switchMode(value) {
  mode = value;
  $('game').dataset.phase = value;
  let isRun = value === 'run';
  icon('more', isRun ? 'pause' : 'help');
  $('more').ariaLabel = isRun ? '暂停游戏' : '玩法说明';
  $('more').title = isRun ? '暂停游戏 (P)' : '玩法说明';
  $('pauseWord').textContent = '暂停';
  $('pauseKey').ariaLabel = '暂停';
  $('pauseKey').querySelector('kbd').textContent = 'P';
}
function clearInput() {
  duck = false;
  buffer = 0;
  downHolds.clear();
  $('jumpKey').classList.remove('pressed');
  $('duckKey').classList.remove('pressed');
}
function closeModal() {
  if (!overlay) return;
  $('curtain').hidden = true;
  overlay = null;
  $('curtain')
    .querySelectorAll('button')
    .forEach((b) => b.blur());
  for (let el of document.querySelectorAll('header,footer,#intro')) el.inert = false;
  clearInput();
  lastTime = performance.now();
}
function dialog(kind) {
  clearInput();
  overlay = kind;
  $('paper').dataset.page = kind;
  const over = kind === 'lost',
    help = kind === 'help',
    book = kind === 'album',
    picker = kind === 'trial', ranking = kind === 'rank';
  $('rankPanel').hidden = !ranking;
  $('rankResult').hidden = !(over && rankEnabled);
  $('trial').hidden = !picker;
  $('album').hidden = !book;
  $('viewBook').hidden = book || picker || ranking;
  $('manual').hidden = over || book || picker || ranking;
  $('result').hidden = !over;
  $('recap').hidden = true;
  $('home').hidden = help || book || picker || ranking;
  $('close').hidden = over;
  $('modalTitle').textContent = ranking ? '乌鸦人事档案处' : book
    ? '校园鸦报'
    : picker
      ? '特色挑战'
      : over
        ? reason
        : help
          ? '玩法说明'
          : (lane?.title || '经典长跑') + ' · 暂停';
  $('actionWord').textContent = ranking ? '收起名册' : book
    ? albumReturn
      ? '返回'
      : mode === 'run'
        ? '继续游戏'
        : '回到首页'
    : picker
      ? '返回首页'
      : over
        ? '再跑一次'
        : help
          ? '开始游戏'
          : '继续游戏';
  if (picker) choices();
  if (help || kind === 'pause') {
    const tips = lane?.tips || [
      ['单跳过路障，二段跳过书塔', '按 ↑、空格或 W 跳跃，空中再按一次。'],
      ['低飞乌鸦，蹲下躲', '按住 ↓ 或 S，空中按可快速落地。'],
      ['跳起接住木铎', '木铎可挡一次撞击。按 B 暂停翻阅鸦报。'],
    ];
    document.querySelectorAll('#manual p').forEach((row, i) => {
      row.querySelector('b').textContent = tips[i][0];
      row.querySelector('span').textContent = tips[i][1];
    });
    if (lane) {
      const ids = { angel: [13, 14, 15], late: [17, 16, 16], time: [20, 18, 19] }[lane.id];
      ids.forEach((id, i) => {
        const c = $('sample' + (i + 1));
        c.width = 140;
        c.height = 66;
        renderVignette(c, id, 1.7 + i * 0.35);
      });
    } else {
      for (let i = 1; i <= 3; i++) {
        const c = $('sample' + i);
        c.width = 38;
        c.height = 26;
      }
      samples();
    }
  }
  if (over) {
    $('distance').textContent = challenge ? challengeResult[0] : score + ' 米';
    $('summary').textContent =
      (isRecord ? '新纪录！　' : '') +
      (challenge ? challengeResult[1] : '最远 ' + best + ' 米　·　' + stops[zone]);
    $('resultRecord').textContent = challenge ? laneRecord(lane) : '';
    recap();
    inform(reason + ' ' + $('distance').textContent);
  }
  for (const el of document.querySelectorAll('header,footer,#intro')) el.inert = true;
  $('curtain').hidden = false;
  $('paper').scrollTop = 0;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function pause(silent = false) {
  if (race?.playing) return;
  if (mode === 'run' && !overlay) {
    dialog('pause');
    if (!silent) sfx.play('pause');
  }
}
function resume() {
  if (overlay === 'pause') {
    closeModal();
    paint();
    sfx.unlock();
    sfx.play('click');
  }
}
function togglePause() {
  if (overlay === 'rank') return closeRank();
  if (overlay === 'album') return returnFromAlbum();
  if (overlay === 'pause') resume();
  else if (overlay === 'help' || overlay === 'trial') closeModal();
  else if (mode === 'run') pause();
  else if (mode === 'ready') dialog('help');
}
function reset() {
  ticket = null; resultSeq++; setRankResult('');
  closeModal();
  clearInput();
  runTime = 0;
  travel = 0;
  alt = 0;
  velocity = 0;
  health = 3;
  score = 0;
  lastScore = 0;
  zone = 0;
  hitTime = 0;
  guard = false;
  effects = [];
  obstacles = [];
  shaking = 0;
  noticeTime = 0;
  stage = 0;
  distance = 0;
  reason = '';
  isRecord = false;
  lane = null;
  challenge = null;
  challengeResult = null;
  resetPaper();
  stampRun = 0;
  pressUntil = -1;
  signs = 0;
  jumps = 0;
  flap = 0;
  streak = 0;
  hurtAt = -100;
  explained = false;
  course = null;
  speed = paceAt(0) * scale;
  lives(3, false);
  paintScore(0);
  paintHi(best);
}
function home() {
  startSeq++; starting = false; $('rankWait').hidden = true;
  reset();
  setControls();
  inform('');
  switchMode('ready');
  paint();
}
function end(why) {
  reason = why;
  if (challenge) challengeResult = recordChallenge();
  else {
    isRecord = score > best;
    if (isRecord) {
      best = score;
      paintHi(best);
      saveVal('best', best);
    }
  }
  $('telegram').hidden = true;
  switchMode('over');
  sfx.play(challenge && (lane.id !== 'late' || challenge.info().arrived) ? 'milestone' : 'lost');
  if (race?.playing) {
    race.finish(challenge.info());
    return;
  }
  finishRank();
  dialog('lost');
}
function mainAction() {
  if (overlay === 'rank') return closeRank();
  if (overlay === 'album') return returnFromAlbum();
  if (overlay === 'pause') resume();
  else if (overlay === 'trial') closeModal();
  else start(false, lane?.id);
}
function start(leap = false, id = 'classic') {
  if (starting || race?.active) return;
  if (rankEnabled && nickname) {
    const seq = ++startSeq, named = nickname;
    starting = true;
    $('rankWait').hidden = false;
    $('rankWait').textContent = '正在领取跑号…';
    if (mode === 'over') setRankResult('正在领取下一局跑号…');
    requestTicket(id === 'time' ? 'history' : id, named).then((t) => {
      if (seq !== startSeq) return;
      beginGame(leap, id, { ...t, nick: named });
    }).catch(error => {
      if (seq !== startSeq) return;
      beginGame(leap, id);
      if (error.message === 'nickname_unavailable') banner('鸦名不可用，本局记在本机');
      if (error.message === 'try_later') banner('领取跑号太频繁，本局记在本机');
    });
    return;
  }
  beginGame(leap, id);
}
function beginGame(leap, id, issued = null) {
  starting = false;
  $('rankWait').hidden = true;
  reset();
  ticket = issued?.room ? null : issued;
  const seed = issued ? issued.seed : floor(Math.random() * 4294967296);
  lane = lanes.find((item) => item.id === id) || null;
  if (lane) {
    challenge = id === 'angel' ? createAngel(seed) : id === 'late' ? createLate(seed) : createBonus(id, seed);
    inform(lane.title + '，' + lane.control);
  } else {
    course = makeCourse(
      seed,
      (site) => has(stampRun, site) && (site !== 2 || has(runIssues, 12)),
      0,
      () => clamp(streak / 16 - (runTime - hurtAt < 5 ? 1 : 0), -1, 1),
    );
    schedule();
    inform('空中再按一次上方向键二段跳');
  }
  switchMode('run');
  setControls();
  if (rankEnabled && nickname && !issued) banner('鸦群失联，本局记在本机');
  if (leap === true) jump(false);
  paint();
  lastTime = performance.now();
  sfx.unlock();
  sfx.play(leap === true ? 'jump' : 'start');
}

function jump(withSound = true) {
  if (mode !== 'run' || overlay) return;
  if (jumps === 2) {
    if (velocity < 0 && alt <= -velocity * 0.085 + 600 * 0.085 ** 2) buffer = 0.085;
    return;
  }
  jumps++;
  if (jumps === 2) {
    alt += 4;
    velocity = max(415, Math.sqrt(2400 * max(0, 130 - alt)));
    flap = 0.28;
    dust(px, G - alt, 7, true);
    if (runTime <= pressUntil) {
      pressUntil = -1;
      publish(12);
    }
  } else {
    alt = 4;
    velocity = 430;
    dust(px - 8, G - 2, 6);
  }
  buffer = 0;
  duck = false;
  if (withSound) {
    paint();
    sfx.play(jumps === 2 ? 'flap' : 'jump');
  }
}
function leapPress() {
  if (overlay === 'album') return returnFromAlbum();
  if (overlay === 'trial' || overlay === 'rank') return;
  if (overlay === 'pause') return resume();
  if (mode === 'ready' || overlay === 'lost' || overlay === 'help') {
    start(true, lane?.id);
    return;
  }
  jump();
}
function crouch() {
  if (mode === 'ready') start(false);
  if (mode === 'run' && !overlay) {
    if (alt > 0) {
      const sky = weatherState(distance);
      if (!challenge && sky.kind === 'rain' && sky.amount > 0.25) publish(10);
      velocity = min(velocity, -550);
    }
    duck = true;
    buffer = 0;
    paint();
  }
}

function banner(s) {
  notice = s;
  noticeTime = 1.35;
  inform(s);
}
function dust(x, y, n, flash = false) {
  for (let i = 0; i < n; i++) {
    effects.push({
      x: x + Math.random() * 6,
      y: y - Math.random() * 3,
      vx: (Math.random() - 0.75) * (flash ? 111 : 57),
      vy: -Math.random() * (flash ? 84 : 49),
      life: 0.16 + Math.random() * 0.24,
      flash,
    });
  }
}
function schedule() {
  // Keep a time horizon beyond even the widest supported viewport.
  while (
    !obstacles.length ||
    obstacles.at(-1).at < runTime + Math.max(1.65, (W - px + 90) / speed + 0.4)
  ) {
    const e = course.next().value;
    obstacles.push({
      ...e,
      t: e.at - runTime,
      used: false,
      landed: false,
      warned: false,
      called: false,
    });
  }
}
function hurt(e) {
  e.fouled = true;
  if (hitTime > 0 || e.used) return;
  streak = 0;
  hurtAt = runTime;
  e.used = true;
  hitTime = 1.28;
  shaking = 0.18;
  dust(px, G - alt - 22, 10, true);
  if (guard) {
    guard = false;
    banner('木铎挡了一击！');
    sfx.play('break');
  } else {
    health--;
    sfx.play('break');
    let ends = {
      books: '挂在了高数上！',
      sign: '又走错教室了！',
      cone: '撞上路锥啦！',
      pair: '双锥拦路！',
      flock: '被鸦群包围了！',
      rail: '被路障绊倒了！',
      low: '乌鸦撞了个满怀！',
      poop: '被乌鸦盖章了！',
    };
    if (health === 0) end(ends[e.kind]);
    else
      banner(
        e.kind === 'books'
          ? '空中再按一次 ↑！'
          : e.kind === 'poop'
            ? '被乌鸦盖章了！'
            : ['low', 'flock'].includes(e.kind)
              ? '按住下蹲，躲乌鸦！'
              : '小心路障！',
      );
  }
  lives(health, guard);
}
function advancePlayer(dt) {
  flap = max(0, flap - dt);
  buffer = max(0, buffer - dt);
  hitTime = max(0, hitTime - dt);
  noticeTime = max(0, noticeTime - dt);
  shaking = max(0, shaking - dt);
  if (alt > 0 || velocity > 0) {
    alt += velocity * dt - 600 * dt * dt;
    velocity -= 1200 * dt;
    if (alt <= 0) {
      velocity = 0;
      alt = 0;
      jumps = 0;
      flap = 0;
      dust(px, G - 2, 4);
      if (buffer > 0) {
        jump(false);
        sfx.play('jump');
      } else duck = downHolds.size > 0;
    }
  }
  if (!alt && Math.random() < dt * 7) dust(px - 12, G - 1, 1);
  for (let b of effects) {
    b.x += (b.vx - speed * 0.21) * dt;
    b.y += b.vy * dt;
    b.vy += 235 * dt;
    b.life -= dt;
  }
  effects = effects.filter((b) => b.life > 0);
}
function update(dt) {
  if (challenge) advanceChallenge(dt);
  else advanceClassic(dt);
  if (mode === 'run') tickPaper();
}
function advanceClassic(dt) {
  runTime += dt;
  distance = distanceAt(runTime);
  travel = roadAt(distance, scale);
  speed = paceAt(runTime) * scaleAt(distance, scale);
  score = floor(distance);

  if (score !== lastScore) {
    paintScore(score);
    if (lastScore < 1902 && score >= 1902) publish(8);
    if (lastScore < 5975 && score >= 5975) publish(11);
    lastScore = score;
    const stop = floor(score / ZONE_METRES) % stops.length;
    if (zone !== stop) {
      zone = stop;
      const first = !(visited & (1 << zone));
      if (first) {
        visited |= 1 << zone;
        saveVal('visited-v2', visited);
      }
      const next = stageFor(score),
        rate = speedFactor(next),
        old = speedFactor(stage);
      stage = next;
      const sky = weatherState(distance);
      const newSky = zone === 0 && sky.kind !== 'clear';
      if (noticeTime < 0.35 && (first || newSky || next <= 8 || abs(rate - old) > 0.45))
        banner(
          (newSky ? sky.name : stops[zone]) +
            (rate < old ? ' · 喘口气 ' : ' · 提速 ') +
            rate.toFixed(1) +
            '×',
        );
      if (first || newSky) sfx.play('milestone');
    }
  }
  advancePlayer(dt);
  for (let e of obstacles) {
    e.t = e.at - runTime;
    if (e.recess && runTime >= e.recess) {
      e.recess = 0;
      banner('下课铃响 · 乌鸦也歇会儿');
      sfx.play('milestone');
    }
    const dx = roadAt(e.m, scale) - travel;
    if (dx < -38 && !e.resolved && isHazard(e)) {
      e.resolved = true;
      if (!e.fouled) {
        streak++;
        if (e.kind === 'books') publish(4);
        if (e.kind === 'poop' && weatherState(e.m).kind === 'snow') publish(6);
        if (e.kind === 'sign') {
          signs = e.site === 0 ? 1 : signs === e.site ? signs + 1 : 0;
          if (signs === 3) publish(9);
        }
      } else if (e.kind === 'sign') signs = 0;
    }
    if (e.kind === 'books' && !explained && e.t < 1.85) {
      explained = true;
      banner('书塔来了 · 空中再按一次 ↑');
    }
    if (e.used) continue;
    if (e.kind === 'poop' && e.t <= 1.52 && !e.warned) {
      sfx.play('caw');
      e.warned = true;
    }
    if (e.kind === 'poop' && e.t <= 0.65 && !e.landed) {
      e.landed = true;
      sfx.play('splat');
      dust(px + dx, G - 4, 10);
    }
    if (['low', 'flock'].includes(e.kind) && e.t <= 1.23 && !e.called) {
      e.called = true;
      sfx.play('caw');
    }
    if (abs(dx) > 38) continue;
    if (e.kind === 'stamp') {
      if (abs(dx) < 20 && (e.site === 2 ? duck && alt === 0 : alt > 34)) collect(e);
      continue;
    }
    if (e.kind === 'lunch') {
      if (duck && !alt && abs(dx) < 21) {
        e.used = true;
        health = min(3, health + 1);
        lives(health, guard);
        publish(5);
        dust(px, G - 10, 6, true);
      }
    } else if (e.kind === 'star') {
      if (alt > 105 && abs(dx) < 21) {
        e.used = true;
        publish(7);
        dust(px, G - alt - 12, 6, true);
      }
    } else if (e.kind === 'sign') {
      if (abs(dx) < 30 && alt < 24) hurt(e);
    } else if (e.kind === 'books') {
      if (abs(dx) < 24 && alt < 97) hurt(e);
    } else if (e.kind === 'pair') {
      if (abs(dx) < 32 && alt < 21) hurt(e);
    } else if (e.kind === 'flock') {
      if (abs(dx) < 29 && (!duck || alt > 0)) hurt(e);
    } else if (e.kind === 'bell') {
      if (abs(dx) < 19 && alt > 28) {
        e.used = true;
        dust(px, G - alt - 15, 14, true);
        if (guard && health < 3 && distance < 800) {
          health++;
          banner('恢复一颗心！');
        } else {
          banner(guard ? '木铎在手！' : '木铎护身！');
          guard = true;
        }
        lives(health, guard);
        sfx.play('shield');
      }
    } else if (e.kind === 'low') {
      if (abs(dx) < 19 && !duck && alt < 49) hurt(e);
    } else if (e.kind === 'poop') {
      if (e.landed && abs(dx) < 21 && alt < 10) hurt(e);
    } else if (e.kind === 'rail') {
      if (abs(dx) < 24 && alt < 24) hurt(e);
    } else if (abs(dx) < 15 && alt < 21) hurt(e);
    if (mode !== 'run') return;
  }
  obstacles = obstacles.filter((e) => e.t > -(px + 70) / speed);
  schedule();
}

function fxMark(x, y) {
  box(x - 3, y - 6, 7, 14, paper);
  box(x - 2, y - 7, 5, 16, paper);
  box(x - 1, y - 5, 3, 7);
  box(x - 1, y + 4, 3, 3);
}
function projectile(x, t, tm) {
  const top = G - 114;
  let bx = x + min(0.9, t - 1.18) * 42;
  if (t > 0.55) crowAt(bx - 7, top, tm);
  else if (t > -0.4) crowAt(bx - 7, top - max(0, round((0.55 - t) * 55)), tm);
  if (t < 1.52 && t > 0.65) {
    if (t > 1.18) fxMark(x - 30, top - 6);
    let span = t < 1.18 ? 14 : 17;
    box(x - span, G - 4, span * 2, 2, grey);
    for (let off of [-1, 1]) {
      box(x + off * span - 1, G - 6, 3, 6);
      box(x + off * span - 3, G - 1, 7, 1);
    }
    if (floor(t * 12) % 2 === 0) fxMark(x, G - 17);
  }
  if (t <= 1.18 && t > 0.65) {
    const k = (1.18 - t) / 0.53,
      dy = top + 13 + (G - top - 22) * k * k;
    place(bomb, x - 8, dy - 10);
    if (k > 0.35) {
      box(x - 4, dy - 21, 1, 7, grey);
      box(x + 3, dy - 18, 1, 5, dark);
    }
  }
  if (t <= 0.65) {
    place(mess, x - 17, G - 15);
    if (t > 0.37) inkBurst(x, G - 5, (0.65 - t) / 0.28);
  }
}
function obstacle(e, tm) {
  const { kind, t } = e,
    x = round(px + roadAt(e.m, scale) - travel);
  if (x < -73 || x > W + 90 || (e.used && ['bell', 'lunch', 'star'].includes(kind))) return;
  extraObject(e, x, tm);
  if (kind === 'stamp' && !e.used) {
    const low = e.site === 2;
    const y = low ? G - 14 : G - 78 + round(sin(tm * 4) * 2);
    drawStamp(e.site, x, y);
    const a = low ? 1 : -1;
    const tip = low ? y - 21 : y - 26;
    line(x, tip, x, tip - 9 * a, ink, 2);
    line(x - 4, tip - a * 4, x, tip, ink, 2);
    line(x + 4, tip - a * 4, x, tip, ink, 2);
  }
  if (kind === 'pair') {
    for (let p of [-16, 16]) {
      oval(x + p, G, 14, 1, mid);
      place(cone, x + p - 12, G - 26);
    }
  }
  if (kind === 'cone') {
    oval(x, G, 14, 1, mid);
    place(cone, x - 12, G - 26);
  }
  if (kind === 'rail') {
    oval(x, G, 21, 1, mid);
    place(rail, x - 19, G - 27);
  }
  if (kind === 'poop') projectile(x, t, tm);
  if (kind === 'low' || kind === 'flock') {
    oval(x, G - 1, 12, 1, mid);
    crowAt(x, G - 41, tm);
    if (kind === 'flock') {
      crowAt(x + 20, G - 83, tm + 0.18);
      crowAt(x - 18, G - 88, tm + 0.09);
    }
    if (t > 0.2 && t < 1.7) {
      let y = G - (kind === 'flock' ? 121 : 74) + round(sin(10 * tm) * 1.5);
      box(x - 7, y - 3, 15, 16, paper);
      box(x - 1, y - 1, 3, 9);
      line(x - 5, y + 4, x - 1, y + 8, ink, 2);
      line(x + 4, y + 4, x, y + 8, ink, 2);
    }
  }
  if (kind === 'bell' && !e.used) {
    let y = G - 77 + round(3 * sin(tm * 4));
    place(gift, x - 10, y - 11);
    cross(x - 16, y - 5, (floor(tm * 4) % 2) + 2);
    cross(x + 15, y + 4, 2);
    cross(x + 10, y - 11, 1);
  }
}
function cue(x, y, down = false) {
  box(x - 7, y - 7, 15, 15, paper);
  const a = down ? 1 : -1;
  line(x, y - 5 * a, x, y + 4 * a, ink, 2);
  for (const d of [-1, 1]) line(x + d * 4, y, x, y + 4 * a, ink, 2);
}
function extraObject(e, x, tm) {
  if (e.kind === 'books') {
    oval(x, G, 22, 1, mid);
    for (let j = 0; j < 9; j++) {
      const a = x - 18 + [0, -2, 3, 0, 2, -1][j % 6],
        b = G - 11 - j * 11;
      const side = j % 2 ? 3 : 0;
      box(a, b, 36, 11);
      box(a + side, b + 2, 33, 6, paper);
      box(a + side + 2, b + 4, 24 - j, 1, mid);
      if (j % 3 === 0) box(a + side + 7, b + 2, 3, 8);
    }
    box(x - 5, G - 102, 10, 3);
    cue(x - 8, G - 114);
    cue(x + 8, G - 114);
  } else if (e.kind === 'lunch') {
    const y = G - 13;
    for (let j = 0; j < 3; j++) {
      const rise = mod(tm * 13 + 5 * j, 11);
      const a = x - 7 + j * 7 + round(sin(rise * 0.6) * 2);
      line(a, y - 8 - rise, a - 1, y - 5 - rise, grey, 2);
    }
    oval(x, G, 14, 1, mid);
    for (let j = 0; j < 5; j++) box(x - 14 + j * 2, y + j * 2, 28 - 4 * j, 2);
    box(x - 6, y + 10, 12, 2);
    box(x - 11, y + 2, 22, 2, paper);
    line(x + 4, y + 1, x + 15, y - 12, ink, 2);
    line(x + 6, y + 1, x + 19, y - 8, ink, 2);
    cue(x, G - 40, true);
  } else if (e.kind === 'star') {
    const y = G - 145 + round(sin(tm * 5) * 3);
    for (let j = -12; j <= 12; j++) {
      const dx = round(22 / (abs(j) + 1));
      const w = min(12, dx);
      box(x - w, y + j, w * 2 + 1, 1);
    }
    cross(x, y, 5, paper);
    cross(x - 17, y - 7, 2);
    cross(x + 15, y + 10, 2);
    cue(x - 8, y - 24);
    cue(x + 8, y - 24);
  } else if (e.kind === 'sign') {
    box(x - 21, G - 20, 3, 20);
    box(x + 18, G - 20, 3, 20);
    box(x - 25, G - 28, 50, 21);
    box(x - 23, G - 26, 46, 17, paper);
    type(['第五教室', '风雨操场', '大操场'][e.site], x, G - 17, 10);
    box(x - 18, G - 6, 36, 2);
    cue(x, G - 39);
  }
}
function player(idle, tm) {
  let x = px,
    y = G - alt;
  oval(x, G, round(17 - alt * 0.07), 1, '#a7a9a2');
  let frame = idle
    ? tm % 3.2 > 0.0 && tm % 3.2 < 0.135
      ? 11
      : 10
    : hitTime > 1.14 && !duck && !alt
      ? 12
      : duck
        ? 8 + (floor(tm * 8) % 2)
        : alt > 0
          ? velocity > 0
            ? 6
            : 7
          : floor(travel / 14) % 6;
  if (hitTime > 0 && hitTime < 1.02 && floor(hitTime * 11) % 2) pen.globalAlpha = 0.6;
  if (guard) {
    for (let i = 0; i < 4; i++) {
      let a = tm * 3 + i * PI * 0.5;
      cross(x + 24 * cos(a), y - 23 + 21 * sin(a), i % 2 ? 2 : 3);
    }
  }
  if (flap > 0) {
    const d = round(9 * (1 - flap / 0.28));
    for (const side of [-1, 1]) {
      const a = x + side * (13 + d);
      for (let j = 0; j < 3; j++)
        line(a, y - 5 + j * 3, a + side * (10 - j * 3), y - 10 + j * 4, ink, 2);
    }
  }
  if (idle && sin(tm * 3) > 0) {
    const sprite = boys[frame];
    pen.drawImage(sprite, 0, 0, 48, 34, x - 22, y - 45, 48, 34);
    pen.drawImage(sprite, 0, 34, 48, 14, x - 22, y - 12, 48, 14);
  } else place(boys[frame], x - 22, y - 46);
  pen.globalAlpha = 1;
}
function inkBurst(x, y, t) {
  for (let i = 0; i < 12; i++) {
    const d = (i % 2 ? 1 : -1) * (4 + i * 2);
    const r = round(t * 1.5 + i) % 3;
    const a = x + (d + d * t) * 0.77,
      b = y - (3 + ((i * 13) % 21)) * sin(PI * t);
    if (r === 1) box(a, b, 2, 2);
    else if (r === 2) dot(a, b);
    else line(a, b, a + d * 0.12, b - 2);
  }
}
function titleScene(t) {
  const p = round(W * 0.46);
  let life = mod(t + 1.35, 3.8);
  let bx = p + round(sin(t * 1.52) * 6),
    by = G - round(min(H * 0.23, 118)) + round(cos(t * 2.3) * 3);
  crowAt(bx, by, t);
  if (life < 0.65) {
    fxMark(bx - 29, by - 5);
  } else if (life < 1.56) {
    const k = (life - 0.65) / 0.91;
    place(bomb, p - 4, by + 8 + (G - by - 26) * k * k);
    if (k > 0.35) {
      box(p + 1, by + 1 + (G - by - 26) * k * k, 1, 6, grey);
      box(p + 7, by + 6 + (G - by - 26) * k * k, 1, 4, grey);
    }
  } else if (life < 3.41) {
    place(mess, p - 13, G - 15);
    let u = (life - 1.56) * 2.8;
    if (u < 1) {
      inkBurst(p + 3, G - 7, u);
      for (let i of [-1, 1]) {
        box(p + 4 + i * (13 + u * 14), G - 14 - 15 * sin(u * PI), 3, 3);
        box(p + 4 + i * (8 + u * 9), G - 9 - 9 * sin(u * PI), 2, 2);
      }
    }
  }
  const x = round(W * 0.755);
  oval(x, G, 14, 1, mid);
  place(cone, x - 12, G - 26);
  player(true, t);
}
function route() {
  const s = 11;
  const span = 62,
    midX = round(W / 2),
    y = round(H * 0.15);
  let progress = mod(distance / ZONE_METRES, 1);
  const sky = weatherState(distance);
  const label = (sky.kind === 'clear' ? '' : sky.name + '  ') + (paceAt(runTime) / 10).toFixed(1) + '×';
  type(label, midX, y + 14, 10, dark);
  const from = stops[zone],
    to = stops[(zone + 1) % 4];
  type(from, midX - span - (from.length * s) / 2 - 9, y, s, dark);
  type(to, midX + span + (to.length * s) / 2 + 9, y, s, grey);
  for (let a = midX - span; a <= midX + span; a += 4) box(a, y, 2, 1, mid);
  box(midX - span - 1, y - 1, 3, 3, dark);
  box(midX + span - 1, y - 1, 3, 3, grey);
  const mark = round(midX - span + progress * 2 * span);
  box(midX - span, y, mark - midX + span, 1, dark);
  box(mark - 2, y - 11, 5, 8);
  box(mark - 3, y - 10, 7, 5);
  box(mark - 1, y - 4, 3, 2);
  dot(mark, y - 1);
  box(mark - 1, y - 9, 3, 3, paper);
}
function playScene(t) {
  route();
  for (let e of obstacles) obstacle(e, t);
  for (let b of effects) {
    if (b.flash) cross(b.x, b.y, b.life > 0.18 ? 3 : 1, ink);
    else box(b.x, b.y, b.life > 0.16 ? 3 : 2, b.life > 0.16 ? 2 : 1, b.life > 0.12 ? grey : mid);
  }
  if (!alt) {
    for (let i = 0; i < 3; i++) {
      const b = mod(floor(travel / 2) + i * 7, 22);
      box(px - 16 - b, G - (duck ? 6 : 11) - i * 4, 3 + floor(b / 3), 1, i === 1 ? dark : grey);
    }
  }
  player(false, t);

  if (noticeTime > 0) {
    pen.globalAlpha = clamp(noticeTime * 4, 0, 1);
    const s = 13;
    type(notice, W / 2, round(H * 0.236) - min(5, round((1.35 - noticeTime) * 5)), s, ink);
    pen.globalAlpha = 1;
  }
}
function paint() {
  if (!W || !H || !Number.isFinite(H)) return;
  pen.save();
  const idle = mode === 'ready',
    tm = idle ? clock : runTime;
  if (shaking > 0 && mode === 'run' && !reducedMotion.matches)
    pen.translate(round(1.5 * sin(tm * 163)), round(sin(tm * 141)));
  if (challenge) renderChallenge();
  else {
    scenery(travel, tm, idle, distance);
    if (idle) titleScene(tm);
    else playScene(tm);
  }
  paintPaper();
  pen.restore();
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const downHolds = new Set();
let lastTime = 0,
  drawnAt = 0;
function loop(now) {
  let dt = min(0.075, max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (overlay === 'trial' && !reducedMotion.matches && now - drawnAt >= 50) {
    const active = document.querySelector('#choices button:is(:hover,:focus-visible)');
    if (active)
      renderVignette(active.querySelector('canvas'), lanes[Number(active.id.slice(-1))].art, now / 1000);
    drawnAt = now;
  }
  if (overlay === 'album' && previewStamp >= 0) {
    previewClock += dt;
    if (now - drawnAt >= 32 && has(issues | runIssues, previewStamp)) {
      picture(previewStamp, reducedMotion.matches ? 1 : previewClock);
      drawnAt = now;
    }
  }
  if (!overlay) {
    if (mode === 'run') {
      // The room clock continues through background tabs and slow frames.
      if (race?.playing) dt = race.delta(runTime);
      while (dt > 1e-9 && mode === 'run') {
        let step = min(1 / 120, dt);
        update(step);
        dt -= step;
      }
      paint();
    } else if (mode === 'ready') {
      clock += dt;
      if (now - drawnAt > 33) {
        paint();
        drawnAt = now;
      }
    }
  }
  requestAnimationFrame(loop);
}
function tap(id, func) {
  $(id).addEventListener('click', (ev) => {
    ev.currentTarget.blur();
    func();
  });
}
tap('play', () => start());
tap('rankName', openRank);
tap('rankOpen', openRank);
tap('rankResultOpen', openRank);
tap('rankSave', rankSave);
tap('rankGuest', useGuest);
tap('rankRefresh', () => showRankRows(boardMode));
for (const btn of $('rankTabs').querySelectorAll('button')) btn.onclick = () => showRankRows(btn.dataset.board);
$('rankNick').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); rankSave(); } });
rankHome();
tap('mute', toggleSound);
tap('openBook', openAlbum);
tap('viewBook', openAlbum);
tap('currentEdition', () => showSection('run', previewStamp));
tap('allEditions', () => showSection('all', previewStamp));
tap('onlyUnread', () => showSection('unread'));
tap('challenge', () => dialog('trial'));
tap('more', togglePause);
tap('pauseKey', () => {
  if (mode === 'ready') start();
  togglePause();
});
tap('home', home);
tap('close', togglePause);
tap('mainAction', mainAction);
$('curtain').addEventListener('click', (ev) => {
  if (ev.target === $('curtain') && overlay !== 'lost') togglePause();
});
function holdDown(key) {
  crouch();
  downHolds.add(key);
  $('duckKey').classList.add('pressed');
}
function upDown(key) {
  downHolds.delete(key);
  if (!downHolds.size) {
    duck = false;
    $('duckKey').classList.remove('pressed');
    if (mode === 'run' && !overlay) paint();
  }
}
function showJump() {
  $('jumpKey').classList.add('pressed');
}
function hideJump() {
  $('jumpKey').classList.remove('pressed');
}
function bindInput(el, low) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || overlay) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    if (low) holdDown(e.pointerId);
    else {
      leapPress();
      showJump();
    }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(ev, (e) => (low ? upDown(e.pointerId) : hideJump()));
  el.addEventListener('click', (e) => {
    if (!e.detail && e.target !== screen) {
      if (low) {
        holdDown('key');
        setTimeout(() => upDown('key'), 480);
      } else leapPress();
    }
  });
}
bindInput(screen, false);
bindInput($('jumpKey'), false);
bindInput($('duckKey'), true);
const leapKeys = ['Space', 'ArrowUp', 'KeyW'],
  lowKeys = ['KeyS', 'ArrowDown'];
window.addEventListener(
  'keydown',
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let key = e.code;
    if (race?.dialogOpen) return;
    if (race?.playing && key === 'Escape') { race.quit(); return; }
    if (overlay === 'rank') {
      if (key === 'Escape') { e.preventDefault(); closeRank(); }
      return;
    }
    if (starting) { if (key === 'Escape') home(); return; }
    if (key === 'Enter' && document.activeElement?.tagName === 'A') return;
    if (overlay === 'album' && ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(key)) {
      e.preventDefault();
      turnPage(['ArrowDown', 'ArrowRight'].includes(key) ? 1 : -1);
      return;
    }
    if (key === 'KeyT' && mode === 'ready' && !e.repeat && (!overlay || overlay === 'trial')) {
      e.preventDefault();
      if (overlay) closeModal();
      else dialog('trial');
      return;
    }
    if (overlay === 'trial' && /^Digit[1-3]$/.test(key) && !e.repeat) {
      e.preventDefault();
      start(false, lanes[Number(key.slice(-1)) - 1].id);
      return;
    }
    if (
      ['Space', 'Enter'].includes(key) &&
      document.activeElement?.tagName === 'BUTTON' &&
      document.activeElement.matches(':focus-visible')
    )
      return;
    if (![...leapKeys, ...lowKeys, 'KeyP', 'Escape', 'KeyM', 'KeyB', 'Enter', 'Slash'].includes(key))
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (key === 'KeyB') {
      if (overlay === 'album') returnFromAlbum();
      else openAlbum();
      return;
    }
    if (key === 'KeyM') {
      toggleSound();
      return;
    }
    if (['KeyP', 'Escape', 'Slash'].includes(key)) {
      if (overlay === 'lost') {
        if (key === 'Escape') home();
      } else {
        if (!overlay && key === 'KeyP' && mode === 'ready') start();
        togglePause();
      }
      return;
    }
    if (overlay) {
      if (key === 'Enter') mainAction();
      else if (leapKeys.includes(key)) leapPress();
      return;
    }
    if (key === 'Enter' && mode === 'ready') {
      start();
      return;
    }
    if (leapKeys.includes(key) || key === 'Enter') {
      leapPress();
      showJump();
    }
    if (lowKeys.includes(key)) holdDown(key);
  },
  { capture: true, passive: false },
);
window.addEventListener('keyup', (e) => {
  if (lowKeys.includes(e.code)) upDown(e.code);
  if (leapKeys.includes(e.code) || e.code === 'Enter') hideJump();
});
window.addEventListener('blur', () => {
  clearInput();
  pause(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInput();
    pause(true);
  }
  lastTime = performance.now();
});
let resized;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resized);
  resized = requestAnimationFrame(layout);
});
screen.addEventListener('contextmenu', (e) => e.preventDefault());
audioIcon();
icon('close', 'x');
logo();
samples();
commitPaper();
home();
layout();
if (rankEnabled) race = setupRace({
  currentName: () => nickname,
  available: () => mode === 'ready' && !overlay && !starting,
  begin: (seed) => { beginGame(false, 'late', { room:true, seed }); $('laneName').textContent = '好友赛'; },
  metres: () => score,
  home,
  unlock: () => sfx.unlock()
});
requestAnimationFrame(loop);
