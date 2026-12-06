import { Command } from 'lucide-react'

/** The PeopleOS mark and wordmark. Wrap it in `.brand` or `.login-brand`. */
export default function BrandLogo() {
  return (
    <>
      <div className="brand-mark">
        <Command size={19} strokeWidth={2.6} />
      </div>
      <span>
        people<span className="brand-light">OS</span>
      </span>
    </>
  )
}
