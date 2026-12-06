import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle({ theme, setTheme, className = '' }) {
  const dark = theme === 'dark'
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
      <span>{dark ? 'Light' : 'Dark'}</span>
    </button>
  )
}
