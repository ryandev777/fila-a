import { startTransition, useState } from 'react'
import { createInvite, type Invite } from '../models/invite'
import {
  addPurchase,
  boughtSeatIds,
  describePurchase,
  guest,
  isUpcoming,
  visitors,
  type Purchase,
} from '../models/visitors'

const [firstVisitor = guest] = visitors

export const useVisitor = (invite: Invite | undefined) => {
  const [people, setPeople] = useState(visitors)
  const [visitorId, setVisitorId] = useState((invite ? guest : firstVisitor).id)
  const [isOpen, setIsOpen] = useState(false)
  const current = people.find((visitor) => visitor.id === visitorId) ?? guest
  const takenSeatIds = [...boughtSeatIds(people), ...(invite?.hostIds ?? [])]

  return {
    people,
    visitorId,
    firstName: current.contact.name.split(' ')[0],
    contact: current.contact,
    tickets: current.purchases.filter(isUpcoming).map((purchase) => ({
      ...describePurchase(purchase),
      invite: createInvite(purchase.seatIds, takenSeatIds),
    })),
    history: current.purchases.filter((purchase) => !isUpcoming(purchase)).map(describePurchase),
    ownSeatIds: boughtSeatIds([current]),
    takenSeatIds,
    isOpen,
    open: () => startTransition(() => setIsOpen(true)),
    close: () => startTransition(() => setIsOpen(false)),
    switchTo: setVisitorId,
    addPurchase: (purchase: Purchase) => setPeople((previous) => addPurchase(previous, visitorId, purchase)),
  }
}
