import { useState } from 'react'
import { api } from '../api/client.js'
import { plural } from '../utils/format.js'
import Modal from './Modal.jsx'

export default function AddSeatsModal({ event, onClose, onSaved }) {
  const [seats, setSeats] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.addSeats(event.id, Number(seats))
      onSaved(`Added ${plural(Number(seats), 'seat')}`)
    } catch (err) {
      setError(err.detail)
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Add seats"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="seats-form" className="btn btn-primary" disabled={busy || !seats}>{busy ? 'Adding…' : 'Add seats'}</button>
        </>
      }
    >
      <p className="text-sm text-muted">
        <span className="font-semibold text-fg">{event.name}</span> currently has {plural(event.seats_available, 'seat')} available.
      </p>
      <form id="seats-form" onSubmit={submit} className="mt-4">
        <label className="field-label" htmlFor="seats">Seats to add</label>
        <input id="seats" type="number" min="1" step="1" required autoFocus className="field" value={seats} onChange={(e) => setSeats(e.target.value)} />
        {error && <p role="alert" className="mt-3 rounded-md bg-danger-tint px-3 py-2 text-sm font-medium text-danger">{error}</p>}
      </form>
    </Modal>
  )
}
