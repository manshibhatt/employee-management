export const AVATAR_PALETTE = ['lavender', 'mint', 'peach', 'blue', 'rose', 'yellow']

export const initials = (first = '', last = '') => `${first[0] || ''}${last[0] || ''}`.toUpperCase()

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const currency = (value) => (value == null ? '—' : currencyFormatter.format(value))

/** Today's date as YYYY-MM-DD in the browser's local time zone. */
export const localDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const asArray = (value) => (Array.isArray(value) ? value : [])
