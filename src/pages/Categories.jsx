import ResourceManager from '../components/ResourceManager'
import { fallbackFoodImage } from '../utils/format'

export default function Categories() {
  return <ResourceManager collection="categories" title="Categories" description="Organize menu items into easy-to-browse groups." fields={[
    { key: 'name', label: 'Category name', required: true },
    { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
    { key: 'image', label: 'Category image URL', placeholder: 'https://example.com/image.jpg', wide: true },
  ]} columns={[
    { key: 'name', label: 'Category', render: (row) => <div className="menu-item-cell category-cell"><img src={row.image || fallbackFoodImage} alt="" onError={(event) => { event.currentTarget.src = fallbackFoodImage }} /><strong>{row.name}</strong></div> },
    { key: 'products', label: 'Menu items', render: (row, app) => app.products.filter((item) => item.category === row.name).length },
    { key: 'status', label: 'Status', render: (row) => <span className={`status-pill status-${row.status.toLowerCase()}`}>{row.status}</span> },
  ]} />
}
