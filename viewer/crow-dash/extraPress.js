// Persistent issue numbers 13–26 follow the 13 editions from v3.
// Copy is fictional. Historical notes, where present, have a separate source.
const extraStories = [
  [
    '书包先当上了老师',
    '天使路 · 护头',
    '天使路上按住 ↓，用书包挡住一次空袭。',
    '师兄说，没挨过鸦屎的当不了好老师。你把书包举过头顶。啪。第二天，书包收到了一份教案。',
  ],
  [
    '六只乌鸦交了白卷',
    '天使路 · 连躲六次',
    '在天使路连续应对六次袭击，保持衣服干净。',
    '一根树枝上，六只乌鸦齐刷刷地扭过头，看着你远去的背影。枝头传来一声叹息。“今年这届题，会动。”',
  ],
  [
    '晴天，宜撑伞',
    '天使路 · 黄昏特刊',
    '穿过整条天使路，走到最后一盏路灯下。',
    '毕业十年，师姐回校，走到这段路还是习惯性地撑开了伞。伞下很快多了两个陌生人。一问，都是同届的。',
    '果壳曾记述，北师大“天使路”冬夜栖满乌鸦，后来鸦群逐渐分散。',
    'https://m.guokr.com/article/447275/',
  ],
  [
    '借你三秒',
    '赶早八 · 闹钟',
    '赶早八时，二段跳接住一只闹钟。',
    '闹钟借了你三秒。你发消息问室友怎么还。室友秒回：“我知道了，我刚才怎么眨个眼就迟到了。”',
  ],
  [
    '老师也刚到',
    '赶早八 · 签到',
    '在倒计时结束前赶到教室。',
    '你一路超了七辆车，终于跟上前面的老师。两个人一起冲进教室，老师掏出一张课表。“同学，咱俩是不是跑反了？”',
  ],
  [
    '最早的一枚爪印',
    '京师时空跑 · 集印',
    '在时空跑中接住第一枚校史印章。',
    '档案员把印泥往前一推。你还在找章，一只乌鸦已经踩着纸走了过去。档案员点点头。“对，还是这枚。”',
    '1902 年创办的京师大学堂师范馆，是北京师范大学的前身。',
    'https://www.bnu.edu.cn/xxgk/xsyg/',
  ],
  [
    '自带前排',
    '京师时空跑 · 一九三二',
    '在 1932 年的路段连续跳过三块演讲告示牌。',
    '听讲地点又换了。人群往大操场赶，一张小板凳从你头顶飞过。两只乌鸦各叼一边，凳上还坐着一只。',
    '1932 年 11 月 27 日，鲁迅在师大演讲。听众越聚越多，会场从第五教室移到风雨操场，最后移至大操场。',
    'https://sdxs.bnu.edu.cn/xsyj/220874.html',
  ],
  [
    '合影请往中间靠',
    '京师时空跑 · 回到今天',
    '跑过五段校园时光，回到今天。',
    '你把刚拍的毕业照放在旧照片旁边。树变高了，楼也换了。第二排左起第三只乌鸦，还是闭着眼。',
  ],
  [
    '失物已自行配对',
    '短讯 · 晾衣绳',
    '跑步途中随机收到。',
    '室友说她只丢了一只白袜子。你说巧了，我也丢了一只。楼下，一只乌鸦穿着一双刚合脚的长筒袜。',
  ],
  [
    '学五最后一笼',
    '短讯 · 学五食堂',
    '跑步途中随机收到。',
    '阿姨揭开蒸笼，里面还剩三个包子。你说全要了。最靠边的那个慢慢转过身，露出一张黑嘴。',
  ],
  [
    '图书馆多了个插头',
    '短讯 · 靠窗座位',
    '跑步途中随机收到。',
    '你拔掉插头，窗台上那只乌鸦就垂下了头。你把插头插回去。它睁开一只眼，尾巴亮了一格。',
  ],
  [
    '银杏路清扫完毕',
    '短讯 · 银杏路',
    '跑步途中随机收到。',
    '最后一片叶子落进簸箕。你刚拍完劳动课的照片，树上响起一声口哨。第二批到了。',
  ],
  [
    '教九电梯超载',
    '短讯 · 教九',
    '跑步途中随机收到。',
    '电梯响了。门口的同学刚想退出来，一只乌鸦先往上蹦了蹦。电梯安静了一瞬。它落地。电梯又响了。',
  ],
  [
    '东门有车在叫',
    '短讯 · 东门车棚',
    '跑步途中随机收到。',
    '你在车棚找了半天，终于听见了自己的车铃。铃声越来越近。你抬头一看，车铃正往西门飞。',
  ],
  [
    '共享单车，拒绝共享',
    '赶早八 · 借车',
    '在车位按住 ↓，借到一辆单车。',
    '你扫了三次码，眼前的锁终于开了。车篮里的乌鸦拿过手机，点了个结束用车。它说：“我下节没课。”',
  ],
  [
    '包子也在考勤',
    '赶早八 · 早餐摊',
    '经过早餐摊按住 ↓，停下来吃一口。',
    '阿姨把两个包子塞给你。“快跑，别迟到！”你打开袋子。两个包子安静地坐在里面，其中一个正在查课表。',
  ],
  [
    '全校都在修外语',
    '时空跑 · 1902',
    '跳过师范馆的外文课本。',
    '先生让大家交外文作业。乌鸦递来一张纸，上面写着三个不同的“嘎”。先生看了半天，把它分到了博物科。',
    '京师大学堂师范馆设公共日语课，第二年分文、史地、数理化、博物四科。',
    'https://sdxs.bnu.edu.cn/xsyj/227025.html',
  ],
  [
    '门牌翻了，鸦没走',
    '时空跑 · 1916',
    '在高师二门翻转名牌（按 ↓）。',
    '你出门时翻了自己的名牌。头顶的乌鸦用嘴把它又翻了回来。账面显示：你既在校，又不在校。',
    '北京高师曾规定外出散步须在二门本人翻转名牌。',
    'https://sdxs.bnu.edu.cn/xsyj/237018.html',
  ],
  [
    '本堂课由兔子旁听',
    '时空跑 · 1955',
    '跃过新校园里穿过教室的小白兔。',
    '一只白兔从后门冲进来，从前门跑了出去。你刚把它画在笔记上，窗台上的乌鸦开始检查它的出勤率。',
    '1955 级历史系校友任伊临回忆，曾有小白兔从阶梯教室后门跑入、前门跑出，引起学生骚动。',
    'https://xyh.bnu.edu.cn/docs/2023-09/27c8193e28ce48e3a064e27b4bcd4a90.pdf#page=31',
  ],
  [
    '猪跑学结课了',
    '时空跑 · 结课特刊',
    '贯通五个时代，集齐五对印章。',
    '你在五个年代的印章前站定。档案员把它们摞成一本书。封面是“猪跑学”。一只迟到的乌鸦问，能不能把缺的八十年补回来。',
    '启功学生柴剑虹回忆，启功常将文学史跨时代讲授，还曾到学生宿舍续讲，戏称自己的方式为“猪跑学”。',
    'https://sdxs.bnu.edu.cn/xsyj/slxz/242755.html',
  ],
];

