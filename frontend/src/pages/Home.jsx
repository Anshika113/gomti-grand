import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import Img from '../components/Img'
import Reveal from '../components/Reveal'
import Reviews from '../components/Reviews'
import RoomCard from '../components/RoomCard'
import PackageCard from '../components/PackageCard'
import Seo, { hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi, useParallax, useScene } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { inr, num } from '../lib/format'

const HERO_IMG =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1900&q=68'
const STACK_IMG =
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=72'

const TICKER = [
  'Direct rate is always the lowest rate',
  'Free buffet breakfast on every direct booking',
  'Free cancellation till 6 PM the previous day',
  'No prepayment — pay at the hotel',
  '100 Mbps dedicated Wi-Fi in every room',
  'GST invoice on checkout, emailed same day',
  '7 minutes from Vibhuti Khand IT campus',
  '24-hour front desk and airport desk',
]

export default function Home() {
  const { hotel, quote, stay } = useStay()
  const { data: roomsData } = useApi(() => api.rooms({ check_in: stay.check_in, check_out: stay.check_out }), [
    stay.check_in,
    stay.check_out,
  ])
  const { data: pkgData } = useApi(() => api.packages(), [])
  const { data: faqData } = useApi(() => api.faqs(), [])
  const scene = useScene({ strength: 4 })
  const bg = useParallax({ factor: 0.1, max: 60 })
  const nav = useNavigate()

  const rooms = roomsData?.rooms?.slice(0, 3) ?? []
  const packages = pkgData?.packages ?? []

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          hotelSchema(hotel),
          faqData && {
            '@type': 'FAQPage',
            mainEntity: faqData.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ].filter(Boolean),
      }
    : null

  return (
    <>
      <Seo
        title="The Gomti Grand, Lucknow — Book Direct, Pay Less Than Booking.com"
        description="4-star business hotel in Gomti Nagar, Lucknow. Direct rates beat every OTA, with free breakfast, free cancellation and no prepayment. 118 rooms, 4 event venues, 2 restaurants."
        path="/"
        schema={schema}
      />

      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="hero__bg" ref={bg} style={{ backgroundImage: `url(${HERO_IMG})` }} />
        <div className="hero__veil" />
        <div className="hero__grid" />

        <div className="wrap hero__in">
          <div>
            <span className="eyebrow">Gomti Nagar · Lucknow · 4-star</span>
            <h1>
              Book direct.<br />
              Pay <em>{quote ? inr(quote.saving_per_night) : '₹490'} less</em> a night.
            </h1>
            <p className="hero__sub">
              The same room costs more on Booking.com because they take 18–30% of it. Book here and that money
              stays on your bill instead — with breakfast, free cancellation and no prepayment.
            </p>

            <div className="hero__actions">
              <Link to="/rooms" className="btn btn--amber btn--lg">
                See rooms &amp; rates <Icon name="arrow" size={17} />
              </Link>
              <a
                className="btn btn--ghost btn--lg"
                href={`tel:${hotel?.phone_dial || '+915224001200'}`}
                onClick={() => api.track('call', '/', 'hero')}
              >
                <Icon name="phone" size={16} /> {hotel?.phone || '+91 522 400 1200'}
              </a>
            </div>

            <div className="hero__facts">
              <div className="hero__fact">
                <b>{hotel?.rating ?? '4.6'} ★</b>
                <span>{num(hotel?.review_count ?? 1284)} Google reviews</span>
              </div>
              <div className="hero__fact">
                <b>14.2 km</b>
                <span>Airport · 32 min drive</span>
              </div>
              <div className="hero__fact">
                <b>{hotel?.rooms_total ?? 118}</b>
                <span>Rooms &amp; suites</span>
              </div>
              <div className="hero__fact">
                <b>4</b>
                <span>Event venues, up to 400 pax</span>
              </div>
            </div>
          </div>

          {/* ---- 3D scene: photo plane + two cards floating above it ---- */}
          <div className="stack3d" ref={scene}>
            <div className="stack3d__in">
              <div className="stack3d__photo">
                <Img
                  src={STACK_IMG}
                  alt="The Gomti Grand facade at dusk"
                  priority
                  width="1200"
                  height="1000"
                />
              </div>

              <div className="stack3d__card stack3d__card--award">Best direct rate · guaranteed</div>

              <div className="stack3d__card stack3d__card--rate">
                <span className="stack3d__k">Tonight, direct</span>
                <span className="stack3d__v">{inr(quote?.direct_rate ?? 4200)}</span>
                <span className="stack3d__ota">
                  <s style={{ textDecorationColor: 'var(--amber-700)' }}>
                    {inr(quote?.compare_rate ?? 4690)}
                  </s>{' '}
                  on {quote?.compare_channel ?? 'Booking.com'}
                </span>
              </div>

              <div className="stack3d__card stack3d__card--rev">
                <span className="stars">★★★★★</span>
                <span>
                  <b style={{ fontFamily: 'var(--font-display)', letterSpacing: '-.02em' }}>
                    {hotel?.rating ?? 4.6}/5
                  </b>
                  <span style={{ display: 'block', fontSize: '.7rem', color: 'var(--slate)' }}>
                    41 reviews this month
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- ticker */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------- why book direct */}
      <section className="section section--bone">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Why direct</span>
              <h2 className="h-lead">The maths behind the lower rate</h2>
            </div>
            <p className="lede" style={{ maxWidth: '40ch' }}>
              Nothing here is a discount we invented for the website. It is the commission we do not pay when you
              skip the middleman.
            </p>
          </div>

          <div className="bento">
            <Reveal className="bento__c bento__c--dark bento__c--wide" delay={0}>
              <div className="bento__ico"><Icon name="chart" size={20} /></div>
              <p className="bento__big">18–30%</p>
              <h3 style={{ marginTop: 6 }}>What an OTA charges the hotel</h3>
              <p>
                All-in commission on a room booked through a travel app. Booking direct costs us 5–12% — and we
                pass the gap to you as a lower rate plus breakfast.
              </p>
            </Reveal>

            <Reveal className="bento__c" delay={60}>
              <div className="bento__ico"><Icon name="tag" size={20} /></div>
              <h3>{quote ? inr(quote.saving_total) : '₹490'} saved</h3>
              <p>On your dates, versus the public rate for the same room on {quote?.compare_channel ?? 'Booking.com'}.</p>
            </Reveal>

            <Reveal className="bento__c" delay={120}>
              <div className="bento__ico"><Icon name="shield" size={20} /></div>
              <h3>Free cancellation</h3>
              <p>Until 18:00 the day before arrival. No prepayment, no card held hostage.</p>
            </Reveal>

            <Reveal className="bento__c bento__c--teal" delay={160}>
              <div className="bento__ico"><Icon name="check" size={20} /></div>
              <h3>Room type guaranteed</h3>
              <p>Book a Club room here, get a Club room. No "similar category" at 11 PM.</p>
            </Reveal>

            <Reveal className="bento__c" delay={200}>
              <div className="bento__ico"><Icon name="utensils" size={20} /></div>
              <h3>Breakfast included</h3>
              <p>Buffet at The Ledger from 06:30 — worth ₹750 a head, free on every direct booking.</p>
            </Reveal>

            <Reveal className="bento__c bento__c--wide" delay={240}>
              <div className="bento__ico"><Icon name="wifi" size={20} /></div>
              <h3>100 Mbps, dedicated, in the room</h3>
              <p>
                Not "high-speed Wi-Fi available in public areas". A separate line per floor, tested against a
                three-hour video call — the only benchmark a business traveller cares about.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- rooms */}
      <section className="section section--white">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Rooms</span>
              <h2 className="h-lead">Four room types. All rates below OTA.</h2>
            </div>
            <Link className="link-arrow" to="/rooms">
              All rooms &amp; rates <Icon name="arrow" size={15} />
            </Link>
          </div>

          <div className="rooms-grid">
            {rooms.map((r, i) => (
              <RoomCard
                key={r.id}
                room={r}
                quote={r.quote}
                onBook={() => nav(`/book?room=${r.id}`)}
                priority={i === 0}
              />
            ))}
            {!rooms.length &&
              [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 520 }} />)}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- packages */}
      <section className="section section--bone">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Packages</span>
              <h2 className="h-lead">Bundles, with the value written out</h2>
            </div>
            <Link className="link-arrow" to="/packages">
              All packages <Icon name="arrow" size={15} />
            </Link>
          </div>

          <div className="pkgs">
            {packages.map((p, i) => (
              <PackageCard key={p.id} pkg={p} feature={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- meetings */}
      <section className="section section--dark">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Meetings &amp; events</span>
            <h2 className="h-lead" style={{ marginTop: 12 }}>
              4,200 sq ft, pillarless, with its own entrance
            </h2>
            <p className="lede" style={{ marginTop: 14 }}>
              Awadh Ballroom seats 350 theatre-style and 240 on rounds. Separate banquet entrance and foyer, so a
              dealer meet never queues behind hotel check-ins. AV is in-house, not rented on the day.
            </p>
            <div className="row" style={{ marginTop: 26 }}>
              <Link to="/meetings" className="btn btn--amber">
                Capacity chart &amp; enquiry <Icon name="arrow" size={16} />
              </Link>
              <a className="btn btn--ghost" href={`tel:${hotel?.phone_dial || '+915224001200'}`}>
                <Icon name="phone" size={15} /> Events desk
              </a>
            </div>
          </div>

          <Reveal>
            <div className="venues" style={{ gridTemplateColumns: '1fr' }}>
              <article className="venue" style={{ minHeight: 340 }}>
                <Img
                  src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=70"
                  alt="Awadh Ballroom set for a 350-person conference"
                />
                <span className="chip chip--dark venue__rate">From ₹85,000 / day</span>
                <h3>Awadh Ballroom</h3>
                <div className="venue__meta">
                  <span>4,200 sq ft</span>
                  <span>18 ft ceiling</span>
                  <span>350 theatre</span>
                  <span>240 rounds</span>
                </div>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- dining */}
      <section className="section section--white">
        <div className="wrap split">
          <Reveal>
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr' }}>
              <div className="outlet__media" style={{ aspectRatio: '3/4' }}>
                <Img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=70"
                  alt="Chowk, the Awadhi restaurant"
                />
              </div>
              <div className="outlet__media" style={{ aspectRatio: '3/4', marginTop: 34 }}>
                <Img
                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=70"
                  alt="The Ledger all-day cafe"
                />
              </div>
            </div>
          </Reveal>

          <div>
            <span className="eyebrow">Dining</span>
            <h2 className="h-lead" style={{ marginTop: 12 }}>
              Awadhi at Chowk. Everything else at The Ledger.
            </h2>
            <p className="lede" style={{ marginTop: 14 }}>
              Chowk runs a copper-lined kitchen and a six-hour dum — galouti, nihari, biryani, and a vegetarian
              menu that gets the same treatment. The Ledger opens at 06:30 for the first flight and keeps the bar
              on till the last check-in lands.
            </p>
            <div className="row" style={{ marginTop: 24 }}>
              <Link to="/dining" className="btn">
                Menus &amp; timings <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- reviews */}
      <section className="section section--bone">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Reviews</span>
              <h2 className="h-lead">What guests said this month</h2>
            </div>
          </div>
          <Reviews />
        </div>
      </section>

      {/* ------------------------------------------------------- location */}
      <section className="section section--white">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Location</span>
            <h2 className="h-lead" style={{ marginTop: 12 }}>
              Gomti Nagar, seven minutes from the IT campus
            </h2>
            <address className="lede" style={{ fontStyle: 'normal', marginTop: 16 }}>
              {hotel?.address.full}
              <br />
              <a className="link-arrow" href={`tel:${hotel?.phone_dial}`} style={{ marginTop: 10 }}>
                {hotel?.phone}
              </a>
            </address>

            <ul className="ftr__dist" style={{ marginTop: 22, color: 'var(--slate)' }}>
              {(hotel?.distances ?? []).slice(0, 4).map((d) => (
                <li key={d.place} style={{ borderBottomColor: 'var(--line)' }}>
                  <span>{d.place}</span>
                  <b style={{ color: 'var(--navy)' }}>
                    {d.km} km · {d.drive}
                  </b>
                </li>
              ))}
            </ul>

            <a
              className="btn btn--navy"
              style={{ marginTop: 22 }}
              href={hotel?.map_directions}
              target="_blank"
              rel="noreferrer"
              onClick={() => api.track('directions', '/', 'location-section')}
            >
              <Icon name="pin" size={16} /> Get directions
            </a>
          </div>

          <iframe
            className="map-embed"
            title="Map showing The Gomti Grand in Gomti Nagar, Lucknow"
            src={hotel?.map_embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* ------------------------------------------------------------ faq */}
      <section className="section section--bone">
        <div className="wrap" style={{ maxWidth: 900 }}>
          <span className="eyebrow">Before you book</span>
          <h2 className="h-lead" style={{ margin: '12px 0 26px' }}>
            The six questions we get on the phone
          </h2>
          <div className="faq">
            {(faqData?.faqs ?? []).map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- cta band */}
      <section className="section section--white">
        <div className="wrap">
          <Reveal className="cta-band">
            <h2>Ready when you are. Three steps, no account.</h2>
            <p>
              Guest checkout, no prepayment, free cancellation till 6 PM the previous day. Or send us a WhatsApp
              and we will hold the room while you decide.
            </p>
            <div className="row">
              <Link to="/book" className="btn btn--white btn--lg">
                Book direct <Icon name="arrow" size={17} />
              </Link>
              <a
                className="btn btn--ghost btn--lg on-dark"
                href={`https://wa.me/${hotel?.whatsapp || '919151001200'}?text=${encodeURIComponent(
                  "Hi, I'd like to check availability at The Gomti Grand."
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => api.track('whatsapp', '/', 'cta-band')}
              >
                <Icon name="whatsapp" size={18} /> WhatsApp us
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
