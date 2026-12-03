const BASE = 'https://dummyjson.com'
let cache = null

/** Loads the full catalogue once (about 200 products) and caches it for the session. */
export function getProducts() {
  if (!cache) {
    cache = fetch(`${BASE}/products?limit=0`)
      .then((r) => {
        if (!r.ok) throw new Error('Could not load products.')
        return r.json()
      })
      .then((d) => d.products)
      .catch((e) => {
        cache = null // allow retry
        throw e
      })
  }
  return cache
}

export async function getProduct(id) {
  const all = await getProducts()
  return all.find((p) => p.id === id)
}

export function categoryLabel(slug) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function originalPrice(p) {
  return p.price / (1 - p.discountPercentage / 100)
}

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
