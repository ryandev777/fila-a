import { Canvas, invalidate, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { MathUtils } from 'three'
import type { Gaze, HallPlan, SeatView, Stall } from '../../models/auditorium'
import { Backdrop, Curtain, Valance } from './Curtain'
import { Room, StageFront } from './Hall'
import { paint } from './paper'
import { Quartet } from './Quartet'
import { Stalls } from './Stalls'
import { Viewer } from './Viewer'

const DRAG_THRESHOLD = 4
const KEY_STEP = 0.2

const lamp = paint('paper').lerp(paint('light'), 0.3)
const ambient = { above: paint('paper'), below: paint('room-text') }
const darkness = paint('night')

const ahead: Gaze = { yaw: 0, pitch: 0 }

const gazeByKey: Record<string, Gaze> = {
  ArrowLeft: { yaw: KEY_STEP, pitch: 0 },
  ArrowRight: { yaw: -KEY_STEP, pitch: 0 },
  ArrowUp: { yaw: 0, pitch: KEY_STEP },
  ArrowDown: { yaw: 0, pitch: -KEY_STEP },
}

const LossWatcher = ({ onLoss }: { onLoss: () => void }) => {
  const canvas = useThree(({ gl }) => gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLoss)
    return () => canvas.removeEventListener('webglcontextlost', onLoss)
  }, [canvas, onLoss])
  return null
}

export type TheaterPlan = {
  hall: HallPlan
  view: SeatView
  seats: Stall[]
  isStill: boolean
  lensFor: (aspect: number) => number
  turnGaze: (gaze: Gaze, change: Gaze) => Gaze
  onFail: () => void
}

export type TheaterProps = TheaterPlan & { isPlaying: boolean; curtain: number; isFullScreen: boolean }

const Theater = ({
  hall,
  view,
  seats,
  isStill,
  lensFor,
  turnGaze,
  onFail,
  isPlaying,
  curtain,
  isFullScreen,
}: TheaterProps) => {
  const [isReady, setIsReady] = useState(false)
  const gaze = useRef(ahead)
  const press = useRef<{ x: number; y: number; hasMoved: boolean }>(undefined)

  const look = (change: Gaze) => {
    gaze.current = turnGaze(gaze.current, change)
    invalidate()
  }

  const lookByPixels = ({ clientWidth, clientHeight }: HTMLElement, x: number, y: number) => {
    const radiansPerPixel = MathUtils.degToRad(lensFor(clientWidth / clientHeight)) / clientHeight
    look({ yaw: x * radiansPerPixel, pitch: y * radiansPerPixel })
  }

  const drag = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) => {
    if (!press.current) return
    const [x, y] = [clientX - press.current.x, clientY - press.current.y]
    if (!press.current.hasMoved && Math.hypot(x, y) < DRAG_THRESHOLD) return
    press.current = { x: clientX, y: clientY, hasMoved: true }
    lookByPixels(currentTarget, x, y)
  }

  const release = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) => {
    const { left, top, width, height } = currentTarget.getBoundingClientRect()
    if (press.current?.hasMoved === false)
      lookByPixels(currentTarget, left + width / 2 - clientX, top + height / 2 - clientY)
    press.current = undefined
  }

  useEffect(() => {
    gaze.current = ahead
  }, [view])

  useEffect(() => invalidate())

  useEffect(() => {
    if (!isFullScreen) return
    const lookByKey = (event: KeyboardEvent) => {
      const change = gazeByKey[event.key]
      if (!change) return
      event.preventDefault()
      gaze.current = turnGaze(gaze.current, change)
      invalidate()
    }
    window.addEventListener('keydown', lookByKey)
    return () => window.removeEventListener('keydown', lookByKey)
  }, [isFullScreen, turnGaze])

  return (
    <div
      className={`absolute inset-0 cursor-grab overflow-hidden transition-opacity duration-camera active:cursor-grabbing ${isReady ? '' : 'opacity-0'}`}
      aria-hidden="true"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        press.current = { x: event.clientX, y: event.clientY, hasMoved: false }
      }}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={() => (press.current = undefined)}
    >
      <Canvas
        className={isFullScreen ? '**:touch-pinch-zoom' : '**:touch-pan-y'}
        flat
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ near: 0.05, far: 40 }}
        onCreated={() => setIsReady(true)}
      >
        <color attach="background" args={[darkness]} />
        <hemisphereLight args={[ambient.above, ambient.below, 2.1]} />
        <pointLight color={lamp} position={[0, 3.4, 1.4]} intensity={11} decay={1.3} />
        <Room rise={hall.rise} firstRow={hall.firstRow} />
        <group position-y={hall.stageHeight}>
          <StageFront />
          <Backdrop />
          <Valance />
          <Curtain closed={curtain} startsClosed={isFullScreen} isStill={isStill} />
          <Quartet positions={hall.musicians} depth={hall.musiciansDepth} isPlaying={isPlaying && !isStill} />
        </group>
        <Stalls seats={seats} />
        <Viewer view={view} gaze={gaze} isStill={isStill} lensFor={lensFor} />
        <LossWatcher onLoss={onFail} />
      </Canvas>
    </div>
  )
}

export default Theater
