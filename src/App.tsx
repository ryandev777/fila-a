import { useAppUpdate } from './controllers/useAppUpdate'
import { useBackButton } from './controllers/useBackButton'
import { useBackstage } from './controllers/useBackstage'
import { useCheckout } from './controllers/useCheckout'
import { useClipboard } from './controllers/useClipboard'
import { useConnection } from './controllers/useConnection'
import { useCustomerForm } from './controllers/useCustomerForm'
import { useInstall } from './controllers/useInstall'
import { useInvite } from './controllers/useInvite'
import { useListening } from './controllers/useListening'
import { useOpening } from './controllers/useOpening'
import { useScreenFocus } from './controllers/useScreenFocus'
import { useSeatFinder } from './controllers/useSeatFinder'
import { useSeatSelection } from './controllers/useSeatSelection'
import { useSeatView } from './controllers/useSeatView'
import { useTicketFile } from './controllers/useTicketFile'
import { useVisitor } from './controllers/useVisitor'
import { concert } from './models/concert'
import { gateway, gatewayMode } from './models/gateway'
import { MAX_REQUESTS_PER_MINUTE } from './models/requestLimit'
import type { Visitor } from './models/visitors'
import { Backstage } from './views/backstage/Backstage'
import { BackstageToggle } from './views/backstage/BackstageToggle'
import { CustomerPanel } from './views/customer/CustomerPanel'
import { PixPanel } from './views/pix/PixPanel'
import { ApprovedScreen } from './views/result/ApprovedScreen'
import { ResultPanel } from './views/result/ResultPanel'
import { ReviewPanel } from './views/review/ReviewPanel'
import { SeatingScreen } from './views/seating/SeatingScreen'
import { StageScreen } from './views/seating/StageScreen'
import { BarButton } from './views/shared/BarButton'
import { EnvironmentNotice } from './views/shared/EnvironmentNotice'
import { TopNotice } from './views/shared/TopNotice'
import { TicketsScreen } from './views/tickets/TicketsScreen'

