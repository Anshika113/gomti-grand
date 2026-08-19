import { Link } from 'react-router-dom'
import Icon from './Icon'
import Img from './Img'
import { useTilt } from '../lib/hooks'
import { inr } from '../lib/format'

/**
 * The value math is spelled out line by line on purpose. "Worth ₹8,700, yours
 * at ₹5,900" converts; "special package" does not — the guest has to be able
 * to audit the claim in four seconds.
 */
export default function PackageCard({ pkg, feature = false }) {
  const tilt = useTilt({ max: 4.5, lift: -5 })

  return (
    <article className={`pkg tilt ${feature ? 'pkg--feature' : ''}`} ref={tilt}>
      <div className="pkg__photo">
        <Img src={pkg.image} alt={pkg.image_alt} />
        {pkg.badge && <span className="pkg__badge">{pkg.badge}</span>}
        <span className="tilt__glare" aria-hidden="true" />
      </div>

      <div className="pkg__body">
        <div>
          <h3 style={{ fontSize: '1.3rem' }}>{pkg.name}</h3>
          <p className="pkg__for">{pkg.for_whom}</p>
        </div>

        <ul className="ledger">
          {pkg.includes.map((i) => (
            <li key={i.item}>
              <span>{i.item}</span>
              <span>{inr(i.value)}</span>
            </li>
          ))}
          <li className="ledger__rule">
            <span>Total value</span>
            <span>{inr(pkg.worth)}</span>
          </li>
        </ul>

        {pkg.urgency && (
          <p className="pkg__urgency">
            <Icon name="clock" size={15} /> {pkg.urgency}
          </p>
        )}

        <div className="pkg__math">
          <div>
            <p className="pkg__worth">
              Worth <s>{inr(pkg.worth)}</s>, yours at
            </p>
            <p className="pkg__price">{inr(pkg.price)}</p>
            <p className="pkg__worth">
              {pkg.nights} night{pkg.nights > 1 ? 's' : ''} · {inr(pkg.per_night)}/night
            </p>
          </div>
          <span className="pkg__save">
            <Icon name="tag" size={13} /> Save {inr(pkg.saving)}
          </span>
        </div>

        <div className="pkg__foot">
          <Link className="btn btn--block" to={`/book?package=${pkg.id}&room=${pkg.room_id}`}>
            Book this package
          </Link>
          <p className="muted" style={{ fontSize: '.74rem', textAlign: 'center' }}>
            {pkg.saving_pct}% below the sum of the parts · GST invoice on checkout
          </p>
        </div>
      </div>
    </article>
  )
}
