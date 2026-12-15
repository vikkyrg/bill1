import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, BarChart3, Clock3, CookingPot, IndianRupee, ShoppingBag, UsersRound, Utensils,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { currency, dateTime, fallbackFoodImage } from '../utils/format'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import DataTable from '../components/DataTable'

const weeklyData = [
  { day: 'Mon', revenue: 14600, orders: 72 }, { day: 'Tue', revenue: 18200, orders: 89 },
  { day: 'Wed', revenue: 15900, orders: 76 }, { day: 'Thu', revenue: 21800, orders: 103 },
  { day: 'Fri', revenue: 26400, orders: 128 }, { day: 'Sat', revenue: 32100, orders: 151 },
  { day: 'Sun', revenue: 28700, orders: 136 },
]
const statusColors = { Completed: '#2c9b73', Preparing: '#f1a53b', Pending: '#df7657', Ready: '#7185d5', Cancelled: '#9ca3af' }
const formatAxis = (value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value

export default function Dashboard() {
  const { orders, products, customers, tables, categories, notify } = useApp()
  const [revenueRange, setRevenueRange] = useState('This week')
  const activeOrders = orders.filter((order) => order.status !== 'Cancelled')
  const todayOrders = activeOrders.filter((order) => new Date(order.createdAt).toDateString() === new Date().toDateString())
  const revenue = todayOrders.reduce((sum, order) => sum + order.total, 0) || 24850
  const average = todayOrders.length ? revenue / todayOrders.length : 486
  const statuses = useMemo(() => ['Completed', 'Preparing', 'Pending', 'Ready'].map((name) => ({
    name, value: orders.filter((order) => order.status === name).length,
  })).filter((item) => item.value), [orders])
  const popular = useMemo(() => {
    const quantity = {}
    activeOrders.forEach((order) => order.items.forEach((item) => { quantity[item.name] = (quantity[item.name] || 0) + item.quantity }))
    return Object.entries(quantity).sort((a, b) => b[1] - a[1]).slice(0, 4)
  }, [activeOrders])
  const categorySales = useMemo(() => {
    const totals = {}
    activeOrders.forEach((order) => order.items.forEach((item) => {
      const categoryName = item.category || products.find((product) => product.name === item.name)?.category || 'Other'
      totals[categoryName] = (totals[categoryName] || 0) + item.quantity
    }))
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 4)
    return entries.length ? entries : categories.slice(0, 4).map((item, index) => [item.name, 16 - index * 3])
  }, [activeOrders, products, categories])
  const chartData = revenueRange === 'Last week'
    ? weeklyData.map((item) => ({ ...item, revenue: Math.round(item.revenue * 0.88) }))
    : revenueRange === 'This month'
      ? [
        { day: 'Wk 1', revenue: 72400 }, { day: 'Wk 2', revenue: 83900 },
        { day: 'Wk 3', revenue: 96200 }, { day: 'Wk 4', revenue: 108400 },
      ]
      : weeklyData
  const columns = [
    { key: 'id', label: 'Order ID', render: (row) => <strong className="table-primary">{row.id}</strong> },
    { key: 'customer', label: 'Customer' },
    { key: 'createdAt', label: 'Order time', render: (row) => dateTime(row.createdAt) },
    { key: 'total', label: 'Amount', render: (row) => <strong>{currency(row.total)}</strong> },
    { key: 'status', label: 'Status', render: (row) => <span className={`status-pill status-${row.status.toLowerCase()}`}>{row.status}</span> },
  ]

  return <div className="page-content">
    <PageHeader title="Good afternoon, manager 👋" description="Here’s what’s happening at Spice Garden today." action={<Link className="button button-primary" to="/pos"><ShoppingBag size={16} /> New order</Link>} />
    <div className="stats-grid">
      <StatCard label="Today's revenue" value={currency(revenue)} change="+12.8%" icon={IndianRupee} tone="orange" />
      <StatCard label="Total orders" value={String(todayOrders.length || 51).padStart(2, '0')} change="+8.2%" icon={ShoppingBag} tone="purple" />
      <StatCard label="Average order value" value={currency(average)} change="+4.6%" icon={ArrowUpRight} tone="blue" />
      <StatCard label="Active tables" value={`${tables.filter((table) => table.status === 'Occupied').length}/20`} note="Dining room occupancy" icon={Utensils} tone="green" />
      <StatCard label="Pending orders" value={orders.filter((order) => order.status === 'Pending').length} note="Awaiting kitchen" icon={Clock3} tone="orange" />
      <StatCard label="Total customers" value={customers.length} note="Guest profiles" icon={UsersRound} tone="purple" />
    </div>
    <div className="dashboard-charts">
      <section className="panel revenue-panel">
        <div className="panel-heading"><div><h3>Revenue overview</h3><p>Your sales performance {revenueRange.toLowerCase()}</p></div><select className="select-control" value={revenueRange} onChange={(event) => setRevenueRange(event.target.value)}><option>This week</option><option>Last week</option><option>This month</option></select></div>
        <div className="chart-legend"><span><i className="legend-dot orange-dot" /> Revenue</span><span><i className="legend-dot grey-dot" /> Orders</span><b>+18.6% <ArrowUpRight size={14} /></b></div>
        <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
          <defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#eb8a48" stopOpacity={0.19} /><stop offset="100%" stopColor="#eb8a48" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="#eef0f3" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9098a5', fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9098a5', fontSize: 11 }} tickFormatter={formatAxis} />
          <Tooltip formatter={(value) => currency(value)} contentStyle={{ borderRadius: 12, border: '1px solid #eceef1', boxShadow: '0 8px 24px #17202f12' }} />
          <Area type="monotone" dataKey="revenue" stroke="#e98745" strokeWidth={2.5} fill="url(#revenueFill)" activeDot={{ r: 5 }} />
        </AreaChart></ResponsiveContainer></div>
      </section>
      <section className="panel status-panel">
        <div className="panel-heading"><div><h3>Order status</h3><p>Live order breakdown</p></div><button className="more-button" aria-label="Order summary" onClick={() => notify(`${activeOrders.length} orders across ${statuses.length} active status groups.`, 'info')}>•••</button></div>
        <div className="status-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statuses.length ? statuses : [{ name: 'No orders', value: 1 }]} dataKey="value" nameKey="name" innerRadius={58} outerRadius={80} paddingAngle={4} stroke="none">
          {(statuses.length ? statuses : [{ name: 'No orders' }]).map((entry) => <Cell key={entry.name} fill={statusColors[entry.name] || '#e6e9ed'} />)}
        </Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-label"><strong>{activeOrders.length}</strong><span>orders</span></div></div>
        <div className="status-legend">{['Completed', 'Preparing', 'Pending', 'Ready'].map((name) => <div key={name}><span><i className="legend-dot" style={{ background: statusColors[name] }} />{name}</span><b>{orders.filter((order) => order.status === name).length}</b></div>)}</div>
      </section>
    </div>
    <div className="dashboard-insights">
      <section className="panel weekly-sales-panel"><div className="panel-heading"><div><h3>Weekly sales</h3><p>Revenue by day this week</p></div><span className="mini-chart-badge">7 days</span></div>
        <div className="weekly-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeklyData} margin={{ top: 14, right: 5, left: -24, bottom: 0 }}><CartesianGrid stroke="#eef0f3" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9098a5', fontSize: 10 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9098a5', fontSize: 9 }} tickFormatter={formatAxis} /><Tooltip formatter={(value) => currency(value)} contentStyle={{ borderRadius: 10, border: '1px solid #eceef1' }} /><Bar dataKey="revenue" name="Sales" fill="#e98745" radius={[4, 4, 0, 0]} maxBarSize={28} /></BarChart></ResponsiveContainer></div>
      </section>
      <section className="panel popular-categories-panel"><div className="panel-heading"><div><h3>Popular categories</h3><p>Most ordered menu groups</p></div><button className="more-button" aria-label="Popular category summary" onClick={() => notify(`${categorySales.length} popular categories based on order history.`, 'info')}>•••</button></div>
        <div className="popular-category-list">{categorySales.map(([name, count], index) => <div className="popular-category" key={name}><span className={`category-icon category-tone-${index + 1}`}>{name.slice(0, 1)}</span><div><strong>{name}</strong><span>{count} items ordered</span></div><div className="category-mini-bar"><i style={{ width: `${Math.max(14, count / (categorySales[0]?.[1] || 1) * 100)}%` }} /></div></div>)}</div>
      </section>
    </div>
    <div className="dashboard-bottom">
      <section className="panel recent-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>The latest activity from your restaurant</p></div><Link to="/orders" className="text-link">View all <ArrowUpRight size={14} /></Link></div>
        <DataTable columns={columns} rows={orders.slice(0, 5)} className="embedded-table" empty="Your recent orders will appear here." />
      </section>
      <section className="panel best-panel"><div className="panel-heading"><div><h3>Best sellers</h3><p>Most ordered this week</p></div>      <button className="more-button" aria-label="Best seller options" onClick={() => notify(`${popular.length} best-selling dishes from the current order history.`, 'info')}>•••</button></div>
        <div className="seller-list">{(popular.length ? popular : products.slice(0, 4).map((product, index) => [product.name, 42 - index * 6])).map(([name, count], index) => <div className="seller-row" key={name}>
          <div className={`seller-number n-${index + 1}`}>0{index + 1}</div><img src={products.find((item) => item.name === name)?.image || fallbackFoodImage} alt="" onError={(event) => { event.currentTarget.src = fallbackFoodImage }} /><div className="seller-copy"><strong>{name}</strong><span>{count} orders</span></div><span className="seller-revenue">{currency((products.find((item) => item.name === name)?.price || 140) * count)}</span>
        </div>)}</div>
        <div className="occupancy-card"><div className="occupancy-icon"><UsersRound size={17} /></div><div><strong>{tables.filter((table) => table.status === 'Occupied').length} tables occupied</strong><span>Dining room is looking good</span></div><span className="occupancy-percent">{Math.round(tables.filter((table) => table.status === 'Occupied').length / tables.length * 100)}%</span></div>
      </section>
    </div>
    <div className="quick-metrics"><span><Clock3 size={15} /> Average prep time <b>18 min</b></span><span><CookingPot size={15} /> Pending orders <b>{orders.filter((order) => order.status === 'Pending').length}</b></span><span><UsersRound size={15} /> Loyal customers <b>{customers.length}</b></span><span><BarChart3 size={15} /> Weekly sales <b>{currency(157700)}</b></span></div>
  </div>
}
