import AdminLayout from '../../components/AdminLayout.jsx';
import { DashboardSkeleton, PageSectionSkeleton } from '../../components/LoadingUI.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatPKR, ORDER_STATUSES } from '../../utils/format.js';

export default function AdminAnalyticsPage() {
  const { adminOrders: orders, adminProducts: products, adminLoading, adminLoaded, adminError, refreshAdminData } = useStore();

  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const avgOrderValue = activeOrders.length ? Math.round(totalRevenue / activeOrders.length) : 0;
  const totalBottlesSold = activeOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0),
    0
  );

  // Revenue by olfactory family
  const familyTotals = {};
  activeOrders.forEach((o) => {
    o.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const fam = prod?.family || 'Other';
      familyTotals[fam] = (familyTotals[fam] || 0) + item.price * item.qty;
    });
  });
  const familyEntries = Object.entries(familyTotals).sort((a, b) => b[1] - a[1]);
  const maxFamilyRev = familyEntries[0]?.[1] || 1;

  // Top selling products
  const productCounts = {};
  activeOrders.forEach((o) => {
    o.items.forEach((item) => {
      if (!productCounts[item.name]) {
        productCounts[item.name] = { name: item.name, qty: 0, revenue: 0 };
      }
      productCounts[item.name].qty += item.qty;
      productCounts[item.name].revenue += item.price * item.qty;
    });
  });
  const topProducts = Object.values(productCounts).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  return (
    <AdminLayout
      title="Sales & Analytics"
      subtitle="Live performance metrics computed directly from your orders."
    >
      {adminLoading && !adminLoaded ? (
        <div className="flex flex-col gap-6">
          <DashboardSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PageSectionSkeleton lines={5} />
            <PageSectionSkeleton lines={5} />
          </div>
        </div>
      ) : adminError && !adminLoaded ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-error" aria-hidden="true">cloud_off</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">{adminError}</p>
          <button type="button" onClick={refreshAdminData} className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            Try Again
          </button>
        </div>
      ) : (
      <>
      {/* KPI row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Gross COD Revenue</p>
          <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">{formatPKR(totalRevenue)}</p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Average Order Value</p>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">{formatPKR(avgOrderValue)}</p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Bottles Sold</p>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">{totalBottlesSold}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Revenue by Family */}
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <h2 className="font-title text-title-md text-light-on-surface">Revenue by Olfactory Family</h2>
          <div className="flex flex-col gap-4">
            {familyEntries.map(([fam, val]) => {
              const pct = Math.round((val / maxFamilyRev) * 100);
              return (
                <div key={fam} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="font-title text-title-sm text-light-on-surface">{fam}</span>
                    <span className="tabular-nums text-light-on-surface-variant">{formatPKR(val)}</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-light-primary transition-all duration-300"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order Status Distribution */}
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Order Status Breakdown</h2>
          <div className="flex flex-col gap-3">
            {ORDER_STATUSES.map((status) => {
              const count = orders.filter((o) => o.status === status).length;
              const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={status} className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-sm text-light-on-surface w-24">{status}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant w-10 text-right">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Top Products */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant">
          <h2 className="font-title text-title-md text-light-on-surface">Top Selling Fragrances</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Perfume</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Units Sold</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {topProducts.map((item) => (
                <tr key={item.name}>
                  <td className="px-4 py-3 font-title text-title-sm">{item.name}</td>
                  <td className="px-4 py-3 tabular-nums">{item.qty}</td>
                  <td className="px-4 py-3 text-right font-title text-title-sm text-light-primary tabular-nums">
                    {formatPKR(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </>
      )}
    </AdminLayout>
  );
}
