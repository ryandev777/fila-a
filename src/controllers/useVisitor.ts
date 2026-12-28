import { startTransition, useState } from 'react'
import {
  addPurchase,
  boughtSeatIds,
  describePurchase,
  isUpcoming,
  visitors,
  type Purchase,
} from '../models/visitors'

const [firstVisitor] = visitors

export const useVisitor = () => {
  const [people, setPeople] = useState(visitors)
  const [visitorId, setVisitorId] = useState(firstVisitor?.id ?? '')
  const [isOpen, setIsOpen] = useState(false)
  const current = people.filter((visitor) => visitor.id === visitorId)
  const purchases = current.flatMap((visitor) => visitor.purchases)

  return {
    people,
    visitorId,
    firstName: current[0]?.contact.name.split(' ')[0],
    contact: current[0]?.contact ?? { name: '', email: '', phone: '' },
    tickets: purchases.filter(isUpcoming).map(describePurchase),
    history: purchases.filter((purchase) => !isUpcoming(purchase)).map(describePurchase),
    ownSeatIds: boughtSeatIds(current),
    boughtSeatIds: boughtSeatIds(people),
    isOpen,
    open: () => startTransition(() => setIsOpen(true)),
    close: () => startTransition(() => setIsOpen(false)),
    switchTo: setVisitorId,
    addPurchase: (purchase: Purchase) => setPeople((previous) => addPurchase(previous, visitorId, purchase)),
  }
}
