import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Img from '../components/Img'
import Reveal from '../components/Reveal'
import Seo, { breadcrumb, hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { inr, num, waLink } from '../lib/format'

const HEAD_IMG =
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1800&q=68'

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  company: '',
  event_type: 'Conference',
  venue_id: '',
  pax: 100,
  event_date: '',
  message: '',
}

export default function Meetings() {
  const { hotel } = useStay()
  const { data } = useApi(() => api.meetings(), [])
  const [form, setForm] = useState(EMPTY)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(null)
  const [error, setError] = useState(null)

  const venues = data?.venues ?? []
  const av = data?.av ?? []
  const eventPkgs = data?.packages ?? []

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setSending(true)
    setError(null)
    try {
      const payload = {
        ...form,
        pax: Number(form.pax),
        venue_id: form.venue_id || null,
        event_date: form.event_date || null,
        company: form.company || null,
        message: form.message || null,
      }
      const res = await api.enquiry(payload)
      setSent(res)
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          hotelSchema(hotel),
          breadcrumb([{ name: 'Home', path: '/' }, { name: 'Meetings', path: '/meetings' }]),
          {
            '@type': 'EventVenue',
            name: 'The Gomti Grand — Awadh Ballroom',
            maximumAttendeeCapacity: 400,
            telephone: hotel.phone,
            address: {
              '@type': 'PostalAddress',
              streetAddress: hotel.address.street,
              addressLocality: hotel.address.locality,
              addressRegion: hotel.address.region,
              postalCode: hotel.address.postal_code,
              addressCountry: hotel.address.country,
            },
          },
        ],
      }
    : null

  return (
    <>
      <Seo
        title="Meetings & Events — Capacity Chart | The Gomti Grand, Lucknow"
        description="Four venues from a 14-seat boardroom to a 4,200 sq ft pillarless ballroom for 400. Theatre, classroom, U-shape and round capacities, in-house AV, day rates and an enquiry form."
        path="/meetings"
        schema={schema}
      />

      <header className="phead">
        <div className="phead__bg" style={{ backgroundImage: `url(${HEAD_IMG})` }} />
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Meetings</span>
          </nav>
          <h1>Meetings &amp; events</h1>
          <p>
            Four venues, 640 to 4,200 sq ft. Capacities below are the numbers our banquet team actually sets, not
            fire-code maximums — so what you plan for is what fits.
          </p>
        </div>
      </header>

      {/* --------------------------------------------------- capacity table */}
      <section className="section section--bone">
        <div className="wrap">
          <div className="section-head" style={{ marginBottom: 22 }}>
            <div>
              <span className="eyebrow">Capacity chart</span>
              <h2 className="h-lead" style={{ marginTop: 10 }}>Every seating style, every room</h2>
            </div>
            <p className="muted" style={{ fontSize: '.84rem' }}>Scroll sideways on a phone →</p>
          </div>

          <div className="cap-wrap">
            <table className="cap">
              <thead>
                <tr>
                  <th>Venue</th>
                  <th>Area</th>
                  <th>Theatre</th>
                  <th>Classroom</th>
                  <th>U-shape</th>
                  <th>Rounds</th>
                  <th>Reception</th>
                  <th>Day rate</th>
                </tr>
              </thead>
              <tbody>
                {venues.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <b>{v.name}</b>
                      <span className="sub">{v.ceiling_ft ? `${v.ceiling_ft} ft ceiling` : 'Open air'}{v.pillarless ? ' · pillarless' : ''}</span>
                    </td>
                    <td>{num(v.area_sqft)} sq ft</td>
                    <td>{v.capacity.theatre || <span className="dash">—</span>}</td>
                    <td>{v.capacity.classroom || <span className="dash">—</span>}</td>
                    <td>{v.capacity.u_shape || <span className="dash">—</span>}</td>
                    <td>{v.capacity.round || <span className="dash">—</span>}</td>
                    <td>{v.capacity.reception || <span className="dash">—</span>}</td>
                    <td><b>{inr(v.day_rate)}</b></td>
                  </tr>
                ))}
                {!venues.length && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 28 }}>Loading capacities…</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="note-strip" style={{ marginTop: 16 }}>
            <Icon name="clock" size={16} />
            Day rate covers 8 hours plus setup the previous evening. Per-person conference packages start at{' '}
            {eventPkgs[0] ? inr(eventPkgs[0].per_person) : '₹1,450'} — hall, AV and food included.
          </p>
        </div>
      </section>

      {/* --------------------------------------------------------- venues */}
      <section className="section section--white">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">The rooms</span>
              <h2 className="h-lead">Pick the space, we will do the rest</h2>
            </div>
          </div>

          <div className="venues">
            {venues.map((v, i) => (
              <Reveal key={v.id} delay={i * 60}>
                <article className="venue">
                  <Img src={v.image} alt={v.image_alt} />
                  <span className="chip chip--dark venue__rate">{inr(v.day_rate)} / day</span>
                  <h3>{v.name}</h3>
                  <div className="venue__meta">
                    <span>{num(v.area_sqft)} sq ft</span>
                    <span>{v.capacity.theatre || v.capacity.round} max</span>
                    {v.ceiling_ft && <span>{v.ceiling_ft} ft ceiling</span>}
                  </div>
                  <p className="venue__note">{v.note}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ AV + form */}
      <section className="section section--bone">
        <div className="wrap book-grid">
          <div>
            <span className="eyebrow">Audio visual</span>
            <h2 className="h-lead" style={{ margin: '12px 0 8px' }}>In-house kit, in-house crew</h2>
            <p className="lede" style={{ marginBottom: 20 }}>
              Everything marked included comes with the hall. Our AV team sets up the evening before and stays in
              the room through the event — no third-party vendor arriving at 8 AM on the day.
            </p>

            <ul className="av-list">
              {av.map((a) => (
                <li key={a.item}>
                  {a.included ? (
                    <Icon name="check" size={17} className="av-yes" />
                  ) : (
                    <Icon name="bolt" size={15} style={{ color: 'var(--amber-700)', flex: 'none' }} />
                  )}
                  {a.item}
                  <b>{a.included ? 'Included' : `+ ${inr(a.add_on)}`}</b>
                </li>
              ))}
            </ul>

            <h3 style={{ margin: '30px 0 14px' }}>Per-person packages</h3>
            <div className="grid" style={{ gap: 10 }}>
              {eventPkgs.map((p) => (
                <div className="panel" key={p.name} style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <b>{p.name}</b>
                    <p className="muted" style={{ fontSize: '.84rem' }}>{p.includes}</p>
                  </div>
                  <b style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '-.03em' }}>
                    {inr(p.per_person)}
                    <span style={{ fontSize: '.7rem', fontWeight: 400, color: 'var(--slate)' }}> /pax</span>
                  </b>
                </div>
              ))}
            </div>
          </div>

          {/* -------------------------------------------- enquiry form */}
          <div className="summary">
            <div className="panel">
              {sent ? (
                <div className="stack">
                  <div className="bento__ico" style={{ background: 'var(--teal-050)' }}>
                    <Icon name="check" size={22} />
                  </div>
                  <h2>Enquiry received</h2>
                  <p className="muted">{sent.message}</p>
                  <p className="muted" style={{ fontSize: '.84rem' }}>
                    Reference <b>{sent.enquiry.id}</b> · callback window {sent.callback_window}
                  </p>
                  <a
                    className="btn btn--block"
                    href={waLink(
                      hotel?.whatsapp || '919151001200',
                      `Hi, I just sent enquiry ${sent.enquiry.id} for an event at The Gomti Grand.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => api.track('whatsapp', '/meetings', 'post-enquiry')}
                  >
                    <Icon name="whatsapp" size={17} /> Continue on WhatsApp
                  </a>
                  <button className="btn btn--ghost btn--block" onClick={() => setSent(null)}>
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <h2>Get a quote</h2>
                  <p className="muted" style={{ fontSize: '.88rem', marginBottom: 18 }}>
                    Six fields. The events desk replies within four working hours.
                  </p>

                  <div className="form-grid">
                    <div className="field col-2">
                      <label htmlFor="n">Your name</label>
                      <input id="n" required value={form.name} onChange={set('name')} autoComplete="name" />
                    </div>
                    <div className="field">
                      <label htmlFor="e">Email</label>
                      <input id="e" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
                    </div>
                    <div className="field">
                      <label htmlFor="p">Mobile</label>
                      <input
                        id="p"
                        type="tel"
                        required
                        placeholder="98XXXXXXXX"
                        value={form.phone}
                        onChange={set('phone')}
                        autoComplete="tel"
                      />
                    </div>
                    <div className="field col-2">
                      <label htmlFor="c">Company (optional)</label>
                      <input id="c" value={form.company} onChange={set('company')} autoComplete="organization" />
                    </div>
                    <div className="field">
                      <label htmlFor="t">Event type</label>
                      <select id="t" value={form.event_type} onChange={set('event_type')}>
                        {['Conference', 'Dealer meet', 'Training', 'Board meeting', 'Wedding function', 'Product launch', 'Offsite'].map(
                          (t) => (
                            <option key={t}>{t}</option>
                          )
                        )}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="v">Venue</label>
                      <select id="v" value={form.venue_id} onChange={set('venue_id')}>
                        <option value="">Not sure yet</option>
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="px">Guests</label>
                      <input id="px" type="number" min="1" max="1000" value={form.pax} onChange={set('pax')} />
                    </div>
                    <div className="field">
                      <label htmlFor="d">Event date</label>
                      <input id="d" type="date" value={form.event_date} onChange={set('event_date')} />
                    </div>
                    <div className="field col-2">
                      <label htmlFor="m">Anything else</label>
                      <textarea id="m" value={form.message} onChange={set('message')} placeholder="Timings, F&B preference, AV needs…" />
                    </div>
                  </div>

                  {error && <p className="err" style={{ color: 'var(--alert)', marginTop: 12, fontWeight: 600 }}>{error}</p>}

                  <button className="btn btn--amber btn--lg btn--block" style={{ marginTop: 18 }} disabled={sending}>
                    {sending ? 'Sending…' : 'Send enquiry'}
                  </button>

                  <ul className="trust">
                    <li><Icon name="shield" size={15} /> We never share your number with third parties</li>
                    <li><Icon name="clock" size={15} /> Reply within 4 working hours, 07:00–23:00</li>
                  </ul>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
