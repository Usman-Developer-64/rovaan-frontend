import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES, ORDER_STATUSES } from '../../utils/format.js';

export default function AdminOrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adminOrders: orders, updateOrderStatus, updateOrderTracking, deleteOrder } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const order = orders.find((o) => o.id === id) || orders[0];
  const [nextStatus, setNextStatus] = useState(order?.status || 'Pending');
  const [note, setNote] = useState('');
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || '');
  const [courierName, setCourierName] = useState(order?.courierName || '');

  useEffect(() => {
    if (!order) return;
    setNextStatus(order.status);
    setTrackingNumber(order.trackingNumber || '');
    setCourierName(order.courierName || '');
  }, [order?.id, order?.status, order?.trackingNumber, order?.courierName]);

  if (!order) {
    return (
      <AdminLayout title="Order Not Found">
        <Link to="/admin/orders" className="text-light-primary font-label hover:underline">
          Back to Orders
        </Link>
      </AdminLayout>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    const isCancel = nextStatus === 'Cancelled';
    confirm({
      title: isCancel ? 'Cancel This Order?' : 'Update Order Status?',
      message: isCancel
        ? `Are you sure you want to cancel order ${order.id}? The customer will be notified by email.`
        : `Are you sure you want to update order ${order.id}'s status to "${nextStatus}"? The customer will be notified by email.`,
      confirmLabel: isCancel ? 'Cancel Order' : 'Update Status',
      variant: isCancel ? 'destructive' : 'primary',
      icon: isCancel ? 'cancel' : 'local_shipping',
      onConfirm: async () => {
        try {
          await updateOrderStatus(order.id, nextStatus, note);
          setNote('');
          showToast(`Order ${order.id} updated to ${nextStatus}.`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  const handleTrackingSave = (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) {
      showToast('Please enter a tracking number.', 'error');
      return;
    }
    confirm({
      title: 'Save Tracking Number?',
      message: `Save tracking number "${trackingNumber.trim()}" for order ${order.id}? The order status will remain "${order.status}".`,
      confirmLabel: 'Save Tracking',
      variant: 'success',
      icon: 'qr_code_2',
      onConfirm: async () => {
        try {
          await updateOrderTracking(order.id, {
            trackingNumber: trackingNumber.trim(),
            courierName: courierName.trim(),
          });
          showToast(`Tracking number saved for ${order.id}.`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  const handleDeleteOrder = () => {
    confirm({
      title: `Delete Order ${order.id}?`,
      message: `Are you sure you want to delete this order (${order.id})? This action cannot be undone.`,
      confirmLabel: 'Delete Order',
      variant: 'destructive',
      icon: 'delete',
      onConfirm: async () => {
        try {
          await deleteOrder(order.id);
          showToast(`Order ${order.id} deleted permanently.`, 'success');
          navigate('/admin/orders', { replace: true });
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  return (
    <AdminLayout
      title={`Order ${order.id}`}
      subtitle={`Placed on ${order.date} · ${order.paymentMethod}`}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDeleteOrder}
            className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-error text-light-error font-label text-label-sm hover:bg-light-error-container/60"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">delete</span>
            <span className="hidden sm:inline">Delete Order</span>
          </button>
          <Link
            to="/admin/orders"
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
          >
            All Orders
          </Link>
        </div>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Items */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Order Line Items</h2>
              <span className={`px-3 py-0.5 rounded-full font-label text-label-sm ${ORDER_STATUS_STYLES[order.status] || ''}`}>
                {order.status}
              </span>
            </div>
            <ul className="divide-y divide-light-outline-variant">
              {order.items.map((item, idx) => (
                <li key={idx} className="px-5 py-4 flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-14 h-16 rounded-lg object-cover border border-light-outline-variant shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-sm text-light-on-surface">{item.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.size} · {formatPKR(item.price)} × {item.qty}
                    </p>
                  </div>
                  <p className="font-title text-title-md tabular-nums">{formatPKR(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="px-5 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex flex-col gap-1.5 font-body text-body-sm">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Subtotal</span>
                <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount ({order.promoCode})</span>
                  <span className="tabular-nums">-{formatPKR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Shipping</span>
                <span className="tabular-nums">{order.shippingFee === 0 ? 'Complimentary' : formatPKR(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-md">
                <span>Total Collectible (COD)</span>
                <span className="tabular-nums text-light-primary">{formatPKR(order.total)}</span>
              </div>
            </div>
          </section>

          {/* Timeline */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <h2 className="font-title text-title-md text-light-on-surface mb-4">Fulfillment History</h2>
            <ol className="flex flex-col gap-4 border-l-2 border-light-outline-variant pl-5 ml-2">
              {[...order.timeline].reverse().map((t, idx) => (
                <li key={idx} className="relative">
                  <span className={`w-3 h-3 rounded-full absolute -left-[27px] top-1.5 ${idx === 0 ? 'bg-light-primary' : 'bg-light-outline-variant'}`} />
                  <p className="font-title text-title-sm">{t.status}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{t.note}</p>
                  <p className="font-mono text-mono-sm text-light-outline mt-0.5">{t.time}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Status Update, Independent Tracking Number & Customer Info */}
        <aside className="xl:col-span-4 flex flex-col gap-6">
          <form onSubmit={handleUpdate} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Update Order Status</h2>
            <div>
              <label className="block font-label text-label-sm mb-1">New Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Fulfillment Note (Optional)</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Dispatched from Lahore atelier"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="btn-press w-full py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Update Order Status
            </button>
          </form>

          {/* Independent Courier Tracking Number Form */}
          <form onSubmit={handleTrackingSave} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3.5">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Courier Tracking Number</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                Update tracking independently without changing the order status.
              </p>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Courier Name (Optional)</label>
              <input
                type="text"
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                placeholder="e.g. TCS, Leopards, PostEx"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Tracking Number *</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Enter courier tracking ID"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface font-mono text-mono-md focus:border-light-primary focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="btn-press w-full py-2.5 rounded-full border border-light-primary text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
            >
              Save Tracking Number
            </button>
            <Link
              to={`/tracking?order=${order.id}`}
              className="text-center font-label text-label-sm text-light-primary hover:underline"
            >
              Preview Customer Tracking View
            </Link>
          </form>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
            <h2 className="font-title text-title-md text-light-on-surface mb-1">Customer Details</h2>
            <p className="font-title text-title-sm">{order.customerName}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">{order.customerEmail}</p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">{order.customerPhone}</p>
            <hr className="border-light-outline-variant my-2" />
            <p className="font-body text-body-sm text-light-on-surface">{order.address}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">{order.city}</p>
            {order.notes && (
              <p className="mt-2 p-2.5 rounded-lg bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant">
                Note: {order.notes}
              </p>
            )}
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
}
