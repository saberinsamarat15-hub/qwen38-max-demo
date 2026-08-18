import { useCallback, useState } from 'react'
import { applyTheme, getRootTheme, resolveTheme, type Theme, writeStoredTheme } from '../theme'

function initialTheme(): Theme {
  const rootTheme = getRootTheme()
  if (rootTheme) return rootTheme

  // Repair a missing or invalid root when the blocking bootstrap could not run.
  const theme = resolveTheme()
  applyTheme(theme)
  return theme
}

export function useTheme() {
  const [theme, setCurrentTheme] = useState<Theme>(initialTheme)

  const applyAndPersistTheme = useCallback((nextTheme: Theme) => {
    applyTheme(nextTheme)
    writeStoredTheme(nextTheme)
    setCurrentTheme(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    applyAndPersistTheme(theme === 'dark' ? 'light' : 'dark')
  }, [applyAndPersistTheme, theme])

  return { theme, toggleTheme }
}
