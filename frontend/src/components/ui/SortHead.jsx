import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

export default function SortHead({ label, sortKey, sort, setSort }) {
  const selected = sort.key === sortKey
  const nextDirection = selected && sort.direction === 'asc' ? 'desc' : 'asc'
  let icon = <ArrowUpDown size={12} />
  if (selected) icon = sort.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />

  return (
    <th>
      <button
        className={`sort-button ${selected ? 'sorted' : ''}`}
        onClick={() => setSort({ key: sortKey, direction: nextDirection })}
      >
        {label}
        {icon}
      </button>
    </th>
  )
}
