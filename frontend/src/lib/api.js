/**
 * Thin API client. In dev, Vite proxies /api to the FastAPI server on :8000,
 * so the browser only ever talks to one origin — no CORS, no mixed content.
 */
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
        // FastAPI validation errors -> one readable line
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

export const api = {
  hotel: () => request('/hotel'),
  rooms: (q = {}) => request(`/rooms${qs(q)}`),
  room: (id, q = {}) => request(`/rooms/${id}${qs(q)}`),
  availability: (body) => request('/availability', { method: 'POST', body }),
  compare: (q = {}) => request(`/rates/compare${qs(q)}`),
  packages: () => request('/packages'),
  dining: () => request('/dining'),
  meetings: () => request('/meetings'),
  reviews: () => request('/reviews'),
  faqs: () => request('/faqs'),
  book: (body) => request('/bookings', { method: 'POST', body }),
  enquiry: (body) => request('/enquiries', { method: 'POST', body }),
  adminSummary: () => request('/admin/summary'),
  updateRoom: (id, body) => request(`/admin/rooms/${id}`, { method: 'PATCH', body }),
  /** Fire-and-forget lead tracking — never blocks or breaks the UI. */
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
