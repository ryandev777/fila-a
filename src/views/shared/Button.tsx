import type { ComponentProps } from 'react'

export const Button = (props: ComponentProps<'button'>) => (
  <button
    type="button"
    className="min-h-12 cursor-pointer rounded-md border-b-4 border-velvet-deep bg-velvet px-4 pt-1 font-semibold text-night transition hover:bg-velvet-light active:translate-y-0.5 disabled:pointer-events-none disabled:border-transparent disabled:bg-mist disabled:text-room aria-disabled:pointer-events-none aria-disabled:border-transparent aria-disabled:bg-mist aria-disabled:text-room"
    {...props}
  />
)
