import { Color, ExtrudeGeometry } from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'

export const LONGEST_STEP = 0.1

const theme = getComputedStyle(document.documentElement)

export const paint = (name: string) => new Color(theme.getPropertyValue(`--color-${name}`).trim())

const loader = new SVGLoader()

export const cutOut = (d: string, thickness: number) => {
  const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
  return new ExtrudeGeometry(paths.flatMap(SVGLoader.createShapes), {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8,
  }).rotateX(Math.PI)
}
