import { useState } from 'react'
import { ImagePlus, Moon, Save, Sun } from 'lucide-react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

export default function Settings() {
  const { settings, setSettings, notify } = useApp()
  const [form, setForm] = useState({ ...settings })
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const uploadLogo = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return notify('Choose an image file for the logo.', 'error')
    if (file.size > 2 * 1024 * 1024) return notify('Choose a logo smaller than 2 MB.', 'error')
    const reader = new FileReader()
    reader.onload = () => update('logo', reader.result)
    reader.readAsDataURL(file)
  }
  const save = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.address.trim()) return notify('Restaurant name and address are required.', 'error')
    setSettings({ ...form, gst: Number(form.gst) })
    notify('Restaurant settings saved.')
  }
  const toggleTheme = () => {
    const next = !form.darkMode
    update('darkMode', next)
    setSettings({ ...form, darkMode: next })
  }
  return <div className="page-content">
    <PageHeader title="Settings" description="Manage your restaurant details and billing preferences." action={<button className="button button-primary" onClick={save}><Save size={16} /> Save changes</button>} />
    <form className="settings-layout" onSubmit={save}>
      <div className="settings-main">
        <section className="panel settings-panel"><div className="settings-section-head"><div className="settings-section-icon"><span>01</span></div><div><h3>Restaurant profile</h3><p>This information appears on receipts and customer invoices.</p></div></div>
          <div className="settings-fields"><label className="field-label field-wide">Restaurant name<input className="form-control" value={form.name} required onChange={(event) => update('name', event.target.value)} /></label>
            <label className="field-label field-wide">Restaurant logo<span className="logo-upload"><span className="logo-preview">{form.logo ? <img src={form.logo} alt="Restaurant logo preview" /> : <ImagePlus size={21} />}</span><input type="file" accept="image/*" onChange={uploadLogo} /><span><b>Upload logo</b><small>PNG or JPG, up to 2 MB</small></span></span></label>
            <label className="field-label field-wide">Address<textarea className="form-control" rows="2" value={form.address} required onChange={(event) => update('address', event.target.value)} /></label>
            <label className="field-label">Phone number<input className="form-control" value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
            <label className="field-label">Email address<input className="form-control" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} /></label>
          </div>
        </section>
        <section className="panel settings-panel"><div className="settings-section-head"><div className="settings-section-icon"><span>02</span></div><div><h3>Billing & tax</h3><p>Set the tax and currency used for your bills.</p></div></div>
          <div className="settings-fields">          <label className="field-label">GSTIN<input className="form-control" value={form.gstin} onChange={(event) => update('gstin', event.target.value)} /></label><label className="field-label">Currency<span className="currency-static">Indian Rupee (₹)</span></label>
            <label className="field-label">GST percentage<input className="form-control" type="number" min="0" max="100" step="0.1" value={form.gst} onChange={(event) => update('gst', event.target.value)} /></label>
            <label className="field-label">Tax calculation<span className="tax-note">Inclusive on subtotal less discount</span></label>
            <label className="field-label field-wide">Receipt footer message<input className="form-control" value={form.footer} onChange={(event) => update('footer', event.target.value)} /></label>
          </div>
        </section>
      </div>
      <aside className="settings-aside">
        <section className="panel settings-panel"><div className="settings-section-head"><div className="settings-section-icon"><span>03</span></div><div><h3>Appearance</h3><p>Make the workspace yours.</p></div></div>
          <div className="theme-toggle"><div className="theme-icon">{form.darkMode ? <Moon size={18} /> : <Sun size={18} />}</div><div><strong>{form.darkMode ? 'Dark mode' : 'Light mode'}</strong><span>{form.darkMode ? 'Easy on the eyes' : 'Clean and bright'}</span></div><button type="button" className={`switch ${form.darkMode ? 'on' : ''}`} onClick={toggleTheme} aria-label="Toggle dark mode"><i /></button></div>
        </section>
        <section className="panel settings-panel help-card"><div className="help-mark">SG</div><h3>Spice Garden POS</h3><p>This frontend demo stores your changes locally in this browser. No restaurant data is sent to a server.</p><span>DEMO VERSION · 1.0</span></section>
      </aside>
      <div className="settings-save-mobile"><button className="button button-primary" type="submit"><Save size={16} /> Save changes</button></div>
    </form>
  </div>
}
