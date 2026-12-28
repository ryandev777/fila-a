import type { ReactNode } from 'react'
import type { Seat } from '../../models/seating'

const camera = 'transition-transform duration-camera ease-camera'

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

const CURTAIN_ABOVE = 1000
const curtainFolds = Array.from({ length: 11 }, (_, index) => index * 28 - 28)

const frontFolds = Array.from({ length: 12 }, (_, index) => index * 22 + 8)

const rowsAhead = [
  { depth: 3, seatWidth: 25, top: 102, color: 'fill-room-farthest' },
  { depth: 2, seatWidth: 36, top: 112, color: 'fill-room-far' },
  { depth: 1, seatWidth: 47, top: 126, color: 'fill-room' },
]

const seatColumns = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]

type StageViewProps = {
  seat: Pick<Seat, 'distanceInMeters' | 'offsetFromCenter'>
  isPlaying?: boolean | undefined
  curtain?: number | undefined
}

export const StageView = ({
  seat: { distanceInMeters: distance, offsetFromCenter: offset },
  isPlaying = false,
  curtain,
}: StageViewProps) => {
  const scale = 1.6 - distance * 0.1
  const shift = offset * (17 - distance)
  const openEdge = (120 + Math.abs(shift)) / scale

  return (
    <svg className="size-full" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="fill-curtain" y={-CURTAIN_ABOVE} width="240" height={150 + CURTAIN_ABOVE} />
      <g className={`fill-velvet-deep ${camera}`} style={{ transform: `translateX(${offset * -3}px)` }}>
        {curtainFolds.map((x) => (
          <rect key={x} x={x} y={-CURTAIN_ABOVE} width="11" height={150 + CURTAIN_ABOVE} />
        ))}
      </g>
      <g
        className={camera}
        style={{
          transform: `translate(${120 - shift}px, 70px) skewY(${offset * 1.5}deg) scale(${scale})`,
        }}
      >
        <path className="fill-light" d="M-300 24H300V40H-300Z" />
        <path className="fill-night" d="M-300 40H300V140H-300Z" />
        {musicians.map(({ x, instrument }) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <g
              className={isPlaying ? 'origin-[0_30px] animate-play' : ''}
              style={{ animationDelay: `${x * 5}ms` }}
            >
              <g className="fill-night">
                <circle cy="-25" r="6.5" />
                <path d="M0-17C8-17 11-12 11-3L13 7Q14 12 9 13L11 30H4L2 15H-2L-4 30H-11L-9 13Q-14 12-13 7L-11-3C-11-12-8-17 0-17Z" />
              </g>
              <g className="fill-light">{instrument}</g>
            </g>
          </g>
        ))}
        {curtain !== undefined &&
          [-1, 1].map((side) => (
            <g
              key={side}
              className={camera}
              style={{ transform: `translateX(${side * (1 - curtain) * openEdge}px) scaleX(${side})` }}
            >
              <path className="fill-curtain-front" d="M0-1000H400V34H0Z" />
              {frontFolds.map((x) => (
                <rect
                  key={x}
                  className="fill-velvet-deep"
                  x={x}
                  y={-CURTAIN_ABOVE}
                  width="8"
                  height={CURTAIN_ABOVE + 34}
                />
              ))}
              <path className="fill-light-deep" d="M0 29H400V34H0Z" />
            </g>
          ))}
      </g>
      {rowsAhead.map(({ depth, seatWidth, top, color }) => (
        <g
          key={depth}
          className={`${color} ${camera}`}
          style={{ transform: `translate(${120 - offset * 4}px, ${distance > depth + 1 ? top : 160}px)` }}
        >
          {seatColumns.map((column) => (
            <rect
              key={column}
              x={(column + (depth % 2) / 2) * seatWidth * 1.12 - seatWidth / 2}
              width={seatWidth}
              height="80"
              rx={seatWidth / 5}
            />
          ))}
        </g>
      ))}
    </svg>
  )
}
