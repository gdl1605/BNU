export const colors = {
  ink: '#202522',
  paper: '#F1EBDD',
  gold: '#BCA477',
  pine: '#405448',
  red: '#963E40',
}
export const serif = '"STSong","Songti SC","SimSun",serif'
export const script = '"STKaiti","KaiTi",serif'
export const sans = '"Microsoft YaHei","PingFang SC",sans-serif'
export const numerals = 'Georgia,"Times New Roman",serif'
// Shared 32-unit outlines for DOM navigation and the camera overlay.
export const paths = {
  feather:
    'M2 30Q9 25 14 17L6 22Q6 18 10 13L11 16L12 10Q16 6 21 4L19 9L23 3L31 1Q31 8 27 14L23 15L26 16Q21 23 14 24L17 20L11 24L7 25L3 31ZM10 23Q20 17 28 5Q19 16 10 23Z',
  drop: 'M21 1C14 10 29 14 27 22C26 29 19 32 11 29C4 27 2 21 5 15C8 9 15 6 21 1Z',
  dropInk:
    'M8 14C10 19 18 17 21 23C22 26 18 29 13 27C7 26 4 21 8 14ZM17 9C17 14 23 14 24 18C18 16 12 14 17 9Z',
  food: 'M2 19Q3 12 12 9L9 4L15 6L19 3L22 8Q30 12 30 20Q30 28 16 28Q2 28 2 19ZM14 10Q6 12 6 21Q8 15 14 10ZM20 10Q26 18 25 23Q30 15 20 10Z',
  trophy:
    'M7 3H25V6H31Q31 17 22 17Q21 20 18 21V25L24 27V30H8V27L14 25V21Q10 19 10 17Q1 17 1 6H7ZM7 8H4Q5 13 9 14ZM25 8L23 14Q27 13 28 8ZM11 5Q10 15 15 17Q12 13 13 5Z',
  scooter:
    'M7 16A7 7 0 1 0 14 24H18A7 7 0 1 0 24 16L20 5H14V8H18L19 12H5V15H10L14 21H13Q12 17 7 16ZM3 23A4 4 0 1 1 11 23A4 4 0 1 1 3 23M21 23A4 4 0 1 1 29 23A4 4 0 1 1 21 23',
  pin: 'M16 31C13 25 5 19 5 12A11 11 0 1 1 27 12C27 19 19 26 16 31ZM16 7A5 5 0 1 0 16 17A5 5 0 1 0 16 7',
  star: 'M16 0Q17 14 30 16Q17 17 16 32Q14 19 1 16Q14 14 16 0Z',
  leaf: 'M1 25Q4 4 30 2Q29 25 9 25L25 7Q11 20 3 30Z',
  bird: 'M2 19L10 15Q15 6 21 6Q26 6 27 10Q31 10 32 14L25 13Q23 25 14 24L12 30H8L10 24L5 23L0 25L4 20ZM21 10A1.6 1.6 0 1 0 24.2 10A1.6 1.6 0 1 0 21 10',
}
export const svg = (id, size = 24) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${paths[id]}"/></svg>`
export function variables() {
  for (const [k, c] of Object.entries({ ...colors, serif, script, sans, numerals }))
    document.documentElement.style.setProperty('--' + k, c)
}
export const missions = [
  ['first', '向京师广场打个招呼', '第一次命中同学'],
  ['umbrella', '伞下也不安全', '正中一把雨伞'],
  ['thief', '校园卡，借我刷一下', '叼走校园卡或试卷'],
  ['snack', '今天食堂吃什么', '吃掉一份食物'],
  ['combo', '一鸦三响', '完成三连击'],
  ['ride', '两轮也能飞', '骑上电瓶车'],
  ['gold', '京师金羽', '赢下一场轰炸大赛'],
]
export function journal(game) {
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem('bnu.crow.book')) || []
    } catch {
      return []
    }
  }
  const earned = new Set(read())
  game.book = earned
  game.achieve = (id) => {
    if (earned.has(id)) return
    earned.add(id)
    try {
      localStorage.setItem('bnu.crow.book', JSON.stringify([...earned]))
    } catch {}
    game.stamp = { text: missions.find(([key]) => key === id)[1], time: game.t }
  }
  let heat = 0
  game.chaos = {
    level: 0,
    until: -1,
    add(n) {
      heat = Math.min(100, heat + n)
      const was = this.level
      this.level = Math.min(5, Math.ceil(heat / 20))
      if (this.level > was) this.until = game.t + 3.3
    },
    tick(dt) {
      this.add(-Math.min(heat, dt * 1.1))
    },
  }
}
