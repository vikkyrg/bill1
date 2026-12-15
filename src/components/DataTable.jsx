import { Search } from 'lucide-react'

export default function DataTable({ columns, rows, empty = 'No records found.', search, onSearch, filters, className = '' }) {
  return <div className={`table-card ${className}`}>
    {(search || filters) && <div className="table-toolbar">
      {search && <label className="search-field"><Search size={16} /><input value={search.value} onChange={(event) => onSearch(event.target.value)} placeholder={search.placeholder || 'Search...'} /></label>}
      {filters}
    </div>}
    <div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead>
      <tbody>{rows.length ? rows.map((row, index) => <tr key={row.id || index}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>) : <tr><td className="empty-cell" colSpan={columns.length}>{empty}</td></tr>}</tbody>
    </table></div>
  </div>
}
