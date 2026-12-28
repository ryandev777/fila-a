import type { ComponentProps } from 'react'

export const ConcertName = (props: ComponentProps<'h1'>) => (
  <h1
    className="font-display text-display leading-none font-extrabold whitespace-nowrap text-light italic xl:whitespace-normal"
    tabIndex={-1}
    {...props}
  />
)
