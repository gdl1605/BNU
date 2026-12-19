// Run with PORT=<local game port>. Works on the offline and project builds.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { mkdirSync, writeFileSync } = require('node:fs')
const out = resolve(process.env.CROW_TEST_OUT || 'output/crow-merge/wardrobe')
const url = 'http://127.0.0.1:' + (Number(process.env.PORT) || 8787) + '/?test#closet'
async function run() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  const errors = [],
    samples = []
  mkdirSync(out, { recursive: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 864 } })
    page.setDefaultTimeout(40000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error' || /沿用上一区域|Missing game texture|HDR unavailable/.test(m.text()))
        errors.push(m.text().slice(-400))
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(0, 180))
    })
    const wait = (fn, arg, timeout = 40000) => page.waitForFunction(fn, arg, { timeout })
    const press = (k) => page.keyboard.press(k)
    const click = (key, id) =>
      page
        .locator('button[data-' + key + '="' + id + '"]')
        .first()
        .click()
    const play = () => wait(() => game.page === 'play' && !game.paused)
    const take = async (name) => {
      await page.waitForTimeout(320)
      await page.screenshot({ path: resolve(out, name + '.png') })
    }
    const state = () =>
      page.evaluate(() => ({
        page: game.page,
        id: game.skin,
        current: game.wardrobe.current,
        look: game.model.look,
        favorite: game.wardrobe.favorite,
        saved: game.wardrobe.saved,
        mounted: game.vehicle.mounted,
        active: game.race.active,
        remaining: game.race.time,
        countdown: game.race.count,
        position: game.b.p.toArray(),
        stamina: game.b.stamina,
        gl: game.renderer.getContext().getError(),
        site: game.world.reflections?.current,
        scene: game.world.parts.filter((p) => p.detail).length,
      }))
    async function check(name, id) {
      const s = await state()
      assert.equal(s.id, id)
      assert.deepEqual(s.current, s.look)
      assert.equal(s.gl, 0)
      assert.ok(s.scene >= 17)
      samples.push({ name, ...s })
      console.log(name, s.page, s.id, s.favorite, s.site)
      return s
    }
    async function icons() {
      await wait(() =>
        [...document.querySelectorAll('.specimen canvas')].every((c) => {
          const values = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
          for (let i = 3; i < values.length; i += 64) if (values[i]) return true
          return false
        }),
      )
    }
    const pauseCloset = async () => {
      await press('Escape')
      await wait(() => game.paused)
      const before = await state()
      await click('guide', 'closet')
      await wait(() => game.page === 'closet')
      return before
    }
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await wait(() => window.game && game.page === 'closet', null, 120000)
    assert.equal(await page.locator('button[data-skin]').count(), 6)
    await icons()
    await check('initial', 'winter')
    await take('sets')
    for (const id of ['classic', 'ranger', 'rose', 'painter', 'winter', 'scholar']) {
      await click('skin', id)
      await check('set-' + id, id)
      if (['ranger', 'scholar', 'painter'].includes(id)) await take('set-' + id)
    }
    const angle = await page.evaluate(() => game.ui.view.angle)
    await page.mouse.move(1010, 382)
    await page.mouse.move(1082, 393, { steps: 5 })
    assert.ok(Math.abs((await page.evaluate(() => game.ui.view.angle)) - angle) > 0.2)
    await page.mouse.wheel(0, -90)
    await wait(() => game.ui.view.zoom > 1)
    await click('focus', 'full')
    for (const [slot, id] of [
      ['plumage', 'jade'],
      ['hat', 'painter'],
      ['glasses', 'round'],
      ['neck', 'winter'],
    ]) {
      await click('tab', slot)
      await icons()
      await click('item', id)
    }
    const mixed = { plumage: 'jade', hat: 'painter', glasses: 'round', neck: 'winter' }
    await click('dress', 'save')
    const favorite = await check('mixed', 'custom')
    assert.deepEqual(favorite.look, mixed)
    assert.equal(favorite.favorite, 0)
    await click('tab', 'hat')
    await icons()
    await take('mixed')
    await click('dress', 'shuffle')
    assert.notDeepEqual((await state()).look, mixed)
    await click('dress', 'undo')
    assert.deepEqual((await state()).look, mixed)
    await click('dress', 'reset')
    await click('tab', 'favorites')
    await icons()
    await click('item', '0')
    assert.deepEqual((await state()).look, mixed)
    await press('Space')
    await wait(() => game.ui.view.fly)
    await take('spread')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await wait(() => window.game && game.page === 'closet', null, 120000)
    const reloaded = await check('reloaded', 'custom')
    assert.deepEqual(reloaded.look, mixed)
    assert.deepEqual(reloaded.saved, [mixed])
    await click('to', 'play')
    await play()
    await wait(() => game.t > 0.6)
    await page.keyboard.down('w')
    await wait(() => game.b.p.z < 4)
    await page.keyboard.up('w')
    await take('campus')
    await check('flying', 'custom')
    const suspended = await pauseCloset()
    await click('skin', 'scholar')
    const stopped = await check('mid-flight', 'scholar')
    assert.deepEqual(stopped.position, suspended.position)
    await press('Escape')
    await play()
    await check('resumed', 'scholar')
    await take('scholar-flight')
    await page.evaluate(() => {
      const { b, vehicle } = game
      b.p.copy(vehicle.p)
      b.v.set(0, 0, 0)
      Object.assign(b, { air: false, land: false, perched: false, goal: null })
    })
    await press('g')
    await wait(() => game.vehicle.mounted)
    const orbit = await page.evaluate(() => [game.b.look, game.b.yaw])
    await page.mouse.move(799, 359)
    await page.mouse.move(885, 349, { steps: 6 })
    const changed = await page.evaluate(() => [game.b.look, game.b.yaw])
    assert.ok(Math.abs(orbit[0] - changed[0]) > 0.1)
    assert.equal(orbit[1], changed[1])
    await pauseCloset()
    await click('skin', 'ranger')
    await click('to', 'play')
    await play()
    assert.ok((await check('on-bike', 'ranger')).mounted)
    await page.keyboard.down('w')
    await wait(() => game.vehicle.kmh > 10)
    await page.keyboard.up('w')
    await take('ride')
    await press('g')
    await wait(() => !game.vehicle.mounted)
    await press('m')
    await click('to', 'arena')
    await click('to', 'join')
    await wait(() => game.race.active && game.race.count <= 0)
    const pausedRace = await pauseCloset()
    await click('tab', 'favorites')
    await click('item', '0')
    await take('race-change')
    const frozen = await check('paused-race', 'custom')
    assert.ok(frozen.active)
    assert.equal(frozen.remaining, pausedRace.remaining)
    await click('to', 'play')
    await play()
    await press('q')
    await wait(() => game.race.player.shots === 1)
    const resumedRace = await check('race', 'custom')
    assert.ok(resumedRace.active && resumedRace.remaining < pausedRace.remaining)
    assert.deepEqual(resumedRace.look, mixed)
    await take('match')
    await press('m')
    await click('to', 'closet')
    await icons()
    for (const [width, height] of [
      [1280, 720],
      [960, 600],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(250)
      const bounds = await page.evaluate(() => {
        const nodes = [
          ...document.querySelectorAll(
            '.wardrobe button,.inspect button,.outfit-name button,footer [data-to=play],.back',
          ),
        ]
        return nodes
          .filter((o) => {
            const r = o.getBoundingClientRect()
            return r.x < -0.1 || r.y < -0.1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1
          })
          .map((o) => o.textContent.trim())
      })
      await take('closet-' + width)
      assert.deepEqual(bounds, [], width + 'x' + height)
    }
    assert.deepEqual(errors, [])
    console.log('Wardrobe, save, return to flight, scooter orbit and live match passed')
  } finally {
    writeFileSync(resolve(out, 'wardrobe-checks.json'), JSON.stringify({ samples, errors }, null, 2))
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
