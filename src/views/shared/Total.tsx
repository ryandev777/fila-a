export const Total = ({ total }: { total: string }) => (
  <dl className="md:flex md:items-baseline md:justify-between md:gap-3">
    <dt className="max-md:hidden">Total</dt>
    <dd className="font-display text-lg leading-none font-extrabold italic md:text-xl">{total}</dd>
  </dl>
)
