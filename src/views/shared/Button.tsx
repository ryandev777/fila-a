import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & { isQuiet?: boolean }

export const Button = ({ isQuiet = false, ...button }: ButtonProps) => (
  <button
    type="button"
    className={`min-h-12 animate-arm cursor-pointer rounded-md border-b-4 px-4 pt-1 font-semibold transition active:translate-y-0.5 disabled:pointer-events-none disabled:border-transparent disabled:bg-mist disabled:text-room aria-disabled:pointer-events-none aria-disabled:border-transparent aria-disabled:bg-mist aria-disabled:text-room ${isQuiet ? 'border-room-line bg-room-far text-paper hover:bg-room-farthest' : 'border-velvet-deep bg-velvet text-night hover:bg-velvet-light'}`}
    {...button}
  />
)
