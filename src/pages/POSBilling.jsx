import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Minus, Plus, Printer, Search, ShoppingBag, Trash2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { currency, fallbackFoodImage } from '../utils/format'
import Modal from '../components/Modal'
import BillPreview from '../components/BillPreview'
import PageHeader from '../components/PageHeader'

export default function POSBilling() {
  const { products, categories, cart, addToCart, setCart, settings, completeOrder, notify, tables } = useApp()
  const location = useLocation()
  const [category, setCategory] = useState('All items')
  const [search, setSearch] = useState('')
  const [payment, setPayment] = useState('UPI')
  const [discount, setDiscount] = useState(0)
  const [customer, setCustomer] = useState('')
  const [table, setTable] = useState(location.state?.table || 'Takeaway')
  const [receipt, setReceipt] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const safeDiscount = Math.min(Math.max(Number(discount) || 0, 0), subtotal)
  const tax = (subtotal - safeDiscount) * (Number(settings.gst) || 0) / 100
  const total = subtotal - safeDiscount + tax
  const visibleProducts = useMemo(() => products.filter((product) => product.available
    && !categories.some((item) => item.name === product.category && item.status === 'Inactive')
    && (category === 'All items' || product.category === category)
    && product.name.toLowerCase().includes(search.toLowerCase())), [products, category, search])

  const draftReceipt = () => ({
    id: 'DRAFT',
    customer: customer.trim() || 'Walk-in Guest',
    table,
    items: cart,
    subtotal,
    gst: tax,
    discount: safeDiscount,
    total,
    payment,
    createdAt: new Date().toISOString(),
  })

  const preview = () => {
    if (!cart.length) return notify('Add an item before previewing the bill.', 'error')
    setReceipt(draftReceipt())
    setReceiptOpen(true)
  }
  const pay = () => {
    if (!cart.length) return notify('Your order is empty. Add items to continue.', 'error')
    const order = completeOrder({ payment, discount: safeDiscount, table, customer })
    if (!order) return
    setReceipt(order)
    setReceiptOpen(true)
    setDiscount(0)
    setCustomer('')
    setTable('Takeaway')
    notify(`Payment complete — ${order.id} created.`)
  }

  return <div className="page-content pos-page">
    <PageHeader title="Point of sale" description="Build an order and take payment in just a few clicks." action={<span className="pos-live"><i /> POS is ready</span>} />
    <div className="pos-layout">
      <section className="pos-catalog">
        <div className="catalog-toolbar">
          <label className="search-field pos-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes..." /><kbd>⌘ K</kbd></label>
          <span className="catalog-count">{visibleProducts.length} items available</span>
        </div>
        <div className="category-chips"><button className={category === 'All items' ? 'active' : ''} onClick={() => setCategory('All items')}>All items</button>{categories.filter((item) => item.status !== 'Inactive').map((item) => <button key={item.id} className={category === item.name ? 'active' : ''} onClick={() => setCategory(item.name)}>{item.name}</button>)}</div>
        <div className="product-grid">{visibleProducts.map((product) => <button className="product-card" key={product.id} onClick={() => addToCart(product)}>
          <div className="product-image"><img src={product.image || fallbackFoodImage} alt={product.name} onError={(event) => { event.currentTarget.src = fallbackFoodImage }} /><span className={`food-type ${product.type === 'Veg' ? 'veg' : 'nonveg'}`}><i /></span><span className="add-product"><Plus size={16} /></span></div>
          <div className="product-info"><span>{product.category}</span><strong>{product.name}</strong><b>{currency(product.price)}</b></div>
        </button>)}</div>
        {!visibleProducts.length && <div className="empty-state"><ShoppingBag size={26} /><strong>No dishes found</strong><span>Try another search or category.</span></div>}
      </section>
      <aside className="order-panel">
        <div className="order-panel-heading"><div><h3>Current order</h3><span>{cart.reduce((sum, item) => sum + item.quantity, 0)} items</span></div><button className="clear-button" onClick={() => { setCart([]); notify('Order cleared.', 'info') }} disabled={!cart.length}><Trash2 size={15} /> Clear</button></div>
        <div className="order-fields"><label>Table<select value={table} onChange={(event) => setTable(event.target.value)}><option>Takeaway</option>{tables.filter((item) => item.status === 'Available' || item.name === table).map((item) => <option key={item.id}>{item.name}</option>)}</select></label><label>Customer<input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Walk-in Guest" /></label></div>
        <div className="cart-items">{cart.map((item) => <div className="cart-item" key={item.id}><img src={item.image || fallbackFoodImage} alt="" onError={(event) => { event.currentTarget.src = fallbackFoodImage }} /><div className="cart-item-copy"><strong>{item.name}</strong><span>{currency(item.price)} each</span><div className="quantity-control"><button aria-label={`Decrease ${item.name}`} onClick={() => setCart((items) => items.map((entry) => entry.id === item.id ? { ...entry, quantity: Math.max(0, entry.quantity - 1) } : entry).filter((entry) => entry.quantity))}><Minus size={13} /></button><b>{item.quantity}</b><button aria-label={`Increase ${item.name}`} onClick={() => setCart((items) => items.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry))}><Plus size={13} /></button></div></div><div className="cart-item-total"><b>{currency(item.price * item.quantity)}</b><button aria-label={`Remove ${item.name}`} onClick={() => setCart((items) => items.filter((entry) => entry.id !== item.id))}><X size={14} /></button></div></div>)}
          {!cart.length && <div className="cart-empty"><div><ShoppingBag size={22} /></div><strong>Your order is empty</strong><span>Select dishes from the menu to get started.</span></div>}
        </div>
        <div className="order-summary"><div><span>Subtotal</span><b>{currency(subtotal)}</b></div><label className="discount-row"><span>Discount</span><div><span>₹</span><input aria-label="Discount amount in rupees" type="number" min="0" max={subtotal} value={discount} onChange={(event) => setDiscount(event.target.value)} /></div></label><div><span>GST ({settings.gst}%)</span><b>{currency(tax)}</b></div><div className="grand-total"><strong>Total due</strong><strong>{currency(total)}</strong></div></div>
        <div className="payment-section"><span>Payment method</span><div className="payment-options">{['Cash', 'UPI', 'Card'].map((method) => <button key={method} onClick={() => setPayment(method)} className={payment === method ? 'selected' : ''}>{payment === method && <Check size={13} />}{method}</button>)}</div></div>
        <div className="billing-actions"><button className="button button-outline" onClick={preview} disabled={!cart.length}>Preview bill</button><button className="button button-primary" onClick={pay} disabled={!cart.length}>Complete payment <span>·</span> {currency(total)}</button></div>
      </aside>
    </div>
    <Modal open={receiptOpen} onClose={() => setReceiptOpen(false)} title={receipt?.id === 'DRAFT' ? 'Bill preview' : 'Payment receipt'} size="small">
      {receipt && <><BillPreview order={receipt} settings={settings} /><div className="modal-actions"><button className="button button-outline" onClick={() => window.print()}><Printer size={16} /> Print bill</button><button className="button button-primary" onClick={() => setReceiptOpen(false)}>Done</button></div></>}
    </Modal>
  </div>
}