export const App = () => {
  const connection = useConnection()
  const update = useAppUpdate()
  const install = useInstall()
  const backstage = useBackstage(gateway)
  const { received: invite, ...inviter } = useInvite()
  const visitor = useVisitor(invite)
  const { rows, toggle, choose, preview, startOver, lastChosenSeat, ...selection } = useSeatSelection(
    visitor.takenSeatIds,
    invite?.seatId,
  )
  const { reset: resetFinder, ...finder } = useSeatFinder(rows, choose)
  const { stop: stopListening, ...listening } = useListening(selection.previewSeat)
  const isOpening = useOpening()
  const selectedIds = selection.selectedSeats.map((seat) => seat.id)
  const { customer, fields, fill, submit } = useCustomerForm(visitor.contact)
  const checkout = useCheckout(backstage.gateway, (id) =>
    visitor.addPurchase({ id, concert, seatIds: selectedIds, holder: customer?.name ?? '' }),
  )
  const { state, screen, deadline, cooldownSeconds, goTo, createPayment, resolvePayment } = checkout
  const titleRef = useScreenFocus(visitor.isOpen ? 'tickets' : screen)
  const payment = 'payment' in state ? state.payment : undefined
  const clipboard = useClipboard(payment?.pixCode)

  const seatView = useSeatView({
    rows,
    seat: (screen !== 'seats' && lastChosenSeat) || selection.previewSeat,
    marks: { selectedIds, ownIds: visitor.ownSeatIds, hostIds: invite?.hostIds ?? [] },
    isReady: !isOpening,
  })

  const { selectedSeats, seatNames, total } = selection
  const order = { titleRef, seatNames, total }
  const failure = 'kind' in state ? state.kind : undefined
  const isReleased = state.status === 'cancelled' || state.status === 'expired'
  const isWaiting = state.status === 'creating' || state.status === 'processing'
  const changeSeats = () => goTo('seats')
  const leaveResult = () => {
    startOver()
    resetFinder()
    goTo('seats')
  }
  const openTickets = () => {
    stopListening()
    backstage.close()
    visitor.open()
  }
  const switchVisitor = ({ id, contact }: Visitor) => {
    visitor.switchTo(id)
    fill(contact)
    leaveResult()
  }
  const goBack = () => {
    if (seatView.isOpen) seatView.close()
    else if (backstage.isOpen) backstage.close()
    else if (visitor.isOpen) visitor.close()
    else if (isReleased || state.status === 'approved') leaveResult()
    else return checkout.goBack()
    return true
  }
  const layers = [visitor.isOpen, backstage.isOpen, seatView.isOpen].filter(Boolean).length
  useBackButton(checkout.depth + layers, goBack)

  const [newestTicket] = visitor.tickets
  const ticketFile = useTicketFile()

  const renderScreen = () => {
    if (visitor.isOpen)
      return (
        <TicketsScreen
          titleRef={titleRef}
          people={visitor.people}
          visitorId={visitor.visitorId}
          isLocked={screen === 'pix' || state.status === 'creating'}
          tickets={visitor.tickets}
          history={visitor.history}
          file={ticketFile}
          inviter={inviter}
          onSwitch={switchVisitor}
          onClose={visitor.close}
        />
      )

    if (screen === 'seats' || !lastChosenSeat)
      return (
        <SeatingScreen
          titleRef={titleRef}
          concert={concert}
          rows={rows}
          selection={selection}
          ownIds={visitor.ownSeatIds}
          invite={invite}
          isInviteOpen={!!invite && !visitor.takenSeatIds.includes(invite.seatId)}
          finder={finder}
          view={seatView}
          listening={listening}
          install={install}
          isOpening={isOpening}
          onToggle={toggle}
          onPreview={preview}
          onContinue={() => {
            stopListening()
            goTo('customer')
          }}
        />
      )

    if (state.status === 'approved' && newestTicket)
      return (
        <ApprovedScreen
          titleRef={titleRef}
          ticket={newestTicket}
          file={ticketFile}
          inviter={inviter}
          onStartOver={leaveResult}
        />
      )

    return (
      <StageScreen
        concertName={concert.name}
        seat={lastChosenSeat}
        theater={seatView.inlineTheater}
        isPlaying={isWaiting}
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
          isHeld={checkout.isPixHeld}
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
          onCreatePayment={() => void createPayment(selectedIds, customer)}
        />
      )

    return (
      <CustomerPanel
        {...order}
        fields={fields}
        onSubmit={submit(() => goTo('review'))}
        onChangeSeats={changeSeats}
      />
    )
  }

  return (
    <>
      <EnvironmentNotice
        mode={gatewayMode}
        notice={
          <TopNotice
            mode={gatewayMode}
            connection={connection}
            update={{ ...update, isReady: update.isReady && screen === 'seats' && !visitor.isOpen }}
          />
        }
      >
        <BarButton aria-current={visitor.isOpen ? 'page' : undefined} onClick={openTickets}>
          Ingressos
          {visitor.firstName && <span className="max-md:sr-only"> de {visitor.firstName}</span>}
        </BarButton>
        <BackstageToggle
          toggleRef={backstage.toggleRef}
          isOpen={backstage.isOpen}
          failure={backstage.failure}
          onToggle={backstage.toggle}
        />
      </EnvironmentNotice>
      {backstage.isOpen && (
        <Backstage
          panelRef={backstage.panelRef}
          mode={gatewayMode}
          rows={rows}
          selectedIds={selectedIds}
          isPlaying={isWaiting}
          failure={backstage.failure}
          onChoose={backstage.chooseFailure}
          calls={backstage.calls}
          maxRequests={MAX_REQUESTS_PER_MINUTE}
          onClose={backstage.close}
        />
      )}
      <div className="group/shop max-md:data-open:invisible" data-open={backstage.isOpen || undefined}>
        {renderScreen()}
      </div>
    </>
  )
}
