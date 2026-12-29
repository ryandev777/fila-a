import { ViewTransition } from 'react'
import type { Seat } from '../../models/seating'
import { ConcertName } from '../concert/ConcertName'
import type { TheaterPlan } from '../theater/Theater'
import { TheaterLayer } from '../theater/TheaterLayer'
import { StageView } from './StageView'

type StagePosterProps = {
  className: string
  concertName: string
  seat: Seat
  theater?: TheaterPlan | undefined
  isPlaying?: boolean
  curtain?: number
  isBowing?: boolean
  transitionName?: string | undefined
}

export const StagePoster = ({
  className,
  concertName,
  seat,
  theater,
  isPlaying = false,
  curtain,
  isBowing,
  transitionName,
}: StagePosterProps) => (
  <ViewTransition name={transitionName}>
    <header className={`@container relative overflow-hidden bg-curtain ${className}`}>
      <div className="absolute inset-x-0 top-[max(1.5rem,calc(100%-62.5cqi))] aspect-8/5 *:overflow-visible">
        <StageView seat={seat} isPlaying={isPlaying} curtain={curtain} isBowing={isBowing} />
      </div>
      <TheaterLayer theater={theater} isPlaying={isPlaying} {...(curtain !== undefined && { curtain })} />
      <div
        className={`pointer-events-none relative p-5 [--text-display:10.2cqi] xl:p-8 ${theater ? 'text-shadow-outline' : ''}`}
      >
        <ConcertName>{concertName}</ConcertName>
      </div>
    </header>
  </ViewTransition>
)
