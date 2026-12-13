/** Loading, error and empty states share one look so pages feel consistent. */
export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-muted" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-crimson" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-lg border border-danger/30 bg-danger-tint p-6 text-center">
      <p className="font-semibold text-danger">{message}</p>
      {onRetry && <button className="btn btn-secondary mt-4" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-line px-6 py-14 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mx-auto mt-2 max-w-sm text-sm text-muted">{children}</div>
    </div>
  )
}
