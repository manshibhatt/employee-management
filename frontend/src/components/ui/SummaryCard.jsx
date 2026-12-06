export default function SummaryCard({ icon, label, value, foot, tone }) {
  return (
    <div className="summary-card">
      <div className="summary-top">
        <span className={`summary-icon ${tone}`}>{icon}</span>
      </div>
      <div className="summary-value">{value}</div>
      <div className="summary-label">{label}</div>
      <div className="summary-foot">
        <span className="foot-dot" />
        {foot}
      </div>
    </div>
  )
}
