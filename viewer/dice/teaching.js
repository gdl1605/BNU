// Classroom vignettes are drawn locally and reconstructed from the same picks
// on a player's screen and on spectators' screens.
import { avatar } from './avatars.js'
import { die, icon } from './icons.js'

export function diceLab(q, picks, mine) {
  const face = (n, red) => die(n, 30, red ? '#b53825' : '#195da3')
  const dice = Array.from({ length: 6 }, (_, k) => k + 1)
  const cells = q.pairs
    .map(([r, b], i) => {
      const on = picks.includes(i)
      const locked = !mine || (!on && picks.length === q.solution.length)
      const control = mine ? `data-action="${on ? 'unpick' : 'pick'}${i}"` : ''
      return (
        (b === 1 ? face(r, true) : '') +
        `<button type="button" ${control} class="lab-square" aria-pressed="${on}" aria-label="红 ${r} 蓝 ${b}" ${locked ? 'disabled' : ''}>${on ? icon('check', 21) : '<i></i>'}</button>`
      )
    })
    .join('')
  return `<div class="dice-lab" role="group" aria-label="红蓝骰子配对">
  <div class="lab-head"><b>目标和 ${q.sum}</b><span>已选 ${picks.length} / ${q.solution.length} 组</span></div>
  <div class="lab-matrix"><strong>＋</strong>${dice.map((n) => face(n, false)).join('')}${cells}</div></div>`
}
function scenery(content, cls = '') {
  return `<svg viewBox="0 0 460 136" preserveAspectRatio="none" aria-hidden="true" class="scenery ${cls}">${content}</svg>`
}
function blackboard(q, picks) {
  const chalk =
    scenery(`<g stroke="#f2fce8" fill="none" opacity=".34" stroke-width="2"><path d="M-6 52L36 14L61 51ZM29 23l6 8 8-7M398 21h48m-35-10v38m4-26 18 11 14-23"/><circle cx="425" cy="112" r="29"/><path d="M425 84v28h29m-414-5q3-20 17-15t2 22m-28-15h40"/></g>
 <path d="M75 114Q208 119 369 113" stroke="#d4e4ac" stroke-dasharray="4 6" stroke-width="2" opacity=".5"/>
 <g transform="translate(321 119) rotate(2)"><rect x="0" width="55" height="17" fill="#cb8652" rx="4"/><rect x="0" y="10" width="55" height="7" fill="#48434e" rx="2"/></g>
 <path stroke="#ffefac" d="M93 132h28m-55 0h17" stroke-width="6" stroke-linecap="round"/>`)
  const terms = q.numbers
    .map((n) => (n === '?' ? `<b>${q.choices[picks[0]] || '?'}</b>` : `<span>${n}</span>`))
    .join('')
  return `<div class="math-class">${chalk}<div class="blackboard-title">数  列  接  力</div><div class="sequence" aria-label="数列">${terms}</div></div>`
}
function conversation(q, picks, skin) {
  const words = q.solution
    .map((_, i) => (picks[i] === undefined ? '<i>···</i>' : '<b>' + q.choices[picks[i]] + '</b>'))
    .join(' ')
  return `<div class="conversation"><div class="speaker">${avatar(skin, 56)}<b>我</b></div><div class="speech" lang="en">${words}</div></div>`
}
function rostrum(skin, label, side) {
  return `<div class="rostrum ${side}">${avatar(skin, 66)}<b>${label}</b></div>`
}
function debate(q, picks, skin) {
  return `<div class="debate-hall"><div class="debate-stage">
 ${rostrum(skin, '我方', 'left')}<div class="debate-vs"><b>VS</b><span>辩论赛</span></div>${rostrum((skin + 1) % 4, '对方', 'right')}
 </div><div class="argument">${q.choices[picks[0]] || '选一张论据卡，轮到你发言了'}</div></div>`
}
const hillScene = `
 <path d="M0 54l35-15 58 40 39-19 45 19 64-30 51 21 71-33 97 28v71H0Z" fill="#b3c4ac"/>
 <path d="M0 78l47-19 85 31 53-12 44 24 51-28 54 10 52-21 74 20v53H0Z" fill="#7da8a0"/>
 <path d="M0 107q42-34 114-1t113-3q60-32 102-7t131-6v46H0Z" fill="#568785"/>
 <path d="M0 114h460v22H0Z" fill="#9ac5be"/>
 <path d="M53 120h60m24 8h23m85-10h64m52 6h50" stroke="#f9ebc6" stroke-width="2" stroke-linecap="round"/>`
