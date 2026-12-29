import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { Gaze, SeatView } from '../../models/auditorium'
import { LONGEST_STEP } from './paper'

const TRAVEL_SECONDS = 0.9
const LIFT_PER_METER = 0.12
const GAZE_SPEED = 14
const STILL_ENOUGH = 0.0005

const { damp, lerp } = MathUtils
const easeOut = (progress: number) => 1 - (1 - progress) ** 3
const destination = new Vector3()

type ViewerProps = {
  view: SeatView
  gaze: RefObject<Gaze>
  isStill: boolean
  lensFor: (aspect: number) => number
}

export const Viewer = ({ view, gaze, isStill, lensFor }: ViewerProps) => {
  const trip = useRef({ from: { ...view, eye: new Vector3(...view.eye) }, to: view, progress: 1 })
  const base = useRef({ yaw: view.yaw, pitch: view.pitch })
  const shown = useRef<Gaze>({ yaw: 0, pitch: 0 })

  useFrame(({ camera, size, invalidate }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const step = Math.min(delta, LONGEST_STEP)

    if (trip.current.to !== view)
      trip.current = { from: { ...base.current, eye: camera.position.clone() }, to: view, progress: 0 }
    const { from } = trip.current
    const progress = isStill ? 1 : Math.min(1, trip.current.progress + step / TRAVEL_SECONDS)
    const eased = easeOut(progress)
    trip.current.progress = progress
    base.current = {
      yaw: lerp(from.yaw, view.yaw, eased),
      pitch: lerp(from.pitch, view.pitch, eased),
    }

    const { yaw, pitch } = gaze.current
    const isLooking =
      !isStill && Math.abs(yaw - shown.current.yaw) + Math.abs(pitch - shown.current.pitch) > STILL_ENOUGH
    shown.current = isLooking
      ? {
          yaw: damp(shown.current.yaw, yaw, GAZE_SPEED, step),
          pitch: damp(shown.current.pitch, pitch, GAZE_SPEED, step),
        }
      : gaze.current

    destination.set(...view.eye)
    camera.position.lerpVectors(from.eye, destination, eased)
    camera.position.y += Math.sin(eased * Math.PI) * from.eye.distanceTo(destination) * LIFT_PER_METER
    camera.rotation.set(
      base.current.pitch + shown.current.pitch,
      base.current.yaw + shown.current.yaw,
      0,
      'YXZ',
    )
    camera.fov = lensFor(size.width / size.height)
    camera.updateProjectionMatrix()

    if (progress < 1 || isLooking) invalidate()
  })

  return null
}
