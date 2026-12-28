import { useCustomerForm } from './controllers/useCustomerForm'
import { useSeatSelection } from './controllers/useSeatSelection'
import { useStep } from './controllers/useStep'
import { concert } from './models/concert'
import { rows } from './models/seating'
import { CustomerPanel } from './views/customer/CustomerPanel'
import { ReviewPanel } from './views/review/ReviewPanel'
import { SeatingScreen } from './views/seating/SeatingScreen'
import { StageScreen } from './views/seating/StageScreen'

export const App = () => {
  const { step, titleRef, goTo } = useStep()
  const { toggle, preview, lastChosenSeat, ...selection } = useSeatSelection()
  const { customer, fields, submit } = useCustomerForm(() => goTo('review'))

  if (step === 'seats' || !lastChosenSeat)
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

  const order = {
    titleRef,
    seatNames: selection.seatNames,
    total: selection.total,
    onChangeSeats: () => goTo('seats'),
  }

  return (
    <StageScreen concertName={concert.name} seat={lastChosenSeat}>
      {step === 'review' && customer ? (
        <ReviewPanel
          {...order}
          concert={concert}
          seats={selection.selectedSeats}
          customer={customer}
          onChangeCustomer={() => goTo('customer')}
        />
      ) : (
        <CustomerPanel {...order} fields={fields} onSubmit={submit} />
      )}
    </StageScreen>
  )
}
