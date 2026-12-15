import { NavLink } from 'react-router-dom'
import {
  BarChart3, BookOpen, Boxes, ChevronLeft, ClipboardList, Coffee, LayoutDashboard,
  LayoutGrid, Settings, ShoppingBag, Users, UtensilsCrossed, X,
} from 'lucide-react'

const links = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'POS Billing', to: '/pos', icon: ShoppingBag },
  { label: 'Orders', to: '/orders', icon: ClipboardList },
  { label: 'Tables', to: '/tables', icon: LayoutGrid },
  { label: 'Menu management', to: '/menu', icon: UtensilsCrossed },
  { label: 'Categories', to: '/categories', icon: BookOpen },
  { label: 'Inventory', to: '/inventory', icon: Boxes },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
]

export default function Sidebar({ open, onClose, collapsed, onCollapse }) {
  return <>
    {open && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark"><Coffee size={21} strokeWidth={2.2} /></div>
        <div className="brand-copy"><strong>spice garden</strong><span>RESTAURANT OS</span></div>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={onClose} title={collapsed ? label : undefined}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/settings" onClick={onClose} title={collapsed ? 'Settings' : undefined}>
          <Settings size={18} strokeWidth={1.8} /><span>Settings</span>
        </NavLink>
        <div className="sidebar-user">
          <div className="avatar">SG</div><div className="user-copy"><strong>Store manager</strong><span>Admin account</span></div>
          <button className="collapse-btn" onClick={onCollapse} aria-label="Collapse sidebar"><ChevronLeft size={17} /></button>
        </div>
      </div>
    </aside>
  </>
}