// One-bit-style vignettes on a 140 × 66 px newspaper panel. No font dependencies.
function extraArt(ctx, id, t) {
  const w = '#fafafa',
    k = '#101010',
    g = '#777777',
    m = '#b7b7b7',
    l = '#dedede';
  const { round, floor, sin, cos, PI, min, max } = Math;
  const tau = 2 * PI;
  const time = ((t % 4) + 4) % 4;
  const beat = (time * PI) / 2;
  const ramp = (at, duration) => min(1, max(0, (time - at) / duration));
  const box = (x, y, a = 1, b = 1, c = k) => {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(a), round(b));
  };
  function line(x, y, X, Y, shade = k, size = 1) {
    const n = max(1, round(max(Math.abs(X - x), Math.abs(Y - y))));
    for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, size, size, shade);
  }
  function disk(x, y, r, ry = r, c = k) {
    for (let j = -ry; j <= ry; j++) {
      const width = round(r * Math.sqrt(1 - (j / (ry + 0.25)) ** 2));
      box(x - width, y + j, 2 * width + 1, 1, c);
    }
  }
  function frame(x, y, a, b, paper = w, ink = k, n = 1) {
    box(x, y, a, b, ink);
    box(x + n, y + n, a - 2 * n, b - 2 * n, paper);
  }
  function flash(x, y, r = 3, c = k) {
    box(x - r, y, r * 2 + 1, 1, c);
    box(x, y - r, 1, r * 2 + 1, c);
    if (r > 3) box(x - 1, y - 1, 3, 3, c);
  }
  function rays(x, y, facing = 1) {
    for (let s = -1; s <= 1; s++)
      line(x + facing * 3, y + s * 2, x + facing * (s ? 7 : 9), y + s * 5, k, 1);
  }
  // Drawing coordinates are anchored at the bird's feet.
  function crow(x, y, dir = 1, flying = false, scale = 1, closed = false) {
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(dir * scale, scale);
    const pose = floor(time * 8) % 4;
    box(-7, -7, 10, 5);
    box(-5, -8, 6, 7);
    box(-9, -6, 3, 2);
    box(-10, -5, 4, 2);
    box(-1, -11, 6, 8);
    box(0, -12, 4, 1);
    box(4, -9, 4, 2);
    box(6, -8, 3, 1);
    if (closed) box(2, -8, 2, 1, w);
    else box(2, -10, 2, 2, w);
    if (flying) {
      const dy = [-9, -4, 4, -4][pose];
      line(-3, -7, -8, -6 + dy, k, 3);
      line(-4, -7, -11, -6 + dy, k, 2);
      line(-4, -6, -10, -4 + dy, k, 2);
      line(-3, -6, -7, -5 + dy, g);
    } else {
      box(-4, -2, 1, 2);
      box(1, -2, 1, 2);
      box(-4, -1, 3, 1);
      box(1, -1, 3, 1);
      box(-6, -6, 5, 1, g);
      box(-7, -5, 3, 1, g);
    }
    ctx.restore();
  }
  function head(x, y, hair = k) {
    box(x - 6, y - 4, 12, 9);
    box(x - 4, y + 5, 8, 2);
    box(x - 5, y - 3, 10, 8, w);
    box(x - 3, y + 4, 6, 2, w);
    box(x - 6, y - 6, 12, 5, hair);
    box(x - 4, y - 8, 8, 2, hair);
    box(x - 7, y - 5, 3, 7, hair);
    box(x - 3, y - 3, 4, 3, hair);
    box(x + 2, y, 1, 2);
    box(x + 5, y + 2, 2, 1);
  }
  function ground(y = 56) {
    box(8, y, 125, 1, g);
    box(18, y + 3, 18, 1, l);
    box(86, y + 3, 24, 1, m);
    box(115, y + 3, 5, 1, l);
    box(51, y + 1, 10, 1, l);
  }
  function twig(x, y, dir = 1) {
    line(x, y, x + dir * 37, y + 4, k, 2);
    line(x + dir * 31, y + 4, x + dir * 55, y + 1);
    line(x + dir * 8, y + 1, x + dir * 20, y - 9);
    line(x + dir * 12, y - 2, x + dir * 12, y - 8);
    line(x + dir * 31, y + 3, x + dir * 39, y + 8);
    line(x + dir * 34, y + 5, x + dir * 41, y + 5);
  }
  function steelBell(x, y) {
    disk(x, y, 7, 6);
    disk(x, y, 5, 4, m);
    box(x - 4, y - 2, 3, 2, w);
    box(x - 8, y + 2, 17, 2, k);
    box(x - 6, y + 4, 13, 1, g);
    box(x + 7, y - 2, 4, 2);
    box(x - 1, y - 8, 3, 3);
  }
  const numerals = [
    '75557',
    '26227',
    '71747',
    '71717',
    '55711',
    '74717',
    '74757',
    '71111',
    '75757',
    '75717',
  ];
  function number(x, y, value, scale = 1, c = k) {
    for (const digit of String(value)) {
      const rows = numerals[digit];
      if (rows)
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 3; i++)
            if (Number(rows[j]) & (4 >> i)) box(x + i * scale, y + j * scale, scale, scale, c);
      x += 4 * scale;
    }
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 140, 66);
  ctx.clip();
  box(0, 0, 140, 66, w);
  switch (id) {
    case 13: {
      const lift = ramp(0.35, 0.46) - ramp(3.4, 0.53);
      const impact = ramp(1.22, 0.48);
      const y = round(33 - 12 * lift + 4 * sin(PI * impact));
      ground();
      twig(137, 14, -1);
      crow(96, 16, -1);
      box(59, 49, 22, 7);
      box(63, 49, 15, 4, g);
      head(70, 42);
      for (const d of [-1, 1]) {
        line(70 + d * 7, 50, 70 + d * 17, 44, k, 3);
        line(70 + d * 17, 44, 70 + d * 15, y + 10, k, 3);
      }
      frame(64, y - 4, 12, 6, w, k, 2);
      frame(50, y, 40, 13, m, k, 2);
      frame(57, y + 3, 26, 8, w);
      box(60, y + 6, 20, 1, g);
      box(77, y + 6, 2, 3);
      if (time < 1.22) {
        const p = ramp(0.12, 1.1);
        disk(84 - 10 * p, 10 + p * p * 8, 2, 2);
        box(84 - 10 * p, 6 + p * p * 8, 1, 3);
      } else {
        box(69, y - 1, 13, 3);
        box(72, y - 3, 5, 3);
        for (let d of [-1, 1]) {
          box(74 + d * (5 + impact * 14), y - 5 - 8 * sin(impact * PI) + impact * 6, 3, 2);
          if (impact < 1) rays(70 + d * 19, y + 4, d);
        }
      }
      break;
    }
    case 14: {
      box(8, 24, 124, 2, k);
      line(7, 23, 19, 33, g, 2);
      line(130, 25, 123, 33, g, 2);
      for (let i = 0; i < 6; i++) {
        const x = 21 + 19 * i,
          turn = time > 1.2 + i * 0.13;
        crow(x, 24, turn ? 1 : -1, false, 1, turn && time < 2.6);
        const p = ramp(0.05 + i * 0.13, 0.75);
        if (p < 1) box(x - 4, 27 + round(28 * p * p), 2, 3);
        else {
          box(x - 8, 55, 11, 2, g);
          box(x - 4, 53, 3, 2, g);
          box(x + 6, 54, 2, 2, g);
        }
      }
      if (time > 1.8) {
        frame(48, 31, 44, 19, w, k, 2);
        number(55, 35, 0, 2);
        line(74, 34, 67, 46, k, 2);
        number(79, 35, 6, 2);
        if (time < 2.25) {
          rays(46, 39, -1);
          rays(93, 39);
        }
      }
      break;
    }
    case 15: {
      ground(59);
      twig(5, 19);
      twig(135, 16, -1);
      for (let i = 0; i < 4; i++) {
        const p = ramp(0.15 + i * 0.21, 1.5),
          side = i % 2 ? 1 : -1;
        crow(70 + side * (28 + 17 * floor(i / 2) + p * 46), 19 - p * 22 + 2 * sin(p * PI), side, p > 0);
      }
      const spread = ramp(0.5, 0.45);
      for (const d of [-1, 0, 1]) {
        const x = 70 + (d === 0 ? 0 : d * (43 - 27 * ramp(1.05 + (d + 1) * 0.34, 0.78)));
        box(x - 6, 49, 13, 10, d ? g : k);
        head(x, 43, d === 1 ? g : k);
      }
      box(69, 18, 2, 37);
      box(70, 55, 5, 2);
      box(74, 53, 1, 3);
      const r = round(5 + spread * 24);
      ctx.save();
      ctx.beginPath();
      ctx.rect(36, 14, 68, 19);
      ctx.clip();
      disk(70, 32, r, 15);
      ctx.restore();
      for (let i = -2; i <= 2; i++) disk(70 + i * r * 0.4, 32, max(1, round(r / 5)), 2, k);
      line(70, 18, 70 - r * 0.62, 31, m);
      line(70, 18, 70 + r * 0.62, 31, m);
      box(69, 14, 3, 5);
      break;
    }
    case 16: {
      const n = round(1.3 * sin(beat * 14) * (1 - ramp(1.4, 0.5))),
        x = 56 + n;
      ground(57);
      for (let d of [-1, 1]) {
        line(x + d * 9, 48, x + d * 14, 55, k, 3);
        disk(x + d * 15, 15, 8, 6);
        box(x + d * 15 - 3, 12, 4, 1, w);
        if (time < 1.45) rays(x + d * 23, 14, d);
      }
      disk(x, 32, 20);
      disk(x, 32, 17, 17, w);
      for (let i = 0; i < 12; i++)
        box(x + 14 * cos((tau * i) / 12), 32 + 14 * sin((tau * i) / 12), 2, 2, i % 3 === 0 ? k : m);
      line(x, 32, x - 8, 38, k, 2);
      const a = beat - 1.7 - ramp(1.25, 0.52) * 2.4;
      line(x, 32, x + 12 * cos(a), 32 + 12 * sin(a), k, 2);
      disk(x, 32, 2);
      const j = round(6 * sin(PI * ramp(1.3, 1)));
      crow(102, 57 - j, -1, false, 1.5);
      if (time > 1.25) {
        box(91, 22 - j, 10, 2);
        box(95, 18 - j, 2, 10);
        number(105, 16 - j, 3, 3);
        flash(119, 13 - j, 2);
      }
      break;
    }
    case 17: {
      frame(56, 5, 73, 37, g, k, 2);
      box(58, 38, 69, 2, m);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 3; i++) box(62 + 22 * i, 10 + j * 6, 15 - i * 2, 2, l);
      box(62, 24, 54, 2, l);
      box(62, 30, 29, 2, l);
      box(116, 36, 7, 2, w);
      frame(10, 6, 37, 52, l, k, 2);
      frame(16, 12, 25, 22, w);
      box(38, 40, 6, 2);
      ground(58);
      const run = ramp(0.15, 1.25),
        p = round(3 * sin(beat * 10) * (1 - run));
      for (let i = 0; i < 2; i++) {
        const x = round(0 + 25 * i + 38 * run),
          y = i ? 32 : 35;
        box(x - 5, y + 6, 11, 11 + i * 2);
        head(x, y + (i ? -2 : 0), i ? g : k);
        line(x - 4, y + 15, x - 4 + p, 56, k, 2);
        line(x + 3, y + 15, x + 3 - p, 56, k, 2);
        box(x - 9, y + 7, 5, 10, g);
      }
      if (run === 1) {
        frame(69, 31, 15, 17);
        for (let i = 0; i < 3; i++) box(72, 35 + i * 4, 9, 1, g);
        if (time < 2.65) rays(86, 34);
      }
      box(97, 49, 25, 9, k);
      box(94, 46, 31, 4);
      crow(111, 46, -1, false, 1, time > 1.8);
      break;
    }
    case 18: {
      frame(10, 14, 119, 42, l, k, 2);
      frame(13, 11, 55, 42);
      frame(68, 11, 58, 42);
      box(17, 15, 46, 2);
      number(19, 20, '1902', 2);
      for (let y = 34; y < 49; y += 4) box(19, y, 39 - (y % 7), 1, g);
      for (let y = 17; y < 50; y += 6) box(74, y, 47, 1, l);
      const p = ramp(0.07, 3.25);
      for (let i = 0; i < 4; i++) {
        const x = 79 + i * 11,
          y = 38 - (i % 2) * 10;
        if (p < (x - 57) / 84) continue;
        line(x - 3, y - 4, x + 1, y + 1);
        line(x, y - 6, x + 1, y + 2);
        line(x + 4, y - 4, x, y + 1);
        line(x + 1, y + 1, x + 1, y + 4);
      }
      crow(57 + 84 * p, 37 - 4 * Math.abs(sin(PI * 6 * p)), 1, false, 1.6);
      break;
    }
    case 19: {
      ground(58);
      for (let i = 0; i < 3; i++) {
        const x = 22 + 40 * i;
        box(x + 1, 48, 2, 10, g);
        frame(x - 10, 37, 24, 13, l, k);
        number(x - 6, 41, i + 1);
        box(x, 43, 9, 1);
        line(x + 6, 41, x + 9, 43);
        line(x + 6, 45, x + 9, 43);
      }
      const x = round(12 + 116 * (0.5 - 0.5 * cos((PI * time) / 4))),
        y = 25 + round(2 * sin(beat * 2));
      box(x - 17, y, 35, 3);
      box(x - 15, y + 3, 3, 7);
      box(x + 12, y + 3, 3, 7);
      crow(x, y, 1, false, 1.25);
      crow(x - 25, y + 8, 1, true);
      crow(x + 25, y + 8, -1, true);
      break;
    }
    case 20: {
      for (let i = 0; i < 2; i++) {
        const x = 9 + 63 * i;
        frame(x, 8, 58, 50, w, k, 2);
        box(x + 4, 12, 50, 36, l);
        if (i) {
          box(x + 7, 18, 44, 25, m);
          for (let c = 0; c < 5; c++)
            for (let j = 0; j < 3; j++) box(x + 10 + c * 8, 21 + 6 * j, 5, 3, w);
        } else {
          for (let j = 0; j < 7; j++) box(x + 19 - j * 2, 15 + j, 19 + 4 * j, 1, g);
          box(x + 11, 22, 36, 13, m);
          box(x + 24, 24, 11, 10, g);
        }
        for (let c = 0; c < 3; c++)
          crow(x + 14 + 15 * c, 43, c === 2 ? -1 : 1, false, 0.78, c === 2 && (!i || time > 1.35));
        box(x + 5, 45, 48, 2, g);
        if (!i) number(x + 21, 50, '1902');
        else {
          box(x + 19, 51, 20, 1, g);
          box(x + 24, 53, 10, 1, g);
        }
      }
      if (time > 1.35 && time < 1.62) {
        box(76, 12, 50, 36, w);
        flash(102, 30, 7);
      }
      if (time > 1.85)
        for (let x of [52, 115]) {
          box(x - 5, 27, 11, 1);
          line(x, 28, x, 31);
        }
      break;
    }
    case 21: {
      line(3, 10, 70, 14, g);
      line(70, 14, 137, 10, g);
      for (const side of [-1, 1]) {
        const x = 71 + side * 47;
        frame(x - 11, 12, 23, 13, l);
        frame(x - 7, 13, 15, 22, l);
        box(x - 6, 14, 13, 7, l);
        box(x - 4, 9, 2, 6);
        box(x + 3, 9, 2, 6);
      }
      ground(58);
      const p = round(2 * sin(beat * 4)),
        x = 73 + round(14 * sin(beat));
      crow(x, 47 - Math.abs(p), 1, false, 2.5);
      for (let d of [-1, 1]) {
        const y = 42 + d * p;
        frame(x + d * 7 - 3, y, 7, 14, w, k, 1);
        frame(x + d * 7 - 3, y + 9, 13, 6, w, k, 1);
        box(x + d * 7 - 2, y + 8, 5, 3, w);
        box(x + d * 7 - 2, y + 2, 5, 1, g);
      }
      break;
    }
    case 22: {
      const lift = ramp(0.26, 0.92) - ramp(3.4, 0.55);
      for (let i = 0; i < 4; i++) {
        const x = 37 + i * 20;
        for (let j = 0; j < 17; j++) {
          const y = 35 - ((j + time * 11) % 18);
          box(x + 2 * sin(j * 0.5 + beat), y, 2, 1, l);
        }
      }
      for (let x of [43, 70, 97]) {
        disk(x, 39, 13, 11);
        disk(x, 39, 11, 10, w);
        for (let d of [-1, 1]) line(x + 3 * d, 32, x + 6 * d, 28, g);
        box(x - 2, 26, 5, 4);
        box(x - 1, 27, 3, 4, w);
      }
      if (time > 1.6 && time < 3.4) {
        const rise = round(6 * ramp(1.62, 0.45));
        disk(101, 38 - rise, 8, 7, w);
        box(100, 34 - rise, 4, 4);
        box(106, 37 - rise, 13, 4);
        box(117, 39 - rise, 4, 2);
        if (time < 2.2) rays(121, 38 - rise);
      }
      frame(22, 41, 96, 17, m, k, 2);
      box(24, 44, 92, 3, w);
      for (let x = 31; x < 115; x += 15) box(x, 50, 3, 5, g);
      const y = 40 - 22 * lift;
      frame(20, y - 9, 100, 11, l, k, 2);
      frame(61, y - 15, 18, 7, w, k, 2);
      for (let x = 26; x < 115; x += 6) line(x, y - 3, x + 3, y - 7, g);
      break;
    }
    case 23: {
      frame(18, 11, 27, 32, l, k, 2);
      frame(22, 15, 19, 24, w);
      box(27, 22, 2, 7);
      box(34, 22, 2, 7);
      const off = ramp(0.45, 0.48) - ramp(1.83, 0.37);
      const x = 28 + 20 * off,
        y = 18 + 7 * off;
      box(x - 6, y + 3, 7, 2);
      box(x - 6, y + 9, 7, 2);
      frame(x, y, 13, 15, m, k, 2);
      line(x + 12, y + 8, x + 17, 48, k, 2);
      line(x + 17, 48, 65, 53, k, 2);
      line(65, 53, 79, 45, k, 2);
      box(66, 49, 64, 3);
      box(69, 52, 57, 2, m);
      crow(100, 49, 1, false, 2.5, off > 0.5);
      frame(78, 6, 35, 11);
      box(113, 9, 3, 5);
      if (off < 0.4) for (let j = 0; j < 1 + floor(ramp(2.2, 1.48) * 3); j++) box(81 + j * 7, 8, 5, 7);
      if (time > 2.2 && time < 2.85) flash(121, 23);
      break;
    }
    case 24: {
      ground(56);
      twig(133, 18, -1);
      crow(95, 20, -1);
      line(26, 12, 56, 50, k, 3);
      line(42, 56, 62, 44, k, 2);
      for (let i = 0; i < 6; i++) line(42 + 4 * i, 56 - i * 2, 45 + 4 * i, 58 - i * 2, g);
      frame(67, 47, 29, 9, m);
      box(91, 32, 3, 17);
      box(87, 31, 11, 3);
      if (time > 0.95 && time < 1.43) rays(83, 12, -1);
      for (let i = 0; i < 30; i++) {
        const f = i ? ramp(1.35 + (i % 9) * 0.1, 1.18 + (i % 4) * 0.17) : ramp(0, 1.05);
        if (!f) continue;
        const x = i ? 12 + ((i * 29) % 114) + 5 * sin(f * 8 + i) : 75 + 6 * sin(f * 8);
        const y = i ? 2 + f * (49 + (i % 5)) : 9 + 39 * f;
        const c = i % 3 === 0 ? g : k;
        box(x - 3, y - 1, 7, 2, c);
        box(x - 2, y + 1, 5, 1, c);
        box(x, y + 2, 1, 2, c);
        box(x, y - 1, 1, 1, w);
      }
      break;
    }
    case 25: {
      const hop = Math.max(0, sin(beat * 2 - 1)) * 16;
      frame(25, 4, 83, 59, m, k, 2);
      frame(31, 8, 71, 54, w, k, 2);
      box(66, 10, 1, 50, m);
      box(28, 58, 77, 3);
      for (const x of [42, 58, 77]) {
        box(x - 6, 41, 13, 17, g);
        head(x, 34);
      }
      crow(91, 58 - hop, -1, hop > 1);
      frame(111, 26, 9, 18, l);
      box(114, 30, 3, 3);
      box(114, 37, 3, 3);
      frame(54, 9, 26, 12, k, k);
      if (hop < 1) {
        box(66, 11, 2, 5, w);
        box(66, 17, 2, 2, w);
        rays(51, 14, -1);
        rays(82, 14);
      } else number(60, 12, '09', 1, w);
      break;
    }
    case 27: {
      ground(57);
      const x = 28 + 70 * ramp(0.3, 2.9);
      for (const a of [x-12, x+15]) { disk(a,47,10); disk(a,47,8,8,w); disk(a,47,2); }
      for (const coords of [[x-12,47,x,33],[x,33,x+15,47],[x-12,47,x+4,47],[x+4,47,x,33],[x+4,47,x+15,47],[x+15,47,x+11,29]]) line(...coords,k,2);
      head(x-1,15); line(x-1,23,x+1,34,k,4); line(x+1,25,x+11,30,k,2); line(x+1,34,x+4+sin(beat*5)*3,46,k,2);
      crow(x+20,29,1); rays(x-24,43,-1); break;
    }
    case 28: {
      ground(57);
      frame(22,31,96,22,m,k,2); box(19,24,102,7); box(27,20,86,4,g);
      for (let j=0;j<3;j++) {const a=39+j*30; disk(a,21,10,7,k); disk(a,21,9,6,w); line(a-2,17,a,14,g); line(a,14,a+2,19,g);}
      crow(89,21,1); for(let j=0;j<3;j++) {let y=13-(time*4+j*3)%8;line(54+j*15,y,57+j*15,y-5,g);}
      break;
    }
    case 29: {
      ground(); frame(28,12,85,40,w,k,2); line(70,14,70,50,k);
      for (let i=0;i<4;i++) {box(32,19+i*7,31-(i%2)*5,2,g);box(76,19+i*7,29-(i%2)*8,2,g);}
      crow(70+sin(beat)*11,20,1); head(16,39); line(15,47,15,56,k,4); break;
    }
    case 30: {
      ground(); frame(31,4,74,53,m,k,2); frame(34,8,68,14,w,k); box(47,12,42,3);
      frame(41,25,19,25,w,k); frame(76,25,19,25,w,k);
      const w2=3+Math.abs(round(cos(beat)*9)); frame(69-w2,28,2*w2,18,w,k);
      if(cos(beat)>0) box(67,32,4,10,g); crow(69,26,1); break;
    }
    case 31: {
      ground(); for(let j=0;j<3;j++){box(8+j*9,44-j*11,115-j*9,3,m);for(let v=0;v<4;v++)head(17+j*9+v*26,32-j*11);}
      const x=13+111*ramp(.5,2.9), y=53-6*Math.abs(sin(time*8)); disk(x,y-5,7,4,k);disk(x,y-5,6,3,w);disk(x+5,y-9,4,4,w);box(x+4,y-18,2,8);box(x+8,y-17,2,8);box(x+7,y-10,1,1);
      break;
    }
    case 32: {
      ground(); frame(15,18,108,34,w,k,2); line(70,19,70,50,g,1);
      for(let j=0;j<5;j++){const x=25+j*20;frame(x,24,13,17,w,k);box(x+3,27,7,2);box(x+4,31,4,6,g);}
      crow(83+sin(beat)*8,17,1); break;
    }
    case 26: {
      ground(57);
      for (const x of [48, 93]) {
        disk(x, 43, 13);
        disk(x, 43, 11, 11, w);
        disk(x, 43, 2);
      }
      for (const coords of [
        [48, 43, 61, 26],
        [48, 43, 72, 43],
        [61, 26, 72, 43],
        [61, 26, 84, 26],
        [84, 26, 72, 43],
        [93, 43, 80, 17],
        [81, 18, 87, 18],
        [61, 26, 58, 20],
        [53, 19, 64, 19],
      ])
        line(...coords, k, 2);
      disk(72, 43, 4);
      line(72, 44, 75, 50, g, 2);
      box(73, 50, 7, 2);
      const x = 96 - 88 * ramp(0.65, 3.4),
        y = 18 - 4 * sin(ramp(0.65, 3.35) * PI);
      crow(x + 12, y + 4, -1, true);
      ctx.save();
      ctx.translate(round(x), round(y));
      ctx.scale(0.73, 0.73);
      steelBell(0, 0);
      ctx.restore();
      if (sin(beat * 5) > 0.22) rays(x - 7, y, -1);
      break;
    }
  }
  ctx.restore();
}
export { extraStories, extraArt };
