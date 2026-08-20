import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import type { Page, TestInfo } from '@playwright/test'
import type { Theme } from '../src/theme'

const themeStorageKey = 'qwen38-theme'
type SeededPreference = Theme | 'invalid' | null

interface DiagnosticOptions {
  allowAbortedApplicationBundle?: boolean
}

const diagnosticsByPage = new WeakMap<Page, string[]>()

function startDiagnostics(page: Page, { allowAbortedApplicationBundle = false }: DiagnosticOptions = {}) {
  const diagnostics: string[] = []
  diagnosticsByPage.set(page, diagnostics)

  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error' && !(allowAbortedApplicationBundle && message.text().includes('net::ERR_FAILED'))) {
      diagnostics.push(`console: ${message.text()}`)
    }
  })
  page.on('requestfailed', (request) => {
    const isExpectedBundleAbort = allowAbortedApplicationBundle
      && /\/assets\/.*\.js$/.test(new URL(request.url()).pathname)
    if (!isExpectedBundleAbort) diagnostics.push(`requestfailed: ${request.url()}`)
  })
}

async function assertDiagnostics(page: Page, testInfo: TestInfo) {
  const diagnostics = diagnosticsByPage.get(page) ?? []
  await testInfo.attach('browser-diagnostics', {
    body: Buffer.from(diagnostics.join('\n') || 'No unexpected browser diagnostics.'),
    contentType: 'text/plain',
  })
  expect(diagnostics).toEqual([])
}

async function visitApp(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toBeVisible()
}

async function seedThemePreference(page: Page, preference: SeededPreference) {
  const seed = { key: themeStorageKey, preference }
  await page.addInitScript((storageSeed: typeof seed) => {
    if (storageSeed.preference !== null) localStorage.setItem(storageSeed.key, storageSeed.preference)
    else localStorage.removeItem(storageSeed.key)
  }, seed)
}

test.beforeEach(({ page }) => {
  startDiagnostics(page)
})

test.afterEach(async ({ page }, testInfo) => {
  await assertDiagnostics(page, testInfo)
})

test('uses light by default and provides stable switch semantics', async ({ page }) => {
  await visitApp(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'false')
})

test('uses dark system preference without saved choice', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ colorScheme: 'dark' })
  const page = await context.newPage()
  startDiagnostics(page)
  try {
    await visitApp(page)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  } finally {
    await assertDiagnostics(page, testInfo)
    await context.close()
  }
})

test('switches and persists both explicit choices', async ({ page }) => {
  await visitApp(page)
  const toggle = page.getByRole('switch', { name: 'Dark mode' })
  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await toggle.press('Space')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
})

test('ignores invalid stored preference', async ({ browser }, testInfo) => {
  const context = await browser.newContext()
  const page = await context.newPage()
  startDiagnostics(page)
  try {
    await seedThemePreference(page, 'invalid')
    await visitApp(page)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  } finally {
    await assertDiagnostics(page, testInfo)
    await context.close()
  }
})

test('bootstrap applies saved dark before application bundle runs', async ({ browser }, testInfo) => {
  const context = await browser.newContext()
  const page = await context.newPage()
  startDiagnostics(page, { allowAbortedApplicationBundle: true })
  try {
    await seedThemePreference(page, 'dark')
    await page.route(/\/assets\/.*\.js$/, (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    await expect(page.locator('#root')).toBeEmpty()
  } finally {
    await assertDiagnostics(page, testInfo)
    await context.close()
  }
})

test('bootstrap applies saved light before application bundle runs', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ colorScheme: 'dark' })
  const page = await context.newPage()
  startDiagnostics(page, { allowAbortedApplicationBundle: true })
  try {
    await seedThemePreference(page, 'light')
    await page.route(/\/assets\/.*\.js$/, (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    await expect(page.locator('#root')).toBeEmpty()
  } finally {
    await assertDiagnostics(page, testInfo)
    await context.close()
  }
})

test('is axe-clean in both themes', async ({ page }) => {
  await visitApp(page)
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] })
  await page.getByRole('switch', { name: 'Dark mode' }).click()
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] })
})

test('captures desktop light and dark views', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Desktop captures run only in the desktop project.')
  await visitApp(page)
  await page.screenshot({ path: testInfo.outputPath('desktop-light.png'), fullPage: true })
  await page.getByRole('switch', { name: 'Dark mode' }).click()
  await page.screenshot({ path: testInfo.outputPath('desktop-dark.png'), fullPage: true })
})

test('mobile layout has no overflow and a 44px switch target', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile checks run only in the mobile project.')
  await visitApp(page)
  const toggle = page.getByRole('switch', { name: 'Dark mode' })
  const box = await toggle.boundingBox()
  expect(box?.width).toBeGreaterThanOrEqual(44)
  expect(box?.height).toBeGreaterThanOrEqual(44)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('mobile-light.png'), fullPage: true })
  await toggle.click()
  await page.screenshot({ path: testInfo.outputPath('mobile-dark.png'), fullPage: true })
})
