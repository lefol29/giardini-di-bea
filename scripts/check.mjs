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

    // Confirm Diario is removed
    assert.equal(await p.getByRole('button', { name: /diario/i }).count(), 0)

    // Core species tap works + feeding button appears and switches state
    await p.locator('.spot').first().tap()
    await p.getByText('Orso bruno').waitFor()
    await p.locator('.feed-btn').waitFor()
    await p.locator('.feed-btn').tap()
    assert.equal(
      (await p.locator('.feed-btn span').textContent())?.trim(),
      'Gnam! Gli piace!',
    )
    await p.locator('.close').tap()

    // Audio toggle works
    await p.getByRole('button', { name: 'Attiva i suoni del bosco' }).tap()
    await p.getByRole('button', { name: 'Disattiva i suoni' }).tap()

    // Minimized dock expands on tap & cycles all 3 themes
    assert.equal(await p.locator('.dock-panel').isVisible(), false)
    await p.locator('.dock-pill').tap()
    await p.locator('.dock-panel').waitFor()
    assert.equal(await p.locator('.dock-items button').count(), 15)
    assert.equal(await p.locator('.dock-title strong').textContent(), 'Animali')

    await p.getByRole('button', { name: 'Categoria successiva' }).tap()
    assert.equal(await p.locator('.dock-title strong').textContent(), 'Zone')
    assert.equal(await p.locator('.dock-items button').count(), 8)
    await p.locator('.dock-items button').filter({ hasText: 'Baita' }).tap()
    await p.locator('.details h2').waitFor()
    assert.equal(await p.locator('.feed-btn').count(), 0)
    await p.locator('.close').tap()
    await p.locator('.dock-pill').tap()
    await p.locator('.dock-panel').waitFor()

    await p.getByRole('button', { name: 'Categoria successiva' }).tap()
    assert.equal(await p.locator('.dock-title strong').textContent(), 'Habitat')
    assert.equal(await p.locator('.dock-items button').count(), 6)

    // Cycle back to Animali & open Leo & Bea + assert feeding button
    await p.getByRole('button', { name: 'Categoria successiva' }).tap()
    assert.equal(await p.locator('.dock-title strong').textContent(), 'Animali')
    for (const [chip, title] of [
      ['Leo & Bea', 'Leo e Bea'],
      ['Cavalli', 'Cavalli bianchi'],
      ['Gigio & Loki', 'Gigio e Loki'],
      ['Eagle', 'Eagle'],
    ]) {
      await p.locator('.dock-items button').filter({ hasText: chip }).tap()
      assert.equal(await p.locator('.details h2').textContent(), title)
      await p.locator('.feed-btn').waitFor()
      await p.locator('.feed-btn').tap()
      assert.equal(
        (await p.locator('.feed-btn span').textContent())?.trim(),
        'Gnam! Gli piace!',
      )
      await p.keyboard.press('Escape')
      if (chip !== 'Eagle') {
        await p.locator('.dock-pill').tap()
        await p.locator('.dock-panel').waitFor()
      }
    }

    // Sentiero oval gravel trail stepping (WebGL mode)
    if (webgl) {
      await p.locator('.trail-toggle').tap()
      await p.locator('.trail-bar').waitFor()
      await p.getByRole('button', { name: 'Passo avanti sul sentiero' }).tap()
      await p.getByRole('button', { name: 'Passo indietro sul sentiero' }).tap()
      await p.locator('.trail-exit').tap()
      await p.waitForTimeout(200)
    }

    // Responsive bounds check across viewports
    for (const [width, height] of [
      [844, 390],
      [1024, 768],
      [320, 568],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(250)
      const pill = await p.locator('.dock-pill').boundingBox()
      assert(
        pill && pill.x >= 0 && pill.y >= 0 && pill.x + pill.width <= width && pill.y + pill.height <= height,
        `dock-pill out of bounds at ${width}x${height}`,
      )
      await p.locator('.dock-pill').tap()
      await p.waitForTimeout(150)
      const panel = await p.locator('.dock-panel').boundingBox()
      assert(
        panel &&
          panel.x >= 0 &&
          panel.y >= 0 &&
          panel.x + panel.width <= width &&
          panel.y + panel.height <= height,
        `dock-panel out of bounds at ${width}x${height}`,
      )
      await p.locator('.dock-pill').tap()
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
