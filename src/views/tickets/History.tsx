import type { TicketDetails } from '../../models/visitors'

export const History = ({ purchases }: { purchases: TicketDetails[] }) => (
  <section className="xl:col-start-2 xl:row-start-3">
    <h2 className="font-semibold">Shows que já passaram</h2>
    <ol className="mt-3 grid gap-3" aria-label="Shows que já passaram">
      {purchases.map(({ id, concert, seatNames, total }) => (
        <li key={id} className="flex overflow-hidden rounded-md bg-room-far">
          <p className="grid w-20 shrink-0 place-items-center border-r-2 border-dashed border-room bg-light-deep p-2 text-center font-display text-lg leading-none font-extrabold text-night italic">
            {seatNames}
          </p>
          <div className="grow p-3">
            <p className="font-semibold">{concert.name}</p>
            <p className="text-sm">{concert.date}</p>
            <p className="mt-1 text-sm font-semibold">{total}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
)
