'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { orderPlaced } from '@/store/cartSlice'
import { money } from '@/lib/api'
import { OrderSummary } from '@/components/OrderSummary'
import { useCart, useTotals } from '@/lib/cart'

const LABELS = {
  email: 'Email address',
  fullName: 'Full name',
  address: 'Street address',
  city: 'City',
  region: 'State / region',
  postalCode: 'Postal code',
  country: 'Country',
  delivery: 'Delivery method',
  cardName: 'Name on card',
  cardNumber: 'Card number',
  expiry: 'Expiry date (MM/YY)',
  cvc: 'Security code (CVC)',
}

function validate(f) {
  const e = {}
  if (!f.email.trim()) e.email = 'Enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter an email address in the format name@example.com.'
  if (!f.fullName.trim()) e.fullName = 'Enter your full name.'
  if (!f.address.trim()) e.address = 'Enter your street address.'
  if (!f.city.trim()) e.city = 'Enter your city.'
  if (!f.postalCode.trim()) e.postalCode = 'Enter your postal code.'
  if (!f.country) e.country = 'Select your country.'
  if (!f.cardName.trim()) e.cardName = 'Enter the name shown on your card.'
  const digits = f.cardNumber.replace(/\s/g, '')
  if (!digits) e.cardNumber = 'Enter your card number.'
  else if (!/^\d{16}$/.test(digits)) e.cardNumber = 'Card number must be 16 digits.'
  const m = f.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/)
  if (!f.expiry.trim()) e.expiry = 'Enter the expiry date.'
  else if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) e.expiry = 'Enter the expiry date as MM/YY, for example 08/28.'
  else {
    const now = new Date()
    const exp = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59)
    if (exp < now) e.expiry = 'This card has expired. Use a different card.'
  }
  if (!f.cvc.trim()) e.cvc = 'Enter the security code.'
  else if (!/^\d{3,4}$/.test(f.cvc.trim())) e.cvc = 'Security code must be 3 or 4 digits.'
  return e
}

const input =
  'mt-1 block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 shadow-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 aria-[invalid=true]:border-rose-600 aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-rose-600 dark:aria-[invalid=true]:border-rose-400'

