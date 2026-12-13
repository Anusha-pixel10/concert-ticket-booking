import Modal from './Modal.jsx'

/** Asks for confirmation before a destructive action. */
export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel = 'Keep it', busy, error, onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      {error && <p role="alert" className="mt-3 rounded-md bg-danger-tint px-3 py-2 text-sm font-medium text-danger">{error}</p>}
    </Modal>
  )
}
