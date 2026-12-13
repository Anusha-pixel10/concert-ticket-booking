import { useState } from 'react'

export const EMPTY_FILTERS = { q: '', category: '', venue: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' }

const MORE_KEYS = ['venue', 'dateFrom', 'dateTo', 'minPrice', 'maxPrice']

/** Search box, genre chips and an expandable panel for venue, date and price filters. */
export default function EventFilters({ filters, categories, onChange }) {
  const [open, setOpen] = useState(false)
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const activeMore = MORE_KEYS.filter((k) => filters[k] !== '').length
  const anyActive = Object.values(filters).some((v) => v !== '')

  return (
    <section aria-label="Search and filter concerts" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input type="search" className="field !pl-11" placeholder="Search by concert or venue" aria-label="Search by concert or venue" value={filters.q} onChange={set('q')} />
        </div>
        <button type="button" className="btn btn-secondary" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide filters' : 'More filters'}
          {activeMore > 0 && <span className="rounded-full bg-crimson px-2 text-xs text-white">{activeMore}</span>}
        </button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Genre">
        {['', ...categories].map((cat) => {
          const selected = filters.category === cat
          return (
            <button
              key={cat || 'all'}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ ...filters, category: cat })}
              className={`shrink-0 rounded-md border px-4 py-1.5 text-sm font-semibold transition-colors ${cat ? 'capitalize' : ''} ${
                selected ? 'border-crimson bg-crimson text-white' : 'border-line bg-surface text-muted hover:border-crimson hover:text-crimson-light'
              }`}
            >
              {cat || 'All genres'}
            </button>
          )
        })}
      </div>

      {open && (
        <div className="grid gap-4 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="field-label" htmlFor="f-venue">Venue</label>
            <input id="f-venue" className="field" value={filters.venue} onChange={set('venue')} placeholder="e.g. Lantern Hall" />
          </div>
          <div>
            <label className="field-label" htmlFor="f-from">From date</label>
            <input id="f-from" type="date" className="field" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={set('dateFrom')} />
          </div>
          <div>
            <label className="field-label" htmlFor="f-to">To date</label>
            <input id="f-to" type="date" className="field" value={filters.dateTo} min={filters.dateFrom || undefined} onChange={set('dateTo')} />
          </div>
          <div>
            <label className="field-label" htmlFor="f-min">Lowest price (₹)</label>
            <input id="f-min" type="number" min="0" className="field" value={filters.minPrice} onChange={set('minPrice')} />
          </div>
          <div>
            <label className="field-label" htmlFor="f-max">Highest price (₹)</label>
            <input id="f-max" type="number" min="0" className="field" value={filters.maxPrice} onChange={set('maxPrice')} />
          </div>
        </div>
      )}

      {anyActive && (
        <button type="button" className="text-sm font-semibold text-crimson-light hover:underline" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear all filters
        </button>
      )}
    </section>
  )
}
