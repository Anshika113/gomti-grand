import { useState } from 'react'
import Icon from './Icon'
import Img from './Img'
import { useTilt } from '../lib/hooks'
import { inr } from '../lib/format'

/**
 * Room card: 3D tilt on pointer, and a flip to the full amenity list so the
 * guest never leaves the grid to answer "what's actually in the room?".
 * Every card carries its own "Book this room" CTA — nobody should have to
 * scroll back up to the availability bar.
 */
export default function RoomCard({ room, quote, roomsLeft, onBook, priority = false }) {
  const [flipped, setFlipped] = useState(false)
  const tilt = useTilt({ max: 5.5, lift: -6 })

  const q = quote || room.quote
  const ota = q?.ota_channels?.[0]

  return (
    <article className={`room tilt ${flipped ? 'is-flipped' : ''}`} ref={tilt}>
      <div className="room__in">
        {/* ------------------------------- front ------------------------------- */}
        <div className="room__face" aria-hidden={flipped}>
          <div className="room__photo">
            <Img src={room.image} alt={room.image_alt} priority={priority} />
            <div className="room__tags">
              <span className="room__tag">{room.view} view</span>
              <span className="room__tag">{room.size_sqft} sq ft</span>
            </div>
            <span className="tilt__glare" aria-hidden="true" />
            <button
              className="room__flip"
              onClick={() => setFlipped(true)}
              aria-label={`See all amenities in the ${room.name}`}
              tabIndex={flipped ? -1 : 0}
            >
              <Icon name="expand" size={16} />
            </button>
          </div>

          <div className="room__body">
            <div className="room__title">
              <h3>{room.name}</h3>
              {roomsLeft != null && roomsLeft <= 4 && (
                <span className="room__leftpill nowrap">{roomsLeft} left</span>
              )}
            </div>
            <p className="room__short">{room.short}</p>

            <div className="room__specs">
              <span><b>{room.size_sqft}</b> sq ft</span>
              <span><b>{room.occupancy}</b> guests</span>
              <span>{room.beds}</span>
            </div>

            <ul className="room__am">
              {room.amenities.slice(0, 4).map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>

            <div className="room__foot">
              <div className="room__rate">
                <span className="k">Direct rate</span>
                <span className="v">{inr(q?.direct_rate ?? room.rate)}</span>
                {ota && (
                  <span className="ota">
                    <s>{inr(ota.rate)}</s> on {ota.name} · save {inr(q.saving_per_night)}
                  </span>
                )}
              </div>
              {/* tabIndex follows the flip: a control on the hidden face must
                  not be reachable by keyboard while it is face-down. */}
              <button className="btn btn--sm" onClick={() => onBook?.(room)} tabIndex={flipped ? -1 : 0}>
                Book this room
              </button>
            </div>
          </div>
        </div>

        {/* -------------------------------- back -------------------------------- */}
        <div className="room__face room__face--back on-dark" aria-hidden={!flipped}>
          <h3>{room.name}</h3>
          <p style={{ fontSize: '.84rem', color: 'rgba(244,244,241,.7)', marginBottom: 14 }}>
            Everything included, no resort fee, no surprises at checkout.
          </p>
          <ul className="room__am">
            {(room.all_amenities || room.amenities).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 18, gap: 10 }}>
            <button className="btn btn--sm" onClick={() => onBook?.(room)} tabIndex={flipped ? 0 : -1}>
              Book at {inr(q?.direct_rate ?? room.rate)}
            </button>
            <button className="btn btn--ghost btn--sm" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1}>
              <Icon name="flip" size={15} /> Back
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
