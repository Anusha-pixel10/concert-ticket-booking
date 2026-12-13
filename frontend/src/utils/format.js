const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export const formatPrice = (amount) => priceFormat.format(Number(amount))

export const hasStarted = (event) => new Date(event.starts_at) <= new Date()

/** Pieces for the date block on a ticket: { month: 'Dec', day: '19', weekday: 'Sat', time: '7:00 pm' } */
export function dateParts(iso) {
  const date = new Date(iso)
  return {
    month: date.toLocaleString('en-IN', { month: 'short' }),
    day: date.toLocaleString('en-IN', { day: 'numeric' }),
    weekday: date.toLocaleString('en-IN', { weekday: 'short' }),
    time: date.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
  }
}

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

/** ISO string -> value for <input type="datetime-local"> in the user's timezone. */
export function toLocalInput(iso) {
  const date = new Date(iso)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

/** <input type="datetime-local"> value -> ISO string (UTC). */
export const fromLocalInput = (value) => new Date(value).toISOString()

export const startOfDayIso = (dateString) => new Date(`${dateString}T00:00:00`).toISOString()
export const endOfDayIso = (dateString) => new Date(`${dateString}T23:59:59.999`).toISOString()

export const plural = (count, singular, pluralForm = `${singular}s`) =>
  `${count} ${count === 1 ? singular : pluralForm}`
