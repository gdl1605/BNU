// First fly using the normal keyboard handler. Then exercise each of the
// 12 reflection sites twice, including eviction, return visits and GPU state.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { mkdirSync, writeFileSync } = require('node:fs')
const dir = resolve(process.env.CROW_TEST_OUT || 'output/crow-merge/journey')
const port = Number(process.env.PORT) || 8787

async function run() {
  const { stations } = await import('../../viewer/crow/graphics/zones.js')
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const errors = []
  const data = { errors, visits: [] }
  mkdirSync(dir, { recursive: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 864 } })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error' || /沿用上一区域|Missing game texture|HDR unavailable/.test(m.text()))
        errors.push(m.text().slice(-500))
    })
    await page.addInitScript(() =>
      localStorage.setItem('bnu.settings', JSON.stringify({ auto: false, quality: 0.78 })),
    )
    await page.goto('http://127.0.0.1:' + port + '/?test', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.game, null, { timeout: 120000 })
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => game.page === 'play' && game.t > 1.4)
    const start = await page.evaluate(() => game.b.p.toArray())
    await page.keyboard.down('w')
    const trace = await page.evaluate(async () => {
      const { world, scene, renderer, b } = game
      const history = []
      const groups = scene.children.filter((o) => o.name === 'Crowd | 行人 • torso')
      const pose = new Set()
      const actor = new Set()
      let last = performance.now()
      for (let i = 0; i < 190; i++) {
        await new Promise(requestAnimationFrame)
        const now = performance.now()
        const sample = groups.find((m) => m.count)
        if (sample) {
          pose.add(sample.instanceMatrix.uuid || sample.instanceMatrix)
          let signature = 0
          for (let j = 0; j < sample.count; j++) {
            const a = sample.instanceMatrix.array
            signature += (j + 1) * (a[j * 16 + 12] + 1.37 * a[j * 16 + 14])
          }
          actor.add(signature.toFixed(4))
        }
        history.push([now - last, ...b.p.toArray(), renderer.info.render.calls, world.wind.value])
        last = now
        if (b.p.z < -23) break
      }
      return { history, poses: pose.size, walk: actor.size, hat: game.model.dress.hat.visible }
    })
    await page.keyboard.up('w')
    const final = trace.history.at(-1)
    assert.ok(final[3] < start[2] - 14 && final[2] > 0)
    assert.ok(trace.history.every((a) => a.every(Number.isFinite) && a[4] > 0))
    assert.ok(
      trace.poses === 3 && trace.walk > 4 && trace.hat,
      JSON.stringify([trace.poses, trace.walk, trace.hat]),
    )
    assert.ok(final[5] > trace.history[0][5] + 1)
    data.flight = { start, ...trace }
    console.log('Flight distance', (start[2] - final[3]).toFixed(1), 'm, changing poses', trace.walk)
    await page.screenshot({ path: resolve(dir, 'approach.png') })
    // The small botanical sample lies outside the capture-site route and
    // has a short streaming radius. Approach its actual layer bounds first.
    data.botany = await page.evaluate(async () => {
      game.paused = true
      const { world, b } = game
      const manifest = document.querySelector('meta[name="campus"]')?.content
      const data = await (await fetch(manifest || 'layers.json')).json()
      const list = manifest
        ? data.modules
            .filter((m) => m.id.startsWith('v2/crow-') && !m.library)
            .map((m) => ({ ...m, id: m.id.replace('v2/crow-', 'v2/') }))
        : data
      const [[x, y], [u, v]] = list.find((l) => l.id === 'v2/botany').bounds
      b.p.set((x + u) / 2, 2, -(y + v) / 2 + 1.5)
      const limit = performance.now() + 45000
      while (!world.parts.some((p) => p.layer === 'botany') && performance.now() < limit) {
        await world.stream(b.p)
        await new Promise(requestAnimationFrame)
      }
      world.update(b.p, game.quality)
      game.render(0.016)
      return { id: 'botany', loaded: world.parts.some((p) => p.layer === 'botany'), total: list.length }
    })
    assert.ok(data.botany.loaded)
    for (let pass = 1; pass <= 2; pass++)
      for (const station of stations) {
        const visit = await page.evaluate(async ([id, x, y, z]) => {
          const { world, renderer, b } = game
          b.p.set(x, y, z)
          b.v.set(0, 0, 0)
          Object.assign(b, {
            yaw: 0,
            look: 0,
            pitch: -0.15,
            air: true,
            perched: false,
            goal: null,
            land: false,
          })
          // Visits are separate viewpoints for the streaming test. Use the
          // production model loader, material cache and renderer throughout.
          for (let j = 0; j < 18; j++) await world.stream(b.p)
          world.update(b.p, game.quality)
          await world.reflections.settle(b.p)
          await new Promise(requestAnimationFrame)
          game.render(0.016)
          const a = renderer.info
          return {
            id,
            site: world.reflections.current,
            layers: new Set(world.parts.map((p) => p.layer)).size,
            geometry: a.memory.geometries,
            textures: a.memory.textures,
            calls: a.render.calls,
            triangles: a.render.triangles,
            error: renderer.getContext().getError(),
          }
        }, station)
        data.visits.push({ pass, ...visit })
        assert.equal(visit.error, 0)
        assert.equal(visit.site, station[0])
        assert.ok(visit.calls > 0 && visit.triangles > 10000)
      }
    const last = data.visits.at(-1)
    const first = data.visits[stations.length - 1]
    assert.equal(last.layers, data.botany.total)
    assert.equal(last.layers, first.layers)
    assert.ok(last.textures <= first.textures + 2)
    assert.ok(last.geometry <= first.geometry + 10)
    assert.deepEqual(errors, [])
    console.log(
      '12 sites, 2 passes, loaded layers',
      last.layers,
      'textures',
      first.textures,
      last.textures,
      'geometry',
      first.geometry,
      last.geometry,
      'WebGL OK',
    )
  } finally {
    writeFileSync(resolve(dir, 'journey.json'), JSON.stringify(data, null, 2))
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
