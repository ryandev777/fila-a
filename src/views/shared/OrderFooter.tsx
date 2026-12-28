import type { ReactNode } from 'react'
import type { GatewayErrorKind } from '../../models/gateway/errors'
import { FailureNotice } from './FailureNotice'
import { Total } from './Total'

type OrderFooterProps = {
  label: ReactNode
  total: string
  failure?: GatewayErrorKind | undefined
  children?: ReactNode
}

export const OrderFooter = ({ label, total, failure, children }: OrderFooterProps) => (
  <div className="sticky bottom-0 -mx-5 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-mist bg-paper px-5 py-3 md:static md:mx-0 md:flex-col md:flex-nowrap md:items-stretch md:border-0 md:p-0">
    {failure && <FailureNotice kind={failure} />}
    <div>
      <p className="font-semibold max-md:text-sm">{label}</p>
      <Total total={total} />
    </div>
    {children}
  </div>
)
