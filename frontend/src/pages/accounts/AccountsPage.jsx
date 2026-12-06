import { RefreshCw, ShieldCheck, Users } from 'lucide-react'
import EmptyIcon from '../../components/ui/EmptyIcon'
import { ROLES } from '../../constants/roles'

const ROLE_BADGE = {
  [ROLES.ADMIN]: { label: 'Admin', className: 'admin' },
  [ROLES.LEAVE_APPROVER]: { label: 'Leave Approver', className: 'approver' },
}
const DEFAULT_BADGE = { label: 'Employee', className: '' }

function AccountRow({ account, isSelf, saving, onChangeRole }) {
  const badge = ROLE_BADGE[account.role] || DEFAULT_BADGE
  const locked = account.role === ROLES.ADMIN || isSelf || saving

  return (
    <tr>
      <td>
        <div className="account-username">
          <b>{account.username}</b>
          <small>Account #{account.id}</small>
        </div>
      </td>
      <td>
        <span className={`account-role-badge ${badge.className}`}>{badge.label}</span>
      </td>
      <td>
        <span className="account-link-status">
          {account.employeeId ? `Linked · employee #${account.employeeId}` : 'Not linked'}
        </span>
      </td>
      <td>
        <select
          aria-label={`Role for ${account.username}`}
          className="account-role-select"
          value={account.role}
          disabled={locked}
          onChange={(event) => onChangeRole(account, event.target.value)}
        >
          {account.role === ROLES.ADMIN && <option value={ROLES.ADMIN}>Admin</option>}
          <option value={ROLES.USER}>Employee</option>
          <option value={ROLES.LEAVE_APPROVER}>Leave Approver</option>
        </select>
        {isSelf && <small className="account-self-note">Your own role is locked</small>}
      </td>
    </tr>
  )
}

export default function AccountsPage({ accounts, accountsIssue, currentUser, savingId, onRefresh, onChangeRole }) {
  return (
    <section className="department-view account-management">
      <div className="section-heading">
        <div>
          <div className="section-title-row">
            <h2>Login accounts</h2>
            <span className="subtle-count">{accounts.length} accounts</span>
          </div>
          <p>
            New registrations appear first. New registrations start as Employee accounts. Only an Admin can assign Leave
            Approver.
          </p>
        </div>
        <button className="secondary-button" onClick={onRefresh}>
          <RefreshCw size={15} /> Refresh accounts
        </button>
      </div>

      {accountsIssue && <div className="account-load-error">{accountsIssue}</div>}

      <div className="account-tip">
        <ShieldCheck size={16} />
        <span>
          Confirm the username with the person before assigning Leave Approver. They should sign out and back in after a
          role change.
        </span>
      </div>

      {accounts.length ? (
        <div className="table-wrap">
          <table className="account-table">
            <thead>
              <tr>
                <th>USERNAME</th>
                <th>ACCOUNT ROLE</th>
                <th>EMPLOYEE PROFILE</th>
                <th>SET ROLE</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <AccountRow
                  key={account.id}
                  account={account}
                  isSelf={account.id === currentUser?.id}
                  saving={savingId === account.id}
                  onChangeRole={onChangeRole}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state account-empty">
          <EmptyIcon icon={Users} />
          <b>No login accounts found</b>
          <span>New registrations will appear here. Refresh after someone signs up.</span>
        </div>
      )}

      <p className="account-link-note">
        To connect an account to an employee record, go to <b>People → Add employee</b> and choose its username under
        Employee login.
      </p>
    </section>
  )
}
