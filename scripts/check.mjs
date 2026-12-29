import { chromium } from 'playwright'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'

const server = await preview({ preview: { port: 4178, strictPort: true, host: '127.0.0.1' } })
const url = 'http://127.0.0.1:4178'
const errors = []
async function verify(webgl) {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: webgl ? ['--enable-unsafe-swiftshader'] : ['--disable-webgl'],
  })
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await p.goto(url)
    if (webgl) await p.locator('.viewport.loaded').waitFor()
    else await p.locator('.poster').waitFor()
    await p.locator('.spot').first().tap()
    await p.getByText('Orso bruno').waitFor()
    await p.locator('.close').tap()
    await p.getByRole('button', { name: 'Attiva i suoni del bosco' }).tap()
    await p.getByRole('button', { name: 'Disattiva i suoni' }).tap()
    if (webgl) {
      await p.mouse.move(160, 205)
      await p.mouse.down()
      await p.mouse.move(230, 235, { steps: 2 })
      await p.mouse.up()
      await p.locator('button.hint').tap()
    }
    const names = [
      'Orso bruno',
      'Castoro europeo',
      'Scoiattolo rosso',
      'Ape mellifera',
      'Pesce rosso',
      'Rana verde',
    ]
    for (let i = 1; i < names.length; i++) {
      await p
        .locator('nav button')
        .nth(i + 1)
        .tap()
      assert.equal(await p.locator('.details h2').textContent(), names[i])
    }
    await p.reload()
    await p.locator('.journal').tap()
    assert.equal(await p.locator('.entries .found').count(), 6)
    await p.locator('.entries button').nth(1).tap()
    await p.getByText('Castoro europeo').waitFor()
    await p.keyboard.press('Escape')
    for (const [width, height] of [
      [844, 390],
      [1024, 768],
      [320, 568],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(300)
      const bounds = await p.locator('nav').boundingBox()
      assert(
        bounds.x >= 0 &&
          bounds.y >= 0 &&
          bounds.x + bounds.width <= width &&
          bounds.y + bounds.height <= height,
      )
    }
    console.log(webgl ? 'Scena 3D verificata' : 'Versione senza WebGL verificata')
  } finally {
    await browser.close()
  }
}
try {
  await verify(false)
  await verify(true)
  assert.deepEqual(errors, [])
} finally {
  await server.close()
}
