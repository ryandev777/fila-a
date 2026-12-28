import { hearFrom } from './acoustics'
import { renderQuartet } from './quartet'
import type { Seat } from './seating'

const RECORDING_RATE = 32000
const GLIDE_SECONDS = 0.12
const FADE_SECONDS = 0.06
const CLOSING_MS = 400
const ECHO_SECONDS = 1.1
const ECHO_LEVEL = 0.22

let recordings: AudioBuffer[] | undefined

const toBuffer = (context: AudioContext, sampleRate: number, samples: Float32Array<ArrayBuffer>) => {
  const buffer = context.createBuffer(1, samples.length, sampleRate)
  buffer.copyToChannel(samples, 0)
  return buffer
}

const createEcho = (context: AudioContext) => {
  const length = Math.round(ECHO_SECONDS * context.sampleRate)
  const fadingNoise = Float32Array.from(
    { length },
    (_, index) => (Math.random() * 2 - 1) * (1 - index / length) ** 3,
  )
  return new ConvolverNode(context, { buffer: toBuffer(context, context.sampleRate, fadingNoise) })
}

const afterPaint = (work: () => void) => requestAnimationFrame(() => setTimeout(work))

export const playQuartet = (firstSeat: Seat) => {
  const context = new AudioContext()
  const output = new GainNode(context, { gain: 0 })
  output.connect(new DynamicsCompressorNode(context)).connect(context.destination)
  const echo = new GainNode(context, { gain: ECHO_LEVEL })
  echo.connect(createEcho(context)).connect(output)

  const musicians = hearFrom(firstSeat).map(({ gain, pan, cutoff }) => {
    const source = new AudioBufferSourceNode(context, { loop: true })
    const air = new BiquadFilterNode(context, { type: 'lowpass', frequency: cutoff })
    const volume = new GainNode(context, { gain })
    const side = new StereoPannerNode(context, { pan })
    source.connect(air).connect(volume).connect(side).connect(output)
    source.connect(echo)
    return { source, air, volume, side }
  })

  afterPaint(() => {
    recordings ??= renderQuartet(RECORDING_RATE).map((samples) => toBuffer(context, RECORDING_RATE, samples))
    const startsAt = context.currentTime + GLIDE_SECONDS
    musicians.forEach(({ source }, index) => {
      source.buffer = recordings?.[index] ?? null
      source.start(startsAt)
    })
    output.gain.setTargetAtTime(1, startsAt, FADE_SECONDS)
  })

  return {
    moveTo: (seat: Seat) =>
      hearFrom(seat).forEach(({ gain, pan, cutoff }, index) => {
        const musician = musicians[index]
        const now = context.currentTime
        musician?.volume.gain.setTargetAtTime(gain, now, GLIDE_SECONDS)
        musician?.side.pan.setTargetAtTime(pan, now, GLIDE_SECONDS)
        musician?.air.frequency.setTargetAtTime(cutoff, now, GLIDE_SECONDS)
      }),
    stop: () => {
      output.gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS)
      setTimeout(() => void context.close(), CLOSING_MS)
    },
  }
}

export type QuartetPlayer = ReturnType<typeof playQuartet>
