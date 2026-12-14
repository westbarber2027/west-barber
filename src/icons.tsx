export type IconName =
  | 'menu'
  | 'bell'
  | 'calendar'
  | 'user'
  | 'scissors'
  | 'gift'
  | 'phone'
  | 'home'
  | 'clock'
  | 'more'
  | 'back'
  | 'star'
  | 'pin'
  | 'message'
  | 'edit'
  | 'whatsapp'

export function Icon({ name, size = 24, filled = false, className }: { name: IconName; size?: number; filled?: boolean; className?: string }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (name === 'star') {
    return (
      <svg {...common} fill={filled ? 'currentColor' : 'none'}>
        <path d="M12 3.6 14.5 9l5.9.6-4.5 3.9 1.4 5.7L12 16.8 6.7 19.2 8.1 13.5 3.6 9.6 9.5 9 12 3.6Z" />
      </svg>
    )
  }
  return (
    <svg {...common} className={className}>
      {name === 'menu' && <path d="M4 7h16M4 12h16M4 17h16" />}
      {name === 'bell' && (
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16Zm4 2a2 2 0 0 0 4 0" />
      )}
      {name === 'calendar' && (
        <>
          <rect x="3.5" y="5" width="17" height="15" rx="2" />
          <path d="M8 3.5v4M16 3.5v4M3.5 10h17" />
        </>
      )}
      {name === 'user' && (
        <>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 19.2c1.4-3 3.8-4.4 7-4.4s5.6 1.4 7 4.4" />
        </>
      )}
      {name === 'scissors' && (
        <>
          <circle cx="6" cy="6.5" r="2.4" />
          <circle cx="6" cy="17.5" r="2.4" />
          <path d="M8.2 8.2 20 18M8.2 15.8 20 6" />
        </>
      )}
      {name === 'gift' && (
        <>
          <rect x="3.5" y="11" width="17" height="9" rx="1.5" />
          <path d="M3.5 11h17M12 11v9M12 11c-2.2 0-4-1.6-4-3.2S9.2 5 12 7.2C14.8 5 16.6 6.2 16.6 7.8S14.2 11 12 11Z" />
        </>
      )}
      {name === 'phone' && (
        <path d="M8 4.5h2.2l1.2 3-1.6 1a12 12 0 0 0 5.7 5.7l1-1.6 3 1.2V18a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 4.5 6.1 1.5 1.5 0 0 1 6 4.5H8Z" />
      )}
      {name === 'home' && (
        <>
          <path d="M4 11.5 12 4l8 7.5" />
          <path d="M7 10.5V20h10v-9.5" />
        </>
      )}
      {name === 'clock' && (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.5l3 2" />
        </>
      )}
      {name === 'more' && (
        <>
          <circle cx="6" cy="12" r="1.2" fill="currentColor" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
          <circle cx="18" cy="12" r="1.2" fill="currentColor" />
        </>
      )}
      {name === 'back' && <path d="M10 5.5 15.5 12 10 18.5" />}
      {name === 'pin' && (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
          <circle cx="12" cy="11" r="2" />
        </>
      )}
      {name === 'message' && <path d="M5 6.5h14v9H8l-3 3v-12Z" />}
      {name === 'edit' && (
        <>
          <path d="M4 20h4l10-10-4-4L4 16v4Z" />
          <path d="M12.5 7.5 16 11" />
        </>
      )}
      {name === 'whatsapp' && (
        <>
          <path d="M12 4.5a7.5 7.5 0 0 0-6.5 11.2L4.5 19.5l3.9-1A7.5 7.5 0 1 0 12 4.5Z" />
          <path d="M9.2 10.2c.2 1.6 1.8 3.2 3.4 3.6l1.1-1.1c.1-.2.4-.2.6-.1l1.2.5c.2.1.3.4.2.6-.3.8-1.2 1.2-2 1.1-2.4-.3-4.6-2.6-5-5-.1-.8.3-1.7 1.1-2 .2-.1.5 0 .6.2l.5 1.2c.1.2.1.5-.1.6L9.2 10.2Z" />
        </>
      )}
    </svg>
  )
}

export function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z" />
      <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.9 10.7A5.4 5.4 0 0 1 3.6 9c0-.6.1-1.2.3-1.7V5H.9A9 9 0 0 0 0 9c0 1.4.3 2.8.9 4l3-2.3Z" />
      <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6Z" />
    </svg>
  )
}

export function AppleMark() {
  return (
    <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden fill="currentColor">
      <path d="M13.2 9.5c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.7-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8s-1.8-.8-3-.8c-1.5 0-2.9.9-3.7 2.3-1.6 2.8-.4 6.9 1.1 9.2.8 1.1 1.7 2.3 2.9 2.2 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-.1 2.9-2.3c.7-1 1.2-2.1 1.5-3.2-3.9-1.5-3.2-5.5-3-5.1ZM11 3.4c.6-.8 1.1-1.9.9-3-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.8-.9 2.9 1 .1 2-.5 2.6-1.3Z" />
    </svg>
  )
}
