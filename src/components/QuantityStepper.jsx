'use client'

import { useId } from 'react'
import { MinusIcon, PlusIcon } from '@/components/Icons'

export function QuantityStepper({ label, value, min, max, onChange, hideLabel }) {
  const id = useId()
  const btn =
    'inline-flex h-11 w-11 items-center justify-center text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400 dark:text-slate-200 dark:hover:bg-slate-800 dark:disabled:text-slate-600'
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1 block text-sm font-semibold text-slate-800 dark:text-slate-200'}>
        {label}
      </label>
      <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
        <button
          type="button"
          className={btn}
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <MinusIcon width={16} height={16} />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value)
            if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)))
          }}
          className="h-11 w-14 border-x border-slate-300 bg-transparent text-center font-semibold [appearance:textfield] dark:border-slate-600 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          className={btn}
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <PlusIcon width={16} height={16} />
        </button>
      </div>
    </div>
  )
}
