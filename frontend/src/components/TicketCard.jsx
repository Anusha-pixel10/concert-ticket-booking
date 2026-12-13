import { dateParts, formatPrice, hasStarted, plural } from '../utils/format.js'

function SeatStatus({ seats }) {
  if (seats <= 0) return <span className="font-semibold text-danger">Sold out</span>
  if (seats <= 10) return <span className="font-semibold text-danger">Only {plural(seats, 'seat')} left</span>
  return <span className="text-muted">{plural(seats, 'seat')} available</span>
}

/** One concert, drawn as a ticket with a tear-off stub holding the price and the Book button. */
export default function TicketCard({ event, onBook }) {
  const { month, day, weekday, time } = dateParts(event.starts_at)
  const started = hasStarted(event)
  const soldOut = event.seats_available <= 0
  const label = started ? 'Already started' : soldOut ? 'Sold out' : 'Book tickets'

  return (
    <article className="ticket">
      <div className="flex flex-1 gap-4 p-5">
        <div className="h-fit w-16 shrink-0 rounded-md bg-crimson py-2 text-center text-white" aria-hidden="true">
          <div className="text-xs font-semibold">{month}</div>
          <div className="font-display text-3xl font-bold leading-none">{day}</div>
          <div className="mt-0.5 text-xs text-white/80">{weekday}</div>
        </div>
        <div className="min-w-0">
          <span className="pill border border-line text-muted">{event.category}</span>
          <h3 className="mt-2 text-xl font-bold leading-snug">{event.name}</h3>
          <p className="mt-1 text-sm font-medium">{event.venue}</p>
          <p className="text-sm text-muted">
            <span className="sr-only">Date: </span>
            {weekday}, {day} {month} at {time}
          </p>
          {event.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{event.description}</p>}
          <p className="mt-2 text-sm">
            <SeatStatus seats={event.seats_available} />
          </p>
        </div>
      </div>

      <div className="ticket-stub flex items-center justify-between gap-3 p-5 sm:flex-col sm:justify-center">
        <div className="sm:text-center">
          <div className="font-display text-2xl font-bold">{formatPrice(event.ticket_price)}</div>
          <div className="text-xs text-muted">per ticket</div>
        </div>
        <button className="btn btn-primary sm:w-full" disabled={started || soldOut} onClick={() => onBook(event)}>
          {label}
        </button>
      </div>
    </article>
  )
}
