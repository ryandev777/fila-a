import type { ComponentProps } from 'react'

export const TextButton = (props: ComponentProps<'button'>) => (
  <button
    type="button"
    className="min-h-11 cursor-pointer font-semibold whitespace-nowrap underline underline-offset-4 transition-colors hover:decoration-velvet hover:decoration-3 disabled:pointer-events-none disabled:text-room-line aria-disabled:pointer-events-none aria-disabled:text-room-line"
    {...props}
  />
)
