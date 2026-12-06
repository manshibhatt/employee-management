import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { ROLES } from '../../constants/roles'
import Modal from './Modal'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function loginHelpText({ accountsIssue, selectableUsers, users }) {
  if (accountsIssue) return accountsIssue
  if (selectableUsers.length) {
    return 'Choose the login for this employee. Both employee and leave approver accounts can have an employee profile.'
  }
  if (users.length) {
    return 'All login accounts are already linked to employees. Edit their existing employee record to change its login.'
  }
  return 'No login accounts are available. Register an account first, then reopen this form.'
}

export default function EmployeeModal({ employee, departments, users = [], accountsIssue, onClose, onSave }) {
  const selectableUsers = users.filter((user) => !user.employeeId || user.employeeId === employee?.id)
  const [form, setForm] = useState({
    firstName: employee?.firstName || '',
    lastName: employee?.lastName || '',
    email: employee?.email || '',
    salary: employee?.salary ?? '',
    departmentId: employee?.departmentId ?? '',
    userId: employee?.userId ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.salary && Number(form.salary) <= 0) {
      setError('Salary must be greater than zero.')
      return
    }
    if (!form.firstName.trim() || !form.lastName.trim() || !EMAIL_PATTERN.test(form.email)) {
      setError('Enter a first name, last name, and valid email address.')
      return
    }
    setBusy(true)
    setError('')
    await onSave(form).catch((err) => setError(err.message))
    setBusy(false)
  }

  let submitLabel = (
    <>
      <Plus size={16} /> Add employee
    </>
  )
  if (employee) submitLabel = 'Save changes'
  if (busy) submitLabel = 'Saving…'

  return (
    <Modal
      icon={Users}
      title={employee ? 'Edit employee' : 'Add a team member'}
      intro={employee ? 'Update this person’s information.' : 'Add someone new to your organization.'}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      actions={
        <button disabled={busy} className="primary-button">
          {submitLabel}
        </button>
      }
    >
      <div className="form-grid">
        <label className="field-label">
          First name
          <input autoFocus value={form.firstName} onChange={update('firstName')} placeholder="e.g. Alex" />
        </label>
        <label className="field-label">
          Last name
          <input value={form.lastName} onChange={update('lastName')} placeholder="e.g. Morgan" />
        </label>
        <label className="field-label full-field">
          Work email
          <input type="email" value={form.email} onChange={update('email')} placeholder="alex@company.com" />
        </label>
        <label className="field-label">
          Department
          <select value={form.departmentId} onChange={update('departmentId')}>
            <option value="">Unassigned</option>
            {departments.map((dept) => (
              <option value={dept.id} key={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Annual salary
          <input type="number" min="1" value={form.salary} onChange={update('salary')} placeholder="e.g. 72000" />
        </label>
        <label className="field-label full-field">
          Employee login
          <select disabled={selectableUsers.length === 0} value={form.userId} onChange={update('userId')}>
            <option value="">{selectableUsers.length ? "Don't link a login yet" : 'No eligible login accounts'}</option>
            {selectableUsers.map((user) => (
              <option value={user.id} key={user.id}>
                {user.username} ({user.role === ROLES.LEAVE_APPROVER ? 'Leave approver' : 'Employee'})
              </option>
            ))}
          </select>
          <small className="field-help">{loginHelpText({ accountsIssue, selectableUsers, users })}</small>
        </label>
      </div>
    </Modal>
  )
}
