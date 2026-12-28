import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  customerLimits,
  customerSchema,
  formatPhone,
  maskPhone,
  type Customer,
  type CustomerFields,
} from '../models/customer'

const NEAR_LIMIT = 0.9

const limitField = (value: string, maxLength: number) => ({
  maxLength,
  counter: value.length >= maxLength * NEAR_LIMIT ? `${value.length} de ${maxLength}` : undefined,
})

export const useCustomerForm = (initial: CustomerFields) => {
  const [customer, setCustomer] = useState<Customer>()
  const { register, control, handleSubmit, setValue, reset, formState } = useForm<
    CustomerFields,
    unknown,
    Customer
  >({
    resolver: zodResolver(customerSchema),
    mode: 'onTouched',
    defaultValues: initial,
  })
  const { errors } = formState
  const [name, email, phone] = useWatch({ control, name: ['name', 'email', 'phone'] })

  return {
    customer: customer && { ...customer, phone: formatPhone(customer.phone) },
    fields: {
      name: { ...register('name'), ...limitField(name, customerLimits.name), error: errors.name?.message },
      email: {
        ...register('email'),
        ...limitField(email, customerLimits.email),
        error: errors.email?.message,
      },
      phone: {
        ...register('phone', {
          onChange: ({ target }: ChangeEvent<HTMLInputElement>) => {
            const { masked, caret } = maskPhone(target.value, target.selectionStart ?? Infinity)
            if (masked === target.value) return
            setValue('phone', masked)
            target.setSelectionRange(caret, caret)
          },
        }),
        ...limitField(phone, customerLimits.phone),
        error: errors.phone?.message,
      },
    },
    fill: (contact: CustomerFields) => reset(contact),
    submit: (onValid: () => void) =>
      handleSubmit((validCustomer) => {
        setCustomer(validCustomer)
        onValid()
      }),
  }
}
