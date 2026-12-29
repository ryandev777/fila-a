export type Cutout = { d: string; color: 'light' | 'velvet' | 'night' }

const oval = (x: number, y: number, width: number, height = width) =>
  `M${x - width} ${y}a${width} ${height} 0 1 0 ${2 * width} 0a${width} ${height} 0 1 0 ${-2 * width} 0Z`

export const person = 'M0-18a6 6 0 1 1 0 12 6 6 0 0 1 0-12ZM-10 11V5Q-10-4 0-4T10 5V11Z'

export const spectator = `${oval(0, -59, 9, 12)}M-6-50H6V-42Q22-42 23-26V0H-23V-26Q-22-42-6-42Z`

export const musicianHead = oval(0, -25, 6.5)

export const musicianBody =
  'M0-17C8-17 11-12 11-3L13 7Q14 12 9 13L11 30H4L2 15H-2L-4 30H-11L-9 13Q-14 12-13 7L-11-3C-11-12-8-17 0-17Z'

export const instruments: { tilt: number; cutouts: Cutout[] }[] = [
  {
    tilt: 0,
    cutouts: [
      { d: oval(9, 0, 8), color: 'light' },
      { d: oval(9, 0, 5), color: 'velvet' },
    ],
  },
  {
    tilt: -24,
    cutouts: [
      { d: oval(-6, 4, 8), color: 'light' },
      { d: oval(4, 4, 6), color: 'light' },
      { d: 'M8 2.5H30V5.5H8Z', color: 'light' },
      { d: oval(-1, 4, 2.5), color: 'night' },
    ],
  },
  { tilt: 0, cutouts: [{ d: 'M1-21l4-1 12 24-6 2Z', color: 'light' }] },
  {
    tilt: 0,
    cutouts: [
      { d: 'M12-40h3V-6h-3Z', color: 'light' },
      { d: oval(13.5, -2, 8), color: 'light' },
      { d: oval(13.5, 14, 12, 14), color: 'light' },
    ],
  },
]
