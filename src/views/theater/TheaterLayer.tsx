import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '../shared/ErrorBoundary'
import type { TheaterPlan } from './Theater'

const Theater = lazy(() => import('./Theater'))

type TheaterLayerProps = {
  theater: TheaterPlan | undefined
  isPlaying: boolean
  curtain?: number
  isFullScreen?: boolean
}

export const TheaterLayer = ({ theater, curtain = 0, isFullScreen = false, isPlaying }: TheaterLayerProps) =>
  theater && (
    <ErrorBoundary onError={theater.onFail}>
      <Suspense>
        <Theater {...theater} curtain={curtain} isFullScreen={isFullScreen} isPlaying={isPlaying} />
      </Suspense>
    </ErrorBoundary>
  )
