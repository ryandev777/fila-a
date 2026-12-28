import type { Row } from '../../models/seating'
import { Musicians } from '../seating/Musicians'

const placeRow = (index: number) => {
  const scale = 1 / (1 + index * 0.16)
  return { scale, y: 132 * scale - 34 }
}

type AudienceViewProps = { rows: Row[]; selectedIds: string[]; isPlaying: boolean }

export const AudienceView = ({ rows, selectedIds, isPlaying }: AudienceViewProps) => (
  <svg className="w-full shrink-0 bg-room" viewBox="0 16 352 152" aria-hidden="true">
    {rows
      .map((row, index) => ({ ...row, ...placeRow(index) }))
      .reverse()
      .map(({ letter, seats, scale, y }) => (
        <g key={letter} transform={`translate(176 ${y}) scale(${scale})`}>
          {seats.map(({ id, offsetFromCenter, isTaken }) => {
            const isChosen = selectedIds.includes(id)
            return (
              <g key={id} transform={`translate(${offsetFromCenter * -46} 0)`}>
                <rect
                  className={isChosen ? 'fill-light-deep' : 'fill-velvet-deep'}
                  x="-19"
                  y="4"
                  width="38"
                  height="22"
                  rx="6"
                />
                <rect
                  className={isChosen ? 'fill-light' : 'fill-velvet'}
                  x="-13"
                  y="-12"
                  width="26"
                  height="30"
                  rx="6"
                />
                {isTaken && (
                  <path
                    className="fill-night"
                    d="M0-22a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM-12 20V4Q-12-6 0-6T12 4V20Z"
                  />
                )}
              </g>
            )
          })}
        </g>
      ))}
    <path className="fill-light" d="M0 156H352V168H0Z" />
    <g transform="translate(176 126) scale(-1.25 1.25)">
      <Musicians isPlaying={isPlaying} isFromBehind />
    </g>
    <path className="fill-curtain-front" d="M0 0H26V168H0ZM326 0H352V168H326Z" />
    <path className="fill-velvet-deep" d="M8 0H16V168H8ZM336 0H344V168H336Z" />
  </svg>
)
