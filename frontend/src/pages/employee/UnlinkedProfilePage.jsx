import { UserRound } from 'lucide-react'
import { ROLES } from '../../constants/roles'

const ACCOUNT_LABEL = {
  [ROLES.ADMIN]: 'Admin account',
  [ROLES.LEAVE_APPROVER]: 'Leave approver account',
}

export default function UnlinkedProfilePage({ username, role }) {
  return (
    <div className="employee-detail-page">
      <section className="employee-hero">
        <div className="person-avatar lavender employee-hero-avatar">
          <UserRound size={23} />
        </div>
        <div className="employee-hero-info">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> MY PROFILE
          </div>
          <h1>{username || 'My account'}</h1>
          <p>{ACCOUNT_LABEL[role] || 'Employee account'}</p>
        </div>
        <span className="department-pill">Not linked</span>
      </section>
      <section className="detail-panel unlinked-profile-panel">
        <div className="detail-panel-heading">
          <div>
            <h2>No employee profile linked</h2>
            <p>Your login details are available, but there is no employee record connected to this account yet.</p>
          </div>
        </div>
        <div className="unlinked-notice">
          Ask a leave approver to link this login to an employee from the People page. Once linked, your employee
          details will appear here.
        </div>
      </section>
    </div>
  )
}
