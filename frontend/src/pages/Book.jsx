import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import Img from '../components/Img'
import Seo, { breadcrumb, hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { inr, iso, prettyLong, waLink } from '../lib/format'

/**
 * Three steps, guest checkout, no account. Every step keeps the running total
 * and the OTA saving in view, because the reason someone is on this page
 * instead of a travel app is the number in that sidebar.
 */
const STEPS = ['Stay', 'Guest', 'Confirm']

const EMPTY_GUEST = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  company: '',
  gst: '',
  requests: '',
}

export default function Book() {
  const { hotel, stay, update, nights } = useStay()
  const [params] = useSearchParams()
  const [step, setStep] = useState(0)
  const [roomId, setRoomId] = useState(params.get('room') || '')
  const [guest, setGuest] = useState(EMPTY_GUEST)
  const [payment, setPayment] = useState('pay_at_hotel')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [done, setDone] = useState(null)

  const packageId = params.get('package') || null

  const { data } = useApi(
    () => api.rooms({ check_in: stay.check_in, check_out: stay.check_out, guests: stay.guests }),
    [stay.check_in, stay.check_out, stay.guests]
  )
  const rooms = data?.rooms ?? []

  // Default to the cheapest room that fits, unless the guest arrived with one.
  useEffect(() => {
    if (!roomId && rooms.length) setRoomId(rooms.find((r) => r.fits)?.id ?? rooms[0].id)
  }, [rooms, roomId])

  const selected = rooms.find((r) => r.id === roomId)
  const quote = selected?.quote
  const total = quote ? quote.total * stay.rooms : 0

  const { data: pkgData } = useApi(() => api.packages(), [])
  const pkg = useMemo(
    () => pkgData?.packages?.find((p) => p.id === packageId) || null,
    [pkgData, packageId]
  )

  function validateGuest() {
    const e = {}
    if (!guest.first_name.trim()) e.first_name = 'Required'
    if (!guest.last_name.trim()) e.last_name = 'Required'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guest.email)) e.email = 'Enter a valid email'
    if (!/^(\+91)?[6-9]\d{9}$/.test(guest.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a 10-digit mobile number'
    setErrors(e)
    return !Object.keys(e).length
  }

  async function confirm() {
    setBusy(true)
    setApiError(null)
    try {
      const res = await api.book({
        room_id: roomId,
        check_in: stay.check_in,
        check_out: stay.check_out,
        guests: stay.guests,
        rooms: stay.rooms,
        package_id: packageId,
        payment_mode: payment,
        guest: {
          ...guest,
          company: guest.company || null,
          gst: guest.gst || null,
          requests: guest.requests || null,
        },
      })
      setDone(res)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setApiError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [hotelSchema(hotel), breadcrumb([{ name: 'Home', path: '/' }, { name: 'Book', path: '/book' }])],
      }
    : null

  /* ------------------------------------------------------- confirmation */
  if (done) {
    return (
      <>
        <Seo title="Booking confirmed — The Gomti Grand" description="Your direct booking is confirmed." path="/book" />
        <section className="section section--bone">
          <div className="wrap" style={{ maxWidth: 720 }}>
            <div className="keycard-scene">
              <div className="keycard">
                <div>
                  <span className="keycard__k">The Gomti Grand · Gomti Nagar</span>
                  <p className="keycard__code">{done.booking.code}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
                  <div>
                    <span className="keycard__k">Guest</span>
                    <p style={{ fontWeight: 600 }}>{done.confirmation.guest_name}</p>
                    <span className="keycard__k">
                      {done.booking.room_name} · {done.booking.nights} night{done.booking.nights > 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="keycard__chip" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="panel" style={{ textAlign: 'center' }}>
              <h2 style={{ fontSize: 'var(--t-h2)' }}>Confirmed.</h2>
              <p className="muted" style={{ marginTop: 8 }}>{done.confirmation.message}</p>

              <ul className="ledger" style={{ textAlign: 'left', margin: '22px 0' }}>
                <li><span>Check in</span><span>{prettyLong(done.booking.check_in)} from {hotel?.check_in_time}</span></li>
                <li><span>Check out</span><span>{prettyLong(done.booking.check_out)} by {hotel?.check_out_time}</span></li>
                <li><span>Room</span><span>{done.booking.room_name} × {done.booking.rooms}</span></li>
                <li><span>Guests</span><span>{done.booking.guests}</span></li>
                <li><span>Payment</span><span>{done.booking.payment_mode === 'pay_at_hotel' ? 'Pay at the hotel' : done.booking.payment_mode.toUpperCase()}</span></li>
                <li className="ledger__rule"><span>Total, taxes included</span><span>{inr(done.booking.total)}</span></li>
              </ul>

              <p className="note-strip" style={{ justifyContent: 'center' }}>
                <Icon name="tag" size={16} /> You paid {inr(done.booking.saving_total)} less than the Booking.com
                rate for these dates.
              </p>

              <div className="row" style={{ marginTop: 20, justifyContent: 'center' }}>
                <a
                  className="btn"
                  href={done.confirmation.whatsapp_link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => api.track('whatsapp', '/book', 'confirmation')}
                >
                  <Icon name="whatsapp" size={17} /> Get it on WhatsApp
                </a>
                <a className="btn btn--ghost" href={hotel?.map_directions} target="_blank" rel="noreferrer">
                  <Icon name="pin" size={16} /> Directions
                </a>
              </div>

              <p className="muted" style={{ fontSize: '.8rem', marginTop: 18 }}>
                {done.confirmation.cancellation} Need a change? WhatsApp the code and we will handle it.
              </p>
            </div>
          </div>
        </section>
      </>
    )
  }

  /* --------------------------------------------------------------- flow */
  return (
    <>
      <Seo
        title="Book Direct — The Gomti Grand, Lucknow"
        description="Three steps, guest checkout, no account. Free cancellation till 6 PM the previous day and no prepayment on direct bookings."
        path="/book"
        schema={schema}
      />

      <header className="phead" style={{ paddingBottom: 'clamp(1.4rem, 3vw, 2.4rem)' }}>
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Book</span>
          </nav>
          <h1 style={{ fontSize: 'var(--t-h2)' }}>Book direct</h1>
          <p>Three steps. No account, no prepayment, free cancellation till 6 PM the day before.</p>
        </div>
      </header>

      <section className="section section--bone">
        <div className="wrap book-grid">
          <div>
            <ol className="steps" aria-label="Booking steps">
              {STEPS.map((s, i) => (
                <li key={s} className={`step ${i === step ? 'is-on' : ''} ${i < step ? 'is-done' : ''}`}>
                  <span className="step__n">{i < step ? <Icon name="check" size={13} /> : i + 1}</span>
                  <span className="step__label">{s}</span>
                </li>
              ))}
            </ol>

            {/* ------------------------------------------- step 1: stay */}
            {step === 0 && (
              <>
                <div className="panel">
                  <h2>Your dates</h2>
                  <p className="muted" style={{ fontSize: '.88rem', marginBottom: 16 }}>
                    Change them here or in the bar above — the rates update either way.
                  </p>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="bci">Check in</label>
                      <input
                        id="bci"
                        type="date"
                        min={iso(new Date())}
                        value={stay.check_in}
                        onChange={(e) => update({ check_in: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="bco">Check out</label>
                      <input
                        id="bco"
                        type="date"
                        min={iso(new Date(new Date(stay.check_in).getTime() + 86400000))}
                        value={stay.check_out}
                        onChange={(e) => update({ check_out: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="bg">Guests</label>
                      <select id="bg" value={stay.guests} onChange={(e) => update({ guests: Number(e.target.value) })}>
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="br">Rooms</label>
                      <select id="br" value={stay.rooms} onChange={(e) => update({ rooms: Number(e.target.value) })}>
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>{n} room{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="panel">
                  <h2>Pick a room</h2>
                  <p className="muted" style={{ fontSize: '.88rem', marginBottom: 16 }}>
                    All rates include breakfast. Struck-through figures are the public Booking.com rate for the
                    same room and dates.
                  </p>
                  <div className="grid" style={{ gap: 10 }}>
                    {rooms.map((r) => (
                      <label className={`pick ${roomId === r.id ? 'is-on' : ''}`} key={r.id}>
                        <input
                          type="radio"
                          name="room"
                          className="sr-only"
                          checked={roomId === r.id}
                          onChange={() => setRoomId(r.id)}
                        />
                        <Img src={r.image} alt="" />
                        <span className="pick__b">
                          <span className="pick__t">{r.name}</span>
                          <span className="pick__s">
                            {r.size_sqft} sq ft · {r.beds} · up to {r.occupancy} guests
                          </span>
                          {!r.fits && (
                            <span className="pick__s" style={{ color: 'var(--alert)', fontWeight: 600 }}>
                              Fits {r.occupancy} — you selected {stay.guests}
                            </span>
                          )}
                        </span>
                        <span className="pick__r">
                          <b>{inr(r.quote.direct_rate)}</b>
                          <s>{inr(r.quote.ota_channels[0].rate)}</s>
                        </span>
                      </label>
                    ))}
                    {!rooms.length && [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 98 }} />)}
                  </div>

                  <button
                    className="btn btn--amber btn--lg btn--block"
                    style={{ marginTop: 20 }}
                    disabled={!roomId}
                    onClick={() => setStep(1)}
                  >
                    Continue to guest details <Icon name="arrow" size={17} />
                  </button>
                </div>
              </>
            )}

            {/* ------------------------------------------ step 2: guest */}
            {step === 1 && (
              <div className="panel">
                <h2>Who is staying?</h2>
                <p className="muted" style={{ fontSize: '.88rem', marginBottom: 18 }}>
                  Four required fields. No password, no account — the confirmation goes to your email and WhatsApp.
                </p>

                <div className="form-grid">
                  <div className={`field ${errors.first_name ? 'field--bad' : ''}`}>
                    <label htmlFor="fn">First name *</label>
                    <input id="fn" value={guest.first_name} autoComplete="given-name"
                      onChange={(e) => setGuest({ ...guest, first_name: e.target.value })} />
                    {errors.first_name && <span className="err">{errors.first_name}</span>}
                  </div>
                  <div className={`field ${errors.last_name ? 'field--bad' : ''}`}>
                    <label htmlFor="ln">Last name *</label>
                    <input id="ln" value={guest.last_name} autoComplete="family-name"
                      onChange={(e) => setGuest({ ...guest, last_name: e.target.value })} />
                    {errors.last_name && <span className="err">{errors.last_name}</span>}
                  </div>
                  <div className={`field ${errors.email ? 'field--bad' : ''}`}>
                    <label htmlFor="em">Email *</label>
                    <input id="em" type="email" value={guest.email} autoComplete="email" inputMode="email"
                      onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
                    {errors.email && <span className="err">{errors.email}</span>}
                  </div>
                  <div className={`field ${errors.phone ? 'field--bad' : ''}`}>
                    <label htmlFor="ph">Mobile *</label>
                    <input id="ph" type="tel" value={guest.phone} autoComplete="tel" inputMode="tel" placeholder="98XXXXXXXX"
                      onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
                    {errors.phone && <span className="err">{errors.phone}</span>}
                  </div>
                  <div className="field">
                    {/* id is namespaced: the availability bar already owns "co" */}
                    <label htmlFor="g-company">Company (optional)</label>
                    <input id="g-company" value={guest.company} autoComplete="organization"
                      onChange={(e) => setGuest({ ...guest, company: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="gst">GSTIN (optional)</label>
                    <input id="gst" value={guest.gst} placeholder="For a GST invoice"
                      onChange={(e) => setGuest({ ...guest, gst: e.target.value })} />
                  </div>
                  <div className="field col-2">
                    <label htmlFor="rq">Anything we should know? (optional)</label>
                    <textarea id="rq" value={guest.requests} placeholder="Late arrival, high floor, airport pickup…"
                      onChange={(e) => setGuest({ ...guest, requests: e.target.value })} />
                  </div>
                </div>

                <div className="row" style={{ marginTop: 20 }}>
                  <button className="btn btn--ghost" onClick={() => setStep(0)}>Back</button>
                  <button
                    className="btn btn--amber btn--lg"
                    style={{ flex: 1 }}
                    onClick={() => validateGuest() && setStep(2)}
                  >
                    Review booking <Icon name="arrow" size={17} />
                  </button>
                </div>
              </div>
            )}

            {/* ---------------------------------------- step 3: confirm */}
            {step === 2 && (
              <div className="panel">
                <h2>Check and confirm</h2>
                <p className="muted" style={{ fontSize: '.88rem', marginBottom: 18 }}>
                  Nothing is charged now. We hold the room; you pay at the hotel unless you choose otherwise.
                </p>

                <ul className="ledger" style={{ marginBottom: 20 }}>
                  <li><span>Guest</span><span>{guest.first_name} {guest.last_name}</span></li>
                  <li><span>Contact</span><span>{guest.phone} · {guest.email}</span></li>
                  <li><span>Check in</span><span>{prettyLong(stay.check_in)}, from {hotel?.check_in_time}</span></li>
                  <li><span>Check out</span><span>{prettyLong(stay.check_out)}, by {hotel?.check_out_time}</span></li>
                  <li><span>Room</span><span>{selected?.name} × {stay.rooms}</span></li>
                  {pkg && <li><span>Package</span><span>{pkg.name}</span></li>}
                </ul>

                <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>How would you like to pay?</h3>
                <div className="grid" style={{ gap: 9, marginBottom: 18 }}>
                  {[
                    { id: 'pay_at_hotel', t: 'Pay at the hotel', s: 'Nothing now. Card, UPI or cash at checkout.' },
                    { id: 'upi', t: 'UPI now', s: 'PhonePe, Google Pay, Paytm — 5% off the room rate.' },
                    { id: 'card', t: 'Card now', s: 'Visa, Mastercard, RuPay, Amex. Secured by 3-D Secure.' },
                  ].map((o) => (
                    <label className={`pick ${payment === o.id ? 'is-on' : ''}`} key={o.id}>
                      <input type="radio" name="pay" className="sr-only" checked={payment === o.id}
                        onChange={() => setPayment(o.id)} />
                      <span className="pick__b">
                        <span className="pick__t">{o.t}</span>
                        <span className="pick__s">{o.s}</span>
                      </span>
                      {payment === o.id && <Icon name="check" size={18} style={{ color: 'var(--teal)' }} />}
                    </label>
                  ))}
                </div>

                <ul className="trust" style={{ marginBottom: 18 }}>
                  <li><Icon name="shield" size={16} /> 256-bit SSL. We do not store card details.</li>
                  <li><Icon name="clock" size={16} /> Free cancellation till 18:00 on {prettyLong(new Date(new Date(stay.check_in).getTime() - 86400000))}</li>
                  <li><Icon name="check" size={16} /> Room type guaranteed, not "similar category"</li>
                </ul>

                {apiError && (
                  <p style={{ color: 'var(--alert)', fontWeight: 600, marginBottom: 12 }}>{apiError}</p>
                )}

                <div className="row">
                  <button className="btn btn--ghost" onClick={() => setStep(1)}>Back</button>
                  <button className="btn btn--amber btn--lg" style={{ flex: 1 }} disabled={busy} onClick={confirm}>
                    {busy ? 'Confirming…' : `Confirm booking · ${inr(total)}`}
                  </button>
                </div>

                <p className="muted" style={{ fontSize: '.76rem', marginTop: 14 }}>
                  By confirming you accept the <Link to="/privacy" style={{ textDecoration: 'underline' }}>booking
                  terms and privacy policy</Link>.
                </p>
              </div>
            )}
          </div>

          {/* ------------------------------------------------- sidebar */}
          <aside className="summary">
            <div className="summary__box">
              <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Your stay</h3>

              {selected && (
                <>
                  <div className="summary__row"><span>{selected.name}</span><span>{inr(quote.direct_rate)}/night</span></div>
                  <div className="summary__row"><span>{nights} night{nights > 1 ? 's' : ''} × {stay.rooms} room{stay.rooms > 1 ? 's' : ''}</span><span>{inr(quote.direct_rate * nights * stay.rooms)}</span></div>
                  <div className="summary__row"><span>Breakfast, {stay.guests} guest{stay.guests > 1 ? 's' : ''}</span><span>Included</span></div>
                  <div className="summary__row"><span>Taxes &amp; fees</span><span>{inr(quote.taxes * stay.rooms)}</span></div>
                  <div className="summary__rule" />
                  <div className="summary__total">
                    <span>Total</span>
                    <b>{inr(total)}</b>
                  </div>

                  <div className="summary__save">
                    <Icon name="tag" size={16} />
                    <span>
                      {inr(quote.saving_total * stay.rooms)} less than {quote.compare_channel} for the same room
                      and dates — plus breakfast they charge for.
                    </span>
                  </div>
                </>
              )}

              {!selected && <p style={{ fontSize: '.88rem', opacity: 0.7 }}>Pick a room to see the total.</p>}
            </div>

            <div className="panel" style={{ marginTop: 14 }}>
              <ul className="trust">
                <li><Icon name="check" size={15} /> No prepayment on the pay-at-hotel rate</li>
                <li><Icon name="check" size={15} /> Guest checkout, no account needed</li>
                <li><Icon name="check" size={15} /> Confirmation on email + WhatsApp</li>
              </ul>
              <div className="paylogos">
                {(hotel?.payments ?? []).map((p) => <span key={p}>{p}</span>)}
              </div>
              <a
                className="btn btn--ghost btn--block btn--sm"
                style={{ marginTop: 14 }}
                href={waLink(hotel?.whatsapp || '919151001200', 'Hi, I need help completing a booking on your site.')}
                target="_blank"
                rel="noreferrer"
                onClick={() => api.track('whatsapp', '/book', 'sidebar')}
              >
                <Icon name="whatsapp" size={16} /> Stuck? WhatsApp us
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
