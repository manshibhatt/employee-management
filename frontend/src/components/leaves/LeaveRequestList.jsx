import { useState } from 'react'
import { CalendarDays, Clock3 } from 'lucide-react'

export default function LeaveRequestList({ requests, approver, onDecide }) {
  const [deciding, setDeciding] = useState(null)

  async function decide(id, status, note) {
    setDeciding(id)
    try {
      await onDecide(id, status, note)
    } finally {
      setDeciding(null)
    }
  }

  if (!requests.length) {
    return (
      <div className="leave-empty">
        <Clock3 size={20} />
        <b>No leave requests yet</b>
        <span>
          {approver ? 'New requests will appear here.' : 'Your requests will appear here after you submit them.'}
        </span>
      </div>
    )
  }

  return (
    <div className="leave-request-list">
      {requests.map((request) => (
        <article className="leave-request-card" key={request.id}>
          <div className="leave-request-icon">
            <CalendarDays size={17} />
          </div>
          <div className="leave-request-main">
            <div className="leave-request-title">
              <b>{request.leaveTypeName}</b>
              <span className={`leave-status status-${request.status?.toLowerCase()}`}>{request.status}</span>
            </div>
            <div className="leave-dates">
              {request.employeeName && <span>{request.employeeName}</span>}
              <span>
                {request.startDate} – {request.endDate}
              </span>
            </div>
            <p>{request.reason}</p>
            {request.decisionNote && <div className="decision-note">Approver note: {request.decisionNote}</div>}
          </div>
          {approver && request.status === 'PENDING' && (
            <div className="leave-decision-actions">
              <button
                disabled={deciding === request.id}
                className="approve-button"
                onClick={() => decide(request.id, 'APPROVED')}
              >
                Approve
              </button>
              <button
                disabled={deciding === request.id}
                className="reject-button"
                onClick={() => decide(request.id, 'REJECTED', window.prompt('Optional note for the employee:') || '')}
              >
                Reject
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
