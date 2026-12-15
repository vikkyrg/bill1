import { ArrowDownToLine, ArrowUpFromLine, TriangleAlert } from 'lucide-react'
import ResourceManager from '../components/ResourceManager'
import { useApp } from '../context/AppContext'
import { currency } from '../utils/format'

function adjustStock(row, direction, app, setRecords) {
  const promptValue = window.prompt(`${direction === 'in' ? 'Stock in' : 'Stock out'} for ${row.name} (${row.unit}):`, '1')
  if (promptValue === null) return
  const amount = Number(promptValue)
  if (!Number.isFinite(amount) || amount <= 0) return app.notify('Enter a stock quantity greater than zero.', 'error')
  if (direction === 'out' && amount > row.stock) return app.notify(`Only ${row.stock} ${row.unit} available.`, 'error')
  setRecords((items) => items.map((item) => item.id === row.id ? { ...item, stock: Number((item.stock + (direction === 'in' ? amount : -amount)).toFixed(2)) } : item))
  app.notify(`${direction === 'in' ? 'Stock added to' : 'Stock removed from'} ${row.name}.`)
}

export default function Inventory() {
  const { inventory } = useApp()
  const lowStockCount = inventory.filter((item) => item.stock < item.minimum).length
  return <ResourceManager collection="inventory" title="Inventory" description="Track ingredients, stock levels and purchase costs." fields={[
    { key: 'name', label: 'Ingredient name', required: true },
    { key: 'category', label: 'Category', type: 'select', options: ['Produce', 'Grains', 'Dairy', 'Meat', 'Essentials', 'Spices'] },
    { key: 'stock', label: 'Current stock', type: 'number', required: true, step: '0.1' },
    { key: 'unit', label: 'Unit', type: 'select', options: ['kg', 'g', 'L', 'ml', 'pcs', 'pack'] },
    { key: 'minimum', label: 'Minimum stock', type: 'number', required: true, step: '0.1' },
    { key: 'price', label: 'Purchase price per unit (₹)', type: 'number', required: true, step: '0.01' },
  ]} filters={[{ key: 'category', options: ['Produce', 'Grains', 'Dairy', 'Meat', 'Essentials', 'Spices'] }]}
    rowActions={[
      { label: 'Stock in', icon: <ArrowDownToLine size={16} />, onClick: (row, { app, setRecords }) => adjustStock(row, 'in', app, setRecords) },
      { label: 'Stock out', icon: <ArrowUpFromLine size={16} />, onClick: (row, { app, setRecords }) => adjustStock(row, 'out', app, setRecords) },
    ]}
    summary={<div className={`inventory-alert ${lowStockCount ? '' : 'inventory-healthy'}`}><TriangleAlert size={18} /><div><strong>{lowStockCount ? 'Low stock alert' : 'Stock levels healthy'}</strong><span>{lowStockCount ? ` ${lowStockCount} ingredient${lowStockCount === 1 ? ' is' : 's are'} below minimum. Restock soon to avoid service interruptions.` : ' All ingredients are at or above their minimum stock levels.'}</span></div></div>}
    columns={[
      { key: 'name', label: 'Ingredient', render: (row) => <strong className="table-primary">{row.name}</strong> },
      { key: 'category', label: 'Category' },
      { key: 'stock', label: 'Current stock', render: (row) => <strong>{row.stock} {row.unit}</strong> },
      { key: 'minimum', label: 'Minimum', render: (row) => `${row.minimum} ${row.unit}` },
      { key: 'price', label: 'Purchase price', render: (row) => currency(row.price) },
      { key: 'status', label: 'Stock status', render: (row) => <span className={`status-pill ${row.stock < row.minimum ? 'status-low' : 'status-completed'}`}>{row.stock < row.minimum ? 'Low stock' : 'In stock'}</span> },
    ]} />
}
