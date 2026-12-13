import { useState } from 'react'
import { api } from '../api/client.js'
import { fromLocalInput, toLocalInput } from '../utils/format.js'
import Modal from './Modal.jsx'

/** Admin form to add a concert, or to edit an existing one when `event` is given. */
export default function EventFormModal({ event, categories, onClose, onSaved }) {
  const editing = Boolean(event)
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? categories[0] ?? '',
    starts_at: event ? toLocalInput(event.starts_at) : '',
    ticket_price: event?.ticket_price ?? '',
    seats_available: '',
    description: event?.description ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const payload = {
      code: form.code,
      name: form.name,
      venue: form.venue,
      category: form.category,
      starts_at: fromLocalInput(form.starts_at),
      ticket_price: Number(form.ticket_price),
      description: form.description,
    }
    try {
      if (editing) await api.updateEvent(event.id, payload)
      else await api.createEvent({ ...payload, seats_available: Number(form.seats_available) })
      onSaved(editing ? 'Concert updated' : 'Concert added')
    } catch (err) {
      setError(err.detail)
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title={editing ? 'Edit concert' : 'Add a concert'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="event-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add concert'}
          </button>
        </>
      }
    >
      <form id="event-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="e-code">Event code</label>
          <input id="e-code" className="field uppercase" required minLength={3} maxLength={20} value={form.code} onChange={set('code')} placeholder="e.g. ROC-021" />
          <p className="mt-1 text-xs text-muted">Must be unique across all events.</p>
        </div>
        <div>
          <label className="field-label" htmlFor="e-category">Genre</label>
          <select id="e-category" className="field capitalize" value={form.category} onChange={set('category')}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="e-name">Concert name</label>
          <input id="e-name" className="field" required maxLength={150} value={form.name} onChange={set('name')} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="e-venue">Venue</label>
          <input id="e-venue" className="field" required maxLength={150} value={form.venue} onChange={set('venue')} />
        </div>
        <div>
          <label className="field-label" htmlFor="e-start">Date and time</label>
          <input id="e-start" type="datetime-local" className="field" required value={form.starts_at} onChange={set('starts_at')} />
        </div>
        <div>
          <label className="field-label" htmlFor="e-price">Ticket price (₹)</label>
          <input id="e-price" type="number" className="field" required min="0" step="0.01" value={form.ticket_price} onChange={set('ticket_price')} />
        </div>
        {!editing && (
          <div>
            <label className="field-label" htmlFor="e-seats">Seats available</label>
            <input id="e-seats" type="number" className="field" required min="0" step="1" value={form.seats_available} onChange={set('seats_available')} />
          </div>
        )}
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="e-desc">Description (optional)</label>
          <textarea id="e-desc" rows={3} maxLength={2000} className="field" value={form.description} onChange={set('description')} />
        </div>
        {editing && <p className="text-xs text-muted sm:col-span-2">To change the number of seats, use “Add seats” on the event.</p>}
        {error && <p role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm font-medium text-danger sm:col-span-2">{error}</p>}
      </form>
    </Modal>
  )
}
