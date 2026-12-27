import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES } from '../../utils/format.js';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function TrackingPage() {
  const { trackOrder, requestGuestTrackingOtp, verifyGuestTrackingOtp, orders, user } = useStore();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('order') || '';
  const [query, setQuery] = useState(initialId);
  const [contact, setContact] = useState('');
  const [guestStep, setGuestStep] = useState('request'); // 'request' | 'otp'
  const [otpCode, setOtpCode] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performAuthenticatedLookup = async (idToFetch) => {
    const cleaned = String(idToFetch || '').trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError('');
    try {
      const data = await trackOrder(cleaned);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only auto-fetch for authenticated customers (JWT ownership check on backend)
    if (initialId && user) {
      performAuthenticatedLookup(initialId);
    }
  }, [initialId, user]);

  // Keep displayed order synchronized in real time when Socket.IO updates `orders`
  useEffect(() => {
    if (!order) return;
    const live = orders.find((o) => o.id === order.id);
    if (live) setOrder(live);
  }, [orders, order?.id]);

  const handleLookup = async (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter your Order ID.');
      return;
    }

    if (user) {
      setSearchParams({ order: cleaned }, { replace: true });
      performAuthenticatedLookup(cleaned);
      return;
    }

    if (!contact.trim()) {
      setError('Please enter the email address or phone number used at checkout.');
      return;
    }

    setLoading(true);
    setError('');
    if (guestStep === 'request') {
      try {
        const res = await requestGuestTrackingOtp(cleaned, contact.trim());
        setOtpMessage(
          res?.message ||
            'If matching order details exist, a 6-digit verification code has been sent.'
        );
        setGuestStep('otp');
        setOtpCode('');
        showToast('If matching order details exist, a verification code has been sent.', 'info');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    const cleanedCode = otpCode.replace(/\D/g, '');
    if (cleanedCode.length !== 6) {
      setLoading(false);
      setError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      const data = await verifyGuestTrackingOtp(cleaned, contact.trim(), cleanedCode);
      setOrder(data);
      setGuestStep('request');
      setOtpCode('');
      setOtpMessage('');
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTracking = async () => {
    if (!order?.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(order.trackingNumber);
      showToast('Tracking number copied.', 'success');
    } catch {
      showToast('Could not copy automatically.', 'info');
    }
  };

  // Map Packed -> Processing step index cleanly
  const normalizedStatus = order?.status === 'Packed' ? 'Processing' : order?.status;
  const activeStepIdx = order ? STEPS.indexOf(normalizedStatus) : -1;

  return (
    <CustomerLayout>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="mb-8">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Live Fulfillment Status
          </span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
            Order Tracking
          </h1>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col gap-3 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
                receipt_long
              </span>
              <input
                type="text"
                value={query}
                disabled={!user && guestStep === 'otp'}
                onChange={(e) => { setQuery(e.target.value); setError(''); }}
                placeholder="Enter Order ID (e.g. RVN-1049)"
                className="w-full pl-11 pr-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md focus:border-light-primary focus:ring-0 disabled:opacity-70"
              />
            </div>
            {!user && (
              <div className="relative flex-1">
                <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
                  verified_user
                </span>
                <input
                  type="text"
                  value={contact}
                  disabled={guestStep === 'otp'}
                  onChange={(e) => { setContact(e.target.value); setError(''); }}
                  placeholder="Checkout email or phone number"
                  className="w-full pl-11 pr-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary focus:ring-0 disabled:opacity-70"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-press px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 whitespace-nowrap"
            >
              {loading
                ? 'Please wait…'
                : user
                ? 'Track Order'
                : guestStep === 'otp'
                ? 'Verify & View'
                : 'Send Code'}
            </button>
          </div>
          {!user && guestStep === 'otp' && (
            <div className="p-4 rounded-2xl bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 text-body-sm text-light-on-surface-variant">
                {otpMessage}
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                placeholder="6-digit code"
                className="sm:w-44 text-center tracking-[0.35em] font-mono text-title-md rounded-full border border-light-outline-variant bg-white px-4 py-2 focus:border-light-primary focus:ring-0"
              />
              <button
                type="button"
                onClick={() => { setGuestStep('request'); setOtpCode(''); setError(''); }}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
              >
                Change Order
              </button>
            </div>
          )}
        </form>

        {error && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">search_off</span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">{error}</h2>
            <Link to="/orders" className="font-label text-label-md text-light-primary hover:underline">
              View My Orders
            </Link>
          </div>
        )}

        {!order && !error && !loading && (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-10 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {user
                ? 'Enter your Order ID above to check real-time Cash on Delivery fulfillment progress.'
                : 'Enter your Order ID and matching checkout email or phone number to securely track your order.'}
            </p>
          </div>
        )}

        {order && (
          <div className="flex flex-col gap-6 animate-modal">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-light-outline-variant">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-mono text-title-lg font-bold text-light-primary">{order.id}</h2>
                    <span className={`px-3 py-0.5 rounded-full font-label text-label-sm ${ORDER_STATUS_STYLES[order.status] || ''}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    Placed on {order.date} · {order.paymentMethod}
                  </p>
                </div>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">{formatPKR(order.total)}</p>
              </div>

              {/* Tracking Number Display */}
              {order.trackingNumber && (
                <div className="mt-5 p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-sm uppercase text-light-secondary">
                      {order.courierName ? `${order.courierName} Tracking Number` : 'Courier Tracking Number'}
                    </p>
                    <p className="font-mono text-title-md font-bold text-light-primary mt-0.5">
                      {order.trackingNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyTracking}
                    className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-lowest"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">content_copy</span>
                    Copy
                  </button>
                </div>
              )}

              {order.status === 'Cancelled' ? (
                <div className="mt-5 p-4 rounded-xl bg-light-error-container text-light-on-error-container flex items-center gap-3">
                  <span className="material-symbols-outlined" aria-hidden="true">cancel</span>
                  <span className="font-body text-body-md">This order was cancelled.</span>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-6">
                  {STEPS.map((step, i) => {
                    const done = i <= activeStepIdx;
                    return (
                      <div key={step} className="flex flex-col items-center text-center gap-2">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-sm ${
                          done ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                        }`}>
                          {done ? <span className="material-symbols-outlined text-title-sm" aria-hidden="true">check</span> : i + 1}
                        </div>
                        <span className={`font-label text-label-sm leading-tight ${done ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{step}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
                <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">Fulfillment Timeline</h3>
                <ol className="flex flex-col gap-4 border-l-2 border-light-outline-variant pl-5 ml-2">
                  {[...order.timeline].reverse().map((entry, idx) => (
                    <li key={idx} className="relative">
                      <span className={`w-3 h-3 rounded-full absolute -left-[27px] top-1.5 ${idx === 0 ? 'bg-light-primary' : 'bg-light-outline-variant'}`} />
                      <p className="font-title text-title-sm text-light-on-surface">{entry.status}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{entry.note}</p>
                      <p className="font-mono text-mono-sm text-light-outline mt-0.5">{entry.time}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="md:col-span-5 flex flex-col gap-6">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
                  <h3 className="font-headline text-headline-sm text-light-on-surface mb-3">
                    {order.isGuestLookup ? 'Delivery Destination' : 'Delivery Address'}
                  </h3>
                  {order.isGuestLookup ? (
                    <>
                      <p className="font-title text-title-sm">{order.city}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        For your privacy, full recipient and street address details are hidden in guest tracking.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-title text-title-sm">{order.customerName}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{order.address}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{order.city}</p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant mt-2">{order.customerPhone}</p>
                    </>
                  )}
                </div>

                {order.items?.length > 0 && (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
                    <h3 className="font-headline text-headline-sm text-light-on-surface mb-3">Items</h3>
                    <ul className="flex flex-col gap-3">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-3">
                          <img src={item.image} alt={item.name} className="w-11 h-12 rounded-md object-cover border border-light-outline-variant" />
                          <div className="flex-1 min-w-0">
                            <p className="font-title text-title-sm truncate">{item.name}</p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">{item.size} × {item.qty}</p>
                          </div>
                          <span className="font-title text-title-sm tabular-nums">{formatPKR(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
