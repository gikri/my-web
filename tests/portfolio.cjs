// Run against a local production server with Playwright available on NODE_PATH.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const playwright = require('playwright')

const browserName = process.env.BROWSER || 'chromium'
const url = process.env.TEST_URL || 'http://127.0.0.1:3000/'

test(browserName + ' 경력 목록의 연도 열 정렬', async () => {
  const browser = await playwright[browserName].launch({ executablePath: process.env.BROWSER_PATH })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.goto(url)
    const years = page.locator('main section').first().locator('p > span:first-child')
    await years.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    const widths = await years.evaluateAll(items => items.map(item => item.getBoundingClientRect().width))
    assert.ok(widths.length > 1)
    assert.ok(Math.max(...widths) - Math.min(...widths) < 0.5, widths.join(', '))
    const projects = page.locator('main article')
    assert.ok(await projects.count() >= 20)
    assert.equal(await projects.locator('h3').allTextContents().then(names => new Set(names).size), await projects.count())
    await projects.filter({ hasText: '오늘의 식탁' }).getByText(/Cloudflare D1/).waitFor()
  } finally {
    await browser.close()
  }
})
for (const mode of ['webgl1', 'reduced', '3d']) {
  test(browserName + ' ' + mode, async () => {
    const browser = await playwright[browserName].launch({ executablePath: process.env.BROWSER_PATH })
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        deviceScaleFactor: 2,
        userAgent: playwright.devices['iPhone 13'].userAgent,
        reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
      })
      const errors = []
      const models = []
      page.on('request', request => {
        const path = new URL(request.url()).pathname
        if (path.endsWith('.glb')) models.push(path)
      })
      page.on('pageerror', error => errors.push(error.message))
      if (mode === 'webgl1') {
        await page.addInitScript(() => {
          const get = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : get.call(this, type, ...args)
          }
        })
      }
      await page.goto(url)
      const phone = page.locator('a[href="tel:010-5176-7334"]')
      if (mode === '3d') {
        await page.locator('canvas').waitFor()
        const scroll = page.locator('[aria-label="3D 포트폴리오"]')
        await scroll.waitFor()
        await page.locator('.intro').getByText('Hi, I am Gikri.').waitFor({ timeout: 3500 })
        assert.deepEqual(models, ['/models/window.glb'])
        assert.equal(await scroll.evaluate(el => Math.round((el.scrollHeight - el.clientHeight) / el.clientHeight)), 4)
        await scroll.evaluate(el => el.scrollTop = (el.scrollHeight - el.clientHeight) / 2)
        await page.locator('.intro.opacity-0').waitFor({ state: 'attached' })
        await scroll.evaluate(el => el.scrollTop = el.scrollHeight)
        await phone.waitFor({ timeout: 15000 })
        await page.setViewportSize({width: 844, height: 390})
        await page.waitForTimeout(1500)
        assert.ok(await phone.isVisible())
        await page.setViewportSize({width: 390, height: 844})
        await page.waitForTimeout(1500)
        assert.ok(await phone.isVisible())
      }
      await phone.waitFor({ timeout: 15000 })
      assert.match(await phone.innerText(), /010-5176-7334/)
      assert.equal(await page.locator('canvas').count(), mode === '3d' ? 2 : 0)
      if (mode === '3d') {
        assert.ok(models.includes('/models/anime-class-room-mobile.glb'))
        assert.ok(models.includes('/models/space_boi-transformed.glb'))
        for (const label of ['경력', '프로젝트']) {
          await page.getByRole('button', { name: label, exact: true }).tap()
          await page.locator('.close').waitFor()
          await page.locator('[role="status"]').waitFor({ state: 'hidden' })
          if (label === '경력') {
            const timeline = page.locator('[aria-label="경력 스크롤"]')
            await timeline.evaluate(el => el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.75)
            await page.getByText('Freelancer', { exact: true }).waitFor()
            await timeline.evaluate(el => el.scrollTop = el.scrollHeight)
            await page.getByText('To Be Continued').waitFor()
          } else {
            const card = page.getByRole('button', { name: '오늘의 식탁', exact: true })
            await page.waitForTimeout(1600) // Let the initial portal entrance finish.
            await card.press('Enter')
            await page.getByText(/Cloudflare D1/).waitFor()
            await page.getByRole('button', { name: '다음 프로젝트' }).tap()
            const nextCard = page.getByRole('button', { name: '하루 한 문답' })
            await nextCard.waitFor({ state: 'attached' })
            // The lower-left card should already be tappable on the new page.
            await page.waitForTimeout(200)
            await page.touchscreen.tap(115, 475)
            await page.getByRole('button', { name: '하루 한 문답', expanded: true }).waitFor({ state: 'attached', timeout: 1000 })
            await page.getByRole('button', { name: '이전 프로젝트' }).tap()
            assert.equal(await card.getAttribute('aria-expanded'), 'false')
          }
          await page.keyboard.press('Escape')
          await page.locator('.close').waitFor({ state: 'detached' })
          await phone.waitFor()
        }
        const gallery = page.getByRole('region', { name: '3D 갤러리' })
        await gallery.locator('canvas').waitFor({ timeout: 5000 })
        await gallery.getByRole('status').waitFor({ state: 'hidden' })
        assert.ok(models.includes('/models/wanderer_above_the_sea_of_fog.glb'))
        const canvas = await gallery.locator('canvas').elementHandle()
        await page.getByRole('button', { name: '3D 갤러리' }).click({ timeout: 4000 })
        for (const [i, title] of ['Wanderer above the Sea of Fog', 'The Persistence of Memory', 'Need Some Space?'].entries()) {
          if (i) await gallery.getByRole('button', { name: '다음 작품' }).click()
          await page.waitForFunction(step => {
            const rail = document.querySelector('.art-rail')
            const stage = document.querySelector('.art-stage')
            return Math.abs(rail.getBoundingClientRect().top + step * stage.clientHeight) < 2
          }, i, { timeout: 6000 })
          await gallery.getByRole('heading', { name: title }).waitFor()
          await gallery.locator('canvas').waitFor()
          await gallery.getByRole('status').waitFor({ state: 'hidden' })
          assert.equal(await gallery.getByRole('alert').count(), 0)
        }
        await gallery.getByRole('button', { name: '경력과 프로젝트로 돌아가기' }).click()
        await page.waitForFunction(() => window.scrollY === 0)
        await gallery.getByRole('heading', { name: 'Wanderer above the Sea of Fog' }).waitFor()
        await gallery.getByRole('status').waitFor({ state: 'hidden' })
        assert.ok(await canvas.evaluate(el => el.isConnected))
        await page.getByText('목록 보기').click()
        await page.getByText('3D로 보기').click()
        await page.locator('[aria-label="3D 포트폴리오"]').waitFor()
        await page.waitForTimeout(1000)
        assert.equal(await page.locator('canvas').count(), 1)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
    }
  })
}
