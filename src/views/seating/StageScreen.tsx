import type { ReactNode } from 'react'
import type { Seat } from '../../models/seating'
import { Brand } from '../shared/Brand'
import { Screen } from '../shared/Screen'
import type { TheaterPlan } from '../theater/Theater'
import { StagePoster } from './StagePoster'

type StageScreenProps = {
  concertName: string
  seat: Seat
  theater: TheaterPlan | undefined
  isPlaying: boolean
  curtain: number
  children: ReactNode
}

export const StageScreen = ({ children, ...stage }: StageScreenProps) => (
  <Screen>
    <StagePoster className="h-60 md:sticky md:top-notice md:h-stage" transitionName="stage" {...stage} />
    <main className="flex grow flex-col gap-3 bg-paper px-5 pt-5 md:min-h-stage md:pb-5 xl:p-8">
      <Brand />
      {children}
    </main>
  </Screen>
)
