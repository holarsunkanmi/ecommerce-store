import { createSelector, createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    hydrated: false,
    lastOrder: null, // { order, email, total } shown on the confirmation page
    announcement: '', // text for the screen-reader live region
  },
  reducers: {
    cartHydrated(state, { payload }) {
      state.items = payload
      state.hydrated = true
    },
    itemAdded(state, { payload: { product, quantity = 1 } }) {
      const existing = state.items.find((i) => i.id === product.id)
      if (existing) {
        existing.quantity = Math.min(existing.stock, existing.quantity + quantity)
      } else {
        const { id, title, price, thumbnail, stock } = product
        state.items.push({ id, title, price, thumbnail, stock, quantity: Math.min(stock, quantity) })
      }
      state.announcement = announce(state.announcement, `${product.title} added to your cart.`)
    },
    quantityChanged(state, { payload: { id, quantity } }) {
      const item = state.items.find((i) => i.id === id)
      if (item) item.quantity = Math.max(1, Math.min(item.stock, quantity))
    },
    itemRemoved(state, { payload: id }) {
      const item = state.items.find((i) => i.id === id)
      if (item) state.announcement = announce(state.announcement, `${item.title} removed from your cart.`)
      state.items = state.items.filter((i) => i.id !== id)
    },
    orderPlaced(state, { payload }) {
      state.lastOrder = payload
      state.items = []
    },
  },
})

// Screen readers ignore a live region whose text doesn't change, so vary repeated messages invisibly.
function announce(prev, msg) {
  return prev === msg ? `${msg} ` : msg
}

export const { cartHydrated, itemAdded, quantityChanged, itemRemoved, orderPlaced } = cartSlice.actions
export default cartSlice.reducer

export const selectItems = (s) => s.cart.items
export const selectCartCount = createSelector(selectItems, (items) => items.reduce((n, i) => n + i.quantity, 0))
export const selectSubtotal = createSelector(selectItems, (items) => items.reduce((n, i) => n + i.quantity * i.price, 0))
export const selectAnnouncement = (s) => s.cart.announcement
export const selectLastOrder = (s) => s.cart.lastOrder
export const selectHydrated = (s) => s.cart.hydrated
