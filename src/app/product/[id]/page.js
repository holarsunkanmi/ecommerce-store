import { ProductPage } from '@/views/ProductPage'

// Pre-render a page for each product in the DummyJSON catalogue (ids 1-194); details load in the browser.
export function generateStaticParams() {
  return Array.from({ length: 194 }, (_, i) => ({ id: String(i + 1) }))
}

export default function Page() {
  return <ProductPage />
}
