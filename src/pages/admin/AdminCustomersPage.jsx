import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { TableSkeleton } from '../../components/LoadingUI.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatPKR } from '../../utils/format.js';

export default function AdminCustomersPage() {
  const { customers, adminLoading, adminLoaded, adminError, refreshAdminData } = useStore();
  const [search, setSearch] = useState('');

  // Always fetch fresh customer list from MongoDB when opening Customer Management
  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const stats = useMemo(() => {
    const activeCount = customers.filter((c) => c.ordersCount > 0).length;
    const totalOrders = customers.reduce((s, c) => s + Number(c.ordersCount || 0), 0);
    const totalSpend = customers.reduce((s, c) => s + Number(c.totalSpent || 0), 0);
    return { activeCount, totalOrders, totalSpend };
  }, [customers]);

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
      );
    });
  }, [customers, search]);

  return (
    <AdminLayout
      title="Customer Management"
      subtitle={`${customers.length} registered & guest · ${stats.activeCount} active · ${stats.totalOrders} orders · ${formatPKR(stats.totalSpend)} lifetime spend`}
    >
      <div className="relative max-w-md">
        <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone, or city…"
          className="w-full pl-11 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:ring-0"
        />
      </div>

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
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">City</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Phone</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Joined</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Orders</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {enriched.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center font-body text-body-sm text-light-on-surface-variant">
                    {search.trim() ? 'No customers match your search.' : 'No registered customers found.'}
                  </td>
                </tr>
              ) : (
                enriched.map((c) => (
                  <tr key={c.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <p className="font-title text-title-sm text-light-on-surface">{c.name}</p>
                        {c.isGuest && (
                          <span className="px-2 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-label text-[10px] uppercase tracking-wide text-light-on-surface-variant">
                            Guest
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm">{c.city || '—'}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">{c.phone || '—'}</td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">{c.joined}</td>
                    <td className="px-4 py-3 font-title text-title-sm tabular-nums">{c.ordersCount}</td>
                    <td className="px-4 py-3 font-title text-title-sm tabular-nums text-right text-light-primary whitespace-nowrap">
                      {formatPKR(c.totalSpent)}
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
