import { useState } from 'react'

/**
 * Image with a tinted placeholder, native lazy loading and a graceful fallback.
 *
 * `priority` marks the LCP image: it loads eagerly with fetchpriority=high and
 * skips the fade, so the hero paints as fast as the network allows.
 *
 * DEMO NOTE: sources are Unsplash. Replace with the property's own photography
 * before launch — guests recognise stock and it reads as a template site.
 */
export default function Img({ src, alt = '', priority = false, className = '', style, ...rest }) {
  const [state, setState] = useState('loading')

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchpriority={priority ? 'high' : 'auto'}
      onLoad={() => setState('ok')}
      onError={() => setState('error')}
      className={className}
      style={{
        backgroundColor: state === 'ok' ? undefined : '#dedcd4',
        opacity: state === 'loading' && !priority ? 0 : 1,
        transition: 'opacity .45s cubic-bezier(.16,1,.3,1)',
        ...style,
      }}
      {...rest}
    />
  )
}
