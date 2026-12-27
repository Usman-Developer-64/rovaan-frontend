import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/products', label: 'Products', icon: 'inventory_2' },
  { to: '/admin/orders', label: 'Orders', icon: 'receipt_long' },
  { to: '/admin/customers', label: 'Customers', icon: 'group' },
  { to: '/admin/inventory', label: 'Inventory', icon: 'warehouse' },
  { to: '/admin/analytics', label: 'Sales & Analytics', icon: 'monitoring' },
];

export default function AdminLayout({ title, subtitle, action, children }) {
  const { logoutAdmin, adminOrders, adminProducts } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingOrders = adminOrders.filter((o) => o.status === 'Pending').length;
  const lowStockCount = adminProducts.filter((p) => p.stock <= 6).length;

  const handleLogout = () => {
    logoutAdmin();
    showToast('Signed out of Admin Console.', 'info');
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="p-5 flex flex-col gap-6">
        <div className="flex items-center justify-between px-1">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 text-light-primary">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              spa
            </span>
            <div>
              <span className="font-headline text-headline-sm tracking-wider uppercase block leading-none">
                ROVAAN
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Admin Console
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg font-label text-label-md transition-colors ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.to === '/admin/orders' && pendingOrders > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                        isActive
                          ? 'bg-light-primary-container text-light-on-primary'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {pendingOrders}
                    </span>
                  )}
                  {item.to === '/admin/inventory' && lowStockCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                        isActive
                          ? 'bg-light-primary-container text-light-on-primary'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {lowStockCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-light-outline-variant flex flex-col gap-1.5">
        <a
          href={`${window.location.origin}/home`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-light-primary hover:bg-light-surface-container-low font-label text-label-sm transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            storefront
          </span>
          View Storefront
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error font-label text-label-sm transition-colors text-left"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface-container-low text-light-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant sticky top-0 h-screen flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-light-on-background/40"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 h-full bg-light-surface-container-lowest border-r border-light-outline-variant shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 min-h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface truncate leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="font-body text-body-sm text-light-on-surface-variant truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">{action}</div>
        </header>

        <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 animate-page">{children}</main>

        <footer className="py-4 px-6 border-t border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface-variant flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>ROVAAN Admin Console · Single-Seller Edition</span>
          <span>COD Fulfillment Active</span>
        </footer>
      </div>
    </div>
  );
}
