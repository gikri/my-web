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
      assert.equal(await page.locator('canvas').count(), mode === '3d' ? 1 : 0)
      if (mode === '3d') {
        assert.deepEqual(models, [])
        for (const label of ['경력', '프로젝트']) {
          await page.getByRole('button', { name: label, exact: true }).tap()
          await page.locator('.close').waitFor()
          await page.locator('[role="status"]').waitFor({ state: 'hidden' })
          if (label === '경력') {
            assert.deepEqual(models, ['/models/anime-class-room-mobile.glb'])
            const timeline = page.locator('[aria-label="경력 스크롤"]')
            await page.getByRole('button', { name: '2024' }).tap()
            await page.getByRole('heading', { name: 'Freelancer' }).waitFor()
            await page.waitForFunction(() => document.querySelector('.timeline').scrollTop >= innerHeight * 3 - 1)
            await timeline.evaluate(el => el.scrollTop = el.scrollHeight)
            await page.getByText('To Be Continued').waitFor()
          } else {
            assert.ok(models.includes('/models/space_boi-transformed.glb'))
            const card = page.getByRole('button', { name: '오늘의 식탁', exact: true })
            await card.tap()
            await page.getByText(/Cloudflare D1/).waitFor()
            await page.getByRole('button', { name: '다음 프로젝트' }).tap()
            await page.getByRole('button', { name: '하루 한 문답' }).waitFor()
            await page.getByRole('button', { name: '이전 프로젝트' }).tap()
            assert.equal(await card.getAttribute('aria-expanded'), 'false')
          }
          await page.keyboard.press('Escape')
          await page.locator('.close').waitFor({ state: 'detached' })
          await phone.waitFor()
        }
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
