import { svg } from './theme.js'
import { items, outfit, presets, presetId, lookName, same, maxSaved } from './wardrobe.js'
import { thumbnails } from './wardrobe-icons.js'

const sections = {
  sets: '套装',
  plumage: '羽色',
  hat: '帽饰',
  glasses: '眼镜',
  neck: '颈饰',
  favorites: '收藏',
}
const icons = {
  heart: 'M12 21C10 19 2 14 2 8.4A5.4 5.4 0 0 1 12 5.7 5.4 5.4 0 0 1 22 8.4C22 14 14 19 12 21Z',
  dice: 'M3 7l13-5 5 15-14 5L2 7z M7 9l.4-.1M11.5 12l.4-.1M16 15l.4-.1',
  undo: 'M3 10h11a6 6 0 0 1 0 12H9M9 4l-6 6 6 6',
  clear: 'M5 6a9 9 0 1 1-1.7 9 M5 2v5h5',
  none: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20 M5 19 19 5',
  voice: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  check: 'M4 12l6 6 10-12',
  arrow: 'M2 12h20l-6-6m6 6-6 6',
}
function mark(name) {
  return `<svg aria-hidden="true" class="mark ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${icons[name]}"/></svg>`
}
export function closet(game, view) {
  const wardrobe = game.wardrobe,
    thumbs = thumbnails(game)
  let tab = 'sets',
    choices,
    tip = ''
  function list() {
    if (tab === 'sets')
      return Object.entries(presets).map(([id, item]) => ({
        id,
        name: item.name,
        look: outfit(id),
        slot: 'sets',
      }))
    if (tab === 'favorites')
      return wardrobe.saved.map((look, i) => ({
        id: String(i),
        name: '搭配 ' + String(i + 1).padStart(2, '0'),
        look,
        slot: 'sets',
      }))
    return Object.entries(items[tab]).map(([id, name]) => ({
      id,
      name,
      look: outfit({ ...presets.classic, [tab]: id }),
      slot: tab,
    }))
  }
  function markup(resume = false) {
    const current = wardrobe.current
    const saved = wardrobe.favorite !== -1
    const preset = presetId(current)
    choices = list()
    const card = ({ id, name, look }, i) => {
      const on = tab in items ? current[tab] === id : same(current, look)
      const data = tab === 'sets' ? 'data-skin' : 'data-item'
      const art =
        id === 'none'
          ? mark('none')
          : `<canvas width="224" height="224" data-index="${i}" aria-hidden="true"></canvas>`
      const label =
        tab === 'favorites'
          ? Object.keys(items)
              .map((s) => items[s][look[s]])
              .join(' · ')
          : name
      return `<button class="piece" ${data}="${id}" title="${label}" aria-pressed="${on}">
        <span class="specimen">${art}${on ? '<i>' + mark('check') + '</i>' : ''}</span>
        <span class="piece-name">${name}</span></button>`
    }
    const empty = `<div class="no-outfits">${mark('heart')}<p>还没有收藏的搭配</p><small>选好装扮，点右上角的爱心就能保存。</small></div>`
    const notice = !wardrobe.persistent
      ? '当前浏览器无法保存，装扮仅本次有效'
      : tip ||
        (tab === 'favorites' && wardrobe.saved.length
          ? '已收藏　' + wardrobe.saved.length + ' / ' + maxSaved
          : '')
    return `
    <section class="wardrobe" aria-label="自由换装">
      <div class="kicker">${svg('feather', 20)}京师羽色图鉴</div>
      <h2>乌鸦衣帽间</h2>
      <div class="categories" role="group" aria-label="装扮分类">
        ${Object.entries(sections)
          .map(([k, label]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${label}</button>`)
          .join('')}
      </div>
      <div class="collection">${choices.map(card).join('') || empty}</div>
      <div class="tailor">
        <button data-dress="shuffle">${mark('dice')}随机搭配</button>
        <button data-dress="undo" ${wardrobe.canUndo ? '' : 'disabled'}>${mark('undo')}撤销</button>
        <button data-dress="reset" ${preset === 'classic' ? 'disabled' : ''}>${mark('clear')}还原</button>
      </div>
      <div class="closet-note" role="status">${notice || (game.touch ? '单指旋转 · 双指缩放' : '')}</div>
    </section>
    <div class="outfit-name">
      <small>当前装扮</small><strong>${lookName(current)}</strong>
      <button data-dress="save" aria-pressed="${saved}" title="${wardrobe.saved.length} / ${maxSaved}">${mark('heart')}${saved ? '已收藏' : '收藏搭配'}</button>
    </div>
    <div class="inspect">
      ${Object.entries({ full: '全身', face: '眼喙', wing: '飞羽', feet: '脚爪' })
        .map(
          ([k, v]) =>
            `<button data-focus="${k}" aria-pressed="${view.focus === k && !view.fly}">${v}</button>`,
        )
        .join('')}
      <i></i>
      <button data-to="motion" aria-pressed="${view.fly}">${svg('bird', 20)}${view.fly ? '收翼' : '展翅'}</button>
      <button data-to="caw">${mark('voice')}鸣叫</button>
    </div>
    <footer class="bottom">
      <div class="keys"><span>移动鼠标旋转</span><span>滚轮缩放</span><span><kbd>空格</kbd>切换动作</span></div>
      <button class="season" data-to="play">${resume ? '穿戴并继续游戏' : '穿戴并进入校园'} ${mark('arrow')}</button>
    </footer>`
  }
  function choose(btn) {
    const { skin, item, tab: target, dress } = btn.dataset
    tip = ''
    if (target) tab = target
    else if (skin) wardrobe.wear(skin)
    else if (item) {
      if (tab === 'favorites') wardrobe.wear(wardrobe.saved[Number(item)])
      else wardrobe.change(tab, item)
    } else if (dress === 'undo') wardrobe.undo()
    else if (dress === 'shuffle') wardrobe.shuffle()
    else if (dress === 'reset') wardrobe.wear('classic')
    else if (dress === 'save') {
      if (!wardrobe.toggle()) {
        tip = '收藏已满，选中一套后再点爱心可取消收藏。'
        tab = 'favorites'
      } else
        tip =
          wardrobe.favorite >= 0 ? '已加入收藏　' + wardrobe.saved.length + ' / ' + maxSaved : '已取消收藏'
    } else return false
    game.skin = presetId(wardrobe.current) || 'custom'
    game.model.setSkin(wardrobe.current)
    if (!target) game.sound('take')
    return true
  }
  function mount(host) {
    thumbs.queue(host, choices)
  }
  return {
    markup,
    choose,
    mount,
    draw: thumbs.draw,
    reset() {
      tab = 'sets'
      tip = ''
    },
  }
}
