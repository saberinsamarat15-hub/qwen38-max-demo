export const THEME_STORAGE_KEY = 'qwen38-theme'

export type Theme = 'light' | 'dark'

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null = getStorage()): Theme | null {
  try {
    const stored = storage?.getItem(THEME_STORAGE_KEY)
    return isTheme(stored) ? stored : null
  } catch {
    return null
  }
}

export function resolveTheme(savedTheme = readStoredTheme(), prefersDark = getSystemPreference()): Theme {
  return savedTheme ?? (prefersDark ? 'dark' : 'light')
}

export function getSystemPreference(): boolean {
  try {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  } catch {
    return false
  }
}

export function getRootTheme(root: HTMLElement = document.documentElement): Theme | null {
  const theme = root.dataset.theme
  return isTheme(theme) ? theme : null
}

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = theme
  root.style.colorScheme = theme
}

export function writeStoredTheme(theme: Theme, storage: Pick<Storage, 'setItem'> | null = getStorage()): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Theme changes remain usable when browser storage is unavailable.
  }
}

function getStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
