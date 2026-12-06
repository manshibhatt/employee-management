import { useEffect, useState } from 'react'
import { Clock3 } from 'lucide-react'
import { attendanceApi } from '../../api/attendance'
import { isApproverRole } from '../../constants/roles'
import { asArray, localDate } from '../../utils/format'

function AttendanceHistory({ rows, approver, date }) {
  return (
    <section className="detail-panel attendance-history-panel">
      <div className="detail-panel-heading">
        <div>
          <h2>{approver ? `Attendance on ${date}` : 'Attendance history'}</h2>
          <p>{approver ? 'All records for the selected day.' : 'Your recent recorded workdays.'}</p>
        </div>
      </div>
      {rows.length ? (
        <div className="table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                {approver && <th>EMPLOYEE</th>}
                <th>DATE</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {approver && <td>{row.employeeName}</td>}
                  <td>{row.date}</td>
                  <td>{row.checkInTime || '—'}</td>
                  <td>{row.checkOutTime || '—'}</td>
                  <td>
                    <span className={`leave-status status-${row.status?.toLowerCase()}`}>
                      {row.status?.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="leave-empty">
          <Clock3 size={20} />
          <b>No attendance records</b>
          <span>
            {approver ? 'There are no attendance records for this date.' : 'Check in to start your attendance history.'}
          </span>
        </div>
      )}
    </section>
  )
}

export default function AttendancePage({ rows, setRows, employees, date, setDate, user, notify }) {
  const approver = isApproverRole(user?.role)
  const [employeeId, setEmployeeId] = useState('')
  const [busy, setBusy] = useState(false)
  const ownId = user?.employeeId
  const selectedId = approver ? employeeId || employees[0]?.id : ownId
  const today = localDate()
  const todayRecord = rows.find((row) => row.date === today && (!selectedId || row.employeeId === Number(selectedId)))
  const selectedTodayRecord = rows.find((row) => row.employeeId === Number(selectedId) && row.date === today)

  useEffect(() => {
    if (approver && !employeeId && employees.length) setEmployeeId(String(employees[0].id))
  }, [approver, employeeId, employees])

  async function mark(action) {
    if (!selectedId) return
    setBusy(true)
    try {
      const row =
        action === 'check-in' ? await attendanceApi.checkIn(selectedId) : await attendanceApi.checkOut(selectedId)
      if (approver) setRows(asArray(await attendanceApi.byDate(date)))
      else setRows((current) => [row, ...current.filter((entry) => entry.id !== row.id)])
      notify(action === 'check-in' ? 'Check-in recorded' : 'Check-out recorded')
    } catch (error) {
      notify(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="leave-page attendance-page">
      <div className="leave-page-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> TIME & PRESENCE
          </div>
          <h1>{approver ? 'Attendance' : 'My attendance'}</h1>
          <p>
            {approver
              ? 'Review daily attendance and record a team member’s check-in or check-out.'
              : 'Record your workday and review your attendance history.'}
          </p>
        </div>
        <span className="leave-total">
          <Clock3 size={16} /> {rows.length} records
        </span>
      </div>

      {!approver && !ownId && (
        <div className="unlinked-notice">
          Your login is not linked to an employee profile yet, so attendance cannot be recorded.
        </div>
      )}

      <section className="detail-panel attendance-action-panel">
        <div className="detail-panel-heading">
          <div>
            <h2>{approver ? 'Daily attendance' : 'Today'}</h2>
            <p>
              {approver
                ? 'Select a date and employee to review or record attendance.'
                : `Attendance for ${new Date().toLocaleDateString()}`}
            </p>
          </div>
          <Clock3 size={19} className="leave-heading-icon" />
        </div>

        <div className="attendance-controls">
          {approver ? (
            <>
              <label className="field-label">
                Employee
                <select value={selectedId || ''} onChange={(event) => setEmployeeId(event.target.value)}>
                  <option value="">Choose an employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                Date
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
              <button
                className="primary-button"
                disabled={busy || !selectedId || date !== today || Boolean(selectedTodayRecord)}
                onClick={() => mark('check-in')}
              >
                Check in
              </button>
              <button
                className="secondary-button"
                disabled={
                  busy ||
                  !selectedId ||
                  date !== today ||
                  !selectedTodayRecord ||
                  Boolean(selectedTodayRecord.checkOutTime)
                }
                onClick={() => mark('check-out')}
              >
                Check out
              </button>
            </>
          ) : (
            <>
              <div className="attendance-status">
                <span className={`leave-status status-${todayRecord?.status?.toLowerCase() || 'pending'}`}>
                  {todayRecord?.status || 'NOT CHECKED IN'}
                </span>
                <span>{todayRecord?.checkInTime ? `In ${todayRecord.checkInTime}` : 'No check-in recorded'}</span>
                <span>{todayRecord?.checkOutTime ? `Out ${todayRecord.checkOutTime}` : ''}</span>
              </div>
              <button
                className="primary-button"
                disabled={busy || !ownId || Boolean(todayRecord)}
                onClick={() => mark('check-in')}
              >
                {busy ? 'Saving…' : 'Check in'}
              </button>
              <button
                className="secondary-button"
                disabled={busy || !ownId || !todayRecord || Boolean(todayRecord.checkOutTime)}
                onClick={() => mark('check-out')}
              >
                {busy ? 'Saving…' : 'Check out'}
              </button>
            </>
          )}
        </div>
      </section>

      <AttendanceHistory rows={rows} approver={approver} date={date} />
    </div>
  )
}
