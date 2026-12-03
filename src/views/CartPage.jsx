'use client'

import Image from 'next/image'
import Link from 'next/link'
import { money } from '@/lib/api'
import { useCart } from '@/lib/cart'
import { OrderSummary } from '@/components/OrderSummary'
import { QuantityStepper } from '@/components/QuantityStepper'
import { BagIcon, TrashIcon } from '@/components/Icons'

export function CartPage() {
  const { items, count, setQuantity, remove } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <BagIcon width={48} height={48} className="mx-auto text-slate-400" />
        <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Find something you love and it will show up here.</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
          Continue shopping
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight focus:outline-none">
        Your cart{' '}
        <span className="text-lg font-medium text-slate-600 dark:text-slate-400">
          ({count} {count === 1 ? 'item' : 'items'})
        </span>
      </h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <ul
          className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800"
          aria-label="Items in your cart"
        >
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 py-5">
              <Image
                src={item.thumbnail}
                alt=""
                width={96}
                height={96}
                className="h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-contain p-2 dark:bg-slate-800"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="font-semibold">
                    <Link href={`/product/${item.id}`} className="hover:underline">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{money.format(item.price)} each</p>
                </div>
                <div className="flex items-end gap-3 sm:flex-col sm:items-end">
                  <QuantityStepper
                    label={`Quantity of ${item.title}`}
                    hideLabel
                    value={item.quantity}
                    min={1}
                    max={item.stock}
                    onChange={(n) => setQuantity(item.id, n)}
                  />
                  <div className="flex items-center gap-2">
                    <p className="font-bold">
                      <span className="sr-only">Line total: </span>
                      {money.format(item.price * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        remove(item.id)
                        requestAnimationFrame(() => document.querySelector('main h1')?.focus())
                      }}
                      aria-label={`Remove ${item.title} from cart`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-300 dark:hover:bg-rose-950 dark:hover:text-rose-300"
                    >
                      <TrashIcon width={18} height={18} />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="lg:sticky lg:top-24">
          <OrderSummary>
            <Link
              href="/checkout"
              className="mt-5 block rounded-lg bg-teal-700 px-5 py-3 text-center font-semibold text-white hover:bg-teal-800"
            >
              Go to checkout
            </Link>
            <Link href="/" className="mt-3 block text-center text-sm font-semibold text-teal-800 hover:underline dark:text-teal-300">
              Continue shopping
            </Link>
          </OrderSummary>
        </div>
      </div>
    </>
  )
}
