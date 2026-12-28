export const BEAT_SECONDS = 60 / 76
const STEPS_PER_BEAT = 4
const STEP_SECONDS = BEAT_SECONDS / STEPS_PER_BEAT
const STRUM_SECONDS = 0.012

const am = [57, 60, 64]
const e7 = [56, 59, 62]
const d7 = [57, 60, 62]
const dm = [57, 62, 65]
const b7 = [57, 59, 63]

const beats: { bass: number; chord: number[] }[] = [
  { bass: 45, chord: am },
  { bass: 40, chord: am },
  { bass: 44, chord: e7 },
  { bass: 40, chord: e7 },
  { bass: 43, chord: am },
  { bass: 45, chord: am },
  { bass: 42, chord: d7 },
  { bass: 38, chord: d7 },
  { bass: 41, chord: dm },
  { bass: 38, chord: dm },
  { bass: 40, chord: am },
  { bass: 45, chord: am },
  { bass: 47, chord: b7 },
  { bass: 40, chord: e7 },
  { bass: 45, chord: am },
  { bass: 40, chord: am },
]

const REST = 0
const melody = [
  [REST, 1, 64, 1, 69, 1, 72, 1, 71, 1, 69, 1, 76, 2],
  [74, 1, 71, 2, 68, 1, 64, 1, 68, 1, 71, 1, 74, 1],
  [72, 2, 69, 1, 64, 1, 67, 1, 69, 1, 72, 1, 76, 1],
  [78, 3, 76, 1, 74, 1, 72, 1, 69, 1, 66, 1],
  [65, 1, 69, 1, 74, 2, 77, 1, 76, 1, 74, 1, 69, 1],
  [72, 2, 76, 1, 72, 1, 69, 2, 64, 2],
  [75, 1, 66, 1, 69, 1, 71, 1, 74, 1, 71, 1, 68, 1, 64, 1],
  [69, 4, REST, 4],
].flat()

const shakes = [0.9, 0.3, 0.45, 0.75, 1, 0.3, 0.7, 0.4]
const drumHits = [
  { step: 0, level: 0.45 },
  { step: 4, level: 1 },
]

const frequencyOf = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12)
const noise = () => Math.random() * 2 - 1
const wave = (turns: number) => Math.sin(2 * Math.PI * turns)
const envelope = (time: number, seconds: number, attack: number, release: number) =>
  Math.max(0, Math.min(1, time / attack, (seconds - time) / release))

export const renderQuartet = (sampleRate: number) => {
  const record = (
    level: number,
    play: (add: (sound: Float32Array, at: number, volume?: number) => void) => void,
  ) => {
    const part = new Float32Array(Math.round(beats.length * BEAT_SECONDS * sampleRate))
    play((sound, at, volume = 1) => {
      const start = Math.round(at * sampleRate)
      for (let index = 0; index < sound.length; index++) {
        const position = (start + index) % part.length
        part[position] = (part[position] ?? 0) + (sound[index] ?? 0) * volume
      }
    })
    const peak = part.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)
    return part.map((sample) => (sample * level) / peak)
  }

  const shape = (seconds: number, sampleAt: (time: number) => number) => {
    const sound = new Float32Array(Math.round(seconds * sampleRate))
    for (let index = 0; index < sound.length; index++) sound[index] = sampleAt(index / sampleRate)
    return sound
  }

  const pluck = (pitch: number, seconds: number) => {
    const string = Array.from({ length: Math.round(sampleRate / frequencyOf(pitch) - 0.5) }, noise)
    const average = string.reduce((sum, sample) => sum + sample, 0) / string.length
    let position = 0
    return shape(seconds, (time) => {
      const sample = string[position] ?? 0
      const next = (position + 1) % string.length
      string[position] = 0.498 * (sample + (string[next] ?? 0))
      position = next
      return (sample - average) * envelope(time, seconds, 0.003, 0.08)
    })
  }

  const blow = (pitch: number, seconds: number) => {
    const frequency = frequencyOf(pitch)
    return shape(seconds, (time) => {
      const turns = frequency * time + 0.02 * wave(5 * time) * Math.min(1, time * 3)
      const tone = wave(turns) + 0.4 * wave(3 * turns) + 0.18 * wave(5 * turns)
      return tone * envelope(time, seconds, 0.025, 0.05)
    })
  }

  const shake = () => {
    let last = 0
    return shape(0.12, (time) => {
      const sample = noise()
      const bright = sample - last
      last = sample
      return bright * Math.exp(-time / 0.025)
    })
  }

  const drum = shape(
    0.4,
    (time) => 2.4 * wave(68 * time) * Math.exp(-time / 0.1) * envelope(time, 0.4, 0.002, 0.05),
  )

  const pandeiro = record(0.5, (add) => {
    for (let step = 0; step < beats.length * STEPS_PER_BEAT; step += shakes.length) {
      shakes.forEach((level, index) => add(shake(), (step + index) * STEP_SECONDS, level))
      drumHits.forEach((hit) => add(drum, (step + hit.step) * STEP_SECONDS, hit.level))
    }
  })

  const guitar = record(0.7, (add) => {
    beats.forEach(({ bass, chord }, index) => {
      const start = index * BEAT_SECONDS
      add(pluck(bass + 12, 0.7), start, 0.8)
      for (const step of [1, 3])
        chord.forEach((pitch, string) =>
          add(pluck(pitch, 0.45), start + step * STEP_SECONDS + string * STRUM_SECONDS, 0.6),
        )
    })
  })

  const clarinet = record(0.55, (add) => {
    let step = 0
    for (let index = 0; index < melody.length; index += 2) {
      const pitch = melody[index] ?? REST
      const length = melody[index + 1] ?? 0
      if (pitch !== REST) add(blow(pitch, length * STEP_SECONDS), step * STEP_SECONDS)
      step += length
    }
  })

  const doubleBass = record(0.8, (add) =>
    beats.forEach(({ bass }, index) => add(pluck(bass, 0.95), index * BEAT_SECONDS)),
  )

  return [pandeiro, guitar, clarinet, doubleBass]
}
