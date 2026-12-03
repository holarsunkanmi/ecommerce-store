'use client'

import { useDispatch, useSelector } from 'react-redux'
import {
  itemAdded,
  itemRemoved,
  quantityChanged,
  selectAnnouncement,
  selectCartCount,
  selectHydrated,
  selectItems,
  selectSubtotal,
} from '@/store/cartSlice'

/** Convenience hook over the Redux cart slice, so components read like plain React. */
export function useCart() {
  const dispatch = useDispatch()
  return {
    items: useSelector(selectItems),
    count: useSelector(selectCartCount),
    subtotal: useSelector(selectSubtotal),
    hydrated: useSelector(selectHydrated),
    announcement: useSelector(selectAnnouncement),
    add: (product, quantity = 1) => dispatch(itemAdded({ product, quantity })),
    setQuantity: (id, quantity) => dispatch(quantityChanged({ id, quantity })),
    remove: (id) => dispatch(itemRemoved(id)),
  }
}

export const SHIPPING_THRESHOLD = 50
export const SHIPPING_FEE = 4.99
export const TAX_RATE = 0.075

export function useTotals(express = false) {
  const { subtotal } = useCart()
  const shipping = express ? 14.99 : subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE
  const tax = subtotal * TAX_RATE
  return { subtotal, shipping, tax, total: subtotal + shipping + tax }
}
