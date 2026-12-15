import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialCategories, initialProducts } from '../data/dummyProducts'
import { initialOrders } from '../data/dummyOrders'
import { initialCustomers } from '../data/dummyCustomers'

const AppContext = createContext(null)
const storageKey = 'spice-garden-demo-v1'

const initialInventory = [
  { id: 'i1', name: 'Basmati Rice', category: 'Grains', stock: 18, unit: 'kg', minimum: 8, price: 120 },
  { id: 'i2', name: 'Chicken', category: 'Meat', stock: 6, unit: 'kg', minimum: 10, price: 280 },
  { id: 'i3', name: 'Paneer', category: 'Dairy', stock: 12, unit: 'kg', minimum: 5, price: 340 },
  { id: 'i4', name: 'Cooking Oil', category: 'Essentials', stock: 22, unit: 'L', minimum: 8, price: 155 },
  { id: 'i5', name: 'Fresh Limes', category: 'Produce', stock: 4, unit: 'kg', minimum: 6, price: 90 },
]
const initialTables = Array.from({ length: 20 }, (_, i) => ({
  id: `t${i + 1}`,
  name: `Table ${String(i + 1).padStart(2, '0')}`,
  seats: [2, 4, 4, 6][i % 4],
  status: i === 1 || i === 8 ? 'Occupied' : i === 4 || i === 14 ? 'Reserved' : i === 6 || i === 11 ? 'Cleaning' : 'Available',
  since: i === 1 || i === 8 ? new Date(Date.now() - (i + 1) * 900000).toISOString() : '',
  orderId: '',
}))
const initialSettings = {
  name: 'Spice Garden Restaurant',
  address: '24, MG Road, Indiranagar, Bengaluru, Karnataka 560038',
  phone: '+91 80 4567 8900',
  email: 'hello@spicegarden.in',
  gstin: '29AABCU9603R1ZM',
  gst: 5,
  footer: 'Thank you for dining with us. Visit again!',
  darkMode: false,
  logo: '',
}

function readSavedState() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) return { ...createInitialState(), ...JSON.parse(saved) }
  } catch (error) {
    console.error('Unable to load saved demo data:', error)
  }
  return createInitialState()
}

function createInitialState() {
  return {
    products: initialProducts,
    categories: initialCategories,
    orders: initialOrders,
    customers: initialCustomers,
    inventory: initialInventory,
    tables: initialTables,
    settings: initialSettings,
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(readSavedState)
  const [cart, setCart] = useState([])
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
    } catch (error) {
      console.error('Unable to save demo data:', error)
      setNotice({ message: 'Changes could not be saved in this browser.', type: 'error' })
    }
  }, [data])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(data.settings.darkMode))
  }, [data.settings.darkMode])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const updateCollection = (key, updater) => setData((current) => ({
    ...current,
    [key]: typeof updater === 'function' ? updater(current[key]) : updater,
  }))

  const notify = (message, type = 'success') => setNotice({ message, type })
  const addToCart = (product) => setCart((items) => {
    const found = items.find((item) => item.id === product.id)
    return found
      ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { ...product, quantity: 1 }]
  })

  const completeOrder = ({ payment, discount = 0, table = 'Takeaway', customer = 'Walk-in Guest' }) => {
    if (!cart.length) return null
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const safeDiscount = Math.min(Math.max(Number(discount) || 0, 0), subtotal)
    const gst = (subtotal - safeDiscount) * (Number(data.settings.gst) || 0) / 100
    const nextNumber = Math.max(1048, ...data.orders.map((order) => Number(String(order.id).replace(/\D/g, '')) || 0)) + 1
    const order = {
      id: `SG-${nextNumber}`,
      customer: customer.trim() || 'Walk-in Guest',
      table,
      items: cart.map(({ id, name, price, quantity, category }) => ({ id, name, price, quantity, category })),
      subtotal,
      gst,
      discount: safeDiscount,
      total: subtotal - safeDiscount + gst,
      payment,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }
    updateCollection('orders', (orders) => [order, ...orders])
    updateCollection('tables', (tables) => tables.map((item) => item.name === table && table !== 'Takeaway'
      ? { ...item, status: 'Occupied', since: new Date().toISOString(), orderId: order.id }
      : item))
    if (order.customer !== 'Walk-in Guest') {
      updateCollection('customers', (customers) => {
        const existing = customers.find((item) => item.name.toLowerCase() === order.customer.toLowerCase())
        if (existing) return customers.map((item) => item.id === existing.id
          ? { ...item, orders: item.orders + 1, spent: item.spent + order.total, lastOrder: 'Today' }
          : item)
        return [{ id: `u${Date.now()}`, name: order.customer, phone: '', email: '', orders: 1, spent: order.total, lastOrder: 'Today' }, ...customers]
      })
    }
    setCart([])
    return order
  }

  const value = useMemo(() => ({
    ...data,
    cart,
    notice,
    setNotice,
    notify,
    updateCollection,
    setProducts: (value) => updateCollection('products', value),
    setCategories: (value) => updateCollection('categories', value),
    setOrders: (value) => updateCollection('orders', value),
    setCustomers: (value) => updateCollection('customers', value),
    setInventory: (value) => updateCollection('inventory', value),
    setTables: (value) => updateCollection('tables', value),
    setSettings: (value) => updateCollection('settings', value),
    addToCart,
    setCart,
    completeOrder,
  }), [data, cart, notice])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
