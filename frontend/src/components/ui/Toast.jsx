import { Check } from 'lucide-react'

export default function Toast({ message }) {
  if (!message) return null
  return (
    <div className="toast">
      <span>
        <Check size={15} />
      </span>
      {message}
    </div>
  )
}
