import { currency, dateTime } from '../utils/format'

export default function BillPreview({ order, settings }) {
  return <article className="receipt">
    <div className="receipt-brand">
      {settings.logo && <img src={settings.logo} alt="Restaurant logo" />}
      <h2>{settings.name}</h2><p>{settings.address}</p><p>{settings.phone}</p><p>GSTIN: {settings.gstin || '29AABCU9603R1ZM'}</p>
    </div>
    <div className="receipt-separator" />
    <div className="receipt-meta"><span>Bill no. <b>{order.id}</b></span><span>{dateTime(order.createdAt)}</span><span>{order.table} · {order.customer}</span></div>
    <table className="receipt-items"><thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead><tbody>
      {order.items.map((item, index) => <tr key={`${item.name}-${index}`}><td>{item.name}<small>{currency(item.price)} each</small></td><td>{item.quantity}</td><td>{currency(item.price * item.quantity)}</td></tr>)}
    </tbody></table>
    <div className="receipt-totals"><div><span>Subtotal</span><b>{currency(order.subtotal ?? order.total - (order.gst || 0) + (order.discount || 0))}</b></div>
      {order.discount > 0 && <div><span>Discount</span><b>−{currency(order.discount)}</b></div>}
      <div><span>GST ({settings.gst}%)</span><b>{currency(order.gst)}</b></div>
      <div className="receipt-grand"><span>Total paid</span><b>{currency(order.total)}</b></div></div>
    <div className="receipt-payment">Paid via {order.payment}</div>
    <p className="receipt-thanks">{settings.footer}</p>
  </article>
}
