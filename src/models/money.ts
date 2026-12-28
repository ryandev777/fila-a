const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  trailingZeroDisplay: 'stripIfInteger',
})

export const formatCents = (cents: number) => currency.format(cents / 100)

export const centsToAmount = (cents: number) => cents / 100

export const amountToCents = (amount: number) => Math.round(amount * 100)
