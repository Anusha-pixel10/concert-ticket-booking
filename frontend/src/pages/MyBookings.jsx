import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { EmptyState, ErrorMessage, Loading } from '../components/StateMessage.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDateTime, formatPrice, hasStarted, plural } from '../utils/format.js'

const TABS = [
  { id: 'upcoming', label: 'Upcoming', match: (b) => b.status === 'confirmed' && !hasStarted(b.event) },
  { id: 'past', label: 'Past', match: (b) => b.status === 'confirmed' && hasStarted(b.event) },
  { id: 'cancelled', label: 'Cancelled', match: (b) => b.status === 'cancelled' },
]

const EMPTY_COPY = {
  upcoming: 'Concerts you’ve booked will show up here.',
  past: 'Once a concert you booked has started, it moves here.',
  cancelled: 'Bookings you cancel will be listed here.',
}

function StatusPill({ booking }) {
  if (booking.status === 'cancelled') return <span className="pill bg-danger-tint text-danger">Cancelled</span>
  if (hasStarted(booking.event)) return <span className="pill bg-line text-muted">Attended</span>
  return <span className="pill bg-go-tint text-go">Confirmed</span>
}

function BookingTicket({ booking, onCancel }) {
  const { event } = booking
  const inactive = booking.status === 'cancelled'
  return (
    <article className={`ticket ${inactive ? 'opacity-75' : ''}`}>
      <div className="flex-1 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill booking={booking} />
          <span className="text-xs text-muted">Booking #{booking.id}</span>
        </div>
        <h3 className={`mt-2 text-xl font-bold ${inactive ? 'line-through decoration-muted/50' : ''}`}>{event.name}</h3>
        <p className="text-sm font-medium">{event.venue}</p>
        <p className="text-sm text-muted">{formatDateTime(event.starts_at)}</p>
        <p className="mt-2 text-xs text-muted">
          Booked on {formatDateTime(booking.booked_at)}
          {booking.cancelled_at && `, cancelled on ${formatDateTime(booking.cancelled_at)}`}
        </p>
      </div>
      <div className="ticket-stub flex items-center justify-between gap-3 p-5 sm:flex-col sm:justify-center">
        <div className="sm:text-center">
          <div className="font-display text-2xl font-bold">{formatPrice(booking.total_price)}</div>
          <div className="text-xs text-muted">{plural(booking.tickets, 'ticket')}</div>
        </div>
        {booking.can_cancel && !hasStarted(event) && (
          <button className="btn btn-secondary sm:w-full" onClick={() => onCancel(booking)}>Cancel</button>
        )}
      </div>
    </article>
  )
}

export default function MyBookings() {
  const { notify } = useToast()
  const [bookings, setBookings] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('upcoming')
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  const load = useCallback((signal) => {
    setStatus('loading')
    api
      .myBookings({ signal })
      .then((data) => {
        setBookings(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail)
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const confirmCancel = async () => {
    setCancelling(true)
    setCancelError('')
    try {
      await api.cancelBooking(toCancel.id)
      notify(`Booking #${toCancel.id} cancelled. Your tickets were returned.`)
      setToCancel(null)
      load()
    } catch (err) {
      setCancelError(err.detail)
    } finally {
      setCancelling(false)
    }
  }

  const current = TABS.find((t) => t.id === tab)
  const visible = bookings.filter(current.match)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">My bookings</h1>
        <p className="mt-2 text-muted">Everything you’ve booked, in one place.</p>
      </div>

      {status === 'loading' && <Loading label="Loading your bookings…" />}
      {status === 'error' && <ErrorMessage message={error} onRetry={() => load()} />}
      {status === 'ready' && (
        <>
          <div role="tablist" aria-label="Booking status" className="flex gap-2 border-b border-line">
            {TABS.map((t) => {
              const count = bookings.filter(t.match).length
              const selected = t.id === tab
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(t.id)}
                  className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                    selected ? 'border-crimson text-crimson-light' : 'border-transparent text-muted hover:text-fg'
                  }`}
                >
                  {t.label} <span className="ml-1 rounded-full bg-line px-2 py-0.5 text-xs text-fg">{count}</span>
                </button>
              )
            })}
          </div>

          {visible.length === 0 ? (
            <EmptyState title={`No ${current.label.toLowerCase()} bookings`}>
              {EMPTY_COPY[tab]}
              {tab === 'upcoming' && (
                <div className="mt-4">
                  <Link to="/events" className="btn btn-primary">Browse concerts</Link>
                </div>
              )}
            </EmptyState>
          ) : (
            <div role="tabpanel" className="grid gap-5 lg:grid-cols-2">
              {visible.map((b) => (
                <BookingTicket key={b.id} booking={b} onCancel={(x) => { setCancelError(''); setToCancel(x) }} />
              ))}
            </div>
          )}
        </>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${plural(toCancel.tickets, 'ticket')} for ${toCancel.event.name} will be cancelled and returned to the available seats. This can’t be undone.`}
          confirmLabel="Cancel booking"
          busy={cancelling}
          error={cancelError}
          onConfirm={confirmCancel}
          onClose={() => setToCancel(null)}
        />
      )}
    </div>
  )
}
