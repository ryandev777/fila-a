import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SeatFinder } from './SeatFinder'

it('explica o que fazer quando não há lugares juntos pelo valor', () => {
  render(
    <SeatFinder
      count={5}
      maxCount={5}
      seatBudgetCents={5000}
      priceRange={{ min: 5000, max: 9000 }}
      budget="R$ 250"
      hasOthers={false}
      isEmpty
      onCount={vi.fn()}
      onBudget={vi.fn()}
      onNext={vi.fn()}
    />,
  )
  expect(screen.getByText(/Aumente o valor ou diminua o grupo/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Ver outra opção' })).toBeNull()
})
