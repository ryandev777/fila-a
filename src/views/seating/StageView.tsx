import type { Seat } from '../../models/seating'
import { Musicians } from './Musicians'
import { Roses } from './Roses'

const camera = 'transition-transform duration-camera ease-camera'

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
  isOpening?: boolean | undefined
  isBowing?: boolean | undefined
}

export const StageView = ({
  seat: { distanceInMeters: distance, offsetFromCenter: offset },
  isPlaying = false,
  isOpening = false,
  curtain = isOpening ? 0 : undefined,
  isBowing = false,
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
        <Musicians isPlaying={isPlaying} isBowing={isBowing} />
        {isBowing && <Roses />}
        {curtain !== undefined &&
          [-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <g
                className={`${camera} ${isOpening ? 'animate-curtain' : ''}`}
                style={{ transform: `translateX(${(1 - curtain) * openEdge}px)` }}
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
