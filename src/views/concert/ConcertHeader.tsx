import type { ReactNode, Ref } from 'react'
import type { Concert } from '../../models/concert'
import { ConcertName } from './ConcertName'

type ConcertHeaderProps = { concert: Concert; titleRef: Ref<HTMLHeadingElement>; children?: ReactNode }

export const ConcertHeader = ({ concert, titleRef, children }: ConcertHeaderProps) => (
  <header className="px-5 pt-5 text-paper xl:p-0">
    <ConcertName ref={titleRef}>{concert.name}</ConcertName>
    <p className="mt-2 xl:mt-5">{concert.description}</p>
    <p>{concert.date}</p>
    <p>{concert.venue}</p>
    {children}
  </header>
)
