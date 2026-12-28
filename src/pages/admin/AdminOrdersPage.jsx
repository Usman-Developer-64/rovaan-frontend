import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { TableSkeleton } from '../../components/LoadingUI.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES, ORDER_STATUSES } from '../../utils/format.js';

export default function AdminOrdersPage() {
  const { adminOrders: orders, deleteOrder, adminLoading, adminLoaded, adminError, refreshAdminData } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const requestDeleteOrder = (order) => {
    confirm({
      title: `Delete Order ${order.id}?`,
      message: `Are you sure you want to delete this order (${order.id})? This action cannot be undone.`,
      confirmLabel: 'Delete Order',
      variant: 'destructive',
      icon: 'delete',
      onConfirm: async () => {
        try {
          await deleteOrder(order.id);
          showToast(`Order ${order.id} deleted.`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <AdminLayout
      title="Order Management"
      subtitle={`${orders.length} Cash on Delivery orders across all statuses.`}
    >
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...ORDER_STATUSES].map((status) => {
          const active = statusFilter === status;
          const count = status === 'All' ? orders.length : orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
              }`}
            >
              {status} <span className="tabular-nums opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Order ID, customer, city, or phone…"
          className="w-full pl-11 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary focus:ring-0"
        />
      </div>

      {/* Table */}
      {adminLoading && !adminLoaded ? (
        <TableSkeleton rows={6} columns={6} />
      ) : adminError && !adminLoaded ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-error" aria-hidden="true">cloud_off</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">{adminError}</p>
          <button type="button" onClick={refreshAdminData} className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            Try Again
          </button>
        </div>
      ) : (
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Order ID</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Date</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Items</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Total</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center font-body text-body-md text-light-on-surface-variant">
                    No orders match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-mono-md font-medium whitespace-nowrap">{o.id}</td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">{o.date}</td>
                    <td className="px-4 py-3">
                      <p className="font-title text-title-sm text-light-on-surface">{o.customerName}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{o.customerEmail || '—'}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{o.city} · {o.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm tabular-nums">{o.items.reduce((s, i) => s + i.qty, 0)} bottle(s)</td>
                    <td className="px-4 py-3 font-title text-title-sm tabular-nums whitespace-nowrap">{formatPKR(o.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${ORDER_STATUS_STYLES[o.status] || ''}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/order-details/${o.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-light-primary"
                        >
                          Manage
                        </Link>
                        <button
                          type="button"
                          onClick={() => requestDeleteOrder(o)}
                          aria-label={`Delete order ${o.id}`}
                          className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-error hover:bg-light-error-container/60 hover:border-light-error"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">delete</span>
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </AdminLayout>
  );
}
