import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES, ORDER_STATUSES } from '../../utils/format.js';

const GUEST_ORDERS_KEY = 'rovaan_guest_orders_v1';

function loadSavedGuestLookups() {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function OrderCard({ order }) {
  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4 transition-colors hover:border-light-primary">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-mono-md font-bold text-light-primary">{order.id}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">{order.date}</span>
          <span className={`px-3 py-0.5 rounded-full font-label text-label-sm ${ORDER_STATUS_STYLES[order.status] || ''}`}>
            {order.status}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-title text-title-md tabular-nums text-light-on-surface">
            {formatPKR(order.total)}
          </span>
          <Link
            to={`/tracking?order=${order.id}`}
            className="font-label text-label-sm text-light-primary hover:underline inline-flex items-center gap-1"
          >
            Track Details
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {(order.items || []).map((item, idx) => (
          <div key={(item.productId || idx) + '-' + idx} className="flex items-center gap-3 bg-light-surface-container-low rounded-xl px-3 py-2">
            <img src={item.image} alt={item.name} className="w-10 h-12 object-cover rounded-md shrink-0" />
            <div>
              <p className="font-title text-title-sm text-light-on-surface">{item.name}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {item.size} × {item.qty} · {formatPKR(item.price)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-variant pt-1">
        <span>Payment: <strong className="text-light-on-surface">{order.paymentMethod || 'Cash on Delivery'}</strong></span>
        <span>Deliver to: {order.city}</span>
      </div>
    </article>
  );
}

export default function OrdersPage() {
  const { orders, user, requestGuestTrackingOtp, verifyGuestTrackingOtp } = useStore();
  const { showToast } = useToast();

  // Registered filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Guest order OTP verification state (persists verified minimal lookups across refreshes)
  const [orderIdInput, setOrderIdInput] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [guestStep, setGuestStep] = useState('request'); // 'request' | 'otp'
  const [otpInput, setOtpInput] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [guestOrders, setGuestOrders] = useState(() => loadSavedGuestLookups());

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(guestOrders));
    } catch {}
  }, [guestOrders]);

  const handleGuestLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    if (!orderIdInput.trim() || !contactInput.trim()) {
      setLookupError('Please enter both your Order ID and matching email or phone number.');
      return;
    }

    setLookupLoading(true);
    if (guestStep === 'request') {
      try {
        const res = await requestGuestTrackingOtp(orderIdInput, contactInput);
        setOtpMessage(
          res?.message ||
            'If matching order details exist, a 6-digit verification code has been sent.'
        );
        setGuestStep('otp');
        setOtpInput('');
        showToast('If matching order details exist, a verification code has been sent.', 'info');
      } catch (err) {
        setLookupError(err.message);
      } finally {
        setLookupLoading(false);
      }
      return;
    }

    const cleanedCode = otpInput.replace(/\D/g, '');
    if (cleanedCode.length !== 6) {
      setLookupLoading(false);
      setLookupError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      const found = await verifyGuestTrackingOtp(orderIdInput, contactInput, cleanedCode);
      setGuestOrders((prev) => {
        const withoutDup = prev.filter((o) => o.id !== found.id);
        return [found, ...withoutDup];
      });
      setOrderIdInput('');
      setContactInput('');
      setOtpInput('');
      setOtpMessage('');
      setGuestStep('request');
      showToast(`Verified order ${found.id}.`, 'success');
    } catch (err) {
      setLookupError(err.message);
    } finally {
      setLookupLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.items || []).some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
              Order History
            </span>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
              My Orders
            </h1>
          </div>
          <Link
            to="/tracking"
            className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-light-primary text-light-primary font-label text-label-md hover:bg-light-surface-container-low w-fit"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">local_shipping</span>
            Track by Order ID
          </Link>
        </div>

        {user ? (
          <>
            <div className="flex flex-col md:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">search</span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Order ID or perfume name…"
                  className="w-full pl-11 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:ring-0"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:ring-0"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-12 text-center">
                <p className="font-headline text-headline-sm text-light-on-surface">No orders found</p>
                <Link
                  to="/shop"
                  className="inline-block mt-4 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Browse Perfumes
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Guest Order Lookup (no account required!) */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-light-outline-variant mb-6">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Guest Order Lookup
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    Ordered as a guest? Enter your Order ID and the matching email address or phone number to view your order securely.
                  </p>
                </div>
                <Link
                  to="/login"
                  className="btn-press px-5 py-2.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary whitespace-nowrap w-fit"
                >
                  Member Sign In
                </Link>
              </div>

              <form onSubmit={handleGuestLookup} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                <div className="md:col-span-4">
                  <label className="block font-label text-label-sm mb-1">Order ID</label>
                  <input
                    type="text"
                    disabled={guestStep === 'otp'}
                    value={orderIdInput}
                    onChange={(e) => { setOrderIdInput(e.target.value); setLookupError(''); }}
                    placeholder="e.g. RVN-1049"
                    className="w-full rounded-lg border-light-outline-variant bg-light-surface font-mono text-mono-md focus:border-light-primary focus:ring-0 disabled:opacity-70"
                  />
                </div>
                <div className="md:col-span-5">
                  <label className="block font-label text-label-sm mb-1">Email or Phone Number</label>
                  <input
                    type="text"
                    disabled={guestStep === 'otp'}
                    value={contactInput}
                    onChange={(e) => { setContactInput(e.target.value); setLookupError(''); }}
                    placeholder="Matching checkout email or phone"
                    className="w-full rounded-lg border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0 disabled:opacity-70"
                  />
                </div>
                <div className="md:col-span-3 md:pt-6">
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="btn-press w-full py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60"
                  >
                    {lookupLoading
                      ? 'Please wait…'
                      : guestStep === 'otp'
                      ? 'Verify Code'
                      : 'Send Code'}
                  </button>
                </div>
                {guestStep === 'otp' && (
                  <div className="md:col-span-12 mt-1 p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center gap-3">
                    <p className="flex-1 font-body text-body-sm text-light-on-surface-variant">{otpMessage}</p>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6)); setLookupError(''); }}
                      placeholder="6-digit code"
                      className="sm:w-44 text-center tracking-[0.35em] font-mono text-title-md rounded-lg border border-light-outline-variant bg-white px-3 py-2 focus:border-light-primary focus:ring-0"
                    />
                    <button
                      type="button"
                      onClick={() => { setGuestStep('request'); setOtpInput(''); setLookupError(''); }}
                      className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                    >
                      Change Order
                    </button>
                  </div>
                )}
              </form>

              {lookupError && (
                <div className="mt-4 p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
                  <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
                  <span>{lookupError}</span>
                </div>
              )}
            </div>

            {/* Previously verified guest orders */}
            {guestOrders.length > 0 && (
              <div className="flex flex-col gap-4">
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Your Looked-Up Orders ({guestOrders.length})
                </h3>
                {guestOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
