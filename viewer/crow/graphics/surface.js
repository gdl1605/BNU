// Lower five bits of the surface byte select a finish. Three bits store metalness.
export const surface = {
  plain: 0,
  paving: 1,
  turf: 2,
  gravel: 3,
  flag: 4,
  leaf: 5,
  glass: 6,
  granite: 7,
  wall: 8,
  trim: 9,
  asphalt: 10,
  bark: 11,
  grass: 12,
  stone: 13,
  brick: 14,
  curtain: 15,
  oak: 16,
  roof: 17,
  metal: 18,
  lamp: 19,
  marquetry: 20,
  steel: 21,
  skylight: 22,
  athletic: 23,
  clay: 24,
  trackGrass: 25,
  shirt: 26,
  denim: 27,
  shoe: 28,
  helmet: 29,
  skin: 30,
}
export const isGlass = (type) =>
  type === surface.glass || type === surface.curtain || type === surface.skylight
export function classify(name, image, object) {
  const s = surface
  if (object.startsWith('student_')) {
    if (name.includes('衣身染色')) return s.shirt
    if (/裤装|牛仔布/.test(name)) return s.denim
    if (name.includes('运动鞋')) return s.shoe
    if (name.includes('骑手头盔')) return s.helmet
    if (/手背和脸部|颊侧|口唇/.test(name)) return s.skin
    return s.plain
  }
  if (object.includes(' | Wood | ')) return s.bark
  // The large light quartz bed lies below all of the other stone inlays.
  if (object.includes('同心圆') && !name.includes('地灯')) return s.marquetry
  if (image === '五星旗 • 织标与边缝') return s.flag
  if (image === 'Botany • Venation') return s.leaf
  if (image === 'turf.jpg' || /草坪|草地 • 斑驳|ground cover/.test(name)) return s.turf
  if (/玻璃钢|黑玻璃|挡风玻璃/.test(name)) return s.plain
  if (/组团道路/.test(name)) return s.asphalt
  if (/城市绿带|场地草皮|植草纹向/.test(name)) return s.trackGrass
  if (/塑胶缓冲区|EPDM|弹性面材|网球底色|篮球面材/.test(name)) return s.athletic
  if (/灰砖|青瓦|筒瓦/.test(name)) return s.clay
  if (/墨青双玻|城市车辆 \/ 车窗/.test(name)) return s.glass
  if (/银灰铝窗|窄框|金属压条|折边型材|钢框/.test(name)) return s.trim
  if (/找坡抹角|内天沟|沥青防水层/.test(name)) return s.roof
  if (/机外板|深灰金属|管井|亚光不锈钢|前庭 · 不锈钢|氧化包铜|雨落管|落水管|黑漆铁艺/.test(name))
    return s.metal
  if (/浅金砂岩|分层灰石|浅灰镶边/.test(name)) return s.granite
  if (/室内卵石灰|石膏板饰面|内墙|浅暖檐底|砂色线脚|室内墙|天棚/.test(name)) return s.wall
  if (/磨损石砖/.test(name)) return s.paving
  if (/大阶 • 石英灰|灰石|洞口压边|题名带|道边石|檐口|白麻石|深灰荔枝面|墙石/.test(name)) return s.stone
  if (/半透磨砂采光顶/.test(name)) return s.skylight
  if (/幕墙玻璃|蓝膜|馆玻.*幕墙/.test(name)) return s.curtain
  if (
    /中空玻璃|窗玻|馆玻|玻璃幕墙|窗片|夹丝玻璃|窗后阴影|磨砂玻璃|外窗玻璃|window [0-9a-f]{6}|diffuse glass/i.test(
      name,
    )
  )
    return s.glass
  if (/窗框|密封条|窗套|铝框|压条|深色框|氧化铝|extrusion|glazing bar|frame/i.test(name)) return s.trim
  if (/热拌沥青|新铺沥青|城市 • 沥青|旧路 • 青灰细砾|路面 \| 维修/.test(name)) return s.asphalt
  if (/防腐木|木饰面|长凳 • 喷漆|座椅木|seat boards|back boards|木色花箱/.test(name)) return s.oak
  if (/灯具扩散罩|办公室灯管|筒灯|日光灯|阅览区暖白灯|阅览区冷白灯/.test(name)) return s.lamp
  if (/采光天井 · 钢管|钢球节点/.test(name)) return s.steel
  if (/喷砂银铝|拉丝|铝合金折边|氟碳|温灰钢板|防锈钢|喷砂铝板|铸铁|风道机壳|旧锌皮|氧化锌|镀锌/.test(name))
    return s.metal
  if (/屋面|高区.*卷材|水泥保护层|矿物覆面|防水卷材/.test(name)) return s.roof
  if (/花岗岩 · 浅暖灰|馆石.*砂石|外墙.*石材|馆石.*花岗岩|暖砂岩|灰砂岩|釉面砖|轻质砂岩/.test(name))
    return s.granite
  if (/红砖|砖垛|陶土面砖|砖墙|砖赭色|时代分层 \| B|老教室 • 砖|brickwork/.test(name)) return s.brick
  if (
    /外墙|面砖|抹灰|腰线|铝板|檐头|混凝土|墙漆|墙裙|水泥线脚|时代分层|石灰墙|水刷|涂料|砂浆|水泥灰|墙面|批灰|褪色粉灰|plaster|concrete|lime wash/i.test(
      name,
    )
  )
    return s.wall
  if (/地砖|通铺|人行|铺地|渗水砖|透水砖|水磨砖|水泥砖|前庭 · 浅灰石材|院落铺地|pavers/.test(name))
    return s.paving
  if (
    image === 'stone.jpg' ||
    /路缘|汉白玉|花岗|火烧石|台阶|镶嵌|芝麻灰|石台|石材|灰麻石|青石基|压顶/.test(name)
  )
    return s.stone
  if (image === 'gravel.jpg') return s.gravel
  return s.plain
}
