import { BriefcaseBusiness, CalendarDays, Clock3, LogOut, ShieldCheck, UserRound, Users, X } from 'lucide-react'
import { VIEWS } from '../../constants/views'
import { initials } from '../../utils/format'
import BrandLogo from './BrandLogo'

function NavItem({ icon: Icon, label, count, active, onClick }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      <Icon size={18} />
      <span>{label}</span>
      {count !== undefined && <span className="nav-count">{count}</span>}
    </button>
  )
}

export default function Sidebar({
  open,
  onClose,
  activeView,
  onNavigate,
  onSignOut,
  currentUser,
  isApprover,
  isAdmin,
  counts,
}) {
  const roleLabel = isAdmin ? 'Admin' : isApprover ? 'Leave approver' : 'Employee account'

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <BrandLogo />
        <button className="mobile-close icon-button" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="nav-section-label">MENU</div>
      <nav className="navigation">
        {isApprover && (
          <>
            <NavItem
              icon={Users}
              label="People"
              count={counts.employees}
              active={activeView === VIEWS.PEOPLE || activeView === VIEWS.EMPLOYEE}
              onClick={() => onNavigate(VIEWS.PEOPLE)}
            />
            <NavItem
              icon={BriefcaseBusiness}
              label="Departments"
              count={counts.departments}
              active={activeView === VIEWS.DEPARTMENTS}
              onClick={() => onNavigate(VIEWS.DEPARTMENTS)}
            />
            {isAdmin && (
              <NavItem
                icon={ShieldCheck}
                label="Accounts"
                count={counts.accounts}
                active={activeView === VIEWS.ACCOUNTS}
                onClick={() => onNavigate(VIEWS.ACCOUNTS)}
              />
            )}
          </>
        )}
        {!isApprover && (
          <NavItem
            icon={UserRound}
            label="My profile"
            active={activeView === VIEWS.MY_PROFILE}
            onClick={() => onNavigate(VIEWS.MY_PROFILE)}
          />
        )}
        <NavItem
          icon={CalendarDays}
          label={isApprover ? 'Leave approvals' : 'My leave'}
          active={activeView === VIEWS.LEAVES}
          onClick={() => onNavigate(VIEWS.LEAVES)}
        />
        <NavItem
          icon={Clock3}
          label={isApprover ? 'Attendance' : 'My attendance'}
          active={activeView === VIEWS.ATTENDANCE}
          onClick={() => onNavigate(VIEWS.ATTENDANCE)}
        />
      </nav>

      <div className="sidebar-bottom">
        <button onClick={onSignOut} className="profile-row">
          <div className="profile-avatar">{initials(currentUser?.username?.[0] || 'M', '')}</div>
          <span className="profile-copy">
            <b>{currentUser?.username || 'My account'}</b>
            <small>{roleLabel}</small>
          </span>
          <LogOut size={17} className="logout-icon" />
        </button>
      </div>
    </aside>
  )
}
