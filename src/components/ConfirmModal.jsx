export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-background/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span
            className={`w-10 h-10 rounded-full shrink-0 inline-flex items-center justify-center ${
              destructive
                ? 'bg-light-error-container text-light-on-error-container'
                : 'bg-light-surface-container-low text-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {destructive ? 'delete' : 'help'}
            </span>
          </span>
          <div>
            <h3 id="confirm-modal-title" className="font-headline text-headline-sm text-light-on-surface">
              {title}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-full font-label text-label-md transition-colors ${
              destructive
                ? 'bg-light-error text-light-on-error hover:opacity-90'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
