// Dorm workshops happen after class. They are not a second move on the board.
// A player chooses whether to keep a card or spend it on a student-led activity.
import { sites, dormIndices } from './board.js'
import { dues } from './dorms.js'

const projects = {
  'landmark-008': ['楼层数学夜', '把黑板上的规律藏进门牌号，整层楼都来解谜了。'],
  'landmark-012': ['交换生茶话会', '交换生带来了家乡点心，今晚大家试着用英语点单。'],
  'landmark-010': ['骰子统计局', '两张长桌拼成了实验台，楼友轮流掷骰，画出点数分布。'],
  'wing-064': ['熄灯前辩论赛', '“早八应不应该取消？”正反两队挤满了活动室。'],
  'landmark-009': ['光影猜谜夜', '一张床单变成银幕，猜对投影的人接过了下一轮的手电筒。'],
  'landmark-011': ['走廊飞花令', '一句诗从楼道这头传到那头，最后一位同学接上了下半句。'],
  'landmark-007': ['纸桥承重赛', '大家拿出厚厚的课本，见证冠军纸桥扛住最后一本。'],
  'landmark-001': ['枕边换书会', '旧书交换后，每本书里都多了一张来自上位读者的便签。'],
  'landmark-020': ['宿舍旧照展', '几根棉线和一盒木夹子，把这一学期的故事挂满了长廊。'],
  'landmark-022': ['小车送信赛', '巡线车带着留言条绕过纸箱，停到了收信人的座位前。'],
  'wing-095': ['银杏书签课', '叶脉压进书签，窗前的秋色就这样被留了下来。'],
  'wing-092': ['三色光影秀', '三束光投上白墙，大家用手影演了一出彩色短剧。'],
  'wing-046': ['楼牌设计坊', '楼友轮流涂上一笔，拼成了新楼牌的底稿。'],
  'landmark-016': ['楼层接力队', '接力棒带着全楼的签名，楼下田径场见！'],
  'landmark-013': ['羽球训练营', '你在活动室教握拍，楼友们约好周末一起上场。'],
  'landmark-004': ['互助答疑夜', '一人讲一道拿手题，临走时每张便利贴都有了答案。'],
  'wing-032': ['家乡美食会', '餐桌铺开，各地小吃旁边摆着手写的家乡故事。'],
  'landmark-006': ['迎新破冰会', '木铎节奏响起，新同学按拍子介绍自己，名字一下就记住了。'],
}
export function workshop(i) {
  const [title, story] = projects[sites[i].id]
  return { title, story, card: sites[i].card }
}
export const stipend = (level) => 18 + 12 * level
export const venueFee = (g, i) => Math.ceil(dues(g, i) / 2)
export function venues(g) {
  const p = g.players[g.turn]
  if (g.phase !== 'report' || !g.result?.pass || g.result.venue || !p[sites[p.pos].card]) return []
  return dormIndices
    .filter((i) => {
      const b = g.dorms[i]
      return b && b.owner !== g.turn && b.condition > 0 && !g.booked.includes(i)
    })
    .sort((a, b) => g.dorms[b].level - g.dorms[a].level || venueFee(g, a) - venueFee(g, b))
}
export function bookVenue(g, i, add) {
  const p = g.players[g.turn],
    b = g.dorms[i],
    host = g.players[b.owner]
  const { title, card } = workshop(p.pos)
  const rent = venueFee(g, i),
    pay = stipend(b.level)
  p[card]--
  p.cash += pay
  p.star++
  p.nights++
  host.cash += rent
  host.collected += rent
  g.booked.push(i)
  b.condition--
  g.result.venue = { i, rent }
  if (!b.condition) add(g, sites[i].name + ' 夜校散场后停租，需修缮')
  add(
    g,
    p.name +
      ' 在' +
      sites[i].name +
      '开办「' +
      title +
      '」，获 ' +
      pay +
      ' 经费、1 学分，' +
      host.name +
      ' 收场租 ' +
      rent,
  )
}
