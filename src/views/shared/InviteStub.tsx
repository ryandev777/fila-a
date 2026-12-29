import type { ReactNode } from 'react'

type InviteStubProps = { seatId: string; children: ReactNode }

export const InviteStub = ({ seatId, children }: InviteStubProps) => (
  <div className="stub grid grid-cols-[4.5rem_minmax(0,1fr)] items-center rounded-md text-night">
    <p className="text-center font-display text-xl leading-none font-extrabold italic">{seatId}</p>
    <div className="my-3 border-l-2 border-dashed border-room px-4 py-1">{children}</div>
  </div>
)
