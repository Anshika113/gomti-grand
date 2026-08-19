import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { useStay } from '../lib/stay'
import { useCountUp } from '../lib/hooks'
import { inr, pretty } from '../lib/format'

/**
 * BEST RATE STRIP — the signature element of this site.
 *
 * Sits immediately under the availability bar and answers the only question a
 * repeat traveller has: "is this cheaper than the app on my phone?" It re-reads
 * the live quote whenever the dates change, so the number is never stale.
 */
export default function BestRateStrip({ compact = false }) {
  const { quote, nights } = useStay()
  const { pathname } = useLocation()
  const saving = useCountUp(quote?.saving_per_night ?? 0)
  const ours = useCountUp(quote?.direct_rate ?? 0)

  if (pathname.startsWith('/admin')) return null

  if (!quote) {
    return (
      <div className="rate-strip" aria-hidden="true">
        <div className="rate-strip__in">
          <div className="skeleton" style={{ height: 34, width: 220, opacity: 0.25 }} />
          <div className="skeleton" style={{ height: 34, width: 160, opacity: 0.18 }} />
        </div>
      </div>
    )
  }

  const otas = quote.ota_channels.slice(0, compact ? 1 : 2)

  return (
    <section className="rate-strip" aria-label="Direct rate compared with online travel agents">
      <div className="rate-strip__in">
        <div className="rate-strip__seal">
          <Icon name="shield" size={26} stroke={1.6} />
          <span>
            <b>Best rate guaranteed</b>
            <span>Cheaper elsewhere? We match it, minus 10%.</span>
          </span>
        </div>

        <div className="rate-quote rate-quote--ours">
          <span className="rate-quote__label">Our rate</span>
          <span className="rate-quote__val">{inr(ours)}</span>
          <span className="rate-quote__per">/ night</span>
        </div>

        {otas.map((c) => (
          <div className="rate-quote rate-quote--ota" key={c.name}>
            <span className="rate-strip__dot" aria-hidden="true" />
            <span className="rate-quote__label">{c.name}</span>
            <span className="rate-quote__val">{inr(c.rate)}</span>
          </div>
        ))}

        <div className="saving-badge">
          <Icon name="tag" size={19} />
          <span>
            <b>You save {inr(saving)}</b>
            <span style={{ display: 'block' }}>per night + free breakfast</span>
          </span>
        </div>

        <div className="rate-strip__cta">
          <span className="rate-strip__meta nowrap">
            {pretty(quote.check_in)} – {pretty(quote.check_out)} · {nights} night{nights > 1 ? 's' : ''} · {quote.room_name}
          </span>
          <Link className="btn btn--white btn--sm" to="/book">
            Book direct <Icon name="arrow" size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
