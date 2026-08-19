import { useEffect } from 'react'

const SITE = 'https://www.gomtigrand.com'

function setMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/**
 * Per-route title, description, canonical and JSON-LD.
 *
 * The structured data is not decoration: Hotel + LocalBusiness with a matching
 * NAP is what lets Google tie this site to the Business Profile, and the
 * aggregateRating is what puts stars in the result. Every field here must match
 * the GBP listing letter for letter.
 */
export default function Seo({ title, description, path = '/', schema }) {
  useEffect(() => {
    if (title) document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', SITE + path)

    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = SITE + path
  }, [title, description, path])

  useEffect(() => {
    if (!schema) return
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.dataset.route = path
    el.textContent = JSON.stringify(schema)
    document.head.appendChild(el)
    return () => el.remove()
  }, [schema, path])

  return null
}

/** Base Hotel node — reused by every page so the entity stays consistent. */
export function hotelSchema(hotel) {
  if (!hotel) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    '@id': `${SITE}/#hotel`,
    name: hotel.name,
    url: SITE,
    telephone: hotel.phone,
    email: hotel.email,
    priceRange: hotel.price_range,
    starRating: { '@type': 'Rating', ratingValue: hotel.star_rating },
    currenciesAccepted: 'INR',
    paymentAccepted: (hotel.payments || []).join(', '),
    availableLanguage: hotel.languages,
    numberOfRooms: hotel.rooms_total,
    checkinTime: hotel.check_in_time,
    checkoutTime: hotel.check_out_time,
    address: {
      '@type': 'PostalAddress',
      streetAddress: hotel.address.street,
      addressLocality: hotel.address.locality,
      addressRegion: hotel.address.region,
      postalCode: hotel.address.postal_code,
      addressCountry: hotel.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: hotel.geo.lat, longitude: hotel.geo.lng },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    aggregateRating: hotel.rating
      ? {
          '@type': 'AggregateRating',
          ratingValue: hotel.rating,
          reviewCount: hotel.review_count,
          bestRating: 5,
        }
      : undefined,
    makesOffer: hotel.from_rate
      ? {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: hotel.from_rate,
          availability: 'https://schema.org/InStock',
          description: 'Direct booking rate, inclusive of breakfast',
        }
      : undefined,
    amenityFeature: [
      'Free Wi-Fi',
      'Free parking',
      'Airport shuttle',
      'Business centre',
      '24-hour front desk',
      'Restaurant',
      'Bar',
      'Banquet hall',
      'Fitness centre',
      'Room service',
    ].map((n) => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })),
  }
}

export function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: SITE + it.path,
    })),
  }
}
