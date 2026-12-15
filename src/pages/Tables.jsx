import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Plus, UsersRound } from 'lucide-react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'
import { dateTime } from '../utils/format'

const states = ['Available', 'Occupied', 'Reserved', 'Cleaning']

export default function Tables() {
  const { tables, setTables, orders, notify } = useApp()
  const [filter, setFilter] = useState('All tables')
  const [selected, setSelected] = useState(null)
  const counts = useMemo(() => Object.fromEntries(states.map((value) => [value, tables.filter((table) => table.status === value).length])), [tables])
  const updateStatus = (table, status) => {
    setTables((items) => items.map((item) => item.id === table.id ? { ...item, status, since: status === 'Occupied' ? item.since || new Date().toISOString() : '', orderId: status === 'Occupied' ? item.orderId : '' } : item))
    setSelected(null)
    notify(`${table.name} marked ${status.toLowerCase()}.`)
  }
  const visible = tables.filter((table) => filter === 'All tables' || table.status === filter)

  return <div className="page-content">
    <PageHeader title="Table management" description="A live view of your dining room." action={<Link className="button button-primary" to="/pos"><Plus size={16} /> Start an order</Link>} />
    <div className="table-summary">{[['Available', 'available'], ['Occupied', 'occupied'], ['Reserved', 'reserved'], ['Cleaning', 'cleaning']].map(([label, tone]) => <button key={label} className={`table-summary-card ${filter === label ? 'selected' : ''}`} onClick={() => setFilter(filter === label ? 'All tables' : label)}><i className={`table-status-dot ${tone}`} /><span>{label}</span><strong>{counts[label] || 0}</strong></button>)}</div>
    <div className="floor-toolbar"><div><h3>Dining room</h3><span>20 tables · 72 seats</span></div><div className="floor-legend">{states.map((value) => <button key={value} onClick={() => setFilter(filter === value ? 'All tables' : value)} className={filter === value ? 'active' : ''}><i className={`table-status-dot ${value.toLowerCase()}`} />{value}</button>)}</div></div>
    <div className="table-grid">{visible.map((table) => {
      const activeOrder = orders.find((order) => order.id === table.orderId) || orders.find((order) => order.table === table.name && !['Completed', 'Cancelled'].includes(order.status))
      const elapsed = table.since ? Math.max(1, Math.floor((Date.now() - new Date(table.since).getTime()) / 60000)) : 0
      return <button className={`floor-table floor-${table.status.toLowerCase()}`} key={table.id} onClick={() => setSelected(table)}>
        <div className="floor-table-head"><span className="floor-table-number">{table.name.replace('Table ', '')}</span><span className={`table-label ${table.status.toLowerCase()}`}>{table.status}</span></div>
        <div className={`table-illustration ${table.status.toLowerCase()}`}><span>{table.name.replace('Table ', '')}</span></div>
        <div className="floor-table-foot"><span><UsersRound size={14} /> {table.seats} seats</span>{table.status === 'Occupied' ? <span><Clock3 size={14} /> {elapsed} min</span> : <span>{activeOrder?.id || 'Tap to manage'}</span>}</div>
        {activeOrder && table.status === 'Occupied' && <span className="table-order-id">{activeOrder.id}</span>}
      </button>
    })}</div>
    {selected && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}><section className="modal modal-small" role="dialog" aria-modal="true" aria-label={`${selected.name} details`}><header className="modal-header"><h3>{selected.name}</h3><button className="icon-btn" onClick={() => setSelected(null)}>×</button></header><div className="modal-body">
      <div className="table-detail-status"><i className={`table-status-dot ${selected.status.toLowerCase()}`} /><strong>{selected.status}</strong><span>· {selected.seats} seats</span></div>
      {selected.since && <p className="helper-text">Occupied since {dateTime(selected.since)}{selected.orderId && ` · ${selected.orderId}`}</p>}
      <label className="field-label">Update table status<select className="form-control" value={selected.status} onChange={(event) => updateStatus(selected, event.target.value)}>{states.map((value) => <option key={value}>{value}</option>)}</select></label>
      {selected.status === 'Available' && <Link className="button button-primary full-button" to="/pos" state={{ table: selected.name }}>Start billing at {selected.name}</Link>}
      {selected.status === 'Occupied' && <Link className="button button-outline full-button" to="/orders">View orders on the floor</Link>}
    </div></section></div>}
  </div>
}