function scroll(q, picks) {
  const rows = q.solution
    .map((_, i) =>
      picks[i] === undefined
        ? `<span class="empty-line">${i + 1}</span>`
        : `<span>${q.choices[picks[i]]}</span>`,
    )
    .join('')
  return `<div class="poetry-scroll">${scenery(hillScene)}<div class="verse-rows">${rows}</div><b class="red-chop">京<br/>师</b></div>`
}
const motifs = [
  '<path fill="#ffeb92" stroke="#a66b25" d="M31 32A16 16 0 0 1 15 6 16 16 0 1 0 31 32Z"/>',
  '<path d="M11 32a9 9 0 0 1-2-18 12 12 0 0 1 23 2 8 8 0 1 1 0 16Z" fill="#fffdf3" stroke="#3f7fa5"/>',
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        `<ellipse transform="rotate(${a} 20 20)" cx="20" cy="11" rx="6.5" ry="9" fill="#f07977" stroke="#b3434d"/>`,
    )
    .join('') + '<circle cx="20" cy="20" r="6" fill="#ffe888"/>',
  '<path fill="#ffdd5e" stroke="#94621f" d="M20 2l6 12 12 1-9 9 2 13-11-7-11 7 2-13-9-9 12-1Z"/>',
]
export function filmIcon(n, word) {
  return `<svg width="32" height="32" viewBox="-2 -2 44 44" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">${motifs[n]}</svg><small>${word}</small>`
}
function cinema(q, picks, shown) {
  const frames = q.solution
    .map((k, i) => {
      const n = shown ? picks[i] : k
      return n == null
        ? `<span class="film-space">${i + 1}</span>`
        : `<span class="symbol sym${n}" style="--order:${shown ? 0 : i}">${filmIcon(n, q.choices[n])}</span>`
    })
    .join('')
  return `<div class="film"><div class="memory">${frames}</div></div>`
}
function bridge(q, picks) {
  const right = picks.reduce((sum, k) => sum + q.values[k], 0)
  const angle = Math.max(-8, Math.min(8, right - q.left))
  const brace = `<path d="M200 135l30-47 30 47Z" fill="#a06541" stroke="#593b32" stroke-width="3"/><path d="M217 134l13-23 13 23Z" fill="#835438"/>`
  return `<div class="bridge-box river ${!angle ? 'level' : ''}">${scenery(hillScene + brace)}
 <div class="bridge" style="transform:rotate(${angle}deg)"><span>${q.left} 克</span><span>${right} 克</span></div>
 <b class="level-state">${angle === 0 ? '平衡' : angle < 0 ? '左侧重' : '右侧重'}</b></div>`
}
export function teachingStage(g, q, mine, site) {
  const p = g.players[g.turn]
  switch (site.id) {
    case 'landmark-008':
      return blackboard(q, g.picks)
    case 'landmark-012':
      return conversation(q, g.picks, p.skin)
    case 'landmark-010':
      return g.legacyDice ? null : diceLab(q, g.picks, mine)
    case 'wing-064':
      return debate(q, g.picks, p.skin)
    case 'landmark-009':
      return cinema(q, g.picks, g.memoryShown)
    case 'landmark-011':
      return scroll(q, g.picks)
    case 'landmark-007':
      return bridge(q, g.picks)
    default:
      return null
  }
}

