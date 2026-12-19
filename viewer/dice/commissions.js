// Each pair is one campus story. The stamp stays with the player. Selling
// or closing a dorm only changes who is eligible for this round's dividend.
import { sites, findSite, dormIndices } from './board.js'

export const facilityPay = 12
const plans = [
  [1, 'wing-095', '银杏标本墙', '窗外的银杏落了。把四季的叶片压成标本，装进楼道的玻璃柜。'],
  [2, 'wing-092', '三色夜灯', '晚归的同学总找不到钥匙孔。用三色灯光给每一层留一束光。'],
  [3, 'wing-046', '雨天画廊', '把雨后校园的颜色印成版画，挂满宿舍一楼的长廊。'],
  [4, 'wing-064', '窗边辩论角', '把靠窗的两排椅子面对面摆好。楼友们想为早八辩上一场。'],
  [5, 'landmark-020', '时光长廊', '把毕业照按年份挂上墙，让每一届都能找到自己的那一张。'],
  [6, 'landmark-016', '晨跑驿站', '晨跑队的最后一棒总在楼下会合。给他们准备一张补给台。'],
  [7, 'landmark-013', '羽球借用柜', '谁还有一副空球拍？把闲置球拍集中起来，楼友就能随时约球。'],
  [8, 'wing-032', '家乡小餐桌', '把食堂的热菜按家乡分组，每周请一位同学介绍自己的拿手菜。'],
  [9, 'landmark-022', '快递小车', '快递又堆到门口了。给小车编好路线，帮值班同学分送包裹。'],
  [10, 'landmark-009', '露台放映室', '把投影仪搬上露台，熄灯前放一部同学们拍的短片。'],
  [11, 'landmark-011', '诗笺信箱', '林荫道边放一只信箱，投进半句诗，等另一位同学接下半句。'],
  [12, 'landmark-007', '纸桥工坊', '洗衣机转完还要等一会儿。把废纸板做成桥，试试能托几本书。'],
  [13, 'landmark-010', '骰子桌游角', '把两颗骰子的点数组合画成棋盘，今晚就在公共桌开一局。'],
  [14, 'landmark-012', '双语留言板', '交换生想认识邻居。把中英文的问候写上门厅的小黑板。'],
  [15, 'landmark-008', '数字车位牌', '车棚里的单车总找不到。用数列给车位编号，让每辆车都有自己的位置。'],
  [16, 'landmark-006', '木铎风铃', '四个楼翼各挂一串风铃。风起时，四段铃声正好拼成迎新曲。'],
  [17, 'landmark-004', '互助讲台', '自习室只剩一个空位。把它留给小老师，每晚讲清一道难题。'],
  [18, 'landmark-001', '电梯口书架', '等电梯时刚好读完一页。把大家换下来的书按索书号排好。'],
]

const byStop = new Map()
export const facilities = plans.map(([number, id, title, story]) => {
  const dorm = dormIndices.find((i) => sites[i].number === number)
  const lesson = findSite(id)
  const pair = { dorm, lesson, title, story }
  byStop.set(dorm, pair)
  byStop.set(lesson, pair)
  return pair
})
export const facilityAt = (i) => byStop.get(i)
export function facilityStatus(g, who, i) {
  const pair = facilityAt(i),
    lot = g?.dorms[pair.dorm]
  const stamped = !!g?.players[who]?.stamps.includes(pair.lesson)
  const owned = Boolean(lot && lot.owner === who)
  const linked = owned && stamped
  const open = linked && lot.condition > 0
  return { ...pair, stamped, owned, linked, open, pay: open ? facilityPay : 0 }
}
export function extraIncome(g, i) {
  const b = g.dorms[i]
  return b ? facilityStatus(g, b.owner, i).pay : 0
}
export function opening(g, who, i) {
  const f = facilityStatus(g, who, i)
  if (!f.linked) return ''
  return (
    sites[f.dorm].name +
    ' · ' +
    f.title +
    (f.open ? ' 开放，每轮 +' + facilityPay + ' 经费' : ' 已解锁，修好宿舍后开放')
  )
}
