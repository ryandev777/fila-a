export type ArmchairState = 'free' | 'chosen' | 'taken' | 'mine' | 'host' | 'blocked'

const looks = {
  free: {
    chair: 'group-active:scale-92',
    frame: 'fill-velvet-deep',
    cushion: 'fill-velvet group-hover:fill-velvet-light',
  },
  chosen: {
    chair: 'group-active:scale-92',
    frame: 'fill-light-deep',
    cushion: 'fill-light origin-[0_10px] animate-unfold',
  },
  blocked: { chair: 'opacity-45', frame: 'fill-velvet-deep', cushion: 'fill-velvet' },
}

const occupied = {
  taken: { seat: 'stroke-room-line', person: '' },
  mine: { seat: 'stroke-light', person: 'fill-light' },
  host: { seat: 'stroke-paper', person: 'fill-paper' },
}

const person = 'M0-18a6 6 0 1 1 0 12 6 6 0 0 1 0-12ZM-10 11V5Q-10-4 0-4T10 5V11Z'

type ArmchairProps = { state: ArmchairState; number?: number; hasPerson?: boolean }

export const Armchair = ({ state, number, hasPerson = false }: ArmchairProps) => {
  if (state === 'taken' || state === 'mine' || state === 'host')
    return (
      <svg
        className={`relative w-full fill-none ${occupied[state].seat}`}
        viewBox="-22 -22 44 44"
        aria-hidden="true"
      >
        <path d="M-15-8V10a6 6 0 0 0 6 6H9a6 6 0 0 0 6-6V-8" strokeLinecap="round" strokeWidth="2.5" />
        {state !== 'taken' && <path className={`stroke-none ${occupied[state].person}`} d={person} />}
      </svg>
    )

  const look = looks[state]
  return (
    <svg
      className={`relative w-full transition-transform peer-focus-visible:rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-paper ${look.chair}`}
      viewBox="-22 -22 44 44"
      aria-hidden="true"
    >
      <g className={`transition-colors ${look.frame}`}>
        <rect x="-20" y="-10" width="9" height="26" rx="4.5" />
        <rect x="11" y="-10" width="9" height="26" rx="4.5" />
        <rect x="-18" y="7" width="36" height="12" rx="6" />
      </g>
      <rect className={`transition-colors ${look.cushion}`} x="-13" y="-16" width="26" height="26" rx="6" />
      <text className="fill-night font-semibold" y="2" fontSize="13" textAnchor="middle">
        {number}
      </text>
      {hasPerson && <path className="fill-night" d={person} />}
    </svg>
  )
}
