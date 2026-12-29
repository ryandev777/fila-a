import { CylinderGeometry, ExtrudeGeometry, Path, Shape, SphereGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint } from './paper'

export const opening = { width: 8.4, height: 4.4 }
export const stageDepth = 3.4

const ROOM = { width: 11, height: 7, length: 12 }
const BELOW_STAGE = 2
const WALL_THICKNESS = 0.25
const BULBS = 34
const FOOTLIGHTS = 11
const COLUMNS = [2.6, 5.4, 8.2]

const colors = {
  wall: paint('room-far'),
  side: paint('room'),
  night: paint('night'),
  boards: paint('light-deep'),
  lamp: paint('light'),
}

const arch = (bottom: number, margin = 0) => {
  const side = opening.width / 2 + margin
  const top = opening.height + margin
  const shoulder = top - 1.4
  return new Path()
    .moveTo(-side, bottom)
    .lineTo(-side, shoulder)
    .quadraticCurveTo(-side, top, 0, top)
    .quadraticCurveTo(side, top, side, shoulder)
    .lineTo(side, bottom)
}

const cutFrontWall = () => {
  const { width, height } = ROOM
  const wall = new Shape()
    .moveTo(-width / 2, -BELOW_STAGE)
    .lineTo(width / 2, -BELOW_STAGE)
    .lineTo(width / 2, height)
    .lineTo(-width / 2, height)
  wall.holes.push(arch(-0.2))
  return new ExtrudeGeometry(wall, { depth: WALL_THICKNESS, bevelEnabled: false, curveSegments: 20 })
}

const frontWall = cutFrontWall()
const bulbs = mergeGeometries(
  arch(0, 0.22)
    .getSpacedPoints(BULBS)
    .map(({ x, y }) => new SphereGeometry(0.055, 8, 6).translate(x, y, 0.03)),
)
const footlights = mergeGeometries(
  Array.from({ length: FOOTLIGHTS }, (_, index) =>
    new SphereGeometry(0.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)
      .rotateX(-0.4)
      .translate((index - (FOOTLIGHTS - 1) / 2) * 0.76, 0, 0.44),
  ),
)
const sconce = new CylinderGeometry(0.16, 0.07, 0.3, 10)

export const StageFront = () => (
  <>
    <mesh geometry={frontWall} position-z={-WALL_THICKNESS}>
      <meshLambertMaterial color={colors.wall} />
    </mesh>
    {[bulbs, footlights].map((lamps) => (
      <mesh key={lamps.uuid} geometry={lamps}>
        <meshBasicMaterial color={colors.lamp} />
      </mesh>
    ))}
    <mesh position={[0, -0.05, -stageDepth / 2 + 0.2]}>
      <boxGeometry args={[opening.width + 1.2, 0.1, stageDepth + 0.6]} />
      <meshLambertMaterial color={colors.boards} />
    </mesh>
    <mesh position={[0, -BELOW_STAGE / 2 - 0.1, 0.3]}>
      <boxGeometry args={[ROOM.width, BELOW_STAGE, 0.2]} />
      <meshLambertMaterial color={colors.night} />
    </mesh>
  </>
)

type RoomProps = { rise: number; firstRow: number }

export const Room = ({ rise, firstRow }: RoomProps) => {
  const middle = ROOM.length / 2
  const floorAt = (z: number) => (z - firstRow) * rise
  return (
    <>
      <mesh rotation-x={-Math.PI / 2 - Math.atan(rise)} position={[0, floorAt(middle), middle]}>
        <planeGeometry args={[ROOM.width, ROOM.length + 1]} />
        <meshLambertMaterial color={colors.side} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, ROOM.height, middle]}>
        <planeGeometry args={[ROOM.width, ROOM.length]} />
        <meshLambertMaterial color={colors.night} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position-x={(side * ROOM.width) / 2} rotation-y={(-side * Math.PI) / 2}>
          <mesh position={[side * middle, ROOM.height / 2, 0]}>
            <planeGeometry args={[ROOM.length, ROOM.height + BELOW_STAGE]} />
            <meshLambertMaterial color={colors.side} />
          </mesh>
          {COLUMNS.map((z) => (
            <group key={z} position-x={side * z}>
              <mesh position={[0, ROOM.height / 2, 0.02]}>
                <planeGeometry args={[1.5, ROOM.height + BELOW_STAGE]} />
                <meshLambertMaterial color={colors.wall} />
              </mesh>
              <mesh geometry={sconce} position={[0, floorAt(z) + 2.6, 0.12]}>
                <meshBasicMaterial color={colors.lamp} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  )
}
