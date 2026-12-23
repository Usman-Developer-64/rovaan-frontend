import { Navigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export default function AdminRoute({ children }) {
  const { adminUser, authReady } = useStore();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-primary animate-pulse" aria-hidden="true">
            spa
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant">Verifying admin session…</p>
        </div>
      </div>
    );
  }

  if (!adminUser || adminUser.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
