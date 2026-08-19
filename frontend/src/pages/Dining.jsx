import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Img from '../components/Img'
import Reveal from '../components/Reveal'
import Seo, { breadcrumb, hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { waLink } from '../lib/format'

const HEAD_IMG =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=68'

export default function Dining() {
  const { hotel } = useStay()
  const { data } = useApi(() => api.dining(), [])
  const outlets = data?.outlets ?? []

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          hotelSchema(hotel),
          breadcrumb([{ name: 'Home', path: '/' }, { name: 'Dining', path: '/dining' }]),
          ...outlets.map((o) => ({
            '@type': 'Restaurant',
            name: `${o.name} at The Gomti Grand`,
            servesCuisine: o.cuisine,
            priceRange: o.avg_cost,
            telephone: hotel.phone,
            address: {
              '@type': 'PostalAddress',
              streetAddress: hotel.address.street,
              addressLocality: hotel.address.locality,
              addressRegion: hotel.address.region,
              postalCode: hotel.address.postal_code,
              addressCountry: hotel.address.country,
            },
            openingHours: o.hours.map((h) => h.time),
            acceptsReservations: true,
          })),
        ],
      }
    : null

  return (
    <>
      <Seo
        title="Restaurants — Chowk & The Ledger | The Gomti Grand, Lucknow"
        description="Chowk serves slow-cooked Awadhi from 12:30. The Ledger is an all-day cafe and bar open from 06:30 with power at every table. Reserve on WhatsApp."
        path="/dining"
        schema={schema}
      />

      <header className="phead">
        <div className="phead__bg" style={{ backgroundImage: `url(${HEAD_IMG})` }} />
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Dining</span>
          </nav>
          <h1>Two restaurants, both open to the city</h1>
          <p>
            You do not need to be a guest to eat here. Reserve on WhatsApp and we hold the table for 20 minutes
            past the booking time.
          </p>
        </div>
      </header>

      <section className="section section--bone">
        <div className="wrap" style={{ display: 'grid', gap: 'clamp(3rem, 6vw, 6rem)' }}>
          {outlets.map((o, i) => (
            <Reveal className="outlet" key={o.id} delay={i * 60}>
              <div className="outlet__media">
                <Img src={o.image} alt={o.image_alt} priority={i === 0} />
              </div>

              <div>
                <span className="eyebrow">{o.cuisine}</span>
                <h2 className="h-lead" style={{ marginTop: 12 }}>{o.name}</h2>
                <p className="lede" style={{ marginTop: 14 }}>{o.summary}</p>

                <div className="outlet__hours">
                  {o.hours.map((h) => (
                    <div key={h.label}>
                      <span>
                        <Icon name="clock" size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 7 }} />
                        {h.label}
                      </span>
                      <b>{h.time}</b>
                    </div>
                  ))}
                </div>

                <div className="row" style={{ gap: 8, marginBottom: 18 }}>
                  <span className="chip chip--slate">{o.seats} seats</span>
                  <span className="chip chip--slate">{o.avg_cost}</span>
                  <span className="chip chip--slate">{o.dress}</span>
                </div>

                <p style={{ fontSize: '.9rem', color: 'var(--slate)' }}>
                  <b style={{ color: 'var(--navy)' }}>Order often:</b> {o.signatures.join(' · ')}
                </p>

                <div className="row" style={{ marginTop: 22 }}>
                  <a
                    className="btn"
                    href={waLink(
                      hotel?.whatsapp || '919151001200',
                      `Hi, I'd like to book a table at ${o.name}, The Gomti Grand. Date, time and number of guests: `
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => api.track('whatsapp', '/dining', o.id)}
                  >
                    <Icon name="whatsapp" size={17} /> Reserve on WhatsApp
                  </a>
                  <a
                    className="btn btn--ghost"
                    href={`tel:${hotel?.phone_dial || '+915224001200'}`}
                    onClick={() => api.track('call', '/dining', o.id)}
                  >
                    <Icon name="phone" size={15} /> Call
                  </a>
                </div>
              </div>
            </Reveal>
          ))}

          {!outlets.length && [0, 1].map((i) => <div key={i} className="skeleton" style={{ height: 420 }} />)}
        </div>
      </section>

      {/* ------------------------------------------------- in-room dining */}
      <section className="section section--white section--tight">
        <div className="wrap split">
          <div>
            <span className="eyebrow">In-room dining</span>
            <h2 className="h-lead" style={{ marginTop: 12 }}>24 hours, and it arrives hot</h2>
            <p className="lede" style={{ marginTop: 14 }}>
              A short overnight menu after 23:30 — biryani, khichdi, sandwiches, soup — because a delayed flight
              into Lucknow lands at 01:20 more often than anyone would like.
            </p>
            <ul className="trust" style={{ marginTop: 20 }}>
              <li><Icon name="check" size={16} /> Under 30 minutes, or it is on us</li>
              <li><Icon name="check" size={16} /> Jain, vegan and no-onion-no-garlic on request</li>
              <li><Icon name="check" size={16} /> Breakfast included with every direct booking</li>
            </ul>
          </div>
          <Reveal>
            <div className="outlet__media" style={{ aspectRatio: '16/11' }}>
              <Img
                src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=70"
                alt="Awadhi thali served in the room"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
