import type { Ref } from 'react'
import type { Concert } from '../../models/concert'
import type { Customer } from '../../models/customer'
import type { Seat } from '../../models/seating'
import { StageView } from '../seating/StageView'
import { OrderFooter } from '../shared/OrderFooter'
import { ScreenTitle } from '../shared/ScreenTitle'
import { TextButton } from '../shared/TextButton'

type ReviewPanelProps = {
  titleRef: Ref<HTMLHeadingElement>
  concert: Concert
  seats: Seat[]
  seatNames: string
  total: string
  customer: Customer
  onChangeSeats: () => void
  onChangeCustomer: () => void
}

export const ReviewPanel = ({
  titleRef,
  concert,
  seats,
  seatNames,
  total,
  customer,
  onChangeSeats,
  onChangeCustomer,
}: ReviewPanelProps) => (
  <>
    <ScreenTitle ref={titleRef}>Confira o pedido</ScreenTitle>
    <div>
      <p>{concert.date}</p>
      <p>{concert.venue}</p>
    </div>
    <div>
      <ul>
        {seats.map((seat) => (
          <li key={seat.id} className="flex items-center gap-3 border-t border-mist py-2">
            <div className="aspect-8/5 w-20 shrink-0 overflow-hidden rounded-md">
              <StageView seat={seat} />
            </div>
            <div className="grow">
              <p className="font-semibold">
                Fila {seat.row}, lugar {seat.number}
              </p>
              <p className="text-sm">a {seat.distanceInMeters} metros do palco</p>
            </div>
            <p>{seat.price}</p>
          </li>
        ))}
      </ul>
      <TextButton onClick={onChangeSeats}>Trocar lugares</TextButton>
    </div>
    <div className="border-t border-mist pt-3 wrap-anywhere">
      <p className="font-semibold">{customer.name}</p>
      <p>{customer.email}</p>
      <p>{customer.phone}</p>
      <TextButton onClick={onChangeCustomer}>Alterar dados</TextButton>
    </div>
    <OrderFooter label={<span className="md:hidden">{seatNames}</span>} total={total} />
  </>
)
