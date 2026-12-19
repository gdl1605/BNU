// A look is four stable IDs. Only IDs from this catalogue are accepted from storage.
export const items = {
  plumage: { ink: '墨羽', indigo: '靛蓝', silver: '霜银', jade: '孔雀青', auburn: '栗棕', violet: '暮紫' },
  hat: {
    none: '摘下帽子',
    winter: '冬青圣诞帽',
    scholar: '流苏学士帽',
    painter: '酒红贝雷帽',
    ranger: '野外观察帽',
  },
  glasses: { none: '摘下眼镜', round: '金丝圆镜', shades: '飞行墨镜', rose: '玫瑰镜' },
  neck: { none: '取下颈饰', winter: '铃铛围巾', bow: '藏青领结', silk: '波点丝巾', trail: '松绿三角巾' },
}
export const slots = Object.keys(items)
export const presets = {
  classic: { name: '墨羽常服', plumage: 'ink', hat: 'none', glasses: 'none', neck: 'none' },
  winter: { name: '圣诞限定', plumage: 'ink', hat: 'winter', glasses: 'none', neck: 'winter' },
  scholar: { name: '京师学士', plumage: 'indigo', hat: 'scholar', glasses: 'round', neck: 'bow' },
  painter: { name: '湖畔画家', plumage: 'auburn', hat: 'painter', glasses: 'none', neck: 'silk' },
  ranger: { name: '林间巡游', plumage: 'jade', hat: 'ranger', glasses: 'shades', neck: 'trail' },
  rose: { name: '玫瑰假日', plumage: 'silver', hat: 'none', glasses: 'rose', neck: 'silk' },
}
export function outfit(value) {
  const source = typeof value === 'string' && Object.hasOwn(presets, value) ? presets[value] : value
  return Object.fromEntries(
    slots.map((slot) => {
      const id = source?.[slot]
      return [slot, typeof id === 'string' && Object.hasOwn(items[slot], id) ? id : presets.classic[slot]]
    }),
  )
}
export const signature = (look) => slots.map((slot) => look[slot]).join('/')
export const same = (a, b) => signature(a) === signature(b)
export function presetId(look) {
  return Object.keys(presets).find((id) => same(presets[id], look))
}
export function lookName(look) {
  return presets[presetId(look)]?.name || items.plumage[look.plumage] + ' · 自由搭配'
}
export const festive = (look) => look.hat === 'winter' || look.neck === 'winter'
export const maxSaved = 6
const key = 'bnu.crow.wardrobe.v1'
export function wardrobe(getStorage = () => window.localStorage) {
  let current = outfit('winter'),
    saved = [],
    storage,
    persistent = false
  const history = []
  try {
    storage = getStorage()
    persistent = true
    const old = storage.getItem('bnu.skin')
    if (old === 'classic') current = outfit(old)
    const data = JSON.parse(storage.getItem(key))
    if (data?.current && typeof data.current === 'object') current = outfit(data.current)
    if (Array.isArray(data?.saved)) {
      for (const entry of data.saved) {
        if (
          entry &&
          slots.every((s) => typeof entry[s] === 'string' && Object.hasOwn(items[s], entry[s])) &&
          !saved.some((x) => same(x, entry))
        )
          saved.push(outfit(entry))
        if (saved.length === maxSaved) break
      }
    }
  } catch {
    /* Private sessions can still mix outfits. */
  }
  function write() {
    try {
      storage.setItem(key, JSON.stringify({ current, saved }))
      persistent = true
      // Keep the former two-skin client usable on a rollback.
      storage.setItem('bnu.skin', festive(current) ? 'winter' : 'classic')
    } catch {
      persistent = false
    }
  }
  function wear(value) {
    const next = outfit(value)
    if (same(next, current)) return
    if (history.length === 30) history.shift()
    history.push(current)
    current = next
    write()
  }
  return {
    get current() {
      return current
    },
    get saved() {
      return saved
    },
    get persistent() {
      return persistent
    },
    get canUndo() {
      return history.length > 0
    },
    get favorite() {
      return saved.findIndex((x) => same(x, current))
    },
    wear,
    change(slot, id) {
      if (slots.includes(slot) && Object.hasOwn(items[slot], id)) wear({ ...current, [slot]: id })
    },
    undo() {
      if (!history.length) return
      current = history.pop()
      write()
    },
    shuffle() {
      const result = {}
      for (const slot of slots) {
        const ids = Object.keys(items[slot]).filter((id) => slot !== 'plumage' || id !== current[slot])
        result[slot] = ids[Math.floor(Math.random() * ids.length)]
      }
      wear(result)
    },
    toggle() {
      const index = this.favorite
      if (index >= 0) saved.splice(index, 1)
      else if (saved.length < maxSaved) saved.push(current)
      else return false
      write()
      return true
    },
  }
}
