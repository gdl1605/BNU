// Chrome touch emulation against the local site. The production page never exports window.game.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { resolve } = require('node:path')
const { mkdirSync } = require('node:fs')
const out = resolve(process.env.CROW_TEST_OUT || 'output/crow-mobile')
mkdirSync(out, { recursive: true })
async function run() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    viewport: { width: 844, height: 390 },
  })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-550))
  })
  const cdp = await p.context().newCDPSession(p)
  p.setDefaultTimeout(32000)
  const shot = async (name) => {
    await p.waitForTimeout(300)
    await p.screenshot({ path: resolve(out, name + '.png'), scale: 'css' })
  }
  const tap = (sel) => p.locator(sel).first().tap()
  const key = (code) => '[data-touch="' + code + '"]'
  const button = (code) => tap(key(code))
  const dims = async (selector) => {
    const rect = await p.locator(selector).boundingBox()
    assert.ok(rect, selector)
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
  }
  const fingers = new Map()
  async function touch(type, id, point) {
    const ended = fingers.get(id)
    if (type === 'touchEnd') fingers.delete(id)
    else if (type === 'touchCancel') fingers.clear()
    else fingers.set(id, { ...point, id, radiusX: 3, radiusY: 3, force: 1 })
    // Chromium expects the changed pointer for an individual end event.
    await cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [ended] : [...fingers.values()],
    })
  }
  const down = (id, pt) => touch('touchStart', id, pt)
  const move = (id, pt) => touch('touchMove', id, pt)
  const up = (id) => touch('touchEnd', id)
  try {
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 8787) + '/?test', {
      waitUntil: 'domcontentloaded',
    })
    await p.waitForFunction(() => window.game, null, { timeout: 150000 })
    assert.ok(await p.evaluate(() => game.touch && game.world.lowMaps && game.quality < 0.7))
    await shot('menu')
    await tap('[data-to=play]')
    await shot('flight')
    const joy = await dims('#stick')
    const lift = await dims(key('Space'))
    await down(1, joy)
    await move(1, { x: joy.x + 11, y: joy.y - 40 })
    await down(2, { x: 530, y: 151 })
    await move(2, { x: 562, y: 165 })
    await down(3, lift)
    await p.waitForFunction(
      () => game.stick.y > 0.8 && game.keys.has('Space') && game.b.p.y > 6 && Math.abs(game.b.look) > 0.095,
    )
    await shot('simultaneous')
    await up(3)
    await p.waitForFunction(() => game.stick.y > 0.8 && !game.keys.has('Space'))
    await up(2)
    const yawBeforeDrag = await p.evaluate(() => game.b.look)
    await down(3, lift)
    await move(3, { x: lift.x - 57, y: lift.y + 6 })
    await p.waitForFunction(
      (yaw) => game.keys.has('Space') && game.stick.y > 0.8 && game.b.look > yaw + 0.05,
      yawBeforeDrag,
    )
    await up(3)
    await up(1)
    assert.ok(
      await p.evaluate(
        () => !game.stick.x && !game.stick.y && !game.keys.size && !document.pointerLockElement,
      ),
    )
    await button('KeyT')
    assert.ok(await p.evaluate(() => game.b.look === game.b.yaw))
    await button('KeyZ')
    assert.ok(await p.evaluate(() => game.aimMode))
    await button('KeyQ')
    await p.waitForFunction(() => game.b.ammo === 4)
    await button('KeyZ')
    await button('ShiftLeft')
    assert.ok(await p.evaluate(() => game.keys.has('ShiftLeft')))
    await down(1, joy)
    await move(1, { x: joy.x, y: joy.y - 35 })
    await down(2, lift)
    await touch('touchCancel')
    await p.waitForFunction(() => !game.keys.has('Space') && !game.stick.y)
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForFunction(() => game.paused && !game.keys.size)
    await shot('rotate')
    const time = await p.evaluate(() => game.t)
    await p.waitForTimeout(320)
    assert.equal(await p.evaluate(() => game.t), time)
    await p.setViewportSize({ width: 844, height: 390 })
    await shot('guide')
    await tap('[data-guide=resume]')
    await button('KeyF')
    await p.waitForFunction(() => !game.b.air)
    await p.evaluate(() => {
      const item = game.bag.items.find((i) => i.id === 'bun')
      game.b.p.set(item.p.x, item.p.y - item.base + 0.006, item.p.z + 0.25)
      game.b.v.set(0, 0, 0)
      game.bag.scan()
    })
    await button('KeyE')
    await p.waitForFunction(() => game.b.held?.id === 'bun')
    await shot('pickup')
    await button('KeyX')
    await p.waitForFunction(() => !game.b.held && game.b.ammo === 5)
    await p.evaluate(() => {
      game.b.p.copy(game.vehicle.p)
      game.b.v.set(0, 0, 0)
    })
    await button('KeyG')
    await p.waitForFunction(() => game.b.driving)
    await down(1, joy)
    await move(1, { x: joy.x, y: joy.y - 41 })
    await p.waitForFunction(() => game.vehicle.kmh > 13)
    await shot('vehicle')
    await up(1)
    await button('KeyG')
    await p.waitForFunction(() => !game.b.driving)
    await tap('#touch-pause')
    await tap('[data-guide=closet]')
    await tap('[data-tab=hat]')
    await tap('[data-item]:not([aria-pressed=true])')
    await shot('closet')
    await down(1, { x: 545, y: 174 })
    await down(2, { x: 631, y: 174 })
    await move(2, { x: 691, y: 174 })
    await p.waitForFunction(() => game.ui.view.zoom > 1.3)
    await up(2)
    await up(1)
    await shot('zoom')
    await tap('.season')
    await p.waitForFunction(() => game.page === 'play')
    await tap('#touch-pause')
    await tap('[data-guide=home]')
    await tap('[data-to=arena]')
    await tap('[data-to=join]')
    await p.waitForFunction(() => game.race.count < 0)
    await button('KeyQ')
    await p.waitForFunction(() => game.race.player.shots === 1)
    await shot('race')
    await p.setViewportSize({ width: 667, height: 320 })
    await shot('compact')
    await tap('#touch-pause')
    await tap('[data-guide=settings]')
    await tap('[data-setting=quick]')
    await tap('.back')
    await p.waitForFunction(() => !game.settings.quick && game.page === 'play')
    await button('KeyV')
    assert.ok(await p.evaluate(() => game.b.first))
    assert.deepEqual(errors, [])
    console.log(
      'PASS: independent touch IDs, analog movement, rotation, lift, aim, drop, cancellation, pause, pickup, vehicle, wardrobe and race',
    )
  } catch (err) {
    console.error('errors', errors)
    await shot('error')
    console.log(
      await p.evaluate(
        () =>
          window.game && [
            game.page,
            game.paused,
            game.stick,
            [...game.keys],
            game.b.look,
            game.b.p.toArray(),
          ],
      ),
    )
    throw err
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
