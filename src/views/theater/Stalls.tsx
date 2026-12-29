import { useLayoutEffect, useRef } from 'react'
import { Object3D, type BufferGeometry, type Color, type InstancedMesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { SeatPlace, Stall } from '../../models/auditorium'
import { spectator } from '../seating/shapes'
import { cutOut, paint } from './paper'

const box = (width: number, height: number, depth: number, x: number, y: number, z: number) =>
  new RoundedBoxGeometry(width, height, depth, 3, Math.min(width, height, depth) / 2.2).translate(x, y, z)

const back = box(0.42, 0.62, 0.12, 0, 0.68, 0.2)
const frame = mergeGeometries([
  box(0.08, 0.32, 0.5, -0.25, 0.5, 0),
  box(0.08, 0.32, 0.5, 0.25, 0.5, 0),
  box(0.5, 0.16, 0.5, 0, 0.36, 0),
])
const sitter = cutOut(spectator, 5).scale(0.01, 0.01, 0.01).translate(0, 0.5, 0.08)

const colors = {
  free: { back: paint('room-farthest'), frame: paint('room-far') },
  chosen: { back: paint('light'), frame: paint('light-deep') },
}
const people = { stranger: paint('night'), self: paint('light'), host: paint('paper') }

type Placed = SeatPlace & { color: Color }

const pose = new Object3D()

type CopiesProps = { geometry: BufferGeometry; copies: Placed[]; isFlat?: boolean }

const Copies = ({ geometry, copies, isFlat = false }: CopiesProps) => {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    if (!mesh.current) return
    for (const [index, { position, turn, color }] of copies.entries()) {
      pose.position.set(...position)
      pose.rotation.y = turn
      pose.updateMatrix()
      mesh.current.setMatrixAt(index, pose.matrix)
      mesh.current.setColorAt(index, color)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [copies])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, copies.length]} frustumCulled={false}>
      {isFlat ? <meshBasicMaterial /> : <meshLambertMaterial />}
    </instancedMesh>
  )
}

export const Stalls = ({ seats }: { seats: Stall[] }) => {
  const paintSeats = (part: 'back' | 'frame') =>
    seats.map((seat) => ({ ...seat, color: colors[seat.isChosen ? 'chosen' : 'free'][part] }))
  const sitters = seats.flatMap((seat) => (seat.sitter ? [{ ...seat, color: people[seat.sitter] }] : []))
  return (
    <>
      <Copies geometry={back} copies={paintSeats('back')} />
      <Copies geometry={frame} copies={paintSeats('frame')} />
      <Copies geometry={sitter} copies={sitters} isFlat />
    </>
  )
}
