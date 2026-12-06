import { Plus } from 'lucide-react'

/** Heading for list pages: eyebrow, title with count, subtitle and an optional primary action. */
export default function PageHeading({ title, count, subtitle, actionLabel, onAction }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="eyebrow-dot" /> YOUR TEAM
        </div>
        <h1>
          {title} <span className="heading-count">{count}</span>
        </h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {actionLabel && (
        <button className="primary-button" onClick={onAction}>
          <Plus size={17} strokeWidth={2.5} /> {actionLabel}
        </button>
      )}
    </div>
  )
}
