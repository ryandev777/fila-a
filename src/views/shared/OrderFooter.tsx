import type { ReactNode } from 'react'
import { Total } from './Total'

type OrderFooterProps = { label: ReactNode; total: string; children?: ReactNode }

export const OrderFooter = ({ label, total, children }: OrderFooterProps) => (
  <div className="sticky bottom-0 -mx-5 mt-auto flex items-center justify-between gap-3 border-t border-mist bg-paper px-5 py-3 md:static md:mx-0 md:flex-col md:items-stretch md:border-0 md:p-0">
    <div>
      <p className="font-semibold max-md:text-sm">{label}</p>
      <Total total={total} />
    </div>
    {children}
  </div>
)
