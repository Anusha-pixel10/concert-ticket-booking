import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'
import AddSeatsModal from '../components/AddSeatsModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EventFormModal from '../components/EventFormModal.jsx'
import { EmptyState, ErrorMessage, Loading } from '../components/StateMessage.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDateTime, formatPrice, hasStarted } from '../utils/format.js'

/** Admin console: add, edit and delete concerts, and add seats. */
export default function AdminEvents() {
  const { notify } = useToast()
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null) // { type: 'form' | 'seats' | 'delete', event? }
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const load = useCallback(() => {
    setStatus('loading')
    api
      .listEvents({ params: { include_past: true } })
      .then((data) => {
        setEvents(data)
        setStatus('ready')
      })
      .catch((err) => {
        setError(err.detail)
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    load()
    api.categories().then(setCategories).catch(() => {})
  }, [load])

  const saved = (message) => {
    setModal(null)
    notify(message)
    load()
  }

  const confirmDelete = async () => {
    setDeleting(true)
    setDeleteError('')
    try {
      await api.deleteEvent(modal.event.id)
      saved('Concert deleted')
    } catch (err) {
      setDeleteError(err.detail)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Manage events</h1>
          <p className="mt-2 text-muted">Add concerts, update details and release more seats.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ type: 'form' })} disabled={categories.length === 0}>
          Add a concert
        </button>
      </div>

      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorMessage message={error} onRetry={load} />}
      {status === 'ready' && events.length === 0 && (
        <EmptyState title="No events yet">Add your first concert to open ticket sales.</EmptyState>
      )}
      {status === 'ready' && events.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line bg-raised text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Concert</th>
                <th className="px-4 py-3 font-semibold">Date and time</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Seats left</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((event) => {
                const started = hasStarted(event)
                return (
                  <tr key={event.id} className={started ? 'bg-raised/60 text-muted' : ''}>
                    <td className="px-4 py-3 font-semibold">{event.code}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-fg">{event.name}</div>
                      <div className="text-muted">{event.venue}, <span className="capitalize">{event.category}</span></div>
                    </td>
                    <td className="px-4 py-3">
                      {formatDateTime(event.starts_at)}
                      {started && <span className="pill ml-2 bg-line text-muted">Started</span>}
                    </td>
                    <td className="px-4 py-3">{formatPrice(event.ticket_price)}</td>
                    <td className="px-4 py-3">
                      {event.seats_available <= 0 ? <span className="font-semibold text-danger">Sold out</span> : event.seats_available}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button className="btn btn-secondary !px-3 !py-1.5" onClick={() => setModal({ type: 'seats', event })} disabled={started}>Add seats</button>
                        <button className="btn btn-secondary !px-3 !py-1.5" onClick={() => setModal({ type: 'form', event })}>Edit</button>
                        <button className="btn btn-secondary !px-3 !py-1.5 hover:!border-danger hover:!text-danger" onClick={() => { setDeleteError(''); setModal({ type: 'delete', event }) }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === 'form' && <EventFormModal event={modal.event} categories={categories} onClose={() => setModal(null)} onSaved={saved} />}
      {modal?.type === 'seats' && <AddSeatsModal event={modal.event} onClose={() => setModal(null)} onSaved={saved} />}
      {modal?.type === 'delete' && (
        <ConfirmDialog
          title="Delete this concert?"
          message={`“${modal.event.name}” will be removed permanently. Concerts with confirmed bookings can’t be deleted.`}
          confirmLabel="Delete concert"
          busy={deleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}
