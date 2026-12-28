import { useCheckout } from './controllers/useCheckout'
import { useCustomerForm } from './controllers/useCustomerForm'
import { useScreenFocus } from './controllers/useScreenFocus'
import { useSeatSelection } from './controllers/useSeatSelection'
import { concert } from './models/concert'
import { gateway, gatewayMode } from './models/gateway'
import { rows } from './models/seating'
import { CustomerPanel } from './views/customer/CustomerPanel'
import { PixPanel } from './views/pix/PixPanel'
import { ReviewPanel } from './views/review/ReviewPanel'
import { SeatingScreen } from './views/seating/SeatingScreen'
import { StageScreen } from './views/seating/StageScreen'
import { EnvironmentNotice } from './views/shared/EnvironmentNotice'

export const App = () => {
  const { state, screen, cooldownSeconds, goTo, createPayment } = useCheckout(gateway)
  const titleRef = useScreenFocus(screen)
  const { toggle, preview, lastChosenSeat, ...selection } = useSeatSelection()
  const { customer, fields, submit } = useCustomerForm(() => goTo('review'))

  const { selectedSeats, seatNames, total } = selection
  const order = { titleRef, seatNames, total }
  const changeSeats = () => goTo('seats')

  const renderPanel = () => {
    if (state.status === 'awaiting') return <PixPanel {...order} pixCode={state.payment.pixCode} />

    if (screen === 'review' && customer)
      return (
        <ReviewPanel
          {...order}
          concert={concert}
          seats={selectedSeats}
          customer={customer}
          isCreating={state.status === 'creating'}
          failure={'kind' in state ? state.kind : undefined}
          cooldownSeconds={cooldownSeconds}
          onChangeSeats={changeSeats}
          onChangeCustomer={() => goTo('customer')}
          onCreatePayment={() =>
            void createPayment(
              selectedSeats.map((seat) => seat.id),
              customer,
            )
          }
        />
      )

    return <CustomerPanel {...order} fields={fields} onSubmit={submit} onChangeSeats={changeSeats} />
  }

  return (
    <>
      <EnvironmentNotice mode={gatewayMode} />
      {screen === 'seats' || !lastChosenSeat ? (
        <SeatingScreen
          titleRef={titleRef}
          concert={concert}
          rows={rows}
          selection={selection}
          onToggle={toggle}
          onPreview={preview}
          onContinue={() => goTo('customer')}
        />
      ) : (
        <StageScreen
          concertName={concert.name}
          seat={lastChosenSeat}
          isPlaying={state.status === 'creating'}
        >
          {renderPanel()}
        </StageScreen>
      )}
    </>
  )
}
