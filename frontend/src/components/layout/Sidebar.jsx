import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  LogOut,
  Settings2,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react'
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

function WorkspacePromo() {
  return (
    <div className="plan-card">
      <div className="plan-icon">
        <ShieldCheck size={16} />
      </div>
      <div>
        <b>Your workspace</b>
        <p>
          People are your best asset.
          <br />
          Keep your team in sync.
        </p>
      </div>
      <button aria-label="Close" className="plan-close">
        <X size={14} />
      </button>
      <button className="upgrade-link">
        Explore PeopleOS <span>↗</span>
      </button>
    </div>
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

      <div className="workspace-label">WORKSPACE</div>
      <button className="workspace-switch">
        <span className="workspace-avatar">A</span>
        <span className="workspace-copy">
          <b>Acme Studio</b>
          <small>Free plan</small>
        </span>
        <ChevronDown size={16} className="muted-icon" />
      </button>

      <div className="nav-section-label">MENU</div>
      <nav className="navigation">
        {isApprover && (
          <>
            <NavItem
              icon={LayoutDashboard}
              label="Overview"
              active={activeView === VIEWS.PEOPLE}
              onClick={() => onNavigate(VIEWS.PEOPLE)}
            />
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

      {isApprover && (
        <>
          <div className="sidebar-divider" />
          <div className="nav-section-label">WORKSPACE</div>
          <nav className="navigation">
            <NavItem icon={Settings2} label="Settings" />
            <NavItem icon={CircleHelp} label="Help & support" />
          </nav>
        </>
      )}

      <div className="sidebar-bottom">
        {isApprover && <WorkspacePromo />}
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
