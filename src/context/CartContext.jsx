import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const CartCtx = createContext()
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v))

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => load('savora_cart'))
  const [wishlist, setWishlist] = useState(() => load('savora_wish'))
  const [notification, setNotification] = useState(null)

  useEffect(() => save('savora_cart', cart), [cart])
  useEffect(() => save('savora_wish', wishlist), [wishlist])

  const notify = (msg, type = 'success') => {
    setNotification({ msg, type, id: Date.now() })
    setTimeout(() => setNotification(null), 2800)
  }

  const addToCart = useCallback((item, qty = 1) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === item.id)
      if (exists) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + qty } : i)
      return [...prev, { ...item, qty }]
    })
    notify(`${item.name} added to cart! 🛒`)
  }, [])

  const removeFromCart = useCallback((id) => setCart(prev => prev.filter(i => i.id !== id)), [])

  const updateQty = useCallback((id, qty) => {
    if (qty < 1) return removeFromCart(id)
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty } : i))
  }, [removeFromCart])

  const clearCart = useCallback(() => setCart([]), [])

  const toggleWishlist = useCallback((item) => {
    setWishlist(prev => {
      const exists = prev.find(i => i.id === item.id)
      if (exists) { notify('Removed from wishlist', 'info'); return prev.filter(i => i.id !== item.id) }
      notify(`${item.name} wishlisted ❤️`)
      return [...prev, item]
    })
  }, [])

  const isInCart = useCallback((id) => cart.some(i => i.id === id), [cart])
  const isWishlisted = useCallback((id) => wishlist.some(i => i.id === id), [wishlist])
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const cartSubtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <CartCtx.Provider value={{
      cart, wishlist, notification,
      addToCart, removeFromCart, updateQty, clearCart,
      toggleWishlist, isInCart, isWishlisted,
      cartCount, cartSubtotal,
    }}>
      {children}
    </CartCtx.Provider>
  )
}

export const useCart = () => useContext(CartCtx)
