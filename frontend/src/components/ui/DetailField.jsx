export default function DetailField({ label, value, wide }) {
  return (
    <div className={`detail-field ${wide ? 'wide-field' : ''}`}>
      <span>{label}</span>
      <b>{value || 'Not provided'}</b>
    </div>
  )
}
