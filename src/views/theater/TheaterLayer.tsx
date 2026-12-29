import { useEffect, useEffectEvent, useState } from 'react'
import { ErrorBoundary } from '../shared/ErrorBoundary'
import type * as Scene from './Theater'
import type { TheaterPlan } from './Theater'

type TheaterLayerProps = {
  theater: TheaterPlan | undefined
  isPlaying: boolean
  curtain?: number
  isFullScreen?: boolean
}

export const TheaterLayer = ({
  theater,
  curtain = 0,
  isFullScreen = false,
  isPlaying,
}: TheaterLayerProps) => {
  const [scene, setScene] = useState<typeof Scene>()
  const isWanted = theater !== undefined
  const reportFailure = useEffectEvent(() => theater?.onFail())

  useEffect(() => {
    if (isWanted) import('./Theater').then(setScene, () => reportFailure())
  }, [isWanted])

  return (
    theater &&
    scene && (
      <ErrorBoundary onError={theater.onFail}>
        <scene.Theater {...theater} curtain={curtain} isFullScreen={isFullScreen} isPlaying={isPlaying} />
      </ErrorBoundary>
    )
  )
}
