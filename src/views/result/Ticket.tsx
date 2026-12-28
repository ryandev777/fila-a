import type { Concert } from '../../models/concert'
import type { Seat } from '../../models/seating'
import { StagePoster } from '../seating/StagePoster'

type TicketProps = { concert: Concert; seat: Seat; seatNames: string; customerName: string }

const hole = 'absolute -top-3 size-6 rounded-full bg-room'

export const Ticket = ({ concert, seat, seatNames, customerName }: TicketProps) => (
  <article
    className="grid overflow-hidden rounded-md bg-paper text-night md:grid-cols-[minmax(0,1fr)_16rem]"
    aria-label="Ingresso"
  >
    <StagePoster className="aspect-4/3" concertName={concert.name} seat={seat} />
    <div className="flex flex-col justify-between gap-5 p-5">
      <div>
        <p className="font-display text-lg leading-tight font-extrabold italic">{concert.date}</p>
        <p className="mt-2">{concert.venue}</p>
      </div>
      <p className="font-semibold wrap-anywhere">{customerName}</p>
    </div>
    <div className="relative flex flex-wrap items-end justify-between gap-2 border-t-2 border-dashed border-room bg-light p-5 md:col-span-2">
      <span className={`${hole} -left-3`} />
      <span className={`${hole} -right-3`} />
      <p className="font-display text-display leading-none font-extrabold italic">{seatNames}</p>
      <p className="text-sm">Ingresso de demonstração, não vale entrada</p>
    </div>
  </article>
)
