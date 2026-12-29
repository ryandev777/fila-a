import { concert, type Concert } from './concert'
import type { CustomerFields } from './customer'
import type { Invite } from './invite'
import { formatCents } from './money'
import { calculateTotalCents, describeRows, describeSeats, getSeat } from './seating'

export type Purchase = { id: string; concert: Concert; seatIds: string[]; holder: string }

export type Visitor = { id: string; name: string; contact: CustomerFields; purchases: Purchase[] }

const { venue, address, district, city } = concert

const trio: Concert = {
  name: 'Trio Sereno',
  description: 'Valsas para sopros.',
  date: 'Sábado, 14 de novembro de 2026, 20h',
  doors: 'Portas abrem às 19h',
  venue,
  address,
  district,
  city,
}

const regional: Concert = {
  name: 'Regional da Estação',
  description: 'Choro de rua, sentado.',
  date: 'Sexta, 18 de setembro de 2026, 20h30',
  doors: 'Portas abrem às 19h30',
  venue,
  address,
  district,
  city,
}

export const guest: Visitor = {
  id: 'sem-conta',
  name: 'Sem conta',
  contact: { name: '', email: '', phone: '' },
  purchases: [],
}

export const visitors: Visitor[] = [
  {
    id: 'rita',
    name: 'Rita Prado',
    contact: { name: 'Rita Prado', email: 'rita@exemplo.com', phone: '(11) 91234-5678' },
    purchases: [
      { id: 'payments_5b0e7d214d22f835', concert, seatIds: ['D3', 'D4'], holder: 'Rita Prado' },
      { id: 'payments_1f93c6aa70be4419', concert: trio, seatIds: ['B2', 'B3'], holder: 'Rita Prado' },
      { id: 'payments_c2287e5d9a01f6b3', concert: regional, seatIds: ['G5'], holder: 'Rita Prado' },
    ],
  },
  {
    id: 'caio',
    name: 'Caio Menezes',
    contact: { name: 'Caio Menezes', email: 'caio@exemplo.com', phone: '(21) 98888-1203' },
    purchases: [
      { id: 'payments_8a4d02fe6c97b15e', concert, seatIds: ['A2', 'A3'], holder: 'Caio Menezes' },
      { id: 'payments_e07b3395d1c84a62', concert: regional, seatIds: ['E1', 'E2'], holder: 'Caio Menezes' },
    ],
  },
  {
    id: 'lia',
    name: 'Lia Fontes',
    contact: { name: 'Lia Fontes', email: 'lia@exemplo.com', phone: '(31) 97777-4410' },
    purchases: [{ id: 'payments_3dd6f81b25e09c7a', concert: trio, seatIds: ['H3'], holder: 'Lia Fontes' }],
  },
  guest,
]

export const isUpcoming = (purchase: Purchase) => purchase.concert === concert

const upcomingSeatIds = ({ purchases }: Visitor) =>
  purchases.filter(isUpcoming).flatMap((purchase) => purchase.seatIds)

export const boughtSeatIds = (people: Visitor[]) => people.flatMap(upcomingSeatIds)

export const addPurchase = (people: Visitor[], visitorId: string, purchase: Purchase) =>
  people.map((visitor) =>
    visitor.id === visitorId ? { ...visitor, purchases: [purchase, ...visitor.purchases] } : visitor,
  )

export const describePurchase = ({ id, concert, seatIds, holder }: Purchase) => {
  const code = id.slice(-8).toUpperCase()
  const seatNames = describeSeats(seatIds)
  return {
    id,
    code,
    concert,
    seat: getSeat(seatIds.at(-1) ?? ''),
    seatNames,
    seatDetails: describeRows(seatIds),
    total: formatCents(calculateTotalCents(seatIds)),
    holder,
    qrCode: [
      'Fila A, ingresso de demonstração',
      concert.name,
      concert.date,
      concert.venue,
      seatNames,
      `Código ${code}`,
    ].join('\n'),
  }
}

export type TicketDetails = ReturnType<typeof describePurchase> & { invite?: Invite | undefined }
