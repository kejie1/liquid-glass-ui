/** The site mark: a glass tile. */
export function Logo() {
  return (
    <span className="site-logo">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="lg-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7af0ff" />
            <stop offset="1" stopColor="#7c5cff" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="7" fill="url(#lg-logo)" />
        <rect x="5" y="5" width="9" height="5" rx="2.5" fill="#fff" opacity=".7" />
      </svg>
      <span>Liquid Glass UI</span>
    </span>
  )
}
