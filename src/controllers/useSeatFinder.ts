import { useState } from 'react'
import { formatCents } from '../models/money'
import { findSeatsTogether, seatPriceRange } from '../models/seatFinder'
import { MAX_SEATS, type Row } from '../models/seating'

const firstSearch = { count: undefined, seatBudgetCents: seatPriceRange.max, option: 0 }

type Search = { count: number | undefined; seatBudgetCents: number; option: number }

export const useSeatFinder = (rows: Row[], onFind: (seatIds: string[]) => void) => {
  const [search, setSearch] = useState<Search>(firstSearch)
  const { count, seatBudgetCents, option } = search
  const optionsFor = (wanted: Search) =>
    wanted.count ? findSeatsTogether(rows, wanted.count, wanted.seatBudgetCents) : []
  const options = optionsFor(search)

  const look = (change: Partial<Search>) => {
    const next = { ...search, option: 0, ...change }
    setSearch(next)
    if (next.count) onFind(optionsFor(next)[next.option] ?? [])
  }

  return {
    count,
    maxCount: MAX_SEATS,
    seatBudgetCents,
    priceRange: seatPriceRange,
    budget: formatCents((count ?? 1) * seatBudgetCents),
    hasOthers: options.length > 1,
    isEmpty: count !== undefined && options.length === 0,
    onCount: (wanted: number) => look({ count: wanted }),
    onBudget: (cents: number) => look({ seatBudgetCents: cents }),
    onNext: () => look({ option: (option + 1) % options.length }),
    reset: () => setSearch(firstSearch),
  }
}
