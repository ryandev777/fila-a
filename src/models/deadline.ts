export const PAYMENT_SECONDS = 600
const ENDING_SECONDS = 60

export type Deadline = { timeLeft: string; elapsed: number; isEnding: boolean }

export const describeDeadline = (seconds: number): Deadline => ({
  timeLeft: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
  elapsed: 1 - seconds / PAYMENT_SECONDS,
  isEnding: seconds <= ENDING_SECONDS,
})
