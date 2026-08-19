import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { useStay } from '../lib/stay'

export default function Privacy() {
  const { hotel } = useStay()

  return (
    <>
      <Seo
        title="Privacy & Cancellation Policy — The Gomti Grand"
        description="How The Gomti Grand handles guest data, and the cancellation terms on direct bookings."
        path="/privacy"
      />

      <header className="phead" style={{ paddingBottom: 'clamp(1.4rem, 3vw, 2.4rem)' }}>
        <div className="phead__veil" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Policies</span>
          </nav>
          <h1 style={{ fontSize: 'var(--t-h2)' }}>Privacy &amp; cancellation</h1>
        </div>
      </header>

      <section className="section section--bone">
        <div className="wrap" style={{ maxWidth: 800 }}>
          <div className="panel stack">
            <h2>Cancellation</h2>
            <p className="muted">
              Free cancellation until 18:00 on the day before arrival. After that, one night's rate is charged.
              No-shows are charged one night. Refunds are returned to the source account within 5–7 working days.
              Package rates follow the same terms unless stated on the package.
            </p>

            <h2>What we collect</h2>
            <p className="muted">
              Name, email, mobile number, and — only if you ask for a GST invoice — your company name and GSTIN.
              That is all a booking needs. We do not ask for identity documents online; ID is verified at check-in
              as required under Indian law.
            </p>

            <h2>Payments</h2>
            <p className="muted">
              Card and UPI payments are processed by our payment gateway over TLS. Card numbers never touch our
              servers and are not stored by the hotel.
            </p>

            <h2>How we use it</h2>
            <p className="muted">
              To confirm and service your booking, and to send the confirmation by email and WhatsApp. We do not
              sell guest data or share your number with third-party marketers. Marketing messages are sent only if
              you opt in, and every message carries an opt-out.
            </p>

            <h2>Analytics</h2>
            <p className="muted">
              We count aggregate actions — how many people checked rates, tapped call, or opened WhatsApp — to
              understand what the site is doing. These counts are not tied to your identity.
            </p>

            <h2>Your rights</h2>
            <p className="muted">
              Write to <a href={`mailto:${hotel?.email}`} style={{ textDecoration: 'underline' }}>{hotel?.email}</a> to
              access, correct or delete your data. We respond within 30 days.
            </p>

            <h2>Contact</h2>
            <address style={{ fontStyle: 'normal' }} className="muted">
              {hotel?.legal_name}
              <br />
              {hotel?.address.full}
              <br />
              {hotel?.phone} · {hotel?.email}
            </address>
          </div>
        </div>
      </section>
    </>
  )
}
