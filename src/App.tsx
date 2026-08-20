import { ThemeToggle } from './components/ThemeToggle'
import { useTheme } from './hooks/useTheme'

function BrandIcon() {
  return <svg viewBox="0 0 24 24" fill="none"><path d="M7 8.5A4.5 4.5 0 0 1 11.5 4h1A4.5 4.5 0 0 1 17 8.5v3a4.5 4.5 0 0 1-4.5 4.5H11l-3.5 3v-4.2A4.48 4.48 0 0 1 7 11.5v-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M10 9.8h4M10 12.7h2.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
}

function AppearanceIcon() {
  return <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.8" /><path d="M12 2.8v2M12 19.2v2M21.2 12h-2M4.8 12h-2M18.5 5.5 17 7M7 17l-1.5 1.5M18.5 18.5 17 17M7 7 5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
}

function LockIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M6.5 11V8a5.5 5.5 0 0 1 11 0v3M5 11h14v9H5v-9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <>
      <header className="app-header">
        <div className="shell header-inner">
          <div className="brand"><span className="brand-mark" aria-hidden="true"><BrandIcon /></span><span>Qwen38 Max Demo</span></div>
        </div>
      </header>
      <main className="shell">
        <div className="content">
          <section className="welcome" aria-labelledby="welcome-title">
            <p className="eyebrow">Welcome</p>
            <h1 id="welcome-title">A focused space to get started.</h1>
            <p className="welcome-copy">Start by choosing the appearance that feels right. Your preference will be remembered on this device.</p>
          </section>
          <section className="appearance" aria-labelledby="appearance-title">
            <div className="appearance-top">
              <div className="appearance-heading">
                <span className="appearance-icon" aria-hidden="true"><AppearanceIcon /></span>
                <div><h2 id="appearance-title">Appearance</h2><p className="setting-copy">Switch between light and dark mode.</p></div>
              </div>
              <div className="theme-control">
                <span className={`theme-label ${!isDark ? 'active' : ''}`}>Light</span>
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
                <span className={`theme-label ${isDark ? 'active' : ''}`}>Dark</span>
              </div>
            </div>
            <p className="setting-foot"><LockIcon />Saved automatically on this device</p>
          </section>
        </div>
      </main>
    </>
  )
}
