import { useEffect, useState } from 'react'
import Icon from '../components/Icon'
import Seo from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { inr, num, pretty } from '../lib/format'

/**
 * Owner dashboard — the answer to the two questions every hotel owner asks
 * before signing: "can I change my own rates?" and "what did this site actually
 * bring me?" Rates edited here go live on the public site immediately.
 *
 * Demo build: no auth. A production build sits behind a login and a role check.
 */
export default function Admin() {
  const { data: summary, reload } = useApi(() => api.adminSummary(), [])
  const { data: roomData, reload: reloadRooms } = useApi(() => api.rooms(), [])
  const [drafts, setDrafts] = useState({})
  const [saved, setSaved] = useState(null)

  useEffect(() => {
    if (roomData?.rooms) {
      setDrafts(Object.fromEntries(roomData.rooms.map((r) => [r.id, { rate: r.rate, inventory: r.inventory }])))
    }
  }, [roomData])

  async function save(id) {
    const d = drafts[id]
    await api.updateRoom(id, { rate: Number(d.rate), inventory: Number(d.inventory) })
    setSaved(id)
    setTimeout(() => setSaved(null), 2200)
    reloadRooms()
    reload()
  }

  const series = summary?.timeseries ?? []
  const peak = Math.max(1, ...series.map((d) => d.count))

  return (
    <>
      <Seo title="Owner dashboard — The Gomti Grand" description="Demo admin panel." path="/admin" />

      <section className="section section--bone">
        <div className="wrap">
          <div className="section-head" style={{ marginBottom: 22 }}>
            <div>
              <span className="eyebrow">Owner dashboard</span>
              <h1 className="h-lead" style={{ marginTop: 10 }}>Last 30 days</h1>
              <p className="muted" style={{ fontSize: '.88rem', marginTop: 8 }}>
                Rates you change here go live on the public site straight away. No call, no ticket, no waiting.
              </p>
            </div>
            <button className="btn btn--ghost btn--sm" onClick={reload}>
              <Icon name="refresh" size={15} /> Refresh
            </button>
          </div>

          {/* ------------------------------------------------- ROI cards */}
          <div className="adm-grid">
            {[
              { k: 'WhatsApp enquiries', v: summary?.whatsapp_enquiries, d: 'Taps on the float + bottom bar', icon: 'whatsapp' },
              { k: 'Phone calls', v: summary?.calls, d: 'Click-to-call taps', icon: 'phone' },
              { k: 'Rate checks', v: summary?.rate_checks, d: 'Availability searches', icon: 'chart' },
              { k: 'Direction taps', v: summary?.direction_taps, d: 'Google Maps opens', icon: 'pin' },
              { k: 'Direct bookings', v: summary?.bookings, d: 'Completed on site', icon: 'check' },
              { k: 'Event enquiries', v: summary?.enquiries, d: 'Banquet form submissions', icon: 'building' },
            ].map((c) => (
              <div className="adm-card" key={c.k}>
                <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                  <span className="k">{c.k}</span>
                  <Icon name={c.icon} size={16} style={{ color: 'var(--teal)' }} />
                </div>
                <p className="v">{c.v ?? '—'}</p>
                <p className="d" style={{ color: 'var(--slate)', fontWeight: 400 }}>{c.d}</p>
              </div>
            ))}
          </div>

          {/* -------------------------------------------- revenue + spark */}
          <div className="split" style={{ marginTop: 20, alignItems: 'stretch' }}>
            <div className="adm-card">
              <span className="k">Activity, per day</span>
              <div className="spark" role="img" aria-label="Daily site activity for the last 30 days">
                {series.map((d) => (
                  <i key={d.date} style={{ height: `${(d.count / peak) * 100}%` }} title={`${pretty(d.date)}: ${d.count}`} />
                ))}
              </div>
              <p className="muted" style={{ fontSize: '.76rem', marginTop: 8 }}>
                {series.length ? `${pretty(series[0].date)} → ${pretty(series[series.length - 1].date)}` : ''}
              </p>
            </div>

            <div className="adm-card" style={{ background: 'var(--navy)', color: 'var(--bone)', border: 0 }}>
              <span className="k" style={{ color: 'var(--amber)' }}>Commission not paid to OTAs</span>
              <p className="v">{inr(summary?.commission_saved ?? 0)}</p>
              <p style={{ fontSize: '.86rem', color: 'rgba(244,244,241,.72)' }}>
                On {inr(summary?.direct_revenue ?? 0)} of direct revenue this period, at the 22% blended rate an
                OTA would have taken. This is the number that pays for the site.
              </p>
              <p style={{ marginTop: 12, fontSize: '.86rem' }}>
                Search-to-booking conversion: <b>{summary?.conversion_pct ?? 0}%</b>
              </p>
            </div>
          </div>

          {/* ------------------------------------------------- rate editor */}
          <div className="panel" style={{ marginTop: 20 }}>
            <h2>Rates &amp; inventory</h2>
            <p className="muted" style={{ fontSize: '.88rem', marginBottom: 14 }}>
              Change a number, press Save. The public site and the rate strip update on the next page load.
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Direct rate</th>
                    <th>Rooms</th>
                    <th>Cheapest OTA today</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {(roomData?.rooms ?? []).map((r) => (
                    <tr key={r.id}>
                      <td>
                        <b>{r.name}</b>
                        <br />
                        <span className="muted" style={{ fontSize: '.78rem' }}>{r.size_sqft} sq ft · {r.occupancy} guests</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          value={drafts[r.id]?.rate ?? r.rate}
                          onChange={(e) => setDrafts({ ...drafts, [r.id]: { ...drafts[r.id], rate: e.target.value } })}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          style={{ width: 74 }}
                          value={drafts[r.id]?.inventory ?? r.inventory}
                          onChange={(e) => setDrafts({ ...drafts, [r.id]: { ...drafts[r.id], inventory: e.target.value } })}
                        />
                      </td>
                      <td>
                        {inr(r.quote.compare_rate)}
                        <span className="muted" style={{ fontSize: '.76rem' }}> on {r.quote.compare_channel}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {saved === r.id ? (
                          <span className="saved-flash">Saved · live now</span>
                        ) : (
                          <button className="btn btn--sm" onClick={() => save(r.id)}>Save</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* --------------------------------------------------- pipelines */}
          <div className="split" style={{ marginTop: 20, alignItems: 'start' }}>
            <div className="panel">
              <h2>Recent bookings</h2>
              {summary?.recent_bookings?.length ? (
                <table className="adm-table" style={{ marginTop: 10 }}>
                  <thead>
                    <tr><th>Code</th><th>Guest</th><th>Stay</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {summary.recent_bookings.map((b) => (
                      <tr key={b.code}>
                        <td><b>{b.code}</b></td>
                        <td>{b.guest.first_name} {b.guest.last_name}<br />
                          <span className="muted" style={{ fontSize: '.76rem' }}>{b.guest.phone}</span></td>
                        <td>{pretty(b.check_in)} – {pretty(b.check_out)}<br />
                          <span className="muted" style={{ fontSize: '.76rem' }}>{b.room_name}</span></td>
                        <td>{inr(b.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="muted" style={{ fontSize: '.88rem', marginTop: 10 }}>
                  None yet in this demo session. Make one on the booking page and it appears here instantly.
                </p>
              )}
            </div>

            <div className="panel">
              <h2>Event enquiries</h2>
              {summary?.recent_enquiries?.length ? (
                <table className="adm-table" style={{ marginTop: 10 }}>
                  <thead>
                    <tr><th>Ref</th><th>From</th><th>Event</th><th>Pax</th></tr>
                  </thead>
                  <tbody>
                    {summary.recent_enquiries.map((e) => (
                      <tr key={e.id}>
                        <td><b>{e.id}</b></td>
                        <td>{e.name}<br />
                          <span className="muted" style={{ fontSize: '.76rem' }}>{e.phone}</span></td>
                        <td>{e.event_type}<br />
                          <span className="muted" style={{ fontSize: '.76rem' }}>{e.event_date || 'date TBC'}</span></td>
                        <td>{num(e.pax)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="muted" style={{ fontSize: '.88rem', marginTop: 10 }}>
                  None yet in this demo session. Submit the form on the Meetings page to see it land here.
                </p>
              )}
            </div>
          </div>

          <p className="note-strip" style={{ marginTop: 20 }}>
            <Icon name="shield" size={16} />
            Demo build: this dashboard is open and the data resets when the API restarts. The production build
            sits behind a login, logs every rate change, and emails a weekly summary to the owner.
          </p>
        </div>
      </section>
    </>
  )
}
