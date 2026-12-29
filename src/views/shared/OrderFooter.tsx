import type { ReactNode } from 'react'
import { Total } from './Total'

type OrderFooterProps = {
  label: ReactNode
  total: string
  notice?: ReactNode
  children?: ReactNode
}

export const OrderFooter = ({ label, total, notice, children }: OrderFooterProps) => (
  <div className="sticky bottom-0 -mx-5 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-mist bg-paper px-5 pt-3 pb-bar-bottom md:mx-0 md:px-0 md:tall:flex-col md:tall:flex-nowrap md:tall:items-stretch">
    {notice}
    <div>
      <p className="font-semibold max-md:text-sm">{label}</p>
      <Total total={total} />
    </div>
    {children}
  </div>
)
