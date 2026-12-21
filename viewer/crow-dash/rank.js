// Anonymous public leaderboard. The offline artifact marks its document as offline
// and never performs a network request, even when opened by a local web server.
const API = 'https://bnu-crow-dash-score-v5.gdl1605.chatgpt.site';
export const rankNames = {
  classic: ['经典长跑', '人类逃跑样本', '最远逃窜距离'],
  angel: ['天使路', '全校清白人士名录', '中招少者居前'],
  late: ['赶早八', '迟到未遂名单', '余时多者居前'],
  history: ['京师时空跑', '失踪百年人员表', '双印、集印优先'],
};
export const onlineRank = () =>
  typeof location !== 'undefined' &&
  /^https?:$/.test(location.protocol) &&
  document.documentElement?.dataset.edition !== 'offline';
export function normalizeNick(value) {
  const nickname = String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');
  return /^[\p{L}\p{N}_· .\-]{2,12}$/u.test(nickname) && /[\p{L}\p{N}]/u.test(nickname) ? nickname : '';
}
async function request(path, body, timeout = 6500) {
  if (!onlineRank()) throw Error('offline');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
    });
    if (!response.ok) throw Error('HTTP ' + response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
export function requestTicket(mode, nick) {
  return request('/api/run', { mode, nick }, 7000);
}
export function sendResult(ticket, mode, data, score, runTime, hp) {
  const finite = (v) => Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
  return request('/api/finish', {
    id: ticket.id, token: ticket.token,
    score: finite(score), elapsedMs: finite(runTime * 1000),
    hits: finite(mode === 'classic' ? 3 - hp : data?.hits),
    tokens: finite(data?.tokens), pairs: finite(data?.pairs),
    remainingMs: finite((data?.remaining ?? 0) * 1000),
    completed: mode === 'classic' || !!(mode === 'late' ? data?.arrived : data?.finished),
    bestCombo: finite(data?.bestCombo),
  });
}
export function fetchBoard(mode) {
  return request('/api/board?mode=' + encodeURIComponent(mode) + '&limit=30');
}
export function rowScore(mode, row) {
  switch (mode) {
    case 'angel': return row.hits + ' 次 · 连躲 ' + row.bestCombo;
    case 'late': return Math.floor(row.remainingMs / 1000) + ' 秒余裕';
    case 'history': return row.pairs + '/5 双印 · ' + row.tokens + '/15 章';
    default: return row.score + ' m';
  }
}
