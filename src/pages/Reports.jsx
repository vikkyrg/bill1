import { useMemo, useState } from 'react'
import { IndianRupee, ShoppingBag, ReceiptText, BadgePercent } from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { currency } from '../utils/format'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'

const colors = ['#e98745', '#7359bb', '#52a88a', '#eca844']
const periods = ['Daily', 'Weekly', 'Monthly']

export default function Reports() {
  const { orders, products } = useApp()
  const [period, setPeriod] = useState('Weekly')
  const [range, setRange] = useState('Last 30 days')
  const data = useMemo(() => {
    const now = new Date()
    const days = range === 'Last 7 days' ? 7 : range === 'Last 90 days' ? 90 : 30
    const filtered = orders.filter((order) => order.status !== 'Cancelled' && Date.now() - new Date(order.createdAt).getTime() <= days * 86400000)
    const bins = period === 'Daily' ? Array.from({ length: 8 }, (_, index) => {
      const day = new Date(now); day.setDate(day.getDate() - (7 - index))
      return { label: day.toLocaleDateString('en-IN', { weekday: 'short' }), start: day.toDateString(), orders: [], sales: 0 }
    }) : period === 'Weekly' ? Array.from({ length: 6 }, (_, index) => ({ label: `Week ${index + 1}`, orders: [], sales: 0, start: index })) : Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
      return { label: month.toLocaleDateString('en-IN', { month: 'short' }), year: month.getFullYear(), month: month.getMonth(), orders: [], sales: 0 }
    })
    filtered.forEach((order) => {
      const date = new Date(order.createdAt)
      const bin = period === 'Daily' ? bins.find((item) => item.start === date.toDateString()) : period === 'Monthly' ? bins.find((item) => item.month === date.getMonth() && item.year === date.getFullYear()) : bins[Math.min(5, Math.floor((Date.now() - date.getTime()) / (7 * 86400000)))]
      if (bin) { bin.orders.push(order); bin.sales += order.total }
    })
    return { filtered, bins }
  }, [orders, period, range])
  const revenue = data.filtered.reduce((sum, order) => sum + order.total, 0)
  const gst = data.filtered.reduce((sum, order) => sum + (order.gst || 0), 0)
  const discounts = data.filtered.reduce((sum, order) => sum + (order.discount || 0), 0)
  const paymentData = ['Cash', 'UPI', 'Card'].map((name) => ({ name, value: data.filtered.filter((order) => order.payment === name).reduce((sum, order) => sum + order.total, 0) }))
  const productMap = {}
  const categoryMap = {}
  data.filtered.forEach((order) => order.items.forEach((item) => {
    productMap[item.name] = (productMap[item.name] || 0) + item.quantity
  }))
  const topProducts = Object.entries(productMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }))
  return <div className="page-content">
    <PageHeader title="Reports & analytics" description="A clear picture of sales, payments and menu performance." action={<select className="select-control" value={range} onChange={(event) => setRange(event.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>Last 90 days</option></select>} />
    <div className="stats-grid reports-stats"><StatCard label="Total revenue" value={currency(revenue)} note={range.toLowerCase()} icon={IndianRupee} tone="orange" /><StatCard label="Total orders" value={data.filtered.length} note={range.toLowerCase()} icon={ShoppingBag} tone="purple" /><StatCard label="GST collected" value={currency(gst)} note="Included in total sales" icon={ReceiptText} tone="green" /><StatCard label="Discounts given" value={currency(discounts)} note="Promotions and offers" icon={BadgePercent} tone="blue" /></div>
    <div className="report-charts"><section className="panel"><div className="panel-heading"><div><h3>Sales performance</h3><p>Revenue and order volume</p></div><div className="period-tabs">{periods.map((value) => <button key={value} className={period === value ? 'active' : ''} onClick={() => setPeriod(value)}>{value}</button>)}</div></div>
      <div className="chart-area report-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={data.bins} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid stroke="#eef0f3" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9098a5', fontSize: 12 }} /><YAxis yAxisId="sales" axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(value / 1000)}k`} tick={{ fill: '#9098a5', fontSize: 11 }} /><YAxis yAxisId="orders" orientation="right" hide /><Tooltip formatter={(value, name) => [name === 'sales' ? currency(value) : value, name === 'sales' ? 'Revenue' : 'Orders']} /><Legend /><Bar yAxisId="sales" dataKey="sales" name="Revenue" fill="#e98745" radius={[5, 5, 0, 0]} maxBarSize={38} /><Bar yAxisId="orders" dataKey={(item) => item.orders.length} name="Orders" fill="#b9c9e8" radius={[5, 5, 0, 0]} maxBarSize={38} /></ComposedChart></ResponsiveContainer></div>
    </section>
    <section className="panel payment-report"><div className="panel-heading"><div><h3>Payment methods</h3><p>Sales by payment type</p></div></div><div className="payment-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={paymentData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={4} stroke="none">{paymentData.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}</Pie><Tooltip formatter={(value) => currency(value)} /></PieChart></ResponsiveContainer><div className="donut-label"><strong>{currency(revenue)}</strong><span>revenue</span></div></div><div className="status-legend">{paymentData.map((item, index) => <div key={item.name}><span><i className="legend-dot" style={{ background: colors[index] }} />{item.name}</span><b>{currency(item.value)}</b></div>)}</div></section></div>
    <div className="report-lower"><section className="panel"><div className="panel-heading"><div><h3>Best-selling products</h3><p>Units sold during selected period</p></div></div>{topProducts.length ? topProducts.map((item, index) => <div className="report-product" key={item.name}><span className="seller-number">0{index + 1}</span><strong>{item.name}</strong><div className="report-bar"><i style={{ width: `${Math.max(14, item.count / (topProducts[0]?.count || 1) * 100)}%` }} /></div><b>{item.count} sold</b></div>) : <div className="empty-state">No product sales in this period.</div>}</section>
    <section className="panel"><div className="panel-heading"><div><h3>Category-wise sales</h3><p>Revenue from menu categories</p></div></div>{(() => {
      data.filtered.forEach((order) => order.items.forEach((item) => {
        const name = item.category || products.find((product) => product.name === item.name)?.category || 'Menu items'
        categoryMap[name] = (categoryMap[name] || 0) + item.price * item.quantity
      }))
      const list = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
      return list.length ? list.map(([name, amount], index) => <div className="category-report" key={name}><span className="category-report-dot" style={{ background: colors[index % colors.length] }} /><span>{name}</span><b>{currency(amount)}</b></div>) : <div className="empty-state">No category sales in this period.</div>
    })()}</section></div>
  </div>
}
