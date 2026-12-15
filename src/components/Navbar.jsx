import { Bell, Menu, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const titles = {
  '/': 'Dashboard', '/pos': 'POS Billing', '/orders': 'Orders', '/tables': 'Table management',
  '/menu': 'Menu management', '/categories': 'Categories', '/inventory': 'Inventory',
  '/customers': 'Customers', '/reports': 'Reports & analytics', '/settings': 'Settings',
}

export default function Navbar({ onMenu }) {
  const location = useLocation()
  const { notify } = useApp()
  return <header className="topbar">
    <div className="topbar-title">
      <button className="icon-btn menu-trigger" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
      <div><span className="eyebrow">SPICE GARDEN RESTAURANT</span><h1>{titles[location.pathname] || 'Restaurant'}</h1></div>
    </div>
    <div className="topbar-actions">
      <label className="global-search"><Search size={16} /><input placeholder="Search anything..." aria-label="Search anything" onKeyDown={(event) => {
        if (event.key === 'Enter' && event.currentTarget.value.trim()) notify('Use the page filters to search this section.', 'info')
      }} /><kbd>⌘ K</kbd></label>
      <button className="icon-btn notification-btn" aria-label="Notifications" onClick={() => notify('You’re all caught up. No new notifications.', 'info')}><Bell size={18} /><i /></button>
      <div className="topbar-date">{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}</div>
    </div>
  </header>
}
