// Money is integral. A building with zero condition neither earns nor contributes
// to a district. All calculations are shared by the preview, the host and the AI.
import { extraIncome } from './commissions.js'
import { sites, dormIndices, isDorm, district } from './board.js'
export const maxCondition = 3,
  maxLevel = 3
export const health = ['停租', '待修', '轻损', '完好']
export const upgrades = ['基础宿舍', '自习室', '共享书吧']
export const wearEvents = ['楼道灯坏了', '水管渗水', '门锁松动', '洗衣机故障', '窗框松动', '车棚漏雨']
const existingDamage = {
  2: '感应灯坏了',
  3: '屋顶漏雨',
  4: '窗锁松动',
  5: '长廊老化',
  9: '快递推车坏了',
  10: '门禁故障',
  12: '洗衣机故障',
  13: '热水房检修',
  15: '车棚漏雨',
  16: '车棚破损',
  18: '洗衣房停用',
}
export const repairReason = (i, round) =>
  existingDamage[sites[i].number] || wearEvents[(i + round) % wearEvents.length]
export const holdings = (g, owner) => dormIndices.filter((i) => g.dorms[i]?.owner === owner)
export const occupied = (g, i) => !!g.dorms[i]
export const upgradePrice = (i, level) => Math.round(sites[i].cost * (level === 1 ? 0.53 : 0.81))
export const repairRate = (i) => Math.round(sites[i].cost * 0.105)
export const repairPrice = (g, i) => repairRate(i) * (maxCondition - g.dorms[i].condition)
export function invested(i, level) {
  let total = sites[i].cost
  for (let k = 1; k < level; k++) total += upgradePrice(i, k)
  return total
}
export const value = (g, i) => invested(i, g.dorms[i].level) - repairPrice(g, i)
export const sellPrice = (g, i) => Math.floor(value(g, i) * 0.8)
export const assets = (g, owner) => holdings(g, owner).reduce((sum, k) => sum + value(g, k), 0)
export function connectionBonus(g, i, owner = g.dorms[i]?.owner) {
  if (owner == null || !isDorm(i) || g.dorms[i]?.condition === 0) return 0
  return (
    25 *
    district(i).filter((j) => i !== j && g.dorms[j]?.owner === owner && g.dorms[j].condition > 0).length
  )
}
export function baseRent(i, level, condition) {
  return Math.round(sites[i].cost * [0, 0.35, 0.58, 0.86][level] * [0, 0.55, 0.8, 1][condition])
}
export function dues(g, i) {
  const b = g.dorms[i]
  return b ? Math.round((baseRent(i, b.level, b.condition) * (100 + connectionBonus(g, i))) / 100) : 0
}
export function income(g, i) {
  return Math.round(dues(g, i) * 0.34) + extraIncome(g, i)
}
export function revenue(g, owner) {
  return holdings(g, owner).reduce((sum, i) => sum + income(g, i), 0)
}
export function operations(g, i) {
  const b = g.dorms[i],
    p = g.players[g.turn]
  if (!isDorm(i) || !b || b.owner !== g.turn) return []
  const options = []
  if (b.condition < maxCondition) {
    const cost = repairPrice(g, i)
    if (p.repair > 0)
      options.push({ key: 'fixCard' + i, label: '使用维修券', sub: '免费修至完好', icon: 'ticket' })
    options.push({
      key: 'fix' + i,
      label: '修缮宿舍',
      cash: -cost,
      disabled: p.cash < cost,
      icon: 'repair',
    })
    options.push({ key: 'rewire' + i, label: '亲手维修', icon: 'sun', sub: '点亮楼灯可免单' })
  }
  if (b.level < maxLevel) {
    const cost = upgradePrice(i, b.level)
    options.push({
      key: 'upgrade' + i,
      label: '增建' + upgrades[b.level],
      cash: -cost,
      disabled: b.condition < maxCondition || p.cash < cost,
      sub: b.condition < maxCondition ? '先修至完好' : undefined,
      icon: 'home',
    })
  }
  options.push({ key: 'sell' + i, label: '出售宿舍', cash: sellPrice(g, i), icon: 'coin' })
  return options
}
export function applyOperation(g, i, o) {
  const p = g.players[g.turn],
    b = g.dorms[i]
  p.cash += o.cash || 0
  if (o.key.startsWith('sell')) {
    g.conditions[i] = b.condition
    delete g.dorms[i]
  } else if (o.key.startsWith('upgrade')) b.level++
  else {
    if (o.key.startsWith('fixCard')) p.repair--
    b.condition = maxCondition
  }
}
export function settleRound(g, add) {
  for (const [owner, p] of g.players.entries()) {
    const pay = revenue(g, owner)
    p.cash += pay
    p.collected += pay
    if (pay) {
      const extra = holdings(g, owner).reduce((sum, i) => sum + extraIncome(g, i), 0)
      add(g, p.name + ' 的宿舍经营收入 +' + pay + (extra ? '（含设施 +' + extra + '）' : ''))
    }
  }
  // Four complete rounds between inspections. The last settlement never
  // damages an asset after the owner's last chance to repair it.
  if (g.round % 4 || g.round === g.limit) return
  const broken = []
  for (const i of dormIndices) {
    const b = g.dorms[i]
    if (b && b.condition > 0 && --b.condition === 0) broken.push(sites[i].name)
  }
  if (broken.length) add(g, '宿舍停租 · ' + broken.join('、') + '，修缮后恢复收入')
  add(g, '宿舍巡检 · 已购楼栋耐久 −1，回合开始可远程修缮')
}
