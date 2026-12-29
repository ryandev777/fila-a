import { instruments, musicianBody, musicianHead } from './shapes'

const GAP = 44
const fills = { light: 'fill-light', velvet: 'fill-velvet', night: 'fill-night' }

type MusiciansProps = { isPlaying: boolean; isBowing?: boolean; isFromBehind?: boolean }

export const Musicians = ({ isPlaying, isBowing = false, isFromBehind = false }: MusiciansProps) =>
  instruments.map(({ tilt, cutouts }, index) => {
    const x = (index - 1.5) * GAP
    const body = (
      <g key="body" className="fill-night">
        <path d={musicianHead} />
        <path d={musicianBody} />
      </g>
    )
    const held = (
      <g key="held" transform={`rotate(${tilt})`}>
        {cutouts.map(({ d, color }) => (
          <path key={d} className={fills[color]} d={d} />
        ))}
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
