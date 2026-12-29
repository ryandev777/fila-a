import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BackSide, CircleGeometry, ConeGeometry, MathUtils, type Group } from 'three'
import { instruments, musicianBody, musicianHead } from '../seating/shapes'
import { cutOut, paint } from './paper'

const METERS_PER_UNIT = 0.0285
const FEET = 30
const THICKNESS = 2
const SWAY = 0.055
const BEAT_SECONDS = 0.395
const DELAY_BETWEEN_MUSICIANS = 0.22
const BEAM = { height: 4.4, radius: 0.8, tilt: 0.06 }

const night = paint('night')
const light = paint('light')

const body = [musicianHead, musicianBody].map((d) => cutOut(d, THICKNESS))
const held = instruments.map(({ tilt, cutouts }) => ({
  tilt: MathUtils.degToRad(-tilt),
  pieces: cutouts.map(({ d, color }) => ({ geometry: cutOut(d, THICKNESS), color: paint(color) })),
}))
const beam = new ConeGeometry(BEAM.radius, BEAM.height, 24, 1, true).translate(0, BEAM.height / 2, 0)
const pool = new CircleGeometry(BEAM.radius, 24).rotateX(-Math.PI / 2)

const Spotlight = ({ x }: { x: number }) => (
  <>
    <mesh geometry={beam} rotation-z={x * BEAM.tilt}>
      <meshBasicMaterial color={light} side={BackSide} transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <mesh geometry={pool} position-y={0.012}>
      <meshBasicMaterial color={light} />
    </mesh>
    <group position={[x * 0.1, 0.014, -0.32]} rotation-x={-Math.PI / 2} scale={[1, 0.45, 0.001]}>
      {body.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry} scale={METERS_PER_UNIT}>
          <meshBasicMaterial color={night} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  </>
)

type QuartetProps = { positions: number[]; depth: number; isPlaying: boolean }

export const Quartet = ({ positions, depth, isPlaying }: QuartetProps) => {
  const musicians = useRef<Group[]>([])

  useFrame(({ invalidate, clock }) => {
    musicians.current.forEach((musician, index) => {
      const beat = (clock.elapsedTime - index * DELAY_BETWEEN_MUSICIANS) / BEAT_SECONDS
      musician.rotation.z = isPlaying ? Math.sin(beat * Math.PI) * SWAY : 0
    })
    if (isPlaying) invalidate()
  })

  return held.map(({ tilt, pieces }, index) => (
    <group key={index} position={[positions[index] ?? 0, 0, -depth]}>
      <Spotlight x={positions[index] ?? 0} />
      <group
        ref={(musician) => {
          if (musician) musicians.current[index] = musician
        }}
        scale={METERS_PER_UNIT}
      >
        <group position-y={FEET}>
          {body.map((geometry) => (
            <mesh key={geometry.uuid} geometry={geometry}>
              <meshLambertMaterial color={night} />
            </mesh>
          ))}
          <group position-z={THICKNESS} rotation-z={tilt}>
            {pieces.map(({ geometry, color }, layer) => (
              <mesh key={geometry.uuid} geometry={geometry} position-z={layer}>
                <meshLambertMaterial color={color} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  ))
}
