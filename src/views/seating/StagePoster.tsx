import { ViewTransition } from 'react'
import type { Seat } from '../../models/seating'
import { ConcertName } from '../concert/ConcertName'
import { StageView } from './StageView'

type StagePosterProps = {
  className: string
  concertName: string
  seat: Seat
  isPlaying?: boolean
  curtain?: number
  isBowing?: boolean
  transitionName?: string | undefined
}

export const StagePoster = ({
  className,
  concertName,
  seat,
  isPlaying,
  curtain,
  isBowing,
  transitionName,
}: StagePosterProps) => (
  <ViewTransition name={transitionName}>
    <header className={`@container relative overflow-hidden bg-curtain ${className}`}>
      <div className="absolute inset-x-0 bottom-0 aspect-8/5 *:overflow-visible">
        <StageView seat={seat} isPlaying={isPlaying} curtain={curtain} isBowing={isBowing} />
      </div>
      <div className="relative p-5 [--text-display:10.2cqi] xl:p-8">
        <ConcertName>{concertName}</ConcertName>
      </div>
    </header>
  </ViewTransition>
)
