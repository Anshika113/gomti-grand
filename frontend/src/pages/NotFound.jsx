import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Seo from '../components/Seo'
import { useStay } from '../lib/stay'

export default function NotFound() {
  const { hotel } = useStay()

  return (
    <>
      <Seo title="Page not found — The Gomti Grand" description="That page does not exist." path="/404" />
      <section className="section section--bone" style={{ minHeight: '52vh', display: 'grid', placeItems: 'center' }}>
        <div className="wrap center" style={{ maxWidth: 620 }}>
          <p className="bento__big" style={{ color: 'var(--teal)' }}>404</p>
          <h1 className="h-lead" style={{ margin: '10px auto 12px', maxWidth: '18ch' }}>
            That page checked out early
          </h1>
          <p className="lede" style={{ marginInline: 'auto' }}>
            The link is broken or the page has moved. The front desk is up 24 hours if you need something now.
          </p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
            <Link to="/rooms" className="btn btn--amber">See rooms &amp; rates</Link>
            <a className="btn btn--ghost" href={`tel:${hotel?.phone_dial || '+915224001200'}`}>
              <Icon name="phone" size={15} /> {hotel?.phone || '+91 522 400 1200'}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
