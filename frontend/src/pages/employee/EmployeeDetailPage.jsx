import { useEffect, useState } from 'react'
import { ArrowLeft, PencilLine } from 'lucide-react'
import LeaveRequestList from '../../components/leaves/LeaveRequestList'
import DetailField from '../../components/ui/DetailField'
import ErrorBanner from '../../components/ui/ErrorBanner'
import { currency, initials } from '../../utils/format'

const INFO_FIELDS = [
  { key: 'jobTitle', label: 'Job title' },
  { key: 'phone', label: 'Phone' },
  { key: 'hireDate', label: 'Hire date', type: 'date' },
  { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { key: 'address', label: 'Address', wide: true },
  { key: 'emergencyContact', label: 'Emergency contact', wide: true },
]

function EmployeeInfoForm({ form, setForm, saving, onSubmit }) {
  return (
    <form className="info-form" onSubmit={onSubmit}>
      {INFO_FIELDS.map(({ key, label, type, wide }) => (
        <label key={key} className={`field-label ${wide ? 'full-field' : ''}`.trim()}>
          {label}
          <input type={type} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
      ))}
      <div className="full-field form-save-row">
        <button disabled={saving} className="primary-button">
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  )
}

function EmployeeInfoFields({ employee, info }) {
  return (
    <div className="detail-fields">
      <DetailField label="Work email" value={employee.email} />
      <DetailField label="Job title" value={info?.jobTitle} />
      <DetailField label="Department" value={employee.departmentName} />
      <DetailField label="Salary" value={currency(employee.salary)} />
      <DetailField label="Phone" value={info?.phone} />
      <DetailField label="Hire date" value={info?.hireDate} />
      <DetailField label="Date of birth" value={info?.dateOfBirth} />
      <DetailField label="Address" value={info?.address} wide />
      <DetailField label="Emergency contact" value={info?.emergencyContact} wide />
    </div>
  )
}

export default function EmployeeDetailPage({
  employee,
  info,
  leaves,
  approver,
  myProfile = false,
  onBack,
  onSave,
  onApprove,
}) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (info) setForm(info)
  }, [info])

  if (!employee) {
    return (
      <section className="department-view">
        <p className="empty-state">Choose an employee to view their details.</p>
      </section>
    )
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave(form)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="employee-detail-page">
      {!myProfile && (
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={15} /> Back to people
        </button>
      )}

      <section className="employee-hero">
        <div className="person-avatar lavender employee-hero-avatar">
          {initials(employee.firstName, employee.lastName)}
        </div>
        <div className="employee-hero-info">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> {myProfile ? 'MY PROFILE' : 'EMPLOYEE PROFILE'}
          </div>
          <h1>
            {employee.firstName} {employee.lastName}
          </h1>
          <p>
            {info?.jobTitle || 'Team member'} <span>·</span> {employee.email}
          </p>
        </div>
        <div className="employee-hero-actions">
          {approver && (
            <button className="secondary-button" onClick={() => setEditing(!editing)}>
              <PencilLine size={14} /> {editing ? 'Cancel edit' : 'Edit profile'}
            </button>
          )}
          <span className="department-pill">
            <span className="small-dept-dot" />
            {employee.departmentName || 'Employee'}
          </span>
        </div>
      </section>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <div className="employee-detail-grid">
        <section className="detail-panel">
          <div className="detail-panel-heading">
            <div>
              <h2>Employee information</h2>
              <p>Personal and work details</p>
            </div>
          </div>
          {editing && approver ? (
            <EmployeeInfoForm form={form} setForm={setForm} saving={saving} onSubmit={handleSave} />
          ) : (
            <EmployeeInfoFields employee={employee} info={info} />
          )}
        </section>

        <section className="detail-panel detail-leaves">
          <div className="detail-panel-heading">
            <div>
              <h2>Leave history</h2>
              <p>Leave requests for this employee</p>
            </div>
            <span className="subtle-count">{leaves.length} requests</span>
          </div>
          <LeaveRequestList requests={leaves} approver={approver} onDecide={onApprove} />
        </section>
      </div>
    </div>
  )
}
