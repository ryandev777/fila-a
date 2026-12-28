import type { ComponentProps } from 'react'

export const ScreenTitle = (props: ComponentProps<'h2'>) => (
  <h2 className="font-display text-xl leading-none font-extrabold italic" tabIndex={-1} {...props} />
)
