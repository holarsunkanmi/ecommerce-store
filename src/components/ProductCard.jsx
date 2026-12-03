'use client'

import Image from 'next/image'
import Link from 'next/link'
import { money, originalPrice } from '@/lib/api'
import { useCart } from '@/lib/cart'
import { Stars } from '@/components/Icons'

export function ProductCard({ product }) {
  const { add } = useCart()
  const discounted = product.discountPercentage >= 5
  const outOfStock = product.stock <= 0

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
        <Image
          src={product.thumbnail}
          alt=""
          width={300}
          height={300}
          sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, 50vw"
          className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
        />
        {discounted && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white">
            −{Math.round(product.discountPercentage)}%
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
          <Link href={`/product/${product.id}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:underline">
            {product.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
          <Stars rating={product.rating} size={14} />
          <span>
            <span className="sr-only">Rated </span>
            {product.rating.toFixed(1)}
            <span className="sr-only"> out of 5</span>
          </span>
        </p>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-slate-900 dark:text-white">
            {discounted && <span className="sr-only">Sale price </span>}
            {money.format(product.price)}
          </span>
          {discounted && (
            <s className="text-xs text-slate-600 dark:text-slate-400">
              <span className="sr-only">Original price </span>
              {money.format(originalPrice(product))}
            </s>
          )}
        </p>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => add(product)}
          aria-label={outOfStock ? `${product.title} is out of stock` : `Add ${product.title} to cart`}
          className="relative z-10 mt-3 rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-700 hover:text-white disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-500 disabled:hover:bg-transparent dark:border-teal-400 dark:text-teal-200 dark:hover:bg-teal-500 dark:hover:text-slate-950"
        >
          {outOfStock ? 'Out of stock' : 'Add to cart'}
        </button>
      </div>
    </article>
  )
}
