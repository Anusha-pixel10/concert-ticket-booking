import { useState } from 'react'
import { api } from '../api/client.js'
import { formatDateTime, formatPrice, plural } from '../utils/format.js'
import Modal from './Modal.jsx'

/** Lets the person choose how many tickets to buy, then confirms the booking. */
export default function BookModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const max = event.seats_available
  const clamp = (n) => Math.min(Math.max(Number.isFinite(n) ? n : 1, 1), max)
  const total = Number(event.ticket_price) * tickets

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const booking = await api.bookTickets(event.id, tickets)
      onBooked(booking)
    } catch (err) {
      setError(err.detail)
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Book tickets"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? 'Booking…' : `Pay ${formatPrice(total)}`}
          </button>
        </>
      }
    >
      <h3 className="text-lg font-bold">{event.name}</h3>
      <p className="text-sm text-muted">{event.venue}</p>
      <p className="text-sm text-muted">{formatDateTime(event.starts_at)}</p>

      <div className="mt-5 flex items-center justify-between rounded-lg bg-raised p-4">
        <div>
          <label htmlFor="ticket-count" className="text-sm font-semibold">Number of tickets</label>
          <p className="text-xs text-muted">{plural(max, 'seat')} left at {formatPrice(event.ticket_price)} each</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className="btn btn-secondary !px-3" onClick={() => setTickets((n) => clamp(n - 1))} disabled={tickets <= 1} aria-label="One fewer ticket">−</button>
          <input
            id="ticket-count"
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            step={1}
            value={tickets}
            onChange={(e) => setTickets(clamp(parseInt(e.target.value, 10)))}
            className="field !w-16 text-center"
          />
          <button type="button" className="btn btn-secondary !px-3" onClick={() => setTickets((n) => clamp(n + 1))} disabled={tickets >= max} aria-label="One more ticket">+</button>
        </div>
      </div>

      <dl className="mt-4 flex items-baseline justify-between">
        <dt className="text-sm text-muted">Total for {plural(tickets, 'ticket')}</dt>
        <dd className="font-display text-2xl font-bold">{formatPrice(total)}</dd>
      </dl>
      {error && <p role="alert" className="mt-3 rounded-md bg-danger-tint px-3 py-2 text-sm font-medium text-danger">{error}</p>}
    </Modal>
  )
}
