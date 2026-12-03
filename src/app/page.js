import { Suspense } from 'react'
import { ShopPage } from '@/views/ShopPage'
import { GridSkeleton } from '@/components/States'

export default function Page() {
  // ShopPage reads filters from the URL query string, which needs a Suspense boundary in the App Router.
  return (
    <Suspense fallback={<GridSkeleton />}>
      <ShopPage />
    </Suspense>
  )
}
