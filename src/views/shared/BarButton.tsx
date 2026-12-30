import type { ComponentProps } from 'react'

type BarButtonProps = ComponentProps<'button'> & { isLit?: boolean }

export const BarButton = ({ isLit = false, ...button }: BarButtonProps) => (
  <button
    type="button"
    className={`h-full cursor-pointer px-2 font-semibold whitespace-nowrap transition-colors focus-visible:-outline-offset-3 md:px-3 ${isLit ? 'bg-light text-night hover:bg-light-deep' : 'text-light hover:bg-room aria-[current]:bg-room'}`}
    {...button}
  />
)
