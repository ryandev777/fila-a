import { z } from './zod'

const mobileNumber = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])9\d{8}$/

const nameCharacters = /^[\p{L}\p{M}'’. -]+$/u

export const customerLimits = { name: 80, email: 254, phone: 20 }

const onlyDigits = (value: string) => value.replace(/\D/g, '')

const normalizePhone = (value: string) => {
  const digits = onlyDigits(value)
  return digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits
}

export const formatPhone = (value: string) => {
  const digits = normalizePhone(value)
  const hasCountryCode = value.startsWith('+') && digits === onlyDigits(value)
  if (hasCountryCode) return value
  if (!digits) return ''

  const area = digits.slice(0, 2)
  const start = digits.slice(2, 7)
  const end = digits.slice(7, 11)
  if (!start) return `(${area}`
  return end ? `(${area}) ${start}-${end}` : `(${area}) ${start}`
}

export const maskPhone = (value: string, caret: number) => {
  const masked = formatPhone(value)
  const digitsBefore = onlyDigits(value.slice(0, caret)).length
  const afterDigit = [...masked.matchAll(/\d/g)].map(({ index }) => index + 1)
  return { masked, caret: digitsBefore === 0 ? 0 : (afterDigit[digitsBefore - 1] ?? masked.length) }
}

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'Escreva seu nome.', abort: true })
    .max(customerLimits.name, `Use até ${customerLimits.name} letras no nome.`)
    .regex(nameCharacters, 'Use só letras no nome.'),
  email: z
    .string()
    .trim()
    .max(customerLimits.email, `Use um e-mail de até ${customerLimits.email} caracteres.`)
    .pipe(z.email('Use o e-mail completo: nome@site.com.')),
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(mobileNumber, 'Escreva o DDD e os 9 números do celular.')),
})

export type CustomerFields = z.input<typeof customerSchema>
export type Customer = z.output<typeof customerSchema>
