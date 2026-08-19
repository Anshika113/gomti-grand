/** Indian formatting helpers. Rates always render in the lakh/crore grouping. */

const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const inr = (n) => inrFmt.format(Math.round(Number(n) || 0))
export const num = (n) => new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0))

export const iso = (d) => {
  const dt = d instanceof Date ? d : new Date(d)
  // Local date, not UTC — a date picker must never shift a day backwards.
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

export const addDays = (d, n) => {
  const dt = new Date(d)
  dt.setDate(dt.getDate() + n)
  return dt
}

export const pretty = (d, opts = { day: 'numeric', month: 'short' }) =>
  new Date(d).toLocaleDateString('en-IN', opts)

export const prettyLong = (d) =>
  new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const nightsBetween = (a, b) =>
  Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000))

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/** "2 weeks ago" style, used on review dates — recency is the trust signal. */
export const ago = (dateStr) => {
  const days = Math.round((Date.now() - new Date(dateStr)) / 86400000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 31) return `${Math.round(days / 7)} week${days >= 14 ? 's' : ''} ago`
  return `${Math.round(days / 30)} month${days >= 60 ? 's' : ''} ago`
}

export const waLink = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
