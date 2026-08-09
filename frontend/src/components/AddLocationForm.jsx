import { useState } from 'react'
import { Plus, X } from 'lucide-react'

export default function AddLocationForm({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', country: '', latitude: '', longitude: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || form.latitude === '' || form.longitude === '') {
      setError('Name, latitude and longitude are required.')
      return
    }
    setBusy(true)
    try {
      await onAdd({
        name: form.name,
        country: form.country,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
      })
      setForm({ name: '', country: '', latitude: '', longitude: '' })
      setOpen(false)
    } catch {
      setError('Could not add location. Please check the values.')
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-cyan/30 bg-cyan/10 px-4 py-2.5 text-sm font-medium text-cyan hover:bg-cyan/20"
      >
        <Plus size={16} /> Add location to monitor
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-5 sm:flex-row sm:items-end sm:flex-wrap">
      <div className="flex flex-1 min-w-[140px] flex-col gap-1">
        <label className="text-[11px] uppercase tracking-wide text-muted">City / Site name</label>
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
          className="rounded-lg border border-line bg-deep px-3 py-2 text-sm outline-none focus:border-cyan/40"
          placeholder="e.g. São Paulo" />
      </div>
      <div className="flex flex-1 min-w-[120px] flex-col gap-1">
        <label className="text-[11px] uppercase tracking-wide text-muted">Country</label>
        <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })}
          className="rounded-lg border border-line bg-deep px-3 py-2 text-sm outline-none focus:border-cyan/40"
          placeholder="Brazil" />
      </div>
      <div className="flex w-28 flex-col gap-1">
        <label className="text-[11px] uppercase tracking-wide text-muted">Latitude</label>
        <input value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })}
          className="rounded-lg border border-line bg-deep px-3 py-2 font-mono text-sm outline-none focus:border-cyan/40"
          placeholder="-23.55" />
      </div>
      <div className="flex w-28 flex-col gap-1">
        <label className="text-[11px] uppercase tracking-wide text-muted">Longitude</label>
        <input value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })}
          className="rounded-lg border border-line bg-deep px-3 py-2 font-mono text-sm outline-none focus:border-cyan/40"
          placeholder="-46.63" />
      </div>
      {error && <p className="w-full text-xs text-alert">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy}
          className="rounded-lg bg-cyan px-4 py-2 text-sm font-medium text-deep hover:bg-cyan/90 disabled:opacity-50">
          {busy ? 'Adding…' : 'Add'}
        </button>
        <button type="button" onClick={() => setOpen(false)}
          className="rounded-lg border border-line p-2 text-muted hover:text-ink">
          <X size={16} />
        </button>
      </div>
    </form>
  )
}
