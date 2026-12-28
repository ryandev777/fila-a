import type { Ref } from 'react'
import { OrderFooter } from '../shared/OrderFooter'
import { ScreenTitle } from '../shared/ScreenTitle'

type PixPanelProps = {
  titleRef: Ref<HTMLHeadingElement>
  pixCode: string
  seatNames: string
  total: string
}

export const PixPanel = ({ titleRef, pixCode, seatNames, total }: PixPanelProps) => (
  <>
    <ScreenTitle ref={titleRef}>Pague com Pix</ScreenTitle>
    <p>Código de teste: o app do banco não aceita.</p>
    <p className="rounded-md bg-mist p-3 wrap-anywhere">{pixCode}</p>
    <OrderFooter label={seatNames} total={total} />
  </>
)
