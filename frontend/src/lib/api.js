import { fallback } from './fallback'

const BASE = import.meta.env.VITE_API_BASE ?? ''

async function request(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const data = await res.json()
      if (Array.isArray(data.detail)) {
        detail = data.detail.map((d) => `${d.loc?.slice(-1)[0]}: ${d.msg}`).join(' · ')
      } else if (typeof data.detail === 'string') {
        detail = data.detail
      }
    } catch {
      /* keep the generic message */
    }
    const err = new Error(detail)
    err.status = res.status
    throw err
  }
  return res.json()
}

function withFallback(apiFn, fallbackFn) {
  return (...args) => apiFn(...args).catch(() => fallbackFn(...args))
}

export const api = {
  hotel: withFallback(
    () => request('/hotel'),
    () => fallback.hotel()
  ),
  rooms: withFallback(
    (q = {}) => request(`/rooms${qs(q)}`),
    () => fallback.rooms()
  ),
  room: withFallback(
    (id, q = {}) => request(`/rooms/${id}${qs(q)}`),
    (id) => fallback.room(id)
  ),
  availability: (body) => request('/availability', { method: 'POST', body }),
  compare: withFallback(
    (q = {}) => request(`/rates/compare${qs(q)}`),
    () => fallback.compare()
  ),
  packages: withFallback(
    () => request('/packages'),
    () => fallback.packages()
  ),
  dining: withFallback(
    () => request('/dining'),
    () => fallback.dining()
  ),
  meetings: withFallback(
    () => request('/meetings'),
    () => fallback.meetings()
  ),
  reviews: withFallback(
    () => request('/reviews'),
    () => fallback.reviews()
  ),
  faqs: withFallback(
    () => request('/faqs'),
    () => fallback.faqs()
  ),
  book: (body) => request('/bookings', { method: 'POST', body }),
  enquiry: (body) => request('/enquiries', { method: 'POST', body }),
  adminSummary: () => request('/admin/summary'),
  updateRoom: (id, body) => request(`/admin/rooms/${id}`, { method: 'PATCH', body }),
  track: (kind, page, label) => {
    try {
      const payload = JSON.stringify({ kind, page, label })
      if (navigator.sendBeacon) {
        navigator.sendBeacon(`${BASE}/api/track`, new Blob([payload], { type: 'application/json' }))
      } else {
        fetch(`${BASE}/api/track`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {
      /* tracking must never throw */
    }
  },
}

function qs(obj) {
  const p = new URLSearchParams()
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}
