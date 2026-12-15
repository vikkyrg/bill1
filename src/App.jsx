import { lazy, Suspense, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import POSBilling from './pages/POSBilling'
import Orders from './pages/Orders'
import Tables from './pages/Tables'
import MenuManagement from './pages/MenuManagement'
import Categories from './pages/Categories'
import Inventory from './pages/Inventory'
import Customers from './pages/Customers'
import Settings from './pages/Settings'
import { useApp } from './context/AppContext'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Reports = lazy(() => import('./pages/Reports'))

function Toast() {
  const { notice, setNotice } = useApp()
  if (!notice) return null
  const Icon = notice.type === 'error' ? XCircle : notice.type === 'info' ? Info : CheckCircle2
  return <div className={`toast toast-${notice.type}`} role="status"><Icon size={18} /><span>{notice.message}</span><button aria-label="Dismiss notification" onClick={() => setNotice(null)}><X size={15} /></button></div>
}

function NotFound() {
  return <div className="not-found"><h2>Page not found</h2><p>That section doesn’t exist in this workspace.</p><a className="button button-primary" href="/">Back to dashboard</a></div>
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  return <div className={`app-shell ${collapsed ? 'app-collapsed' : ''}`}>
    <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} collapsed={collapsed} onCollapse={() => setCollapsed((value) => !value)} />
    <div className="app-main"><Navbar onMenu={() => setMobileOpen(true)} /><main><Suspense fallback={<div className="loading-state"><span className="loading-spinner" /> Loading workspace...</div>}><Routes>
      <Route path="/" element={<Dashboard />} /><Route path="/pos" element={<POSBilling />} />
      <Route path="/orders" element={<Orders />} /><Route path="/tables" element={<Tables />} />
      <Route path="/menu" element={<MenuManagement />} /><Route path="/categories" element={<Categories />} />
      <Route path="/inventory" element={<Inventory />} /><Route path="/customers" element={<Customers />} />
      <Route path="/reports" element={<Reports />} /><Route path="/settings" element={<Settings />} />
      <Route path="*" element={<NotFound />} />
    </Routes></Suspense></main></div>
    <Toast />
  </div>
}
