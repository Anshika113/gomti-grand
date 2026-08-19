import { useLocation } from 'react-router-dom'
import Icon from './Icon'
import Reveal from './Reveal'
import { api } from '../lib/api'
import { useApi } from '../lib/hooks'
import { ago, initials, num } from '../lib/format'

/**
 * Google reviews widget. Recency is the trust signal that actually moves people,
 * so the "N new this month" line sits next to the score rather than the total.
 * In production this reads the Places API; here it reads the demo endpoint.
 */
export default function Reviews() {
  const { data } = useApi(() => api.reviews(), [])
  const { pathname } = useLocation()
  if (!data) return null

  const max = Math.max(...Object.values(data.breakdown))

  return (
    <div className="stack">
      <Reveal className="rev-head">
        <div>
          <div className="rev-score">{data.rating}</div>
          <div className="stars" aria-label={`${data.rating} out of 5`}>
            {'★'.repeat(Math.round(data.rating))}
            <span style={{ color: 'var(--slate-300)' }}>{'★'.repeat(5 - Math.round(data.rating))}</span>
          </div>
          <div className="muted" style={{ fontSize: '.8rem' }}>{num(data.count)} Google reviews</div>
        </div>

        <div className="rev-bars">
          {['5', '4', '3', '2', '1'].map((k, i) => (
            <div className="rev-bar" key={k}>
              <span style={{ width: 10 }}>{k}</span>
              <span className="rev-bar__t">
                <span
                  className="rev-bar__f"
                  style={{ width: `${(data.breakdown[k] / max) * 100}%`, animationDelay: `${i * 70}ms` }}
                />
              </span>
              <span style={{ width: 34, textAlign: 'right' }}>{num(data.breakdown[k])}</span>
            </div>
          ))}
        </div>

        <div className="rev-fresh">
          <Icon name="bolt" size={15} />
          {data.new_last_30_days} new reviews in the last 30 days
        </div>

        <a
          className="btn btn--ghost btn--sm"
          href={data.profile_url}
          target="_blank"
          rel="noreferrer"
          style={{ marginLeft: 'auto' }}
          onClick={() => api.track('review_click', pathname, 'widget')}
        >
          Read on Google <Icon name="arrow" size={14} />
        </a>
      </Reveal>

      <div className="rev-rail">
        {data.items.map((r) => (
          <article className="rev" key={r.author + r.date}>
            <div className="rev__who">
              <span className="rev__av" aria-hidden="true">{initials(r.author)}</span>
              <span>
                <span className="rev__name">{r.author}</span>
                <span className="rev__meta">
                  {r.trip} · {ago(r.date)}
                </span>
              </span>
            </div>
            <div className="stars" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}</div>
            <p className="rev__txt">{r.text}</p>
            <p className="rev__src">
              <Icon name="check" size={13} /> Verified stay · via Google
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
