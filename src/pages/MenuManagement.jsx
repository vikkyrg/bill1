import ResourceManager from '../components/ResourceManager'
import { currency, fallbackFoodImage } from '../utils/format'

const fields = [
  { key: 'name', label: 'Item name', required: true },
  { key: 'category', label: 'Category', type: 'select', required: true, options: (app) => app.categories.map((item) => item.name) },
  { key: 'price', label: 'Price (₹)', type: 'number', required: true, step: '0.01' },
  { key: 'type', label: 'Food type', type: 'select', options: ['Veg', 'Non-Veg'] },
  { key: 'available', label: 'Availability', type: 'checkbox' },
  { key: 'description', label: 'Description', type: 'textarea', wide: true },
  { key: 'image', label: 'Product image', type: 'file', wide: true },
]

export default function MenuManagement() {
  return <ResourceManager collection="products" title="Menu items" description="Create and maintain the dishes available on your menu." createLabel="Add menu item" fields={fields} empty="No menu items found." filters={(app) => [{ key: 'category', options: [...new Set(app.products.map((item) => item.category).filter(Boolean))] }, { key: 'type', options: ['Veg', 'Non-Veg'] }]} columns={[
    { key: 'name', label: 'Item', render: (row) => <div className="menu-item-cell"><img src={row.image || fallbackFoodImage} alt="" onError={(event) => { event.currentTarget.src = fallbackFoodImage }} /><div><strong>{row.name}</strong><span>{row.description || 'Freshly prepared in our kitchen'}</span></div></div> },
    { key: 'category', label: 'Category' },
    { key: 'type', label: 'Type', render: (row) => <span className={`food-type-label ${row.type === 'Veg' ? 'veg' : 'nonveg'}`}><i />{row.type}</span> },
    { key: 'price', label: 'Price', render: (row) => <strong>{currency(row.price)}</strong> },
    { key: 'available', label: 'Availability', render: (row, app) => <button className={`availability-toggle ${row.available ? 'enabled' : ''}`} onClick={() => { app.setProducts((items) => items.map((item) => item.id === row.id ? { ...item, available: !item.available } : item)); app.notify(`${row.name} ${row.available ? 'marked unavailable' : 'is now available'}.`, 'info') }}><i />{row.available ? 'Available' : 'Unavailable'}</button> },
  ]} />
}
