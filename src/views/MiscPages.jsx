'use client'

import Link from 'next/link'
import { useSelector } from 'react-redux'
import { selectLastOrder } from '@/store/cartSlice'
import { money } from '@/lib/api'
import { CheckIcon } from '@/components/Icons'

export function ConfirmationPage() {
  const state = useSelector(selectLastOrder)
  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
        <CheckIcon width={32} height={32} />
      </span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight focus:outline-none">Thank you for your order!</h1>
      {state?.order ? (
        <p className="mt-3 text-slate-700 dark:text-slate-300">
          Your order number is <strong className="font-bold text-slate-900 dark:text-white">{state.order}</strong>
          {state.total !== undefined && (
            <>
              {' '}
              and your total was <strong className="font-bold text-slate-900 dark:text-white">{money.format(state.total)}</strong>
            </>
          )}
          .{state.email && <> A confirmation would be sent to {state.email}.</>}
        </p>
      ) : (
        <p className="mt-3 text-slate-700 dark:text-slate-300">Your order has been placed.</p>
      )}
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">This is a demo store, so nothing was charged and nothing will ship.</p>
      <Link href="/" className="mt-8 inline-block rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
        Continue shopping
      </Link>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300">404</p>
      <h1 className="mt-2 text-3xl font-bold focus:outline-none">Page not found</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Sorry, we couldn’t find the page you’re looking for.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
        Back to shop
      </Link>
    </div>
  )
}
