'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/lib/cart'
import { useTheme } from '@/lib/useTheme'
import { BagIcon, MoonIcon, SunIcon } from '@/components/Icons'

/** Moves focus to the new page's <h1> after client-side navigation so screen-reader users know the page changed. */
function useRouteFocus() {
  const pathname = usePathname()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    // Wait a frame so the new page (and possibly its loaded heading) has rendered.
    const t = setTimeout(() => {
      const h1 = document.querySelector('main h1')
      if (h1) {
        h1.setAttribute('tabindex', '-1')
        h1.focus({ preventScroll: true })
      }
    }, 50)
    return () => clearTimeout(t)
  }, [pathname])
}

export default function Shell({ children }) {
  const { count, announcement } = useCart()
  const { theme, toggle } = useTheme('store:theme')
  useRouteFocus()

  const navClass = ({ isActive }) =>
    `hidden rounded-lg px-3 py-2 text-sm font-semibold sm:inline-block ${isActive ? 'text-teal-800 dark:text-teal-300' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'}`

  return (
    <div className="flex min-h-dvh flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.svg" alt="" width={32} height={32} />
            <span className="whitespace-nowrap text-lg font-bold tracking-tight">Lumen Market</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            <NavLink href="/" className={navClass}>
              Shop
            </NavLink>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label="Dark mode"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <NavLink href="/cart"
              className={({ isActive }) =>
                `relative inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${isActive ? 'bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-200' : 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'}`
              }
            >
              <BagIcon />
              <span>Cart</span>
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-teal-700 px-1.5 text-xs font-bold text-white">
                {count}
              </span>
              <span className="sr-only">{count === 1 ? 'item' : 'items'}</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:justify-between sm:px-6 dark:text-slate-400">
          <p>Lumen Market is a demo store. No real orders are placed.</p>
          <p>
            Product data from{' '}
            <a href="https://dummyjson.com" className="font-medium text-teal-800 underline underline-offset-2 dark:text-teal-300">
              DummyJSON
            </a>
          </p>
        </div>
      </footer>

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}

/** Link that knows whether it points at the current page (like React Router's NavLink). */
function NavLink({ href, className, children }) {
  const pathname = usePathname()
  const isActive = pathname === href
  return (
    <Link href={href} aria-current={isActive ? 'page' : undefined} className={typeof className === 'function' ? className({ isActive }) : className}>
      {children}
    </Link>
  )
}
