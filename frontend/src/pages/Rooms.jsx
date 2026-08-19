import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import Reveal from '../components/Reveal'
import RoomCard from '../components/RoomCard'
import Seo, { breadcrumb, hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { inr, prettyLong } from '../lib/format'

const HEAD_IMG =
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1800&q=68'

export default function Rooms() {
  const { hotel, stay, results, nights, quote } = useStay()
  const nav = useNavigate()

  // The bar writes `results`; a cold landing on /rooms falls back to the list
  // endpoint so the page is never empty while the user waits.
  const { data, loading } = useApi(
    () => api.rooms({ check_in: stay.check_in, check_out: stay.check_out, guests: stay.guests }),
    [stay.check_in, stay.check_out, stay.guests]
  )

  const live = results?.results?.length
    ? results.results.map((r) => ({ ...r.room, quote: r.quote, rooms_left: r.rooms_left, all_amenities: null }))
    : null

  const list = live ?? data?.rooms ?? []

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          hotelSchema(hotel),
          breadcrumb([{ name: 'Home', path: '/' }, { name: 'Rooms', path: '/rooms' }]),
          {
            '@type': 'ItemList',
            itemListElement: list.map((r, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {
                '@type': 'HotelRoom',
                name: r.name,
                occupancy: { '@type': 'QuantitativeValue', maxValue: r.occupancy },
                floorSize: { '@type': 'QuantitativeValue', value: r.size_sqft, unitCode: 'FTK' },
                offers: {
                  '@type': 'Offer',
                  price: r.quote?.direct_rate ?? r.rate,
                  priceCurrency: 'INR',
                  availability: 'https://schema.org/InStock',
                },
              },
            })),
          },
        ],
      }
    : null

  return (
    <>
      <Seo
        title="Rooms & Rates — The Gomti Grand, Lucknow"
        description="Four room types from ₹4,200 direct, all below OTA rates. Superior Queen, Executive King, Gomti Club and the Riverfront Suite. Free breakfast, free cancellation, no prepayment."
        path="/rooms"
        schema={schema}
      />

      <header className="phead">
        <div className="phead__bg" style={{ backgroundImage: `url(${HEAD_IMG})` }} />
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Rooms</span>
          </nav>
          <h1>Rooms &amp; rates</h1>
          <p>
            118 rooms across four types. Every rate below is the direct rate, inclusive of breakfast — the figure
            beside it is what the same room and dates cost on Booking.com today.
          </p>
        </div>
      </header>

      {/* -------------------------------------------------------- results */}
      <section className="section section--bone" id="results">
        <div className="wrap">
          <div className="section-head" style={{ marginBottom: 24 }}>
            <div>
              <span className="eyebrow">
                {live ? 'Live availability' : 'Published rates'}
              </span>
              <h2 className="h-lead" style={{ fontSize: 'var(--t-h3)', marginTop: 10, maxWidth: '32ch' }}>
                {prettyLong(stay.check_in)} → {prettyLong(stay.check_out)} · {nights} night
                {nights > 1 ? 's' : ''} · {stay.guests} guest{stay.guests > 1 ? 's' : ''}
              </h2>
            </div>
            {quote && (
              <div className="chip chip--amber" style={{ fontSize: '.8rem', padding: '9px 14px' }}>
                <Icon name="tag" size={14} /> Save {inr(quote.saving_total)} vs {quote.compare_channel} on this
                stay
              </div>
            )}
          </div>

          <div className="rooms-grid">
            {list.map((r, i) => (
              <RoomCard
                key={r.id}
                room={r}
                quote={r.quote}
                roomsLeft={r.rooms_left}
                priority={i === 0}
                onBook={() => nav(`/book?room=${r.id}`)}
              />
            ))}
            {loading && !list.length && [0, 1, 2, 4].map((i) => <div key={i} className="skeleton" style={{ height: 520 }} />)}
          </div>

          {!loading && !list.length && (
            <p className="note-strip">
              <Icon name="clock" size={16} /> Nothing matches that party size. Try fewer guests per room, or
              WhatsApp us — we can usually open an adjoining room.
            </p>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------- rate compare */}
      {quote && (
        <section className="section section--white section--tight">
          <div className="wrap">
            <span className="eyebrow">Rate comparison</span>
            <h2 className="h-lead" style={{ margin: '12px 0 22px' }}>
              Same room, same nights, three price tags
            </h2>

            <div className="cap-wrap">
              <table className="cap">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Per night</th>
                    <th>{nights} night{nights > 1 ? 's' : ''}</th>
                    <th>Breakfast</th>
                    <th>Cancellation</th>
                    <th>You pay</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <b>Direct, on this site</b>
                      <span className="sub">{quote.room_name}</span>
                    </td>
                    <td><b>{inr(quote.direct_rate)}</b></td>
                    <td><b>{inr(quote.subtotal)}</b></td>
                    <td>Included</td>
                    <td>Free till 6 PM prev. day</td>
                    <td><b style={{ color: 'var(--teal)' }}>{inr(quote.total)}</b></td>
                  </tr>
                  {quote.ota_channels.map((c) => (
                    <tr key={c.name}>
                      <td>
                        {c.name}
                        <span className="sub">Same room, same dates</span>
                      </td>
                      <td>{inr(c.rate)}</td>
                      <td>{inr(c.rate * nights)}</td>
                      <td className="dash">Usually extra</td>
                      <td className="dash">Varies by rate plan</td>
                      <td>{inr(Math.round(c.rate * nights * 1.12))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="note-strip" style={{ marginTop: 16 }}>
              <Icon name="shield" size={16} />
              {quote.guarantee} OTA figures are indicative public rates for the same room type and dates.
            </p>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- cta */}
      <section className="section section--bone section--tight">
        <div className="wrap">
          <Reveal className="cta-band">
            <h2>Not sure which room?</h2>
            <p>
              Tell us the dates and what the trip is for. We will pick the room, quote the rate, and hold it for
              two hours — usually inside ten minutes.
            </p>
            <div className="row">
              <a
                className="btn btn--white btn--lg"
                href={`https://wa.me/${hotel?.whatsapp || '919151001200'}?text=${encodeURIComponent(
                  `Hi, I need a room at The Gomti Grand for ${stay.check_in} to ${stay.check_out}, ${stay.guests} guest(s).`
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => api.track('whatsapp', '/rooms', 'cta-band')}
              >
                <Icon name="whatsapp" size={18} /> WhatsApp the front desk
              </a>
              <Link to="/packages" className="btn btn--ghost btn--lg on-dark">
                See packages instead
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
