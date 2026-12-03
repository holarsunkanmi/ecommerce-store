# Lumen Market: E-commerce Storefront

A responsive, accessible online store built with Next.js, React and JavaScript. It covers the full shopping flow: browsing, filtering, viewing a product, managing a cart and checking out. Product data comes from the [DummyJSON](https://dummyjson.com) API.

**Live demo:** _add your Vercel URL here_

## Features

- **Product catalogue** with search, a category filter, a price range, a minimum rating and five ways to sort
- **Filters are stored in the URL** (for example `/?category=laptops&sort=price-asc`), so a filtered view can be shared or bookmarked
- **"Show more" loading**: keyboard focus moves to the first newly loaded product
- **Product pages** with an image gallery, a quantity stepper, stock levels, delivery and returns information, customer reviews and related products
- **Cart** where you can change quantities, remove items and see a live order summary (subtotal, shipping, tax and total), with a nudge toward free shipping. The cart is saved in `localStorage`
- **Checkout** with contact, shipping, delivery method and payment fields, full validation and an order confirmation page
- Loading skeletons, an error state with a retry button, an empty-cart page and a 404 page
- **Dark mode**

## Accessibility

- **Checkout validation follows the GOV.UK pattern.** On submit, an error summary appears and receives focus. Each error in it links to its field, and each field shows its own message, linked with `aria-describedby` and `aria-invalid`. Fields use the correct `autocomplete` values so browsers can fill them in.
- **Route changes move focus to the new page's `<h1>`**, and each page sets its own `document.title`, so screen-reader users know the page has changed.
- Adding or removing items is announced through a polite live region, for example "Calvin Klein CK One added to your cart."
- Each product card is a single link to the product, with a separate "Add to cart" button. Every button has a specific accessible name, such as "Add Calvin Klein CK One to cart".
- Sale prices, original prices and star ratings include screen-reader text, so they are not conveyed by colour or strikethrough alone.
- The mobile filter panel is a disclosure button with `aria-expanded`. Breadcrumbs use `aria-current="page"`.
- Includes a skip link and a visible focus outline, and supports `prefers-reduced-motion`.
- The app has **0 axe-core violations** on every page (shop, product, cart, checkout with errors, confirmation, 404, error state), at mobile and desktop sizes, in light and dark themes.

## Tech stack

Next.js 16 (App Router) · React 19 · JavaScript · Redux Toolkit · Tailwind CSS v4 · DummyJSON API

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. To deploy, import the repo into Vercel and click **Deploy**. No configuration is needed.

## State management

The cart is a **Redux Toolkit** slice (`src/store/cartSlice.js`). It has actions (`itemAdded`, `quantityChanged`, `itemRemoved`, `orderPlaced`) and memoised selectors for the item count and subtotal. `StoreProvider` loads the saved cart from `localStorage` after the page loads in the browser, then saves it on every change. Components use a small `useCart()` hook (`src/lib/cart.js`) that wraps the selectors and dispatches.

## Project structure

```
src/
  app/                       App Router routes
    layout.js                Root layout: metadata, theme script, Redux provider, site shell
    page.js                  Shop (/)
    product/[id]/page.js     Product page (pre-rendered for every product id)
    cart/, checkout/, order-confirmed/, not-found.js
  views/                     Page components: ShopPage, ProductPage, CartPage, CheckoutPage, MiscPages
  components/                Shell (header, nav, focus management), ProductCard, QuantityStepper, OrderSummary, Icons, States
  store/                     cartSlice.js, StoreProvider.jsx
  lib/                       api.js (DummyJSON), cart.js (useCart/useTotals), useUrlParams.js, useAsync.js
```

Product images use `next/image` with the DummyJSON CDN allowed in `next.config.mjs`.
