export type Listening = { isPlaying: boolean; toggle: () => void }

const speaker = 'M1 4.5h2L6 2v8L3 7.5H1ZM7.6 4.3l.7-.7a3.4 3.4 0 0 1 0 4.8l-.7-.7a2.4 2.4 0 0 0 0-3.4Z'
const square = 'M2 2h8v8H2Z'

export const ListenButton = ({ seatId, isPlaying, toggle }: Listening & { seatId: string }) => (
  <button
    type="button"
    className="flex cursor-pointer items-center gap-1 text-sm underline underline-offset-4 after:absolute after:inset-0"
    onClick={toggle}
  >
    <svg className="size-4 fill-current" viewBox="0 0 12 12" aria-hidden="true">
      <path d={isPlaying ? square : speaker} />
    </svg>
    {isPlaying ? 'Parar o som' : `Ouvir da ${seatId}`}
  </button>
)
