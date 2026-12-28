import type { ReactNode } from 'react'

const musicians: { x: number; instrument: ReactNode }[] = [
  {
    x: -66,
    instrument: (
      <>
        <circle cx="9" r="8" />
        <circle className="fill-velvet" cx="9" r="5" />
      </>
    ),
  },
  {
    x: -22,
    instrument: (
      <g transform="rotate(-24)">
        <circle cx="-6" cy="4" r="8" />
        <circle cx="4" cy="4" r="6" />
        <path d="M8 2.5H30V5.5H8z" />
        <circle className="fill-night" cx="-1" cy="4" r="2.5" />
      </g>
    ),
  },
  { x: 22, instrument: <path d="M1-21l4-1 12 24-6 2z" /> },
  {
    x: 66,
    instrument: (
      <>
        <path d="M12-40h3V-6h-3z" />
        <circle cx="13.5" cy="-2" r="8" />
        <ellipse cx="13.5" cy="14" rx="12" ry="14" />
      </>
    ),
  },
]

type MusiciansProps = { isPlaying: boolean; isBowing?: boolean; isFromBehind?: boolean }

export const Musicians = ({ isPlaying, isBowing = false, isFromBehind = false }: MusiciansProps) =>
  musicians.map(({ x, instrument }) => {
    const body = (
      <g key="body" className="fill-night">
        <circle cy="-25" r="6.5" />
        <path d="M0-17C8-17 11-12 11-3L13 7Q14 12 9 13L11 30H4L2 15H-2L-4 30H-11L-9 13Q-14 12-13 7L-11-3C-11-12-8-17 0-17Z" />
      </g>
    )
    const held = (
      <g key="held" className="fill-light">
        {instrument}
      </g>
    )
    return (
      <g key={x} transform={`translate(${x} 0)`}>
        <g
          className={`origin-[0_30px] ${isPlaying ? 'animate-play' : ''} ${isBowing ? 'animate-bow' : ''}`}
          style={{ animationDelay: isPlaying ? `${x * 5}ms` : undefined }}
        >
          {isFromBehind ? [held, body] : [body, held]}
        </g>
      </g>
    )
  })
