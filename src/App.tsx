import { useAppUpdate } from './controllers/useAppUpdate'
import { useConnection } from './controllers/useConnection'
import { useInstall } from './controllers/useInstall'
import { useShop } from './controllers/useShop'
import { useTicketFile } from './controllers/useTicketFile'
import { concert } from './models/concert'
import { gatewayMode } from './models/gateway'
import { MAX_REQUESTS_PER_MINUTE } from './models/requestLimit'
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
  const ticketFile = useTicketFile()
  const shop = useShop()

  const { backstage, visitor, invite, inviter, selection, lastChosenSeat, seatView, checkout } = shop
  const { state, screen, deadline, cooldownSeconds, goTo } = checkout
  const { titleRef, rows, customer, payment, clipboard, isWaiting, leaveResult } = shop
  const { selectedSeats, seatNames, total } = selection
  const order = { titleRef, seatNames, total }
  const failure = 'kind' in state ? state.kind : undefined
  const [newestTicket] = visitor.tickets
  const changeSeats = () => goTo('seats')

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
          onSwitch={shop.switchVisitor}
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
          finder={shop.finder}
          view={seatView}
          listening={shop.listening}
          install={install}
          isOpening={shop.isOpening}
          onToggle={shop.toggleSeat}
          onPreview={shop.previewSeat}
          onContinue={shop.confirmSeats}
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
        curtain={shop.isReleased ? 1 : screen === 'pix' ? deadline.elapsed : 0}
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
          onResolve={(action) => void checkout.resolvePayment(action)}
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
          onCreatePayment={shop.createPayment}
        />
      )

    return (
      <CustomerPanel
        {...order}
        fields={shop.fields}
        onSubmit={shop.confirmCustomer}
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
        <BarButton aria-current={visitor.isOpen ? 'page' : undefined} onClick={shop.openTickets}>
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
          selectedIds={shop.selectedIds}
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