export function CheckoutPage() {
  const { items, hydrated } = useCart()
  const router = useRouter()
  const dispatch = useDispatch()
  const summaryRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})
  const [f, setF] = useState({
    email: '',
    fullName: '',
    address: '',
    city: '',
    region: '',
    postalCode: '',
    country: '',
    delivery: 'standard',
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  })
  const { total } = useTotals(f.delivery === 'express')

  // Nothing to check out: send the shopper back to their (empty) cart.
  useEffect(() => {
    if (hydrated && items.length === 0 && !submitting) router.replace('/cart')
  }, [hydrated, items.length, submitting, router])
  if (!hydrated || (items.length === 0 && !submitting)) return <p role="status">Loading checkout…</p>

  function set(key, value) {
    const next = { ...f, [key]: value }
    setF(next)
    // After the first submit attempt, re-validate as the user fixes fields.
    if (submitted) setErrors(validate(next))
  }

  function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(f)
    setErrors(errs)
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setSubmitting(true)
    const order = `LM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    setTimeout(() => {
      dispatch(orderPlaced({ order, email: f.email.trim(), total }))
      router.push('/order-confirmed')
    }, 800)
  }

  const errorList = Object.entries(errors)

  function Field({ name, children, hint, className = '' }) {
    const id = `f-${name}`
    const err = errors[name]
    const describedBy = [hint ? `${id}-hint` : '', err ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
    return (
      <div className={className}>
        <label htmlFor={id} className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
          {LABELS[name]}
          {name === 'region' && <span className="font-normal text-slate-600 dark:text-slate-400"> (optional)</span>}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-slate-600 dark:text-slate-400">
            {hint}
          </p>
        )}
        {err && (
          <p id={`${id}-error`} className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-300">
            <span className="sr-only">Error: </span>
            {err}
          </p>
        )}
        {children({ id, 'aria-invalid': err ? true : undefined, 'aria-describedby': describedBy, className: input })}
      </div>
    )
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight focus:outline-none">Checkout</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        This is a demo. Please don’t enter real card details. Any 16 digits will work.
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <form onSubmit={onSubmit} noValidate className="space-y-8">
          {errorList.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              aria-labelledby="error-summary-title"
              className="rounded-2xl border-2 border-rose-600 bg-rose-50 p-5 dark:border-rose-400 dark:bg-rose-950"
            >
              <h2 id="error-summary-title" className="font-bold text-rose-900 dark:text-rose-100">
                There {errorList.length === 1 ? 'is 1 problem' : `are ${errorList.length} problems`} with your details
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {errorList.map(([k, msg]) => (
                  <li key={k}>
                    <a
                      href={`#f-${k}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(`f-${k}`)?.focus()
                      }}
                      className="font-medium text-rose-800 underline underline-offset-2 dark:text-rose-200"
                    >
                      {msg}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <fieldset className="space-y-4">
            <legend className="mb-2 text-lg font-bold">Contact</legend>
            {Field({
              name: 'email',
              hint: 'We’ll send your receipt here.',
              children: (p) => (
                <input {...p} type="email" autoComplete="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
              ),
            })}
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-2 text-lg font-bold">Shipping address</legend>
            {Field({
              name: 'fullName',
              className: 'sm:col-span-2',
              children: (p) => (
                <input {...p} type="text" autoComplete="name" value={f.fullName} onChange={(e) => set('fullName', e.target.value)} />
              ),
            })}
            {Field({
              name: 'address',
              className: 'sm:col-span-2',
              children: (p) => (
                <input
                  {...p}
                  type="text"
                  autoComplete="street-address"
                  value={f.address}
                  onChange={(e) => set('address', e.target.value)}
                />
              ),
            })}
            {Field({
              name: 'city',
              children: (p) => (
                <input {...p} type="text" autoComplete="address-level2" value={f.city} onChange={(e) => set('city', e.target.value)} />
              ),
            })}
            {Field({
              name: 'region',
              children: (p) => (
                <input {...p} type="text" autoComplete="address-level1" value={f.region} onChange={(e) => set('region', e.target.value)} />
              ),
            })}
            {Field({
              name: 'postalCode',
              children: (p) => (
                <input
                  {...p}
                  type="text"
                  autoComplete="postal-code"
                  value={f.postalCode}
                  onChange={(e) => set('postalCode', e.target.value)}
                />
              ),
            })}
            {Field({
              name: 'country',
              children: (p) => (
                <select {...p} autoComplete="country-name" value={f.country} onChange={(e) => set('country', e.target.value)}>
                  <option value="">Select a country</option>
                  {['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'United Kingdom', 'United States', 'Canada', 'Germany', 'Other'].map(
                    (c) => (
                      <option key={c}>{c}</option>
                    ),
                  )}
                </select>
              ),
            })}
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-lg font-bold">Delivery method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['standard', 'Standard', '3–5 business days', 'Free over $50'],
                ['express', 'Express', '1–2 business days', money.format(14.99)],
              ].map(([v, t, d, price]) => (
                <label
                  key={v}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${f.delivery === v ? 'border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={v}
                    checked={f.delivery === v}
                    onChange={() => set('delivery', v)}
                    className="mt-1 h-4 w-4 accent-teal-700"
                  />
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-sm text-slate-700 dark:text-slate-300">
                      {d} · {price}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-2 text-lg font-bold">Payment</legend>
            {Field({
              name: 'cardName',
              className: 'sm:col-span-2',
              children: (p) => (
                <input {...p} type="text" autoComplete="cc-name" value={f.cardName} onChange={(e) => set('cardName', e.target.value)} />
              ),
            })}
            {Field({
              name: 'cardNumber',
              className: 'sm:col-span-2',
              children: (p) => (
                <input
                  {...p}
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={f.cardNumber}
                  onChange={(e) =>
                    set(
                      'cardNumber',
                      e.target.value
                        .replace(/[^\d]/g, '')
                        .slice(0, 16)
                        .replace(/(\d{4})(?=\d)/g, '$1 '),
                    )
                  }
                />
              ),
            })}
            {Field({
              name: 'expiry',
              children: (p) => (
                <input
                  {...p}
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={f.expiry}
                  onChange={(e) => set('expiry', e.target.value.slice(0, 5))}
                />
              ),
            })}
            {Field({
              name: 'cvc',
              children: (p) => (
                <input
                  {...p}
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={f.cvc}
                  onChange={(e) => set('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
                />
              ),
            })}
          </fieldset>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/cart" className="text-center font-semibold text-teal-800 hover:underline dark:text-teal-300">
              Back to cart
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:cursor-wait disabled:opacity-80"
            >
              {submitting ? 'Placing order…' : `Place order · ${money.format(total)}`}
            </button>
          </div>
        </form>

        <div className="lg:sticky lg:top-24">
          <OrderSummary express={f.delivery === 'express'}>
            <ul className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-slate-800" aria-label="Items">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span className="text-slate-700 dark:text-slate-300">
                    {i.title} × {i.quantity}
                  </span>
                  <span className="shrink-0 font-medium">{money.format(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
          </OrderSummary>
        </div>
      </div>
    </>
  )
}
