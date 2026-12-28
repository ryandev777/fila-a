import { z } from './zod'

const mobileNumber =
  /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])9\d{8}$/

const normalizePhone = (value: string) => {
  const digits = value.replace(/\D/g, '')
  return digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits
}

export const formatPhone = (value: string) => {
  const digits = normalizePhone(value)
  if (digits.length !== 11) return value
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Escreva seu nome.').max(80, 'Use até 80 letras no nome.'),
  email: z.string().trim().pipe(z.email('Use o e-mail completo: nome@site.com.')),
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(mobileNumber, 'Escreva o DDD e os 9 números do celular.')),
})

export type CustomerFields = z.input<typeof customerSchema>
export type Customer = z.output<typeof customerSchema>
