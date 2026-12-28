import { ViewTransition, type ReactNode } from 'react'
import type { Seat } from '../../models/seating'
import { ConcertName } from '../concert/ConcertName'
import { Brand } from '../shared/Brand'
import { Screen } from '../shared/Screen'
import { StageView } from './StageView'

type StageScreenProps = { concertName: string; seat: Seat; children: ReactNode }

export const StageScreen = ({ concertName, seat, children }: StageScreenProps) => (
  <Screen>
    <ViewTransition name="stage">
      <header className="@container relative h-60 overflow-hidden md:sticky md:top-0 md:h-svh">
        <div className="absolute inset-x-0 bottom-0 aspect-8/5 *:overflow-visible">
          <StageView seat={seat} />
        </div>
        <div className="relative p-5 [--text-display:10.2cqi] xl:p-8">
          <ConcertName>{concertName}</ConcertName>
        </div>
      </header>
    </ViewTransition>
    <main className="flex grow flex-col gap-3 bg-paper px-5 pt-5 md:min-h-svh md:pb-5 xl:p-8">
      <Brand />
      {children}
    </main>
  </Screen>
)
