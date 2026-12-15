import { useMemo, useState } from 'react'
import { History, Phone, ShoppingBag } from 'lucide-react'
import ResourceManager from '../components/ResourceManager'
import { useApp } from '../context/AppContext'
import { currency } from '../utils/format'
import Modal from '../components/Modal'

export default function Customers() {
  const { customers, orders } = useApp()
  const [selected, setSelected] = useState(null)
  const history = useMemo(() => selected ? orders.filter((order) => order.customer.toLowerCase() === selected.name.toLowerCase()) : [], [selected, orders])
  return <>
    <ResourceManager collection="customers" title="Customers" description="Build lasting relationships with your regular guests." fields={[
      { key: 'name', label: 'Customer name', required: true },
      { key: 'phone', label: 'Phone number', required: true },
      { key: 'email', label: 'Email address', type: 'email' },
      { key: 'orders', label: 'Total orders', type: 'number', default: 0 },
      { key: 'spent', label: 'Total spending (₹)', type: 'number', default: 0, step: '0.01' },
      { key: 'lastOrder', label: 'Last order', placeholder: 'Today' },
    ]} rowActions={[{ label: 'Order history', icon: <History size={16} />, onClick: (row) => setSelected(row) }]}
      columns={[
        { key: 'name', label: 'Customer', render: (row) => <div className="customer-cell"><div className="avatar avatar-small">{row.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div><strong>{row.name}</strong><span>{row.email || 'No email provided'}</span></div></div> },
        { key: 'phone', label: 'Phone', render: (row) => <span className="phone-cell"><Phone size={14} />{row.phone || '—'}</span> },
        { key: 'orders', label: 'Orders', render: (row) => <span className="customer-stat"><ShoppingBag size={14} /> {row.orders}</span> },
        { key: 'spent', label: 'Total spent', render: (row) => <strong>{currency(row.spent)}</strong> },
        { key: 'lastOrder', label: 'Last order' },
      ]} />
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`${selected?.name || 'Customer'} · order history`} size="medium">
      {selected && <div className="customer-history"><div className="customer-history-summary"><div className="avatar">{selected.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div><strong>{selected.name}</strong><span>{selected.phone || 'No phone number'}</span></div><b>{currency(selected.spent)}</b></div>
        {history.length ? history.map((order) => <div className="history-order" key={order.id}><div><strong>{order.id}</strong><span>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {order.items.length} dishes · {order.payment}</span></div><b>{currency(order.total)}</b></div>) : <div className="empty-state"><History size={24} /><strong>No linked orders yet</strong><span>Orders using this customer name will appear here.</span></div>}
      </div>}
    </Modal>
  </>
}
