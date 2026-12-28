import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { DashboardSkeleton } from '../../components/LoadingUI.jsx';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES } from '../../utils/format.js';

export default function AdminDashboardPage() {
  const {
    adminProducts: products,
    adminOrders: orders,
    customers,
    adminLoading,
    adminLoaded,
    adminError,
    refreshAdminData,
  } = useStore();

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const shippedCount = orders.filter((o) => o.status === 'Shipped').length;
  const lowStockItems = products
    .filter((p) => p.stock <= 6)
    .sort((a, b) => a.stock - b.stock);

  return (
    <AdminLayout
      title="Store Overview"
      subtitle="Live Cash on Delivery operations and inventory health."
      action={
        <Link
          to="/admin/add-product"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          <span>Add Product</span>
        </Link>
      }
    >
      {/* KPI Cards (Skeleton only during initial load) */}
      {adminLoading && !adminLoaded ? (
        <DashboardSkeleton />
      ) : adminError && !adminLoaded ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-error" aria-hidden="true">cloud_off</span>
          <p className="font-title text-title-md text-light-on-surface">Unable to Load Dashboard</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">{adminError}</p>
          <button
            type="button"
            onClick={refreshAdminData}
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
          >
            Try Again
          </button>
        </div>
      ) : (
      <>
      <ScrollReveal>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-title text-title-sm">Total Revenue (COD)</span>
            <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">payments</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatPKR(totalRevenue)}
          </p>
          <p className="font-body text-body-sm text-success">Live from active orders</p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-title text-title-sm">Total Orders</span>
            <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">receipt_long</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">{orders.length}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {pendingCount} Pending · {shippedCount} Shipped
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-title text-title-sm">Customers</span>
            <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">group</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">{customers.length}</p>
          <Link to="/admin/customers" className="font-label text-label-sm text-light-primary hover:underline">
            View directory
          </Link>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-title text-title-sm">Low & Out of Stock</span>
            <span className="material-symbols-outlined text-warning text-title-lg" aria-hidden="true">warning</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {lowStockItems.length} SKU{lowStockItems.length === 1 ? '' : 's'}
          </p>
          <Link to="/admin/inventory" className="font-label text-label-sm text-light-primary hover:underline">
            Review stock alerts
          </Link>
        </article>
      </section>
      </ScrollReveal>

      {/* Main Grid */}
      <ScrollReveal delay={100}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Recent COD Orders</h2>
            <Link to="/admin/orders" className="font-label text-label-sm text-light-primary hover:underline">
              View All {orders.length} Orders
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Order ID</th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Total</th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-mono-md tabular-nums font-medium">{order.id}</td>
                    <td className="px-4 py-3 text-body-md">
                      <div>{order.customerName}</div>
                      <div className="text-body-sm text-light-on-surface-variant">{order.city}</div>
                    </td>
                    <td className="px-4 py-3 text-body-md tabular-nums whitespace-nowrap">{formatPKR(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${ORDER_STATUS_STYLES[order.status] || ''}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/order-details/${order.id}`}
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Low-Stock Alerts</h2>
            <Link to="/admin/inventory" className="font-label text-label-sm text-light-primary hover:underline">
              Restock
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="p-6 rounded-xl bg-success-container text-on-success-container text-center">
              <p className="font-title text-title-sm">All SKUs Well Stocked</p>
              <p className="font-body text-body-sm mt-1">Every fragrance has more than 6 bottles available.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {lowStockItems.map((p) => {
                const isOut = p.stock <= 0;
                return (
                  <Link
                    key={p.id}
                    to="/admin/inventory"
                    className={`p-3 rounded-lg flex items-center justify-between gap-3 transition-opacity hover:opacity-90 ${
                      isOut
                        ? 'bg-light-error-container text-light-on-error-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-title text-title-sm truncate">{p.name}</p>
                      <p className="font-mono text-mono-sm opacity-90">{p.sku} · {p.size}</p>
                    </div>
                    <span className="font-label text-label-sm tabular-nums shrink-0">{p.stock} left</span>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      </div>
      </ScrollReveal>
      </>
      )}
    </AdminLayout>
  );
}
