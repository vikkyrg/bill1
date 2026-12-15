import { useMemo, useState } from 'react'
import { FilePenLine, ImagePlus, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import DataTable from './DataTable'
import Modal from './Modal'
import PageHeader from './PageHeader'

export default function ResourceManager({ collection, title, description, fields, columns, empty, createLabel, rowActions = [], filters, summary }) {
  const app = useApp()
  const records = app[collection]
  const setRecords = app[`set${collection[0].toUpperCase()}${collection.slice(1)}`]
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [filterValues, setFilterValues] = useState({})
  const activeFilters = typeof filters === 'function' ? filters(app) : filters
  const filtered = useMemo(() => records.filter((row) => {
    const text = Object.values(row).map((value) => String(value ?? '')).join(' ').toLowerCase()
    return text.includes(query.toLowerCase()) && Object.entries(filterValues).every(([key, value]) => !value || value === 'All' || String(row[key]) === value)
  }), [records, query, filterValues])

  const openForm = (record = null) => {
    setEditing(record)
    setForm(record ? { ...record } : Object.fromEntries(fields.map((field) => {
      const options = typeof field.options === 'function' ? field.options(app) : field.options
      const value = field.default ?? (field.type === 'checkbox' ? true : field.type === 'select' ? options?.[0] ?? '' : '')
      return [field.key, value]
    })))
    setFormOpen(true)
  }
  const save = (event) => {
    event.preventDefault()
    const invalid = fields.find((field) => field.required && !String(form[field.key] ?? '').trim())
    if (invalid) return app.notify(`${invalid.label} is required.`, 'error')
    for (const field of fields) {
      if (field.type === 'number' && form[field.key] !== '' && Number(form[field.key]) < 0) return app.notify(`${field.label} cannot be negative.`, 'error')
    }
    if (editing) setRecords((items) => items.map((item) => item.id === editing.id ? { ...item, ...form } : item))
    else setRecords((items) => [{ ...form, id: `${collection.slice(0, 1)}${Date.now()}` }, ...items])
    setFormOpen(false)
    app.notify(editing ? `${title.replace(/s$/, '')} updated.` : `${title.replace(/s$/, '')} added.`)
  }
  const remove = (record) => {
    if (!window.confirm(`Delete "${record.name}"? This action cannot be undone.`)) return
    setRecords((items) => items.filter((item) => item.id !== record.id))
    app.notify(`${record.name} deleted.`, 'info')
  }

  const resolvedColumns = [...columns.map((column) => ({
    ...column,
    render: column.render ? (row) => column.render(row, app) : undefined,
  })), {
    key: 'row-actions', label: 'Actions', render: (row) => <div className="row-actions">
      {rowActions.map((action) => <button key={action.label} title={action.label} aria-label={action.label} onClick={() => action.onClick(row, { app, setRecords })}>{action.icon}</button>)}
      <button title="Edit" aria-label="Edit" onClick={() => openForm(row)}><FilePenLine size={16} /></button>
      <button title="Delete" aria-label="Delete" onClick={() => remove(row)}><Trash2 size={16} /></button>
    </div>,
  }]

  return <div className="page-content">
    <PageHeader title={title} description={description} action={<button className="button button-primary" onClick={() => openForm()}><Plus size={16} /> {createLabel || `Add ${title.replace(/s$/, '').toLowerCase()}`}</button>} />
    {summary}
    <DataTable columns={resolvedColumns} rows={filtered} search={{ value: query, placeholder: `Search ${title.toLowerCase()}...` }} onSearch={setQuery}
      filters={<>{activeFilters?.map((filter) => <select className="select-control" key={filter.key} value={filterValues[filter.key] || 'All'} onChange={(event) => setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))}><option>All</option>{filter.options.map((option) => <option key={option}>{option}</option>)}</select>)}</>}
      empty={empty || `No ${title.toLowerCase()} found.`} />
    <Modal open={formOpen} onClose={() => setFormOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${title.replace(/s$/, '').toLowerCase()}`} size="medium">
      <form className="resource-form" onSubmit={save}>
        {fields.map((field) => <label key={field.key} className={`field-label ${field.wide ? 'field-wide' : ''}`}>{field.label}
          {field.type === 'select' ? <select className="form-control" value={form[field.key] ?? ''} required={field.required} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}>{(typeof field.options === 'function' ? field.options(app) : field.options).map((option) => <option key={option}>{option}</option>)}</select>
            : field.type === 'checkbox' ? <span className="toggle-field"><input type="checkbox" checked={Boolean(form[field.key])} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.checked }))} /><span>{form[field.key] ? 'Available' : 'Unavailable'}</span></span>
              : field.type === 'file' ? <span className="upload-field"><input type="file" accept="image/*" onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                if (file.size > 2 * 1024 * 1024) return app.notify('Choose an image smaller than 2 MB.', 'error')
                const reader = new FileReader()
                reader.onload = () => setForm((current) => ({ ...current, [field.key]: reader.result }))
                reader.readAsDataURL(file)
              }} /><span><ImagePlus size={16} /> Choose image (optional)</span>{form[field.key] && <img src={form[field.key]} alt="Preview" />}</span>
                : field.type === 'textarea' ? <textarea className="form-control" rows="3" value={form[field.key] ?? ''} required={field.required} placeholder={field.placeholder} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} />
                  : <input className="form-control" type={field.type || 'text'} min={field.type === 'number' ? '0' : undefined} step={field.step} value={form[field.key] ?? ''} required={field.required} placeholder={field.placeholder} onChange={(event) => setForm((current) => ({ ...current, [field.key]: field.type === 'number' ? (event.target.value === '' ? '' : Number(event.target.value)) : event.target.value }))} />}
        </label>)}
        <div className="modal-actions field-wide"><button type="button" className="button button-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-primary" type="submit">{editing ? 'Save changes' : 'Add record'}</button></div>
      </form>
    </Modal>
  </div>
}
