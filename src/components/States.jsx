'use client'

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100"
    >
      <h2 className="text-lg font-bold">Something went wrong</h2>
      <p className="mt-1">{message} Please check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
      >
        Try again
      </button>
    </div>
  )
}

export function GridSkeleton({ count = 8 }) {
  return (
    <>
      <p role="status" className="sr-only">
        Loading products…
      </p>
      <div className="grid animate-pulse grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <div key={i}>
            <div className="aspect-square rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </>
  )
}
