import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeToggle } from './ThemeToggle'
import { useTheme } from '../hooks/useTheme'
import { THEME_STORAGE_KEY } from '../theme'

function ToggleHarness() {
  const { theme, toggleTheme } = useTheme()
  return <ThemeToggle theme={theme} onToggle={toggleTheme} />
}

describe('ThemeToggle', () => {
  it('has the stable switch semantics without aria-pressed', () => {
    document.documentElement.dataset.theme = 'light'
    render(<ToggleHarness />)
    const toggle = screen.getByRole('switch', { name: 'Dark mode' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(toggle).not.toHaveAttribute('aria-pressed')
  })

  it.each(['click', 'Enter', 'Space'])('updates root and storage on %s activation', async (activation) => {
    document.documentElement.dataset.theme = 'light'
    render(<ToggleHarness />)
    const toggle = screen.getByRole('switch', { name: 'Dark mode' })
    if (activation === 'click') fireEvent.click(toggle)
    else {
      const user = userEvent.setup()
      toggle.focus()
      await user.keyboard(activation === 'Enter' ? '{Enter}' : ' ')
    }
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('synchronizes with the hook initial root state', () => {
    document.documentElement.dataset.theme = 'dark'
    render(<ToggleHarness />)
    expect(screen.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true')
  })
})
