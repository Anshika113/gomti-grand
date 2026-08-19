import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PackageCard from '../components/PackageCard'
import Reveal from '../components/Reveal'
import Seo, { breadcrumb, hotelSchema } from '../components/Seo'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { useStay } from '../lib/stay'
import { inr } from '../lib/format'

const HEAD_IMG =
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1800&q=68'

export default function Packages() {
  const { hotel } = useStay()
  const { data } = useApi(() => api.packages(), [])
  const packages = data?.packages ?? []
  const totalSaving = packages.reduce((s, p) => s + p.saving, 0)

  const schema = hotel
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          hotelSchema(hotel),
          breadcrumb([{ name: 'Home', path: '/' }, { name: 'Packages', path: '/packages' }]),
          ...packages.map((p) => ({
            '@type': 'Offer',
            name: p.name,
            description: p.for_whom,
            price: p.price,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
          })),
        ],
      }
    : null

  return (
    <>
      <Seo
        title="Stay Packages — The Gomti Grand, Lucknow"
        description="Corporate Stay, Weekend Escape and Extended Stay packages with the value written out line by line. Room, breakfast, transfers and late checkout bundled below the sum of the parts."
        path="/packages"
        schema={schema}
      />

      <header className="phead">
        <div className="phead__bg" style={{ backgroundImage: `url(${HEAD_IMG})` }} />
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Packages</span>
          </nav>
          <h1>Packages</h1>
          <p>
            Three bundles, each priced below the sum of its parts. Every inclusion is listed with what it costs
            separately, so you can check the arithmetic yourself instead of taking our word for it.
          </p>
          {totalSaving > 0 && (
            <div className="chip chip--amber" style={{ marginTop: 18, padding: '9px 14px' }}>
              <Icon name="tag" size={14} /> Up to {inr(Math.max(...packages.map((p) => p.saving)))} saved on a
              single booking
            </div>
          )}
        </div>
      </header>

      <section className="section section--bone">
        <div className="wrap">
          <div className="pkgs">
            {packages.map((p, i) => (
              <PackageCard key={p.id} pkg={p} feature={i === 0} />
            ))}
            {!packages.length && [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 640 }} />)}
          </div>

          <p className="note-strip" style={{ marginTop: 22 }}>
            <Icon name="shield" size={16} />
            Package rates are per stay, inclusive of taxes at checkout, and cannot be combined with other offers.
            Corporate rates for 10+ room-nights a month are quoted separately — ask the events desk.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------- corporate */}
      <section className="section section--white">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Corporate desks</span>
            <h2 className="h-lead" style={{ marginTop: 12 }}>
              Negotiated rate letter in 48 hours
            </h2>
            <p className="lede" style={{ marginTop: 14 }}>
              Send your estimated annual room-nights and we come back with a rate letter, a named coordinator and
              a credit account against a PO. No portal, no login, no rate loading fee.
            </p>
            <ul className="trust" style={{ marginTop: 20 }}>
              {[
                'GST invoice issued on checkout, emailed the same day',
                'Single point of contact on WhatsApp, 07:00–23:00',
                'Guaranteed allocation on 10 room-nights a month',
                'Airport transfers billed to the company account',
              ].map((t) => (
                <li key={t}>
                  <Icon name="check" size={16} /> {t}
                </li>
              ))}
            </ul>
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn" href={`mailto:${hotel?.email}?subject=Corporate rate request`}>
                <Icon name="mail" size={16} /> Request a rate letter
              </a>
              <a
                className="btn btn--ghost"
                href={`https://wa.me/${hotel?.whatsapp || '919151001200'}?text=${encodeURIComponent(
                  'Hi, I need a corporate rate letter for The Gomti Grand.'
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => api.track('whatsapp', '/packages', 'corporate')}
              >
                <Icon name="whatsapp" size={16} /> WhatsApp
              </a>
            </div>
          </div>

          <Reveal>
            <div className="panel">
              <h2>What a corporate stay costs, all in</h2>
              <p className="muted" style={{ fontSize: '.88rem', marginBottom: 14 }}>
                Executive King, single occupancy, Monday to Thursday.
              </p>
              <ul className="ledger">
                <li><span>Room, per night</span><span>{inr(5400)}</span></li>
                <li><span>Breakfast</span><span>Included</span></li>
                <li><span>Airport pickup</span><span>Included</span></li>
                <li><span>Wi-Fi, 100 Mbps</span><span>Included</span></li>
                <li><span>Late checkout to 16:00</span><span>Included</span></li>
                <li><span>Laundry, 3 pieces</span><span>Included</span></li>
                <li className="ledger__rule"><span>Package rate</span><span>{inr(5900)}</span></li>
                <li><span>Taxes at 12%</span><span>{inr(708)}</span></li>
                <li className="ledger__rule"><span>Invoice total</span><span>{inr(6608)}</span></li>
              </ul>
              <Link className="btn btn--block" to="/book?package=corporate-stay&room=executive-king" style={{ marginTop: 18 }}>
                Book the Corporate Stay
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
