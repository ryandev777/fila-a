import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { DoubleSide, MathUtils, PlaneGeometry, Shape, ShapeGeometry, type Group } from 'three'
import { opening, stageDepth } from './Hall'
import { LONGEST_STEP, paint } from './paper'

const FOLDS = 9
const FOLD_DEPTH = 0.09
const HEM_HEIGHT = 0.05
const SCALLOPS = 7
const BACKDROP_WIDTH = opening.width + 2.8
const BACKDROP_HEIGHT = opening.height + 4.6
const GATHERED = 0.13
const CLOSING_SPEED = 3.2

const colors = { cloth: paint('curtain-front'), hem: paint('light-deep'), backdrop: paint('curtain') }

const drape = (folds: number) => {
  const cloth = new PlaneGeometry(1, 1, folds * 10, 1).translate(0.5, 0.5, 0)
  const points = cloth.getAttribute('position')
  for (let index = 0; index < points.count; index++)
    points.setZ(index, Math.cos(points.getX(index) * folds * 2 * Math.PI) * FOLD_DEPTH)
  cloth.computeVertexNormals()
  return cloth
}

const cutValance = () => {
  const edge = opening.width / 2
  const scallop = opening.width / SCALLOPS
  const cloth = new Shape().moveTo(-edge, 1).lineTo(-edge, 0)
  for (let start = -edge; start < edge - 0.01; start += scallop)
    cloth.quadraticCurveTo(start + scallop / 2, -0.7, start + scallop, 0)
  return new ShapeGeometry(cloth.lineTo(edge, 1))
}

const half = drape(FOLDS)
const backdrop = drape(FOLDS * 3)
const valance = cutValance()

export const Backdrop = () => (
  <mesh
    geometry={backdrop}
    position={[-BACKDROP_WIDTH / 2, 0, -stageDepth]}
    scale={[BACKDROP_WIDTH, BACKDROP_HEIGHT, 1]}
  >
    <meshLambertMaterial color={colors.backdrop} />
  </mesh>
)

export const Valance = () => (
  <group position={[0, opening.height - 0.55, -0.2]}>
    <mesh geometry={valance} position={[0, -0.07, -0.01]}>
      <meshLambertMaterial color={colors.hem} />
    </mesh>
    <mesh geometry={valance}>
      <meshLambertMaterial color={colors.cloth} />
    </mesh>
  </group>
)

type CurtainProps = { closed: number; startsClosed: boolean; isStill: boolean }

export const Curtain = ({ closed, startsClosed, isStill }: CurtainProps) => {
  const halves = useRef<Group>(null)
  const drawn = useRef(startsClosed ? 1 : closed)

  useFrame(({ invalidate }, delta) => {
    const step = MathUtils.damp(drawn.current, closed, CLOSING_SPEED, Math.min(delta, LONGEST_STEP))
    drawn.current = isStill || Math.abs(step - closed) < 0.001 ? closed : step
    const width = (opening.width / 2) * MathUtils.lerp(GATHERED, 1, drawn.current)
    halves.current?.children.forEach((cloth, index) => (cloth.scale.x = index ? -width : width))
    if (drawn.current !== closed) invalidate()
  })

  return (
    <group ref={halves} position-z={-0.45}>
      {[-1, 1].map((side) => (
        <group key={side} position-x={(side * opening.width) / 2} scale-y={opening.height}>
          <mesh geometry={half}>
            <meshLambertMaterial color={colors.cloth} side={DoubleSide} />
          </mesh>
          <mesh geometry={half} position-z={0.01} scale-y={HEM_HEIGHT}>
            <meshLambertMaterial color={colors.hem} side={DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
