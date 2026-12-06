import { X } from 'lucide-react'

/** Backdrop + form shell shared by all modals. Clicking the backdrop closes it. */
export default function Modal({
  icon: Icon,
  title,
  intro,
  error,
  className = '',
  onClose,
  onSubmit,
  children,
  actions,
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form className={`employee-modal ${className}`.trim()} onSubmit={onSubmit}>
        <div className="modal-top">
          <div className="modal-icon">
            <Icon size={19} />
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <h2>{title}</h2>
        <p className="modal-intro">{intro}</p>
        {error && <div className="form-error">{error}</div>}
        {children}
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          {actions}
        </div>
      </form>
    </div>
  )
}
