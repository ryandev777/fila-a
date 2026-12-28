import type { Ref } from 'react'
import type { PaymentOutcome } from '../../models/payment'
import { Button } from '../shared/Button'
import { ScreenTitle } from '../shared/ScreenTitle'

type ResultPanelProps = {
  titleRef: Ref<HTMLHeadingElement>
  outcome: Exclude<PaymentOutcome, 'approved'>
  seatNames: string
  onReview: () => void
  onStartOver: () => void
}

const titles = {
  declined: 'Pix recusado',
  cancelled: 'Pedido cancelado',
  expired: 'O tempo acabou',
}

export const ResultPanel = ({ titleRef, outcome, seatNames, onReview, onStartOver }: ResultPanelProps) => (
  <>
    <ScreenTitle ref={titleRef}>{titles[outcome]}</ScreenTitle>
    {outcome === 'declined' ? (
      <>
        <p>{`Recusa simulada, nada foi cobrado. Seu pedido continua guardado: ${seatNames}.`}</p>
        <Button onClick={onReview}>Voltar ao pedido</Button>
      </>
    ) : (
      <>
        <p>{`De volta à venda: ${seatNames}. Nada foi cobrado, e seus dados continuam preenchidos.`}</p>
        <Button onClick={onStartOver}>Escolher lugares de novo</Button>
      </>
    )}
  </>
)
