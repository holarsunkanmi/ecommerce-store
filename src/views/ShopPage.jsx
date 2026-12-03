'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useUrlParams } from '@/lib/useUrlParams'
import { categoryLabel, getProducts } from '@/lib/api'
import { useAsync } from '@/lib/useAsync'
import { ProductCard } from '@/components/ProductCard'
import { ErrorState, GridSkeleton } from '@/components/States'
import { FilterIcon, SearchIcon } from '@/components/Icons'

const PAGE_SIZE = 12
const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  rating: 'Top rated',
  discount: 'Biggest discount',
}

const control =
  'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'
const labelCls = 'mb-1 block text-sm font-semibold text-slate-800 dark:text-slate-200'

export function ShopPage() {
  const { data, loading, error, retry } = useAsync('products', getProducts)
  const [params, setParams] = useUrlParams()
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const gridRef = useRef(null)
  const focusIndex = useRef(null)
  const uid = useId()

  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const sort = params.get('sort') in SORTS ? params.get('sort') : 'featured'
  const minPrice = params.get('min') ?? ''
  const maxPrice = params.get('max') ?? ''
  const minRating = params.get('rating') ?? ''

  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
    setVisible(PAGE_SIZE)
  }

  const categories = useMemo(() => Array.from(new Set((data ?? []).map((p) => p.category))).sort(), [data])

  const results = useMemo(() => {
    if (!data) return []
    const needle = q.trim().toLowerCase()
    const min = minPrice ? Number(minPrice) : -Infinity
    const max = maxPrice ? Number(maxPrice) : Infinity
    const r = minRating ? Number(minRating) : 0
    const list = data.filter(
      (p) =>
        (!category || p.category === category) &&
        p.price >= min &&
        p.price <= max &&
        p.rating >= r &&
        (!needle ||
          p.title.toLowerCase().includes(needle) ||
          (p.brand ?? '').toLowerCase().includes(needle) ||
          p.category.includes(needle)),
    )
    const sorters = {
      featured: () => 0,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => b.discountPercentage - a.discountPercentage,
    }
    return list.slice().sort(sorters[sort])
  }, [data, q, category, minPrice, maxPrice, minRating, sort])

  // After "Show more", move focus to the first newly revealed product so keyboard users continue from there.
  useEffect(() => {
    if (focusIndex.current === null) return
    const link = gridRef.current?.querySelectorAll('li')[focusIndex.current]?.querySelector('a')
    link?.focus()
    focusIndex.current = null
  }, [visible])

  const activeCount = [q, category, minPrice, maxPrice, minRating].filter(Boolean).length
  const priceError = minPrice && maxPrice && Number(minPrice) > Number(maxPrice) ? 'Minimum price must be less than maximum price.' : ''

  return (
    <>
      <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 to-teal-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <h1 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">Everyday essentials, thoughtfully picked.</h1>
        <p className="mt-3 max-w-lg text-teal-50">Free shipping on orders over $50. Easy 30-day returns.</p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="lg:sticky lg:top-24 lg:w-64 lg:shrink-0" aria-labelledby={`${uid}-filters`}>
          <div className="flex items-center justify-between lg:mb-4">
            <h2 id={`${uid}-filters`} className="text-lg font-bold">
              <span className="hidden lg:inline">Filters</span>
              <span className="lg:hidden">
                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  aria-controls={`${uid}-panel`}
                  onClick={() => setFiltersOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold dark:border-slate-600"
                >
                  <FilterIcon width={18} height={18} />
                  Filters{activeCount > 0 && ` (${activeCount})`}
                </button>
              </span>
            </h2>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setParams(sort !== 'featured' ? { sort } : {})
                  setVisible(PAGE_SIZE)
                }}
                className="rounded-lg px-2 py-1 text-sm font-semibold text-teal-800 hover:underline dark:text-teal-300"
              >
                Clear all
              </button>
            )}
          </div>

          <form
            id={`${uid}-panel`}
            role="search"
            aria-label="Filter products"
            onSubmit={(e) => e.preventDefault()}
            className={`${filtersOpen ? 'mt-4 flex' : 'hidden'} flex-col gap-5 rounded-2xl border border-slate-200 p-4 lg:mt-0 lg:flex lg:border-0 lg:p-0 dark:border-slate-800`}
          >
            <div>
              <label htmlFor={`${uid}-q`} className={labelCls}>
                Search
              </label>
              <div className="relative">
                <SearchIcon
                  width={16}
                  height={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id={`${uid}-q`}
                  type="search"
                  value={q}
                  onChange={(e) => update('q', e.target.value)}
                  placeholder="Product or brand"
                  className={`${control} pl-9 placeholder:text-slate-500 dark:placeholder:text-slate-400`}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${uid}-cat`} className={labelCls}>
                Category
              </label>
              <select id={`${uid}-cat`} value={category} onChange={(e) => update('category', e.target.value)} className={control}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend className={labelCls}>Price (USD)</legend>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${uid}-min`} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                    Minimum
                  </label>
                  <input
                    id={`${uid}-min`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={minPrice}
                    onChange={(e) => update('min', e.target.value)}
                    aria-invalid={priceError ? true : undefined}
                    aria-describedby={priceError ? `${uid}-perr` : undefined}
                    className={control}
                  />
                </div>
                <div>
                  <label htmlFor={`${uid}-max`} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                    Maximum
                  </label>
                  <input
                    id={`${uid}-max`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => update('max', e.target.value)}
                    aria-invalid={priceError ? true : undefined}
                    aria-describedby={priceError ? `${uid}-perr` : undefined}
                    className={control}
                  />
                </div>
              </div>
              {priceError && (
                <p id={`${uid}-perr`} className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-300">
                  {priceError}
                </p>
              )}
            </fieldset>
            <fieldset>
              <legend className={labelCls}>Customer rating</legend>
              <div className="flex flex-col gap-2">
                {[
                  ['', 'Any rating'],
                  ['4', '4 stars & up'],
                  ['3', '3 stars & up'],
                ].map(([v, l]) => (
                  <label key={v} className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                    <input
                      type="radio"
                      name={`${uid}-rating`}
                      value={v}
                      checked={minRating === v}
                      onChange={() => update('rating', v)}
                      className="h-4 w-4 accent-teal-700"
                    />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
        </aside>

        <section className="min-w-0 flex-1" aria-labelledby={`${uid}-results`}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id={`${uid}-results`} className="text-lg font-bold">
                {category ? categoryLabel(category) : 'All products'}
              </h2>
              <p role="status" className="text-sm text-slate-600 dark:text-slate-400">
                {loading ? '' : data ? `${results.length} ${results.length === 1 ? 'product' : 'products'}` : ''}
              </p>
            </div>
            <div className="w-52">
              <label htmlFor={`${uid}-sort`} className="sr-only">
                Sort by
              </label>
              <select
                id={`${uid}-sort`}
                value={sort}
                onChange={(e) => update('sort', e.target.value === 'featured' ? '' : e.target.value)}
                className={control}
              >
                {Object.entries(SORTS).map(([k, l]) => (
                  <option key={k} value={k}>
                    Sort: {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && <GridSkeleton />}
          {error && <ErrorState message={error} onRetry={retry} />}
          {data && results.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
              <p className="font-semibold">No products match your filters.</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Try a different search or clear some filters.</p>
            </div>
          )}
          {data && results.length > 0 && (
            <>
              <ul ref={gridRef} className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
                {results.slice(0, visible).map((p) => (
                  <li key={p.id} className="flex">
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
              {visible < results.length && (
                <div className="mt-10 flex flex-col items-center gap-2">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Showing {Math.min(visible, results.length)} of {results.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      focusIndex.current = visible
                      setVisible((v) => v + PAGE_SIZE)
                    }}
                    className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Show more products
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
