import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { isTheme, resolveTheme, THEME_STORAGE_KEY } from './theme'

const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
const bootstrapMatch = indexHtml.match(/<script data-theme-bootstrap>([\s\S]*?)<\/script>/)

if (!bootstrapMatch) throw new Error('Theme bootstrap script was not found')

const bootstrapScript = bootstrapMatch[1]

function setSystemPreference(prefersDark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: prefersDark }),
  })
}

describe('theme bootstrap contract', () => {
  it('runs before stylesheet and application module references', () => {
    const bootstrapIndex = indexHtml.indexOf(bootstrapMatch[0])
    const stylesheetIndex = indexHtml.indexOf('<link rel="stylesheet"')
    const moduleIndex = indexHtml.indexOf('<script type="module"')

    expect(bootstrapIndex).toBeGreaterThan(-1)
    expect(stylesheetIndex).toBeGreaterThan(bootstrapIndex)
    expect(moduleIndex).toBeGreaterThan(bootstrapIndex)
  })

  it.each([
    ['dark', false],
    ['light', true],
    [null, true],
    [null, false],
    ['invalid', true],
  ] as const)('matches resolveTheme for saved value %s', (saved, prefersDark) => {
    if (saved) window.localStorage.setItem(THEME_STORAGE_KEY, saved)
    setSystemPreference(prefersDark)
    new Function(bootstrapScript)()

    const expected = resolveTheme(isTheme(saved) ? saved : null, prefersDark)
    expect(document.documentElement.dataset.theme).toBe(expected)
    expect(document.documentElement.style.colorScheme).toBe(expected)
  })

  it('continues when storage access is denied', () => {
    setSystemPreference(false)
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => { throw new Error('blocked') } })
    new Function(bootstrapScript)()
    expect(document.documentElement.dataset.theme).toBe(resolveTheme(null, false))
    Object.defineProperty(window, 'localStorage', descriptor!)
  })
})
