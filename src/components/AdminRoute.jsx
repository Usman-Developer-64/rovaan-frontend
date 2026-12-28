import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const ADMIN_IDLE_TIMEOUT_MS = 60 * 60 * 1000; // 1 hour of inactivity
const LAST_ACTIVITY_KEY = 'rovaan_admin_last_activity';
const CHECK_INTERVAL_MS = 30 * 1000; // check every 30s

function readLastActivity() {
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastActivity(ts) {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(ts));
  } catch {
    // ignore storage errors
  }
}

function clearLastActivity() {
  try {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
  } catch {
    // ignore storage errors
  }
}

export default function AdminRoute({ children }) {
  const { adminUser, authReady, logoutAdmin } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady || !adminUser || adminUser.role !== 'admin') return undefined;

    const expireSession = () => {
      clearLastActivity();
      logoutAdmin();
      showToast('Session expired after 1 hour of inactivity. Please sign in again.', 'info');
      navigate('/admin/login', { replace: true });
    };

    const existingTs = readLastActivity();
    if (existingTs && Date.now() - existingTs >= ADMIN_IDLE_TIMEOUT_MS) {
      expireSession();
      return undefined;
    }

    // Initialize activity timestamp on fresh login
    let lastWrite = Date.now();
    writeLastActivity(lastWrite);

    const recordActivity = () => {
      const now = Date.now();
      // Throttle localStorage writes to once every 30 seconds
      if (now - lastWrite >= 30 * 1000) {
        lastWrite = now;
        writeLastActivity(now);
      }
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const timer = window.setInterval(() => {
      const stored = readLastActivity() || lastWrite;
      if (Date.now() - stored >= ADMIN_IDLE_TIMEOUT_MS) {
        expireSession();
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.clearInterval(timer);
    };
  }, [authReady, adminUser, logoutAdmin, showToast, navigate]);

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
