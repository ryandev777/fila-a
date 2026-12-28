import type { Concert } from '../../models/concert'

export const ConcertHeader = ({ concert }: { concert: Concert }) => (
  <header className="px-5 pt-5 text-paper xl:p-0">
    <h1 className="mb-2 font-display text-display leading-none font-extrabold whitespace-nowrap text-light italic xl:mb-5 xl:whitespace-normal">
      {concert.name}
    </h1>
    <p>{concert.description}</p>
    <p>{concert.date}</p>
    <p>{concert.venue}</p>
  </header>
)
