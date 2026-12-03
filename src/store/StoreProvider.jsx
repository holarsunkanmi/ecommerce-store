'use client'

import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import cartReducer, { cartHydrated } from './cartSlice'

const KEY = 'store:cart'

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function StoreProvider({ children }) {
  const [store] = useState(() => configureStore({ reducer: { cart: cartReducer } }))

  useEffect(() => {
    // localStorage only exists in the browser: load the saved cart after mount, then save on every change.
    store.dispatch(cartHydrated(loadCart()))
    let last = store.getState().cart.items
    return store.subscribe(() => {
      const items = store.getState().cart.items
      if (items !== last) {
        last = items
        try {
          localStorage.setItem(KEY, JSON.stringify(items))
        } catch {
          /* storage unavailable */
        }
      }
    })
  }, [store])

  return <Provider store={store}>{children}</Provider>
}
