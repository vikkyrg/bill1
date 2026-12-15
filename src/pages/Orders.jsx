import { useMemo, useState } from 'react'
import { Eye, FileText, Search, XCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { currency, dateTime } from '../utils/format'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import BillPreview from '../components/BillPreview'
import PageHeader from '../components/PageHeader'

const statuses = ['All orders', 'Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled']

export default function Orders() {
  const { orders, setOrders, setTables, settings, notify } = useApp()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All orders')
  const [dateFilter, setDateFilter] = useState('All time')
  const [selected, setSelected] = useState(null)
  const filtered = useMemo(() => orders.filter((order) => {
    const matchesText = `${order.id} ${order.customer} ${order.table}`.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = status === 'All orders' || order.status === status
    const age = Date.now() - new Date(order.createdAt).getTime()
    const matchesDate = dateFilter === 'All time' || (dateFilter === 'Today' && new Date(order.createdAt).toDateString() === new Date().toDateString()) || (dateFilter === 'Last 7 days' && age <= 7 * 86400000)
    return matchesText && matchesStatus && matchesDate
  }), [orders, search, status, dateFilter])
  const changeStatus = (id, value) => {
    setOrders((items) => items.map((item) => item.id === id ? { ...item, status: value } : item))
    if (value === 'Completed' || value === 'Cancelled') {
      setTables((items) => items.map((table) => table.name === orders.find((order) => order.id === id)?.table
        ? { ...table, status: value === 'Completed' ? 'Cleaning' : 'Available', since: '', orderId: '' }
        : table))
    }
    notify(`Order ${id} marked ${value.toLowerCase()}.`)
    setSelected((item) => item?.id === id ? { ...item, status: value } : item)
  }
  const cancel = (order) => {
    if (!window.confirm(`Cancel order ${order.id}? This cannot be undone.`)) return
    changeStatus(order.id, 'Cancelled')
  }
  const columns = [
    { key: 'id', label: 'Order ID', render: (row) => <button className="table-link" onClick={() => setSelected(row)}>{row.id}</button> },
    { key: 'customer', label: 'Customer', render: (row) => <div className="customer-cell"><div className="avatar avatar-small">{row.customer.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><span>{row.customer}</span></div> },
    { key: 'table', label: 'Table' },
    { key: 'items', label: 'Items', render: (row) => `${row.items.reduce((sum, item) => sum + item.quantity, 0)} items` },
    { key: 'total', label: 'Amount', render: (row) => <strong>{currency(row.total)}</strong> },
    { key: 'payment', label: 'Payment' },
    { key: 'createdAt', label: 'Order time', render: (row) => dateTime(row.createdAt) },
    { key: 'status', label: 'Status', render: (row) => <select className={`status-select status-${row.status.toLowerCase()}`} value={row.status} onChange={(event) => changeStatus(row.id, event.target.value)}>{statuses.slice(1).map((value) => <option key={value}>{value}</option>)}</select> },
    { key: 'actions', label: '', render: (row) => <div className="row-actions"><button title="Order details" aria-label="Order details" onClick={() => setSelected(row)}><Eye size={16} /></button>{row.status !== 'Completed' && row.status !== 'Cancelled' && <button title="Cancel order" aria-label="Cancel order" onClick={() => cancel(row)}><XCircle size={16} /></button>}</div> },
  ]

  return <div className="page-content">
    <PageHeader title="Orders" description="Keep an eye on every order from the kitchen to the table." action={<div className="order-count"><FileText size={16} /> {orders.length} total orders</div>} />
    <div className="order-status-cards">{statuses.slice(1).map((label) => <button key={label} onClick={() => setStatus(status === label ? 'All orders' : label)} className={`order-status-card ${status === label ? 'selected' : ''}`}><span className={`status-dot status-dot-${label.toLowerCase()}`} />{label}<b>{orders.filter((order) => order.status === label).length}</b></button>)}</div>
    <DataTable columns={columns} rows={filtered} search={{ value: search, placeholder: 'Search order, customer or table...' }} onSearch={setSearch}
      filters={<><select className="select-control" value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option key={item}>{item}</option>)}</select><select className="select-control" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}><option>All time</option><option>Today</option><option>Last 7 days</option></select></>} empty="No orders match your filters." />
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Order ${selected?.id || ''}`} size="medium">
      {selected && <div className="order-detail">
        <div className="detail-top"><div><span>Order placed</span><strong>{dateTime(selected.createdAt)}</strong></div><span className={`status-pill status-${selected.status.toLowerCase()}`}>{selected.status}</span></div>
        <div className="detail-customer"><strong>{selected.customer}</strong><span>{selected.table} · {selected.payment} payment</span></div>
        <h4>Items ordered</h4>{selected.items.map((item, index) => <div className="detail-item" key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><b>{currency(item.price * item.quantity)}</b></div>)}
        <div className="detail-item"><span>Subtotal</span><b>{currency(selected.subtotal ?? selected.total - (selected.gst || 0) + (selected.discount || 0))}</b></div>
        {selected.discount > 0 && <div className="detail-item"><span>Discount</span><b>−{currency(selected.discount)}</b></div>}
        <div className="detail-item"><span>GST</span><b>{currency(selected.gst)}</b></div>
        <div className="detail-item detail-total"><strong>Total</strong><strong>{currency(selected.total)}</strong></div>
        <div className="modal-actions"><button className="button button-outline" onClick={() => window.print()}><FileText size={16} /> Print</button><button className="button button-primary" onClick={() => setSelected(null)}>Close</button></div>
        <div className="print-receipt"><BillPreview order={selected} settings={settings} /></div>
      </div>}
    </Modal>
  </div>
}
