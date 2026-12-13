import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import BookModal from '../components/BookModal.jsx'
import EventFilters, { EMPTY_FILTERS } from '../components/EventFilters.jsx'
import { EmptyState, ErrorMessage, Loading } from '../components/StateMessage.jsx'
import TicketCard from '../components/TicketCard.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { endOfDayIso, formatPrice, plural, startOfDayIso } from '../utils/format.js'
import { useDebounce } from '../utils/useDebounce.js'

/** Turns the UI filter state into the query parameters the search endpoint expects. */
function toSearchParams(f) {
  return {
    q: f.q.trim(),
    category: f.category,
    venue: f.venue.trim(),
    date_from: f.dateFrom ? startOfDayIso(f.dateFrom) : '',
    date_to: f.dateTo ? endOfDayIso(f.dateTo) : '',
    min_price: f.minPrice,
    max_price: f.maxPrice,
  }
}

export default function Events() {
  const { notify } = useToast()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [categories, setCategories] = useState([])
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const debounced = useDebounce(filters, 300)
  const isFiltered = useMemo(() => Object.values(debounced).some((v) => v !== ''), [debounced])

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    const options = { signal: controller.signal }
    const request = isFiltered ? api.searchEvents(toSearchParams(debounced), options) : api.listEvents(options)
    request
      .then((data) => {
        setEvents(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail)
        setStatus('error')
      })
    return () => controller.abort()
  }, [debounced, isFiltered, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  const handleBooked = (result) => {
    setBooking(null)
    notify(`Booked ${plural(result.tickets, 'ticket')} for ${result.event.name} (${formatPrice(result.total_price)})`)
    reload()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">Upcoming concerts</h1>
        <p className="mt-2 text-muted">Pick a night, choose your tickets, and you’re in.</p>
      </div>

      <EventFilters filters={filters} categories={categories} onChange={setFilters} />

      {status === 'loading' && <Loading label="Finding concerts…" />}
      {status === 'error' && <ErrorMessage message={error} onRetry={reload} />}
      {status === 'ready' && events.length === 0 && (
        <EmptyState title={isFiltered ? 'No concerts match these filters' : 'No upcoming concerts yet'}>
          {isFiltered ? (
            <>
              Try a different genre or a wider date and price range.
              <div className="mt-4">
                <button className="btn btn-secondary" onClick={() => setFilters(EMPTY_FILTERS)}>Clear all filters</button>
              </div>
            </>
          ) : (
            'New concerts are added regularly. Check back soon.'
          )}
        </EmptyState>
      )}
      {status === 'ready' && events.length > 0 && (
        <>
          <p className="text-sm text-muted" aria-live="polite">
            {plural(events.length, 'concert')} {isFiltered ? 'found' : 'coming up'}
            {'. '}
            <Link to="/bookings" className="font-semibold text-crimson-light hover:underline">View my bookings</Link>
          </p>
          <div className="grid gap-5 xl:grid-cols-2">
            {events.map((event) => (
              <TicketCard key={event.id} event={event} onBook={setBooking} />
            ))}
          </div>
        </>
      )}

      {booking && <BookModal event={booking} onClose={() => setBooking(null)} onBooked={handleBooked} />}
    </div>
  )
}
