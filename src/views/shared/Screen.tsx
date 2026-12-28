import type { ReactNode } from 'react'

export const Screen = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-stage flex-col md:grid md:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_clamp(26rem,40vw,34rem)]">
    {children}
  </div>
)
