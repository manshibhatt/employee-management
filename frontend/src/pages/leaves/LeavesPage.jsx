import { useState } from 'react'
import { CalendarDays, ClipboardCheck } from 'lucide-react'
import LeaveRequestList from '../../components/leaves/LeaveRequestList'
import ErrorBanner from '../../components/ui/ErrorBanner'

const EMPTY_FORM = { leaveTypeId: '', startDate: '', endDate: '', reason: '' }

function LeaveRequestForm({ types, onSubmit, onError }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  const today = new Date().toISOString().slice(0, 10)
  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.leaveTypeId || !form.startDate || !form.endDate || !form.reason.trim()) {
      onError('Complete each field before submitting.')
      return
    }
    if (form.endDate < form.startDate) {
      onError('End date must be on or after the start date.')
      return
    }
    setBusy(true)
    onError('')
    try {
      await onSubmit({ ...form, leaveTypeId: Number(form.leaveTypeId) })
      setForm(EMPTY_FORM)
    } catch (err) {
      onError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="detail-panel leave-request-form" onSubmit={handleSubmit}>
      <div className="detail-panel-heading">
        <div>
          <h2>Request time off</h2>
          <p>Your approver will review your request.</p>
        </div>
        <ClipboardCheck size={19} className="leave-heading-icon" />
      </div>
      <div className="leave-form-grid">
        <label className="field-label">
          Leave type
          <select value={form.leaveTypeId} onChange={update('leaveTypeId')}>
            <option value="">Choose a type</option>
            {types.map((type) => (
              <option value={type.id} key={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Start date
          <input required type="date" min={today} value={form.startDate} onChange={update('startDate')} />
        </label>
        <label className="field-label">
          End date
          <input required type="date" min={form.startDate || today} value={form.endDate} onChange={update('endDate')} />
        </label>
        <label className="field-label leave-reason">
          Reason
          <textarea
            required
            maxLength="1000"
            value={form.reason}
            onChange={update('reason')}
            placeholder="Add a short note for your approver"
          />
        </label>
      </div>
      <div className="leave-submit-row">
        <span>Requests are submitted as pending.</span>
        <button disabled={busy} className="primary-button">
          {busy ? 'Submitting…' : 'Submit request'}
        </button>
      </div>
    </form>
  )
}

export default function LeavesPage({ requests, types, approver, employeeLinked, onSubmit, onDecide }) {
  const [error, setError] = useState('')
  const pendingCount = requests.filter((request) => request.status === 'PENDING').length

  return (
    <div className="leave-page">
      <div className="leave-page-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> TIME AWAY
          </div>
          <h1>{approver ? 'Leave approvals' : 'My leave'}</h1>
          <p>
            {approver
              ? 'Review and decide on employee leave requests.'
              : 'Request time off and keep track of its status.'}
          </p>
        </div>
        <span className="leave-total">
          <CalendarDays size={16} /> {requests.length} requests
        </span>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {!approver && !employeeLinked && (
        <div className="unlinked-notice">
          Your login is not linked to an employee profile yet. Ask the leave approver to link your account before
          requesting time off.
        </div>
      )}
      {!approver && employeeLinked && <LeaveRequestForm types={types} onSubmit={onSubmit} onError={setError} />}

      <section className="detail-panel leave-list-panel">
        <div className="detail-panel-heading">
          <div>
            <h2>{approver ? 'All requests' : 'Request history'}</h2>
            <p>{pendingCount} pending review</p>
          </div>
        </div>
        <LeaveRequestList requests={requests} approver={approver} onDecide={onDecide} />
      </section>
    </div>
  )
}
