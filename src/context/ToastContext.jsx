import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((t) => {
          const styles =
            t.type === 'error'
              ? 'bg-light-error text-light-on-error border-light-error'
              : t.type === 'warning'
              ? 'bg-warning text-on-warning border-warning'
              : t.type === 'info'
              ? 'bg-info text-on-info border-info'
              : 'bg-light-primary text-light-on-primary border-light-primary-container';
          const icon =
            t.type === 'error'
              ? 'error'
              : t.type === 'warning'
              ? 'warning'
              : t.type === 'info'
              ? 'info'
              : 'check_circle';

          return (
            <div
              key={t.id}
              className={`animate-toast pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg ${styles}`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                {icon}
              </span>
              <span className="font-body text-body-md flex-1">{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="opacity-80 hover:opacity-100 transition-opacity"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
