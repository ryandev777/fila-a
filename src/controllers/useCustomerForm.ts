import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import {
  customerSchema,
  formatPhone,
  maskPhone,
  type Customer,
  type CustomerFields,
} from '../models/customer'

export const useCustomerForm = (onValid: () => void) => {
  const [customer, setCustomer] = useState<Customer>()
  const { register, handleSubmit, setValue, formState } = useForm<CustomerFields, unknown, Customer>({
    resolver: zodResolver(customerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', phone: '' },
  })
  const { errors } = formState

  return {
    customer: customer && { ...customer, phone: formatPhone(customer.phone) },
    fields: {
      name: { ...register('name'), error: errors.name?.message },
      email: { ...register('email'), error: errors.email?.message },
      phone: {
        ...register('phone', {
          onChange: ({ target }: ChangeEvent<HTMLInputElement>) => {
            const { masked, caret } = maskPhone(target.value, target.selectionStart ?? Infinity)
            if (masked === target.value) return
            setValue('phone', masked)
            target.setSelectionRange(caret, caret)
          },
        }),
        error: errors.phone?.message,
      },
    },
    submit: handleSubmit((validCustomer) => {
      setCustomer(validCustomer)
      onValid()
    }),
  }
}
