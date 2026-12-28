import type { Ref } from 'react'
import type { Concert } from '../../models/concert'
import type { Customer } from '../../models/customer'
import type { GatewayErrorKind } from '../../models/gateway/errors'
import type { Seat } from '../../models/seating'
import { StageView } from '../seating/StageView'
import { Button } from '../shared/Button'
import { FailureNotice } from '../shared/FailureNotice'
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
  isCreating: boolean
  failure: GatewayErrorKind | undefined
  cooldownSeconds: number
  onChangeSeats: () => void
  onChangeCustomer: () => void
  onCreatePayment: () => void
}

const describeAction = (failure: GatewayErrorKind | undefined, cooldownSeconds: number) => {
  if (cooldownSeconds > 0) return `Espere ${cooldownSeconds} s`
  if (!failure) return 'Gerar Pix'
  return failure === 'timeout' || failure === 'network' ? 'Gerar outro Pix' : 'Tentar de novo'
}

export const ReviewPanel = ({
  titleRef,
  concert,
  seats,
  seatNames,
  total,
  customer,
  isCreating,
  failure,
  cooldownSeconds,
  onChangeSeats,
  onChangeCustomer,
  onCreatePayment,
}: ReviewPanelProps) => (
  <>
    <ScreenTitle ref={titleRef}>Confira o pedido</ScreenTitle>
    <div>
      <p>{concert.date}</p>
      <p>{concert.venue}</p>
      <p className="text-sm">
        {concert.address}, {concert.district}, {concert.city}
      </p>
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
      <TextButton disabled={isCreating} onClick={onChangeSeats}>
        Trocar lugares
      </TextButton>
    </div>
    <div className="border-t border-mist pt-3 wrap-anywhere">
      <p className="font-semibold">{customer.name}</p>
      <p>{customer.email}</p>
      <p>{customer.phone}</p>
      <TextButton disabled={isCreating} onClick={onChangeCustomer}>
        Alterar dados
      </TextButton>
    </div>
    <OrderFooter
      label={<span className="md:hidden">{seatNames}</span>}
      total={total}
      notice={failure && <FailureNotice kind={failure} />}
    >
      <Button aria-disabled={isCreating || cooldownSeconds > 0} onClick={onCreatePayment}>
        {isCreating ? 'Gerando o Pix' : describeAction(failure, cooldownSeconds)}
      </Button>
    </OrderFooter>
    <p role="status" className="sr-only">
      {isCreating && 'Gerando o Pix.'}
    </p>
  </>
)
