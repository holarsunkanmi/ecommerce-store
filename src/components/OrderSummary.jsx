'use client'

import { money } from '@/lib/api'
import { SHIPPING_THRESHOLD } from '@/lib/cart'
import { useTotals } from '@/lib/cart'

export function OrderSummary({ express = false, children }) {
  const { subtotal, shipping, tax, total } = useTotals(express)
  const row = 'flex justify-between py-2'
  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl bg-slate-50 p-5 sm:p-6 dark:bg-slate-900">
      <h2 id="summary-heading" className="text-lg font-bold">
        Order summary
      </h2>
      <dl className="mt-4 divide-y divide-slate-200 text-sm dark:divide-slate-800">
        <div className={row}>
          <dt className="text-slate-700 dark:text-slate-300">Subtotal</dt>
          <dd className="font-medium">{money.format(subtotal)}</dd>
        </div>
        <div className={row}>
          <dt className="text-slate-700 dark:text-slate-300">Shipping{express ? ' (express)' : ''}</dt>
          <dd className="font-medium">{shipping === 0 ? 'Free' : money.format(shipping)}</dd>
        </div>
        <div className={row}>
          <dt className="text-slate-700 dark:text-slate-300">Estimated tax</dt>
          <dd className="font-medium">{money.format(tax)}</dd>
        </div>
        <div className={`${row} pt-3 text-base`}>
          <dt className="font-bold">Total</dt>
          <dd className="font-bold">{money.format(total)}</dd>
        </div>
      </dl>
      {!express && subtotal > 0 && subtotal < SHIPPING_THRESHOLD && (
        <p className="mt-3 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900 dark:bg-teal-950 dark:text-teal-100">
          Add {money.format(SHIPPING_THRESHOLD - subtotal)} more for free shipping.
        </p>
      )}
      {children}
    </section>
  )
}
