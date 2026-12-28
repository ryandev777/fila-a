import type { ComponentProps } from 'react'

export const TextButton = (props: ComponentProps<'button'>) => (
  <button
    type="button"
    className="min-h-11 cursor-pointer font-semibold underline underline-offset-4 transition-colors hover:text-velvet-deep disabled:pointer-events-none disabled:text-room-line aria-disabled:pointer-events-none aria-disabled:text-room-line"
    {...props}
  />
)
