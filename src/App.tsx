import { useCheckout } from './controllers/useCheckout'
import { useClipboard } from './controllers/useClipboard'
import { useCustomerForm } from './controllers/useCustomerForm'
import { useScreenFocus } from './controllers/useScreenFocus'
import { useSeatSelection } from './controllers/useSeatSelection'
import { concert } from './models/concert'
import { gateway, gatewayMode } from './models/gateway'
import { CustomerPanel } from './views/customer/CustomerPanel'
import { PixPanel } from './views/pix/PixPanel'
import { ApprovedScreen } from './views/result/ApprovedScreen'
import { ResultPanel } from './views/result/ResultPanel'
import { ReviewPanel } from './views/review/ReviewPanel'
import { SeatingScreen } from './views/seating/SeatingScreen'
import { StageScreen } from './views/seating/StageScreen'
import { EnvironmentNotice } from './views/shared/EnvironmentNotice'

export const App = () => {
  const { state, screen, deadline, cooldownSeconds, goTo, createPayment, resolvePayment } =
    useCheckout(gateway)
  const titleRef = useScreenFocus(screen)
  const { rows, toggle, preview, startOver, lastChosenSeat, ...selection } = useSeatSelection()
  const { customer, fields, submit } = useCustomerForm(() => goTo('review'))
  const payment = 'payment' in state ? state.payment : undefined
  const clipboard = useClipboard(payment?.pixCode)

  const { selectedSeats, seatNames, total } = selection
  const order = { titleRef, seatNames, total }
  const failure = 'kind' in state ? state.kind : undefined
  const changeSeats = () => goTo('seats')
  const leaveResult = () => {
    startOver(state.status === 'approved')
    goTo('seats')
  }

  const renderScreen = () => {
    if (screen === 'seats' || !lastChosenSeat)
      return (
        <SeatingScreen
          titleRef={titleRef}
          concert={concert}
          rows={rows}
          selection={selection}
          onToggle={toggle}
          onPreview={preview}
          onContinue={() => goTo('customer')}
        />
      )

    if (state.status === 'approved' && customer)
      return (
        <ApprovedScreen
          titleRef={titleRef}
          concert={concert}
          seat={lastChosenSeat}
          seatNames={seatNames}
          customerName={customer.name}
          onStartOver={leaveResult}
        />
      )

    const isReleased = state.status === 'cancelled' || state.status === 'expired'
    return (
      <StageScreen
        concertName={concert.name}
        seat={lastChosenSeat}
        isPlaying={state.status === 'creating' || state.status === 'processing'}
        curtain={isReleased ? 1 : screen === 'pix' ? deadline.elapsed : 0}
      >
        {renderPanel()}
      </StageScreen>
    )
  }

  const renderPanel = () => {
    if (state.status === 'declined' || state.status === 'cancelled' || state.status === 'expired')
      return (
        <ResultPanel
          titleRef={titleRef}
          outcome={state.status}
          seatNames={seatNames}
          onReview={() => goTo('review')}
          onStartOver={leaveResult}
        />
      )

    if (screen === 'pix' && payment)
      return (
        <PixPanel
          {...order}
          pixCode={payment.pixCode}
          deadline={deadline}
          copyStatus={clipboard.status}
          isProcessing={state.status === 'processing'}
          failure={failure}
          cooldownSeconds={cooldownSeconds}
          onCopy={() => void clipboard.copy()}
          onResolve={(action) => void resolvePayment(action)}
        />
      )

    if (screen === 'review' && customer)
      return (
        <ReviewPanel
          {...order}
          concert={concert}
          seats={selectedSeats}
          customer={customer}
          isCreating={state.status === 'creating'}
          failure={failure}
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
      {renderScreen()}
    </>
  )
}
