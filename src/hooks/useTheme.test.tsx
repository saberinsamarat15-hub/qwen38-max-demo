import { renderHook } from '@testing-library/react'
import { useTheme } from './useTheme'
import { THEME_STORAGE_KEY } from '../theme'

describe('useTheme', () => {
  it('uses a valid root theme without overwriting it', () => {
    document.documentElement.dataset.theme = 'dark'
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
  })

  it('repairs a missing root theme from saved preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('repairs an invalid root theme from system fallback', () => {
    document.documentElement.dataset.theme = 'invalid'
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true }) })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
