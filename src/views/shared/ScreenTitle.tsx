import type { ComponentProps } from 'react'

type ScreenTitleProps = ComponentProps<'h2'> & { level?: 'h1' | 'h2' }

export const ScreenTitle = ({ level: Heading = 'h2', ...props }: ScreenTitleProps) => (
  <Heading className="font-display text-xl leading-none font-extrabold italic" tabIndex={-1} {...props} />
)
