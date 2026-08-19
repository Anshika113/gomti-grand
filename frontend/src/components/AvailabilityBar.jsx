import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { api } from '../lib/api'
import { useStay } from '../lib/stay'
import { inr, iso, pretty, waLink } from '../lib/format'

/**
 * The most important element on the site.
 *
 * Desktop — a fixed rail pinned directly under the header, so it is on screen
 * before any scrolling and stays there afterwards.
 * Mobile — the same fields live in a bottom sheet opened from the bottom action
 * bar. Two stacked sticky bars on a 375px screen would eat a third of the
 * viewport, so the booking bar and the action bar are deliberately one bar with
 * three actions: WhatsApp, call, check rates.
 */
export default function AvailabilityBar() {
  const { stay, update, checkRates, checking, quote, hotel } = useStay()
  const [sheet, setSheet] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const today = iso(new Date())

  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [sheet])

  // The booking page has its own inline picker; a second one would compete.
  const hideBar = pathname.startsWith('/admin')

  async function submit(e) {
    e?.preventDefault?.()
    setSheet(false)
    await checkRates()
    if (pathname !== '/rooms') nav('/rooms?from=bar')
    requestAnimationFrame(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  if (hideBar) return null

  const fields = (
    <>
      <div className="availbar__f">
        <label htmlFor="ci">Check in</label>
        <input
          id="ci"
          type="date"
          min={today}
          value={stay.check_in}
          onChange={(e) => update({ check_in: e.target.value })}
        />
      </div>
      <div className="availbar__f">
        <label htmlFor="co">Check out</label>
        <input
          id="co"
          type="date"
          min={iso(new Date(new Date(stay.check_in).getTime() + 86400000))}
          value={stay.check_out}
          onChange={(e) => update({ check_out: e.target.value })}
        />
      </div>
      <div className="availbar__f">
        <label htmlFor="g">Guests</label>
        <select id="g" value={stay.guests} onChange={(e) => update({ guests: Number(e.target.value) })}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} guest{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className="availbar__f">
        <label htmlFor="r">Rooms</label>
        <select id="r" value={stay.rooms} onChange={(e) => update({ rooms: Number(e.target.value) })}>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} room{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </div>
    </>
  )

  return (
    <>
      {/* ---------- desktop rail ---------- */}
      <form className="availbar" onSubmit={submit} aria-label="Check availability">
        <div className="availbar__in">
          {fields}
          <div className="availbar__act">
            <p className="availbar__note">
              Direct rate only. <b>No prepayment</b>, free cancellation till 6 PM.
            </p>
            <button className="btn btn--amber" type="submit" disabled={checking}>
              {checking ? 'Checking…' : 'Check rates'}
              {!checking && <Icon name="arrow" size={16} />}
            </button>
          </div>
        </div>
      </form>

      {/* ---------- mobile action bar: 3 actions, no more ---------- */}
      <div className="mbar" role="group" aria-label="Quick actions">
        <a
          className="mbar__icon"
          href={waLink(hotel?.whatsapp || '919151001200', "Hi, I'd like to check availability at The Gomti Grand.")}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp us"
          onClick={() => api.track('whatsapp', pathname, 'mobile-bar')}
          style={{ color: '#128c3f', borderColor: 'rgba(18,140,63,.35)' }}
        >
          <Icon name="whatsapp" size={22} />
        </a>
        <a
          className="mbar__icon"
          href={`tel:${hotel?.phone_dial || '+915224001200'}`}
          aria-label="Call the hotel"
          onClick={() => api.track('call', pathname, 'mobile-bar')}
        >
          <Icon name="phone" size={19} />
        </a>
        <button className="btn btn--amber" onClick={() => setSheet(true)}>
          <span>
            Check rates
            {quote && (
              <span className="mbar__rate">
                from {inr(quote.direct_rate)} · save {inr(quote.saving_per_night)}
              </span>
            )}
          </span>
        </button>
      </div>

      {/* ---------- mobile sheet ---------- */}
      {sheet && (
        <>
          <div className="sheet-back" onClick={() => setSheet(false)} />
          <form className="sheet" onSubmit={submit} aria-label="Check availability">
            <div className="sheet__grab" />
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.2rem' }}>Your stay</h3>
              <button type="button" onClick={() => setSheet(false)} aria-label="Close">
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="mci">Check in</label>
                <input
                  id="mci"
                  type="date"
                  min={today}
                  value={stay.check_in}
                  onChange={(e) => update({ check_in: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="mco">Check out</label>
                <input
                  id="mco"
                  type="date"
                  min={iso(new Date(new Date(stay.check_in).getTime() + 86400000))}
                  value={stay.check_out}
                  onChange={(e) => update({ check_out: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="mg">Guests</label>
                <select id="mg" value={stay.guests} onChange={(e) => update({ guests: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} guest{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="mr">Rooms</label>
                <select id="mr" value={stay.rooms} onChange={(e) => update({ rooms: Number(e.target.value) })}>
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} room{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {quote && (
              <p className="muted" style={{ fontSize: '.82rem', marginTop: 14 }}>
                {pretty(stay.check_in)} – {pretty(stay.check_out)} · direct {inr(quote.direct_rate)} vs{' '}
                {quote.compare_channel} {inr(quote.compare_rate)}
              </p>
            )}

            <button className="btn btn--amber btn--lg btn--block" type="submit" style={{ marginTop: 16 }}>
              {checking ? 'Checking…' : 'Check rates'}
            </button>
          </form>
        </>
      )}
    </>
  )
}
