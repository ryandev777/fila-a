import { concert } from '../models/concert'
import { gateway } from '../models/gateway'
import type { Visitor } from '../models/visitors'
import { useBackButton } from './useBackButton'
import { useBackstage } from './useBackstage'
import { useCheckout } from './useCheckout'
import { useClipboard } from './useClipboard'
import { useCustomerForm } from './useCustomerForm'
import { useInvite } from './useInvite'
import { useListening } from './useListening'
import { useOpening } from './useOpening'
import { useScreenFocus } from './useScreenFocus'
import { useSeatFinder } from './useSeatFinder'
import { useSeatSelection } from './useSeatSelection'
import { useSeatView } from './useSeatView'
import { useVisitor } from './useVisitor'

export const useShop = () => {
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
  const { state, screen, goTo } = checkout
  const payment = 'payment' in state ? state.payment : undefined
  const clipboard = useClipboard(payment?.pixCode)
  const titleRef = useScreenFocus(visitor.isOpen ? 'tickets' : screen)

  const seatView = useSeatView({
    rows,
    seat: (screen !== 'seats' && lastChosenSeat) || selection.previewSeat,
    marks: { selectedIds, ownIds: visitor.ownSeatIds, hostIds: invite?.hostIds ?? [] },
    isReady: !isOpening,
  })

  const isReleased = state.status === 'cancelled' || state.status === 'expired'

  const leaveResult = () => {
    startOver()
    resetFinder()
    goTo('seats')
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

  return {
    backstage,
    invite,
    inviter,
    visitor,
    rows,
    selection,
    selectedIds,
    lastChosenSeat,
    finder,
    listening,
    isOpening,
    seatView,
    customer,
    fields,
    checkout,
    payment,
    clipboard,
    titleRef,
    isReleased,
    isWaiting: state.status === 'creating' || state.status === 'processing',
    toggleSeat: toggle,
    previewSeat: preview,
    leaveResult,

    confirmSeats: () => {
      stopListening()
      goTo('customer')
    },
    confirmCustomer: submit(() => goTo('review')),
    createPayment: () => {
      if (customer) void checkout.createPayment(selectedIds, customer)
    },

    openTickets: () => {
      stopListening()
      backstage.close()
      visitor.open()
    },
    switchVisitor: ({ id, contact }: Visitor) => {
      visitor.switchTo(id)
      fill(contact)
      leaveResult()
    },
  }
}
