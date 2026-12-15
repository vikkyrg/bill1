import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function StatCard({ label, value, change, icon: Icon, tone = 'orange', note }) {
  return <article className="stat-card">
    <div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={18} /></div></div>
    <strong className="stat-value">{value}</strong>
    <div className="stat-foot">
      {change && <span className={`stat-change ${change.startsWith('-') ? 'negative' : ''}`}>{change.startsWith('-') ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}{change}</span>}
      <span>{note || 'vs. last week'}</span>
    </div>
  </article>
}
