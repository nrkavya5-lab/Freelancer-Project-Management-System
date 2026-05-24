import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const ThemeContext = createContext(null)

const DARK_OVERRIDES = `
.dark .page-container,
.dark main,
.dark .main-wrapper,
.dark .main-content {
  background: var(--bg-primary) !important;
}
.dark .rbc-calendar,
.dark .rbc-month-view,
.dark .rbc-time-view,
.dark .rbc-header,
.dark .rbc-day-bg,
.dark .rbc-today,
.dark .rbc-off-range-bg,
.dark .rbc-month-row,
.dark .rbc-toolbar button {
  background: var(--bg-card) !important;
  border-color: var(--border-color) !important;
  color: var(--text-primary) !important;
}
.dark .rbc-off-range {
  color: var(--text-muted) !important;
}
.dark input, .dark select, .dark textarea {
  background: var(--bg-secondary) !important;
  border-color: var(--border-color) !important;
  color: var(--text-primary) !important;
}
.dark table, .dark th, .dark td {
  border-color: var(--border-color) !important;
}
.dark .recharts-text,
.dark .recharts-cartesian-axis-tick-value {
  fill: var(--text-secondary) !important;
}
.dark .recharts-default-tooltip {
  background: var(--bg-card) !important;
  border-color: var(--border-color) !important;
}
`

function getInitialTheme() {
  const stored = localStorage.getItem('theme')
  if (stored === 'dark' || stored === 'light') return stored
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const styleRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      if (!styleRef.current) {
        styleRef.current = document.createElement('style')
        styleRef.current.textContent = DARK_OVERRIDES
        document.head.appendChild(styleRef.current)
      }
    } else {
      root.classList.remove('dark')
      if (styleRef.current) {
        styleRef.current.remove()
        styleRef.current = null
      }
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}

export default ThemeContext
