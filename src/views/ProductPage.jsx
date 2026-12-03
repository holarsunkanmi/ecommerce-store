'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { categoryLabel, getProducts, money, originalPrice } from '@/lib/api'
import { useCart } from '@/lib/cart'
import { useAsync } from '@/lib/useAsync'
import { ErrorState } from '@/components/States'
import { ProductCard } from '@/components/ProductCard'
import { ChevronLeftIcon, ReturnIcon, ShieldIcon, Stars, TruckIcon } from '@/components/Icons'
import { QuantityStepper } from '@/components/QuantityStepper'

export function ProductPage() {
  const { id } = useParams()
  const { data, loading, error, retry } = useAsync('products', getProducts)
  const product = data?.find((p) => p.id === Number(id))
  const title = loading ? 'Loading product' : product ? product.title : 'Product not found'
  useEffect(() => {
    document.title = `${title} | Lumen Market`
  }, [title])

  if (loading) {
    return (
      <>
        <p role="status" className="sr-only">
          Loading product…
        </p>
        <div className="grid animate-pulse gap-8 md:grid-cols-2" aria-hidden="true">
          <div className="aspect-square rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-6 w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </>
    )
  }
  if (error) return <ErrorState message={error} onRetry={retry} />
  if (!product) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">It may have been removed, or the link is wrong.</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
          Back to shop
        </Link>
      </div>
    )
  }

  const related = (data ?? []).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
  return (
    <>
      <ProductDetail key={product.id} product={product} />
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-16">
          <h2 id="related-heading" className="mb-6 text-xl font-bold">
            More in {categoryLabel(product.category)}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function ProductDetail({ product }) {
  const { add, items } = useCart()
  const [image, setImage] = useState(0)
  const [qty, setQty] = useState(1)
  const images = product.images.length ? product.images : [product.thumbnail]
  const inCart = items.find((i) => i.id === product.id)?.quantity ?? 0
  const maxQty = Math.max(0, product.stock - inCart)
  const discounted = product.discountPercentage >= 5

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-1 text-slate-600 dark:text-slate-400">
          <li>
            <Link href="/" className="inline-flex items-center gap-1 font-medium text-teal-800 hover:underline dark:text-teal-300">
              <ChevronLeftIcon width={16} height={16} />
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/?category=${product.category}`} className="font-medium text-teal-800 hover:underline dark:text-teal-300">
              {categoryLabel(product.category)}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate">
            {product.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-800">
            <Image
              src={images[image]}
              alt={`${product.title}, image ${image + 1} of ${images.length}`}
              width={600}
              height={600}
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
              className="h-full w-full object-contain p-6"
            />
          </div>
          {images.length > 1 && (
            <ul className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="Product images">
              {images.map((src, i) => (
                <li key={src} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setImage(i)}
                    aria-pressed={i === image}
                    aria-label={`Show image ${i + 1} of ${images.length}`}
                    className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-slate-100 dark:bg-slate-800 ${i === image ? 'border-teal-700 dark:border-teal-400' : 'border-transparent hover:border-slate-300'}`}
                  >
                    <Image src={src} alt="" width={80} height={80} className="h-full w-full object-contain p-1" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {product.brand && (
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">{product.brand}</p>
          )}
          <h1 className="mt-1 text-3xl font-bold tracking-tight focus:outline-none">{product.title}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <Stars rating={product.rating} />
            <span>
              {product.rating.toFixed(1)} out of 5{product.reviews?.length ? ` · ${product.reviews.length} reviews` : ''}
            </span>
          </p>
          <p className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold">
              {discounted && <span className="sr-only">Sale price </span>}
              {money.format(product.price)}
            </span>
            {discounted && (
              <>
                <s className="text-lg text-slate-600 dark:text-slate-400">
                  <span className="sr-only">Original price </span>
                  {money.format(originalPrice(product))}
                </s>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-sm font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            )}
          </p>
          <p className="mt-5 leading-relaxed text-slate-700 dark:text-slate-300">{product.description}</p>

          <p
            className={`mt-5 text-sm font-semibold ${product.stock > 10 ? 'text-emerald-800 dark:text-emerald-300' : product.stock > 0 ? 'text-amber-800 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300'}`}
          >
            {product.stock > 10 ? 'In stock' : product.stock > 0 ? `Only ${product.stock} left in stock` : 'Out of stock'}
          </p>

          {product.stock > 0 && (
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <QuantityStepper
                label="Quantity"
                value={Math.min(qty, Math.max(1, maxQty))}
                min={1}
                max={Math.max(1, maxQty)}
                onChange={setQty}
              />
              <button
                type="button"
                disabled={maxQty === 0}
                onClick={() => {
                  add(product, Math.min(qty, maxQty))
                  setQty(1)
                }}
                className="h-11 flex-1 rounded-lg bg-teal-700 px-6 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:flex-none"
              >
                {maxQty === 0 ? 'All stock is in your cart' : 'Add to cart'}
              </button>
            </div>
          )}
          {inCart > 0 && (
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
              {inCart} in your cart ·{' '}
              <Link href="/cart" className="font-semibold text-teal-800 underline underline-offset-2 dark:text-teal-300">
                View cart
              </Link>
            </p>
          )}

          <ul className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
            <li className="flex gap-3">
              <TruckIcon className="shrink-0 text-teal-700 dark:text-teal-400" />
              {product.shippingInformation ?? 'Ships in 3–5 business days'}
            </li>
            <li className="flex gap-3">
              <ShieldIcon className="shrink-0 text-teal-700 dark:text-teal-400" />
              {product.warrantyInformation ?? 'Standard warranty'}
            </li>
            <li className="flex gap-3">
              <ReturnIcon className="shrink-0 text-teal-700 dark:text-teal-400" />
              {product.returnPolicy ?? '30-day return policy'}
            </li>
          </ul>
        </div>
      </div>

      {product.reviews && product.reviews.length > 0 && (
        <section aria-labelledby="reviews-heading" className="mt-16">
          <h2 id="reviews-heading" className="mb-6 text-xl font-bold">
            Customer reviews
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {product.reviews.map((r, i) => (
              <li key={i} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                <p className="flex items-center gap-2 text-sm">
                  <Stars rating={r.rating} size={14} />
                  <span className="sr-only">{r.rating} out of 5 stars</span>
                </p>
                <p className="mt-2 text-slate-800 dark:text-slate-200">“{r.comment}”</p>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                  {r.reviewerName} ·{' '}
                  <time dateTime={r.date}>
                    {new Date(r.date).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
