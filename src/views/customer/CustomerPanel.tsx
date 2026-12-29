import type { Ref, SubmitEventHandler } from 'react'
import { Button } from '../shared/Button'
import { OrderFooter } from '../shared/OrderFooter'
import { ScreenTitle } from '../shared/ScreenTitle'
import { TextButton } from '../shared/TextButton'
import { TextField, type TextFieldProps } from './TextField'

type CustomerPanelProps = {
  titleRef: Ref<HTMLHeadingElement>
  fields: Record<'name' | 'email' | 'phone', TextFieldProps>
  seatNames: string
  total: string
  onSubmit: SubmitEventHandler<HTMLFormElement>
  onChangeSeats: () => void
}

export const CustomerPanel = ({
  titleRef,
  fields,
  seatNames,
  total,
  onSubmit,
  onChangeSeats,
}: CustomerPanelProps) => (
  <form className="flex grow flex-col gap-3" method="dialog" noValidate onSubmit={onSubmit}>
    <div className="flex items-center justify-between gap-3">
      <ScreenTitle ref={titleRef}>Seus dados</ScreenTitle>
      <TextButton onClick={onChangeSeats}>Trocar lugares</TextButton>
    </div>
    <p>Este site é uma demonstração: pode inventar os dados.</p>
    <div className="mt-2 grid gap-2">
      <TextField label="Nome" autoComplete="name" {...fields.name} />
      <TextField label="E-mail" type="email" autoComplete="email" {...fields.email} />
      <TextField label="Celular com DDD" type="tel" autoComplete="tel" {...fields.phone} />
    </div>
    <OrderFooter label={seatNames} total={total}>
      <Button type="submit">Revisar pedido</Button>
    </OrderFooter>
  </form>
)