// Distinct classroom objects in the school directory; street views keep the
// actual building silhouettes. All the drawings fit the same short tile.
const classroomIcons = {
  adjust: `<rect x="14" y="5" width="90" height="53" rx="5" fill="#a96d39"/>
   <rect x="18" y="9" width="82" height="45" rx="3" fill="#255848"/>
   <path d="M25 38h67M24 45h52" stroke="#c7e7c1" stroke-dasharray="2 4" opacity=".4"/>
   <g font-size="16" text-anchor="middle" font-family="Georgia,serif" font-weight="bold"><text x="31" y="34" fill="#fffde3">2</text><text x="50" y="34" fill="#fffde3">4</text><text x="69" y="34" fill="#fffde3">8</text><text x="89" y="34" fill="#ffdc75">?</text></g>
   <path stroke="#ffde89" stroke-width="5" d="M15 56h88"/><path d="M24 52h10" stroke="#fff1d3" stroke-width="3"/><rect x="76" y="46" width="17" height="7" rx="2" fill="#d07745"/>`,
  visit: `<path d="M22 7h50q8 0 8 8v18q0 8-8 8H44L26 53l3-12h-7q-9 0-9-9V16q0-9 9-9Z" fill="#3a7897" stroke="#254e71" stroke-width="2"/>
   <text x="46" y="30" font-size="17" text-anchor="middle" fill="#fff7dc" font-family="Georgia,serif" font-weight="bold">Hi!</text>
   <path d="M65 31h34q8 0 8 8v8q0 7-7 7h-5l4 10-14-10H65q-7 0-7-7v-9q0-7 7-7Z" fill="#ffda7e" stroke="#b57040" stroke-width="2"/>
   <g fill="#8f482e"><circle cx="72" cy="43" r="3"/><circle cx="83" cy="43" r="3"/><circle cx="94" cy="43" r="3"/></g>`,
  reroll: `<g transform="translate(17 16) rotate(-13 22 22)">${die(5, 44, '#c43722')}</g>
   <g transform="translate(61 7) rotate(13 22 22)">${die(3, 44, '#2359a9')}</g><path d="M55 9l-4-6m10 6 2-6" stroke="#ac663b" stroke-width="3"/>`,
  debate: `<g transform="translate(5 2)">${avatar(0, 43)}</g><g transform="translate(71 2)">${avatar(1, 43)}</g>
   <path fill="#94412c" d="M5 39h44l-6 22H11Z"/><path fill="#30587c" d="M71 39h44l-6 22H77Z"/>
   <path d="M4 39h46m20 0h46" stroke="#6e442d" stroke-width="5"/><path fill="#f2aa39" d="M55 16l11-8-3 13 6 1-15 19 2-13h-5Z"/>
   <path d="M17 47h20m-17 6h14m50-6h20m-17 6h14" stroke="#fbe193" stroke-width="2"/>`,
  replay: `<g transform="rotate(-5 60 32)"><rect x="9" y="9" width="102" height="48" rx="5" fill="#273b43"/>
    <path d="M15 15h92M15 51h92" stroke="#f8edcc" stroke-dasharray="4 6" stroke-width="3"/>
    <rect x="15" y="20" width="27" height="26" rx="3" fill="#2f698e"/><rect x="46" y="20" width="27" height="26" rx="3" fill="#ffceb3"/><rect x="77" y="20" width="27" height="26" rx="3" fill="#97d1ec"/>
    ${[0, 2, 3].map((n, j) => `<g transform="translate(${17 + j * 31} 22) scale(.55)" stroke-width="2">${motifs[n]}</g>`).join('')}</g>`,
  poem: `<rect x="23" y="9" width="74" height="49" rx="3" fill="#ffefbc" stroke="#be8b4b" stroke-width="2"/>
    <circle cx="43" cy="24" r="10" fill="#df855c"/><path d="M23 49l9-13 13 7 14-17 15 16 13-7 10 10v12H23Z" fill="#7ea89a"/><path d="M23 55l18-9 23 7 17-8 16 4v8H23Z" fill="#397468"/>
    <path d="M21 6v54m78-54v54" stroke="#76462a" stroke-width="8"/><path d="M82 15v15m-6-15v10m-6-10v13" stroke="#564e34" stroke-width="2" stroke-dasharray="2 3"/>`,
  bridge: `<path d="M9 57h102m-91 5h17m27 0h27" stroke="#67a6b3" stroke-width="4"/>
   <path fill="#ae7242" stroke="#704323" stroke-width="2" d="M46 55l14-24 14 24Z"/>
   <g transform="rotate(-8 60 33)"><rect x="10" y="29" width="100" height="8" rx="3" fill="#ffcd62" stroke="#915428" stroke-width="2"/>
   <rect x="16" y="7" width="21" height="21" rx="4" fill="#396589"/><rect x="83" y="13" width="17" height="15" rx="3" fill="#c85d3f"/>
   <path d="M21 13h10m58 5h6" stroke="#fff1ca" stroke-width="2"/></g><circle cx="60" cy="33" r="6" fill="#ffefb4" stroke="#824826" stroke-width="2"/>`,
}
export function classroomIcon(t) {
  return `<svg width="115" height="65" viewBox="0 0 120 68" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="60" cy="61" rx="45" ry="5" fill="#476256" opacity=".14"/>${classroomIcons[t.key]}</svg>`
}
