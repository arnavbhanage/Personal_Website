import { useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

function ThemeHeader({ theme, onChange }) {
  return (
    <header>
    <strong><svg width="34" height="28" viewBox="0 0 34 28" fill="currentColor" aria-hidden="true"><path d="M0 0h10v28H0zM14 0h7v28h-7zM25 0h4v28h-4zM32 0h2v28h-2z"/></svg>Theme preview</strong>
    <div role="group" aria-label="Appearance">
      <button aria-pressed={theme === "light"} onClick={() => onChange("light")} aria-label="Light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><span>Light</span></button>
      <button aria-pressed={theme === "dark"} onClick={() => onChange("dark")} aria-label="Dark"><svg viewBox="0 0 24 24"><path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/></svg><span>Dark</span></button>
    </div>
  </header>
  )
}

function App() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const [colors, setColors] = useState([])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const styles = getComputedStyle(root)
    setColors([1, 2, 3, 4, 5].map(i => styles.getPropertyValue('--tone-' + i).trim()))
  }, [theme])

  function selectTheme(mode) {
    setTheme(mode)
    try {
      localStorage.setItem('theme', mode)
    } catch {
      // Keep switching available when browser storage is disabled.
    }
  }

  return (
    <>
      <ThemeHeader theme={theme} onChange={selectTheme} />
      <main>
        <h1 aria-live="polite">{theme === 'dark' ? 'Black\nSatin' : 'Clear\nWave'}</h1>
      </main>
      <ul aria-label="Color palette">
        {colors.map((color, index) => (
          <li key={index} style={{ '--swatch': color }}>{color}</li>
        ))}
      </ul>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
