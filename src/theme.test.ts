import { applyTheme, getRootTheme, isTheme, readStoredTheme, resolveTheme, THEME_STORAGE_KEY, writeStoredTheme } from './theme'

describe('theme helpers', () => {
  it('validates only explicit light and dark values', () => {
    expect(isTheme('light')).toBe(true)
    expect(isTheme('dark')).toBe(true)
    expect(isTheme('system')).toBe(false)
    expect(isTheme(null)).toBe(false)
  })

  it('prefers a valid saved choice over system preference', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('uses system preference and then light fallback', () => {
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme(null, false)).toBe('light')
  })

  it('ignores invalid stored values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'system')
    expect(readStoredTheme()).toBeNull()
  })

  it('handles unavailable storage safely', () => {
    const unavailable = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    }
    expect(readStoredTheme(unavailable)).toBeNull()
    expect(() => writeStoredTheme('dark', unavailable)).not.toThrow()
  })

  it('applies data-theme and color-scheme to the root', () => {
    applyTheme('dark')
    expect(getRootTheme()).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })
})
