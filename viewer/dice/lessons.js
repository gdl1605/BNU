// These small activities are pure data. All players, including spectators, can
// reconstruct the same board from the stop ID and the host's challenge number.
const quiz = (title, questions) => (seed) => {
  const [task, correct, wrongA, wrongB, explain] = questions[seed % questions.length]
  const choices = [wrongA, wrongB]
  const slot = (seed + Math.floor(seed / questions.length)) % 3
  choices.splice(slot, 0, correct)
  return { kind: 'choice', title, task, choices, solution: [slot], explain }
}

function lineUp(title, rows) {
  return (seed) => {
    const [task, ...parts] = rows[seed % rows.length]
    const order = parts.map((_, i) => i)
    // Fisher-Yates with a reproducible local seed. Never start already solved.
    let word = seed + 371
    for (let i = order.length - 1; i > 0; --i) {
      word = (word * 48271) % 2147483647
      const j = word % (i + 1)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    if (order.every((n, i) => n === i)) order.push(order.shift())
    return {
      kind: 'order',
      title,
      task,
      choices: order.map((i) => parts[i]),
      solution: parts.map((_, i) => order.indexOf(i)),
      explain: parts.join(' '),
    }
  }
}

function chalkboard(seed) {
  const start = (seed % 7) + 1,
    delta = ((seed >> 3) % 4) + 2
  const styles = [
    [(n) => start + n * delta, '每次加 ' + delta + '。'],
    [(n) => start + (n * (n + 1)) / 2, '相邻两项的差依次为 1、2、3、4。'],
    [(n) => start * 2 ** n, '每一项都是前一项的两倍。'],
  ]
  const [rule, explain] = styles[seed % styles.length]
  const numbers = Array.from({ length: 5 }, (_, n) => rule(n))
  const hole = 2 + (seed % 3),
    target = numbers[hole]
  const choices = [target - 1, target + 2, target + 1]
  const slot = (seed >> 2) % 4
  choices.splice(slot, 0, target)
  numbers[hole] = '?'
  return {
    kind: 'numbers',
    title: '黑板接力',
    task: '补上数列中缺少的数字。',
    numbers,
    choices: choices.map(String),
    solution: [slot],
    explain,
  }
}

function bridge(seed) {
  // The four weights have unique pairwise sums. Only one of the six
  // possible pairs balances the beam.
  const choices = [2, 4, 5, 9]
  const pairs = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const solution = pairs[seed % pairs.length]
  const left = choices[solution[0]] + choices[solution[1]]
  return {
    kind: 'balance',
    title: '纸桥配重',
    task: '从下方选两块配重，让纸桥两端一样重。',
    choices: choices.map((n) => n + ' 克'),
    values: choices,
    left,
    solution,
    explain: solution.map((i) => choices[i]).join(' + ') + ' = ' + left + ' 克，桥面恢复水平。',
  }
}

const routes = [
  { walls: [1, 5], solution: [2, 2, 1, 1] },
  { walls: [3, 4], solution: [1, 1, 2, 2] },
  { walls: [2, 3, 5], solution: [1, 2, 2, 1] },
  { walls: [1, 7], solution: [2, 1, 1, 2] },
  { walls: [3, 5], solution: [1, 2, 2, 1] },
]
export function traceRoute(lesson, picks) {
  const history = [lesson.start]
  for (const pick of picks) {
    const prev = history.at(-1),
      next = prev + [-3, 1, 3, -1][pick]
    if (next < 0 || next > 8 || lesson.walls.includes(next) || Math.abs((prev % 3) - (next % 3)) > 1)
      return { history, blocked: true }
    history.push(next)
  }
  return { history, blocked: false }
}
function robot(seed) {
  const r = routes[seed % routes.length]
  const flip = (seed >> 3) % 2
  const rotate = (cell) => (flip ? 8 - cell : cell)
  const choices = ['上', '右', '下', '左']
  const solution = r.solution.map((dir) => (flip ? (dir + 2) % 4 : dir))
  return {
    kind: 'path',
    title: '巡线机器人',
    task: '用 4 步把小车开到旗子处，避开路障。',
    choices,
    start: rotate(0),
    goal: rotate(8),
    walls: r.walls.map(rotate),
    solution,
    explain: '一条可行路线是 ' + solution.map((i) => choices[i]).join('、') + '。',
  }
}
function studio(seed) {
  const mixes = [
    ['橙色', [0, 1], '#e9873a'],
    ['紫色', [0, 2], '#8966ab'],
    ['绿色', [1, 2], '#57a771'],
  ]
  const [target, solution, tint] = mixes[seed % 3]
  const choices = ['红', '黄', '蓝']
  return {
    kind: 'mix',
    title: '版画调色盘',
    task: '从三原色颜料里选两种，调出' + target + '。',
    choices,
    tint,
    solution,
    explain: solution.map((i) => choices[i]).join('色与') + '色调出了' + target + '。',
  }
}
// An old save can be halfway through the previous multiple-choice question.
// Keep that exact question until the end of the turn.
export function diceCount(seed) {
  const sum = 3 + (seed % 9)
  const answer = 6 - Math.abs(sum - 7)
  const vals = [answer > 1 ? answer - 1 : 3, answer + 1]
  const slot = Math.floor(seed / 4) % 3
  vals.splice(slot, 0, answer)
  const examples = Array.from({ length: 6 }, (_, i) => [i + 1, sum - i - 1]).filter(
    ([, b]) => b >= 1 && b <= 6,
  )
  return {
    kind: 'diceCount',
    title: '骰子实验室',
    task: '一红一蓝两颗六面骰，点数和为 ' + sum + ' 的情况有几种？',
    sum,
    choices: vals.map((n) => n + ' 种'),
    solution: [slot],
    explain:
      '按红、蓝顺序列出 ' +
      examples.map((p) => '(' + p.join(',') + ')').join(' ') +
      '，共 ' +
      answer +
      ' 种。',
  }
}
function dicePairs(seed) {
  const sum = 3 + (seed % 9)
  const pairs = Array.from({ length: 36 }, (_, k) => [1 + Math.floor(k / 6), 1 + (k % 6)])
  const solution = pairs.flatMap(([r, b], k) => (r + b === sum ? [k] : []))
  return {
    kind: 'dice',
    title: '骰子实验室',
    task: '点亮所有点数和为 ' + sum + ' 的格子。红骰看行，蓝骰看列。再点一次可取消。',
    sum,
    pairs,
    choices: pairs.map(([r, b]) => '红' + r + ' 蓝' + b),
    solution,
    explain:
      '按红、蓝顺序有 ' +
      solution.map((k) => '(' + pairs[k].join(',') + ')').join(' ') +
      '，共 ' +
      solution.length +
      ' 种。',
  }
}
function memory(seed, title, choices) {
  let v = seed + 3251
  const solution = Array.from({ length: 4 }, () => {
    v = (v * 48271) % 2147483647
    return (v >>> 6) % 4
  })
  return {
    kind: 'memory',
    title,
    task: '记住亮起的四个符号，随后按相同顺序点亮。',
    choices,
    solution,
    explain: '正确顺序是 ' + solution.map((i) => choices[i]).join('、') + '。',
  }
}
export const hits = (q, picks) =>
  picks.filter((v, i) => Math.abs(v - q.targets[i]) <= q.tolerance).length
function rhythm(seed, title, verb) {
  const targets = [26 + (seed % 42), 30 + ((seed >> 2) % 46), 24 + ((seed >> 5) % 51)]
  return {
    kind: 'timing',
    title,
    task: '指针经过绿区时点击「' + verb + '」。三次命中两次即可。',
    targets,
    verb,
    tolerance: 15,
    choices: [],
    solution: targets,
    explain: '越靠近绿区中心，时机越准确。',
  }
}
const lessons = {
  'wing-032': (seed) => {
    const foods = ['米饭', '烧茄子', '番茄蛋', '冬瓜汤', '酸奶', '煎蛋']
    const indices = [
      [3, 1, 0],
      [4, 0, 2],
      [5, 2, 3],
      [2, 0, 1],
      [0, 5, 4],
      [1, 4, 3],
    ][seed % 6]
    return {
      kind: 'meal',
      title: '食堂打菜员',
      task: '照单打菜，按从左到右的顺序放入餐盘。',
      choices: foods,
      solution: indices,
      explain: '取餐单：' + indices.map((i) => foods[i]).join('、'),
    }
  },
  'landmark-006': (seed) => memory(seed, '木铎回声', ['一', '二', '三', '四']),
  'landmark-009': (seed) => memory(seed, '投影记忆', ['月', '云', '花', '星']),
  'landmark-013': (seed) => rhythm(seed, '决胜发球', '击球'),
  'landmark-016': (seed) => rhythm(seed, '百米接力', '交棒'),
  'wing-092': (seed) => {
    const [target, solution, tint] = [
      ['青色', [1, 2], '#37bfca'],
      ['黄色', [0, 1], '#ffd453'],
      ['品红', [0, 2], '#df53c0'],
    ][seed % 3]
    const choices = ['红光', '绿光', '蓝光']
    return {
      kind: 'light',
      title: '光色解锁',
      task: '叠加两束灯光，调成' + target + '。注意这里用的是光，不是颜料。',
      choices,
      tint,
      solution,
      explain: solution.map((i) => choices[i]).join('和') + '叠加会得到' + target + '。',
    }
  },
  'landmark-020': lineUp('校史时光墙', [
    ['按从清晨到深夜的顺序摆放相片。', '操场晨跑', '午间广播', '落日余晖', '星空观测'],
    ['从入学到毕业，按先后顺序整理相片。', '迎新报到', '新生典礼', '毕业答辩', '学位授予'],
    ['按拍摄时间从早到晚挂好照片。', '08:15', '11:40', '15:20', '20:30'],
  ]),

  'landmark-004': quiz('小老师上课啦', [
    [
      '要让同学理解“等分”，哪种演示最合适？',
      '把同一张纸对折两次',
      '展示两张大小不同的纸',
      '在纸上随手画三条线',
      '两次对折再展开，四个部分面积相等。',
    ],
    [
      '学生说“我没听懂”，你会怎样找到他卡住的地方？',
      '请他示范已会的步骤',
      '立刻换一道更难的题',
      '只把结论重复三遍',
      '先找出已掌握的步骤，才能定位具体困难。',
    ],
    [
      '怎样确认全班都能独立完成一道题？',
      '每个人先独立作答',
      '请举手最快的同学答',
      '自己完整演示一次',
      '独立作答可以看出每位同学的理解程度。',
    ],
  ]),
  'wing-046': studio,
  'wing-095': lineUp('标本柜整理', [
    ['顺着春夏秋冬排列校园景色。', '玉兰初开', '荷花盛放', '银杏金黄', '雪落京师'],
    ['把植物的生长阶段从早到晚排好。', '种子', '萌芽', '开花', '结果'],
    ['把比例尺从小到大排好。', '1∶5000', '1∶1000', '1∶500', '1∶100'],
  ]),
  'landmark-022': robot,
  'wing-064': quiz('论据接力', [
    [
      '对方说“所有人都喜欢早八”。哪条信息能直接反驳？',
      '小林明确不喜欢早八',
      '早八教室很亮',
      '昨天有一节早八',
      '只要找到一个反例，就能推翻“所有人”这个判断。',
    ],
    [
      '要论证图书馆应该延时开放，哪条证据最相关？',
      '闭馆时仍有很多人在排队',
      '图书馆的台阶很长',
      '昨天借出许多小说',
      '闭馆时仍有未满足的需求，直接支持延时开放。',
    ],
    [
      '大家说新车棚减少了乱停。哪种比较更可靠？',
      '比较改造前后同一时段记录',
      '只看竣工那一天的照片',
      '询问一个建车棚的人',
      '比较相似条件下的记录能减少其他因素的影响。',
    ],
  ]),
  'landmark-001': lineUp('书架归位', [
    ['按索书号字母升序排列。', 'A-12', 'B-08', 'D-05', 'G-02'],
    ['同一系列按卷号从小到大上架。', '卷二', '卷六', '卷九', '卷十二'],
    ['按出版时间先后排列。', '1998 年', '2002 年', '2017 年', '2024 年'],
  ]),
  'landmark-010': dicePairs,
  'landmark-012': lineUp('外语角拼句', [
    ['帮交换生问“图书馆在哪里？”', 'Where', 'is', 'the', 'library?'],
    ['拼出“我们去打球吧”。', 'Let’s', 'play', 'basketball!'],
    ['拼出“这儿可以坐吗？”', 'May', 'I', 'sit', 'here?'],
    ['向同学打听现在几点。', 'What', 'time', 'is', 'it?'],
  ]),
  'landmark-008': chalkboard,
  'landmark-007': bridge,
  'landmark-011': lineUp('诗句复原', [
    ['李白《静夜思》，按原诗顺序点选。', '床前明月光', '疑是地上霜', '举头望明月', '低头思故乡'],
    ['王之涣《登鹳雀楼》，按原诗顺序点选。', '白日依山尽', '黄河入海流', '欲穷千里目', '更上一层楼'],
    ['孟浩然《春晓》，按原诗顺序点选。', '春眠不觉晓', '处处闻啼鸟', '夜来风雨声', '花落知多少'],
  ]),
}

export const hasLesson = (id) => Object.hasOwn(lessons, id)
export function lessonFor(id, seed = 0) {
  if (!hasLesson(id)) return null
  return lessons[id](seed)
}
export function acceptsPick(lesson, picks, pick) {
  if (lesson.kind === 'timing')
    return Number.isInteger(pick) && pick >= 0 && pick <= 100 && picks.length < 3
  return (
    Number.isInteger(pick) &&
    pick >= 0 &&
    pick < lesson.choices.length &&
    picks.length < lesson.solution.length &&
    (['path', 'memory'].includes(lesson.kind) || !picks.includes(pick))
  )
}
export function solved(lesson, picks) {
  if (picks.length !== lesson.solution.length) return false
  if (lesson.kind === 'timing') return hits(lesson, picks) >= 2
  if (lesson.kind === 'path') {
    const { history, blocked } = traceRoute(lesson, picks)
    return !blocked && history.at(-1) === lesson.goal
  }
  if (['mix', 'balance', 'light', 'dice'].includes(lesson.kind))
    return lesson.solution.every((i) => picks.includes(i))
  return lesson.solution.every((n, i) => n === picks[i])
}
