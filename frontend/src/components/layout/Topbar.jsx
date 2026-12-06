import { ChevronRight, Menu } from 'lucide-react'
import ThemeToggle from '../ui/ThemeToggle'
import { initials } from '../../utils/format'

const dateFormatter = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' })

export default function Topbar({ title, username, theme, setTheme, onOpenMenu }) {
  return (
    <header className="topbar">
      <button onClick={onOpenMenu} className="mobile-menu icon-button">
        <Menu size={20} />
      </button>
      <div className="breadcrumbs">
        <span>Workspace</span>
        <ChevronRight size={14} />
        <b>{title}</b>
      </div>
      <div className="topbar-right">
        <span className="topbar-date">{dateFormatter.format(new Date())}</span>
        <ThemeToggle theme={theme} setTheme={setTheme} />
        <div className="topbar-avatar">{initials(username?.[0] || 'M', '')}</div>
      </div>
    </header>
  )
}
