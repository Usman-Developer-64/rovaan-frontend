import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ConfirmContext = createContext(null);

const VARIANT_STYLES = {
  destructive: {
    iconBg: 'bg-light-error-container text-light-on-error-container',
    btn: 'bg-light-error text-light-on-error hover:opacity-90',
    defaultIcon: 'delete',
  },
  warning: {
    iconBg: 'bg-warning-container text-on-warning-container',
    btn: 'bg-warning text-on-warning hover:opacity-90',
    defaultIcon: 'warning',
  },
  success: {
    iconBg: 'bg-success-container text-on-success-container',
    btn: 'bg-light-primary text-light-on-primary hover:bg-light-primary-container',
    defaultIcon: 'check_circle',
  },
  primary: {
    iconBg: 'bg-light-surface-container-low text-light-primary',
    btn: 'bg-light-primary text-light-on-primary hover:bg-light-primary-container',
    defaultIcon: 'help',
  },
};

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [processing, setProcessing] = useState(false);

  const close = useCallback((result) => {
    if (processing) return;
    setDialog((current) => {
      current?.resolve?.(result);
      return null;
    });
  }, [processing]);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setProcessing(false);
      setDialog({
        title: options.title || 'Please Confirm',
        message: options.message || 'Are you sure you want to continue?',
        confirmLabel: options.confirmLabel || 'Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        variant: options.variant || 'primary',
        icon: options.icon,
        onConfirm: options.onConfirm,
        resolve,
      });
    });
  }, []);

  // Lock background scrolling & support Escape key while dialog is open
  useEffect(() => {
    if (!dialog) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !processing) {
        close(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dialog, processing, close]);

  const handleConfirm = async () => {
    if (!dialog || processing) return;
    if (dialog.onConfirm) {
      setProcessing(true);
      try {
        await dialog.onConfirm();
        const r = dialog.resolve;
        setDialog(null);
        setProcessing(false);
        r?.(true);
      } catch {
        setProcessing(false);
      }
      return;
    }
    const r = dialog.resolve;
    setDialog(null);
    r?.(true);
  };

  const styles = dialog ? VARIANT_STYLES[dialog.variant] || VARIANT_STYLES.primary : VARIANT_STYLES.primary;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {dialog && (
        <div
          className="fixed inset-0 z-[90] bg-light-on-background/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => !processing && close(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="global-confirm-title"
          aria-describedby="global-confirm-desc"
        >
          <div
            className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-xl flex flex-col gap-5 animate-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`w-11 h-11 rounded-full shrink-0 inline-flex items-center justify-center ${styles.iconBg}`}
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {dialog.icon || styles.defaultIcon}
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <h3
                  id="global-confirm-title"
                  className="font-headline text-headline-sm text-light-on-surface leading-snug"
                >
                  {dialog.title}
                </h3>
                <p
                  id="global-confirm-desc"
                  className="font-body text-body-md text-light-on-surface-variant mt-1.5 text-pretty"
                >
                  {dialog.message}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={processing}
                onClick={() => close(false)}
                className="btn-press px-5 py-2.5 rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
              >
                {dialog.cancelLabel}
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleConfirm}
                className={`btn-press px-5 py-2.5 rounded-full font-label text-label-md inline-flex items-center justify-center gap-2 disabled:opacity-60 ${styles.btn}`}
              >
                {processing && (
                  <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
                )}
                <span>{processing ? 'Processing…' : dialog.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx;
}
