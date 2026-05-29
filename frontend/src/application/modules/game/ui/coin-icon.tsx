function CoinIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <circle cx="50" cy="50" r="48" fill="#C6921F" />
      <circle cx="50" cy="50" r="41" fill="#F1C84E" />
      <circle cx="50" cy="50" r="36.5" fill="none" stroke="#CE9A2E" strokeWidth="2" />
      <g fill="#8F5E18">
        <path d="M36 48 L64 48 L64 54 L36 54 Z" />
        <path d="M36 48 L40 36 L45 43 L50 32 L55 43 L60 36 L64 48 Z" />
        <circle cx="40" cy="34.5" r="2.1" />
        <circle cx="50" cy="30.5" r="2.4" />
        <circle cx="60" cy="34.5" r="2.1" />
      </g>
      <g fill="none" stroke="#8F5E18" strokeWidth="3" strokeLinecap="round">
        <path d="M30 64 Q37 58 44 64 Q51 70 58 64 Q65 58 70 64" />
        <path d="M32 72 Q39 66 46 72 Q53 78 60 72 Q66 67 70 72" />
      </g>
    </svg>
  )
}

export { CoinIcon }
