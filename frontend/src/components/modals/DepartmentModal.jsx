import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import Modal from './Modal'

export default function DepartmentModal({ onClose, onSave }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Enter a department name.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSave(name)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      icon={Building2}
      title="Add a department"
      intro="Create a team to group employees together."
      error={error}
      className="department-modal"
      onClose={onClose}
      onSubmit={handleSubmit}
      actions={
        <button disabled={busy} className="primary-button">
          {busy ? (
            'Creating…'
          ) : (
            <>
              <Plus size={16} /> Create department
            </>
          )}
        </button>
      }
    >
      <label className="field-label">
        Department name
        <input
          autoFocus
          maxLength="100"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Engineering"
        />
      </label>
    </Modal>
  )
}
