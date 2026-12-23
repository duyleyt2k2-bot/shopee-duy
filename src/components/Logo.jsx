import { Link } from 'react-router-dom'

export default function Logo({ dark = false }) {
  return (
    <Link to="/" className={`flex shrink-0 items-center gap-2 ${dark ? 'text-brand' : 'text-white'}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M8 13h24l-2 22H10z" fill="currentColor" />
        <path d="M14 13a6 6 0 0 1 12 0" stroke="currentColor" strokeWidth="3" fill="none" />
        <text x="20" y="31" fontSize="13" fontWeight="700" textAnchor="middle" fill={dark ? '#fff' : '#ee4d2d'}>
          D
        </text>
      </svg>
      <span className="text-2xl font-semibold tracking-tight">
        Shopee<span className="font-light">Duy</span>
      </span>
    </Link>
  )
}
